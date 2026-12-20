import {memo} from 'react';
import {Glass} from '@/src/components/Glass';
import {triggerHaptic} from '@/src/lib/device';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
}

/**
 * Segmented control with solid glass-look track and a single transform-only sliding pill.
 * Labels always sit above the pill (z-20) and change colour via CSS only so text NEVER vanishes.
 */
function SegmentedControlInner<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
}: SegmentedControlProps<T>) {
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const count = Math.max(1, options.length);

  return (
    <Glass surface="card" radiusClass="rounded-[15px]" className="w-full p-1">
      <div
        role="tablist"
        className="relative grid w-full items-center"
        style={{gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`}}
      >
        {/* Separate sliding pill layer behind labels (transform only, 150ms) */}
        <span
          aria-hidden="true"
          className="tdd-btn-amber pointer-events-none absolute inset-y-0 left-0 z-0 rounded-[11px] transition-transform duration-150 ease-out"
          style={{
            width: `${100 / count}%`,
            transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
          }}
        />

        {/* Labels strictly above pill (z-20), never unmounted or animated */}
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                if (!active) {
                  triggerHaptic(8);
                  onChange(option.value);
                }
              }}
              className={`relative z-20 flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[11px] transition-colors duration-150 cursor-pointer ${
                size === 'sm' ? 'min-h-[34px] text-[12px]' : 'min-h-[38px] text-[13px]'
              } ${
                active
                  ? 'text-[#0B0D10] font-semibold'
                  : 'text-[#9AA0A8] font-medium hover:text-[#F2EFE9]'
              }`}
            >
              <span>{option.label}</span>
              {typeof option.count === 'number' && (
                <span
                  className={`font-mono text-[11px] tabular-nums transition-colors duration-150 ${
                    active ? 'text-[#0B0D10]/75' : 'text-[#6D737E]'
                  }`}
                >
                  {option.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </Glass>
  );
}

export const SegmentedControl = memo(SegmentedControlInner) as typeof SegmentedControlInner;
