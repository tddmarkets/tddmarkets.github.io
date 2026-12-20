import chartBtc4h from '@/src/assets/charts/btc_4h.png';
import chartHype1h from '@/src/assets/charts/hype_1h.png';
import chartHype4h from '@/src/assets/charts/hype_4h.png';
import chartXrp1d from '@/src/assets/charts/xrp_1d.png';
import chartXrp1h from '@/src/assets/charts/xrp_1h.png';

export type Direction = 'LONG' | 'SHORT';
export type SignalStatus = 'ACTIVE' | 'CLOSED_TP' | 'CLOSED_SL';
export type MarketBias = 'BEARISH' | 'NEUTRAL' | 'BULLISH';

export interface Signal {
  id: string;
  pair: string;
  base: string;
  direction: Direction;
  entry: number;
  targets: [number, number, number];
  stop: number;
  leverage: 20;
  status: SignalStatus;
  targetsHit: 0 | 1 | 2 | 3;
  /** Optional deterministic progress fraction (0–1) beyond `targetsHit` toward the next target. */
  partialToNext?: number;
  openedAt: string;
  closedAt?: string;
  vipOnly: boolean;
  note: string;
  sample: true;
}

export interface TickerItem {
  symbol: string;
  pair: string;
  name: string;
  price: number;
  minPrice: number;
  maxPrice: number;
  open24h: number;
  change24h: number;
  history: number[];
  decimals: number;
  simDecimals: number;
  volatility: number;
}

export interface MarketPulse {
  sentimentScore: number; // 0 to 100
  bias: MarketBias;
  longsLiquidatedM: number; // millions USD
  shortsLiquidatedM: number; // millions USD
}

export type NotificationKind = 'signal' | 'vip' | 'sentiment' | 'post';

export interface DeskNotification {
  id: string;
  group: 'today' | 'earlier';
  kind: NotificationKind;
  title: string;
  body: string;
  time: string;
  read: boolean;
  coin?: string;
  pnlPct?: string;
  isLoss?: boolean;
  targetSignalId?: string;
  targetRoute?: '/signals' | '/feed';
}

export interface FeedComment {
  id: string;
  handle: string;
  initial: string;
  avatarGradient: string;
  isTdd?: boolean;
  text: string;
  timeAgo: string;
  hearts: number;
  replies?: FeedComment[];
}

export interface Post {
  id: string;
  author: 'TDD';
  body: string;
  image?: string;
  imageAlt?: string;
  views: number;
  hearts: number;
  comments: number;
  initialComments: FeedComment[];
  time: string;
}

export interface ProofSummary {
  winRate: number;
  totalTrades: number;
  wins: number;
  losses: number;
}

export type PlanTier = 'neutral' | 'silver' | 'gold';

export interface Plan {
  id: string;
  name: string;
  tier: PlanTier;
  ctaLabel: string;
  price: number;
  priceSuffix: string;
  monthlyEquivalent: string;
  savingsLabel?: string;
  tag?: string;
  highlight: boolean;
  features: string[];
}

export function countTotalComments(list: FeedComment[]): number {
  return list.reduce(
    (sum, item) => sum + 1 + (item.replies ? countTotalComments(item.replies) : 0),
    0,
  );
}

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const NOW = Date.now();
const ago = (ms: number) => new Date(NOW - ms).toISOString();

