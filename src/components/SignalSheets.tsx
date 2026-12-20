import {ArrowSquareOut, Check, Copy} from '@phosphor-icons/react';
import {useEffect, useState} from 'react';
import {Badge} from '@/src/components/Badge';
import {Button} from '@/src/components/Button';
import {CoinGlyph} from '@/src/components/CoinGlyph';
import {OdometerValue} from '@/src/components/OdometerValue';
import {Sheet} from '@/src/components/Sheet';
import {useToast} from '@/src/components/Toast';
import {type Signal} from '@/src/data/mock';
import {useTickerPrice} from '@/src/hooks/useTicker';
import {copyToClipboard, triggerHaptic} from '@/src/lib/device';
import {
  calcStopRiskPct,
  calcTargetDistancePct,
  computeSignalMetrics,
  formatDateTime,
  formatFullSignalSetup,
  formatPrice,
  formatSignedPct,
} from '@/src/lib/trading';
import {BRAND} from '@/src/theme/tokens';

interface SignalSheetsProps {
  signal: Signal | null;
  portalTarget: HTMLElement | null;
  onClose: () => void;
}

function SignalSheetContent({signal}: {signal: Signal}) {
  const {showToast} = useToast();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedFull, setCopiedFull] = useState(false);

  const isActive = signal.status === 'ACTIVE';
  const livePrice = useTickerPrice(signal.base, isActive);

  useEffect(() => {
    setCopiedKey(null);
    setCopiedFull(false);
  }, [signal.id]);

  const tickerOverride =
    isActive && livePrice > 0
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
  const stopRiskPct = calcStopRiskPct(signal.entry, signal.stop);

  const handleCopyValue = async (key: string, value: string) => {
    triggerHaptic(8);
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      showToast('Copied');
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1400);
    } else {
      showToast('Copy unavailable', 'info');
    }
  };

  const handleCopyFull = async () => {
    triggerHaptic(10);
    const ok = await copyToClipboard(formatFullSignalSetup(signal));
    if (ok) {
      setCopiedFull(true);
      showToast('Setup copied');
      window.setTimeout(() => setCopiedFull(false), 1600);
    } else {
      showToast('Copy unavailable', 'info');
    }
  };

  const handleOpenBinance = (pair: string) => {
    triggerHaptic(8);
    showToast('Opening Binance Futures', 'info');
    window.open(
      `${BRAND.binanceFuturesBase}/${pair}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <CoinGlyph symbol={signal.base} size="lg" />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-mono text-[19px] font-semibold tracking-[-0.02em] text-[#F2EFE9]">
                {signal.pair}
              </h2>
              <Badge tone={signal.direction === 'LONG' ? 'profit' : 'loss'}>
                {signal.direction}
              </Badge>
            </div>
            <p className="mt-0.5 font-mono text-[11.5px] tabular-nums text-[#9AA0A8]">
              {isActive ? 'Live' : metrics.resultLabel} · {signal.leverage}x
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="flex justify-end">
            <OdometerValue
              text={formatSignedPct(metrics.leveragedPnlPct, 1)}
              numericValue={metrics.leveragedPnlPct}
              className={`font-mono text-[22px] font-semibold leading-tight ${
                metrics.isPositive ? 'text-[#2FD08A]' : 'text-[#FF5C6C]'
              }`}
            />
          </div>
          <div className="selectable-num mt-0.5 font-mono text-[11px] tabular-nums text-[#5C626B]">
            {isActive ? 'Mark ' : 'Exit '}
            {formatPrice(metrics.currentPrice, signal.pair)}
          </div>
        </div>
      </div>

      {/* Tap-to-copy levels & setup table */}
      <div className="overflow-hidden rounded-[16px] border border-[rgba(255,255,255,0.07)] bg-[rgba(11,13,16,0.58)]">
        {[
          {
            key: 'entry',
            label: 'Entry',
            value: formatPrice(signal.entry, signal.pair),
            meta: null as string | null,
            metaColor: '',
            hit: false,
            isStop: false,
          },
          ...signal.targets.map((tp, idx) => ({
            key: `tp${idx + 1}`,
            label: `TP${idx + 1}`,
            value: formatPrice(tp, signal.pair),
            meta: `(+${calcTargetDistancePct(signal.entry, tp).toFixed(2)}%)`,
            metaColor: 'text-[#2FD08A]',
            hit: signal.targetsHit >= idx + 1,
            isStop: false,
          })),
          {
            key: 'stop',
            label: 'Stop Loss',
            value: formatPrice(signal.stop, signal.pair),
            meta: `(-${stopRiskPct.toFixed(2)}%)`,
            metaColor: 'text-[#FF5C6C]',
            hit: false,
            isStop: true,
          },
        ].map((row) => {
          const isCopied = copiedKey === row.key;
          return (
            <button
              key={row.key}
              type="button"
              onClick={() => void handleCopyValue(row.key, row.value)}
              className="flex min-h-[48px] w-full items-center justify-between border-b border-[rgba(255,255,255,0.06)] px-3.5 text-left transition-colors last:border-b-0 active:bg-[rgba(255,255,255,0.04)] cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`text-[12.5px] font-medium ${
                    row.isStop
                      ? 'text-[#FF5C6C]'
                      : row.hit
                        ? 'text-[#2FD08A]'
                        : 'text-[#9AA0A8]'
                  }`}
                >
                  {row.label}
                </span>
                {row.hit && (
                  <span className="inline-flex items-center gap-0.5 text-[10.5px] font-medium text-[#2FD08A]">
                    <Check size={11} weight="bold" />
                    <span>Hit</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                {row.meta && (
                  <span className={`font-mono text-[11px] tabular-nums ${row.metaColor}`}>
                    {row.meta}
                  </span>
                )}
                <span
                  className={`selectable-num font-mono text-[14px] font-semibold tabular-nums ${
                    row.isStop ? 'text-[#FF5C6C]' : 'text-[#F2EFE9]'
                  }`}
                >
                  {row.value}
                </span>
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-[7px] ${
                    isCopied ? 'text-[#2FD08A]' : 'text-[#5C626B]'
                  }`}
                >
                  {isCopied ? <Check size={14} weight="bold" /> : <Copy size={13} />}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between px-1 text-[11px] text-[#5C626B]">
        <span>Opened {formatDateTime(signal.openedAt)}</span>
        {signal.closedAt && <span>Closed {formatDateTime(signal.closedAt)}</span>}
      </div>

      <div className="space-y-2.5 pt-0.5">
        <Button
          variant="outline"
          size="md"
          fullWidth
          onClick={() => void handleCopyFull()}
        >
          {copiedFull ? (
            <>
              <Check size={16} weight="bold" className="text-[#2FD08A]" />
              <span>Setup copied</span>
            </>
          ) : (
            <>
              <Copy size={16} />
              <span>Copy full setup</span>
            </>
          )}
        </Button>

        <Button
          size="lg"
          fullWidth
          onClick={() => handleOpenBinance(signal.pair)}
        >
          <span>Open in Binance Futures</span>
          <ArrowSquareOut size={17} weight="bold" />
        </Button>
      </div>

      <p className="text-center text-[11px] text-[#5C626B]">
        {BRAND.manualTradeNote}
      </p>
    </div>
  );
}

export function SignalSheets({signal, portalTarget, onClose}: SignalSheetsProps) {
  return (
    <Sheet open={Boolean(signal)} onClose={onClose} portalTarget={portalTarget}>
      {signal && <SignalSheetContent signal={signal} />}
    </Sheet>
  );
}
