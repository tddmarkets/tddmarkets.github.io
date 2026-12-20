import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {useToast} from '@/src/components/Toast';

const VIP_STORAGE_KEY = 'tdd_vip_membership_v1';

interface StoredVipState {
  isVip: boolean;
  planId: string | null;
  activatedAt: string | null;
}

const DEFAULT_VIP_STATE: StoredVipState = {
  isVip: false,
  planId: null,
  activatedAt: null,
};

function readVipState(): StoredVipState {
  try {
    const raw = window.localStorage.getItem(VIP_STORAGE_KEY);
    if (!raw) return DEFAULT_VIP_STATE;
    const parsed = JSON.parse(raw) as Partial<StoredVipState>;
    if (parsed && typeof parsed.isVip === 'boolean') {
      return {
        isVip: parsed.isVip,
        planId: typeof parsed.planId === 'string' ? parsed.planId : null,
        activatedAt: typeof parsed.activatedAt === 'string' ? parsed.activatedAt : null,
      };
    }
  } catch {
    // Ignore storage read errors in restricted contexts
  }
  return DEFAULT_VIP_STATE;
}

function writeVipState(state: StoredVipState): void {
  try {
    window.localStorage.setItem(VIP_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage write errors
  }
}

export function computeRenewalDate(
  planId: string | null,
  activatedAt: string | null,
): string {
  const base = activatedAt ? new Date(activatedAt) : new Date();
  const renewal = Number.isNaN(base.getTime()) ? new Date() : new Date(base.getTime());

  if (planId === 'plan-yearly') {
    renewal.setFullYear(renewal.getFullYear() + 1);
  } else if (planId === 'plan-quarterly') {
    renewal.setMonth(renewal.getMonth() + 3);
  } else {
    renewal.setMonth(renewal.getMonth() + 1);
  }

  return renewal.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

interface DemoStateContextValue {
  isVip: boolean;
  planId: string | null;
  activatedAt: string | null;
  unlockVip: (planId: string) => void;
  resetDemo: () => void;
}

const DemoStateContext = createContext<DemoStateContextValue | null>(null);

export function DemoStateProvider({children}: {children: ReactNode}) {
  const {showToast} = useToast();
  const [vipState, setVipState] = useState<StoredVipState>(() => readVipState());

  const unlockVip = useCallback((planId: string) => {
    const next: StoredVipState = {
      isVip: true,
      planId,
      activatedAt: new Date().toISOString(),
    };
    setVipState(next);
    writeVipState(next);
  }, []);

  const resetDemo = useCallback(() => {
    setVipState(DEFAULT_VIP_STATE);
    try {
      window.localStorage.removeItem(VIP_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    showToast('Demo reset', 'info');
  }, [showToast]);

  const value = useMemo(
    () => ({
      isVip: vipState.isVip,
      planId: vipState.planId,
      activatedAt: vipState.activatedAt,
      unlockVip,
      resetDemo,
    }),
    [
      vipState.isVip,
      vipState.planId,
      vipState.activatedAt,
      unlockVip,
      resetDemo,
    ],
  );

  return (
    <DemoStateContext.Provider value={value}>{children}</DemoStateContext.Provider>
  );
}

export function useDemoState() {
  const ctx = useContext(DemoStateContext);
  if (!ctx) {
    throw new Error('useDemoState must be used inside DemoStateProvider');
  }
  return ctx;
}
