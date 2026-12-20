import {ChatCircle, Eye, Heart} from '@phosphor-icons/react';
import {AnimatePresence, motion} from 'framer-motion';
import {memo} from 'react';
import logoUrl from '@/src/assets/logo.svg';
import {type Post} from '@/src/data/mock';
import {triggerHaptic} from '@/src/lib/device';
import {formatCompactCount, formatRelativeTime} from '@/src/lib/trading';
import {MOTION} from '@/src/theme/tokens';

export interface PostRowProps {
  post: Post;
  isFirstImage: boolean;
  liked: boolean;
  bursting: boolean;
  commentCount: number;
  compactImage?: boolean;
  className?: string;
  onPostTap: (postId: string) => void;
  onToggleHeart: (postId: string) => void;
  onOpenComments: (postId: string) => void;
  onOpenImage: (src: string, alt: string) => void;
}

/**
 * Shared, memoized post row used by both Home ("Latest posts") and Feed.
 * Zero backdrop-filter, zero ticker subscriptions, explicit image dimensions.
 */
export const PostRow = memo(function PostRow({
  post,
  isFirstImage,
  liked,
  bursting,
  commentCount,
  compactImage = false,
  className = 'px-4 py-4',
  onPostTap,
  onToggleHeart,
  onOpenComments,
  onOpenImage,
}: PostRowProps) {
  const heartCount = post.hearts + (liked ? 1 : 0);

  return (
    <article
      onClick={() => onPostTap(post.id)}
      className={`relative select-none ${className}`}
    >
      {/* Double-tap heart burst feedback */}
      <AnimatePresence>
        {bursting && (
          <motion.div
            initial={{opacity: 0, scale: 0.5}}
            animate={{opacity: 0.92, scale: 1.15}}
            exit={{opacity: 0, scale: 1.35}}
            transition={{duration: 0.28, ease: MOTION.easeOut}}
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
          >
            <Heart
              size={44}
              weight="fill"
              className="text-[#FF5C6C] drop-shadow-[0_4px_18px_rgba(255,92,108,0.45)]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-3">
        <img
          src={logoUrl}
          alt="TDD"
          width={36}
          height={36}
          decoding="async"
          className="h-9 w-9 shrink-0 rounded-full"
          draggable={false}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[14px] font-semibold tracking-[-0.01em] text-[#F2EFE9]">
              TDD
            </span>
            <span className="text-[#454B54]">·</span>
            <span className="font-mono text-[11.5px] tabular-nums text-[#5C626B]">
              {formatRelativeTime(post.time)}
            </span>
          </div>

          <p className="mt-1 text-[14.5px] leading-[1.45] text-[#D8DCE1]">
            {post.body}
          </p>

          {post.image && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation();
                triggerHaptic(6);
                onOpenImage(post.image!, post.imageAlt ?? 'TDD chart');
              }}
              className={`mt-2.5 block w-full overflow-hidden border border-[rgba(255,255,255,0.08)] bg-[#0B0D10] focus:outline-none cursor-zoom-in ${
                compactImage ? 'rounded-[14px]' : 'rounded-[12px]'
              }`}
            >
              <img
                src={post.image}
                alt={post.imageAlt ?? 'TDD chart'}
                width={1200}
                height={700}
                decoding="async"
                fetchPriority={isFirstImage ? 'high' : 'auto'}
                className={`block aspect-[12/7] w-full object-cover ${
                  compactImage ? 'max-h-[200px]' : ''
                }`}
                draggable={false}
              />
            </button>
          )}

          <div className="mt-2.5 grid max-w-[232px] grid-cols-3 items-center text-[#5C626B]">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation();
                onToggleHeart(post.id);
              }}
              aria-label={liked ? 'Unlike post' : 'Like post'}
              className={`inline-flex min-h-[28px] w-fit items-center gap-1.5 font-mono text-[11.5px] tabular-nums transition-colors focus:outline-none cursor-pointer ${
                liked
                  ? 'text-[#FF5C6C]'
                  : 'text-[#5C626B] hover:text-[#F2EFE9]'
              }`}
            >
              <motion.span
                key={liked ? 'liked' : 'idle'}
                initial={{scale: liked ? 0.78 : 1}}
                animate={{scale: 1}}
                transition={MOTION.springTab}
                className="inline-flex"
              >
                <Heart size={14} weight={liked ? 'fill' : 'regular'} />
              </motion.span>
              <span>{formatCompactCount(heartCount)}</span>
            </button>

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation();
                triggerHaptic(6);
                onOpenComments(post.id);
              }}
              aria-label="Open comments"
              className="inline-flex min-h-[28px] w-fit items-center gap-1.5 font-mono text-[11.5px] tabular-nums text-[#5C626B] transition-colors hover:text-[#F2EFE9] focus:outline-none cursor-pointer"
            >
              <ChatCircle size={14} weight="regular" />
              <span>{formatCompactCount(commentCount)}</span>
            </button>

            <span className="inline-flex min-h-[28px] items-center gap-1.5 font-mono text-[11.5px] tabular-nums">
              <Eye size={14} weight="regular" />
              <span>{formatCompactCount(post.views)}</span>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
});
