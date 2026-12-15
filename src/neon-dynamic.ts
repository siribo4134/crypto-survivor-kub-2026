import "./neon.css";
import "./neon-kub.css";
import {
  MARKET_VERSION,
  actionNames,
  allocate,
  applyMarket,
  catalog,
  defiNames,
  generateMarket,
  newSeed,
  openingMarket,
  portfolio,
  replayMarket,
  validSeed,
  type Action,
  type MarketDay,
} from "./kub-market.ts";
import {
  districts,
  startCity,
  type CityPosition,
  type CityScene,
} from "./neon-city.ts";
import { tier } from "./engine.ts";
import {
  dynamicCard,
  parseSeedChallenge,
  roiText,
  seedChallengeUrl,
  units,
} from "./neon-dynamic-share.ts";

document.body.classList.add("kub-edition");
const app = document.querySelector<HTMLElement>("#app")!;
const modal = document.querySelector<HTMLDialogElement>("#modal")!;
const read = (key: string): any => {
  try {
    return JSON.parse(localStorage.getItem("cs3." + key) || "null");
  } catch {
    return null;
  }
};
const save = (key: string, value: unknown) => {
  try {
    localStorage.setItem("cs3." + key, JSON.stringify(value));
  } catch {}
};
type Run = {
  seed: string;
  version: number;
  decisions: Action[];
  pending: boolean;
  target: number | null;
};
const validActions: Action[] = ["buy", "hodl", "sell", "exit", "farm"];
function validRun(r: any): r is Run {
  if (
    !r ||
    !validSeed(r.seed) ||
    r.version !== MARKET_VERSION ||
    !Array.isArray(r.decisions) ||
    r.decisions.length > 10 ||
    !r.decisions.every((a: Action) => validActions.includes(a)) ||
    typeof r.pending !== "boolean" ||
    (r.pending && !r.decisions.length) ||
    !(
      r.target === null ||
      (Number.isInteger(r.target) && r.target > 0 && r.target <= 99999999)
    )
  )
    return false;
  try {
    replayMarket(generateMarket(r.seed, r.version), r.decisions);
    return true;
  } catch {
    return false;
  }
}
let run: Run | null = validRun(read("run")) ? read("run") : null;
let days: MarketDay[] = run ? generateMarket(run.seed, run.version) : [];
const params = new URLSearchParams(location.search);
const challenge = parseSeedChallenge(location.search);
const invalid = params.has("challenge") && !challenge;
type Screen = "title" | "play" | "guide" | "results";
type Phase = "explore" | "news" | "tutorial" | "result";
let screen: Screen = "title",
  phase: Phase = "explore";
let guideFrom: Screen = "title",
  lessonFrom: "play" | "guide" = "play",
  lesson = 0;
let scene: CityScene | undefined,
  position: CityPosition = { x: 265, y: 207 };
let selected: Action | null = null;
let walletAccount = "",
  walletBusy = false;
let muted = read("muted") !== false;
let reduced =
  read("reduced") === null
    ? matchMedia("(prefers-reduced-motion: reduce)").matches
    : !!read("reduced");
let audio: AudioContext | undefined;
const button = (id: string, text: string, cls = "quiet") =>
  '<button type="button" data-kub="' +
  id +
  '" class="' +
  cls +
  '">' +
  text +
  "</button>";
