import "./style.css";
import {
  actions,
  scenarios,
  tape,
  orders,
  history,
  total,
  tier,
  money,
} from "./engine.ts";
import { skyline, plot, candles } from "./graphics.ts";
import type { Proof } from "./wallet.ts";
const app = document.querySelector<HTMLElement>("#app")!,
  modal = document.querySelector<HTMLDialogElement>("#modal")!;
const ranked = new URLSearchParams(location.search).get("mode") === "ranked";
let reviewedFee = "";
const storagePrefix = ranked ? "cs-ranked." : "cs1.";
const read = (key: string) => {
  try {
    return JSON.parse(localStorage.getItem(storagePrefix + key) || "null");
  } catch {
    return null;
  }
};
const save = (key: string, value: unknown) => {
  try {
    localStorage.setItem(storagePrefix + key, JSON.stringify(value));
  } catch {
    /* Practice remains playable. */
  }
};
const saved = read("run");
let scenario = 0,
  decisions: number[] = [];
if (
  saved &&
  Number.isInteger(saved.scenario) &&
  saved.scenario >= 0 &&
  saved.scenario < 3 &&
  Array.isArray(saved.decisions) &&
  saved.decisions.length <= 10 &&
  saved.decisions.every(
    (a: unknown) => Number.isInteger(a) && Number(a) >= 0 && Number(a) < 4,
  )
) {
  scenario = saved.scenario;
  decisions = saved.decisions;
}
let runId =
  typeof saved?.runId === "string"
    ? saved.runId
    : Array.from(crypto.getRandomValues(new Uint32Array(3))).join("-");
save("run", { scenario, decisions, runId });
let muted = read("muted") === true,
  busy = false,
  status = "",
  proof: Proof | undefined,
  connected = "",
  boardRequested = false;
let audio: AudioContext | undefined;
const short = (s: string) => s.slice(0, 6) + "…" + s.slice(-4);
const btn = (id: string, label: string, cls = "") =>
  '<button type="button" data-id="' +
  id +
  '" class="' +
  cls +
  '">' +
  label +
  "</button>";
