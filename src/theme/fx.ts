import {useReducedMotion} from 'framer-motion';
import {useMemo} from 'react';

export type FxLevel = 0 | 1 | 2;

/**
 * Single master switch for visual + motion intensity.
 * 0 = off (static solid surfaces, no motion extras)
 * 1 = light (default: performance-first glass-look surfaces, cheap idle accents, odometer)
 * 2 = reserved (kept equal to 1 in this performance pass)
 */
export const FX_LEVEL: FxLevel = 1;

export const FX_CONSTANTS = {
  blur: {
    header: 20,
    dock: 20,
    sheet: 20,
  },
  ambient: {
    opacityScale: {
      0: 0,
      1: 1,
      2: 1,
    },
    crossfadeMs: 600,
    grainOpacity: 0.022,
  },
  idle: {
    gaugeSwayDeg: {
      0: 0,
      1: 1,
      2: 1,
    },
    gaugeSwayDurationS: 5,
    liquidationShimmerDurationS: 6,
    liveDotDurationS: 3.2,
  },
  scroll: {
    dockCompressThresholdPx: 56,
    headerSolidThresholdPx: 44,
  },
  tabTransitionMs: 130,
  filterTransitionMs: 90,
} as const;

export interface FxState {
  level: FxLevel;
  motionEnabled: boolean;
  ambientScale: number;
  gaugeSwayDeg: number;
  shimmerEnabled: boolean;
  odometerEnabled: boolean;
}

export function useFx(): FxState {
  const prefersReduced = Boolean(useReducedMotion());

  return useMemo(() => {
    const motionLevel: FxLevel = prefersReduced ? 0 : FX_LEVEL;
    const motionEnabled = motionLevel > 0;

    return {
      level: motionLevel,
      motionEnabled,
      ambientScale: FX_CONSTANTS.ambient.opacityScale[prefersReduced ? 1 : FX_LEVEL],
      gaugeSwayDeg: FX_CONSTANTS.idle.gaugeSwayDeg[motionLevel],
      shimmerEnabled: motionLevel >= 1,
      odometerEnabled: motionLevel >= 1,
    };
  }, [prefersReduced]);
}
