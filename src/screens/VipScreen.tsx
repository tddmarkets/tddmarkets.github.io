import {Check, PaperPlaneTilt} from '@phosphor-icons/react';
import {lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useAppShell} from '@/src/components/AppShell';
import {Button} from '@/src/components/Button';
import {Glass} from '@/src/components/Glass';
import {computeRenewalDate, useDemoState} from '@/src/context/DemoStateContext';
import {PLANS, type Plan, type PlanTier} from '@/src/data/mock';
import {triggerHaptic} from '@/src/lib/device';
import {useFx} from '@/src/theme/fx';
import {BRAND} from '@/src/theme/tokens';

const VipCheckoutSheet = lazy(() =>
  import('@/src/components/VipCheckoutSheet').then((m) => ({
    default: m.VipCheckoutSheet,
  })),
);

function getTierStyles(tier: PlanTier) {
  if (tier === 'gold') {
    return {
      tint: 'gold' as const,
      planNameClass: 'text-[#E8B04B]',
      priceClass: 'text-[#E8B04B]',
      pillClass: 'bg-[rgba(232,176,75,0.14)] text-[#E8B04B]',
      checkClass: 'text-[#E8B04B]',
      channelBtnClass: 'tdd-btn-amber text-[#0B0D10]',
      ctaVariant: 'gold' as const,
    };
  }
  if (tier === 'silver') {
    return {
      tint: 'silver' as const,
      planNameClass: 'text-[#DCE1E9]',
      priceClass: 'text-[#DCE1E9]',
      pillClass:
        'bg-gradient-to-b from-[#E6E8EC] to-[#B9BEC6] text-[#14161A] shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_1px_2px_rgba(0,0,0,0.35)]',
      checkClass: 'text-[#C8CED8]',
      channelBtnClass: 'tdd-btn-silver text-[#0B0D10]',
      ctaVariant: 'silver' as const,
    };
  }
  return {
    tint: 'neutral' as const,
    planNameClass: 'text-[#F2EFE9]',
    priceClass: 'text-[#F2EFE9]',
    pillClass: 'bg-[rgba(255,255,255,0.08)] text-[#D8DCE1]',
    checkClass: 'text-[#9AA0A8]',
    channelBtnClass: 'tdd-btn-amber text-[#0B0D10]',
    ctaVariant: 'outline' as const,
  };
}

/**
 * Tiered VIP membership screen (Neutral / Silver / Gold) + Active Member view.
 * "VIP" heading scrolls normally with the page content (NOT sticky, no opaque band).
 * All three plan cards render immediately on solid glass-look surfaces (zero tilt/shift).
 */
