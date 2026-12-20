import {type ReactNode} from 'react';

type BadgeTone = 'neutral' | 'accent' | 'profit' | 'loss' | 'muted';

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-[rgba(255,255,255,0.08)] text-[#F2EFE9]',
  accent: 'bg-[rgba(232,176,75,0.14)] text-[#E8B04B]',
  profit: 'bg-[rgba(47,208,138,0.12)] text-[#2FD08A]',
  loss: 'bg-[rgba(255,92,108,0.12)] text-[#FF5C6C]',
  muted: 'bg-[rgba(255,255,255,0.05)] text-[#9AA0A8]',
};

export function Badge({tone = 'neutral', className = '', children}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-[7px] px-2 py-0.5 text-[11px] font-semibold tracking-[0.02em] ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
