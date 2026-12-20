import {Check, CreditCard, CurrencyDollar} from '@phosphor-icons/react';
import {AnimatePresence, motion, useReducedMotion} from 'framer-motion';
import {useEffect, useState} from 'react';
import {Button} from '@/src/components/Button';
import {useAppShell} from '@/src/components/AppShell';
import {Sheet} from '@/src/components/Sheet';
import {VipSuccessView} from '@/src/components/VipSuccessView';
import {type Plan} from '@/src/data/mock';
import {triggerHaptic, triggerHapticPattern} from '@/src/lib/device';
import {playSuccessChime, prepareSuccessAudio} from '@/src/lib/sound';
import {MOTION} from '@/src/theme/tokens';

type PaymentMethodId = 'trc20' | 'bep20' | 'card';
type CheckoutPhase = 'method' | 'processing' | 'success';

const PAYMENT_METHODS: Array<{
  id: PaymentMethodId;
  label: string;
  kind: 'crypto' | 'card';
}> = [
  {id: 'trc20', label: 'USDT · TRC20', kind: 'crypto'},
  {id: 'bep20', label: 'USDT · BEP20', kind: 'crypto'},
  {id: 'card', label: 'Card', kind: 'card'},
];

const PROCESSING_STEPS = [
  'Payment received',
  'Confirming',
  'Access granted',
] as const;

interface VipCheckoutSheetProps {
  plan: Plan | null;
  portalTarget: HTMLElement | null;
  onClose: () => void;
  onUnlockComplete: (planId: string) => void;
}

