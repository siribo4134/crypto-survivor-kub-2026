import { money, scenarios, tier } from "./engine.ts";
import { paintCardCity } from "./neon-city.ts";

export type Challenge = { scenario: number; target: number };
export function parseChallenge(search: string): Challenge | null {
  const p = new URLSearchParams(search);
  if (
    p.getAll("challenge").length !== 1 ||
    p.get("challenge") !== "1" ||
    p.getAll("scenario").length !== 1 ||
    p.getAll("target").length !== 1
  )
    return null;
  const s = p.get("scenario")!,
    t = p.get("target")!;
  if (!/^[0-2]$/.test(s) || !/^[1-9]\d{0,7}$/.test(t)) return null;
  return { scenario: Number(s), target: Number(t) };
}
export function challengeUrl(scenario: number, score: number) {
  const u = new URL(location.href);
  u.search = "";
  u.hash = "";
  u.searchParams.set("challenge", "1");
  u.searchParams.set("scenario", String(scenario));
  u.searchParams.set("target", String(score));
  return u.toString();
}
export function resultCard(scenario: number, score: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 675;
  const c = canvas.getContext("2d")!;
  paintCardCity(canvas, score >= 100000 ? "Bullish" : "Bearish");
  const shade = c.createLinearGradient(0, 0, 1060, 0);
  shade.addColorStop(0, "#0b1028fa");
  shade.addColorStop(0.65, "#10152cde");
  shade.addColorStop(1, "#10152c22");
  c.fillStyle = shade;
  c.fillRect(0, 0, 1200, 675);
  c.fillStyle = "#59f4b0";
  c.fillRect(54, 53, 7, 39);
  c.font = "bold 22px monospace";
  c.fillText("NEON CITY  /  MARKET ARCADE", 76, 81);
  c.fillStyle = "#f2f4ff";
  c.font = "bold 48px sans-serif";
  c.fillText("CRYPTO SURVIVOR", 54, 151);
  c.fillStyle = "#c1a1ff";
  c.font = "bold 22px monospace";
  c.fillText(scenarios[scenario].toUpperCase(), 56, 200);
  c.fillStyle = "#72ffb3";
  c.font = "bold 76px sans-serif";
  c.fillText(money(score), 50, 298);
  c.fillStyle = "#f2f4ff";
  c.font = "bold 28px monospace";
  c.fillText(
    ((score - 100000) / 1000 >= 0 ? "+" : "") +
      ((score - 100000) / 1000).toFixed(2) +
      "% ROI  ·  " +
      tier(score).toUpperCase(),
    56,
    355,
  );
  c.font = "22px monospace";
  c.fillStyle = "#c7c9e2";
  c.fillText("Local result · unverified", 56, 405);
  c.fillStyle = "#52e5fa";
  c.fillRect(54, 521, 450, 2);
  c.fillStyle = "#f2f4ff";
  c.font = "bold 27px sans-serif";
  c.fillText("Think you can beat me?", 56, 568);
  c.fillStyle = "#c1a1ff";
  c.font = "20px monospace";
  c.fillText("SAME MARKET. DIFFERENT DECISIONS.", 56, 611);
  return canvas;
}
