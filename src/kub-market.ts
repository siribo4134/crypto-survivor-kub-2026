// Versioned practice simulation. This client-side seed is inspectable.
export const MARKET_VERSION = 1;
export const regimes = [
  "Bull Market",
  "Bear Market",
  "Sideways Market",
  "Chaos Market",
] as const;
export type Regime = (typeof regimes)[number];
export type Action = "buy" | "hodl" | "sell" | "exit" | "farm";
export const actionNames: Record<Action, string> = {
  buy: "Buy KUB",
  hodl: "Hodl",
  sell: "Sell 50%",
  exit: "Exit 100%",
  farm: "Farm USDT",
};
type Category =
  | "Adoption"
  | "Risk"
  | "Macro"
  | "DeFi"
  | "Social"
  | "Black Swan";
type EventRow = readonly [string, string, number, number, number, number];
// Title, public context, directional tilt, volatility, downside skew, DeFi risk.
const groups: readonly [Category, readonly EventRow[]][] = [
  [
    "Adoption",
    [
      [
        "ETF approval",
        "A fund receives approval and desks prepare for flows.",
        24,
        110,
        22,
        0,
      ],
      [
        "Institutional adoption",
        "Treasury desks announce a new allocation mandate.",
        19,
        85,
        12,
        0,
      ],
      [
        "Altcoin season",
        "Trading volume rotates across smaller assets.",
        21,
        155,
        28,
        1,
      ],
      [
        "Exchange listing",
        "A major venue opens a new KUB order book.",
        22,
        130,
        35,
        1,
      ],
      [
        "Network growth",
        "Active addresses rise as new applications launch.",
        14,
        72,
        9,
        0,
      ],
      [
        "Major partnership",
        "A payment partner announces a pilot integration.",
        17,
        90,
        15,
        0,
      ],
      [
        "Merchant rollout",
        "A merchant network begins accepting digital assets.",
        13,
        68,
        10,
        0,
      ],
      [
        "Custody expansion",
        "A custodian adds institutional access to the asset.",
        12,
        64,
        12,
        0,
      ],
      [
        "Developer grants",
        "New grants fund tools for application builders.",
        11,
        75,
        16,
        1,
      ],
      [
        "Settlement milestone",
        "A settlement service reports higher throughput.",
        16,
        82,
        11,
        0,
      ],
    ],
  ],
  [
    "Risk",
    [
      [
        "Exchange hack",
        "A trading venue pauses withdrawals after an incident.",
        -27,
        165,
        45,
        3,
      ],
      [
        "Whale dump",
        "A large holder transfers inventory into thin books.",
        -22,
        145,
        37,
        1,
      ],
      [
        "Liquidation cascade",
        "Leveraged positions unwind across venues.",
        -30,
        180,
        48,
        3,
      ],
      [
        "Regulatory uncertainty",
        "Market participants await new policy guidance.",
        -15,
        102,
        26,
        2,
      ],
      [
        "Profit-taking",
        "Early holders reduce positions after a rally.",
        -12,
        78,
        22,
        0,
      ],
      [
        "Liquidity crisis",
        "Market makers withdraw quotes from several books.",
        -28,
        190,
        46,
        4,
      ],
      [
        "Funding squeeze",
        "Perpetual funding spikes as leverage builds.",
        -17,
        125,
        32,
        2,
      ],
      [
        "Custodian outage",
        "A custodian reports delayed settlement services.",
        -13,
        92,
        28,
        2,
      ],
      [
        "Treasury unlock",
        "An early allocation becomes transferable.",
        -18,
        120,
        33,
        1,
      ],
      [
        "Credit downgrade",
        "A lending desk tightens collateral requirements.",
        -16,
        107,
        31,
        3,
      ],
    ],
  ],
  [
    "Macro",
    [
      [
        "Rate decision",
        "Traders await a central bank policy statement.",
        -5,
        105,
        20,
        1,
      ],
      [
        "Inflation surprise",
        "A price report exceeds economists' expectations.",
        -19,
        120,
        28,
        1,
      ],
      [
        "Recession fears",
        "Weak activity data raises growth concerns.",
        -21,
        125,
        32,
        2,
      ],
      [
        "Rate cuts",
        "A central bank signals easier policy ahead.",
        19,
        108,
        19,
        0,
      ],
      [
        "Global risk-on",
        "Global equities rise as risk appetite improves.",
        18,
        88,
        14,
        0,
      ],
      [
        "Global risk-off",
        "Investors move toward defensive assets.",
        -20,
        115,
        27,
        2,
      ],
      [
        "Jobs beat",
        "Strong employment data reshapes rate expectations.",
        -8,
        82,
        17,
        1,
      ],
      [
        "Dollar retreat",
        "The dollar weakens against a currency basket.",
        11,
        73,
        12,
        0,
      ],
      [
        "Bond yield spike",
        "Government yields jump in a volatile session.",
        -17,
        112,
        25,
        2,
      ],
      [
        "Policy pause",
        "Policy makers hold rates steady pending data.",
        3,
        65,
        14,
        0,
      ],
    ],
  ],
  [
    "DeFi",
    [
      [
        "Yield surge",
        "Borrow demand lifts advertised lending yields.",
        9,
        85,
        18,
        1,
      ],
      [
        "Stablecoin depeg",
        "A stable asset trades away from its target.",
        -23,
        165,
        43,
        5,
      ],
      [
        "Protocol exploit",
        "A lending protocol reports a security incident.",
        -26,
        178,
        46,
        6,
      ],
      [
        "Liquidity incentives",
        "A pool introduces temporary liquidity rewards.",
        11,
        91,
        19,
        -2,
      ],
      [
        "Incentive airdrop",
        "A protocol announces rewards for eligible users.",
        16,
        119,
        29,
        -2,
      ],
      [
        "Lending stress",
        "Collateral utilization approaches capacity.",
        -17,
        132,
        35,
        4,
      ],
      [
        "Pool migration",
        "Liquidity moves to a newly upgraded pool.",
        2,
        94,
        23,
        2,
      ],
      [
        "Collateral expansion",
        "A lending market adds a new collateral class.",
        10,
        82,
        16,
        1,
      ],
      ["Oracle delay", "A price feed briefly stops updating.", -14, 135, 37, 4],
      [
        "Fee rebate",
        "A protocol offers a short-lived fee rebate.",
        8,
        70,
        13,
        -1,
      ],
    ],
  ],
  [
    "Social",
    [
      [
        "Viral influencer post",
        "A widely followed account discusses KUB.",
        15,
        145,
        36,
        1,
      ],
      [
        "Memecoin mania",
        "Speculative tokens dominate social feeds.",
        8,
        165,
        42,
        2,
      ],
      [
        "Retail FOMO",
        "New traders rush into trending markets.",
        18,
        140,
        33,
        1,
      ],
      [
        "Social panic",
        "Rumors spread rapidly across trading channels.",
        -18,
        145,
        37,
        3,
      ],
      [
        "Hype cycle",
        "A product teaser attracts intense attention.",
        14,
        130,
        34,
        1,
      ],
      [
        "Community boycott",
        "A community dispute prompts calls to sell.",
        -14,
        116,
        30,
        1,
      ],
      [
        "Viral explainer",
        "A popular tutorial brings new users to the network.",
        10,
        92,
        19,
        0,
      ],
      [
        "Rumor reversal",
        "A widely shared rumor receives a denial.",
        -11,
        123,
        32,
        1,
      ],
      [
        "Creator contest",
        "Creators compete in a network promotion.",
        7,
        98,
        24,
        0,
      ],
      [
        "Sentiment split",
        "Social channels disagree over the next move.",
        1,
        115,
        27,
        1,
      ],
    ],
  ],
  [
    "Black Swan",
    [
      [
        "Flash crash",
        "A sudden sell wave disrupts major order books.",
        -37,
        225,
        55,
        5,
      ],
      [
        "Network outage",
        "Validators report a temporary interruption.",
        -30,
        190,
        49,
        5,
      ],
      [
        "Regulatory shock",
        "An unexpected policy announcement hits markets.",
        -32,
        205,
        51,
        4,
      ],
      [
        "Unexpected recovery",
        "Liquidity returns after a sharp market dislocation.",
        32,
        190,
        30,
        -1,
      ],
      [
        "Extreme volatility",
        "Price swings widen across multiple venues.",
        0,
        240,
        37,
        4,
      ],
      [
        "Bridge failure",
        "A cross-network bridge suspends transfers.",
        -31,
        195,
        50,
        5,
      ],
      [
        "Short squeeze",
        "Crowded short positions face sudden buybacks.",
        30,
        185,
        28,
        1,
      ],
      [
        "Settlement recovery",
        "A stalled settlement rail comes back online.",
        23,
        145,
        20,
        -1,
      ],
      [
        "Market gap",
        "An abrupt price gap opens between venues.",
        -12,
        215,
        43,
        4,
      ],
      [
        "Liquidity rebound",
        "Market makers restore depth after a disruption.",
        25,
        160,
        23,
        -1,
      ],
    ],
  ],
];
export const catalog = groups.flatMap(([category, rows]) =>
  rows.map(([title, context, tilt, volatility, skew, defi]) => ({
    category,
    title,
    context,
    tilt,
    volatility,
    skew,
    defi,
  })),
);
const categories: Category[] = [
  "Adoption",
  "Risk",
  "Macro",
  "DeFi",
  "Social",
  "Black Swan",
];
const selection = [
  [32, 12, 19, 17, 17, 3],
  [12, 32, 21, 16, 12, 7],
  [18, 17, 29, 20, 13, 3],
  [15, 21, 16, 19, 16, 13],
];
const transitions = [
  [62, 9, 23, 6],
  [10, 60, 21, 9],
  [24, 22, 45, 9],
  [21, 23, 25, 31],
];
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++)
    h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function randomStream(key: string) {
  const [version, seed, day, kind] = key.split("/");
  const domain = hash(version + "/" + day + "/" + kind);
  let [a, b, c, d] = [0, 8, 16, 24].map(
    (offset, i) =>
      parseInt(seed.slice(offset, offset + 8), 16) ^
      Math.imul(domain, [1, 0x9e3779b1, 0x85ebca6b, 0xc2b2ae35][i]),
  );
  // sfc32 retains four seed words. Warm each domain-separated stream.
  const draw = () => {
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (((c << 21) | (c >>> 11)) + t) | 0;
    return t >>> 0;
  };
  for (let i = 0; i < 12; i++) draw();
  return draw;
}
type Draw = () => number;
const integer = (r: Draw, lo: number, hi: number) => lo + (r() % (hi - lo + 1));
function weighted(r: Draw, weights: number[]) {
  let n = r() % weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < weights.length; i++) {
    n -= weights[i];
    if (n < 0) return i;
  }
  return weights.length - 1;
}
export function newSeed() {
  const words = crypto.getRandomValues(new Uint32Array(4));
  return Array.from(words, (n) => n.toString(16).padStart(8, "0")).join("");
}
export const validSeed = (s: unknown): s is string =>
  typeof s === "string" && /^[0-9a-f]{32}$/.test(s);
