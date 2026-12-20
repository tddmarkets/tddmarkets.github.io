import {useCallback, useEffect, useSyncExternalStore, type ReactNode} from 'react';
import {INITIAL_TICKERS, type TickerItem} from '@/src/data/mock';

const TICK_INTERVAL_MS = 1500;

type Listener = () => void;

class TickerStore {
  private map: Record<string, TickerItem> = {};
  private anchors: Record<string, number> = {};
  private listeners = new Map<string, Set<Listener>>();
  private intervalId: number | null = null;
  private activeSubscribers = 0;

  constructor() {
    for (const item of INITIAL_TICKERS) {
      this.map[item.symbol] = item;
      this.anchors[item.symbol] = item.price;
    }
  }

  getPrice(symbol: string): number {
    return this.map[symbol]?.price ?? 0;
  }

  getItem(symbol: string): TickerItem | undefined {
    return this.map[symbol];
  }

  subscribeSymbol(symbol: string, listener: Listener): () => void {
    let set = this.listeners.get(symbol);
    if (!set) {
      set = new Set();
      this.listeners.set(symbol, set);
    }
    set.add(listener);
    this.activeSubscribers += 1;
    this.ensureRunning();

    return () => {
      const target = this.listeners.get(symbol);
      if (target) {
        target.delete(listener);
        if (target.size === 0) {
          this.listeners.delete(symbol);
        }
      }
      this.activeSubscribers = Math.max(0, this.activeSubscribers - 1);
      if (this.activeSubscribers === 0) {
        this.stop();
      }
    };
  }

  start(): void {
    this.ensureRunning();
  }

  stop(): void {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private ensureRunning(): void {
    if (this.intervalId !== null || typeof window === 'undefined') return;
    this.intervalId = window.setInterval(() => {
      this.tick();
    }, TICK_INTERVAL_MS);
  }

  private tick(): void {
    // Only simulate symbols that actually have active subscribers
    this.listeners.forEach((symbolListeners, symbol) => {
      if (symbolListeners.size === 0) return;
      const item = this.map[symbol];
      if (!item) return;

      const anchor = this.anchors[symbol] ?? item.price;
      const pull = ((anchor - item.price) / anchor) * 0.14;
      const shock = (Math.random() - 0.5) * 2 * item.volatility;
      const nextPriceRaw = item.price * (1 + shock + pull);
      const clampedRaw = Math.max(item.minPrice, Math.min(item.maxPrice, nextPriceRaw));
      const factor = Math.pow(10, item.simDecimals);
      const nextPrice = Math.round(clampedRaw * factor) / factor;

      if (nextPrice !== item.price) {
        const change24h = ((nextPrice - item.open24h) / item.open24h) * 100;
        this.map[symbol] = {
          ...item,
          price: nextPrice,
          change24h,
        };
        symbolListeners.forEach((listener) => listener());
      }
    });
  }
}

export const tickerStore = new TickerStore();

const noopSubscribe = () => () => {};

/**
 * External store provider (does NOT hold React state or re-render children on price ticks).
 */
export function TickerProvider({children}: {children: ReactNode}) {
  useEffect(() => {
    return () => {
      tickerStore.stop();
    };
  }, []);

  return <>{children}</>;
}

/**
 * Subscribe ONLY to a single symbol's live price.
 * When `enabled` is false (e.g. Closed/Recent signals), performs zero subscriptions and zero re-renders.
 */
export function useTickerPrice(symbol: string, enabled: boolean): number {
  const subscribe = useCallback(
    (onStoreChange: Listener) => {
      if (!enabled) return noopSubscribe();
      return tickerStore.subscribeSymbol(symbol, onStoreChange);
    },
    [symbol, enabled],
  );

  const getSnapshot = useCallback(
    () => tickerStore.getPrice(symbol),
    [symbol],
  );

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
