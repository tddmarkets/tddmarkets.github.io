import {memo, useEffect, useRef} from 'react';
import {useAppShell} from '@/src/components/AppShell';
import {PostRow} from '@/src/components/PostRow';
import {useFeedState} from '@/src/context/FeedStateContext';
import {countTotalComments, POSTS} from '@/src/data/mock';

/**
 * Restrained timeline of TDD's 14 posts with instant render, memoized rows,
 * async-decoded chart images, and shared interaction state (single source of truth).
 */
export const FeedScreen = memo(function FeedScreen({active}: {active: boolean}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const {reportScroll} = useAppShell();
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

  useEffect(() => {
    if (active && scrollRef.current) {
      reportScroll('/feed', scrollRef.current.scrollTop);
    }
  }, [active, reportScroll]);

  return (
    <div className="flex h-full flex-col">
      <div
        ref={scrollRef}
        onScroll={(e) => {
          if (active) reportScroll('/feed', e.currentTarget.scrollTop);
        }}
        className="no-scrollbar flex-1 overflow-y-auto overscroll-contain pt-3.5 pb-[calc(env(safe-area-inset-bottom,0px)+132px)]"
      >
        <h1 className="px-4 pb-2 text-[22px] font-bold tracking-[-0.02em] text-[#F2EFE9]">
          Feed
        </h1>

        <div className="divide-y divide-[rgba(255,255,255,0.06)]">
          {POSTS.map((post) => (
            <PostRow
              key={post.id}
              post={post}
              isFirstImage={post.id === firstImagePostId}
              liked={Boolean(likedIds[post.id])}
              bursting={burstPostId === post.id}
              commentCount={countTotalComments(
                commentsByPost[post.id] ?? post.initialComments,
              )}
              onPostTap={handlePostTap}
              onToggleHeart={toggleHeart}
              onOpenComments={openComments}
              onOpenImage={openImage}
            />
          ))}
        </div>
      </div>
    </div>
  );
});