/* Internal price simulation driving live PNL % only (TP fill bars are deterministic and static). */
export const INITIAL_TICKERS: TickerItem[] = [
  {
    symbol: 'HYPE',
    pair: 'HYPEUSDT',
    name: 'Hyperliquid',
    price: 65.72,
    minPrice: 65.65,
    maxPrice: 65.79,
    open24h: 64.10,
    change24h: 2.53,
    decimals: 2,
    simDecimals: 2,
    volatility: 0.0005,
    history: [64.40, 64.65, 64.90, 65.10, 65.24, 65.36, 65.48, 65.58, 65.66, 65.70, 65.71, 65.72],
  },
  {
    symbol: 'BTC',
    pair: 'BTCUSDT',
    name: 'Bitcoin',
    price: 46115,
    minPrice: 46080,
    maxPrice: 46150,
    open24h: 46520,
    change24h: -0.87,
    decimals: 0,
    simDecimals: 0,
    volatility: 0.00035,
    history: [46680, 46610, 46520, 46440, 46360, 46290, 46250, 46210, 46180, 46150, 46130, 46115],
  },
  {
    symbol: 'NEAR',
    pair: 'NEARUSDT',
    name: 'NEAR',
    price: 2.340,
    minPrice: 2.334,
    maxPrice: 2.346,
    open24h: 2.248,
    change24h: 4.09,
    decimals: 3,
    simDecimals: 3,
    volatility: 0.0007,
    history: [2.235, 2.250, 2.266, 2.280, 2.290, 2.302, 2.312, 2.322, 2.330, 2.334, 2.338, 2.340],
  },
  {
    symbol: 'ETH',
    pair: 'ETHUSDT',
    name: 'Ethereum',
    price: 1528,
    minPrice: 1525,
    maxPrice: 1531,
    open24h: 1545,
    change24h: -1.10,
    decimals: 0,
    simDecimals: 0,
    volatility: 0.0003,
    history: [1558, 1554, 1550, 1546, 1542, 1539, 1536, 1534, 1531, 1530, 1529, 1528],
  },
  {
    symbol: 'XRP',
    pair: 'XRPUSDT',
    name: 'XRP',
    price: 0.784,
    minPrice: 0.782,
    maxPrice: 0.786,
    open24h: 0.774,
    change24h: 1.29,
    decimals: 3,
    simDecimals: 3,
    volatility: 0.0008,
    history: [0.771, 0.773, 0.774, 0.776, 0.778, 0.779, 0.781, 0.782, 0.783, 0.783, 0.784, 0.784],
  },
  {
    symbol: 'UNI',
    pair: 'UNIUSDT',
    name: 'Uniswap',
    price: 4.510,
    minPrice: 4.495,
    maxPrice: 4.525,
    open24h: 4.460,
    change24h: 1.12,
    decimals: 3,
    simDecimals: 3,
    volatility: 0.0007,
    history: [4.450, 4.460, 4.468, 4.476, 4.482, 4.488, 4.495, 4.500, 4.504, 4.507, 4.509, 4.510],
  },
];

export const MARKET_PULSE: MarketPulse = {
  sentimentScore: 27,
  bias: 'BEARISH',
  longsLiquidatedM: 412,
  shortsLiquidatedM: 312,
};

export const PROOF_SUMMARY: ProofSummary = {
  winRate: 71,
  totalTrades: 178,
  wins: 126,
  losses: 52,
};

/**
 * Single source of truth for Signals.
 * Every signal uses 20x leverage and fixed pair decimal precision:
 * BTCUSDT: 0, ETHUSDT: 0, HYPEUSDT: 2, XRPUSDT: 3, NEARUSDT: 3, UNIUSDT: 3.
 *
 * Active signals order:
 * 1) HYPEUSDT LONG (featured on Home, NOT VIP-locked, TP1 done -> fill ends exactly at 22%, ~+19%)
 * 2) BTCUSDT SHORT (TP1 done + 60% partial toward TP2 -> fill ends at 38.8%, ~+17.4%)
 * 3) NEARUSDT LONG (VIP-locked; when unlocked shows VIP chip + TP1 & TP2 done -> fill ends at 50%, ~+80%)
 */
