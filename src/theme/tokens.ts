/**
 * Single source of truth for TDD Markets design tokens and brand metadata.
 * Restored graphite + warm amber palette.
 */

export const BRAND = {
  shortName: 'TDD',
  appName: 'TDD Markets',
  tagline: 'Analytics. Discipline. Systematic.',
  telegramUrl: 'https://t.me/TDDMarkets',
  binanceFuturesBase: 'https://www.binance.com/en/futures',
  manualTradeNote: 'Manual entry. Size and leverage are yours.',
} as const;

export const COLORS = {
  bg: '#0B0D10',
  surface: '#12151A',
  elevated: '#181C22',
  hairline: 'rgba(255, 255, 255, 0.06)',
  hairlineStrong: 'rgba(255, 255, 255, 0.12)',
  text: {
    primary: '#F2EFE9',
    secondary: '#9AA0A8',
    muted: '#5C626B',
  },
  accent: '#E8B04B',
  accentBright: '#F1C56B',
  accentDeep: '#B5832D',
  accentSoft: 'rgba(232, 176, 75, 0.12)',
  accentBorder: 'rgba(232, 176, 75, 0.30)',
  profit: '#2FD08A',
  profitSoft: 'rgba(47, 208, 138, 0.12)',
  loss: '#FF5C6C',
  lossSoft: 'rgba(255, 92, 108, 0.12)',
  neutralGauge: '#E8B04B',
} as const;

export const RADII = {
  card: 20,
  cardCompact: 16,
  sheet: 26,
  control: 12,
  pill: 9999,
} as const;

export const MOTION = {
  springSnappy: {
    type: 'spring' as const,
    stiffness: 440,
    damping: 32,
    mass: 0.78,
  },
  springTab: {
    type: 'spring' as const,
    stiffness: 500,
    damping: 34,
    mass: 0.65,
  },
  springGentle: {
    type: 'spring' as const,
    stiffness: 260,
    damping: 26,
    mass: 0.9,
  },
  springSheet: {
    type: 'spring' as const,
    stiffness: 360,
    damping: 36,
    mass: 0.9,
  },
  easeOut: [0.16, 1, 0.3, 1] as const,
} as const;

export const FRAME = {
  desktopBreakpointPx: 520,
  width: 430,
  height: 932,
} as const;

export const TOKENS = {
  brand: BRAND,
  colors: COLORS,
  radii: RADII,
  motion: MOTION,
  frame: FRAME,
} as const;