const labels = [
  "Invest ½ of USDT",
  "Keep positions",
  "Exit ½ of KUB",
  "Exit KUB · earn 1%",
];
const symbols = ["↗", "Ⅱ", "↘", "✣"];
function tone(a: number) {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    osc.type = "triangle";
    osc.frequency.value = [392, 330, 247, 494][a];
    gain.gain.setValueAtTime(0.055, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.13);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.14);
  } catch {}
}
let frame = 0;
function chart(animate = false) {
  cancelAnimationFrame(frame);
  const states = history(scenario, decisions);
  const price = document.querySelector<HTMLCanvasElement>("#price"),
    curve = document.querySelector<HTMLCanvasElement>("#curve");
  if (price) {
    const data = candles(states.map((s) => s.price));
    if (
      animate &&
      decisions.length &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const start = performance.now(),
        end = data.at(-1)!,
        open = data.at(-2)!;
      const draw = (time: number) => {
        const fraction = Math.min(1, Math.max(0, (time - start) / 240));
        data[data.length - 1] = open + (end - open) * fraction;
        plot(price, data, "candles");
        if (fraction < 1) frame = requestAnimationFrame(draw);
      };
      draw(start);
    } else plot(price, data, "candles");
  }
  if (curve) plot(curve, states.map(total), "line");
}
function render(animate = false) {
  const states = history(scenario, decisions),
    n = decisions.length,
    done = n === 10,
    p = states[n],
    value = total(p),
    profit = value - 100000;
  const previous = n ? tape[orders[scenario][n - 1]] : null,
    news = tape[orders[scenario][Math.min(n, 9)]];
  app.innerHTML = `<header><div class="bar wrap"><div class="brand"><i class="brandmark">ϟ</i> SURVIVOR<span>/</span>${ranked ? "KUB RANKED" : "CLASSIC"}</div><nav><a class="classic-return" href="./">Neon City</a><a class="classic-return" href="${ranked ? "?mode=classic" : "?mode=ranked"}">${ranked ? "Classic Mode" : "KUB Ranked"}</a>${btn("rules", "How to play")}${btn("sound", muted ? "Sound off" : "Sound on", "sound")}${btn("wallet", connected ? "Disconnect " + short(connected) : "Connect Wallet", "wallet")}</nav></div></header>
 <div class="wrap"><section class="hero"><div><span class="eyebrow"><b class="dot"></b> ${ranked ? "KUB RANKED / LEGACY RULES" : "CLASSIC / LEGACY RULES"}</span><h1>CRYPTO <em>SURVIVOR</em></h1><p>Survive the Market. Master the Chaos. Beat Your Friends.</p></div><canvas id="city" aria-label="Original pixel art of a moonlit trading district"></canvas></section>
 <div class="session"><strong><b class="dot"></b> ${done ? "SESSION CLOSED" : "PRACTICE SESSION"}</strong><span>V1 / ${scenarios[scenario]}</span><div class="roundtrack" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => '<i class="' + (i < n ? "lit" : i === n ? "now" : "") + '"></i>').join("")}</div><strong>ROUND ${String(Math.min(n + 1, 10)).padStart(2, "0")} / 10</strong></div>
 <div class="grid"><div class="left"><section class="panel market"><div class="panelhead"><span class="eyebrow">MARKET TERMINAL</span><span class="chip">SIMULATED</span></div><div class="pair"><i class="coin">Λ</i><div><h2>KUB <small>/ USDT</small></h2><span class="sub">Arcade Index</span></div><div class="price"><b>${money(p.price)}</b><small class="${previous && previous[4] < 0 ? "down" : "up"}">${previous ? (previous[4] > 0 ? "+" : "") + previous[4] / 100 + "% last round" : "Opening price"}</small></div></div><canvas id="price" aria-label="KUB candlestick price history"></canvas><div class="axis"><span>MARKET OPEN</span><span>ROUND ${String(n).padStart(2, "0")}</span></div></section>
 <section class="panel news"><div class="panelhead"><span class="eyebrow">⌁ &nbsp; MARKET WIRE</span><span class="sent">${done ? "CLOSING BELL" : news[3].toUpperCase()}</span></div><h2>${done ? "The market has closed" : news[1]}</h2><p>${done ? "Review your run or take on the next market scenario." : news[2].replace(/\bARC\b/g, "KUB")}</p></section></div>
 <div class="right"><section class="panel portfolio"><div class="panelhead"><span class="eyebrow">YOUR PORTFOLIO</span><span class="chip">LOCAL</span></div><strong class="balance">${money(value)}</strong><span class="${profit < 0 ? "down" : "up"} mono">${profit >= 0 ? "+" : "−"}${money(Math.abs(profit))} · ${(profit / 1000).toFixed(2)}% return</span><canvas id="curve" aria-label="Local portfolio value by round"></canvas><div class="stat"><span><i></i>Available USDT</span><b>${money(p.cash)}</b></div><div class="stat"><span><i></i>KUB exposure</span><b>${money(p.risk)}</b></div></section>
 <section class="panel controls"><div class="panelhead"><span class="eyebrow">${done ? "RUN RESULTS" : "DECISION DESK"}</span><span class="sub">${done ? (proof ? "Confirmed on KUB" : "Local practice") : "Pick one"}</span></div>${done ? `<h2>${tier(value)}</h2><p>Final score <b>${money(value)}</b></p><p>Practice best <b>${money(Math.max(value, Number(read("best")) || 0))}</b></p>${btn("submit", proof ? "View confirmed score" : "Verify Score on KUB", "verify-score")}${proof ? '<div class="confirmed-score"><p>Verified score <b>' + money(proof.score) + '</b></p><a class="transaction-hash" target="_blank" rel="noopener noreferrer" href="https://www.kubscan.com/tx/' + proof.hash + '">' + proof.hash + '</a></div>' : ""}${btn("replay", "Play again →", "result-replay")}` : `<div class="actions">${actions.map((name, i) => btn("a" + i, '<span class="symbol">' + symbols[i] + "</span><b>" + name + "</b><small>" + labels[i] + "</small>", "action a" + i)).join("")}</div>`}</section></div></div>
 <div class="lower"><div><b class="eyebrow">TRADE LOG</b><span>${previous ? actions[decisions[n - 1]] + " · " + previous[0] + " · KUB " + (previous[4] > 0 ? "+" : "") + previous[4] / 100 + "%" : "Opening balance credited · " + money(100000)}</span></div>${btn("history", "Run history ↗")}</div>
 <footer><span>CRYPTO SURVIVOR &nbsp; / &nbsp; V1.0</span><a href="/third-party-licenses.txt" target="_blank" rel="noopener">Third-party notices</a>${btn("board", "KUB leaderboard ↗")}</footer><p id="status" role="status"></p></div>`;
  app.querySelector<HTMLElement>("#status")!.textContent = status;
  skyline(document.querySelector("#city")!);
  chart(animate);
}
function dialog(title: string, content: string) {
  modal.innerHTML =
    '<div class="panelhead"><h2>' +
    title +
    "</h2>" +
    btn("close", "Close ×") +
    "</div>" +
    content;
  if (!modal.open) modal.showModal();
}
const describe = (err: unknown) =>
  Number((err as { code?: number })?.code) === 4001
    ? "Wallet request declined. Your practice run is saved."
    : err instanceof Error
      ? err.message.slice(0, 240)
      : "Action unavailable.";