export const SIGNALS: Signal[] = [
  // ACTIVE (1) HYPEUSDT LONG — featured on Home
  {
    id: 'sig-hype-active-1',
    pair: 'HYPEUSDT',
    base: 'HYPE',
    direction: 'LONG',
    entry: 65.10,
    targets: [65.70, 66.40, 67.50],
    stop: 64.40,
    leverage: 20,
    status: 'ACTIVE',
    targetsHit: 1,
    openedAt: ago(1.2 * HOUR),
    vipOnly: false,
    note: 'Clean demand reclaim above 65.10; TP1 filled at 65.70.',
    sample: true,
  },
  // ACTIVE (2) BTCUSDT SHORT — TP1 done + 60% partial fill toward TP2 (38.8%)
  {
    id: 'sig-btc-active-1',
    pair: 'BTCUSDT',
    base: 'BTC',
    direction: 'SHORT',
    entry: 46520,
    targets: [46250, 45980, 45650],
    stop: 46860,
    leverage: 20,
    status: 'ACTIVE',
    targetsHit: 1,
    partialToNext: 0.6,
    openedAt: ago(3.4 * HOUR),
    vipOnly: false,
    note: 'Rejected 46,860 supply zone. TP1 secured, pressing toward TP2.',
    sample: true,
  },
  // ACTIVE (3) NEARUSDT LONG (VIP-locked) — when unlocked shows TP1 & TP2 done (50%)
  {
    id: 'sig-near-active-vip',
    pair: 'NEARUSDT',
    base: 'NEAR',
    direction: 'LONG',
    entry: 2.250,
    targets: [2.290, 2.330, 2.390],
    stop: 2.205,
    leverage: 20,
    status: 'ACTIVE',
    targetsHit: 2,
    openedAt: ago(5.2 * HOUR),
    vipOnly: true,
    note: 'Higher-low reclaim above 2.250; TP1 and TP2 secured.',
    sample: true,
  },

  // CLOSED (11 mixed results: ETH, XRP, UNI, NEAR, BTC, HYPE only — zero BNB/SOL)
  {
    id: 'sig-eth-closed-1',
    pair: 'ETHUSDT',
    base: 'ETH',
    direction: 'SHORT',
    entry: 1562,
    targets: [1544, 1528, 1506],
    stop: 1579,
    leverage: 20,
    status: 'CLOSED_TP',
    targetsHit: 2,
    openedAt: ago(1.9 * DAY),
    closedAt: ago(0.9 * DAY),
    vipOnly: false,
    note: 'Lower-high fade below 4H midpoint. Closed at TP2.',
    sample: true,
  },
  {
    id: 'sig-xrp-closed-1',
    pair: 'XRPUSDT',
    base: 'XRP',
    direction: 'LONG',
    entry: 0.774,
    targets: [0.784, 0.793, 0.805],
    stop: 0.764,
    leverage: 20,
    status: 'CLOSED_TP',
    targetsHit: 2,
    openedAt: ago(2.8 * DAY),
    closedAt: ago(1.6 * DAY),
    vipOnly: false,
    note: 'Demand sweep reclaim through TP2.',
    sample: true,
  },
  {
    id: 'sig-near-closed-1',
    pair: 'NEARUSDT',
    base: 'NEAR',
    direction: 'LONG',
    entry: 2.280,
    targets: [2.316, 2.352, 2.400],
    stop: 2.245,
    leverage: 20,
    status: 'CLOSED_TP',
    targetsHit: 2,
    openedAt: ago(3.5 * DAY),
    closedAt: ago(2.6 * DAY),
    vipOnly: false,
    note: 'Clean higher-low impulse into TP2.',
    sample: true,
  },
  {
    id: 'sig-uni-closed-1',
    pair: 'UNIUSDT',
    base: 'UNI',
    direction: 'SHORT',
    entry: 4.540,
    targets: [4.480, 4.420, 4.350],
    stop: 4.595,
    leverage: 20,
    status: 'CLOSED_SL',
    targetsHit: 0,
    openedAt: ago(4.8 * DAY),
    closedAt: ago(4.2 * DAY),
    vipOnly: false,
    note: 'Squeezed through pivot; hard stop respected.',
    sample: true,
  },
  {
    id: 'sig-btc-closed-1',
    pair: 'BTCUSDT',
    base: 'BTC',
    direction: 'LONG',
    entry: 45880,
    targets: [46240, 46580, 46950],
    stop: 45520,
    leverage: 20,
    status: 'CLOSED_TP',
    targetsHit: 2,
    openedAt: ago(6.3 * DAY),
    closedAt: ago(5.5 * DAY),
    vipOnly: false,
    note: 'Range-low sweep reclaimed through TP2.',
    sample: true,
  },
  {
    id: 'sig-hype-closed-1',
    pair: 'HYPEUSDT',
    base: 'HYPE',
    direction: 'SHORT',
    entry: 66.20,
    targets: [65.40, 64.60, 63.60],
    stop: 67.05,
    leverage: 20,
    status: 'CLOSED_SL',
    targetsHit: 0,
    openedAt: ago(9.4 * DAY),
    closedAt: ago(8.6 * DAY),
    vipOnly: false,
    note: 'Spot bid absorbed supply; tight stop triggered.',
    sample: true,
  },
  {
    id: 'sig-eth-closed-2',
    pair: 'ETHUSDT',
    base: 'ETH',
    direction: 'LONG',
    entry: 1508,
    targets: [1526, 1545, 1568],
    stop: 1490,
    leverage: 20,
    status: 'CLOSED_TP',
    targetsHit: 3,
    openedAt: ago(13.2 * DAY),
    closedAt: ago(12.2 * DAY),
    vipOnly: false,
    note: 'London demand sweep; full TP3.',
    sample: true,
  },
  {
    id: 'sig-near-closed-2',
    pair: 'NEARUSDT',
    base: 'NEAR',
    direction: 'SHORT',
    entry: 2.385,
    targets: [2.345, 2.305, 2.260],
    stop: 2.420,
    leverage: 20,
    status: 'CLOSED_SL',
    targetsHit: 0,
    openedAt: ago(16.8 * DAY),
    closedAt: ago(15.9 * DAY),
    vipOnly: false,
    note: 'Invalidated on mid-range reclaim.',
    sample: true,
  },
  {
    id: 'sig-uni-closed-2',
    pair: 'UNIUSDT',
    base: 'UNI',
    direction: 'LONG',
    entry: 4.430,
    targets: [4.495, 4.560, 4.640],
    stop: 4.375,
    leverage: 20,
    status: 'CLOSED_TP',
    targetsHit: 1,
    openedAt: ago(20.9 * DAY),
    closedAt: ago(20.1 * DAY),
    vipOnly: false,
    note: 'Clean reaction off 4H demand paid TP1.',
    sample: true,
  },
  {
    id: 'sig-xrp-closed-2',
    pair: 'XRPUSDT',
    base: 'XRP',
    direction: 'SHORT',
    entry: 0.798,
    targets: [0.788, 0.778, 0.766],
    stop: 0.807,
    leverage: 20,
    status: 'CLOSED_SL',
    targetsHit: 0,
    openedAt: ago(24.2 * DAY),
    closedAt: ago(23.4 * DAY),
    vipOnly: false,
    note: 'Stopped inside defined risk cap.',
    sample: true,
  },
  {
    id: 'sig-btc-closed-2',
    pair: 'BTCUSDT',
    base: 'BTC',
    direction: 'SHORT',
    entry: 46680,
    targets: [46320, 45980, 45600],
    stop: 47020,
    leverage: 20,
    status: 'CLOSED_TP',
    targetsHit: 1,
    openedAt: ago(27.8 * DAY),
    closedAt: ago(27.1 * DAY),
    vipOnly: false,
    note: 'Supply wick rejected cleanly into TP1.',
    sample: true,
  },
];