export function VipCheckoutSheet({
  plan,
  portalTarget,
  onClose,
  onUnlockComplete,
}: VipCheckoutSheetProps) {
  const prefersReduced = useReducedMotion();
  const {openSignalsAfterUnlock} = useAppShell();
  const [method, setMethod] = useState<PaymentMethodId>('trc20');
  const [phase, setPhase] = useState<CheckoutPhase>('method');
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!plan) return;
    setPhase('method');
    setActiveStep(0);
    setMethod('trc20');
  }, [plan?.id]);

  useEffect(() => {
    if (phase !== 'processing' || !plan) return;

    const stepMs = prefersReduced ? 420 : 1200;
    setActiveStep(0);

    const t1 = window.setTimeout(() => {
      triggerHaptic(6);
      setActiveStep(1);
    }, stepMs);

    const t2 = window.setTimeout(() => {
      triggerHaptic(8);
      setActiveStep(2);
    }, stepMs * 2);

    const t3 = window.setTimeout(() => {
      triggerHapticPattern([12, 40, 18]);
      playSuccessChime();
      onUnlockComplete(plan.id);
      setPhase('success');
    }, stepMs * 3);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [phase, plan, prefersReduced, onUnlockComplete]);

  const handleClose = () => {
    if (phase === 'processing') return;
    onClose();
  };

  return (
    <Sheet
      open={Boolean(plan)}
      onClose={handleClose}
      title={
        phase === 'method' && plan
          ? `${plan.name} plan`
          : phase === 'processing'
            ? 'Activating VIP'
            : undefined
      }
      portalTarget={portalTarget}
      maxHeightClass={phase === 'success' ? 'h-[92%] max-h-[92%]' : 'max-h-[86%]'}
      fillHeight={phase === 'success'}
    >
      {plan && (
        <AnimatePresence mode="wait">
          {phase === 'method' && (
            <motion.div
              key="method"
              initial={{opacity: 0, y: 6}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -6}}
              transition={{duration: 0.18, ease: MOTION.easeOut}}
              className="space-y-4"
            >
              {/* Plan price summary */}
              <div className="rounded-[16px] border border-[rgba(255,255,255,0.07)] bg-[rgba(11,13,16,0.58)] p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[13px] text-[#9AA0A8]">Total due today</span>
                  <span className="font-mono text-[26px] font-semibold tracking-[-0.02em] text-[#F2EFE9] tabular-nums">
                    ${plan.price}
                    {plan.priceSuffix && (
                      <span className="text-[13px] font-normal text-[#9AA0A8]">
                        {plan.priceSuffix}
                      </span>
                    )}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[12px] text-[#5C626B]">
                  <span>{plan.monthlyEquivalent}</span>
                  {plan.savingsLabel && (
                    <span className="font-medium tabular-nums text-[#2FD08A]">
                      {plan.savingsLabel}
                    </span>
                  )}
                </div>
              </div>

              {/* Payment method selector */}
              <div className="space-y-2">
                <span className="block px-0.5 text-[12px] font-medium text-[#9AA0A8]">
                  Payment method
                </span>
                <div className="overflow-hidden rounded-[16px] border border-[rgba(255,255,255,0.07)] bg-[rgba(11,13,16,0.58)] divide-y divide-[rgba(255,255,255,0.06)]">
                  {PAYMENT_METHODS.map((item) => {
                    const selected = method === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic(6);
                          setMethod(item.id);
                        }}
                        className={`flex min-h-[50px] w-full items-center justify-between px-3.5 text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[rgba(232,176,75,0.08)]'
                            : 'hover:bg-[rgba(255,255,255,0.02)]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-[9px] ${
                              selected
                                ? 'bg-[rgba(232,176,75,0.16)] text-[#E8B04B]'
                                : 'bg-[rgba(255,255,255,0.05)] text-[#9AA0A8]'
                            }`}
                          >
                            {item.kind === 'card' ? (
                              <CreditCard size={15} weight="regular" />
                            ) : (
                              <CurrencyDollar size={15} weight="bold" />
                            )}
                          </span>
                          <span
                            className={`text-[13.5px] font-medium ${
                              selected ? 'text-[#F2EFE9]' : 'text-[#C8CDD3]'
                            }`}
                          >
                            {item.label}
                          </span>
                        </div>

                        <span
                          className={`flex h-[18px] w-[18px] items-center justify-center rounded-full border transition-colors ${
                            selected
                              ? 'border-[#E8B04B] bg-[#E8B04B] text-[#0B0D10]'
                              : 'border-[rgba(255,255,255,0.2)] bg-transparent'
                          }`}
                        >
                          {selected && <Check size={11} weight="bold" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button
                size="lg"
                fullWidth
                onClick={() => {
                  triggerHaptic(10);
                  prepareSuccessAudio();
                  setPhase('processing');
                }}
              >
                Pay ${plan.price}
              </Button>
            </motion.div>
          )}

          {phase === 'processing' && (
            <motion.div
              key="processing"
              initial={{opacity: 0, y: 6}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0}}
              transition={{duration: 0.12, ease: 'easeOut'}}
              className="py-2"
            >
              <div className="space-y-3 rounded-[18px] border border-[rgba(255,255,255,0.07)] bg-[rgba(11,13,16,0.58)] p-4">
                {PROCESSING_STEPS.map((label, idx) => {
                  const completed = idx < activeStep;
                  const current = idx === activeStep;
                  return (
                    <div
                      key={label}
                      className="flex min-h-[38px] items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        {completed ? (
                          <motion.span
                            initial={{scale: 0.6, opacity: 0}}
                            animate={{scale: 1, opacity: 1}}
                            transition={MOTION.springSnappy}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2FD08A] text-[#0B0D10]"
                          >
                            <Check size={13} weight="bold" />
                          </motion.span>
                        ) : current ? (
                          <span className="relative flex h-6 w-6 items-center justify-center">
                            <motion.span
                              animate={prefersReduced ? undefined : {rotate: 360}}
                              transition={{
                                duration: 0.9,
                                repeat: Infinity,
                                ease: 'linear',
                              }}
                              className="h-5 w-5 rounded-full border-[1.75px] border-[rgba(232,176,75,0.22)] border-t-[#E8B04B]"
                            />
                          </span>
                        ) : (
                          <span className="flex h-6 w-6 items-center justify-center">
                            <span className="h-2 w-2 rounded-full bg-[rgba(255,255,255,0.16)]" />
                          </span>
                        )}
                        <span
                          className={`text-[14px] font-medium transition-colors ${
                            completed
                              ? 'text-[#E6FBF1]'
                              : current
                                ? 'text-[#F2EFE9]'
                                : 'text-[#5C626B]'
                          }`}
                        >
                          {label}
                        </span>
                      </div>

                      <span className="font-mono text-[11px] tabular-nums text-[#5C626B]">
                        {completed ? 'Done' : current ? '...' : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {phase === 'success' && (
            <VipSuccessView
              key="success"
              plan={plan}
              onEnterDesk={() => {
                onClose();
                openSignalsAfterUnlock();
              }}
            />
          )}
        </AnimatePresence>
      )}
    </Sheet>
  );
}
