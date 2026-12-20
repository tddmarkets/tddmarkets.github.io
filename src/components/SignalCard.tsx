import {Check, LockKey} from '@phosphor-icons/react';
import {motion, useReducedMotion} from 'framer-motion';
import {memo, useCallback} from 'react';
import {Badge} from '@/src/components/Badge';
import {Button} from '@/src/components/Button';
import {CoinGlyph} from '@/src/components/CoinGlyph';
import {Glass} from '@/src/components/Glass';
import {OdometerValue} from '@/src/components/OdometerValue';
import {useToast} from '@/src/components/Toast';
import {type Signal} from '@/src/data/mock';
import {useTickerPrice} from '@/src/hooks/useTicker';
import {triggerHaptic} from '@/src/lib/device';
import {
  computeSignalMetrics,
  formatPrice,
  formatRelativeTime,
  formatSignedPct,
  getStaticTrackFillPct,
} from '@/src/lib/trading';
import {useFx} from '@/src/theme/fx';
import {BRAND} from '@/src/theme/tokens';

interface SignalCardProps {
  signal: Signal;
  isVip?: boolean;
  justUnlocked?: boolean;
  onSelect: (signal: Signal) => void;
  onUnlockVip: () => void;
}

const NODE_POSITIONS = [22, 50, 78] as const;

/**
 * Isolated live PNL readout.
 * ONLY active, unlocked signal cards subscribe to the ticker store for their own symbol;
 * Closed and Recent signals never subscribe and never re-render on price ticks.
 */
const LiveSignalPnl = memo(function LiveSignalPnl({signal}: {signal: Signal}) {
  const isActive = signal.status === 'ACTIVE';
  const livePrice = useTickerPrice(signal.base, isActive);
  const tickerOverride = isActive && livePrice > 0
    ? {
        [signal.base]: {
          symbol: signal.base,
          pair: signal.pair,
          name: signal.base,
          price: livePrice,
          minPrice: livePrice,
          maxPrice: livePrice,
          open24h: livePrice,
          change24h: 0,
          history: [],
          decimals: 2,
          simDecimals: 2,
          volatility: 0,
        },
      }
    : {};

  const metrics = computeSignalMetrics(signal, tickerOverride);
  const pnlText = formatSignedPct(metrics.leveragedPnlPct, 1);

  return (
    <div className="shrink-0 pt-0.5">
      <OdometerValue
        text={pnlText}
        numericValue={metrics.leveragedPnlPct}
        className={`font-mono text-[20px] font-semibold leading-none tracking-[-0.025em] ${
          metrics.isPositive ? 'text-[#2FD08A]' : 'text-[#FF5C6C]'
        }`}
      />
    </div>
  );
});