export const INITIAL_NOTIFICATIONS: DeskNotification[] = [
  {
    id: 'n-1',
    group: 'today',
    kind: 'signal',
    coin: 'HYPE',
    title: 'HYPEUSDT · TP1 hit',
    body: 'Long · 65.70 reached',
    time: ago(24 * MIN),
    read: true,
    pnlPct: '+18.4%',
    targetSignalId: 'sig-hype-active-1',
    targetRoute: '/signals',
  },
  {
    id: 'n-2',
    group: 'today',
    kind: 'signal',
    coin: 'BTC',
    title: 'BTCUSDT · TP1 hit',
    body: 'Short · 46,250 reached',
    time: ago(1.8 * HOUR),
    read: true,
    pnlPct: '+11.6%',
    targetSignalId: 'sig-btc-active-1',
    targetRoute: '/signals',
  },
  {
    id: 'n-3',
    group: 'today',
    kind: 'vip',
    coin: 'NEAR',
    title: 'New VIP signal posted',
    body: 'NEARUSDT · Long · Members only',
    time: ago(3.1 * HOUR),
    read: true,
    targetSignalId: 'sig-near-active-vip',
    targetRoute: '/signals',
  },
  {
    id: 'n-4',
    group: 'today',
    kind: 'sentiment',
    title: 'Sentiment updated · 27 Bearish',
    body: 'Longs liquidated $412M in 24h',
    time: ago(4.5 * HOUR),
    read: true,
  },
  {
    id: 'n-5',
    group: 'earlier',
    kind: 'post',
    title: 'New post from TDD',
    body: 'BTC still heavy below the level. Holding the short.',
    time: ago(1.1 * DAY),
    read: true,
    targetRoute: '/feed',
  },
  {
    id: 'n-6',
    group: 'earlier',
    kind: 'signal',
    coin: 'ETH',
    title: 'ETHUSDT · Closed at TP2',
    body: 'Short · 1,528 filled',
    time: ago(1.9 * DAY),
    read: true,
    pnlPct: '+43.5%',
    targetSignalId: 'sig-eth-closed-1',
    targetRoute: '/signals',
  },
  {
    id: 'n-7',
    group: 'earlier',
    kind: 'signal',
    coin: 'XRP',
    title: 'XRPUSDT · Closed at TP2',
    body: 'Long · 0.793 filled',
    time: ago(2.8 * DAY),
    read: true,
    pnlPct: '+49.1%',
    targetSignalId: 'sig-xrp-closed-1',
    targetRoute: '/signals',
  },
  {
    id: 'n-8',
    group: 'earlier',
    kind: 'post',
    title: 'New post from TDD',
    body: 'Don’t chase candles. Wait for the retest.',
    time: ago(3.6 * DAY),
    read: true,
    targetRoute: '/feed',
  },
];

const AVATAR_GRADIENTS = {
  cobalt: 'linear-gradient(135deg, #3A5E94 0%, #1E3254 100%)',
  bronze: 'linear-gradient(135deg, #9C7E4A 0%, #5B4725 100%)',
  emerald: 'linear-gradient(135deg, #2D7D63 0%, #194A39 100%)',
  plum: 'linear-gradient(135deg, #745084 0%, #442E50 100%)',
  crimson: 'linear-gradient(135deg, #934A57 0%, #572831 100%)',
  sage: 'linear-gradient(135deg, #4B6E47 0%, #2B4229 100%)',
  slate: 'linear-gradient(135deg, #4C5D70 0%, #29333E 100%)',
  gold: 'linear-gradient(135deg, #E8B04B 0%, #9E6E1E 100%)',
} as const;

