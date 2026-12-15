import "./neon.css";
import "./neon-kub.css";
import {
  actions,
  history,
  money,
  orders,
  scenarios,
  tape,
  tier,
  total,
} from "./engine.ts";
import {
  districts,
  startCity,
  type CityPosition,
  type CityScene,
} from "./neon-city.ts";
import { challengeUrl, parseChallenge, resultCard } from "./neon-share.ts";
import { allocation, mechanics, newsFor, reportFor } from "./neon-learning.ts";
import type { Proof } from "./wallet.ts";

const app = document.querySelector<HTMLElement>("#app")!;
const modal = document.querySelector<HTMLDialogElement>("#modal")!;
document.body.classList.add("kub-edition");
const ranked = new URLSearchParams(location.search).get("mode") === "ranked";
const read = (k: string): any => {
  try {
    return JSON.parse(localStorage.getItem("cs2." + k) || "null");
  } catch {
    return null;
  }
};
const save = (k: string, v: unknown) => {
  try {
    localStorage.setItem("cs2." + k, JSON.stringify(v));
  } catch {}
};
const btn = (id: string, label: string, cls = "") =>
  '<button type="button" data-neon="' +
  id +
  '" class="' +
  cls +
  '">' +
  label +
  "</button>";
const challenge = parseChallenge(location.search);
const invalidChallenge =
  new URLSearchParams(location.search).has("challenge") && !challenge;
type Run = {
  scenario: number;
  decisions: number[];
  challengeTarget: number | null;
  pendingResult?: boolean;
  runId?: string;
};
function validRun(r: any): r is Run {
  return (
    !!r &&
    Number.isInteger(r.scenario) &&
    r.scenario >= 0 &&
    r.scenario < 3 &&
    Array.isArray(r.decisions) &&
    r.decisions.length <= 10 &&
    r.decisions.every(
      (a: unknown) => Number.isInteger(a) && Number(a) >= 0 && Number(a) < 4,
    ) &&
    (r.pendingResult === undefined || typeof r.pendingResult === "boolean") &&
    (!r.pendingResult || r.decisions.length > 0) &&
    (r.challengeTarget === null ||
      (Number.isInteger(r.challengeTarget) &&
        r.challengeTarget > 0 &&
        r.challengeTarget < 100000000))
  );
}
const saved = read("run");
let run: Run = validRun(saved)
  ? saved
  : { scenario: 0, decisions: [], challengeTarget: null };
type Mode = "title" | "arcade" | "results" | "guide";
let mode: Mode = "title";
let phase: "explore" | "news" | "tutorial" | "result" = "explore";
let guideFrom: Exclude<Mode, "guide"> = "title";
let tutorialReturn: "arcade" | "guide" = "arcade";
let lesson = 0;
let position: CityPosition = { x: 265, y: 207 };
let scene: CityScene | undefined,
  selected = -1;
let muted = read("muted") !== false;
let verifying = false, reviewedFee = "";
let walletAccount = "", walletBusy = false;
let verified: Proof | undefined;
let reduced =
  read("reduced") === null
    ? matchMedia("(prefers-reduced-motion: reduce)").matches
    : !!read("reduced");
let audio: AudioContext | undefined,
  music: number | undefined,
  beat = 0;
const locals = [
  "The ticker moves faster than my coffee budget.",
  "I keep a spare umbrella and a spare thesis.",
  "Everybody wants an exit. The station charges for the trip.",
  "Our crops compound quietly. The loud ones usually wilt.",
  "The billboard says conviction. My ledger says position size.",
];
function note(
  freq: number,
  duration: number,
  volume: number,
  type: OscillatorType = "sine",
) {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
    const t = audio.currentTime,
      o = audio.createOscillator(),
      g = audio.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    o.connect(g);
    g.connect(audio.destination);
    o.start(t);
    o.stop(t + duration + 0.02);
  } catch {}
}
function soundtrack() {
  if (muted) {
    if (music) clearInterval(music);
    music = undefined;
    return;
  }
  if (music) return;
  const tick = () => {
    const seq = [164.81, 220, 246.94, 220, 146.83, 196, 220, 196];
    note(seq[beat % 8], 0.43, 0.009, "triangle");
    if (beat % 4 === 0) note(seq[beat % 8] / 2, 0.7, 0.014);
    beat++;
  };
  tick();
  music = window.setInterval(tick, 480);
}
function sound(i = 0) {
  if (!muted) {
    soundtrack();
    note([440, 330, 277, 554][i] || 440, 0.16, 0.045, "triangle");
  }
}
const roi = (score: number) =>
  ((score - 100000) / 1000 >= 0 ? "+" : "") +
  ((score - 100000) / 1000).toFixed(2) +
  "%";
