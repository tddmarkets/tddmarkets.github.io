import {Tray} from '@phosphor-icons/react';
import {lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useAppShell} from '@/src/components/AppShell';
import {Glass} from '@/src/components/Glass';
import {SegmentedControl, type SegmentOption} from '@/src/components/SegmentedControl';
import {SignalCard} from '@/src/components/SignalCard';
import {useDemoState} from '@/src/context/DemoStateContext';
import {SIGNALS, type Signal} from '@/src/data/mock';
import {isRecentClosed} from '@/src/lib/trading';

const SignalSheets = lazy(() =>
  import('@/src/components/SignalSheets').then((m) => ({default: m.SignalSheets})),
);

type StatusFilter = 'ACTIVE' | 'RECENT' | 'CLOSED';

export const SignalsScreen = memo(function SignalsScreen({active}: {active: boolean}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const {
    portalTarget,
    pendingSignalId,
    pendingSignalFilter,
    vipRevealToken,
    consumePendingSignal,
    consumePendingSignalFilter,
    consumeVipReveal,
    navigateTab,
    reportScroll,
  } = useAppShell();
  const {isVip} = useDemoState();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ACTIVE');
  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);
  const [revealActive, setRevealActive] = useState(false);

  useEffect(() => {
    if (active && scrollRef.current) {
      reportScroll('/signals', scrollRef.current.scrollTop);
    }
  }, [active, reportScroll]);

  useEffect(() => {
    if (!pendingSignalFilter) return;
    setStatusFilter(pendingSignalFilter);
    scrollRef.current?.scrollTo({top: 0});
    consumePendingSignalFilter();
  }, [pendingSignalFilter, consumePendingSignalFilter]);

  useEffect(() => {
    if (!pendingSignalId) return;
    const found = SIGNALS.find((s) => s.id === pendingSignalId);
    if (found) {
      if (found.status === 'ACTIVE') setStatusFilter('ACTIVE');
      else if (isRecentClosed(found)) setStatusFilter('RECENT');
      else setStatusFilter('CLOSED');
      if (!found.vipOnly || isVip) setSelectedSignal(found);
    }
    consumePendingSignal();
  }, [pendingSignalId, isVip, consumePendingSignal]);

  useEffect(() => {
    if (!vipRevealToken) return;
    setStatusFilter('ACTIVE');
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    setRevealActive(true);
    consumeVipReveal();
  }, [vipRevealToken, consumeVipReveal]);

  useEffect(() => {
    if (!revealActive) return;
    const timer = window.setTimeout(() => {
      setRevealActive(false);
    }, 520);
    return () => window.clearTimeout(timer);
  }, [revealActive]);

  const counts = useMemo(
    () => ({
      active: SIGNALS.filter((s) => s.status === 'ACTIVE').length,
      recent: SIGNALS.filter((s) => isRecentClosed(s)).length,
      closed: SIGNALS.filter((s) => s.status !== 'ACTIVE').length,
    }),
    [],
  );

  const segmentOptions: SegmentOption<StatusFilter>[] = useMemo(
    () => [
      {value: 'ACTIVE', label: 'Active', count: counts.active},
      {value: 'RECENT', label: 'Recent', count: counts.recent},
      {value: 'CLOSED', label: 'Closed', count: counts.closed},
    ],
    [counts],
  );

  const filteredSignals = useMemo(() => {
    return SIGNALS.filter((s) => {
      if (statusFilter === 'ACTIVE') return s.status === 'ACTIVE';
      if (statusFilter === 'RECENT') return isRecentClosed(s);
      return s.status !== 'ACTIVE';
    }).sort((a, b) => {
      if (!isVip && statusFilter === 'ACTIVE' && a.vipOnly !== b.vipOnly) {
        return a.vipOnly ? 1 : -1;
      }
      const tb = new Date(b.closedAt ?? b.openedAt).getTime();
      const ta = new Date(a.closedAt ?? a.openedAt).getTime();
      return tb - ta;
    });
  }, [statusFilter, isVip]);

  const handleFilterChange = useCallback((val: StatusFilter) => {
    setStatusFilter(val);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, []);

  const handleUnlockVip = useCallback(() => navigateTab('/vip'), [navigateTab]);
  const handleCloseSheet = useCallback(() => setSelectedSignal(null), []);

  return (
    <div className="flex h-full flex-col">
      <div
        ref={scrollRef}
        onScroll={(e) => {
          if (active) reportScroll('/signals', e.currentTarget.scrollTop);
        }}
        className="no-scrollbar flex-1 overflow-y-auto overscroll-contain px-4 pt-3.5 pb-[calc(env(safe-area-inset-bottom,0px)+132px)]"
      >
        <SegmentedControl
          options={segmentOptions}
          value={statusFilter}
          onChange={handleFilterChange}
        />

        {/* Instant swap with at most a 90ms opacity cross-fade — never empty or waiting */}
        <div key={statusFilter} className="tdd-list-in mt-3.5 space-y-3">
          {filteredSignals.length === 0 ? (
            <Glass
              surface="card"
              radiusClass="rounded-[20px]"
              className="flex flex-col items-center justify-center px-6 py-14 text-center"
            >
              <Tray size={28} weight="duotone" className="text-[#5C626B]" />
              <span className="mt-2.5 text-[14px] font-medium text-[#9AA0A8]">
                No signals
              </span>
            </Glass>
          ) : (
            filteredSignals.map((sig) => (
              <SignalCard
                key={sig.id}
                signal={sig}
                isVip={isVip}
                justUnlocked={revealActive && sig.vipOnly}
                onSelect={setSelectedSignal}
                onUnlockVip={handleUnlockVip}
              />
            ))
          )}
        </div>
      </div>

      {selectedSignal && (
        <Suspense fallback={null}>
          <SignalSheets
            signal={selectedSignal}
            portalTarget={portalTarget}
            onClose={handleCloseSheet}
          />
        </Suspense>
      )}
    </div>
  );
});
