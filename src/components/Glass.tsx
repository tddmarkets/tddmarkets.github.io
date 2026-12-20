import {forwardRef, type HTMLAttributes, type ReactNode} from 'react';
import {FX_LEVEL} from '@/src/theme/fx';

export type GlassLevel = 1 | 2 | 3;
export type GlassSurface = 'card' | 'toast' | 'header' | 'dock' | 'sheet';
export type GlassTint = 'neutral' | 'silver' | 'gold';

export interface GlassProps extends HTMLAttributes<HTMLDivElement> {
  level?: GlassLevel;
  /** Explicit surface role. Cards and toasts never use backdrop-filter. */
  surface?: GlassSurface;
  tint?: GlassTint;
  radiusClass?: string;
  borderless?: boolean;
  children: ReactNode;
}

const SURFACE_CLASS: Record<GlassSurface, string> = {
  card: 'tdd-glass-l1',
  toast: 'tdd-glass-l2-solid',
  header: 'tdd-glass-header',
  dock: 'tdd-glass-dock',
  sheet: 'tdd-glass-sheet',
};

const LEVEL_TO_SURFACE: Record<GlassLevel, GlassSurface> = {
  1: 'card',
  2: 'toast',
  3: 'sheet',
};

const TINT_CLASS: Record<GlassTint, string> = {
  neutral: '',
  silver: 'tdd-glass-silver',
  gold: 'tdd-glass-gold',
};

/**
 * Unified glass-look primitive.
 * backdrop-filter is strictly restricted to header, dock, and sheet surfaces;
 * all cards and toasts use fast solid glass-look gradients with top-lit 1px borders.
 */
export const Glass = forwardRef<HTMLDivElement, GlassProps>(function Glass(
  {
    level = 1,
    surface,
    tint = 'neutral',
    radiusClass = 'rounded-[20px]',
    borderless = false,
    className = '',
    children,
    ...rest
  },
  ref,
) {
  const solidFallback = FX_LEVEL === 0;
  const resolvedSurface = surface ?? LEVEL_TO_SURFACE[level];

  return (
    <div
      ref={ref}
      className={`tdd-glass ${
        solidFallback ? 'tdd-glass-solid' : SURFACE_CLASS[resolvedSurface]
      } ${TINT_CLASS[tint]} ${borderless ? 'tdd-glass-borderless' : ''} ${radiusClass} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
});