const stamp = (mask: number) =>
  [1, 2, 4].filter((b) => mask & b).length +
  "/3 scenario stamps" +
  (mask & 16 ? " · Market legend" : mask & 8 ? " · Cycle rider" : "");
function localMask() {
  return Number(read("badges")) || 0;
}
function currentRunId() {
  return run.runId || "neon-legacy-" + run.scenario + "-" + run.decisions.join("");
}
function setRun(r: Run) {
  run = r;
  save("run", r);
}
function dialog(title: string, html: string, gate = "") {
  scene?.pause();
  if (gate) modal.dataset.gate = gate;
  else delete modal.dataset.gate;
  modal.classList.toggle("reduce", reduced);
  modal.dataset.view = title;
  modal.setAttribute("aria-label", title);
  modal.innerHTML =
    '<div class="neon-dialog-head"><h2>' +
    title +
    "</h2>" +
    (gate ? "" : btn("close", "Close ×", "quiet")) +
    "</div>" +
    html;
  if (!modal.open) modal.showModal();
}
function showVerified(p: Proof) {
  verified = p;
  if (mode === "results") render();
  dialog("Confirmed on KUB", "<p>Score <b>" + money(p.score) + "</b></p><p>Personal best <b>" + money(p.best) + "</b></p><p>" + p.achievement + '</p><p class="transaction-hash">' + p.hash + '</p><a target="_blank" rel="noopener noreferrer" href="https://www.kubscan.com/tx/' + p.hash + '">Open receipt on KUB Scan ↗</a>');
}
function showWalletError(e: unknown) {
  dialog("KUB connection", '<p id="wallet-error"></p>');
  modal.querySelector("#wallet-error")!.textContent = e instanceof Error ? e.message.slice(0, 240) : "Connection unavailable.";
}
function close() {
  delete modal.dataset.gate;
  delete modal.dataset.view;
  app.querySelector(".neon-shell")?.removeAttribute("data-lesson");
  if (modal.open) modal.close();
  scene?.resume();
  selected = -1;
}
modal.addEventListener("close", () => {
  if (modal.open) return;
  scene?.resume();
  selected = -1;
});
modal.addEventListener("cancel", (e) => {
  if (modal.dataset.gate) e.preventDefault();
});
const signed = (n: number) => (n < 0 ? "−" : "+") + money(Math.abs(n));
const percent = (bps: number) =>
  (bps > 0 ? "+" : "") + (bps / 100).toFixed(2) + "%";
