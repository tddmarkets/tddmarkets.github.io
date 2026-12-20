import {BellSimple} from '@phosphor-icons/react';
import {motion} from 'framer-motion';
import {forwardRef, useEffect, useRef, useState} from 'react';
import logoUrl from '@/src/assets/logo.svg';
import {Glass} from '@/src/components/Glass';
import {useDemoState} from '@/src/context/DemoStateContext';
import {triggerHaptic} from '@/src/lib/device';
import {BRAND, MOTION} from '@/src/theme/tokens';

interface AppHeaderProps {
  unreadCount: number;
  onOpenAlerts: () => void;
}

const LONG_PRESS_MS = 1500;

/**
 * Fixed header across every tab.
 * Frosted backing ref opacity is driven directly by passive rAF scroll handler
 * in AppShell (zero React re-renders per scroll frame).
 */
export const AppHeader = forwardRef<HTMLDivElement, AppHeaderProps>(function AppHeader(
  {unreadCount, onOpenAlerts},
  glassBackingRef,
) {
  const {resetDemo} = useDemoState();
  const [holdingLogo, setHoldingLogo] = useState(false);
  const timerRef = useRef<number | null>(null);

  const clearHold = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHoldingLogo(false);
  };

  useEffect(() => clearHold, []);

  const startHold = () => {
    clearHold();
    setHoldingLogo(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setHoldingLogo(false);
      triggerHaptic(18);
      resetDemo();
    }, LONG_PRESS_MS);
  };

  return (
    <header className="relative z-30 shrink-0 pt-safe">
      {/* Scroll-driven frosted backing (opacity mutated via ref, no React state updates) */}
      <div
        ref={glassBackingRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-75"
      >
        <Glass surface="header" borderless radiusClass="rounded-none" className="h-full w-full">
          <div className="h-full w-full" />
        </Glass>
      </div>

      <div className="relative z-10 flex h-[60px] items-center justify-between gap-3 px-4">
        {/* Left: Circular TDD mark + single-line "TDD Markets" */}
        <div className="flex min-w-0 items-center gap-2.5">
          <motion.div
            onPointerDown={startHold}
            onPointerUp={clearHold}
            onPointerLeave={clearHold}
            onPointerCancel={clearHold}
            onContextMenu={(e) => e.preventDefault()}
            animate={{scale: holdingLogo ? 0.92 : 1}}
            transition={MOTION.springSnappy}
            className="relative shrink-0 cursor-pointer touch-none rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.45)]"
            aria-label="TDD Markets logo"
          >
            <img
              src={logoUrl}
              alt="TDD"
              decoding="async"
              fetchPriority="high"
              className="h-[36px] w-[36px] rounded-full"
              draggable={false}
            />
          </motion.div>

          <span className="truncate whitespace-nowrap text-[17px] font-semibold tracking-[-0.02em] text-[#F2EFE9]">
            {BRAND.appName}
          </span>
        </div>

        {/* Right: Single clean 40px BellSimple button */}
        <motion.button
          type="button"
          whileTap={{scale: 0.92}}
          transition={MOTION.springSnappy}
          onClick={() => {
            triggerHaptic(8);
            onOpenAlerts();
          }}
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.04)] text-[#F2EFE9] shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_2px_8px_rgba(0,0,0,0.28)] transition-colors hover:border-[rgba(255,255,255,0.2)] hover:bg-[rgba(255,255,255,0.08)] cursor-pointer"
        >
          <BellSimple size={19} weight="light" />
          {unreadCount > 0 && (
            <span
              data-testid="unread-dot"
              className="absolute right-[9px] top-[9px] h-[6.5px] w-[6.5px] rounded-full bg-[#E8B04B] ring-[2px] ring-[#0B0D10]"
            />
          )}
        </motion.button>
      </div>
    </header>
  );
});
