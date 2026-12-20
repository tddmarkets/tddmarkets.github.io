import {motion, useMotionValueEvent, useReducedMotion, useSpring} from 'framer-motion';
import {memo, useEffect, useState} from 'react';
import {CountUp} from '@/src/components/CountUp';
import {Glass} from '@/src/components/Glass';
import {type MarketPulse} from '@/src/data/mock';
import {useFx} from '@/src/theme/fx';
import {MOTION} from '@/src/theme/tokens';

function getZoneMeta(score: number) {
  if (score < 40) return {color: '#FF5C6C', label: 'BEARISH'};
  if (score <= 60) return {color: '#E8B04B', label: 'NEUTRAL'};
  return {color: '#2FD08A', label: 'BULLISH'};
}

/**
 * Half-circle sentiment gauge:
 * Red -> amber -> green gradient arc, slim white tick marker with gentle
 * ±1° idle sway over 5s, bold Inter 0–100 count-up (runs once at launch) and label.
 */
function MinimalSentimentGauge({score}: {score: number}) {
  const prefersReduced = useReducedMotion();
  const fx = useFx();
  const clamped = Math.max(0, Math.min(100, score));
  const zone = getZoneMeta(clamped);

  const springScore = useSpring(prefersReduced ? clamped : 0, {
    stiffness: 140,
    damping: 18,
    mass: 0.9,
  });
  const [displayScore, setDisplayScore] = useState(prefersReduced ? clamped : 0);

  useEffect(() => {
    if (prefersReduced) {
      springScore.jump(clamped);
      setDisplayScore(clamped);
      return;
    }
    springScore.set(clamped);
  }, [clamped, prefersReduced, springScore]);

  useMotionValueEvent(springScore, 'change', (latest) => {
    setDisplayScore(latest);
  });

  // Semicircle geometry inside viewBox 0 0 140 84
  const cx = 70;
  const cy = 72;
  const r = 56;
  const angleRad = Math.PI - (displayScore / 100) * Math.PI;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);

  const rInner = r - 5.5;
  const rOuter = r + 5.5;
  const x1 = cx + rInner * cos;
  const y1 = cy - rInner * sin;
  const x2 = cx + rOuter * cos;
  const y2 = cy - rOuter * sin;

  return (
    <div className="relative flex h-full flex-col items-center justify-center">
      <svg
        viewBox="0 0 140 84"
        className="w-full max-w-[144px] overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="tdd-sentiment-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF5C6C" />
            <stop offset="50%" stopColor="#E8B04B" />
            <stop offset="100%" stopColor="#2FD08A" />
          </linearGradient>
        </defs>

        {/* Subtle recessed track */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Thin red -> amber -> green gradient arc */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="url(#tdd-sentiment-grad)"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Slim radial tick marker with gentle ±1° idle sway */}
        <g className={fx.gaugeSwayDeg > 0 ? 'tdd-gauge-sway' : ''}>
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#F2EFE9"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {/* Bold Inter hero number + zone label */}
      <div className="-mt-[46px] flex flex-col items-center leading-none">
        <span className="text-[36px] font-bold tracking-[-0.03em] text-[#F2EFE9] tabular-nums">
          <CountUp value={clamped} decimals={0} />
        </span>
        <span
          className="mt-1.5 text-[10px] font-semibold tracking-[0.06em]"
          style={{color: zone.color}}
        >
          {zone.label}
        </span>
      </div>
    </div>
  );
}

/**
 * Two equal-width solid glass-look cards side by side (zero backdrop-filter, zero tilt):
 * LEFT: 24h Liquidations (Longs / Shorts + proportional bar with slow 6s shimmer sweep)
 * RIGHT: Sentiment gauge (0–100 + BEARISH/NEUTRAL/BULLISH with ±1° tick sway)
 */
export const HomePulseRow = memo(function HomePulseRow({pulse}: {pulse: MarketPulse}) {
  const fx = useFx();
  const total = Math.max(1, pulse.longsLiquidatedM + pulse.shortsLiquidatedM);
  const longsPct = (pulse.longsLiquidatedM / total) * 100;
  const shortsPct = 100 - longsPct;

  return (
    <section className="grid grid-cols-2 items-stretch gap-2.5">
      {/* LEFT BOX: 24h Liquidations */}
      <Glass
        surface="card"
        radiusClass="rounded-[20px]"
        className="flex min-h-[148px] flex-col justify-between p-3.5"
      >
        <span className="text-[12px] font-medium text-[#9AA0A8]">
          24h Liquidations
        </span>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[12px] text-[#9AA0A8]">Longs</span>
            <span className="selectable-num font-mono text-[17px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-[#FF5C6C]">
              <CountUp value={pulse.longsLiquidatedM} decimals={0} prefix="$" suffix="M" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[12px] text-[#9AA0A8]">Shorts</span>
            <span className="selectable-num font-mono text-[17px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-[#2FD08A]">
              <CountUp value={pulse.shortsLiquidatedM} decimals={0} prefix="$" suffix="M" />
            </span>
          </div>
        </div>

        {/* Thin proportional two-color bar with slow soft shimmer sweep every ~6s */}
        <div className="relative flex h-[3px] w-full gap-[2px] overflow-hidden rounded-full bg-[rgba(255,255,255,0.06)]">
          <motion.div
            initial={{scaleX: 0}}
            animate={{scaleX: 1}}
            transition={{duration: 0.55, ease: MOTION.easeOut}}
            style={{width: `${longsPct}%`, transformOrigin: '0% 50%'}}
            className="h-full rounded-full bg-[#FF5C6C]"
          />
          <motion.div
            initial={{scaleX: 0}}
            animate={{scaleX: 1}}
            transition={{duration: 0.55, delay: 0.06, ease: MOTION.easeOut}}
            style={{width: `${shortsPct}%`, transformOrigin: '0% 50%'}}
            className="h-full rounded-full bg-[#2FD08A]"
          />
          {fx.shimmerEnabled && (
            <span
              aria-hidden="true"
              className="tdd-bar-shimmer pointer-events-none absolute inset-y-0 left-0 w-[42%]"
            />
          )}
        </div>
      </Glass>

      {/* RIGHT BOX: Sentiment Gauge */}
      <Glass
        surface="card"
        radiusClass="rounded-[20px]"
        className="flex min-h-[148px] flex-col items-center justify-center px-3 py-3"
      >
        <MinimalSentimentGauge score={pulse.sentimentScore} />
      </Glass>
    </section>
  );
});
