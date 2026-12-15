import "./neon.css";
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

const app = document.querySelector<HTMLElement>("#app")!;
const modal = document.querySelector<HTMLDialogElement>("#modal")!;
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
let mode: "title" | "arcade" | "results" = "title";
let position: CityPosition = { x: 265, y: 207 };
let scene: CityScene | undefined,
  selected = -1;
let muted = read("muted") !== false;
let reduced =
  read("reduced") === null
    ? matchMedia("(prefers-reduced-motion: reduce)").matches
    : !!read("reduced");
let audio: AudioContext | undefined,
  music: number | undefined,
  beat = 0;
const descriptions = [
  "Invest half your available cash in ARC.",
  "Keep your current positions through the next market move.",
  "Sell half your ARC exposure into cash.",
  "Exit ARC at a 2% conversion cost, then earn 1% on stable cash.",
];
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
function setRun(r: Run) {
  run = r;
  save("run", r);
}
function dialog(title: string, html: string) {
  scene?.pause();
  modal.innerHTML =
    '<div class="neon-dialog-head"><h2>' +
    title +
    "</h2>" +
    btn("close", "Close ×", "quiet") +
    "</div>" +
    html;
  if (!modal.open) modal.showModal();
}
function close() {
  if (modal.open) modal.close();
  scene?.resume();
  selected = -1;
}
modal.addEventListener("close", () => {
  scene?.resume();
  selected = -1;
});
function start(resume = false, replay = false) {
  close();
  sound();
  if (!resume) {
    const scenario =
      challenge?.scenario ?? (replay ? (run.scenario + 1) % 3 : 0);
    setRun({
      scenario,
      decisions: [],
      challengeTarget: challenge?.target ?? null,
    });
  }
  position = { x: 265, y: 207 };
  mode = run.decisions.length === 10 ? "results" : "arcade";
  render();
}
function preview(i: number) {
  selected = i;
  const d = districts[i];
  dialog(
    d.name,
    '<p class="neon-kicker">DAY ' +
      (run.decisions.length + 1) +
      " · ACTION PREVIEW</p><p>" +
      descriptions[i] +
      "</p>" +
      '<p>Exploring is free. Confirm to advance the market by one day.</p><div class="neon-buttons">' +
      btn("decision", "Confirm " + actions[i], "bright") +
      btn("close", "Keep exploring", "quiet") +
      "</div>",
  );
}
function decide() {
  if (mode !== "arcade" || selected < 0 || run.decisions.length >= 10) return;
  const i = selected;
  const previous = total(history(run.scenario, run.decisions).at(-1)!);
  const next = [...run.decisions, i];
  const value = total(history(run.scenario, next).at(-1)!);
  close();
  sound(i);
  setRun({ ...run, decisions: next });
  if (next.length === 10) {
    let mask = localMask() | (1 << run.scenario);
    if (value >= 120000) mask |= 8;
    if (value >= 150000) mask |= 16;
    save("badges", mask);
    save("best", Math.max(Number(read("best")) || 0, value));
    mode = "results";
  }
  render(value - previous);
}
function titleMarkup() {
  const resumable = validRun(saved) || validRun(run);
  return (
    '<section class="neon-hero"><canvas id="neon-scene" aria-label="Animated original pixel art of Neon City"></canvas>' +
    '<div class="hero-shade"></div><div class="neon-hero-copy"><p class="neon-kicker"><i></i> ARCADE DISTRICT / 01</p>' +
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
    btn("start", challenge ? "Play Challenge" : "Play Arcade →", "bright") +
    (resumable &&
    !challenge &&
    run.decisions.length > 0 &&
    run.decisions.length < 10
      ? btn("resume", "Resume Arcade", "quiet")
      : "") +
    btn("classic", "Classic Mode", "quiet") +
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
    states = history(run.scenario, run.decisions),
    p = states[n],
    value = total(p);
  const event = tape[orders[run.scenario][Math.min(n, 9)]],
    mood = event[3];
  return (
    '<section class="neon-play"><div class="neon-hud"><div><small>MARKET DAY</small><b>' +
    String(n + 1).padStart(2, "0") +
    " / 10</b></div>" +
    "<div><small>PORTFOLIO</small><b>" +
    money(value) +
    '</b></div><div><small>RETURN</small><b class="' +
    (value >= 100000 ? "positive" : "negative") +
    '">' +
    roi(value) +
    "</b></div>" +
    "<div><small>CASH / ARC</small><b>" +
    money(p.cash) +
    " / " +
    money(p.risk) +
    "</b></div>" +
    '<div><small>SENTIMENT</small><b class="mood">' +
    mood +
    "</b></div></div>" +
    '<div class="city-frame"><canvas id="neon-scene" aria-label="Neon City. Move with WASD, arrow keys or destination buttons." tabindex="0"></canvas>' +
    '<div class="city-caption"><span>● LIVE DISTRICT</span><span>' +
    scenarios[run.scenario] +
    "</span></div></div>" +
    '<div class="news-ticker"><b>WIRE / ' +
    event[0].toUpperCase() +
    "</b><span>" +
    event[1] +
    "</span></div>" +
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
function resultsMarkup() {
  const states = history(run.scenario, run.decisions),
    value = total(states[10]);
  const diff =
    run.challengeTarget === null ? null : value - run.challengeTarget;
  const mask = localMask();
  return (
    '<section class="neon-hero result-hero"><canvas id="neon-scene" aria-label="Neon City at closing bell"></canvas><div class="hero-shade"></div>' +
    '<div class="neon-hero-copy"><p class="neon-kicker">CLOSING BELL / LOCAL RESULT</p><h1>' +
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
    btn(
      "replay",
      run.challengeTarget !== null ? "Replay Challenge" : "Play Again",
      "bright",
    ) +
    btn("history", "Portfolio History", "quiet") +
    "</div></div></section>" +
    '<section class="result-tools"><h2>Share the run</h2><p>Challenge a friend to the same scenario. Shared targets are unverified.</p>' +
    '<div class="neon-buttons">' +
    btn("share", "Challenge a Friend", "bright") +
    btn("card", "Share Result", "quiet") +
    btn("verify", "Verify score on KUB", "quiet") +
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
    btn("rules", "How to Play", "quiet") +
    btn("board", "Leaderboard", "quiet") +
    btn("sound", muted ? "Sound off" : "Sound on", "quiet") +
    btn("motion", reduced ? "Motion reduced" : "Motion on", "quiet") +
    "</nav></header>" +
    (mode === "title"
      ? titleMarkup()
      : mode === "arcade"
        ? arcadeMarkup()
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
  const n = Math.min(run.decisions.length, 9),
    mood = tape[orders[run.scenario][n]][3];
  scene = startCity(
    canvas,
    position,
    mood,
    preview,
    reduced,
    mode !== "arcade",
    tape[orders[run.scenario][n]][0],
  );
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
  const score = total(history(run.scenario, run.decisions)[10]),
    url = challengeUrl(run.scenario, score);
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
  if (id === "home") {
    close();
    mode = "title";
    render();
    return;
  }
  if (id === "classic") {
    location.href = location.pathname + "?mode=classic";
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
  if (id === "rules") {
    dialog(
      "How to Play",
      "<p>Arrive with $1,000 in simulated cash. Survive ten market days by reading the wire and choosing a location.</p>" +
        "<ul>" +
        districts
          .map(
            (d, i) =>
              "<li><b>" +
              d.name +
              " · " +
              actions[i] +
              "</b> — " +
              descriptions[i] +
              "</li>",
          )
          .join("") +
        "</ul><p>Move with WASD, arrow keys, touch the street or choose a destination. Previewing a stop does not advance the day.</p>",
    );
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
    dialog("KUB Leaderboard", "<p>Loading confirmed personal bests…</p>");
    try {
      const rows = await (
        await import("./wallet.ts")
      ).leadersAt(
        import.meta.env.VITE_GAME_CONTRACT ||
          "0x4aC88757c07a4a3c84Bb2b24205a16f358Fcf18F",
      );
      if (!modal.open) return;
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
                    money(r.score) +
                    "</li>",
                )
                .join("") +
              "</ol>"
          : "<p>No confirmed scores yet.</p>",
      );
    } catch {
      if (modal.open)
        dialog(
          "KUB Leaderboard",
          "<p>Leaderboard is unavailable right now. Try again later.</p>",
        );
    }
    return;
  }
  if (/^go[0-3]$/.test(id)) {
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
    dialog(
      "KUB Score Verification",
      "<p>Mainnet submissions are paused while the wallet security warning remains unresolved.</p><p>Your result is a local practice score. No transaction has been requested.</p>",
    );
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
matchMedia("(max-width: 600px)").addEventListener("change", () => {
  if (mode === "arcade" && !modal.open) render();
});
render();
