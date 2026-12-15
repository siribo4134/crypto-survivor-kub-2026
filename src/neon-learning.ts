import {
  actions,
  history,
  orders,
  step,
  tape,
  total,
  type Position,
} from "./engine.ts";

// Editorial context for the existing signals. These descriptions contain no future returns.
const context = [
  "Growing spot demand can change liquidity and the balance between buyers and sellers.",
  "Large transfers can affect available supply. A transfer alone does not prove a sale.",
  "A snapshot is a record of balances at a point in time. Rumors can attract speculative activity.",
  "Leverage can amplify price moves when positions are liquidated. Thin liquidity can increase uncertainty.",
  "A relief rally follows selling pressure. Watch the balance of bids and offers in the signal.",
  "A narrow trading range can leave USDT yield and exposure behaving differently.",
  "Broad participation can lift trading activity. Strong volume does not guarantee a direction.",
  "A treasury movement can raise questions about liquidity and counterparty risk.",
  "Short positions may need to buy back assets quickly. Crowded positioning can make markets volatile.",
  "An announcement can already be reflected in prices. Early holders may take profits around a launch.",
] as const;
export const eventSymbols = [
  "▲",
  "◈",
  "✦",
  "⚠",
  "↗",
  "═",
  "▲",
  "!",
  "⇈",
  "◉",
] as const;
export const mechanics = [
  "Buy invests half of your available USDT in KUB.",
  "Hold keeps USDT and KUB positions unchanged before the market moves.",
  "Sell converts half of your current KUB exposure into USDT.",
  "Farm converts all KUB to USDT at a 2% conversion cost, then earns 1% on the resulting USDT.",
] as const;
export function newsFor(scenario: number, day: number) {
  const index = orders[scenario][day];
  return {
    index,
    event: tape[index],
    context: context[index],
    symbol: eventSymbols[index],
  };
}
export function allocation(before: Position, action: number) {
  // A zero-basis-point step applies only the action, before market repricing.
  return step(before, action, 0);
}
export function reportFor(scenario: number, decisions: readonly number[]) {
  const day = decisions.length - 1;
  if (day < 0 || day >= 10) throw Error("No completed day.");
  const states = history(scenario, decisions);
  const before = states[day],
    after = states[day + 1],
    action = decisions[day];
  const immediate = allocation(before, action);
  const news = newsFor(scenario, day);
  return {
    day,
    action,
    actionName: actions[action],
    before,
    immediate,
    after,
    news,
    previous: total(before),
    current: total(after),
    profit: total(after) - total(before),
    marketImpact: after.risk - immediate.risk,
  };
}
