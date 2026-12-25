import React from 'react';
import Button from '../common/Button';
import { ArrowRight, Check } from 'lucide-react';

export default function Step2Stream({ data, onChange, onNext }) {
  const streams = [
    {
      id: 'PCM (Physics, Chemistry, Maths)',
      title: 'PCM',
      subtitle: 'Physics, Chemistry, Mathematics',
      desc: 'Engineering, computing, physical sciences, and architecture.',
    },
    {
      id: 'PCB (Physics, Chemistry, Biology)',
      title: 'PCB',
      subtitle: 'Physics, Chemistry, Biology',
      desc: 'Medicine, biotechnology, pharmacy, and healthcare.',
    },
    {
      id: 'Commerce with Maths',
      title: 'Commerce with Maths',
      subtitle: 'Accountancy, Economics, Applied Maths',
      desc: 'Finance, actuarial science, CA, economics, and management.',
    },
    {
      id: 'Commerce without Maths',
      title: 'Commerce',
      subtitle: 'Accountancy, Business Studies, Economics',
      desc: 'Business management, corporate law, accounting, and banking.',
    },
    {
      id: 'Arts / Humanities',
      title: 'Arts & Humanities',
      subtitle: 'Psychology, Literature, Sociology, History',
      desc: 'Law, design, journalism, public policy, and social sciences.',
    },
  ];

  const selected = data.stream || '';

  return (
    <div className="w-full space-y-7">
      <div className="space-y-2">
        <p className="text-[13px] font-semibold text-accent">Step 2</p>
        <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-textPrimary leading-tight">
          Which Class 12 stream did you pursue?
        </h2>
        <p className="text-[15px] text-textSecondary leading-relaxed">
          This helps frame relevant degrees and reference exams on your report.
        </p>
      </div>

      <div className="space-y-2.5">
        {streams.map((item) => {
          const isCurrent = selected === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange('stream', item.id)}
              aria-pressed={isCurrent}
              className={`w-full p-4 rounded-xl text-left border transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer active:scale-[0.99] ${
                isCurrent
                  ? 'bg-accent-light border-accent'
                  : 'bg-surface hover:bg-surfaceLight border-borderMuted hover:border-borderStrong'
              }`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-2 mb-0.5">
                  <span className="text-[15px] font-semibold text-textPrimary">
                    {item.title}
                  </span>
                  <span className="text-[13px] text-textMuted">
                    {item.subtitle}
                  </span>
                </div>
                <p className="text-[13px] text-textSecondary leading-relaxed">
                  {item.desc}
                </p>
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
