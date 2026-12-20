import {AnimatePresence, motion, useReducedMotion} from 'framer-motion';
import {useEffect, useState} from 'react';
import logoUrl from '@/src/assets/logo.svg';
import {MOTION} from '@/src/theme/tokens';

/**
 * Simple, clean ~1s launch splash:
 * Graphite background, circular TDD logo scales in with a soft neutral glow behind it,
 * then fades cleanly into Home. No hairlines, no text animations.
 * Supports ?autostart=1 to skip directly into the app when needed.
 */
export function SplashGate({onFinished}: {onFinished?: () => void}) {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('autostart') !== '1';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!visible) {
      onFinished?.();
      return;
    }
    const duration = prefersReduced ? 360 : 1000;
    const timer = window.setTimeout(() => {
      setVisible(false);
      onFinished?.();
    }, duration);
    return () => window.clearTimeout(timer);
  }, [visible, prefersReduced, onFinished]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="tdd-splash"
          data-testid="splash-screen"
          initial={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: prefersReduced ? 0.14 : 0.28, ease: MOTION.easeOut}}
          className="absolute inset-0 z-[70] flex items-center justify-center bg-[#0B0D10]"
          aria-hidden="true"
        >
          <div className="relative flex items-center justify-center">
            <motion.div
              initial={prefersReduced ? {opacity: 0.4, scale: 1} : {opacity: 0, scale: 0.72}}
              animate={{opacity: 0.45, scale: 1}}
              transition={{duration: prefersReduced ? 0.15 : 0.55, ease: MOTION.easeOut}}
              className="pointer-events-none absolute h-[180px] w-[180px] rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.03) 45%, transparent 72%)',
              }}
            />

            <motion.img
              src={logoUrl}
              alt="TDD"
              initial={prefersReduced ? {opacity: 1, scale: 1} : {opacity: 0, scale: 0.84}}
              animate={{opacity: 1, scale: 1}}
              transition={{duration: prefersReduced ? 0.15 : 0.48, ease: MOTION.easeOut}}
              className="relative h-[108px] w-[108px] rounded-full"
              draggable={false}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