export const SignalCard = memo(function SignalCard({
  signal,
  isVip = false,
  justUnlocked = false,
  onSelect,
  onUnlockVip,
}: SignalCardProps) {
  const {showToast} = useToast();
  const fx = useFx();
  const prefersReduced = useReducedMotion();
  const isActive = signal.status === 'ACTIVE';
  const isLong = signal.direction === 'LONG';
  const isLocked = signal.vipOnly && !isVip;
  const showUnlockReveal = justUnlocked && !isLocked && !prefersReduced;

  // Deterministic static result label for closed signals (no ticker subscription!)
  const staticMetrics = !isActive ? computeSignalMetrics(signal, {}) : null;

  const handleMimic = useCallback(() => {
    triggerHaptic(8);
    showToast('Opening Binance Futures', 'info');
    window.open(
      `${BRAND.binanceFuturesBase}/${signal.pair}`,
      '_blank',
      'noopener,noreferrer',
    );
  }, [showToast, signal.pair]);

  const handleDetails = useCallback(() => {
    triggerHaptic(8);
    onSelect(signal);
  }, [onSelect, signal]);

  /* VIP-LOCKED CARD */
  if (isLocked) {
    return (
      <Glass
        surface="card"
        radiusClass="rounded-[20px]"
        className="overflow-hidden p-4"
      >
        <div className="flex items-center gap-2.5 min-[380px]:gap-3">
          <CoinGlyph symbol={signal.base} size="md" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate font-mono text-[14.5px] font-semibold tracking-[-0.01em] text-[#F2EFE9] min-[380px]:text-[15px]">
                {signal.pair}
              </span>
              <Badge tone="accent" className="gap-1">
                <LockKey size={11} weight="fill" />
                <span>VIP</span>
              </Badge>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-[#2FD08A]">
              <span
                className={`h-1.5 w-1.5 rounded-full bg-[#2FD08A] ${
                  fx.motionEnabled ? 'tdd-live-dot' : ''
                }`}
              />
              <span>Live</span>
            </div>
          </div>
        </div>

        <div className="relative mt-3.5 border-t border-[rgba(255,255,255,0.06)] pt-3.5">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none space-y-3 py-1.5 blur-[6px] opacity-35"
          >
            <div className="flex items-baseline justify-between">
              <div className="text-[12px] text-[#9AA0A8]">Entry 000</div>
              <div className="text-[12px] text-[#FF5C6C]">Stop Loss 000</div>
            </div>
            <div className="h-[3px] w-full rounded-full bg-[rgba(255,255,255,0.14)]" />
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="text-[12px] text-[#F2EFE9]">TP1 · 000</div>
              <div className="text-[12px] text-[#F2EFE9]">TP2 · 000</div>
              <div className="text-[12px] text-[#F2EFE9]">TP3 · 000</div>
            </div>
          </div>

          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pt-2">
            <span className="text-[14px] font-semibold text-[#F2EFE9]">
              Members only
            </span>
            <Button
              size="md"
              className="min-h-[44px] px-5 text-[14px]"
              onClick={() => {
                triggerHaptic(8);
                onUnlockVip();
              }}
            >
              Unlock VIP
            </Button>
          </div>
        </div>
      </Glass>
    );
  }

  /* Deterministic TP track fill (0, 22, 38.8, 50, or 78). Never drifts or waits on IntersectionObserver. */
  const fillWidthPct = getStaticTrackFillPct(signal);

  return (
    <Glass
      surface="card"
      radiusClass="rounded-[20px]"
      className="relative overflow-hidden p-4"
    >
      {/* One-shot 400ms compositor-opacity cross-fade from blurred to clear on VIP unlock */}
      {showUnlockReveal && (
        <motion.div
          aria-hidden="true"
          initial={{opacity: 0.92}}
          animate={{opacity: 0}}
          transition={{duration: 0.4, ease: [0.16, 1, 0.3, 1]}}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between bg-[#13161C]/92 p-4"
        >
          <div className="flex items-center gap-3 blur-[6px] opacity-40">
            <div className="h-10 w-10 rounded-full bg-[rgba(255,255,255,0.14)]" />
            <div className="space-y-1.5">
              <div className="h-3.5 w-24 rounded bg-[rgba(255,255,255,0.2)]" />
              <div className="h-2.5 w-16 rounded bg-[rgba(255,255,255,0.14)]" />
            </div>
          </div>
          <div className="space-y-3 border-t border-[rgba(255,255,255,0.06)] pt-3.5 blur-[6px] opacity-35">
            <div className="flex justify-between">
              <div className="h-3 w-16 rounded bg-[rgba(255,255,255,0.18)]" />
              <div className="h-3 w-20 rounded bg-[rgba(255,92,108,0.3)]" />
            </div>
            <div className="h-[3px] w-full rounded-full bg-[rgba(255,255,255,0.16)]" />
            <div className="grid grid-cols-3 gap-2">
              <div className="h-3 rounded bg-[rgba(255,255,255,0.14)]" />
              <div className="h-3 rounded bg-[rgba(255,255,255,0.14)]" />
              <div className="h-3 rounded bg-[rgba(255,255,255,0.14)]" />
            </div>
          </div>
        </motion.div>
      )}

      {/* Header Row */}
      <div className="flex items-start justify-between gap-2 min-[380px]:gap-3">
        <div className="flex min-w-0 items-center gap-2.5 min-[380px]:gap-3">
          <CoinGlyph symbol={signal.base} size="md" />

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-mono text-[14.5px] font-semibold tracking-[-0.01em] text-[#F2EFE9] min-[380px]:text-[15px]">
                {signal.pair}
              </span>
              <Badge
                tone={isLong ? 'profit' : 'loss'}
                className="px-1.5 text-[10px] min-[380px]:px-2 min-[380px]:text-[11px]"
              >
                {signal.direction}
              </Badge>
              {signal.vipOnly && isVip && (
                <Badge
                  tone="accent"
                  className="px-1.5 text-[10px] min-[380px]:px-2 min-[380px]:text-[11px]"
                >
                  VIP
                </Badge>
              )}
            </div>
            <div className="mt-1 flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[#9AA0A8]">
              {isActive ? (
                <span className="inline-flex items-center gap-1.5 text-[#2FD08A]">
                  <span
                    className={`h-1.5 w-1.5 rounded-full bg-[#2FD08A] ${
                      fx.motionEnabled ? 'tdd-live-dot' : ''
                    }`}
                  />
                  <span>Live</span>
                </span>
              ) : (
                <span
                  className={
                    signal.status === 'CLOSED_TP' ? 'text-[#2FD08A]' : 'text-[#FF5C6C]'
                  }
                >
                  {staticMetrics?.resultLabel}
                </span>
              )}
              <span className="text-[#454B54]">·</span>
              <span>{signal.leverage}x</span>
              <span className="text-[#454B54]">·</span>
              <span>{formatRelativeTime(signal.closedAt ?? signal.openedAt)}</span>
            </div>
          </div>
        </div>

        {/* Right: Isolated Odometer PNL % for ACTIVE signals only; static span for closed */}
        {isActive ? (
          <LiveSignalPnl signal={signal} />
        ) : (
          <div className="shrink-0 pt-0.5">
            <span
              className={`selectable-num font-mono text-[20px] font-semibold leading-none tracking-[-0.025em] tabular-nums ${
                staticMetrics?.isPositive ? 'text-[#2FD08A]' : 'text-[#FF5C6C]'
              }`}
            >
              {formatSignedPct(staticMetrics?.leveragedPnlPct ?? 0, 1)}
            </span>
          </div>
        )}
      </div>

      {/* Entry / Stop Loss row + Full-Width Deterministic Target Track (22% / 50% / 78%) */}
      <div className="mt-3.5 border-t border-[rgba(255,255,255,0.06)] pt-3">
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[11px] font-medium text-[#9AA0A8]">Entry</span>
            <span className="selectable-num font-mono text-[13.5px] font-semibold tabular-nums text-[#F2EFE9]">
              {formatPrice(signal.entry, signal.pair)}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 text-right">
            <span className="text-[11px] font-medium text-[#9AA0A8]">Stop Loss</span>
            <span className="selectable-num font-mono text-[13.5px] font-semibold tabular-nums text-[#FF5C6C]">
              {formatPrice(signal.stop, signal.pair)}
            </span>
          </div>
        </div>

        <div className="mt-3.5">
          {/* TP labels ABOVE each node */}
          <div className="relative h-[13px] w-full">
            {signal.targets.map((_, idx) => {
              const hit = signal.targetsHit >= idx + 1;
              const isNext = isActive && signal.targetsHit === idx;
              return (
                <span
                  key={idx}
                  style={{left: `${NODE_POSITIONS[idx]}%`}}
                  className={`absolute top-0 -translate-x-1/2 whitespace-nowrap text-[10.5px] font-medium leading-none ${
                    hit
                      ? 'text-[#2FD08A]'
                      : isNext
                        ? 'text-[#F2EFE9]'
                        : 'text-[#5C626B]'
                  }`}
                >
                  TP{idx + 1}
                </span>
              );
            })}
          </div>

          {/* Full-width rail + solid green fill rendered immediately (no viewport gate) */}
          <div className="relative mt-1.5 h-[18px] w-full">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 top-[7.5px] h-[3px] overflow-hidden rounded-full bg-[rgba(255,255,255,0.08)]"
            >
              {fillWidthPct > 0 && (
                <div
                  style={{width: `${fillWidthPct}%`}}
                  className="h-full rounded-full bg-[#2FD08A]"
                />
              )}
            </div>

            {signal.targets.map((_, idx) => {
              const hit = signal.targetsHit >= idx + 1;
              const isNext = isActive && signal.targetsHit === idx;

              return (
                <div
                  key={idx}
                  style={{left: `${NODE_POSITIONS[idx]}%`}}
                  className="absolute top-0 z-10 flex h-[18px] w-[18px] -translate-x-1/2 items-center justify-center"
                >
                  {isNext && (
                    <span
                      aria-hidden="true"
                      className={`absolute inset-0 rounded-full border border-[#2FD08A] ${
                        fx.motionEnabled ? 'tdd-ring-pulse' : 'opacity-40'
                      }`}
                    />
                  )}

                  {hit ? (
                    <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#2FD08A] text-[#0B0D10] shadow-[0_1px_4px_rgba(0,0,0,0.4)]">
                      <Check size={10} weight="bold" />
                    </span>
                  ) : isNext ? (
                    <span className="flex h-[14px] w-[14px] items-center justify-center rounded-full border-[1.5px] border-[#2FD08A] bg-[#12151A]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#2FD08A]" />
                    </span>
                  ) : (
                    <span className="h-[10px] w-[10px] rounded-full border border-[rgba(255,255,255,0.18)] bg-[#181C22]" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Target prices BELOW each node */}
          <div className="relative mt-1.5 h-[14px] w-full">
            {signal.targets.map((tp, idx) => {
              const hit = signal.targetsHit >= idx + 1;
              return (
                <span
                  key={idx}
                  style={{left: `${NODE_POSITIONS[idx]}%`}}
                  className={`selectable-num absolute top-0 -translate-x-1/2 whitespace-nowrap font-mono text-[12px] font-semibold leading-none tabular-nums ${
                    hit ? 'text-[#E6FBF1]' : 'text-[#C8CDD3]'
                  }`}
                >
                  {formatPrice(tp, signal.pair)}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom: Two equal-width buttons */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Button variant="outline" size="md" fullWidth onClick={handleDetails}>
          Details
        </Button>
        <Button variant="primary" size="md" fullWidth onClick={handleMimic}>
          Mimic
        </Button>
      </div>
    </Glass>
  );
});
