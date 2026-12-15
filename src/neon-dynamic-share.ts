import { MARKET_VERSION, validSeed } from "./kub-market.ts";
import { paintCardCity } from "./neon-city.ts";
import { tier } from "./engine.ts";

export type SeedChallenge = { seed: string; version: number; target: number };
export const units = (cents: number) =>
  (cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + " USDT";
export const roiText = (cents: number) => {
  const n = (cents - 100000) / 1000;
  return (n >= 0 ? "+" : "") + n.toFixed(2) + "%";
};
export function parseSeedChallenge(search: string): SeedChallenge | null {
  const p = new URLSearchParams(search);
  if (
    [...p.keys()].some((k) => !["challenge", "v", "seed", "target"].includes(k))
  )
    return null;
  if (
    ["challenge", "v", "seed", "target"].some(
      (k) => p.getAll(k).length !== 1,
    ) ||
    p.get("challenge") !== "2" ||
    p.get("v") !== String(MARKET_VERSION)
  )
    return null;
  const seed = p.get("seed"),
    target = p.get("target");
  if (!validSeed(seed) || !target || !/^[1-9][0-9]{0,7}$/.test(target))
    return null;
  return { seed, version: MARKET_VERSION, target: Number(target) };
}
export function seedChallengeUrl(seed: string, target: number, origin: string) {
  if (
    !validSeed(seed) ||
    !Number.isInteger(target) ||
    target < 1 ||
    target > 99999999
  )
    throw Error("Invalid challenge");
  const url = new URL(origin);
  url.search = "";
  url.hash = "";
  url.searchParams.set("challenge", "2");
  url.searchParams.set("v", String(MARKET_VERSION));
  url.searchParams.set("seed", seed);
  url.searchParams.set("target", String(target));
  return url.toString();
}
export function dynamicCard(score: number, mode: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 675;
  const c = canvas.getContext("2d")!;
  paintCardCity(canvas, score >= 100000 ? "Bullish" : "Bearish");
  const shade = c.createLinearGradient(0, 0, 1100, 0);
  shade.addColorStop(0, "#0c1411fa");
  shade.addColorStop(0.65, "#0c1411e8");
  shade.addColorStop(1, "#0c141155");
  c.fillStyle = shade;
  c.fillRect(0, 0, 1200, 675);
  c.fillStyle = "#00c878";
  c.fillRect(54, 53, 7, 40);
  c.font = "bold 22px monospace";
  c.fillText("NEON CITY / KUB EDITION", 76, 81);
  c.fillStyle = "#f1fff7";
  c.font = "bold 46px sans-serif";
  c.fillText("CRYPTO SURVIVOR: NEON CITY", 54, 151);
  c.fillStyle = score >= 100000 ? "#85ffc1" : "#ff7186";
  c.font = "bold 65px sans-serif";
  c.fillText(units(score), 52, 246);
  c.fillStyle = "#f1fff7";
  c.font = "bold 27px monospace";
  c.fillText(roiText(score) + " ROI · " + tier(score).toUpperCase(), 56, 300);
  c.font = "22px monospace";
  c.fillStyle = "#adcfbb";
  c.fillText(mode + " · Local result · Unverified", 56, 345);
  c.fillText("Starting capital: 1,000 USDT", 56, 385);
  c.fillStyle = "#00c878";
  c.fillRect(54, 510, 460, 2);
  c.fillStyle = "#f1fff7";
  c.font = "bold 30px sans-serif";
  c.fillText("Think you can beat me?", 56, 560);
  c.fillStyle = "#85ffc1";
  c.font = "20px monospace";
  c.fillText("SAME MARKET. DIFFERENT DECISIONS.", 56, 607);
  return canvas;
}
