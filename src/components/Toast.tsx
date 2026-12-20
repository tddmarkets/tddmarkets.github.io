import {CheckCircle, Info} from '@phosphor-icons/react';
import {AnimatePresence, motion} from 'framer-motion';
import {createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode} from 'react';
import {MOTION} from '@/src/theme/tokens';

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'info';
}

interface ToastContextValue {
  showToast: (message: string, tone?: 'success' | 'info') => void;
  toast: ToastState | null;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({children}: {children: ReactNode}) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'info' = 'success') => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setToast({id: Date.now(), message, tone});
    timerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2000);
  }, []);

  const value = useMemo(() => ({showToast, toast}), [showToast, toast]);

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

export function ToastHost() {
  const {toast} = useToast();

  return (
    <div className="pointer-events-none absolute inset-x-0 top-[calc(env(safe-area-inset-top,0px)+66px)] z-[70] flex justify-center px-4">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{opacity: 0, y: -12, scale: 0.94}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: -8, scale: 0.95}}
            transition={MOTION.springSnappy}
            className="tdd-glass tdd-glass-l2-solid flex items-center gap-2 rounded-full px-4 py-2 text-[12px] font-medium text-[#F2EFE9]"
          >
            {toast.tone === 'success' ? (
              <CheckCircle size={15} weight="fill" className="shrink-0 text-[#2FD08A]" />
            ) : (
              <Info size={15} weight="fill" className="shrink-0 text-[#E8B04B]" />
            )}
            <span className="whitespace-nowrap">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