const lessons = [
  [
    "Read the wire",
    "Breaking News introduces each market day. Read the headline, context and sentiment before choosing a position.",
    "WIRE",
  ],
  [
    "Explore the district",
    "Move with WASD or arrow keys, tap the street, or choose a destination. Exploring never advances the day.",
    "MOVE",
  ],
  [
    "Visit a location",
    "Exchange, Safe House, Cash Out Station and DeFi Farm each offer one action. Enter a door to preview it.",
    "STOPS",
  ],
  [
    "Confirm your decision",
    "Review the immediate allocation, then confirm to advance one market day. Cancel to keep exploring. Your daily result explains what happened.",
    "CONFIRM",
  ],
] as const;
function lessonArt(index: number) {
  const art = [
    '<span class="lesson-wire"><b>WIRE</b><i></i><i></i><em>Sentiment</em></span>',
    '<span class="lesson-keys"><b>W</b><b>A</b><b>S</b><b>D</b><em>Tap to move</em></span>',
    '<span class="lesson-stops"><b>EX</b><b>SH</b><b>CO</b><b>DF</b></span>',
    '<span class="lesson-confirm"><b>Preview</b><i>→</i><b>Confirm</b></span>',
  ];
  return (
    '<div class="lesson-art lesson-' +
    index +
    '" aria-hidden="true">' +
    art[index] +
    "</div>"
  );
}
function tutorial(from: "arcade" | "guide", index = 0) {
  tutorialReturn = from;
  lesson = index;
  phase = "tutorial";
  app.querySelector(".neon-shell")?.setAttribute("data-lesson", String(index));
  const [title, copy] = lessons[lesson];
  dialog(
    "Arcade Tutorial",
    '<p class="neon-kicker">LESSON ' +
      (lesson + 1) +
      " / " +
      lessons.length +
      "</p>" +
      lessonArt(lesson) +
      "<h3>" +
      title +
      "</h3><p>" +
      copy +
      '</p><div class="neon-buttons">' +
      btn(
        "lesson-next",
        lesson === lessons.length - 1 ? "Finish tutorial" : "Next lesson →",
        "bright",
      ) +
      btn("lesson-skip", "Skip tutorial", "quiet") +
      "</div>",
    "tutorial",
  );
}
function finishTutorial() {
  if (phase !== "tutorial") return;
  save("tutorial-complete", true);
  close();
  phase = "explore";
  if (tutorialReturn === "arcade") showNews();
}
function showNews() {
  if (mode !== "arcade" || run.decisions.length >= 10) return;
  phase = "news";
  const news = newsFor(run.scenario, run.decisions.length);
  const event = news.event;
  dialog(
    "Breaking News",
    '<div class="news-burst event-' +
      news.index +
      " mood-" +
      event[3].toLowerCase() +
      '">' +
      '<div class="burst-art" aria-hidden="true"><span>' +
      news.symbol +
      "</span><i></i><i></i><i></i></div>" +
      '<div><p class="neon-kicker">DAY ' +
      String(run.decisions.length + 1).padStart(2, "0") +
      " / 10 · MARKET WIRE</p>" +
      "<h3>" +
      event[0] +
      '</h3><span class="sentiment-tag">' +
      event[3] +
      "</span></div></div>" +
      "<h4>" +
      event[1] +
      "</h4><p>" +
      event[2].replace(/\bARC\b/g, "KUB") +
      "</p>" +
      '<div class="market-context"><b>Market context</b><p>' +
      news.context +
      "</p></div>" +
      '<div class="neon-buttons">' +
      btn("enter-city", "Enter the city →", "bright") +
      "</div>",
    "news",
  );
  // Each existing event has its own short, original cue. Muted audio stays silent.
  if (!muted)
    note(
      [440, 294, 659, 196, 523, 330, 587, 220, 494, 370][news.index],
      0.24,
      0.04,
      "triangle",
    );
}
function showDaily() {
  if (!run.decisions.length) return;
  phase = "result";
  const r = reportFor(run.scenario, run.decisions);
  const impact = r.marketImpact;
  dialog(
    "Daily Market Result",
    '<p class="neon-kicker">DAY ' +
      (r.day + 1) +
      " · " +
      r.news.event[0].toUpperCase() +
      "</p>" +
      '<div class="daily-delta ' +
      (r.profit < 0 ? "negative" : "positive") +
      '">' +
      signed(r.profit) +
      "<small>Daily profit / loss</small></div>" +
      "<p><b>Selected action · " +
      r.actionName +
      "</b></p><p>" +
      mechanics[r.action] +
      "</p>" +
      '<div class="daily-table"><div><span>Portfolio</span><b>' +
      money(r.previous) +
      " → " +
      money(r.current) +
      "</b></div>" +
      "<div><span>USDT</span><b>" +
      money(r.before.cash) +
      " → " +
      money(r.after.cash) +
      "</b></div>" +
      "<div><span>KUB exposure</span><b>" +
      money(r.before.risk) +
      " → " +
      money(r.after.risk) +
      "</b></div></div>" +
      '<div class="market-context"><b>Market outcome · KUB ' +
      percent(r.news.event[4]) +
      "</b>" +
      "<p>After the action, market repricing changed your KUB exposure by " +
      signed(impact) +
      ". USDT changed by " +
      signed(r.immediate.cash - r.before.cash) +
      " during allocation.</p></div>" +
      '<div class="neon-buttons">' +
      btn(
        "next-day",
        run.decisions.length === 10
          ? "View final results →"
          : "Continue to next day →",
        "bright",
      ) +
      "</div>",
    "result",
  );
}
function nextDay() {
  if (phase !== "result" || !run.pendingResult) return;
  close();
  setRun({ ...run, pendingResult: false });
  phase = "explore";
  if (run.decisions.length === 10) {
    const value = total(history(run.scenario, run.decisions)[10]);
    let mask = localMask() | (1 << run.scenario);
    if (value >= 120000) mask |= 8;
    if (value >= 150000) mask |= 16;
    save("badges", mask);
    save("best", Math.max(Number(read("best")) || 0, value));
    mode = "results";
    render();
    if (ranked) requestAnimationFrame(() => {
      const verify = app.querySelector<HTMLButtonElement>('[data-neon="verify"]');
      verify?.focus({ preventScroll: true });
      verify?.scrollIntoView({ block: "center", behavior: "instant" });
    });
  } else {
    render();
    showNews();
  }
}
function start(resume = false, replay = false) {
  close();
  sound();
  if (!resume) {
    verified = undefined;
    const scenario =
      challenge?.scenario ?? (replay ? (run.scenario + 1) % 3 : 0);
    setRun({
      scenario,
      decisions: [],
      challengeTarget: challenge?.target ?? null,
      runId: "neon-" + Array.from(crypto.getRandomValues(new Uint32Array(3))).join("-"),
    });
  }
  position = { x: 265, y: 207 };
  phase = "explore";
  mode =
    run.decisions.length === 10 && !run.pendingResult ? "results" : "arcade";
  render();
  if (mode === "arcade") {
    if (run.pendingResult) showDaily();
    else if (!read("tutorial-complete")) tutorial("arcade");
    else showNews();
  }
}
function preview(i: number) {
  if (phase !== "explore" || mode !== "arcade") return;
  selected = i;
  const d = districts[i];
  const before = history(run.scenario, run.decisions).at(-1)!;
  const immediate = allocation(before, i);
  dialog(
    d.name,
    '<p class="neon-kicker">DAY ' +
      (run.decisions.length + 1) +
      " · ACTION PREVIEW</p><p>" +
      mechanics[i] +
      "</p>" +
      '<div class="daily-table"><div><span>USDT after action</span><b>' +
      money(before.cash) +
      " → " +
      money(immediate.cash) +
      "</b></div>" +
      "<div><span>KUB after action</span><b>" +
      money(before.risk) +
      " → " +
      money(immediate.risk) +
      "</b></div></div>" +
      '<p class="sub">Immediate allocation only. Market prices may move afterward. Amounts round down to cents.</p>' +
      '<p>Exploring is free. Confirm to advance the market by one day.</p><div class="neon-buttons">' +
      btn("decision", "Confirm " + actions[i], "bright") +
      btn("close", "Keep exploring", "quiet") +
      "</div>",
  );
}
function decide() {
  if (
    mode !== "arcade" ||
    phase !== "explore" ||
    selected < 0 ||
    run.decisions.length >= 10
  )
    return;
  const i = selected;
  const next = [...run.decisions, i];
  close();
  sound(i);
  setRun({ ...run, decisions: next, pendingResult: true });
  phase = "result";
  render();
  showDaily();
}
function titleMarkup() {
  const resumable =
    validRun(run) &&
    run.decisions.length > 0 &&
    (run.decisions.length < 10 || run.pendingResult) &&
    (!challenge ||
      (run.scenario === challenge.scenario &&
        run.challengeTarget === challenge.target));
  return (
    '<section class="neon-hero"><canvas id="neon-scene" aria-label="Animated original pixel art of Neon City"></canvas>' +
    '<div class="hero-shade"></div><div class="neon-hero-copy"><p class="neon-kicker"><i></i> ' + (ranked ? "RANKED ARCADE / KUB" : "ARCADE DISTRICT / 01") + '</p>' +
    '<h1>CRYPTO<br> SURVIVOR<span>NEON CITY</span></h1><p class="neon-tag">Same Market. Different Decisions. Only the Smartest Survive.</p>' +
    (challenge
      ? '<p class="challenge-note">Challenge · ' +
        scenarios[challenge.scenario] +
        " · Target " +
        money(challenge.target) +
        " <small>Unverified URL target</small></p>"
      : invalidChallenge
        ? '<p class="challenge-note">Invalid challenge link. Start a normal run below.</p>'
        : "") +
    '<div class="neon-buttons">' +
    btn("start", challenge ? "Play Challenge" : ranked ? "Play Ranked Arcade →" : "Play Arcade →", "bright") +
    (resumable ? btn("resume", "Resume Arcade", "quiet") : "") +
    (ranked ? btn("random", "Random Market", "quiet") : btn("ranked", "Ranked Arcade", "quiet")) +
    btn("guide", "Game Guide", "quiet") +
    "</div></div></section>" +
    '<section class="district-strip"><div><p class="neon-kicker">CITY DIRECTORY</p><h2>Four stops. Ten market days.</h2></div>' +
    districts
      .map(
        (d, i) =>
          '<div class="district-mini d' +
          i +
          '"><b>0' +
          (i + 1) +
          "</b><span>" +
          d.name +
          "</span><small>" +
          actions[i] +
          "</small></div>",
      )
      .join("") +
    "</section>"
  );
}
function arcadeMarkup() {
  const n = run.decisions.length,
    day = run.pendingResult ? n - 1 : n,
    states = history(run.scenario, run.decisions),
    p = states[n],
    value = total(p);
  const news = newsFor(run.scenario, Math.min(day, 9)),
    event = news.event,
    mood = event[3];
  return (
    '<section class="neon-play"><div class="neon-hud"><div><small>MARKET DAY</small><b>' +
    String(Math.min(day + 1, 10)).padStart(2, "0") +
    " / 10</b></div>" +
    "<div><small>PORTFOLIO</small><b>" +
    money(value) +
    '</b></div><div><small>RETURN</small><b class="' +
    (value >= 100000 ? "positive" : "negative") +
    '">' +
    roi(value) +
    "</b></div>" +
    "<div><small>USDT / KUB</small><b>" +
    money(p.cash) +
    " / " +
    money(p.risk) +
    "</b></div>" +
    '<div><small>SENTIMENT</small><b class="mood">' +
    mood +
    "</b></div></div>" +
    '<section class="round-news event-' +
    news.index +
    " mood-" +
    mood.toLowerCase() +
    '" aria-label="Current market news">' +
    '<div class="round-news-symbol" aria-hidden="true">' +
    news.symbol +
    '</div><div><p class="neon-kicker">BREAKING NEWS · DAY ' +
    String(Math.min(day + 1, 10)).padStart(2, "0") +
    "</p><h2>" +
    event[0] +
    " <span>" +
    event[1] +
    "</span></h2><p>" +
    event[2].replace(/\bARC\b/g, "KUB") +
    '</p></div><span class="sentiment-tag">' +
    mood +
    "</span></section>" +
    '<div class="city-frame"><canvas id="neon-scene" aria-label="Neon City. Move with WASD, arrow keys or destination buttons." tabindex="0"></canvas>' +
    '<div class="city-caption"><span>● LIVE DISTRICT</span><span>' +
    scenarios[run.scenario] +
    "</span></div></div>" +
    '<div class="city-controls"><div><p class="neon-kicker">DESTINATIONS</p><p>Walk to a door or choose a stop. Confirm an action to advance.</p></div>' +
    '<div class="destinations">' +
    districts
      .map((d, i) =>
        btn(
          "go" + i,
          "<b>" + d.name + "</b><small>" + actions[i] + "</small>",
          "destination d" + i,
        ),
      )
      .join("") +
    "</div></div>" +
    '<div class="city-foot"><p class="city-help">WASD / arrow keys · Tap the street to move · Select a destination on mobile</p>' +
    btn("talk", "Talk to locals", "quiet") +
    "</div></section>"
  );
}
function guideMarkup() {
  return (
    '<section class="guide-hero"><canvas id="neon-scene" aria-label="Neon City artwork"></canvas>' +
    '<div><p class="neon-kicker">PLAYER HANDBOOK / 01</p><h1>Game Guide</h1>' +
    "<p>Ten market days. One simulated portfolio. Make each decision count.</p>" +
    '<div class="neon-buttons">' +
    btn("guide-back", "← Back to game", "bright") +
    btn("tutorial-replay", "Replay Tutorial", "quiet") +
    "</div></div></section>" +
    '<div class="guide-grid">' +
    '<section><p class="neon-kicker">01 / OBJECTIVE</p><h2>Survive the market</h2>' +
    "<p>Start with $1,000 in simulated money, survive ten market days and maximize your final portfolio. Exploring the city does not advance time.</p></section>" +
    '<section><p class="neon-kicker">02 / MARKET WIRE</p><h2>Read the news</h2>' +
    "<p>Each day starts with a headline, context and sentiment. Bullish, bearish, cautious, neutral and volatile signals describe the market mood. Signals carry uncertainty and do not reveal the next price.</p></section>" +
    '<section class="guide-wide"><p class="neon-kicker">03 / CITY DIRECTORY</p><h2>Four financial locations</h2>' +
    '<div class="guide-districts">' +
    districts
      .map(
        (d, i) =>
          '<article class="d' +
          i +
          '"><b class="guide-icon" aria-hidden="true">' +
          ["▥", "⌂", "▣", "✣"][i] +
          "</b><h3>" +
          d.name +
          " / " +
          actions[i] +
          "</h3><p>" +
          mechanics[i] +
          "</p></article>",
      )
      .join("") +
    "</div><p>Allocation and yield use integer cents and round down. The market then reprices remaining KUB exposure. Confirming an action advances exactly one day.</p></section>" +
    '<section><p class="neon-kicker">04 / CONTROLS</p><h2>Move and confirm</h2>' +
    "<p>Use WASD or arrow keys on desktop. On touch screens, tap the street or choose a destination. Enter a building to preview an action. Cancel to keep exploring or confirm to advance.</p></section>" +
    '<section><p class="neon-kicker">05 / PORTFOLIO</p><h2>Read your balance</h2>' +
    "<p>USDT is simulated stable cash. KUB exposure is the current value of your market position. Portfolio value is USDT plus KUB exposure. ROI is the change from $1,000 divided by $1,000, expressed as a percentage.</p></section>" +
    '<section><p class="neon-kicker">06 / PROGRESSION</p><h2>Ranks and achievements</h2>' +
    "<p>Bag holder is below $1,000. Survivor starts at $1,000, Cycle rider at $1,200 and Market legend at $1,500. Local scenario stamps and return milestones accumulate across completed runs.</p></section>" +
    '<section><p class="neon-kicker">07 / FRIENDS</p><h2>Challenge and share</h2>' +
    "<p>Share a scenario link from the results screen. Friends face the same scenario with their own decisions. Link targets are editable and unverified. Download a PNG card or prepare an X post.</p></section>" +
    '<section><p class="neon-kicker">08 / KUB</p><h2>Local and confirmed scores</h2>' +
    "<p>Practice and shared scores remain local. The KUB leaderboard displays confirmed personal bests from the existing contract. Legacy runs can be submitted for verification. Cancel if your wallet displays a security warning.</p></section>" +
    '<section><p class="neon-kicker">09 / SIMULATION</p><h2>Play safely</h2>' +
    "<p>All money and trading are simulated. There is no real-money trading, deposit or wagering. A wallet is optional for practice.</p></section></div>"
  );
}
function resultsMarkup() {
  const states = history(run.scenario, run.decisions),
    value = total(states[10]);
  const diff =
    run.challengeTarget === null ? null : value - run.challengeTarget;
  const mask = localMask();
  return (
    '<section class="neon-hero result-hero"><canvas id="neon-scene" aria-label="Neon City at closing bell"></canvas><div class="hero-shade"></div>' +
    '<div class="neon-hero-copy"><p class="neon-kicker">CLOSING BELL / ' + (verified ? "CONFIRMED ON KUB" : "LOCAL RESULT") + '</p><h1>' +
    (value >= 100000 ? "VICTORY" : "REKT") +
    "<span>" +
    tier(value) +
    '</span></h1><p class="result-value">' +
    money(value) +
    " <small>" +
    roi(value) +
    " ROI</small></p>" +
    "<p>Local achievements · " +
    stamp(mask) +
    "</p>" +
    (diff === null
      ? ""
      : '<p class="challenge-note">' +
        (diff > 0
          ? "Challenge victory"
          : diff === 0
            ? "Challenge draw"
            : "Challenge defeat") +
        " · Target " +
        money(run.challengeTarget!) +
        " · Difference " +
        (diff >= 0 ? "+" : "−") +
        money(Math.abs(diff)) +
        " <small>Target unverified</small></p>") +
    '<div class="neon-buttons">' +
    (ranked ? btn("verify", verified ? "View confirmed score" : "Verify Score on KUB", "bright ranked-verify") : "") +
    btn(
      "replay",
      run.challengeTarget !== null ? "Replay Challenge" : "Play Again",
      "bright",
    ) +
    btn("history", "Portfolio History", "quiet") +
    "</div>" +
    (verified ? '<div class="confirmed-score"><p>Verified score <b>' + money(verified.score) +
      '</b></p><a class="transaction-hash" target="_blank" rel="noopener noreferrer" href="https://www.kubscan.com/tx/' +
      verified.hash + '">' + verified.hash + '</a></div>' : "") +
    "</div></section>" +
    '<section class="result-tools"><h2>Share the run</h2><p>Challenge a friend to the same scenario. Shared targets are unverified.</p>' +
    '<div class="neon-buttons">' +
    btn("share", "Challenge a Friend", "bright") +
    btn("card", "Share Result", "quiet") +
    "</div></section>"
  );
}
function render(reaction?: number) {
  scene?.dispose();
  scene = undefined;
  app.innerHTML =
    '<div class="neon-shell ' +
    (reduced ? "reduce" : "") +
    '"><header class="neon-nav"><button class="neon-logo" data-neon="home"><i>✦</i> SURVIVOR <b>/ NEON CITY</b></button>' +
    "<nav>" +
    btn("guide", "Game Guide", "quiet") +
    btn("board", "Global Leaderboard", "bright") +
    btn("wallet", walletAccount ? "Disconnect " + walletAccount.slice(0, 6) + "…" + walletAccount.slice(-4) : "Connect Wallet", "bright") +
    btn("sound", muted ? "Sound off" : "Sound on", "quiet") +
    btn("motion", reduced ? "Motion reduced" : "Motion on", "quiet") +
    "</nav></header>" +
    (mode === "title"
      ? titleMarkup()
      : mode === "arcade"
        ? arcadeMarkup()
        : mode === "guide"
          ? guideMarkup()
          : resultsMarkup()) +
    (reaction !== undefined
      ? '<div class="reaction ' +
        (reaction < 0 ? "negative" : "positive") +
        '" role="status">' +
        (reaction >= 0 ? "+" : "−") +
        money(Math.abs(reaction)) +
        " · Market reaction</div>"
      : "") +
    '<footer class="neon-footer"><span>NEON CITY / ORIGINAL PIXEL ARCADE</span><span>Simulated markets · No wagers</span></footer></div>';
  const canvas = app.querySelector<HTMLCanvasElement>("#neon-scene")!;
  const n = Math.min(run.decisions.length - (run.pendingResult ? 1 : 0), 9),
    mood = tape[orders[run.scenario][n]][3];
  scene = startCity(
    canvas,
    position,
    mood,
    preview,
    reduced,
    mode !== "arcade",
    tape[orders[run.scenario][n]][0],
    true,
  );
  if (modal.open) scene.pause();
}
async function copyLink(url: string) {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    return false;
  }
}
function shareDialog() {
  const score = total(history(run.scenario, run.decisions)[10]);
  const shared = new URL(challengeUrl(run.scenario, score));
  if (ranked) shared.searchParams.set("mode", "ranked");
  const url = shared.toString();
  const post =
    "I survived 10 days in Neon City. Final portfolio " +
    money(score) +
    " (" +
    roi(score) +
    " ROI). Same market. Different decisions. Think you can beat me? " +
    url;
  dialog(
    "Challenge a Friend",
    "<p>Same scenario, same $1,000 starting capital. Target scores in links are unverified.</p>" +
      (["localhost", "127.0.0.1"].includes(location.hostname)
        ? "<p>This local link only works where the development server is reachable.</p>"
        : "") +
      '<label class="share-label">Challenge URL<input id="challenge-url" readonly></label><div class="neon-buttons">' +
      btn("copy", "Copy Link", "bright") +
      btn("x", "Prepare X Post", "quiet") +
      '</div><p id="share-status" role="status"></p>',
  );
  modal.querySelector<HTMLInputElement>("#challenge-url")!.value = url;
  modal.dataset.post = post;
}
function cardDialog() {
  const score = total(history(run.scenario, run.decisions)[10]),
    card = resultCard(run.scenario, score);
  dialog(
    "Share Result",
    '<div id="card-preview"></div><div class="neon-buttons">' +
      btn("download", "Download PNG", "bright") +
      btn("share", "Challenge a Friend", "quiet") +
      "</div>",
  );
  modal.querySelector("#card-preview")!.append(card);
}
async function handle(id: string) {
  if (id === "close") {
    close();
    return;
  }
  if (id === "sound") {
    muted = !muted;
    save("muted", muted);
    soundtrack();
    sound();
    render();
    return;
  }
  if (id === "motion") {
    reduced = !reduced;
    save("reduced", reduced);
    render();
    return;
  }
  if (id === "guide") {
    if (mode !== "guide" && phase === "explore") {
      guideFrom = mode;
      mode = "guide";
      render();
    }
    return;
  }
  if (id === "guide-back") {
    if (mode === "guide") {
      mode = guideFrom;
      render();
    }
    return;
  }
  if (id === "tutorial-replay") {
    if (mode === "guide") tutorial("guide");
    return;
  }
  if (id === "lesson-next") {
    if (phase !== "tutorial") return;
    if (lesson === lessons.length - 1) finishTutorial();
    else tutorial(tutorialReturn, lesson + 1);
    return;
  }
  if (id === "lesson-skip") {
    finishTutorial();
    return;
  }
  if (id === "enter-city") {
    if (phase === "news") {
      phase = "explore";
      close();
    }
    return;
  }
  if (id === "next-day") {
    nextDay();
    return;
  }
  if (id === "home") {
    close();
    mode = "title";
    render();
    return;
  }
  if (id === "ranked" || id === "random") {
    location.href = location.pathname + (id === "ranked" ? "?mode=ranked" : "");
    return;
  }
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
        dialog("Wallet connected", "<p>Connected to KUB Mainnet.</p>");
      }
    } catch (e) { showWalletError(e); }
    finally { walletBusy = false; render(); }
    return;
  }
  if (id === "start") {
    start();
    return;
  }
  if (id === "resume") {
    start(true);
    return;
  }
  if (id === "replay") {
    start(false, true);
    return;
  }
  if (id === "talk") {
    dialog(
      "Street conversation",
      '<p class="neon-kicker">NEON CITY / LOCAL RADIO</p><blockquote>' +
        locals[(run.scenario + run.decisions.length) % locals.length] +
        "</blockquote><p>Exploring does not advance the market.</p>",
    );
    return;
  }
  if (id === "board") {
    dialog("Global Leaderboard", "<p>Loading confirmed personal bests…</p>");
    try {
      const html = await (await import("./leaderboard.ts")).globalLeaderboard();
      if (modal.open && modal.dataset.view === "Global Leaderboard") dialog("Global Leaderboard", html);
    } catch {
      if (modal.open && modal.dataset.view === "Global Leaderboard")
        dialog("Global Leaderboard", "<p>Leaderboard is unavailable right now. Try again later.</p>");
    }
    return;
  }
  if (/^go[0-3]$/.test(id)) {
    if (phase === "explore" && mode === "arcade")
      scene?.go(Number(id.slice(2)));
    return;
  }
  if (id === "decision") {
    decide();
    return;
  }
  if (id === "history") {
    const states = history(run.scenario, run.decisions);
    dialog(
      "Portfolio History",
      "<ol><li>Opening · " +
        money(100000) +
        "</li>" +
        run.decisions
          .map(
            (a, i) =>
              "<li>Day " +
              (i + 1) +
              " · " +
              actions[a] +
              " · " +
              money(total(states[i + 1])) +
              "</li>",
          )
          .join("") +
        "</ol>",
    );
    return;
  }
  if (id === "verify") {
    if (!ranked || verifying || run.decisions.length !== 10) return;
    if (verified) { showVerified(verified); return; }
    verifying = true;
    try {
      const w = await import("./wallet.ts");
      const runId = currentRunId();
      const prior = w.pending(runId, run.scenario, run.decisions);
      if (prior) {
        const proof = await w.confirm(runId, prior, run.scenario, run.decisions);
        showVerified(proof);
      } else {
        walletAccount = await w.connect();
        reviewedFee = await w.quote(run.scenario, run.decisions);
        render();
        dialog("Verify this run", "<p>One zero-value KUB Mainnet transaction submits your decisions.</p><p>Estimated network fee <b>" + reviewedFee + " KUB</b></p><p>Cancel if your wallet shows a security warning.</p>" + btn("verify-confirm", "Continue to wallet", "bright"));
      }
    } catch (e) {
      showWalletError(e);
    } finally { verifying = false; }
    return;
  }
  if (id === "verify-confirm") {
    if (verifying || !reviewedFee || run.decisions.length !== 10) return;
    verifying = true;
    try {
      const w = await import("./wallet.ts");
      const proof = await w.submit(currentRunId(), run.scenario, run.decisions, reviewedFee);
      showVerified(proof);
    } catch (e) {
      showWalletError(e);
    } finally { reviewedFee = ""; verifying = false; }
    return;
  }
  if (id === "share") {
    shareDialog();
    return;
  }
  if (id === "card") {
    cardDialog();
    return;
  }
  if (id === "copy") {
    const input = modal.querySelector<HTMLInputElement>("#challenge-url")!;
    const ok = await copyLink(input.value);
    if (!ok) {
      input.focus();
      input.select();
    }
    modal.querySelector("#share-status")!.textContent = ok
      ? "Challenge link copied."
      : "Select and copy the link above.";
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
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const u = URL.createObjectURL(blob),
        a = document.createElement("a");
      a.href = u;
      a.download = "neon-city-result.png";
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(u), 1000);
    }, "image/png");
  }
}
document.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>("[data-neon]");
  if (b) void handle(b.dataset.neon!);
});
window.addEventListener("cs-wallet-reset", () => {
  walletAccount = "";
  reviewedFee = "";
  render();
});
matchMedia("(max-width: 600px)").addEventListener("change", () => {
  if (mode === "arcade" && !modal.open) render();
});
render();
