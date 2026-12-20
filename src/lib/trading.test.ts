import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcPriceMovePct,
  computeSignalMetrics,
  formatPrice,
  formatSignedPct,
  getPairDecimals,
  getStaticTrackFillPct,
} from './trading';
import type {Signal, TickerItem} from '@/src/data/mock';

const tickers: Record<string, TickerItem> = {
  HYPE: {
    symbol: 'HYPE',
    pair: 'HYPEUSDT',
    name: 'Hyperliquid',
    price: 65.72,
    minPrice: 65.65,
    maxPrice: 65.79,
    open24h: 64.1,
    change24h: 2.53,
    history: [65.1, 65.72],
    decimals: 2,
    simDecimals: 2,
    volatility: 0.0005,
  },
  BTC: {
    symbol: 'BTC',
    pair: 'BTCUSDT',
    name: 'Bitcoin',
    price: 46115,
    minPrice: 46080,
    maxPrice: 46150,
    open24h: 46520,
    change24h: -0.87,
    history: [46520, 46115],
    decimals: 0,
    simDecimals: 0,
    volatility: 0.00035,
  },
  NEAR: {
    symbol: 'NEAR',
    pair: 'NEARUSDT',
    name: 'NEAR',
    price: 2.34,
    minPrice: 2.334,
    maxPrice: 2.346,
    open24h: 2.248,
    change24h: 4.09,
    history: [2.25, 2.34],
    decimals: 3,
    simDecimals: 3,
    volatility: 0.0007,
  },
};

const hypeActive: Signal = {
  id: 'sig-hype-active-1',
  pair: 'HYPEUSDT',
  base: 'HYPE',
  direction: 'LONG',
  entry: 65.1,
  targets: [65.7, 66.4, 67.5],
  stop: 64.4,
  leverage: 20,
  status: 'ACTIVE',
  targetsHit: 1,
  openedAt: '2026-12-20T00:00:00.000Z',
  vipOnly: false,
  note: 'Test HYPE',
  sample: true,
};

const btcActive: Signal = {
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
  openedAt: '2026-12-20T00:00:00.000Z',
  vipOnly: false,
  note: 'Test BTC',
  sample: true,
};

const nearActive: Signal = {
  id: 'sig-near-active-vip',
  pair: 'NEARUSDT',
  base: 'NEAR',
  direction: 'LONG',
  entry: 2.25,
  targets: [2.29, 2.33, 2.39],
  stop: 2.205,
  leverage: 20,
  status: 'ACTIVE',
  targetsHit: 2,
  openedAt: '2026-12-20T00:00:00.000Z',
  vipOnly: true,
  note: 'Test NEAR',
  sample: true,
};

test('static track fill percentages match TP rail anchors', () => {
  assert.equal(getStaticTrackFillPct(hypeActive), 22);
  assert.equal(getStaticTrackFillPct(btcActive), 38.8);
  assert.equal(getStaticTrackFillPct(nearActive), 50);
  assert.equal(
    getStaticTrackFillPct({...hypeActive, status: 'CLOSED_SL', targetsHit: 0}),
    0,
  );
  assert.equal(
    getStaticTrackFillPct({...hypeActive, status: 'CLOSED_TP', targetsHit: 3}),
    78,
  );
});

test('active signal PNL metrics match anchor prices at 20x leverage', () => {
  const hype = computeSignalMetrics(hypeActive, tickers);
  assert.ok(Math.abs(hype.leveragedPnlPct - 19.0) < 0.2, `HYPE PNL=${hype.leveragedPnlPct}`);
  assert.equal(hype.isPositive, true);
  assert.equal(hype.resultLabel, 'TP1');

  const btc = computeSignalMetrics(btcActive, tickers);
  assert.ok(Math.abs(btc.leveragedPnlPct - 17.4) < 0.2, `BTC PNL=${btc.leveragedPnlPct}`);
  assert.equal(btc.isPositive, true);
  assert.equal(btc.resultLabel, 'TP1');

  const near = computeSignalMetrics(nearActive, tickers);
  assert.ok(Math.abs(near.leveragedPnlPct - 80.0) < 0.2, `NEAR PNL=${near.leveragedPnlPct}`);
  assert.equal(near.isPositive, true);
  assert.equal(near.resultLabel, 'TP2');
});

test('pair decimal precision and formatting work for supported pairs', () => {
  assert.equal(getPairDecimals('HYPEUSDT'), 2);
  assert.equal(getPairDecimals('BTCUSDT'), 0);
  assert.equal(getPairDecimals('NEARUSDT'), 3);
  assert.equal(formatPrice(65.1, 'HYPEUSDT'), '65.10');
  assert.equal(formatPrice(46520, 'BTCUSDT'), '46,520');
  assert.equal(formatPrice(2.25, 'NEARUSDT'), '2.250');
  assert.equal(formatSignedPct(19.04), '+19.0%');
  assert.equal(formatSignedPct(-10.2), '-10.2%');
  assert.ok(calcPriceMovePct('SHORT', 100, 99) > 0);
});
