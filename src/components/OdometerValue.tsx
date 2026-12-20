import {motion} from 'framer-motion';
import {useEffect, useRef, useState} from 'react';
import {useFx} from '@/src/theme/fx';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

function RollingDigit({digit}: {digit: number}) {
  return (
    <span className="relative inline-block h-[1.08em] w-[0.61em] overflow-hidden align-top leading-[1.08em]">
      <motion.span
        initial={false}
        animate={{y: `${-digit * 10}%`}}
        transition={{
          type: 'spring',
          stiffness: 340,
          damping: 32,
          mass: 0.72,
        }}
        className="flex flex-col"
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            className="flex h-[1.08em] items-center justify-center leading-[1.08em]"
          >
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

interface OdometerValueProps {
  /** Formatted string e.g. "+14.2%" or "-3.8%". */
  text: string;
  /** Numeric value used to determine up/down tick pulse. */
  numericValue: number;
  className?: string;
}

/**
 * Rolling-digit odometer readout for live PNL percentages.
 * Emits a soft, restrained background flash pulse (green/red) behind the number on tick changes.
 */
export function OdometerValue({
  text,
  numericValue,
  className = '',
}: OdometerValueProps) {
  const fx = useFx();
  const prevRef = useRef(numericValue);
  const [pulse, setPulse] = useState<'up' | 'down' | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = numericValue;
    if (!fx.odometerEnabled) return;
    if (Math.abs(numericValue - prev) < 0.04) return;

    setPulse(numericValue > prev ? 'up' : 'down');
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => {
      setPulse(null);
    }, 620);

    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, [numericValue, fx.odometerEnabled]);

  const pulseClass =
    pulse === 'up'
      ? 'bg-[rgba(47,208,138,0.16)]'
      : pulse === 'down'
        ? 'bg-[rgba(255,92,108,0.16)]'
        : 'bg-transparent';

  if (!fx.odometerEnabled) {
    return (
      <span className={`selectable-num tabular-nums ${className}`}>{text}</span>
    );
  }

  return (
    <span
      className={`selectable-num inline-flex items-center rounded-[8px] px-1.5 py-0.5 tabular-nums transition-colors duration-500 ease-out ${pulseClass} ${className}`}
    >
      {text.split('').map((ch, idx) => {
        const isDigit = ch >= '0' && ch <= '9';
        // Key from right so digit columns stay aligned when string length grows/shrinks
        const rightKey = `${text.length - idx}`;
        if (isDigit) {
          return <RollingDigit key={`d-${rightKey}`} digit={Number(ch)} />;
        }
        return (
          <span
            key={`s-${rightKey}-${ch}`}
            className="inline-block h-[1.08em] leading-[1.08em]"
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
}
