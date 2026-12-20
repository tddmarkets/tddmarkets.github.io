import {type Signal, type TickerItem} from '@/src/data/mock';

export interface SignalMetrics {
  currentPrice: number;
  priceMovePct: number;
  leveragedPnlPct: number;
  isPositive: boolean;
  resultLabel: string;
}

/**
 * Locked decimal precision per trading pair.
 * BTCUSDT: 0, ETHUSDT: 0, HYPEUSDT: 2, XRPUSDT: 3, NEARUSDT: 3, UNIUSDT: 3.
 * Any price >= 100 is always displayed with 0 decimals.
 */
const PAIR_DECIMALS: Record<string, number> = {
  BTCUSDT: 0,
  ETHUSDT: 0,
  HYPEUSDT: 2,
  XRPUSDT: 3,
  NEARUSDT: 3,
  UNIUSDT: 3,
  BTC: 0,
  ETH: 0,
  HYPE: 2,
  XRP: 3,
  NEAR: 3,
  UNI: 3,
};

export function getPairDecimals(pair?: string): number {
  if (!pair) return 0;
  const key = pair.toUpperCase();
  if (key in PAIR_DECIMALS) return PAIR_DECIMALS[key];
  const base = key.replace(/USDT$/i, '');
  if (base in PAIR_DECIMALS) return PAIR_DECIMALS[base];
  return 2;
}

export function formatPrice(price: number, pair?: string): string {
  const decimals = price >= 100 ? 0 : getPairDecimals(pair);
  return price.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatSignedPct(val: number, decimals = 1): string {
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toFixed(decimals)}%`;
}

export function calcPriceMovePct(
  direction: Signal['direction'],
  entry: number,
  markPrice: number,
): number {
  const raw = ((markPrice - entry) / entry) * 100;
  return direction === 'LONG' ? raw : -raw;
}

export function calcTargetDistancePct(entry: number, target: number): number {
  return Math.abs(((target - entry) / entry) * 100);
}

export function calcStopRiskPct(entry: number, stop: number): number {
  return Math.abs(((stop - entry) / entry) * 100);
}

/**
 * Deterministic TP rail fill percentage (independent of live price ticks):
 * Nodes sit at TP1 = 22%, TP2 = 50%, TP3 = 78%.
 * - Stopped / 0 targets hit => 0%
 * - TP1 hit => 22% (or 22% + partial * 28% when partialToNext is set, e.g. 0.6 => 38.8%)
 * - TP2 hit => 50%
 * - TP3 hit (closed wins only) => 78%
 */
export function getStaticTrackFillPct(signal: Signal): number {
  if (signal.status === 'CLOSED_SL' || signal.targetsHit === 0) return 0;
  if (signal.targetsHit === 1) {
    const partial = signal.partialToNext ?? 0;
    return 22 + partial * 28;
  }
  if (signal.targetsHit === 2) return 50;
  return 78;
}

export function computeSignalMetrics(
  signal: Signal,
  tickers: Record<string, TickerItem>,
): SignalMetrics {
  let markPrice = signal.entry;
  let resultLabel = 'Live';

  if (signal.status === 'ACTIVE') {
    const live = tickers[signal.base]?.price;
    if (typeof live === 'number') {
      markPrice = live;
    }
    resultLabel = signal.targetsHit > 0 ? `TP${signal.targetsHit}` : 'Live';
  } else if (signal.status === 'CLOSED_TP') {
    const idx = Math.max(0, Math.min(2, signal.targetsHit - 1));
    markPrice = signal.targets[idx];
    resultLabel = `TP${signal.targetsHit}`;
  } else {
    markPrice = signal.stop;
    resultLabel = 'Stopped';
  }

  const priceMovePct = calcPriceMovePct(signal.direction, signal.entry, markPrice);
  const leveragedPnlPct = priceMovePct * signal.leverage;

  return {
    currentPrice: markPrice,
    priceMovePct,
    leveragedPnlPct,
    isPositive: leveragedPnlPct >= 0,
    resultLabel,
  };
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  return `${weeks}w`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCompactCount(val: number): string {
  if (val >= 1000) {
    const k = val / 1000;
    return `${k >= 10 ? k.toFixed(0) : k.toFixed(1)}k`;
  }
  return String(val);
}

export function isRecentClosed(signal: Signal): boolean {
  if (signal.status === 'ACTIVE') return false;
  const closedTime = new Date(signal.closedAt ?? signal.openedAt).getTime();
  return Date.now() - closedTime <= 7 * 24 * 60 * 60 * 1000;
}

export function formatFullSignalSetup(signal: Signal): string {
  return [
    `${signal.pair} · ${signal.direction}`,
    `Entry: ${formatPrice(signal.entry, signal.pair)}`,
    `TP1: ${formatPrice(signal.targets[0], signal.pair)}`,
    `TP2: ${formatPrice(signal.targets[1], signal.pair)}`,
    `TP3: ${formatPrice(signal.targets[2], signal.pair)}`,
    `Stop Loss: ${formatPrice(signal.stop, signal.pair)}`,
    `— TDD Markets`,
  ].join('\n');
}