export const defiNames = [
  "Normal Yield",
  "Yield Boost",
  "Incentive Airdrop",
  "Low Yield",
  "Stablecoin Depeg",
  "Protocol Exploit",
] as const;
const defiRanges = [
  [20, 100],
  [101, 300],
  [301, 600],
  [0, 19],
  [-1000, -300],
  [-3000, -1500],
];
export type MarketDay = {
  regime: Regime;
  event: number;
  sentiment: string;
  risk: string;
  marketBps: number;
  defiBps: number;
  defiOutcome: number;
  defiRisk: string;
};
export function generateMarket(
  seed: string,
  version = MARKET_VERSION,
): MarketDay[] {
  if (!validSeed(seed) || version !== MARKET_VERSION)
    throw Error("Unsupported market seed or version");
  const stream = (day: number, kind: string) =>
    randomStream(version + "/" + seed + "/" + day + "/" + kind);
  let regime = weighted(stream(0, "opening"), [25, 25, 30, 20]);
  const used = new Set<number>();
  const days: MarketDay[] = [];
  for (let day = 0; day < 10; day++) {
    if (day) regime = weighted(stream(day, "regime"), transitions[regime]);
    const e = stream(day, "event");
    const candidates = catalog.map((_, i) => i).filter((i) => !used.has(i));
    const event =
      candidates[
        weighted(
          e,
          candidates.map(
            (i) => selection[regime][categories.indexOf(catalog[i].category)],
          ),
        )
      ];
    used.add(event);
    const story = catalog[event];
    // Five possible outcomes, with regime, direction and event skew changing odds.
    const tilt = Math.round(story.tilt / 2) + [12, -12, 0, 0][regime];
    const outcome = weighted(stream(day, "return"), [
      Math.max(2, (13 + tilt - story.skew / 5) | 0),
      Math.max(8, (30 + tilt / 2) | 0),
      27,
      Math.max(8, (25 - tilt / 2) | 0),
      Math.max(2, (8 - tilt + story.skew / 5 + (regime === 3 ? 8 : 0)) | 0),
    ]);
    const scale = Math.round(
      (story.volatility * [100, 110, 65, 155][regime]) / 100,
    );
    const ranges = [
      [260, 700],
      [75, 250],
      [-65, 65],
      [-250, -75],
      [-850, -260],
    ];
    const [lo, hi] = ranges[outcome];
    const marketBps = Math.max(
      -4500,
      Math.min(
        4500,
        Math.trunc((integer(stream(day, "magnitude"), lo, hi) * scale) / 100),
      ),
    );
    const dRisk = Math.max(0, story.defi + [0, 2, 0, 4][regime]);
    const defiOutcome = weighted(stream(day, "defi"), [
      55,
      20 + (regime === 0 ? 4 : 0),
      10,
      10 + dRisk,
      4 + dRisk,
      1 + Math.floor(dRisk / 2),
    ]);
    const [dl, dh] = defiRanges[defiOutcome];
    days.push({
      regime: regimes[regime],
      event,
      sentiment: tilt > 5 ? "Bullish" : tilt < -5 ? "Bearish" : "Mixed",
      risk:
        scale >= 150
          ? "High volatility"
          : scale >= 90
            ? "Elevated volatility"
            : "Moderate volatility",
      marketBps,
      defiOutcome,
      defiBps: integer(stream(day, "defi-value"), dl, dh),
      defiRisk:
        dRisk >= 4
          ? "Elevated protocol risk"
          : dRisk >= 2
            ? "Moderate protocol risk"
            : "Standard protocol risk",
    });
  }
  return days;
}
export type Holdings = { usdt: number; kub: number; price: number };
export const openingMarket = (): Holdings => ({
  usdt: 100000,
  kub: 0,
  price: 10000,
});
export const portfolio = (p: Holdings) => p.usdt + p.kub;
export const actionsAvailable: Action[] = [
  "buy",
  "hodl",
  "sell",
  "exit",
  "farm",
];
const mulBps = (n: number, bps: number) => Math.floor((n * bps) / 10000);
export function allocate(p: Holdings, action: Action) {
  if (!actionsAvailable.includes(action)) throw Error("Invalid action");
  let { usdt, kub } = p;
  let fee = 0;
  let farmPrincipal = 0;
  if (action === "buy") {
    const spend = Math.floor(usdt / 2);
    fee = mulBps(spend, 30);
    usdt -= spend;
    kub += spend - fee;
  } else if (action === "sell" || action === "exit") {
    const amount = action === "sell" ? Math.floor(kub / 2) : kub;
    fee = mulBps(amount, 30);
    kub -= amount;
    usdt += amount - fee;
  } else if (action === "farm") {
    if (!usdt) throw Error("Farming requires available USDT");
    farmPrincipal = usdt;
  }
  return { position: { ...p, usdt, kub }, fee, farmPrincipal };
}
export function applyMarket(p: Holdings, action: Action, day: MarketDay) {
  const a = allocate(p, action);
  const marketChange =
    mulBps(a.position.kub, 10000 + day.marketBps) - a.position.kub;
  const farmChange =
    action === "farm"
      ? mulBps(a.farmPrincipal, 10000 + day.defiBps) - a.farmPrincipal
      : 0;
  const position = {
    usdt: a.position.usdt + farmChange,
    kub: a.position.kub + marketChange,
    price: Math.max(1, mulBps(p.price, 10000 + day.marketBps)),
  };
  return { position, fee: a.fee, marketChange, farmChange };
}
export function replayMarket(days: MarketDay[], decisions: readonly Action[]) {
  if (decisions.length > 10) throw Error("Too many decisions");
  const states = [openingMarket()];
  for (let i = 0; i < decisions.length; i++)
    states.push(applyMarket(states[i], decisions[i], days[i]).position);
  return states;
}