async function wallet() {
  return import("./wallet.ts");
}
function showProof() {
  if (!proof) return;
  dialog(
    "Confirmed on KUB",
    "<p>Verified account <b>" +
      short(proof.player) +
      "</b></p><p>Run score <b>" +
      money(proof.score) +
      "</b></p><p>Best for this account <b>" +
      money(proof.best) +
      "</b></p><p>Achievement <b>" +
      proof.achievement +
      '</b></p><p>Transaction hash</p><p class="transaction-hash">' + proof.hash + '</p><a target="_blank" rel="noopener noreferrer" href="https://www.kubscan.com/tx/' +
      proof.hash +
      '">Open receipt on KUB Scan ↗</a>',
  );
}
async function handle(id: string) {
  if (id === "close") {
    modal.close();
    return;
  }
  if (id === "rules") {
    dialog(
      "How to survive",
      "<p>Start with $1,000 in simulated USDT. Read each signal, then choose one action before KUB moves. Your score is USDT plus the marked value of KUB after ten rounds.</p><ul><li><b>Buy</b> moves half your USDT into KUB.</li><li><b>Hold</b> carries your positions forward.</li><li><b>Sell</b> moves half your KUB into USDT.</li><li><b>Farm</b> exits all KUB at a 2% conversion cost, then earns 1% on your USDT.</li></ul><p>Survivor starts at $1,000, Cycle rider at $1,200 and Market legend at $1,500. Replay cycles through three V1 scenarios.</p>",
    );
    return;
  }
  if (id === "sound") {
    muted = !muted;
    save("muted", muted);
    if (!muted) tone(0);
    render();
    return;
  }
  if (id === "history") {
    const states = history(scenario, decisions);
    dialog(
      "Portfolio history",
      "<ol><li>Opening balance <b>$1,000.00</b></li>" +
        decisions
          .map(
            (a, i) =>
              "<li>" +
              actions[a] +
              " · " +
              tape[orders[scenario][i]][0] +
              " <b>" +
              money(total(states[i + 1])) +
              "</b></li>",
          )
          .join("") +
        "</ol>",
    );
    return;
  }
  if (/^a[0-3]$/.test(id) && decisions.length < 10) {
    const a = Number(id[1]);
    tone(a);
    decisions.push(a);
    save("run", { scenario, decisions, runId });
    if (decisions.length === 10)
      save(
        "best",
        Math.max(
          Number(read("best")) || 0,
          total(history(scenario, decisions)[10]),
        ),
      );
    render(true);
    if (decisions.length === 10) {
      requestAnimationFrame(() => {
        const verify = app.querySelector<HTMLButtonElement>('[data-id="submit"]');
        verify?.focus({ preventScroll: true });
        verify?.scrollIntoView({ block: "center", behavior: "instant" });
      });
    }
    if (decisions.length < 10)
      app
        .querySelector<HTMLButtonElement>("[data-id=" + id + "]")
        ?.focus({ preventScroll: true });
    return;
  }
  if (id === "replay" && !busy) {
    runId = Array.from(crypto.getRandomValues(new Uint32Array(3))).join("-");
    scenario = (scenario + 1) % 3;
    decisions = [];
    proof = undefined;
    status = "";
    save("run", { scenario, decisions, runId });
    render();
    return;
  }
  if (busy) return;
  if (id === "board") {
    if (boardRequested) return;
    boardRequested = true;
    try {
      const rows = await (await wallet()).leaders();
      dialog(
        "Confirmed leaderboard",
        rows.length
          ? "<ol>" +
              rows
                .map(
                  (r) =>
                    "<li>" +
                    short(r.player) +
                    " <b>" +
                    money(r.score) +
                    "</b></li>",
                )
                .join("") +
              "</ol>"
          : "<p>No confirmed scores yet.</p>",
      );
    } catch (e) {
      dialog("Confirmed leaderboard", '<p id="boardmsg"></p>');
      modal.querySelector("#boardmsg")!.textContent = describe(e);
    } finally {
      boardRequested = false;
    }
    return;
  }
  if (id === "wallet" || id === "submit" || id === "confirm") {
    busy = true;
    try {
      const w = await wallet();
      if (id === "wallet") {
        if (connected) {
          await w.disconnect();
          connected = "";
        } else connected = await w.connect();
        status = connected ? "Connected to KUB Mainnet." : "Disconnected.";
      } else if (decisions.length === 10) {
        if (proof) {
          showProof();
          return;
        }
        if (id === "submit") {
          const pending = w.pending(runId, scenario, decisions);
          if (pending) {
            proof = await w.confirm(runId, pending, scenario, decisions);
            showProof();
            return;
          }
          w.requireDeployment();
          connected = await w.connect();
          const fee = await w.quote(scenario, decisions);
          reviewedFee = fee;
          dialog(
            "Verify this run",
            "<p>One KUB Mainnet transaction submits all ten decisions. The contract replays them and records your best score.</p><p>Transfer amount <b>0 KUB</b></p><p>Estimated network fee <b>" +
              fee +
              " KUB</b></p><p>Review the destination and fee in your wallet. If it shows a security warning, cancel and do not proceed.</p>" +
              btn("confirm", "Continue to wallet", "primary"),
          );
          return;
        }
        modal.close();
        status = "Waiting for wallet and network confirmation…";
        render();
        if (!reviewedFee) throw Error("Review the network fee before submitting.");
        proof = await w.submit(runId, scenario, decisions, reviewedFee);
        reviewedFee = "";
        showProof();
        status = "Score confirmed on KUB Mainnet.";
      }
    } catch (e) {
      status = describe(e);
      dialog("KUB connection", '<p id="errmsg"></p>');
      modal.querySelector("#errmsg")!.textContent = status;
    } finally {
      busy = false;
      render();
    }
  }
}
document.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>("[data-id]");
  if (b) void handle(b.dataset.id!);
});
window.addEventListener("cs-wallet-reset", () => {
  connected = "";
  reviewedFee = "";
  status = "Wallet account or network changed. Reconnect to continue.";
  render();
});
window.addEventListener("resize", () => chart());
render();

