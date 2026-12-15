import { writeFileSync } from "node:fs";
import {
  MARKET_VERSION,
  catalog,
  regimes,
  defiNames,
  generateMarket,
  openingMarket,
  applyMarket,
  portfolio,
} from "../src/kub-market.ts";

const count = 10000;
const strategies = [
  "Always Buy",
  "Always Hold",
  "Always Sell",
  "Always Exit",
  "Always Farm",
  "Random",
  "News-aware",
  "Risk-aware",
];
const stats = strategies.map(() => ({ scores: [], drawdowns: [], wins: 0 }));
const events = Array(catalog.length).fill(0),
  regimeCounts = Array(4).fill(0);
const eventReturns = catalog.map(() => ({ sum: 0, positive: 0, negative: 0 }));
const defi = Array(6).fill(0);
const actionByRegime = regimes.map(() => ({
  count: 0,
  sums: Array(5).fill(0),
}));
const actionBySignal = new Map();
function choose(i, day, p, draw) {
  if (i < 5)
    return ["buy", "hodl", "sell", "exit", p.usdt ? "farm" : "hodl"][i];
  if (i === 5)
    return ["buy", "hodl", "sell", "exit", p.usdt ? "farm" : "hodl"][draw % 5];
  if (i === 6)
    return day.sentiment === "Bullish"
      ? "buy"
      : day.sentiment === "Bearish"
        ? "exit"
        : p.usdt
          ? "farm"
          : "hodl";
  if (day.sentiment === "Bearish")
    return p.kub
      ? "exit"
      : p.usdt && day.defiRisk !== "Elevated protocol risk"
        ? "farm"
        : "hodl";
  if (
    day.sentiment === "Bullish" &&
    (day.regime === "Bull Market" || day.regime === "Sideways Market") &&
    day.risk !== "High volatility"
  )
    return "buy";
  if (day.regime === "Chaos Market" || day.risk === "High volatility")
    return p.kub
      ? "sell"
      : p.usdt && day.defiRisk === "Standard protocol risk"
        ? "farm"
        : "hodl";
  if (day.regime === "Bull Market" && p.kub) return "hodl";
  return p.usdt && day.defiRisk !== "Elevated protocol risk" ? "farm" : "hodl";
}
for (let seed = 0; seed < count; seed++) {
  const days = generateMarket(seed.toString(16).padStart(32, "0"));
  for (const d of days) {
    events[d.event]++;
    regimeCounts[regimes.indexOf(d.regime)]++;
    defi[d.defiOutcome]++;
    const er = eventReturns[d.event];
    er.sum += d.marketBps;
    if (d.marketBps > 0) er.positive++;
    if (d.marketBps < 0) er.negative++;
    const conditional = actionByRegime[regimes.indexOf(d.regime)];
    conditional.count++;
    const key = [d.regime, d.sentiment, d.risk].join(" / ");
    if (!actionBySignal.has(key))
      actionBySignal.set(key, { count: 0, sums: Array(5).fill(0) });
    const signal = actionBySignal.get(key);
    signal.count++;
    ["buy", "hodl", "sell", "exit", "farm"].forEach((a, i) => {
      const p = { usdt: 50000, kub: 50000, price: 10000 };
      const delta = portfolio(applyMarket(p, a, d).position) - 100000;
      conditional.sums[i] += delta;
      signal.sums[i] += delta;
    });
  }
  for (let s = 0; s < strategies.length; s++) {
    let p = openingMarket(),
      peak = portfolio(p),
      drawdown = 0;
    for (let i = 0; i < 10; i++) {
      const action = choose(
        s,
        days[i],
        p,
        Math.imul(seed + 71, 2654435761) >>> i % 16,
      );
      p = applyMarket(p, action, days[i]).position;
      const v = portfolio(p);
      peak = Math.max(peak, v);
      drawdown = Math.max(drawdown, Math.floor(((peak - v) * 10000) / peak));
    }
    const score = portfolio(p);
    stats[s].scores.push(score);
    stats[s].drawdowns.push(drawdown);
    if (score > 100000) stats[s].wins++;
  }
}
const pct = (n, d) => ((100 * n) / d).toFixed(2) + "%";
const usdt = (n) => (n / 100).toFixed(2);
const quantile = (a, q) => a[Math.floor((a.length - 1) * q)];
let md = `# Market balance report\n\nEngine version ${MARKET_VERSION}. ${count.toLocaleString("en-US")} deterministic seeds, ten days each, 80,000 strategy runs. Seeds are consecutive 128-bit hexadecimal values starting at zero. These are simulated results.\n\n| Strategy | Mean USDT | Median | Worst | Best | Above 1,000 | Drawdown median | Drawdown p95 |\n|---|---:|---:|---:|---:|---:|---:|---:|\n`;
stats.forEach((s, i) => {
  s.scores.sort((a, b) => a - b);
  s.drawdowns.sort((a, b) => a - b);
  md += `| ${strategies[i]} | ${usdt(s.scores.reduce((a, b) => a + b, 0) / count)} | ${usdt(quantile(s.scores, 0.5))} | ${usdt(s.scores[0])} | ${usdt(s.scores.at(-1))} | ${pct(s.wins, count)} | ${(quantile(s.drawdowns, 0.5) / 100).toFixed(2)}% | ${(quantile(s.drawdowns, 0.95) / 100).toFixed(2)}% |\n`;
});
md +=
  "\n## Regimes\n\n" +
  regimes
    .map(
      (r, i) =>
        `- ${r} — ${regimeCounts[i]} (${pct(regimeCounts[i], count * 10)})`,
    )
    .join("\n");
