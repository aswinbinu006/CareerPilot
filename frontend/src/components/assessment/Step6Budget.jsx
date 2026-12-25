import React from 'react';
import Button from '../common/Button';
import { ArrowRight, Check } from 'lucide-react';

export default function Step6Budget({ data, onChange, onNext }) {
  const tiers = [
    {
      id: 'Under INR 1 Lakh per year',
      title: 'Under ₹1 Lakh / year',
      subtitle: 'Below ₹1,00,000',
      desc: 'Tuition only. Compare living costs and confirmed aid in your report.',
    },
    {
      id: 'INR 1 to 3 Lakhs per year',
      title: '₹1 – 3 Lakhs / year',
      subtitle: '₹1,00,000 to ₹3,00,000',
      desc: 'Tuition only. Compare living costs and confirmed aid in your report.',
    },
    {
      id: 'INR 3 to 6 Lakhs per year',
      title: '₹3 – 6 Lakhs / year',
      subtitle: '₹3,00,000 to ₹6,00,000',
      desc: 'Tuition only. Compare living costs and confirmed aid in your report.',
    },
    {
      id: 'Above INR 6 Lakhs per year',
      title: 'Above ₹6 Lakhs / year',
      subtitle: 'Above ₹6,00,000',
      desc: 'Tuition only. Compare living costs and confirmed aid in your report.',
    },
  ];

  const selected = data.budget || '';

  return (
    <div className="w-full space-y-7">
      <div className="space-y-2">
        <p className="text-[13px] font-semibold text-accent">Step 6</p>
        <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-textPrimary leading-tight">
          What is your annual tuition budget?
        </h2>
        <p className="text-[15px] text-textSecondary leading-relaxed">
          Use this range as a reference note. Your report includes an exact calculator for annual costs.
        </p>
      </div>

      <div className="space-y-2.5">
        {tiers.map((item) => {
          const isCurrent = selected === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange('budget', item.id)}
              aria-pressed={isCurrent}
              className={`w-full p-4 rounded-xl text-left border transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer active:scale-[0.99] ${
                isCurrent
                  ? 'bg-accent-light border-accent'
                  : 'bg-surface hover:bg-surfaceLight border-borderMuted hover:border-borderStrong'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-baseline gap-2.5 mb-0.5">
                  <span className="text-[16px] font-semibold text-textPrimary tabular-nums">
                    {item.title}
                  </span>
                  <span className="text-[12px] text-textMuted tabular-nums">
                    {item.subtitle}
                  </span>
                </div>
                <p className="text-[13px] text-textSecondary">{item.desc}</p>
              </div>

              <span
                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                  isCurrent
                    ? 'bg-accent border-accent text-white'
                    : 'border-borderStrong text-transparent'
                }`}
              >
                <Check className="w-3 h-3 stroke-[2.5]" />
              </span>
            </button>
          );
        })}
      </div>

      <div className="pt-4 border-t border-borderMuted flex justify-end">
        <Button onClick={onNext} disabled={!selected} size="md" icon={ArrowRight} iconPosition="right">
          Continue
        </Button>
      </div>
    </div>
  );
}
