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
  type ReactNode,
} from 'react';
import {type FeedComment, POSTS} from '@/src/data/mock';
import {triggerHaptic} from '@/src/lib/device';

const CommentsSheet = lazy(() =>
  import('@/src/components/CommentsSheet').then((m) => ({default: m.CommentsSheet})),
);
const ImageViewer = lazy(() =>
  import('@/src/components/ImageViewer').then((m) => ({default: m.ImageViewer})),
);

interface FeedStateContextValue {
  likedIds: Record<string, boolean>;
  burstPostId: string | null;
  commentsByPost: Record<string, FeedComment[]>;
  firstImagePostId: string | undefined;
  toggleHeart: (postId: string, forceLike?: boolean) => void;
  handlePostTap: (postId: string) => void;
  openComments: (postId: string) => void;
  openImage: (src: string, alt: string) => void;
}

const FeedStateContext = createContext<FeedStateContextValue | null>(null);

export function useFeedState() {
  const ctx = useContext(FeedStateContext);
  if (!ctx) {
    throw new Error('useFeedState must be used inside FeedStateProvider');
  }
  return ctx;
}

/**
 * Single source of truth for posts interaction state (likes, comments, replies, lightbox)
 * shared identically by both Home ("Latest posts") and Feed tabs.
 * Never subscribes to the price ticker so ticking prices cannot re-render posts.
 */
export function FeedStateProvider({
  portalTarget,
  children,
}: {
  portalTarget: HTMLElement | null;
  children: ReactNode;
}) {
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [likedCommentIds, setLikedCommentIds] = useState<Record<string, boolean>>({});
  const [commentsByPost, setCommentsByPost] = useState<Record<string, FeedComment[]>>(
    () => Object.fromEntries(POSTS.map((p) => [p.id, p.initialComments])),
  );
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [burstPostId, setBurstPostId] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState<{src: string; alt: string} | null>(null);

  const lastTapMap = useRef<Record<string, number>>({});
  const burstTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, []);

  const firstImagePostId = useMemo(
    () => POSTS.find((p) => Boolean(p.image))?.id,
    [],
  );

  const activeCommentPost = useMemo(
    () => POSTS.find((p) => p.id === activeCommentPostId) ?? null,
    [activeCommentPostId],
  );

  const toggleHeart = useCallback((postId: string, forceLike = false) => {
    setLikedIds((prev) => {
      const next = forceLike ? true : !prev[postId];
      if (next) {
        triggerHaptic(10);
        setBurstPostId(postId);
        if (burstTimerRef.current !== null) {
          window.clearTimeout(burstTimerRef.current);
        }
        burstTimerRef.current = window.setTimeout(() => {
          burstTimerRef.current = null;
          setBurstPostId((cur) => (cur === postId ? null : cur));
        }, 560);
      } else {
        triggerHaptic(6);
      }
      if (prev[postId] === next) return prev;
      return {...prev, [postId]: next};
    });
  }, []);

  const handleToggleCommentHeart = useCallback((commentId: string) => {
    setLikedCommentIds((prev) => ({...prev, [commentId]: !prev[commentId]}));
  }, []);

  const handleAddComment = useCallback(
    (postId: string, text: string, replyToCommentId?: string) => {
      const newComment: FeedComment = {
        id: `c-user-${Date.now()}`,
        handle: 'you',
        initial: 'Y',
        avatarGradient: 'linear-gradient(135deg, #E8B04B 0%, #9E6E1E 100%)',
        text,
        timeAgo: 'now',
        hearts: 0,
      };
      setCommentsByPost((prev) => {
        const existing = prev[postId] ?? [];
        if (replyToCommentId) {
          return {
            ...prev,
            [postId]: existing.map((item) =>
              item.id === replyToCommentId
                ? {...item, replies: [...(item.replies ?? []), newComment]}
                : item,
            ),
          };
        }
        return {
          ...prev,
          [postId]: [newComment, ...existing],
        };
      });
    },
    [],
  );

  const handlePostTap = useCallback(
    (postId: string) => {
      const now = Date.now();
      const last = lastTapMap.current[postId] ?? 0;
      if (now - last < 280) {
        lastTapMap.current[postId] = 0;
        toggleHeart(postId, true);
      } else {
        lastTapMap.current[postId] = now;
      }
    },
    [toggleHeart],
  );

  const openComments = useCallback((postId: string) => {
    setActiveCommentPostId(postId);
  }, []);

  const closeComments = useCallback(() => {
    setActiveCommentPostId(null);
  }, []);

  const openImage = useCallback((src: string, alt: string) => {
    setActiveImage({src, alt});
  }, []);

  const closeImage = useCallback(() => {
    setActiveImage(null);
  }, []);

  const value = useMemo(
    () => ({
      likedIds,
      burstPostId,
      commentsByPost,
      firstImagePostId,
      toggleHeart,
      handlePostTap,
      openComments,
      openImage,
    }),
    [
      likedIds,
      burstPostId,
      commentsByPost,
      firstImagePostId,
      toggleHeart,
      handlePostTap,
      openComments,
      openImage,
    ],
  );

  return (
    <FeedStateContext.Provider value={value}>
      {children}

      {activeCommentPost && (
        <Suspense fallback={null}>
          <CommentsSheet
            post={activeCommentPost}
            comments={
              commentsByPost[activeCommentPost.id] ?? activeCommentPost.initialComments
            }
            likedCommentIds={likedCommentIds}
            portalTarget={portalTarget}
            onClose={closeComments}
            onToggleCommentHeart={handleToggleCommentHeart}
            onAddComment={handleAddComment}
          />
        </Suspense>
      )}

      {activeImage && (
        <Suspense fallback={null}>
          <ImageViewer
            src={activeImage.src}
            alt={activeImage.alt}
            portalTarget={portalTarget}
            onClose={closeImage}
          />
        </Suspense>
      )}
    </FeedStateContext.Provider>
  );
}
