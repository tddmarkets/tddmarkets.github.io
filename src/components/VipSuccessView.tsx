import {Check} from '@phosphor-icons/react';
import {motion, useReducedMotion} from 'framer-motion';
import {useEffect, useRef, useState} from 'react';
import {Button} from '@/src/components/Button';
import {type Plan, type PlanTier} from '@/src/data/mock';
import {triggerHaptic} from '@/src/lib/device';
import {MOTION} from '@/src/theme/tokens';

const PERKS = [
  'VIP signals unlocked',
  'Private members desk',
  'Real-time trade alerts',
] as const;

interface TierPalette {
  stroke: string;
  checkBg: string;
  pulseBorder: string;
  particles: readonly string[];
  ctaVariant: 'outline' | 'silver' | 'gold';
}

function getTierPalette(tier: PlanTier): TierPalette {
  if (tier === 'gold') {
    return {
      stroke: '#E8B04B',
      checkBg: 'rgba(232, 176, 75, 0.12)',
      pulseBorder: 'rgba(232, 176, 75, 0.55)',
      particles: ['#E8B04B', '#F1C56B', '#FFFFFF'],
      ctaVariant: 'gold',
    };
  }
  if (tier === 'silver') {
    return {
      stroke: '#DCE1E9',
      checkBg: 'rgba(220, 225, 233, 0.12)',
      pulseBorder: 'rgba(220, 225, 233, 0.55)',
      particles: ['#DCE1E9', '#B9BEC6', '#FFFFFF'],
      ctaVariant: 'silver',
    };
  }
  return {
    stroke: '#D8DCE3',
    checkBg: 'rgba(216, 220, 227, 0.10)',
    pulseBorder: 'rgba(216, 220, 227, 0.48)',
    particles: ['#E4E6EB', '#C6CBD3', '#FFFFFF'],
    ctaVariant: 'outline',
  };
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

const CANVAS_SIZE = 280;
const PARTICLE_COUNT = 42;
const CANVAS_UNMOUNT_MS = 2500;
const BURST_DELAY_MS = 400;

/**
 * Single lightweight canvas for ~42 fine round dust particles.
 * Runs via requestAnimationFrame, stops cleanly, and unmounts after 2.5s.
 */
function DustParticleCanvas({colors}: {colors: readonly string[]}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [alive, setAlive] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_SIZE * dpr;
    canvas.height = CANVAS_SIZE * dpr;
    ctx.scale(dpr, dpr);

    const cx = CANVAS_SIZE / 2;
    const cy = CANVAS_SIZE / 2;
    let rafId = 0;
    let particles: DustParticle[] = [];
    let burstStart = 0;
    let lastFrame = 0;
    let stopped = false;

    const spawn = () => {
      particles = Array.from({length: PARTICLE_COUNT}, (_, i) => {
        const angle = (Math.PI * 2 * i) / PARTICLE_COUNT + (Math.random() - 0.5) * 0.24;
        const speed = 52 + Math.random() * 96;
        const r = 18 + Math.random() * 14;
        return {
          x: cx + Math.cos(angle) * r,
          y: cy + Math.sin(angle) * r,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          size: 2 + Math.random() * 2, // 2–4px fine round dust
          color: colors[i % colors.length],
          alpha: 0.72 + Math.random() * 0.28,
          life: 0,
          maxLife: 1.55 + Math.random() * 0.45, // fade out over ~1.8s
        };
      });
    };

    const tick = (now: number) => {
      if (stopped) return;
      if (!burstStart) {
        burstStart = now;
        lastFrame = now;
      }
      const dt = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;

      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      let anyVisible = false;
      for (const p of particles) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        anyVisible = true;

        // Gentle drag + slow gravity
        const drag = Math.pow(0.26, dt);
        p.vx *= drag;
        p.vy = p.vy * drag + 42 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const progress = p.life / p.maxLife;
        const fade = Math.pow(1 - progress, 1.45);
        ctx.globalAlpha = Math.max(0, p.alpha * fade);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (anyVisible && now - burstStart < 2050) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      }
    };

    const startTimer = window.setTimeout(() => {
      if (stopped) return;
      spawn();
      rafId = window.requestAnimationFrame(tick);
    }, BURST_DELAY_MS);

    const unmountTimer = window.setTimeout(() => {
      stopped = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      setAlive(false);
    }, CANVAS_UNMOUNT_MS);

    return () => {
      stopped = true;
      window.clearTimeout(startTimer);
      window.clearTimeout(unmountTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [colors]);

  if (!alive) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      width={CANVAS_SIZE}
      height={CANVAS_SIZE}
      style={{width: CANVAS_SIZE, height: CANVAS_SIZE}}
      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
    />
  );
}

