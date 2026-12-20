import {
  Crosshair,
  Crown,
  House,
  Lightning,
  Trophy,
  type IconProps,
} from '@phosphor-icons/react';
import {forwardRef, memo, type ComponentType} from 'react';
import {Glass} from '@/src/components/Glass';
import {triggerHaptic} from '@/src/lib/device';

export type TabRoute = '/' | '/feed' | '/signals' | '/proof' | '/vip';

interface TabItem {
  path: TabRoute;
  label: string;
  icon: ComponentType<IconProps>;
}

const TABS: TabItem[] = [
  {path: '/', label: 'Home', icon: House},
  {path: '/feed', label: 'Feed', icon: Lightning},
  {path: '/signals', label: 'Signals', icon: Crosshair},
  {path: '/proof', label: 'Proof', icon: Trophy},
  {path: '/vip', label: 'VIP', icon: Crown},
];

interface BottomTabBarProps {
  activePath: TabRoute;
  onSelect: (path: TabRoute) => void;
}

/**
 * Floating dock with neutral dark tint + blur(18px) saturate(100%) to eliminate amber colour bleed.
 * Transform/scale on scroll is mutated directly on the forwarded ref (zero React re-renders on scroll).
 * Active highlight is a calm in-place inner glass lens (no sliding pill).
 */
export const BottomTabBar = memo(
  forwardRef<HTMLDivElement, BottomTabBarProps>(function BottomTabBar(
    {activePath, onSelect},
    dockMotionRef,
  ) {
    return (
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom,0px),10px)] pt-2">
        {/* Bottom scrim: softens content before it passes under the dock */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0"
          style={{
            height: 'calc(max(env(safe-area-inset-bottom, 0px), 10px) + 90px)',
            background:
              'linear-gradient(to bottom, rgba(11, 13, 16, 0) 0%, rgba(11, 13, 16, 0.48) 55%, rgba(11, 13, 16, 0.85) 100%)',
          }}
        />
        <div
          ref={dockMotionRef}
          className="pointer-events-auto relative z-10 mx-auto origin-bottom transition-transform duration-180 ease-out"
          style={{transform: 'translate3d(0, 0px, 0) scale(1)'}}
        >
          <Glass surface="dock" radiusClass="rounded-[24px]" className="overflow-hidden">
            <nav
              aria-label="Primary navigation"
              className="relative grid h-[62px] grid-cols-5 items-stretch px-1.5"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activePath === tab.path;
                return (
                  <button
                    key={tab.path}
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      onSelect(tab.path);
                    }}
                    aria-current={active ? 'page' : undefined}
                    aria-label={tab.label}
                    className="relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-[18px] cursor-pointer focus-visible:outline-offset-[-3px]"
                  >
                    {/* In-place inner glass lens */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-1 inset-y-1.5 rounded-[16px] bg-[rgba(255,255,255,0.09)] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),inset_0_-1px_0_rgba(0,0,0,0.22)] transition-opacity duration-150 ${
                        active ? 'opacity-100' : 'opacity-0'
                      }`}
                    />

                    <span
                      className={`relative z-10 flex items-center justify-center transition-transform duration-150 ${
                        active ? 'scale-[1.06]' : 'scale-100'
                      }`}
                    >
                      <Icon
                        size={21}
                        weight={active ? 'fill' : 'regular'}
                        className={`transition-colors duration-150 ${
                          active ? 'text-[#E8B04B]' : 'text-[#818792]'
                        }`}
                      />
                    </span>

                    <span
                      className={`relative z-10 text-[10px] font-medium leading-[12px] transition-colors duration-150 ${
                        active ? 'text-[#E8B04B]' : 'text-[#7C828D]'
                      }`}
                    >
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </Glass>
        </div>
      </div>
    );
  }),
);
