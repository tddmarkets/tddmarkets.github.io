import {ArrowRight} from '@phosphor-icons/react';
import {memo, useEffect, useRef} from 'react';
import {useAppShell} from '@/src/components/AppShell';
import {Button} from '@/src/components/Button';
import {CountUp} from '@/src/components/CountUp';
import {Glass} from '@/src/components/Glass';
import {PROOF_SUMMARY} from '@/src/data/mock';
import {triggerHaptic} from '@/src/lib/device';

/**
 * Proof screen — bold Inter 71% hero with light gradient fill,
 * solid glass-look 3-column summary panel with plain colored top accents (green/red),
 * and neutral tactile outline CTA to Closed trades.
 */
export const ProofScreen = memo(function ProofScreen({active}: {active: boolean}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const {openSignalsWithFilter, reportScroll} = useAppShell();

  useEffect(() => {
    if (active && scrollRef.current) {
      reportScroll('/proof', scrollRef.current.scrollTop);
    }
  }, [active, reportScroll]);

  return (
    <div className="flex h-full flex-col">
      <div
        ref={scrollRef}
        onScroll={(e) => {
          if (active) reportScroll('/proof', e.currentTarget.scrollTop);
        }}
        className="no-scrollbar flex-1 overflow-y-auto overscroll-contain px-4 pt-10 pb-[calc(env(safe-area-inset-bottom,0px)+132px)] min-[390px]:pt-14"
      >
        <div>
          {/* Hero: bold Inter 71% with light gradient fill */}
          <section className="flex flex-col items-center justify-center pb-11 pt-2 text-center min-[390px]:pb-12">
            <div className="selectable-num inline-block overflow-visible bg-gradient-to-b from-[#FFFFFF] via-[#F2EFE9] to-[#9AA0A8] bg-clip-text px-5 py-1 text-[92px] font-bold leading-[1.02] tracking-[-0.04em] text-transparent tabular-nums min-[390px]:text-[102px]">
              <CountUp value={PROOF_SUMMARY.winRate} decimals={0} suffix="%" />
            </div>

            <p className="mt-2.5 text-[36px] font-medium leading-[1.1] tracking-[-0.025em] text-[rgba(242,239,233,0.75)] min-[390px]:text-[40px]">
              Win rate
            </p>
          </section>

          {/* Joined 3-column solid glass-look panel with plain solid top accents */}
          <Glass surface="card" radiusClass="rounded-[20px]" className="overflow-hidden">
            <section className="grid grid-cols-3 divide-x divide-[rgba(255,255,255,0.06)]">
              <div className="flex flex-col items-center border-t-2 border-t-[rgba(255,255,255,0.14)] px-2.5 py-5 text-center">
                <span className="selectable-num font-mono text-[24px] font-semibold leading-none tracking-[-0.02em] text-[#F2EFE9] tabular-nums">
                  <CountUp value={PROOF_SUMMARY.totalTrades} decimals={0} />
                </span>
                <span className="mt-2 text-[12px] font-medium text-[#9AA0A8]">
                  Total trades
                </span>
              </div>

              <div className="flex flex-col items-center border-t-2 border-t-[#2FD08A] px-2.5 py-5 text-center">
                <span className="selectable-num font-mono text-[24px] font-semibold leading-none tracking-[-0.02em] text-[#2FD08A] tabular-nums">
                  <CountUp value={PROOF_SUMMARY.wins} decimals={0} />
                </span>
                <span className="mt-2 text-[12px] font-medium text-[#9AA0A8]">
                  Wins
                </span>
              </div>

              <div className="flex flex-col items-center border-t-2 border-t-[#FF5C6C] px-2.5 py-5 text-center">
                <span className="selectable-num font-mono text-[24px] font-semibold leading-none tracking-[-0.02em] text-[#FF5C6C] tabular-nums">
                  <CountUp value={PROOF_SUMMARY.losses} decimals={0} />
                </span>
                <span className="mt-2 text-[12px] font-medium text-[#9AA0A8]">
                  Losses
                </span>
              </div>
            </section>
          </Glass>

          {/* Neutral tactile outline CTA -> Closed Signals */}
          <div className="mt-4">
            <Button
              variant="outline"
              size="lg"
              fullWidth
              onClick={() => {
                triggerHaptic(8);
                openSignalsWithFilter('CLOSED');
              }}
            >
              <span>View closed trades</span>
              <ArrowRight size={15} weight="bold" className="text-[#9AA0A8]" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
});
