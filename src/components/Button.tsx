import {motion, type HTMLMotionProps} from 'framer-motion';
import {useCallback, useRef, useState, type PointerEvent, type ReactNode} from 'react';
import {triggerHaptic} from '@/src/lib/device';
import {useFx} from '@/src/theme/fx';
import {MOTION} from '@/src/theme/tokens';

type ButtonVariant = 'primary' | 'silver' | 'gold' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'tdd-btn-amber text-[#0B0D10] font-semibold',
  silver: 'tdd-btn-silver text-[#0B0D10] font-semibold',
  gold: 'tdd-btn-amber text-[#0B0D10] font-semibold',
  secondary:
    'tdd-btn-glass text-[#F2EFE9] font-medium',
  outline:
    'tdd-btn-glass bg-transparent text-[#F2EFE9] font-medium hover:bg-[rgba(255,255,255,0.06)]',
  ghost:
    'bg-transparent text-[#9AA0A8] font-medium hover:text-[#F2EFE9] active:bg-[rgba(255,255,255,0.05)]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-3.5 text-[13px] rounded-[12px] gap-1.5',
  md: 'min-h-[44px] px-4.5 text-[14px] rounded-[14px] gap-2',
  lg: 'min-h-[50px] px-5 text-[15px] rounded-[16px] gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  onClick,
  onPointerDown,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const fx = useFx();
  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const nextIdRef = useRef(0);

  const isLightRipple =
    variant === 'primary' || variant === 'gold' || variant === 'silver';

  const spawnRipple = useCallback(
    (e: PointerEvent<HTMLButtonElement>) => {
      if (!fx.motionEnabled) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const id = ++nextIdRef.current;
      const ripple: RippleItem = {
        id,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        size,
      };
      setRipples((prev) => [...prev.slice(-2), ripple]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 560);
    },
    [fx.motionEnabled],
  );

  return (
    <motion.button
      type={type}
      whileTap={{scale: 0.97}}
      transition={MOTION.springSnappy}
      onPointerDown={(e) => {
        spawnRipple(e);
        onPointerDown?.(e);
      }}
      onClick={(e) => {
        triggerHaptic(8);
        onClick?.(e);
      }}
      className={`relative inline-flex items-center justify-center overflow-hidden whitespace-nowrap shrink-0 select-none transition-[background-color,box-shadow,color] duration-150 cursor-pointer disabled:opacity-45 disabled:pointer-events-none ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {/* Tactile spreading light ripple from exact touch point */}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          style={{
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
          }}
          className={`tdd-ripple pointer-events-none absolute rounded-full ${
            isLightRipple ? 'bg-white/45' : 'bg-white/18'
          }`}
        />
      ))}
      <span className="relative z-[1] inline-flex items-center justify-center gap-[inherit]">
        {children}
      </span>
    </motion.button>
  );
}