function c(
  id: string,
  handle: string,
  avatarGradient: string,
  text: string,
  timeAgo: string,
  hearts: number,
  replies?: FeedComment[],
): FeedComment {
  return {
    id,
    handle,
    initial: handle[0].toUpperCase(),
    avatarGradient,
    text,
    timeAgo,
    hearts,
    replies,
  };
}

function tddReply(
  id: string,
  text: string,
  timeAgo: string,
  hearts: number,
): FeedComment {
  return {
    id,
    handle: 'TDD',
    initial: 'T',
    avatarGradient: AVATAR_GRADIENTS.gold,
    isTdd: true,
    text,
    timeAgo,
    hearts,
  };
}

const C_POOL = {
  p14: [
    c('c-14-1', 'marco_fx', AVATAR_GRADIENTS.cobalt, 'Futures looking lively ahead of London.', '22m', 8, [
      tddReply('c-14-1-r1', 'Watching 65.70 and 46.5k closely today.', '18m', 11),
    ]),
    c('c-14-2', 'nina.trades', AVATAR_GRADIENTS.bronze, 'Desk ready for NY open.', '17m', 5, [
      c('c-14-2-r1', 'lena_desk', AVATAR_GRADIENTS.slate, 'Same, alerts are armed.', '12m', 4),
    ]),
    c('c-14-3', '0xkaz', AVATAR_GRADIENTS.emerald, 'Charts lined up nicely overnight.', '9m', 4),
  ],
  p13: [
    c('c-13-1', 'btc_sam', AVATAR_GRADIENTS.plum, '46,250 fill paid fast, trailing the rest.', '54m', 19, [
      tddReply('c-13-1-r1', 'TP2 sits at 45,980 — stop stays tucked above 46,860.', '46m', 16),
    ]),
    c('c-13-2', 'lena_desk', AVATAR_GRADIENTS.cobalt, 'Supply wick into 46.8k never stood a chance.', '41m', 12, [
      c('c-13-2-r1', 'vince.v', AVATAR_GRADIENTS.sage, 'Moved stop to breakeven already ✅', '33m', 7),
    ]),
    c('c-13-3', 'kobe.perp', AVATAR_GRADIENTS.bronze, 'Cleanest 4H rejection all week.', '28m', 9),
  ],
  p12: [
    c('c-12-1', 'tessa_m', AVATAR_GRADIENTS.crimson, '65.70 tapped right on schedule 🔥', '1h', 21, [
      tddReply('c-12-1-r1', 'First partial locked. Letting the runner work toward 66.40.', '55m', 18),
    ]),
    c('c-12-2', 'arjun_q', AVATAR_GRADIENTS.sage, 'Trimmed 40% at the target.', '52m', 9, [
      c('c-12-2-r1', 'marco_fx', AVATAR_GRADIENTS.cobalt, 'Smooth fill on Binance too.', '40m', 6),
    ]),
    c('c-12-3', 'nina.trades', AVATAR_GRADIENTS.bronze, 'Zero heat from 65.10.', '35m', 11),
  ],
  p11: [
    c('c-11-1', '0xkaz', AVATAR_GRADIENTS.emerald, '0.774 bounce off the zone was textbook.', '3h', 27, [
      tddReply('c-11-1-r1', '0.793 next if 1H buyers keep defending 0.780.', '2h', 22),
    ]),
    c('c-11-2', 'btc_sam', AVATAR_GRADIENTS.plum, 'Caught the reclaim right above the shaded box.', '3h', 18, [
      c('c-11-2-r1', 'sofia.k', AVATAR_GRADIENTS.crimson, 'Same, holding half for 0.793 🚀', '2h', 12),
    ]),
    c('c-11-3', 'kobe.perp', AVATAR_GRADIENTS.bronze, 'Best R:R alt move today.', '2h', 11),
    c('c-11-4', 'lena_desk', AVATAR_GRADIENTS.cobalt, 'Spread was super tight on entry.', '2h', 8),
    c('c-11-5', 'vince.v', AVATAR_GRADIENTS.sage, 'Closed my final piece near 0.792.', '1h', 6),
  ],
  p10: [
    c('c-10-1', 'nina.trades', AVATAR_GRADIENTS.bronze, 'Needed this reminder before US open.', '5h', 14, [
      tddReply('c-10-1-r1', 'Letting price come to your level does 90% of the work.', '4h', 19),
    ]),
    c('c-10-2', 'hana_v', AVATAR_GRADIENTS.plum, 'Kept me out of two fakeouts this morning.', '3h', 7, [
      c('c-10-2-r1', 'marco_fx', AVATAR_GRADIENTS.cobalt, 'Always pays to sit on limit orders.', '2h', 5),
    ]),
  ],
  p9: [
    c('c-9-1', 'kobe.perp', AVATAR_GRADIENTS.bronze, '65.10 entry lined up to the cent.', '10h', 22, [
      tddReply('c-9-1-r1', 'Structure holds firm while buyers defend 64.40 demand.', '9h', 15),
    ]),
    c('c-9-2', 'marco_fx', AVATAR_GRADIENTS.cobalt, '66.40 magnet looks wide open now.', '9h', 17, [
      c('c-9-2-r1', 'btc_sam', AVATAR_GRADIENTS.plum, 'Scaled off a third at TP1, keeping the rest.', '8h', 9),
    ]),
    c('c-9-3', 'lena_desk', AVATAR_GRADIENTS.slate, 'Cleanest 4H structure on the board.', '7h', 11),
    c('c-9-4', 'sofia.k', AVATAR_GRADIENTS.crimson, 'Love how clear that chart read is.', '5h', 6),
  ],
  p8: [
    c('c-8-1', 'tessa_m', AVATAR_GRADIENTS.crimson, 'Every single week.', '1d', 16, [
      tddReply('c-8-1-r1', 'Selective entries beat overtrading every time.', '23h', 14),
    ]),
    c('c-8-2', 'arjun_q', AVATAR_GRADIENTS.sage, 'Sitting on hands > forcing setups', '22h', 11, [
      c('c-8-2-r1', 'nina.trades', AVATAR_GRADIENTS.bronze, '100% agreed.', '20h', 6),
    ]),
  ],
  p7: [
    c('c-7-1', 'vince.v', AVATAR_GRADIENTS.sage, 'Respect the discipline.', '1d', 19, [
      tddReply('c-7-1-r1', 'Flat is an active position when structure is noisy.', '1d', 17),
    ]),
    c('c-7-2', 'marco_fx', AVATAR_GRADIENTS.cobalt, 'Keeping powder dry for clean liquidity.', '1d', 13, [
      c('c-7-2-r1', 'btc_sam', AVATAR_GRADIENTS.plum, 'Glad I stayed out of that noon wick.', '1d', 8),
    ]),
    c('c-7-3', '0xkaz', AVATAR_GRADIENTS.emerald, 'Zero reason to force size here.', '1d', 5),
  ],
  p6: [
    c('c-6-1', 'sofia.k', AVATAR_GRADIENTS.crimson, '65.70 filled while I was away from screens 🔥', '2d', 15, [
      tddReply('c-6-1-r1', 'Strongest bid in the market — trailing stop sits below 64.40.', '2d', 20),
    ]),
    c('c-6-2', 'kobe.perp', AVATAR_GRADIENTS.bronze, 'Momentum above 65.10 never looked back.', '2d', 12, [
      c('c-6-2-r1', 'tessa_m', AVATAR_GRADIENTS.crimson, '20x printing nicely on this leg 💎', '2d', 9),
    ]),
    c('c-6-3', 'arjun_q', AVATAR_GRADIENTS.sage, 'Tight stop at 64.40 made sizing easy.', '2d', 6),
    c('c-6-4', 'lena_desk', AVATAR_GRADIENTS.cobalt, 'Best setup this week.', '2d', 8),
  ],
  p5: [
    c('c-5-1', 'btc_sam', AVATAR_GRADIENTS.plum, 'Second target locked in cleanly.', '3d', 24, [
      tddReply('c-5-1-r1', 'Stops moved into profit across open runners.', '3d', 18),
    ]),
    c('c-5-2', 'nina.trades', AVATAR_GRADIENTS.bronze, 'Smooth ride all afternoon.', '3d', 16, [
      c('c-5-2-r1', 'vince.v', AVATAR_GRADIENTS.sage, 'Book profits, stay calm.', '2d', 7),
    ]),
    c('c-5-3', 'marco_fx', AVATAR_GRADIENTS.cobalt, 'Execution on point today.', '2d', 11),
    c('c-5-4', 'hana_v', AVATAR_GRADIENTS.plum, 'Thank you desk!', '2d', 5),
  ],
  p4: [
    c('c-4-1', 'kobe.perp', AVATAR_GRADIENTS.bronze, '$412M wiped in under an hour.', '3d', 31, [
      tddReply('c-4-1-r1', 'Wait for 4H closes to stabilize before bidding anything.', '3d', 26),
    ]),
    c('c-4-2', '0xkaz', AVATAR_GRADIENTS.emerald, 'Good thing we stayed sidelined.', '3d', 22, [
      c('c-4-2-r1', 'btc_sam', AVATAR_GRADIENTS.plum, 'That opening wick caught everyone chasing.', '3d', 14),
    ]),
    c('c-4-3', 'tessa_m', AVATAR_GRADIENTS.crimson, 'Cash feels great right now.', '3d', 9, [
      c('c-4-3-r1', 'arjun_q', AVATAR_GRADIENTS.sage, '100% — survival first.', '3d', 8),
    ]),
    c('c-4-4', 'sofia.k', AVATAR_GRADIENTS.crimson, 'Brutal liquidation cascade.', '3d', 11),
    c('c-4-5', 'marco_fx', AVATAR_GRADIENTS.cobalt, 'Clean read on open interest.', '3d', 6),
    c('c-4-6', 'nina.trades', AVATAR_GRADIENTS.bronze, 'Watching 4H closes patiently.', '3d', 5),
  ],
  p3: [
    c('c-3-1', 'marco_fx', AVATAR_GRADIENTS.cobalt, 'Part of the game, tiny scratch.', '4d', 11, [
      tddReply('c-3-1-r1', 'Hard invalidation respected — capital ready for the next clean level.', '4d', 13),
    ]),
    c('c-3-2', 'hana_v', AVATAR_GRADIENTS.plum, 'Transparency here is unmatched.', '4d', 14, [
      c('c-3-2-r1', 'lena_desk', AVATAR_GRADIENTS.slate, 'Tiny risk cap kept the week deep green.', '4d', 9),
    ]),
  ],
  p2: [
    c('c-2-1', 'btc_sam', AVATAR_GRADIENTS.plum, 'Tightest daily range in three weeks.', '5d', 12, [
      tddReply('c-2-1-r1', 'Alert set just above the range ceiling — waiting for volume.', '5d', 15),
    ]),
    c('c-2-2', '0xkaz', AVATAR_GRADIENTS.emerald, 'Only playing the edges until it expands.', '5d', 8, [
      c('c-2-2-r1', 'kobe.perp', AVATAR_GRADIENTS.bronze, 'Breakout buyers gonna pay big once it clears.', '5d', 6),
    ]),
    c('c-2-3', 'sofia.k', AVATAR_GRADIENTS.crimson, 'Clean daily levels.', '5d', 4),
  ],
  p1: [
    c('c-1-1', 'nina.trades', AVATAR_GRADIENTS.bronze, 'Great week desk 🙌', '6d', 19, [
      tddReply('c-1-1-r1', 'Enjoy the weekend off the charts — back Sunday evening.', '6d', 21),
    ]),
    c('c-1-2', 'tessa_m', AVATAR_GRADIENTS.crimson, 'Well-earned break.', '6d', 13, [
      c('c-1-2-r1', 'arjun_q', AVATAR_GRADIENTS.sage, 'Up nicely across all five sessions.', '6d', 9),
    ]),
  ],
};