md +=
  "\n\n## DeFi outcomes\n\n" +
  defiNames
    .map((r, i) => `- ${r} — ${defi[i]} (${pct(defi[i], count * 10)})`)
    .join("\n");
md +=
  "\n\n## One-day action comparison\n\nMean change in USDT from a hypothetical 500 USDT / 500 USDT KUB position, grouped by current regime. This is a retrospective diagnostic.\n\n| Regime | Buy | Hold | Sell 50% | Exit | Farm |\n|---|---:|---:|---:|---:|---:|\n" +
  regimes
    .map(
      (r, i) =>
        `| ${r} | ` +
        actionByRegime[i].sums
          .map((n) => usdt(n / actionByRegime[i].count))
          .join(" | ") +
        " |",
    )
    .join("\n");
md +=
  "\n\n### Examples by visible signal\n\nSame starting allocation and units. These conditional averages illustrate why the preferred action changes with the signal.\n\n| Regime / sentiment / volatility | Buy | Hold | Sell 50% | Exit | Farm |\n|---|---:|---:|---:|---:|---:|\n" +
  [...actionBySignal]
    .filter(([, s]) => s.count >= 1000)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(
      ([key, s]) =>
        "| " +
        key +
        " | " +
        s.sums.map((n) => usdt(n / s.count)).join(" | ") +
        " |",
    )
    .join("\n");
md +=
  "\n\n## Event frequency and realized returns\n\n| Event | Days | Share | Mean bps | Positive | Negative |\n|---|---:|---:|---:|---:|---:|\n" +
  catalog
    .map(
      (e, i) =>
        `| ${e.title} | ${events[i]} | ${pct(events[i], count * 10)} | ${(eventReturns[i].sum / events[i]).toFixed(1)} | ${pct(eventReturns[i].positive, events[i])} | ${pct(eventReturns[i].negative, events[i])} |`,
    )
    .join("\n");
md += `\n\n## Interpretation and decisions\n\nBuy and hold carry price risk. Sell and exit start with zero KUB, so blind versions keep USDT idle. Farm uses available USDT and preserves KUB exposure. Trading costs are 0.30% of the traded amount, rounded down to cents. DeFi has positive and negative outcomes, with risk adjusted by regime and event.\n\nIn preliminary runs, the initial risk-aware policy sold existing exposure on high-volatility days and had a lower mean than constant farming. We revised the policy to buy selectively on bullish signals in Bull or Sideways regimes and hold existing Bull exposure when appropriate. Constant farming remains a strong benchmark, especially for win rate and variance tradeoffs. Its exploit and depeg losses remain material. Market outcomes can reverse any headline.\n\nNews-aware uses only displayed sentiment. Risk-aware uses displayed sentiment, regime, volatility and DeFi risk. Neither reads realized returns or future days. Drawdown measures the largest peak-to-trough portfolio decline in each run. The random strategy uses a separate deterministic draw.\n\nThe fixed simulation is a balance diagnostic. It does not establish real-market performance or prevent inspection of client-side seeds. Re-run with \u0060node scripts/market-balance.mjs\u0060.\n`;
writeFileSync("MARKET_BALANCE_REPORT.md", md);
console.log(md.split("\n").slice(0, 16).join("\n"));
