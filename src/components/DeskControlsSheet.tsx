import {ArrowUpRight, LockKey} from '@phosphor-icons/react';
import logoUrl from '@/src/assets/logo.svg';
import {CoinGlyph} from '@/src/components/CoinGlyph';
import {PWAInstallCard} from '@/src/components/PWAInstallCard';
import {Sheet} from '@/src/components/Sheet';
import {type DeskNotification} from '@/src/data/mock';
import {triggerHaptic} from '@/src/lib/device';
import {formatRelativeTime} from '@/src/lib/trading';
import {BRAND} from '@/src/theme/tokens';

interface DeskControlsSheetProps {
  open: boolean;
  onClose: () => void;
  portalTarget: HTMLElement | null;
  notifications: DeskNotification[];
  onMarkAllRead: () => void;
  onMarkOneRead: (id: string) => void;
  onOpenSignal: (signalId: string) => void;
  onOpenFeed: () => void;
}

function MiniSentimentGlyph() {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[rgba(255,255,255,0.08)] bg-[#181C22]">
      <svg viewBox="0 0 28 18" className="h-4 w-6 overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="tdd-mini-gauge" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF5C6C" />
            <stop offset="50%" stopColor="#E8B04B" />
            <stop offset="100%" stopColor="#2FD08A" />
          </linearGradient>
        </defs>
        <path
          d="M 3 15 A 11 11 0 0 1 25 15"
          fill="none"
          stroke="url(#tdd-mini-gauge)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <line
          x1="7.5"
          y1="8.8"
          x2="11.2"
          y2="11.4"
          stroke="#F2EFE9"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

function NotificationLeading({item}: {item: DeskNotification}) {
  if (item.kind === 'sentiment') {
    return <MiniSentimentGlyph />;
  }
  if (item.kind === 'post') {
    return (
      <img
        src={logoUrl}
        alt="TDD"
        className="h-9 w-9 shrink-0 rounded-full"
        draggable={false}
      />
    );
  }
  return (
    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center">
      <CoinGlyph symbol={item.coin ?? 'BTC'} size="lg" />
    </div>
  );
}

export function DeskControlsSheet({
  open,
  onClose,
  portalTarget,
  notifications,
  onMarkAllRead,
  onMarkOneRead,
  onOpenSignal,
  onOpenFeed,
}: DeskControlsSheetProps) {
  const todayItems = notifications.filter((n) => n.group === 'today');
  const earlierItems = notifications.filter((n) => n.group === 'earlier');
  const hasUnreadRows = notifications.some((n) => !n.read);

  const handleRowClick = (item: DeskNotification) => {
    triggerHaptic(8);
    onMarkOneRead(item.id);
    if (item.targetRoute === '/feed') {
      onClose();
      onOpenFeed();
    } else if (item.targetSignalId) {
      onClose();
      onOpenSignal(item.targetSignalId);
    }
  };

  const renderGroup = (label: string, items: DeskNotification[]) => {
    if (items.length === 0) return null;
    return (
      <div>
        <div className="mb-1 px-0.5 text-[11px] font-medium text-[#5C626B]">
          {label}
        </div>
        <div className="divide-y divide-[rgba(255,255,255,0.06)] border-t border-b border-[rgba(255,255,255,0.06)]">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleRowClick(item)}
              className="group flex w-full items-center gap-3 py-2.5 text-left transition-colors hover:bg-[rgba(255,255,255,0.025)] active:bg-[rgba(255,255,255,0.04)] cursor-pointer"
            >
              {/* Leading unread amber dot */}
              <span className="flex w-2 shrink-0 items-center justify-center">
                {!item.read && (
                  <span className="h-[6px] w-[6px] rounded-full bg-[#E8B04B]" />
                )}
              </span>

              <NotificationLeading item={item} />

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-[#F2EFE9]">
                    {item.title}
                  </span>
                  {item.kind === 'vip' && (
                    <LockKey
                      size={12}
                      weight="fill"
                      className="shrink-0 text-[#E8B04B]"
                      aria-label="VIP"
                    />
                  )}
                </div>
                <div className="mt-0.5 truncate text-[12px] text-[#9AA0A8]">
                  {item.body}
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end justify-center gap-0.5 pl-1">
                <span className="font-mono text-[10.5px] tabular-nums text-[#5C626B]">
                  {formatRelativeTime(item.time)}
                </span>
                {item.pnlPct && (
                  <span
                    className={`font-mono text-[11px] font-medium tabular-nums ${
                      item.isLoss ? 'text-[#FF5C6C]' : 'text-[#2FD08A]'
                    }`}
                  >
                    {item.pnlPct}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Notifications"
      maxHeightClass="max-h-[90%]"
      headerAction={
        <button
          type="button"
          onClick={() => {
            triggerHaptic(6);
            onMarkAllRead();
          }}
          disabled={!hasUnreadRows}
          className="text-[12px] font-medium text-[#E8B04B] transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer disabled:cursor-default"
        >
          Mark all read
        </button>
      }
      portalTarget={portalTarget}
    >
      <div className="space-y-3.5">
        <PWAInstallCard />

        {renderGroup('Today', todayItems)}
        {renderGroup('Earlier', earlierItems)}

        <div className="flex justify-center pt-0.5 pb-1">
          <a
            href={BRAND.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHaptic(6)}
            className="inline-flex min-h-[36px] items-center gap-1 text-[12px] font-medium text-[#9AA0A8] transition-colors hover:text-[#F2EFE9]"
          >
            <span>Follow on Telegram</span>
            <ArrowUpRight size={13} weight="regular" />
          </a>
        </div>
      </div>
    </Sheet>
  );
}
