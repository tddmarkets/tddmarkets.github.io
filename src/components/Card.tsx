import {motion, type HTMLMotionProps} from 'framer-motion';
import {type ReactNode} from 'react';
import {Glass, type GlassLevel, type GlassTint} from '@/src/components/Glass';
import {triggerHaptic} from '@/src/lib/device';
import {MOTION} from '@/src/theme/tokens';

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  elevated?: boolean;
  level?: GlassLevel;
  tint?: GlassTint;
  interactive?: boolean;
  padded?: boolean;
  children: ReactNode;
}

export function Card({
  elevated = false,
  level,
  tint = 'neutral',
  interactive = false,
  padded = true,
  className = '',
  onClick,
  children,
  ...rest
}: CardProps) {
  const resolvedLevel: GlassLevel = level ?? (elevated ? 2 : 1);

  return (
    <motion.div
      whileTap={interactive ? {scale: 0.98} : undefined}
      transition={MOTION.springSnappy}
      onClick={
        interactive || onClick
          ? (e) => {
              if (interactive) triggerHaptic(8);
              onClick?.(e);
            }
          : undefined
      }
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={
        interactive && onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerHaptic(8);
                onClick(e as unknown as React.MouseEvent<HTMLDivElement>);
              }
            }
          : undefined
      }
      className={`${interactive ? 'cursor-pointer' : ''} ${className}`}
      {...rest}
    >
      <Glass
        level={resolvedLevel}
        tint={tint}
        radiusClass="rounded-[22px]"
        className={padded ? 'p-4' : ''}
      >
        {children}
      </Glass>
    </motion.div>
  );
}
