import {type MarketBias} from '@/src/data/mock';
import {useFx} from '@/src/theme/fx';

interface AmbientBackgroundProps {
  isHome: boolean;
  bias: MarketBias;
}

const NEUTRAL_GRADIENT =
  'radial-gradient(ellipse 85% 60% at 14% 6%, rgba(168, 120, 48, 0.10) 0%, transparent 62%), radial-gradient(ellipse 80% 58% at 92% 38%, rgba(54, 76, 102, 0.11) 0%, transparent 60%), radial-gradient(ellipse 90% 60% at 45% 96%, rgba(92, 88, 82, 0.08) 0%, transparent 64%)';

const BEARISH_GRADIENT =
  'radial-gradient(ellipse 85% 60% at 14% 6%, rgba(138, 56, 48, 0.12) 0%, transparent 62%), radial-gradient(ellipse 80% 58% at 92% 38%, rgba(134, 86, 42, 0.09) 0%, transparent 60%), radial-gradient(ellipse 90% 60% at 45% 96%, rgba(68, 70, 82, 0.09) 0%, transparent 64%)';

const BULLISH_GRADIENT =
  'radial-gradient(ellipse 85% 60% at 14% 6%, rgba(34, 112, 86, 0.11) 0%, transparent 62%), radial-gradient(ellipse 80% 58% at 92% 38%, rgba(44, 76, 98, 0.10) 0%, transparent 60%), radial-gradient(ellipse 90% 60% at 45% 96%, rgba(86, 86, 78, 0.08) 0%, transparent 64%)';

/**
 * Static, zero-blur, zero-animation radial gradient backdrop behind all screens.
 * Sentiment tint switches with a simple GPU opacity cross-fade between two pre-rendered layers.
 */
export function AmbientBackground({isHome, bias}: AmbientBackgroundProps) {
  const fx = useFx();
  const homeToneGradient =
    bias === 'BEARISH'
      ? BEARISH_GRADIENT
      : bias === 'BULLISH'
        ? BULLISH_GRADIENT
        : NEUTRAL_GRADIENT;

  if (fx.ambientScale <= 0) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[#0B0D10]"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#0B0D10]"
    >
      {/* Neutral palette (Signals, Proof, Feed, VIP) */}
      <div
        className="absolute inset-0 transition-opacity duration-[600ms] ease-out"
        style={{
          backgroundImage: NEUTRAL_GRADIENT,
          opacity: isHome ? 0 : fx.ambientScale,
        }}
      />

      {/* Home sentiment palette */}
      <div
        className="absolute inset-0 transition-opacity duration-[600ms] ease-out"
        style={{
          backgroundImage: homeToneGradient,
          opacity: isHome ? fx.ambientScale : 0,
        }}
      />

      {/* Tiny tiled film-grain overlay (static) */}
      <div className="tdd-grain absolute inset-0" />
    </div>
  );
}
