import {CaretRight} from '@phosphor-icons/react';
import {lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useAppShell} from '@/src/components/AppShell';
import {Button} from '@/src/components/Button';
import {HomePulseRow} from '@/src/components/HomePulseRow';
import {PostRow} from '@/src/components/PostRow';
import {SignalCard} from '@/src/components/SignalCard';
import {useDemoState} from '@/src/context/DemoStateContext';
import {useFeedState} from '@/src/context/FeedStateContext';
import {countTotalComments, MARKET_PULSE, POSTS, SIGNALS, type Signal} from '@/src/data/mock';
import {triggerHaptic} from '@/src/lib/device';

const SignalSheets = lazy(() =>
  import('@/src/components/SignalSheets').then((m) => ({default: m.SignalSheets})),
);

/**
 * Two-zone Home screen:
 * 1. DASHBOARD ZONE: Liquidations + Sentiment Gauge row, Featured signal header + card
 * 2. CONTENT ZONE: full-bleed #0E1014 rounded-top panel rising 36px below with 8 latest posts
 *    reusing the exact shared PostRow + FeedStateContext (single source of truth).
 */
export const DeskScreen = memo(function DeskScreen({active}: {active: boolean}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const {portalTarget, navigateTab, reportScroll} = useAppShell();
  const {isVip} = useDemoState();
  const {
    likedIds,
    burstPostId,
    commentsByPost,
    firstImagePostId,
    toggleHeart,
    handlePostTap,
    openComments,
    openImage,
  } = useFeedState();
  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);

  const latestActiveSignal = useMemo(() => {
    const unlockedActives = SIGNALS.filter((s) => s.status === 'ACTIVE' && !s.vipOnly);
    const pool =
      unlockedActives.length > 0
        ? unlockedActives
        : SIGNALS.filter((s) => s.status === 'ACTIVE');
    return [...pool].sort(
      (a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime(),
    )[0];
  }, []);

  const latestPosts = useMemo(() => POSTS.slice(0, 8), []);

  useEffect(() => {
    if (active && scrollRef.current) {
      reportScroll('/', scrollRef.current.scrollTop);
    }
  }, [active, reportScroll]);

  const handleUnlockVip = useCallback(() => navigateTab('/vip'), [navigateTab]);
  const handleCloseSheet = useCallback(() => setSelectedSignal(null), []);
  const handleOpenFeed = useCallback(() => {
    triggerHaptic(6);
    navigateTab('/feed');
  }, [navigateTab]);

  return (
    <div className="flex h-full flex-col">
      <div
        ref={scrollRef}
        onScroll={(e) => {
          if (active) reportScroll('/', e.currentTarget.scrollTop);
        }}
        className="no-scrollbar flex-1 overflow-y-auto overscroll-contain"
      >
        {/* ZONE 1: DASHBOARD (unchanged) */}
        <div className="space-y-5 px-4 pt-4">
          <HomePulseRow pulse={MARKET_PULSE} />

          {latestActiveSignal && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[13px] font-medium text-[#9AA0A8]">
                  Featured signal
                </span>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(6);
                    navigateTab('/signals');
                  }}
                  className="inline-flex items-center gap-0.5 text-[12.5px] font-medium text-[#E8B04B] transition-opacity hover:opacity-85 cursor-pointer"
                >
                  <span>See all</span>
                  <CaretRight size={12} weight="bold" />
                </button>
              </div>

              <SignalCard
                signal={latestActiveSignal}
                isVip={isVip}
                onSelect={setSelectedSignal}
                onUnlockVip={handleUnlockVip}
              />
            </section>
          )}
        </div>

        {/* ZONE 2: CONTENT PANEL (full-bleed edge to edge, rising sheet under dashboard) */}
        <section
          aria-label="Latest posts"
          className="mt-9 rounded-t-[28px] border-t border-[rgba(255,255,255,0.08)] bg-[#0E1014] pb-[calc(max(env(safe-area-inset-bottom,0px),10px)+94px)]"
        >
          <div className="flex items-center justify-between px-5 pt-5 pb-1">
            <span className="text-[13px] font-medium text-[#9AA0A8]">
              Latest posts
            </span>
            <button
              type="button"
              onClick={handleOpenFeed}
              className="inline-flex items-center gap-0.5 text-[12.5px] font-medium text-[#E8B04B] transition-opacity hover:opacity-85 cursor-pointer"
            >
              <span>See all</span>
              <CaretRight size={12} weight="bold" />
            </button>
          </div>

          <div className="divide-y divide-[rgba(255,255,255,0.06)]">
            {latestPosts.map((post) => (
              <PostRow
                key={post.id}
                post={post}
                isFirstImage={post.id === firstImagePostId}
                liked={Boolean(likedIds[post.id])}
                bursting={burstPostId === post.id}
                commentCount={countTotalComments(
                  commentsByPost[post.id] ?? post.initialComments,
                )}
                compactImage
                className="px-5 py-4"
                onPostTap={handlePostTap}
                onToggleHeart={toggleHeart}
                onOpenComments={openComments}
                onOpenImage={openImage}
              />
            ))}
          </div>

          <div className="mt-6 px-5">
            <Button
              variant="outline"
              size="md"
              fullWidth
              onClick={handleOpenFeed}
            >
              See all posts
            </Button>
          </div>
        </section>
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
