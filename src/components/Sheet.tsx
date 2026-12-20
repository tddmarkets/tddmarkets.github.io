import {AnimatePresence, motion, type PanInfo} from 'framer-motion';
import {useEffect, type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {Glass} from '@/src/components/Glass';
import {triggerHaptic} from '@/src/lib/device';
import {MOTION} from '@/src/theme/tokens';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  headerAction?: ReactNode;
  portalTarget?: HTMLElement | null;
  children: ReactNode;
  maxHeightClass?: string;
  fillHeight?: boolean;
}

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  headerAction,
  portalTarget,
  children,
  maxHeightClass = 'max-h-[86%]',
  fillHeight = false,
}: SheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 90 || info.velocity.y > 440) {
      triggerHaptic(6);
      onClose();
    }
  };

  const content = (
    <AnimatePresence>
      {open && (
        <div
          className="absolute inset-0 z-50 flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={title ?? 'Sheet'}
        >
          {/* Dimmed backdrop (no stacked backdrop-blur; sheet itself carries blur(20px)) */}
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

          {/* Draggable Sheet (blur 20px, saturate 100%) */}
          <motion.div
            initial={{y: '100%'}}
            animate={{y: 0}}
            exit={{y: '100%'}}
            transition={MOTION.springSheet}
            drag="y"
            dragConstraints={{top: 0, bottom: 0}}
            dragElastic={{top: 0.05, bottom: 0.65}}
            onDragEnd={handleDragEnd}
            className={`relative z-10 flex w-full flex-col overflow-hidden ${maxHeightClass}`}
          >
            <Glass
              surface="sheet"
              radiusClass="rounded-t-[28px]"
              className={`flex w-full flex-col overflow-hidden ${
                fillHeight ? 'h-full' : 'max-h-full'
              }`}
            >
              {/* Grab Handle */}
              <div className="flex shrink-0 cursor-grab items-center justify-center pt-3 pb-2 active:cursor-grabbing">
                <div className="h-[3.5px] w-10 rounded-full bg-[rgba(255,255,255,0.22)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]" />
              </div>

              {(title || subtitle || headerAction) && (
                <div className="shrink-0 border-b border-[rgba(255,255,255,0.07)] px-5 pb-3.5 pt-1">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      {title && (
                        <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#F2EFE9]">
                          {title}
                        </h2>
                      )}
                      {subtitle && (
                        <p className="mt-0.5 text-[12px] text-[#9AA0A8]">{subtitle}</p>
                      )}
                    </div>
                    {headerAction && <div className="shrink-0">{headerAction}</div>}
                  </div>
                </div>
              )}

              <div className="no-scrollbar flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-[calc(env(safe-area-inset-bottom,0px)+22px)]">
                {children}
              </div>
            </Glass>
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
