import {X} from '@phosphor-icons/react';
import {AnimatePresence, motion} from 'framer-motion';
import {useCallback, useEffect, useRef, useState, type PointerEvent, type TouchEvent} from 'react';
import {createPortal} from 'react-dom';
import {triggerHaptic} from '@/src/lib/device';
import {MOTION} from '@/src/theme/tokens';

interface ImageViewerProps {
  src: string | null;
  alt?: string;
  portalTarget: HTMLElement | null;
  onClose: () => void;
}

/**
 * Full-screen image lightbox supporting:
 * - double-tap zoom toggle (1x <-> 2.2x)
 * - two-finger pinch zoom (1x..3.5x)
 * - pan when zoomed
 * - drag-down to dismiss at 1x
 * - Escape / close button
 */
export function ImageViewer({src, alt, portalTarget, onClose}: ImageViewerProps) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({x: 0, y: 0});
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const lastTapRef = useRef<number>(0);
  const pointerStartRef = useRef<{x: number; y: number; ox: number; oy: number} | null>(null);
  const pinchStartRef = useRef<{dist: number; scale: number} | null>(null);

  const resetView = useCallback(() => {
    setScale(1);
    setOffset({x: 0, y: 0});
    setDragY(0);
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (!src) {
      resetView();
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [src, onClose, resetView]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (pinchStartRef.current) return;
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      lastTapRef.current = 0;
      triggerHaptic(6);
      if (scale > 1.05) {
        setScale(1);
        setOffset({x: 0, y: 0});
      } else {
        setScale(2.2);
      }
      return;
    }
    lastTapRef.current = now;
    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current || pinchStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;

    if (scale > 1.05) {
      const bound = (scale - 1) * 180;
      setOffset({
        x: Math.max(-bound, Math.min(bound, pointerStartRef.current.ox + dx)),
        y: Math.max(-bound, Math.min(bound, pointerStartRef.current.oy + dy)),
      });
    } else if (dy > 0) {
      setDragY(dy);
    }
  };

  const handlePointerUp = () => {
    if (scale <= 1.05 && dragY > 110) {
      triggerHaptic(8);
      onClose();
    } else {
      setDragY(0);
    }
    pointerStartRef.current = null;
    setIsDragging(false);
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartRef.current = {
        dist: Math.hypot(dx, dy) || 1,
        scale,
      };
      pointerStartRef.current = null;
    }
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy) || 1;
      const next = Math.max(
        1,
        Math.min(3.5, pinchStartRef.current.scale * (dist / pinchStartRef.current.dist)),
      );
      setScale(next);
      if (next <= 1.02) setOffset({x: 0, y: 0});
    }
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchStartRef.current = null;
    }
  };

  const backdropOpacity = Math.max(0.25, 1 - dragY / 360);

  const node = (
    <AnimatePresence>
      {src && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={alt ?? 'Chart image'}
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.18}}
          className="absolute inset-0 z-50 flex flex-col bg-black/95"
          style={{backgroundColor: `rgba(11, 13, 16, ${backdropOpacity})`}}
        >
          {/* Top close bar */}
          <div className="relative z-10 flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top,0px),14px)] pb-3">
            <span className="text-[12px] text-[#9AA0A8]">
              {scale > 1.05 ? `${scale.toFixed(1)}×` : 'Double-tap or pinch to zoom'}
            </span>
            <button
              type="button"
              onClick={() => {
                triggerHaptic(6);
                onClose();
              }}
              aria-label="Close image viewer"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(255,255,255,0.14)] bg-[#181C22]/92 text-[#F2EFE9] cursor-pointer"
            >
              <X size={18} weight="bold" />
            </button>
          </div>

          {/* Interactive viewport */}
          <div
            className="flex flex-1 touch-none items-center justify-center overflow-hidden px-2 pb-10"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <motion.img
              src={src}
              alt={alt ?? 'Chart'}
              draggable={false}
              animate={{
                scale,
                x: offset.x,
                y: scale > 1.05 ? offset.y : dragY,
              }}
              transition={isDragging ? {duration: 0} : MOTION.springSnappy}
              className="max-h-full max-w-full select-none rounded-[10px] object-contain shadow-2xl"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (portalTarget) {
    return createPortal(node, portalTarget);
  }
  return node;
}
