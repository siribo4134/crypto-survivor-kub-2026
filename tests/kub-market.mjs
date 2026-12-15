import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  MARKET_VERSION,
  catalog,
  generateMarket,
  newSeed,
  validSeed,
  openingMarket,
  allocate,
  applyMarket,
  replayMarket,
  portfolio,
  actionsAvailable,
} from "../src/kub-market.ts";
import {
  parseSeedChallenge,
  seedChallengeUrl,
} from "../src/neon-dynamic-share.ts";

assert.equal(catalog.length, 60);
assert.equal(new Set(catalog.map((e) => e.title)).size, 60);
assert.ok(validSeed(newSeed()));
assert.throws(() => generateMarket("bad"));
const seed = "0123456789abcdef0123456789abcdef";
assert.throws(() => generateMarket(seed, MARKET_VERSION + 1));
const days = generateMarket(seed);
// Version 1 compatibility fixture. Update the version when changing generation rules.
assert.equal(
  createHash("sha256").update(JSON.stringify(days)).digest("hex"),
  "eab47611857b5342ca7f74a12afb46b2f9781c300f6e508aa0cd5ee5876c36ed",
);
assert.deepEqual(days, generateMarket(seed));
assert.notDeepEqual(days, generateMarket("1123456789abcdef0123456789abcdef"));
for (const offset of [0, 8, 16, 24]) {
  const changed =
    seed.slice(0, offset) +
    (seed[offset] === "f" ? "0" : "f") +
    seed.slice(offset + 1);
  assert.notDeepEqual(days, generateMarket(changed));
}
const url = seedChallengeUrl(
  seed,
  110000,
  "https://example.com/game?old=1#old",
);
assert.deepEqual(parseSeedChallenge(new URL(url).search), {
  seed,
  version: 1,
  target: 110000,
});
for (const bad of [
  "?challenge=2&v=2&seed=" + seed + "&target=100000",
  "?challenge=2&v=1&seed=" + seed + "&target=0",
  "?challenge=2&v=1&seed=" + seed + "&target=100000&target=1",
  "?challenge=2&v=1&seed=xyz&target=100000",
  "?challenge=2&v=1&seed=" + seed + "&target=100000&mode=ranked",
])
  assert.equal(parseSeedChallenge(bad), null);

const opening = openingMarket();
const bought = allocate(opening, "buy");
assert.equal(bought.position.usdt, 50000);
assert.equal(bought.fee, 150);
assert.equal(bought.position.kub, 49850);
const mixed = { usdt: 60000, kub: 40000, price: 10000 };
const farm = applyMarket(mixed, "farm", {
  ...days[0],
  marketBps: -1000,
  defiBps: 200,
});
assert.equal(farm.position.kub, 36000);
assert.equal(farm.position.usdt, 61200);
assert.equal(farm.farmChange, 1200);
assert.equal(farm.marketChange, -4000);
const loss = applyMarket(mixed, "farm", {
  ...days[0],
  marketBps: 0,
  defiBps: -3000,
});
assert.equal(loss.position.usdt, 42000);
assert.equal(loss.position.kub, 40000);
assert.throws(() => allocate({ usdt: 0, kub: 100, price: 100 }, "farm"));
assert.equal(allocate(mixed, "sell").position.kub, 20000);
assert.equal(allocate(mixed, "exit").position.kub, 0);
assert.deepEqual(allocate(mixed, "hodl").position, mixed);
assert.throws(() => replayMarket(days, Array(11).fill("hodl")));
let unique = new Set(),
  seen = new Set(),
  outcomes = new Set(),
  regimes = new Set();
for (let n = 0; n < 1000; n++) {
  const d = generateMarket(n.toString(16).padStart(32, "0"));
  assert.equal(d.length, 10);
  assert.equal(new Set(d.map((x) => x.event)).size, 10);
  unique.add(JSON.stringify(d));
  for (const day of d) {
    seen.add(day.event);
    outcomes.add(day.defiOutcome);
    regimes.add(day.regime);
    assert.ok(day.marketBps > -10000 && day.marketBps <= 4500);
    assert.ok(day.defiBps >= -3000 && day.defiBps <= 600);
  }
  for (const action of actionsAvailable) {
    const states = replayMarket(d, Array(10).fill(action));
    assert.equal(states.length, 11);
    assert.ok(
      states.every(
        (p) => p.usdt >= 0 && p.kub >= 0 && p.price > 0 && portfolio(p) > 0,
      ),
    );
  }
  // Different decisions leave the precomputed shared market untouched.
  const before = JSON.stringify(d);
  replayMarket(d, ["buy", "farm", "sell", "exit", "hodl"]);
  assert.equal(JSON.stringify(d), before);
}
assert.equal(unique.size, 1000);
assert.equal(seen.size, 60);
assert.equal(outcomes.size, 6);
assert.equal(regimes.size, 4);
console.log(
  "60 events, 4 regimes, 6 DeFi outcomes, seed reproducibility, actions, fees and challenge validation passed.",
);