const signed = (n: number) => (n < 0 ? "−" : "+") + units(Math.abs(n));
const pct = (n: number) => (n >= 0 ? "+" : "") + (n / 100).toFixed(2) + "%";
function tone(freq: number) {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
    const o = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime;
    o.type = "triangle";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.035, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g);
    g.connect(audio.destination);
    o.start(t);
    o.stop(t + 0.22);
  } catch {}
}
function store() {
  if (run) save("run", run);
}
type Progress = { runs: number; best: number; badges: number; regimes: number };
function progress(): Progress {
  const p = read("progress");
  return p &&
    ["runs", "best", "badges", "regimes"].every(
      (k) => Number.isSafeInteger(p[k]) && p[k] >= 0,
    )
    ? p
    : { runs: 0, best: 0, badges: 0, regimes: 0 };
}
const badgeNames = [
  "First Survivor",
  "Cycle Rider",
  "Market Legend",
  "Regime Explorer",
  "Challenge Victor",
];
function completeProgress() {
  if (!run || run.decisions.length !== 10) return;
  const score = portfolio(replayMarket(days, run.decisions)[10]),
    p = progress();
  const names = [
    "Bull Market",
    "Bear Market",
    "Sideways Market",
    "Chaos Market",
  ];
  for (const d of days) p.regimes |= 1 << names.indexOf(d.regime);
  p.runs++;
  p.best = Math.max(p.best, score);
  p.badges |= 1;
  if (score >= 120000) p.badges |= 2;
  if (score >= 150000) p.badges |= 4;
  if (p.regimes === 15) p.badges |= 8;
  if (run.target !== null && score > run.target) p.badges |= 16;
  save("progress", p);
}
function dialog(title: string, html: string, gate = "") {
  scene?.pause();
  modal.dataset.gate = gate;
  modal.setAttribute("aria-label", title);
  modal.classList.toggle("reduce", reduced);
  modal.innerHTML =
    '<div class="neon-dialog-head"><h2>' +
    title +
    "</h2>" +
    (gate ? "" : button("close", "Close ×")) +
    "</div>" +
    html;
  if (!modal.open) modal.showModal();
}
function close() {
  delete modal.dataset.gate;
  if (modal.open) modal.close();
  scene?.resume();
  selected = null;
}
modal.addEventListener("cancel", (e) => {
  if (modal.dataset.gate) e.preventDefault();
});
modal.addEventListener("close", () => {
  if (!modal.open) {
    scene?.resume();
    selected = null;
  }
});
function lessonView(from: "play" | "guide", index = 0) {
  lessonFrom = from;
  lesson = index;
  phase = "tutorial";
  const lessons = [
    [
      "Read the wire",
      "Every day begins with Breaking News. Regime, sentiment and risk help you judge uncertainty.",
    ],
    [
      "Explore the city",
      "Use WASD or arrow keys, tap the street, or select a building. Exploring never advances time.",
    ],
    [
      "Choose a position",
      "Exchange buys KUB with half your USDT. Safe House holds. Cash Out lets you sell half or exit.",
    ],
    [
      "Confirm once",
      "DeFi Farm risks available USDT for a possible yield or loss while KUB stays exposed. Confirming advances one day.",
    ],
  ];
  dialog(
    "Arcade Tutorial",
    '<p class="neon-kicker">LESSON ' +
      (index + 1) +
      " / 4</p>" +
      '<div class="kub-lesson-art" aria-hidden="true">' +
      ["WIRE ▥", "W A S D", "EX · SH · CO · DF", "PREVIEW → CONFIRM"][index] +
      "</div><h3>" +
      lessons[index][0] +
      "</h3><p>" +
      lessons[index][1] +
      "</p>" +
      '<div class="neon-buttons">' +
      button(
        "lesson-next",
        index === 3 ? "Finish tutorial" : "Next lesson →",
        "bright",
      ) +
      button("lesson-skip", "Skip tutorial") +
      "</div>",
    "tutorial",
  );
}
function endLesson() {
  save("tutorial", true);
  close();
  phase = "explore";
  if (lessonFrom === "play") showNews();
}
function dayIndex() {
  return run ? Math.max(0, run.decisions.length - (run.pending ? 1 : 0)) : 0;
}
function showNews() {
  if (!run || run.decisions.length >= 10) return;
  phase = "news";
  const i = run.decisions.length,
    d = days[i],
    event = catalog[d.event];
  const symbol = {
    Adoption: "↗",
    Risk: "⚠",
    Macro: "◈",
    DeFi: "✣",
    Social: "✦",
    "Black Swan": "!",
  }[event.category];
  dialog(
    "Breaking News",
    '<div class="kub-news-head ' +
      d.sentiment.toLowerCase() +
      '">' +
      '<p class="neon-kicker">DAY ' +
      String(i + 1).padStart(2, "0") +
      " / 10 · " +
      d.regime.toUpperCase() +
      '</p><h3><span aria-hidden="true">' +
      symbol +
      "</span> " +
      event.title +
      '</h3><span class="sentiment-tag">' +
      d.sentiment +
      "</span></div>" +
      "<p>" +
      event.context +
      '</p><div class="market-context"><b>Risk signals</b><p>' +
      d.risk +
      " · " +
      d.defiRisk +
      ". Headlines can lead to a reversal.</p></div>" +
      '<div class="neon-buttons">' +
      button("enter", "Enter the city →", "bright") +
      "</div>",
    "news",
  );
  tone(260 + (d.event % 12) * 23);
}
function showResult() {
  if (!run?.pending) return;
  phase = "result";
  const n = run.decisions.length - 1,
    action = run.decisions[n],
    states = replayMarket(days, run.decisions);
  const before = states[n],
    after = states[n + 1],
    result = applyMarket(before, action, days[n]);
  const delta = portfolio(after) - portfolio(before);
  dialog(
    "Daily Market Result",
    '<p class="neon-kicker">DAY ' +
      (n + 1) +
      " · " +
      actionNames[action] +
      "</p>" +
      '<div class="daily-delta ' +
      (delta < 0 ? "negative" : "positive") +
      '">' +
      signed(delta) +
      "<small>DAILY PROFIT / LOSS</small></div>" +
      '<div class="daily-table"><div><span>Portfolio value</span><b>' +
      units(portfolio(before)) +
      " → " +
      units(portfolio(after)) +
      "</b></div>" +
      "<div><span>Available USDT</span><b>" +
      units(before.usdt) +
      " → " +
      units(after.usdt) +
      "</b></div>" +
      "<div><span>KUB exposure</span><b>" +
      units(before.kub) +
      " → " +
      units(after.kub) +
      "</b></div></div>" +
      '<div class="market-context"><b>KUB market ' +
      pct(days[n].marketBps) +
      "</b><p>Market impact on holdings " +
      signed(result.marketChange) +
      ". Trading cost " +
      units(result.fee) +
      ".</p></div>" +
      (action === "farm"
        ? '<div class="market-context"><b>' +
          defiNames[days[n].defiOutcome] +
          " · " +
          pct(days[n].defiBps) +
          "</b><p>DeFi impact on participating USDT " +
          signed(result.farmChange) +
          ".</p></div>"
        : "") +
      '<div class="neon-buttons">' +
      button(
        "next",
        run.decisions.length === 10
          ? "View results →"
          : "Continue to next day →",
        "bright",
      ) +
      "</div>",
    "result",
  );
  tone(delta < 0 ? 220 : 554);
}
function start(resume = false, same = false) {
  close();
  if (!resume || !run) {
    const retained = same ? run : null;
    const seed = challenge?.seed || retained?.seed || newSeed();
    run = {
      seed,
      version: MARKET_VERSION,
      decisions: [],
      pending: false,
      target: challenge?.target ?? retained?.target ?? null,
    };
    store();
  }
  days = generateMarket(run.seed, run.version);
  position = { x: 265, y: 207 };
  screen = run.decisions.length === 10 && !run.pending ? "results" : "play";
  phase = "explore";
  render();
  if (screen !== "play") return;
  if (run.pending) showResult();
  else if (!read("tutorial")) lessonView("play");
  else showNews();
}
function confirm(action: Action) {
  if (
    !run ||
    screen !== "play" ||
    phase !== "explore" ||
    selected !== action ||
    run.pending ||
    run.decisions.length >= 10
  )
    return;
  const before = replayMarket(days, run.decisions).at(-1)!;
  try {
    allocate(before, action);
  } catch {
    return;
  }
  phase = "result";
  close();
  run = { ...run, decisions: [...run.decisions, action], pending: true };
  store();
  render();
  showResult();
}
function preview(action: Action) {
  if (!run || phase !== "explore") return;
  const before = replayMarket(days, run.decisions).at(-1)!;
  if (action === "farm" && !before.usdt) {
    dialog(
      "DeFi Farm",
      "<p>Farming requires available simulated USDT. Sell KUB first or choose another action.</p>",
    );
    return;
  }
  const a = allocate(before, action);
  selected = action;
  const explanations: Record<Action, string> = {
    buy: "Spend 50% of available USDT on KUB. A 0.30% trading fee is deducted from the amount spent.",
    hodl: "Keep your allocation. Existing KUB follows the market.",
    sell: "Sell 50% of current KUB for USDT, with a 0.30% trading fee.",
    exit: "Sell 100% of current KUB for USDT, with a 0.30% trading fee.",
    farm:
      "Participate with available USDT for one day. Yield can be negative. KUB holdings remain exposed. " +
      days[run.decisions.length].defiRisk +
      ".",
  };
  dialog(
    actionNames[action],
    "<p>" +
      explanations[action] +
      '</p><div class="daily-table">' +
      "<div><span>USDT after allocation</span><b>" +
      units(before.usdt) +
      " → " +
      units(a.position.usdt) +
      "</b></div>" +
      "<div><span>KUB exposure after allocation</span><b>" +
      units(before.kub) +
      " → " +
      units(a.position.kub) +
      "</b></div>" +
      "<div><span>Simulated trading cost</span><b>" +
      units(a.fee) +
      "</b></div></div>" +
      '<p>Market and farming outcomes are revealed after confirmation.</p><div class="neon-buttons">' +
      button("confirm-" + action, "Confirm " + actionNames[action], "bright") +
      button("close", "Keep exploring") +
      "</div>",
  );
}
function visit(i: number) {
  if (screen !== "play" || phase !== "explore") return;
  if (i === 2) {
    selected = null;
    dialog(
      "Cash Out Station",
      "<p>Choose how much simulated KUB to convert to USDT. Preview the fee and allocation before confirming.</p>" +
        '<div class="neon-buttons">' +
        button("preview-sell", "Sell 50%", "bright") +
        button("preview-exit", "Exit 100%") +
        "</div>",
    );
  } else preview((["buy", "hodl", "sell", "farm"] as const)[i]);
}
function nav() {
  return (
    '<header class="neon-nav"><button class="neon-logo" data-kub="home"><i>✦</i> SURVIVOR <b>/ KUB EDITION</b></button><nav>' +
    button("guide", "Game Guide") +
    button("board", "Leaderboard") +
    button("sound", muted ? "Sound off" : "Sound on") +
    button("motion", reduced ? "Motion reduced" : "Motion on") +
    button("wallet", walletAccount ? "Disconnect " + walletAccount.slice(0, 6) + "…" + walletAccount.slice(-4) : "Connect Wallet", "bright") +
    "</nav></header>"
  );
}
function title() {
  return (
    '<section class="neon-hero"><canvas id="neon-scene" aria-label="Neon City pixel art"></canvas><div class="hero-shade"></div>' +
    '<div class="neon-hero-copy"><p class="neon-kicker"><i></i> NEON CITY / KUB EDITION</p>' +
    '<h1>CRYPTO<br>SURVIVOR<span>NEON CITY</span></h1><p class="neon-tag">Survive the Market. Master the Chaos. Beat Your Friends.</p>' +
    '<div class="neon-buttons">' +
    button(
      "start",
      challenge ? "Play Friends Challenge →" : "Random Market →",
      "bright",
    ) +
    (run &&
    (!challenge ||
      (run.seed === challenge.seed && run.target === challenge.target)) &&
    (run.decisions.length < 10 || run.pending)
      ? button("resume", "Resume run")
      : "") +
    button("guide", "Game Guide") +
    "</div>" +
    (challenge
      ? '<p class="challenge-note">Target ' +
        units(challenge.target) +
        " · " +
        roiText(challenge.target) +
        " ROI <small>Unverified challenge target</small></p>"
      : "") +
    (invalid
      ? '<p class="challenge-note">Invalid challenge link. Start a Random Market run.</p>'
      : "") +
    (challenge || invalid
      ? '<p><a class="kub-link" href="?">Start a fresh Random Market</a></p>'
      : "") +
    (progress().best
      ? '<p class="kub-disclaimer">Local best · ' +
        units(progress().best) +
        "</p>"
      : "") +
    '</div></section><section class="kub-modes"><article><b>Random Market</b><p>Ten days of changing regimes and uncertain outcomes.</p></article>' +
    "<article><b>Friends Challenge</b><p>Share a result to challenge a friend on the same seed.</p></article>" +
    '<article><b>KUB Ranked</b><p>Three legacy scenarios with contract-compatible scoring.</p><a href="?mode=ranked">Open Ranked →</a></article>' +
    '<article><b>Classic Mode</b><p>The original deterministic trading terminal.</p><a href="?mode=classic">Open Classic →</a></article></section>'
  );
}
function play() {
  if (!run) return "";
  const states = replayMarket(days, run.decisions);
  const n = dayIndex(),
    p = states.at(-1) || openingMarket(),
    d = days[n],
    e = catalog[d.event];
  const prices = states.map((s) => s.price),
    lo = Math.min(...prices),
    hi = Math.max(...prices);
  const points =
    prices.length === 1
      ? "0,18 160,18"
      : prices
          .map(
            (v, i) =>
              (prices.length === 1 ? 0 : (i * 160) / (prices.length - 1)) +
              "," +
              (32 - ((v - lo) * 28) / Math.max(1, hi - lo)),
          )
          .join(" ");
  return (
    '<section class="neon-play regime-' +
    d.regime.split(" ")[0].toLowerCase() +
    '">' +
    '<div class="neon-hud"><div><small>MARKET DAY</small><b>' +
    String(n + 1).padStart(2, "0") +
    " / 10</b></div>" +
    "<div><small>PORTFOLIO VALUE</small><b>" +
    units(portfolio(p)) +
    '</b></div><div><small>ROI</small><b class="' +
    (portfolio(p) >= 100000 ? "positive" : "negative") +
    '">' +
    roiText(portfolio(p)) +
    "</b></div>" +
    "<div><small>AVAILABLE USDT</small><b>" +
    units(p.usdt) +
    "</b></div><div><small>KUB EXPOSURE</small><b>" +
    units(p.kub) +
    "</b></div></div>" +
    '<section class="round-news ' +
    d.sentiment.toLowerCase() +
    '"><div class="round-news-symbol" aria-hidden="true">◈</div>' +
    '<div><p class="neon-kicker">BREAKING NEWS · ' +
    d.regime.toUpperCase() +
    "</p><h2>" +
    e.title +
    "</h2><p>" +
    e.context +
    " · " +
    d.risk +
    '</p></div><span class="sentiment-tag">' +
    d.sentiment +
    "</span></section>" +
    '<section class="kub-market-strip"><div><small>SIMULATED KUB / USDT MARKET</small><b>' +
    units(p.price) +
    '</b></div><svg viewBox="0 0 160 36" role="img" aria-label="Realized KUB price history">' +
    '<polyline points="' +
    points +
    '" fill="none" stroke="currentColor" stroke-width="2.5" /></svg></section>' +
    '<div class="city-frame"><canvas id="neon-scene" tabindex="0" aria-label="Neon City. Use arrow keys, WASD or destination buttons."></canvas>' +
    '<div class="city-caption"><span>● ' +
    d.regime.toUpperCase() +
    "</span><span>SIMULATED KUB / USDT</span></div></div>" +
    '<div class="city-controls"><div><p class="neon-kicker">DESTINATIONS</p><p>Explore freely. Confirm a decision to advance.</p></div>' +
    '<div class="destinations">' +
    districts
      .map((v, i) =>
        button(
          "go" + i,
          "<b>" +
            ["Exchange", "Safe House", "Cash Out Station", "DeFi Farm"][i] +
            "</b><small>" +
            ["Buy KUB", "Hodl", "Sell / Exit", "Earn with USDT"][i] +
            "</small>",
          "destination d" + i,
        ),
      )
      .join("") +
    '</div></div><p class="city-help">WASD / arrow keys · Tap the street · Select a destination</p></section>'
  );
}
function guide() {
  const sections = [
    [
      "Objective",
      "Start with 1,000 simulated USDT. Survive ten market days and maximize your portfolio value.",
    ],
    [
      "Modes",
      "Random Market uses a fresh seed and new mechanics. Friends Challenge shares the same seed and version. KUB Ranked and Classic use the three legacy scenarios and their original rules. Their Farm action converts all KUB at a 2% cost and earns 1% on USDT. Random Market farming preserves KUB and can lose USDT.",
    ],
    [
      "Market regimes",
      "Bull, Bear, Sideways and Chaos regimes influence event selection, return odds, volatility and DeFi risk. News can reverse unexpectedly.",
    ],
    [
      "Exchange / Buy KUB",
      "Spend half your available USDT on KUB. A 0.30% fee is deducted from the amount spent.",
    ],
    [
      "Safe House / Hodl",
      "Keep your allocation. Your KUB exposure moves with the market.",
    ],
    [
      "Cash Out Station / Sell or Exit",
      "Sell half or all of your KUB for USDT. A 0.30% trading fee applies to the amount sold.",
    ],
    [
      "DeFi Farm / Earn with USDT",
      "Participate with available USDT for one day. Yield boosts and airdrops are possible, as are depegs and exploits. KUB stays exposed. No USDT means farming is unavailable.",
    ],
    [
      "Portfolio and ROI",
      "Portfolio value is available USDT plus the market value of KUB holdings. ROI is the change from 1,000 USDT divided by 1,000. All calculations round down to cents.",
    ],
    [
      "Controls",
      "Use WASD or arrow keys, tap the street or select a destination. Exploring is free. Preview and confirm once to advance one day.",
    ],
    [
      "Ranks and challenges",
      "Survivor starts at 1,000 USDT, Cycle Rider at 1,200 and Market Legend at 1,500. Local badges track a first run, score milestones, visiting all four regimes and winning a challenge. Share your seed and target to challenge a friend. Link targets are unverified.",
    ],
    [
      "KUB verification",
      "Random Market results are local and unverified. Ranked uses the original contract-compatible decisions and scoring. Only a confirmed contract receipt can verify a ranked result. Connect a wallet in KUB Ranked to submit a completed run. Cancel if your wallet displays a security warning.",
    ],
    [
      "Simulation only",
      "All balances, prices, trades and yields are simulated. They have no connection to wallet balances or live prices. There is no wagering or real token trading.",
    ],
  ];
  return (
    '<section class="guide-hero"><canvas id="neon-scene" aria-label="Neon City artwork"></canvas><div>' +
    '<p class="neon-kicker">PLAYER HANDBOOK</p><h1>Game Guide</h1><div class="neon-buttons">' +
    button("guide-back", "← Back to game", "bright") +
    button("tutorial", "Replay Tutorial") +
    "</div></div></section>" +
    '<div class="guide-grid">' +
    sections
      .map(([h, p]) => "<section><h2>" + h + "</h2><p>" + p + "</p></section>")
      .join("") +
    "</div>"
  );
}
function results() {
  if (!run) return "";
  const states = replayMarket(days, run.decisions),
    score = portfolio(states[10]);
  const diff = run.target === null ? null : score - run.target;
  return (
    '<section class="neon-hero result-hero"><canvas id="neon-scene" aria-label="Neon City artwork"></canvas><div class="hero-shade"></div>' +
    '<div class="neon-hero-copy"><p class="neon-kicker">RUN COMPLETE / LOCAL · UNVERIFIED</p><h1>' +
    (diff === null
      ? "SURVIVED"
      : diff > 0
        ? "VICTORY"
        : diff === 0
          ? "DRAW"
          : "DEFEAT") +
    "<span>" +
    tier(score) +
    '</span></h1><p class="result-value ' + (score < 100000 ? "negative" : "positive") + '">' +
    units(score) +
    " · " +
    roiText(score) +
    " ROI</p>" +
    (diff !== null
      ? '<p class="challenge-note">Target ' +
        units(run.target!) +
        " · " +
        roiText(run.target!) +
        " ROI · Difference " +
        signed(diff) +
        "</p>"
      : "") +
    '<div class="neon-buttons">' +
    button("again", "Play Again →", "bright") +
    button("share", "Challenge a Friend") +
    button("card", "Share Result") +
    button("history", "Portfolio History") +
    "</div></div></section>" +
    '<section class="kub-achievements"><h2>Local achievements</h2><div class="neon-buttons">' +
    badgeNames
      .map(
        (name, i) =>
          '<span class="badge ' +
          (progress().badges & (1 << i) ? "earned" : "") +
          '">' +
          name +
          (progress().badges & (1 << i) ? " · Earned" : " · Locked") +
          "</span>",
      )
      .join("") +
    "</div></section>" +
    '<p class="kub-disclaimer">This procedural result is local and unverified. It cannot be submitted to the legacy KUB contract.</p>' +
    '<p><a class="kub-link" href="?mode=ranked">Open KUB Ranked →</a></p>'
  );
}
function render() {
  scene?.dispose();
  scene = undefined;
  app.innerHTML =
    '<div class="neon-shell ' +
    (reduced ? "reduce" : "") +
    '">' +
    nav() +
    (screen === "title"
      ? title()
      : screen === "play"
        ? play()
        : screen === "guide"
          ? guide()
          : results()) +
    '<footer class="neon-footer"><span>BUILT WITH AI / BUILT ON KUB</span><span>Simulated assets · No official endorsement</span></footer>' +
    '<p class="kub-disclaimer">Simulated balances are unrelated to wallet balances or live market prices.</p></div>';
  const canvas = app.querySelector<HTMLCanvasElement>("#neon-scene");
  if (!canvas) return;
  const d = days[dayIndex()];
  const mood =
    d?.regime === "Bull Market"
      ? "Bullish"
      : d?.regime === "Bear Market"
        ? "Bearish"
        : d?.regime === "Chaos Market"
          ? "Volatile"
          : "Neutral";
  scene = startCity(
    canvas,
    position,
    mood,
    visit,
    reduced,
    screen !== "play",
    screen === "play" && d ? catalog[d.event].title : "",
    true,
  );
}
function share() {
  if (!run || run.decisions.length !== 10) return;
  const score = portfolio(replayMarket(days, run.decisions)[10]);
  const url = seedChallengeUrl(run.seed, score, location.href);
  dialog(
    "Challenge a Friend",
    "<p>Same seed, same market. Target " +
      units(score) +
      " · " +
      roiText(score) +
      " ROI. Targets are unverified.</p>" +
      '<label class="share-label">Challenge URL<input id="seed-link" readonly></label><div class="neon-buttons">' +
      button("copy", "Copy Challenge Link", "bright") +
      button("x", "Share on X") +
      '</div><p id="copy-status" role="status"></p>',
  );
  modal.querySelector<HTMLInputElement>("#seed-link")!.value = url;
  modal.dataset.post =
    "I survived 10 days in Neon City! Starting capital: 1,000 USDT. Final portfolio: " +
    units(score) +
    ". ROI: " +
    roiText(score) +
    ". Same market. Different decisions. Think you can beat me? " +
    url;
}
function card() {
  if (!run || run.decisions.length !== 10) return;
  const score = portfolio(replayMarket(days, run.decisions)[10]);
  dialog(
    "Share Result",
    '<div id="card-preview"></div><div class="neon-buttons">' +
      button("download", "Download PNG", "bright") +
      button("share", "Challenge a Friend") +
      "</div>",
  );
  modal
    .querySelector("#card-preview")!
    .append(
      dynamicCard(
        score,
        run.target === null ? "Random Market" : "Friends Challenge",
      ),
    );
}
async function handle(id: string) {
  if (id === "wallet") {
    if (walletBusy) return;
    walletBusy = true;
    try {
      const w = await import("./wallet.ts");
      if (walletAccount) {
        await w.disconnect();
        walletAccount = "";
      } else {
        walletAccount = await w.connect();
        dialog("Wallet connected", "<p>Connected to KUB Mainnet.</p><p>Use KUB Ranked to submit a completed legacy run. Random Market scores remain local.</p><a class=\"kub-link\" href=\"?mode=ranked\">Open KUB Ranked →</a>");
      }
    } catch (e) {
      dialog("Wallet connection", '<p id="wallet-error"></p>');
      modal.querySelector("#wallet-error")!.textContent = e instanceof Error ? e.message.slice(0, 240) : "Connection unavailable.";
    } finally {
      walletBusy = false;
      render();
    }
    return;
  }
  if (id === "close") {
    close();
    return;
  }
  if (id === "home") {
    close();
    phase = "explore";
    screen = "title";
    render();
    return;
  }
  if (id === "start" || id === "resume" || id === "again") {
    start(
      id === "resume",
      id === "again" && (!!challenge || run?.target != null),
    );
    return;
  }
  if (id === "guide" && phase === "explore") {
    guideFrom = screen;
    screen = "guide";
    render();
    return;
  }
  if (id === "guide-back") {
    screen = guideFrom;
    render();
    return;
  }
  if (id === "tutorial") {
    lessonView("guide");
    return;
  }
  if (id === "lesson-next" && phase === "tutorial") {
    if (lesson === 3) endLesson();
    else lessonView(lessonFrom, lesson + 1);
    return;
  }
  if (id === "lesson-skip" && phase === "tutorial") {
    endLesson();
    return;
  }
  if (id === "enter" && phase === "news") {
    phase = "explore";
    close();
    return;
  }
  if (id === "next" && phase === "result" && run?.pending) {
    close();
    run = { ...run, pending: false };
    store();
    phase = "explore";
    if (run.decisions.length === 10) {
      completeProgress();
      screen = "results";
      render();
    } else {
      render();
      showNews();
    }
    return;
  }
  if (/^go[0-3]$/.test(id) && phase === "explore" && screen === "play") {
    scene?.go(Number(id[2]));
    return;
  }
  if (id === "preview-sell" || id === "preview-exit") {
    preview(id === "preview-sell" ? "sell" : "exit");
    return;
  }
  if (
    id.startsWith("confirm-") &&
    validActions.includes(id.slice(8) as Action)
  ) {
    confirm(id.slice(8) as Action);
    return;
  }
  if (id === "sound") {
    muted = !muted;
    save("muted", muted);
    tone(440);
    render();
    return;
  }
  if (id === "motion") {
    reduced = !reduced;
    save("reduced", reduced);
    render();
    return;
  }
  if (id === "share") {
    share();
    return;
  }
  if (id === "card") {
    card();
    return;
  }
  if (id === "copy") {
    const input = modal.querySelector<HTMLInputElement>("#seed-link")!;
    try {
      await navigator.clipboard.writeText(input.value);
      modal.querySelector("#copy-status")!.textContent =
        "Challenge link copied.";
    } catch {
      input.focus();
      input.select();
      modal.querySelector("#copy-status")!.textContent =
        "Select and copy the link.";
    }
    return;
  }
  if (id === "x") {
    window.open(
      "https://x.com/intent/post?text=" +
        encodeURIComponent(modal.dataset.post || ""),
      "_blank",
      "noopener,noreferrer",
    );
    return;
  }
  if (id === "download") {
    const canvas = modal.querySelector<HTMLCanvasElement>(
      "#card-preview canvas",
    );
    canvas?.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob),
        a = document.createElement("a");
      a.href = url;
      a.download = "crypto-survivor-neon-city.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
    return;
  }
  if (id === "history" && run) {
    const states = replayMarket(days, run.decisions);
    dialog(
      "Portfolio History",
      "<ol><li>Opening · " +
        units(100000) +
        "</li>" +
        run.decisions
          .map(
            (a, i) =>
              "<li>Day " +
              (i + 1) +
              " · " +
              actionNames[a] +
              " · " +
              units(portfolio(states[i + 1])) +
              "</li>",
          )
          .join("") +
        "</ol>",
    );
    return;
  }
  if (id === "board") {
    dialog(
      "KUB Leaderboard",
      "<p>Loading confirmed legacy personal bests…</p>",
    );
    try {
      const rows = await (
        await import("./wallet.ts")
      ).leadersAt(
        import.meta.env.VITE_GAME_CONTRACT ||
          "0x4aC88757c07a4a3c84Bb2b24205a16f358Fcf18F",
      );
      if (!modal.open || modal.getAttribute("aria-label") !== "KUB Leaderboard")
        return;
      dialog(
        "KUB Leaderboard",
        rows.length
          ? "<ol>" +
              rows
                .map(
                  (r) =>
                    "<li>" +
                    r.player.slice(0, 6) +
                    "…" +
                    r.player.slice(-4) +
                    " · " +
                    units(r.score) +
                    "</li>",
                )
                .join("") +
              "</ol>"
          : "<p>No confirmed scores yet.</p>",
      );
    } catch {
      if (modal.open && modal.getAttribute("aria-label") === "KUB Leaderboard")
        dialog(
          "KUB Leaderboard",
          "<p>Leaderboard is unavailable. Try again later.</p>",
        );
    }
  }
}
document.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>("[data-kub]");
  if (b) void handle(b.dataset.kub!);
});
window.addEventListener("cs-wallet-reset", () => {
  walletAccount = "";
  render();
});
matchMedia("(max-width: 600px)").addEventListener("change", () => {
  if (!modal.open && screen === "play") render();
});
render();
