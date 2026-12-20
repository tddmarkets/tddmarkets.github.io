import {Heart, PaperPlaneRight, X} from '@phosphor-icons/react';
import {
  AnimatePresence,
  motion,
  useDragControls,
  type PanInfo,
} from 'framer-motion';
import {type FormEvent, useEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import logoUrl from '@/src/assets/logo.svg';
import {countTotalComments, type FeedComment, type Post} from '@/src/data/mock';
import {triggerHaptic} from '@/src/lib/device';
import {formatCompactCount} from '@/src/lib/trading';
import {MOTION} from '@/src/theme/tokens';

interface CommentsSheetProps {
  post: Post | null;
  comments: FeedComment[];
  likedCommentIds: Record<string, boolean>;
  portalTarget: HTMLElement | null;
  onClose: () => void;
  onToggleCommentHeart: (commentId: string) => void;
  onAddComment: (postId: string, text: string, replyToCommentId?: string) => void;
}

const QUICK_REACTIONS = ['🔥', '👏', '💎', '✅', '🚀'] as const;
const USER_AVATAR_GRADIENT = 'linear-gradient(135deg, #E8B04B 0%, #9E6E1E 100%)';

interface CommentRowProps {
  comment: FeedComment;
  likedCommentIds: Record<string, boolean>;
  isReply?: boolean;
  onToggleHeart: (commentId: string) => void;
  onReplyClick?: (comment: FeedComment) => void;
}

function CommentAvatar({
  comment,
  sizeClass,
}: {
  comment: FeedComment;
  sizeClass: string;
}) {
  if (comment.isTdd) {
    return (
      <img
        src={logoUrl}
        alt="TDD"
        className={`${sizeClass} shrink-0 rounded-full`}
        draggable={false}
      />
    );
  }
  return (
    <div
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full text-[11.5px] font-semibold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]`}
      style={{background: comment.avatarGradient}}
    >
      {comment.initial}
    </div>
  );
}

function CommentRow({
  comment,
  likedCommentIds,
  isReply = false,
  onToggleHeart,
  onReplyClick,
}: CommentRowProps) {
  const liked = Boolean(likedCommentIds[comment.id]);
  const heartCount = comment.hearts + (liked ? 1 : 0);

  return (
    <div className="flex items-start gap-2.5">
      <CommentAvatar comment={comment} sizeClass={isReply ? 'h-7 w-7' : 'h-8 w-8'} />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-[13px] font-semibold tracking-[-0.01em] text-[#F2EFE9]">
            {comment.handle}
          </span>
          <span className="text-[#454B54]">·</span>
          <span className="font-mono text-[11px] tabular-nums text-[#5C626B]">
            {comment.timeAgo}
          </span>
        </div>

        <p className="mt-0.5 text-[13.5px] leading-[1.45] text-[#D8DCE1]">
          {comment.text}
        </p>

        <div className="mt-1.5 flex items-center gap-4">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              triggerHaptic(6);
              onToggleHeart(comment.id);
            }}
            aria-label={liked ? 'Unlike comment' : 'Like comment'}
            className={`inline-flex min-h-[24px] items-center gap-1 font-mono text-[11px] tabular-nums transition-colors focus:outline-none cursor-pointer ${
              liked ? 'text-[#FF5C6C]' : 'text-[#5C626B] hover:text-[#F2EFE9]'
            }`}
          >
            <motion.span
              key={liked ? 'liked' : 'idle'}
              initial={{scale: liked ? 0.72 : 1}}
              animate={{scale: 1}}
              transition={MOTION.springTab}
              className="inline-flex"
            >
              <Heart size={13} weight={liked ? 'fill' : 'regular'} />
            </motion.span>
            {heartCount > 0 && <span>{formatCompactCount(heartCount)}</span>}
          </button>

          {onReplyClick && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                triggerHaptic(6);
                onReplyClick(comment);
              }}
              className="inline-flex min-h-[24px] items-center text-[11.5px] font-medium text-[#9AA0A8] transition-colors hover:text-[#F2EFE9] focus:outline-none cursor-pointer"
            >
              Reply
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function CommentsSheet({
  post,
  comments,
  likedCommentIds,
  portalTarget,
  onClose,
  onToggleCommentHeart,
  onAddComment,
}: CommentsSheetProps) {
  const [draft, setDraft] = useState('');
  const [replyTarget, setReplyTarget] = useState<{id: string; handle: string} | null>(
    null,
  );
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragControls = useDragControls();

  const totalCount = useMemo(() => countTotalComments(comments), [comments]);

  useEffect(() => {
    setDraft('');
    setReplyTarget(null);
  }, [post?.id]);

  useEffect(() => {
    if (!post) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [post, onClose]);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (info.offset.y > 110 || info.velocity.y > 460) {
      triggerHaptic(6);
      onClose();
    }
  };

  const handleReplyStart = (comment: FeedComment) => {
    setReplyTarget({id: comment.id, handle: comment.handle});
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const handleQuickEmoji = (emoji: string) => {
    triggerHaptic(6);
    setDraft((prev) => {
      const needsSpace = prev.length > 0 && !prev.endsWith(' ');
      return `${prev}${needsSpace ? ' ' : ''}${emoji} `;
    });
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!post) return;
    const trimmed = draft.trim();
    if (!trimmed) return;
    triggerHaptic(8);
    const parentId = replyTarget?.id;
    onAddComment(post.id, trimmed, parentId);
    setDraft('');
    setReplyTarget(null);
    if (!parentId) {
      window.requestAnimationFrame(() => {
        listRef.current?.scrollTo({top: 0, behavior: 'smooth'});
      });
    }
  };

  const canSend = draft.trim().length > 0;

  const content = (
    <AnimatePresence>
      {post && (
        <div
          className="absolute inset-0 z-50 flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Comments"
        >
          {/* Dimmed backdrop (no stacked blur) */}
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.18, ease: MOTION.easeOut}}
            onClick={() => {
              triggerHaptic(6);
              onClose();
            }}
            className="absolute inset-0 bg-black/72"
          />

          {/* Rounded-top draggable bottom sheet */}
          <motion.div
            initial={{y: '100%'}}
            animate={{y: 0}}
            exit={{y: '100%'}}
            transition={MOTION.springSheet}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{top: 0, bottom: 0}}
            dragElastic={{top: 0.05, bottom: 0.65}}
            onDragEnd={handleDragEnd}
            className="tdd-glass tdd-glass-sheet relative z-10 flex h-[92%] max-h-[92%] w-full flex-col overflow-hidden rounded-t-[28px]"
          >
            {/* Drag handle + Header */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="shrink-0 touch-none select-none px-5 pt-2.5 pb-3"
            >
              <div className="mb-2.5 flex justify-center cursor-grab active:cursor-grabbing">
                <div className="h-[3.5px] w-10 rounded-full bg-[rgba(255,255,255,0.22)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]" />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#F2EFE9]">
                    Comments
                  </h2>
                  <span className="inline-flex h-[20px] min-w-[22px] items-center justify-center rounded-full bg-[rgba(255,255,255,0.08)] px-1.5 font-mono text-[11px] font-semibold tabular-nums text-[#D8DCE1]">
                    {totalCount}
                  </span>
                </div>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    triggerHaptic(6);
                    onClose();
                  }}
                  aria-label="Close comments"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#9AA0A8] transition-colors hover:bg-[rgba(255,255,255,0.07)] hover:text-[#F2EFE9] focus:outline-none cursor-pointer"
                >
                  <X size={16} weight="bold" />
                </button>
              </div>
            </div>

            {/* Slim single-line post quote */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="flex shrink-0 touch-none items-center gap-2 border-y border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)] px-5 py-2.5"
            >
              <img
                src={logoUrl}
                alt="TDD"
                className="h-4.5 w-4.5 shrink-0 rounded-full"
                draggable={false}
              />
              <p className="min-w-0 flex-1 truncate text-[12.5px] text-[#9AA0A8]">
                {post.body}
              </p>
            </div>

            {/* Scrollable Comment List with Threaded Replies */}
            <div
              ref={listRef}
              className="no-scrollbar flex-1 overflow-y-auto overscroll-contain px-5 py-4"
            >
              <div className="space-y-5">
                {comments.map((comment) => (
                  <motion.div
                    key={comment.id}
                    initial={{opacity: 0, y: -8}}
                    animate={{opacity: 1, y: 0}}
                    transition={{duration: 0.2, ease: MOTION.easeOut}}
                  >
                    <CommentRow
                      comment={comment}
                      likedCommentIds={likedCommentIds}
                      onToggleHeart={onToggleCommentHeart}
                      onReplyClick={handleReplyStart}
                    />

                    {/* Indented Replies with thin connector line */}
                    {comment.replies && comment.replies.length > 0 && (
                      <div className="mt-3 ml-[15px] space-y-3 border-l border-[rgba(255,255,255,0.08)] pl-3.5">
                        {comment.replies.map((reply) => (
                          <motion.div
                            key={reply.id}
                            initial={{opacity: 0, y: -6}}
                            animate={{opacity: 1, y: 0}}
                            transition={{duration: 0.18, ease: MOTION.easeOut}}
                          >
                            <CommentRow
                              comment={reply}
                              likedCommentIds={likedCommentIds}
                              isReply
                              onToggleHeart={onToggleCommentHeart}
                            />
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Pinned Floating Composer + Quick-Reaction Chips */}
            <div className="shrink-0 border-t border-[rgba(255,255,255,0.07)] bg-[#0E1116]/72 px-4 pt-2.5 pb-[max(env(safe-area-inset-bottom,0px),14px)]">
              {/* Reply target indicator if active */}
              <AnimatePresence>
                {replyTarget && (
                  <motion.div
                    initial={{opacity: 0, height: 0}}
                    animate={{opacity: 1, height: 'auto'}}
                    exit={{opacity: 0, height: 0}}
                    className="mb-2 flex items-center justify-between overflow-hidden px-1 text-[11.5px] text-[#9AA0A8]"
                  >
                    <span>
                      Replying to{' '}
                      <span className="font-semibold text-[#E8B04B]">
                        @{replyTarget.handle}
                      </span>
                    </span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setReplyTarget(null)}
                      aria-label="Cancel reply"
                      className="text-[#9AA0A8] hover:text-[#F2EFE9] cursor-pointer"
                    >
                      <X size={13} weight="bold" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Quick-reaction emoji chips */}
              <div className="mb-2.5 flex items-center justify-between gap-1.5 px-0.5">
                {QUICK_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleQuickEmoji(emoji)}
                    aria-label={`Insert ${emoji}`}
                    className="inline-flex h-8 flex-1 items-center justify-center rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] text-[15px] transition-transform active:scale-92 hover:bg-[rgba(255,255,255,0.08)] cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              {/* Floating input bar */}
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2.5 rounded-full border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.05)] p-1.5 pl-2 transition-colors focus-within:border-[rgba(232,176,75,0.5)]"
              >
                <div
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-[#0B0D10]"
                  style={{background: USER_AVATAR_GRADIENT}}
                  aria-hidden="true"
                >
                  Y
                </div>

                <input
                  ref={inputRef}
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={
                    replyTarget
                      ? `Reply to @${replyTarget.handle}…`
                      : 'Add a comment…'
                  }
                  maxLength={180}
                  aria-label="Add a comment"
                  className="min-w-0 flex-1 select-text bg-transparent py-1 text-[14px] text-[#F2EFE9] placeholder:text-[#5C626B] focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={!canSend}
                  onMouseDown={(e) => e.preventDefault()}
                  aria-label="Send comment"
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all focus:outline-none ${
                    canSend
                      ? 'bg-[#E8B04B] text-[#0B0D10] active:scale-[0.93] cursor-pointer'
                      : 'bg-[rgba(255,255,255,0.1)] text-[#5C626B] opacity-60 cursor-default'
                  }`}
                >
                  <PaperPlaneRight size={14} weight="fill" />
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (portalTarget) {
    return createPortal(content, portalTarget);
  }
  return content;
}