interface VipSuccessViewProps {
  plan: Plan;
  onEnterDesk: () => void;
}

export function VipSuccessView({plan, onEnterDesk}: VipSuccessViewProps) {
  const prefersReduced = useReducedMotion();
  const palette = getTierPalette(plan.tier);

  const fadeUp = (delay: number) =>
    prefersReduced
      ? {
          initial: {opacity: 0},
          animate: {opacity: 1},
          transition: {duration: 0.2, delay: delay * 0.25, ease: MOTION.easeOut},
        }
      : {
          initial: {opacity: 0, y: 10},
          animate: {opacity: 1, y: 0},
          transition: {duration: 0.36, delay, ease: MOTION.easeOut},
        };

  return (
    <motion.div
      key="success"
      initial={{opacity: 0}}
      animate={{opacity: 1}}
      exit={{opacity: 0}}
      transition={{duration: 0.12, ease: 'easeOut'}}
      className="flex h-full min-h-[460px] flex-col justify-between pt-4"
    >
      {/* Centered hero moment */}
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        {/* Ring + Checkmark + single pulse + dust particle canvas */}
        <div className="relative mb-6 flex h-[112px] w-[112px] items-center justify-center">
          {!prefersReduced && <DustParticleCanvas colors={palette.particles} />}

          {/* Single soft expanding light pulse (transform + opacity only) */}
          {!prefersReduced && (
            <motion.span
              aria-hidden="true"
              initial={{opacity: 0, scale: 0.88}}
              animate={{opacity: [0, 0.44, 0], scale: [0.88, 1.18, 1.65]}}
              transition={{duration: 0.78, delay: 0.46, ease: MOTION.easeOut}}
              style={{borderColor: palette.pulseBorder}}
              className="pointer-events-none absolute h-[84px] w-[84px] rounded-full border-[1.5px]"
            />
          )}

          {/* SVG thin ring + checkmark stroke animation */}
          <svg
            width="88"
            height="88"
            viewBox="0 0 88 88"
            fill="none"
            className="relative z-10"
            aria-hidden="true"
          >
            <circle
              cx="44"
              cy="44"
              r="38"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="2"
            />
            <motion.circle
              cx="44"
              cy="44"
              r="38"
              stroke={palette.stroke}
              strokeWidth="2"
              strokeLinecap="round"
              transform="rotate(-90 44 44)"
              initial={{pathLength: prefersReduced ? 1 : 0}}
              animate={{pathLength: 1}}
              transition={{duration: prefersReduced ? 0 : 0.5, ease: MOTION.easeOut}}
            />
            <motion.path
              d="M31 45.2L39.8 54L57.5 35.5"
              stroke={palette.stroke}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{pathLength: prefersReduced ? 1 : 0}}
              animate={{pathLength: 1}}
              transition={{
                duration: prefersReduced ? 0 : 0.35,
                delay: prefersReduced ? 0 : 0.42,
                ease: MOTION.easeOut,
              }}
            />
          </svg>
        </div>

        {/* Staggered headline + subline */}
        <motion.h2
          {...fadeUp(0.56)}
          className="text-[28px] font-bold leading-[1.12] tracking-[-0.025em] text-[#F2EFE9]"
        >
          Welcome to the desk.
        </motion.h2>

        <motion.p
          {...fadeUp(0.64)}
          className="mt-2.5 text-[14.5px] leading-[1.45] text-[#9AA0A8]"
        >
          Your {plan.name} membership is now active.
        </motion.p>

        {/* Three staggered perk rows */}
        <ul className="mt-8 w-full max-w-[260px] space-y-3 text-left">
          {PERKS.map((perk, idx) => (
            <motion.li
              key={perk}
              {...fadeUp(0.72 + idx * 0.08)}
              className="flex items-center gap-3 text-[14px] font-medium text-[#E5E8EC]"
            >
              <span
                style={{backgroundColor: palette.checkBg, color: palette.stroke}}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
              >
                <Check size={13} weight="bold" />
              </span>
              <span>{perk}</span>
            </motion.li>
          ))}
        </ul>
      </div>

      {/* Primary tier-styled CTA anchored at bottom */}
      <motion.div {...fadeUp(0.98)} className="mt-8 w-full shrink-0 pt-2">
        <Button
          variant={palette.ctaVariant}
          size="lg"
          fullWidth
          onClick={() => {
            triggerHaptic(10);
            onEnterDesk();
          }}
        >
          Enter the desk
        </Button>
      </motion.div>
    </motion.div>
  );
}
