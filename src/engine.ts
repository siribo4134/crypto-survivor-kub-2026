export const actions = ["Buy", "Hold", "Sell", "Farm"] as const;
export const scenarios = [
  "Genesis Run",
  "Whale Season",
  "After Hours",
] as const;
// Each event pairs a public signal with a realized return in basis points.
export const tape = [
  [
    "ETF fever",
    "Funds line up for the opening bell",
    "Spot demand is building as desks rotate into ARC. Buyers have the wind at their backs.",
    "Bullish",
    1400,
  ],
  [
    "Whale watch",
    "An old wallet wakes up",
    "A large holder just moved coins toward an exchange. Order books look thin.",
    "Cautious",
    -900,
  ],
  [
    "Airdrop",
    "Snapshot rumors crowd the feed",
    "A protocol hints at a holder snapshot. Speculators are moving before the announcement.",
    "Bullish",
    2200,
  ],
  [
    "Flash crash",
    "Leverage reaches a breaking point",
    "Funding is stretched and liquidation levels sit close together. A small dip could cascade.",
    "Bearish",
    -3200,
  ],
  [
    "Relief rally",
    "Buy walls return to the book",
    "Forced selling is fading. Fresh bids cluster just below the last trade.",
    "Bullish",
    1600,
  ],
  [
    "Range day",
    "Volume dries up at midday",
    "Price is stuck between two large orders. Stablecoin carry may beat a quiet tape.",
    "Neutral",
    -100,
  ],
  [
    "Bull market",
    "Spot volume breaks a cycle high",
    "A broad rotation is lifting risk assets. Momentum desks are chasing the breakout.",
    "Bullish",
    2800,
  ],
  [
    "Rug alert",
    "Treasury liquidity starts moving",
    "A major trading partner just unlocked its treasury. Liquidity providers are pulling quotes.",
    "Bearish",
    -4100,
  ],
  [
    "Short squeeze",
    "Short sellers crowd one side",
    "Borrow demand is surging. A surprise bid could force shorts to buy back ARC.",
    "Volatile",
    2400,
  ],
  [
    "Sell the news",
    "Launch day draws a noisy crowd",
    "The rollout went smoothly, but early holders are lining up to take profit.",
    "Cautious",
    -800,
  ],
] as const;
export const orders = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 4, 9, 2, 7, 5, 0, 3, 8, 6],
  [5, 8, 1, 6, 9, 3, 2, 7, 4, 0],
] as const;
export type Position = { cash: number; risk: number; price: number };
export const opening = (): Position => ({
  cash: 100000,
  risk: 0,
  price: 10000,
});
export function step(p: Position, action: number, bps: number): Position {
  if (!Number.isInteger(action) || action < 0 || action > 3)
    throw Error("Invalid decision");
  let { cash, risk } = p;
  if (action === 0) {
    const buy = Math.floor(cash / 2);
    cash -= buy;
    risk += buy;
  }
  if (action === 2) {
    const sell = Math.floor(risk / 2);
    cash += sell;
    risk -= sell;
  }
  if (action === 3) {
    cash += Math.floor((risk * 98) / 100);
    risk = 0;
    cash += Math.floor(cash / 100);
  }
  return {
    cash,
    risk: Math.floor((risk * (10000 + bps)) / 10000),
    price: Math.floor((p.price * (10000 + bps)) / 10000),
  };
}
export function history(scenario: number, decisions: readonly number[]) {
  if (
    !Number.isInteger(scenario) ||
    scenario < 0 ||
    scenario >= orders.length ||
    decisions.length > 10
  )
    throw Error("Invalid run");
  const states = [opening()];
  decisions.forEach((a, i) =>
    states.push(step(states[i], a, tape[orders[scenario][i]][4])),
  );
  return states;
}
export const total = (p: Position) => p.cash + p.risk;
export const tier = (cents: number) =>
  cents >= 150000
    ? "Market legend"
    : cents >= 120000
      ? "Cycle rider"
      : cents >= 100000
        ? "Survivor"
        : "Bag holder";
export const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100,
  );
