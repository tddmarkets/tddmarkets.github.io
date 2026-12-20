import {WifiSlash} from '@phosphor-icons/react';
import {AnimatePresence, motion} from 'framer-motion';
import {
  createContext,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {AmbientBackground} from '@/src/components/AmbientBackground';
import {AppHeader} from '@/src/components/AppHeader';
import {BottomTabBar, type TabRoute} from '@/src/components/BottomTabBar';
import {SplashGate} from '@/src/components/SplashGate';
import {ToastHost} from '@/src/components/Toast';
import {FeedStateProvider} from '@/src/context/FeedStateContext';
import {INITIAL_NOTIFICATIONS, MARKET_PULSE, POSTS, type DeskNotification} from '@/src/data/mock';
import {useOnlineStatus} from '@/src/hooks/useOnlineStatus';
import {DeskScreen} from '@/src/screens/DeskScreen';
import {FeedScreen} from '@/src/screens/FeedScreen';
import {ProofScreen} from '@/src/screens/ProofScreen';
import {SignalsScreen} from '@/src/screens/SignalsScreen';
import {VipScreen} from '@/src/screens/VipScreen';
import {FX_CONSTANTS} from '@/src/theme/fx';
import {MOTION} from '@/src/theme/tokens';

const DeskControlsSheet = lazy(() =>
  import('@/src/components/DeskControlsSheet').then((m) => ({
    default: m.DeskControlsSheet,
  })),
);

export type SignalFilterIntent = 'ACTIVE' | 'RECENT' | 'CLOSED';

interface AppShellContextValue {
  portalTarget: HTMLDivElement | null;
  pendingSignalId: string | null;
  pendingSignalFilter: SignalFilterIntent | null;
  vipRevealToken: number;
  openSignalOnTab: (signalId: string) => void;
  openSignalsWithFilter: (filter: SignalFilterIntent) => void;
  openSignalsAfterUnlock: () => void;
  consumePendingSignal: () => void;
  consumePendingSignalFilter: () => void;
  consumeVipReveal: () => void;
  reportScroll: (path: TabRoute, offset: number) => void;
  navigateTab: (path: TabRoute) => void;
}

const AppShellContext = createContext<AppShellContextValue | null>(null);

export function useAppShell() {
  const ctx = useContext(AppShellContext);
  if (!ctx) throw new Error('useAppShell must be used inside AppShell');
  return ctx;
}

function normalizeTab(pathname: string): TabRoute {
  if (
    pathname === '/feed' ||
    pathname === '/signals' ||
    pathname === '/proof' ||
    pathname === '/vip'
  ) {
    return pathname;
  }
  return '/';
}

function preloadSecondaryResources() {
  // Warm secondary lazy sheet chunks cleanly on idle after first paint
  void import('@/src/components/DeskControlsSheet');
  void import('@/src/components/SignalSheets');
  void import('@/src/components/CommentsSheet');
  void import('@/src/components/VipCheckoutSheet');
  void import('@/src/components/ImageViewer');

  // Preload & decode feed chart images so Feed tab renders charts instantaneously
  for (const post of POSTS) {
    if (!post.image) continue;
    const img = new Image();
    img.decoding = 'async';
    img.src = post.image;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {
        // Ignore decode failure on restricted environments
      });
    }
  }
}

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();
  const [portalTarget, setPortalTarget] = useState<HTMLDivElement | null>(null);
  const [pendingSignalId, setPendingSignalId] = useState<string | null>(null);
  const [pendingSignalFilter, setPendingSignalFilter] =
    useState<SignalFilterIntent | null>(null);
  const [vipRevealToken, setVipRevealToken] = useState(0);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [notifications, setNotifications] =
    useState<DeskNotification[]>(INITIAL_NOTIFICATIONS);

  const headerGlassRef = useRef<HTMLDivElement>(null);
  const dockMotionRef = useRef<HTMLDivElement>(null);
  const lastScrollRef = useRef<number>(0);
  const pendingScrollRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const dockCompressedRef = useRef<boolean>(false);
  const lastHeaderOpacityRef = useRef<number>(0);

  const activeTab = normalizeTab(location.pathname);
  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  // Preload secondary lazy UI chunks and decode feed chart images on idle
  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: {timeout: number}) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(preloadSecondaryResources, {timeout: 1200});
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(preloadSecondaryResources, 250);
    return () => window.clearTimeout(timer);
  }, []);

  const applyScrollVisuals = useCallback((offset: number, forceExpand = false) => {
    const headerEl = headerGlassRef.current;
    if (headerEl) {
      const ratio = Math.round(
        Math.max(0, Math.min(1, offset / FX_CONSTANTS.scroll.headerSolidThresholdPx)) * 100,
      ) / 100;
      if (ratio !== lastHeaderOpacityRef.current) {
        lastHeaderOpacityRef.current = ratio;
        headerEl.style.opacity = String(ratio);
      }
    }

    const dockEl = dockMotionRef.current;
    if (dockEl) {
      const prev = lastScrollRef.current;
      const delta = offset - prev;
      lastScrollRef.current = offset;

      let nextCompressed = dockCompressedRef.current;
      if (forceExpand || offset <= FX_CONSTANTS.scroll.dockCompressThresholdPx) {
        nextCompressed = false;
      } else if (delta > 8) {
        nextCompressed = true;
      } else if (delta < -8) {
        nextCompressed = false;
      }

      if (nextCompressed !== dockCompressedRef.current) {
        dockCompressedRef.current = nextCompressed;
        dockEl.style.transform = nextCompressed
          ? 'translate3d(0, 6px, 0) scale(0.94)'
          : 'translate3d(0, 0px, 0) scale(1)';
      }
    }
  }, []);

  const reportScroll = useCallback(
    (_path: TabRoute, offset: number) => {
      pendingScrollRef.current = offset;
      if (scrollRafRef.current !== null) return;
      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = null;
        if (pendingScrollRef.current !== null) {
          applyScrollVisuals(pendingScrollRef.current);
        }
      });
    },
    [applyScrollVisuals],
  );

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, []);

  // Ensure dock expands cleanly whenever switching tabs
  useEffect(() => {
    applyScrollVisuals(lastScrollRef.current, true);
  }, [activeTab, applyScrollVisuals]);

  const navigateTab = useCallback(
    (path: TabRoute) => {
      if (path !== activeTab) {
        navigate(path);
      }
    },
    [activeTab, navigate],
  );

  const openSignalOnTab = useCallback(
    (signalId: string) => {
      setPendingSignalId(signalId);
      navigate('/signals');
    },
    [navigate],
  );

  const openSignalsWithFilter = useCallback(
    (filter: SignalFilterIntent) => {
      setPendingSignalFilter(filter);
      navigate('/signals');
    },
    [navigate],
  );

  const openSignalsAfterUnlock = useCallback(() => {
    setPendingSignalFilter('ACTIVE');
    setVipRevealToken((n) => n + 1);
    navigate('/signals');
  }, [navigate]);

  const consumePendingSignal = useCallback(() => {
    setPendingSignalId(null);
  }, []);

  const consumePendingSignalFilter = useCallback(() => {
    setPendingSignalFilter(null);
  }, []);

  const consumeVipReveal = useCallback(() => {
    setVipRevealToken(0);
  }, []);

  const handleOpenAlerts = useCallback(() => setAlertsOpen(true), []);
  const handleCloseAlerts = useCallback(() => setAlertsOpen(false), []);
  const handleMarkAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({...n, read: true})));
  }, []);
  const handleMarkOneRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? {...n, read: true} : n)),
    );
  }, []);
  const handleOpenFeed = useCallback(() => navigate('/feed'), [navigate]);

  const ctxValue = useMemo(
    () => ({
      portalTarget,
      pendingSignalId,
      pendingSignalFilter,
      vipRevealToken,
      openSignalOnTab,
      openSignalsWithFilter,
      openSignalsAfterUnlock,
      consumePendingSignal,
      consumePendingSignalFilter,
      consumeVipReveal,
      reportScroll,
      navigateTab,
    }),
    [
      portalTarget,
      pendingSignalId,
      pendingSignalFilter,
      vipRevealToken,
      openSignalOnTab,
      openSignalsWithFilter,
      openSignalsAfterUnlock,
      consumePendingSignal,
      consumePendingSignalFilter,
      consumeVipReveal,
      reportScroll,
      navigateTab,
    ],
  );

  const paneClass = (tab: TabRoute) =>
    `absolute inset-0 transition-opacity duration-[130ms] ease-out ${
      activeTab === tab
        ? 'z-10 opacity-100 visible pointer-events-auto'
        : 'z-0 opacity-0 invisible pointer-events-none'
    }`;

  return (
    <AppShellContext.Provider value={ctxValue}>
      <div className="flex h-[100dvh] w-full items-center justify-center bg-[#060709] min-[521px]:tdd-desktop-ambient min-[521px]:p-4">
        <div
          ref={setPortalTarget}
          className="relative flex h-full w-full flex-col overflow-hidden bg-[#0B0D10] min-[521px]:h-[min(932px,calc(100dvh-32px))] min-[521px]:w-[430px] min-[521px]:rounded-[44px] min-[521px]:border min-[521px]:border-[rgba(255,255,255,0.09)] min-[521px]:shadow-[0_36px_96px_-18px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.08)]"
        >
          {/* Static zero-blur radial gradient background */}
          <AmbientBackground isHome={activeTab === '/'} bias={MARKET_PULSE.bias} />

          <ToastHost />

          {/* Single Fixed Header (blur 16px, opacity updated via ref) */}
          <AppHeader
            ref={headerGlassRef}
            unreadCount={unreadCount}
            onOpenAlerts={handleOpenAlerts}
          />

          {/* Offline Banner (solid surface, zero backdrop-filter) */}
          <AnimatePresence>
            {!isOnline && (
              <motion.div
                initial={{opacity: 0, y: -12}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -12}}
                transition={MOTION.springSnappy}
                className="relative z-30 flex shrink-0 items-center justify-center gap-1.5 border-b border-[rgba(232,176,75,0.25)] bg-[#1A150D] px-3 py-1.5 text-[11px] font-medium text-[#E8B04B]"
              >
                <WifiSlash size={14} weight="bold" />
                <span>Offline</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Keep-Alive Screen Viewport: all 5 tabs stay mounted for instant <100ms switches */}
          <FeedStateProvider portalTarget={portalTarget}>
            <main className="relative z-10 flex-1 overflow-hidden">
              <div className={paneClass('/')} aria-hidden={activeTab !== '/'}>
                <DeskScreen active={activeTab === '/'} />
              </div>
              <div className={paneClass('/feed')} aria-hidden={activeTab !== '/feed'}>
                <FeedScreen active={activeTab === '/feed'} />
              </div>
              <div className={paneClass('/signals')} aria-hidden={activeTab !== '/signals'}>
                <SignalsScreen active={activeTab === '/signals'} />
              </div>
              <div className={paneClass('/proof')} aria-hidden={activeTab !== '/proof'}>
                <ProofScreen active={activeTab === '/proof'} />
              </div>
              <div className={paneClass('/vip')} aria-hidden={activeTab !== '/vip'}>
                <VipScreen active={activeTab === '/vip'} />
              </div>
            </main>
          </FeedStateProvider>

          {/* Floating Neutral Dock (blur 18px saturate 100%, transform updated via ref) */}
          <BottomTabBar
            ref={dockMotionRef}
            activePath={activeTab}
            onSelect={navigateTab}
          />

          {/* Lazy-preloaded Notifications Sheet */}
          {alertsOpen && (
            <Suspense fallback={null}>
              <DeskControlsSheet
                open={alertsOpen}
                onClose={handleCloseAlerts}
                portalTarget={portalTarget}
                notifications={notifications}
                onMarkAllRead={handleMarkAllRead}
                onMarkOneRead={handleMarkOneRead}
                onOpenSignal={openSignalOnTab}
                onOpenFeed={handleOpenFeed}
              />
            </Suspense>
          )}

          {/* Launch Splash (~1s on app load) */}
          <SplashGate />
        </div>
      </div>
    </AppShellContext.Provider>
  );
}