/* 14 realistic trader Telegram-style posts (newest first), comment count always matches sheet (incl. replies) */
export const POSTS: Post[] = [
  {
    id: 'post-14',
    author: 'TDD',
    body: 'Good morning ☕️',
    views: 940,
    hearts: 68,
    comments: countTotalComments(C_POOL.p14),
    initialComments: C_POOL.p14,
    time: ago(28 * MIN),
  },
  {
    id: 'post-13',
    author: 'TDD',
    body: 'BTC still heavy below the level. Holding the short.',
    image: chartBtc4h,
    imageAlt: 'BTCUSDT 4H chart showing supply rejection at 46,860, entry at 46,520, and TP1 filled at 46,250',
    views: 2180,
    hearts: 184,
    comments: countTotalComments(C_POOL.p13),
    initialComments: C_POOL.p13,
    time: ago(1.8 * HOUR),
  },
  {
    id: 'post-12',
    author: 'TDD',
    body: 'TP1 hit on HYPE ✅',
    views: 1740,
    hearts: 132,
    comments: countTotalComments(C_POOL.p12),
    initialComments: C_POOL.p12,
    time: ago(2.0 * HOUR),
  },
  {
    id: 'post-11',
    author: 'TDD',
    body: 'XRP swept demand at 0.764 and pushed through TP1 cleanly.',
    image: chartXrp1h,
    imageAlt: 'XRPUSDT 1H chart showing demand bounce from 0.774 through 0.784 TP1 and 0.793 TP2',
    views: 2890,
    hearts: 247,
    comments: countTotalComments(C_POOL.p11),
    initialComments: C_POOL.p11,
    time: ago(3.6 * HOUR),
  },
  {
    id: 'post-10',
    author: 'TDD',
    body: 'Don’t chase candles. Wait for the retest.',
    views: 1520,
    hearts: 119,
    comments: countTotalComments(C_POOL.p10),
    initialComments: C_POOL.p10,
    time: ago(6.5 * HOUR),
  },
  {
    id: 'post-9',
    author: 'TDD',
    body: 'HYPE 4H holding clean structure above 65.10 demand. Watching 66.40 next.',
    image: chartHype4h,
    imageAlt: 'HYPEUSDT 4H chart showing entry at 65.10, stop loss at 64.40, TP1 hit at 65.70, and TP2 at 66.40',
    views: 3120,
    hearts: 263,
    comments: countTotalComments(C_POOL.p9),
    initialComments: C_POOL.p9,
    time: ago(11 * HOUR),
  },
  {
    id: 'post-8',
    author: 'TDD',
    body: 'Patience pays.',
    views: 1960,
    hearts: 176,
    comments: countTotalComments(C_POOL.p8),
    initialComments: C_POOL.p8,
    time: ago(1.1 * DAY),
  },
  {
    id: 'post-7',
    author: 'TDD',
    body: 'No trade today. Choppy range, protecting capital.',
    views: 2240,
    hearts: 205,
    comments: countTotalComments(C_POOL.p7),
    initialComments: C_POOL.p7,
    time: ago(1.8 * DAY),
  },
  {
    id: 'post-6',
    author: 'TDD',
    body: 'HYPE reclaimed 65.10 on the 1H and tapped TP1 at 65.70 cleanly.',
    image: chartHype1h,
    imageAlt: 'HYPEUSDT 1H chart showing demand reclaim at 65.10 through TP1 at 65.70',
    views: 2640,
    hearts: 191,
    comments: countTotalComments(C_POOL.p6),
    initialComments: C_POOL.p6,
    time: ago(2.5 * DAY),
  },
  {
    id: 'post-5',
    author: 'TDD',
    body: 'TP2 hit ✅',
    views: 2410,
    hearts: 228,
    comments: countTotalComments(C_POOL.p5),
    initialComments: C_POOL.p5,
    time: ago(3.1 * DAY),
  },
  {
    id: 'post-4',
    author: 'TDD',
    body: 'Longs got flushed hard into the NY open. Let the dust settle before touching alts.',
    views: 3480,
    hearts: 289,
    comments: countTotalComments(C_POOL.p4),
    initialComments: C_POOL.p4,
    time: ago(3.9 * DAY),
  },
  {
    id: 'post-3',
    author: 'TDD',
    body: 'UNI stopped out at 4.595. Small loss, next setup.',
    views: 1830,
    hearts: 94,
    comments: countTotalComments(C_POOL.p3),
    initialComments: C_POOL.p3,
    time: ago(4.2 * DAY),
  },
  {
    id: 'post-2',
    author: 'TDD',
    body: 'Daily XRP structure still coiling between 0.764 support and 0.801 range high.',
    image: chartXrp1d,
    imageAlt: 'XRPUSDT 1D chart showing consolidation between 0.764 support and 0.801 range high',
    views: 2790,
    hearts: 158,
    comments: countTotalComments(C_POOL.p2),
    initialComments: C_POOL.p2,
    time: ago(5.4 * DAY),
  },
  {
    id: 'post-1',
    author: 'TDD',
    body: 'Stick to the plan. See you Monday.',
    views: 2510,
    hearts: 214,
    comments: countTotalComments(C_POOL.p1),
    initialComments: C_POOL.p1,
    time: ago(6.8 * DAY),
  },
];