export const VipScreen = memo(function VipScreen({active}: {active: boolean}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const {portalTarget, reportScroll} = useAppShell();
  const {isVip, planId, activatedAt, unlockVip, resetDemo} = useDemoState();
  const fx = useFx();
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

  const activePlan = useMemo(
    () => PLANS.find((p) => p.id === planId) ?? PLANS[2],
    [planId],
  );
  const activeTier = getTierStyles(activePlan.tier);
  const renewalDate = useMemo(
    () => computeRenewalDate(activePlan.id, activatedAt),
    [activePlan.id, activatedAt],
  );

  useEffect(() => {
    if (active && scrollRef.current) {
      reportScroll('/vip', scrollRef.current.scrollTop);
    }
  }, [active, reportScroll]);

  const handleCloseCheckout = useCallback(() => setSelectedPlan(null), []);

  return (
    <div className="flex h-full flex-col">
      <div
        ref={scrollRef}
        onScroll={(e) => {
          if (active) reportScroll('/vip', e.currentTarget.scrollTop);
        }}
        className="no-scrollbar flex-1 overflow-y-auto overscroll-contain px-4 pt-3.5 pb-[calc(env(safe-area-inset-bottom,0px)+132px)]"
      >
        {/* Scrolls normally with page content — never sticky or clipping cards */}
        <h1 className="pb-3.5 text-[22px] font-bold tracking-[-0.02em] text-[#F2EFE9]">
          VIP
        </h1>

        {isVip ? (
          /* MEMBER VIEW */
          <div className="space-y-3">
            <Glass
              surface="card"
              tint={activeTier.tint}
              radiusClass="rounded-[20px]"
              className="p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[12px] font-medium text-[#9AA0A8]">
                    Membership
                  </span>
                  <h2
                    className={`mt-0.5 text-[24px] font-bold leading-tight tracking-[-0.02em] ${activeTier.planNameClass}`}
                  >
                    {activePlan.name}
                  </h2>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-[rgba(47,208,138,0.12)] px-2.5 py-1 text-[11px] font-semibold text-[#2FD08A]">
                  <span
                    className={`h-1.5 w-1.5 rounded-full bg-[#2FD08A] ${
                      fx.motionEnabled ? 'tdd-live-dot' : ''
                    }`}
                  />
                  <span>Active</span>
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[rgba(255,255,255,0.06)] pt-3.5 text-[12.5px]">
                <span className="text-[#9AA0A8]">Renews</span>
                <span className="font-mono font-medium tabular-nums text-[#F2EFE9]">
                  {renewalDate}
                </span>
              </div>

              <ul className="mt-3.5 space-y-2 border-t border-[rgba(255,255,255,0.06)] pt-3.5">
                {activePlan.features.slice(0, 4).map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-[13px] leading-[1.4] text-[#D8DCE1]"
                  >
                    <Check
                      size={14}
                      weight="bold"
                      className={`mt-[2px] shrink-0 ${activeTier.checkClass}`}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5">
                <a
                  href={BRAND.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerHaptic(8)}
                  className={`inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[16px] px-5 text-[14.5px] font-semibold transition-transform active:scale-[0.97] ${activeTier.channelBtnClass}`}
                >
                  <PaperPlaneTilt size={17} weight="fill" />
                  <span>Open private channel</span>
                </a>
              </div>
            </Glass>

            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  resetDemo();
                }}
                className="inline-flex min-h-[40px] items-center justify-center px-4 text-[12.5px] font-medium text-[#5C626B] transition-colors hover:text-[#9AA0A8] cursor-pointer"
              >
                Reset demo
              </button>
            </div>
          </div>
        ) : (
          /* TIERED PLAN CARDS — all 3 render immediately and never shift */
          <div className="space-y-3.5">
            {PLANS.map((plan) => {
              const tier = getTierStyles(plan.tier);

              return (
                <Glass
                  key={plan.id}
                  surface="card"
                  tint={tier.tint}
                  radiusClass="rounded-[20px]"
                  className="p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2
                      className={`text-[16px] font-semibold tracking-[-0.01em] ${tier.planNameClass}`}
                    >
                      {plan.name}
                    </h2>
                    {plan.tag && (
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${tier.pillClass}`}
                      >
                        {plan.tag}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span
                      className={`selectable-num font-mono text-[34px] font-bold leading-none tracking-[-0.03em] tabular-nums ${tier.priceClass}`}
                    >
                      ${plan.price}
                    </span>
                    {plan.priceSuffix && (
                      <span className="font-mono text-[13px] text-[#9AA0A8]">
                        {plan.priceSuffix}
                      </span>
                    )}
                    {plan.savingsLabel && (
                      <span className="ml-auto inline-flex items-center rounded-full bg-[rgba(47,208,138,0.12)] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#2FD08A]">
                        {plan.savingsLabel}
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 text-[12px] text-[#9AA0A8]">
                    {plan.monthlyEquivalent}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-[rgba(255,255,255,0.06)] pt-4">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-[13px] leading-[1.4] text-[#D8DCE1]"
                      >
                        <Check
                          size={14}
                          weight="bold"
                          className={`mt-[2px] shrink-0 ${tier.checkClass}`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5">
                    <Button
                      variant={tier.ctaVariant}
                      size="lg"
                      fullWidth
                      onClick={() => {
                        triggerHaptic(8);
                        setSelectedPlan(plan);
                      }}
                    >
                      {plan.ctaLabel}
                    </Button>
                  </div>
                </Glass>
              );
            })}
          </div>
        )}
      </div>

      {selectedPlan && (
        <Suspense fallback={null}>
          <VipCheckoutSheet
            plan={selectedPlan}
            portalTarget={portalTarget}
            onClose={handleCloseCheckout}
            onUnlockComplete={unlockVip}
          />
        </Suspense>
      )}
    </div>
  );
});