const SHARED_BENEFITS = [
  'Every VIP signal posted instantly',
  'Full entry, TP1–TP3, and Stop Loss levels',
  'Real-time trade alerts',
  'Private members-only desk access',
  'Live trade updates and closes as they happen',
  'Priority support & early feature access',
];

export const PLANS: Plan[] = [
  {
    id: 'plan-monthly',
    name: 'Monthly',
    tier: 'neutral',
    ctaLabel: 'Get Monthly',
    price: 69,
    priceSuffix: '/mo',
    monthlyEquivalent: 'Billed monthly · cancel anytime',
    highlight: false,
    features: SHARED_BENEFITS,
  },
  {
    id: 'plan-quarterly',
    name: 'Quarterly',
    tier: 'silver',
    ctaLabel: 'Get Quarterly',
    price: 149,
    priceSuffix: '',
    monthlyEquivalent: '$49.7/mo billed every 3 months',
    savingsLabel: 'Save 28%',
    tag: 'Popular',
    highlight: false,
    features: SHARED_BENEFITS,
  },
  {
    id: 'plan-yearly',
    name: 'Yearly',
    tier: 'gold',
    ctaLabel: 'Get Yearly',
    price: 499,
    priceSuffix: '',
    monthlyEquivalent: '$41.6/mo billed annually',
    savingsLabel: 'Save 40%',
    tag: 'Best value',
    highlight: true,
    features: SHARED_BENEFITS,
  },
];
