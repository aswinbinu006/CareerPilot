import React from 'react';
import Button from '../common/Button';
import { ArrowRight } from 'lucide-react';

export default function Step3Marks({ data, onChange, onNext }) {
  const quickMarks = ['90% and above', '80% – 89%', '70% – 79%', '60% – 69%', 'Awaiting Results'];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (data.marks && data.marks.trim()) onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-7">
      <div className="space-y-2">
        <p className="text-[13px] font-semibold text-accent">Step 3</p>
        <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-textPrimary leading-tight">
          What are your Class 12 marks?
        </h2>
        <p className="text-[15px] text-textSecondary leading-relaxed">
          Enter an exact percentage for course comparisons, or pick a range if results are pending. Marks never lower your preference score.
        </p>
      </div>

      <div>
        <label className="block text-[13px] font-medium text-textPrimary mb-2">
          Percentage or estimated score <span className="text-accent">*</span>
        </label>
        <input
          type="text"
          autoFocus
          value={data.marks || ''}
          onChange={(e) => onChange('marks', e.target.value)}
          placeholder="e.g. 88% or 450/500"
          className="w-full px-4 py-3 rounded-lg bg-surface border border-borderMuted focus:border-accent text-[16px] text-textPrimary placeholder:text-textMuted focus:outline-none tabular-nums transition-colors"
        />
      </div>

      <div>
        <span className="block text-[13px] font-medium text-textSecondary mb-2.5">
          Quick select
        </span>
        <div className="flex flex-wrap gap-2">
          {quickMarks.map((val) => {
            const active = data.marks === val;
            return (
              <button
                key={val}
                type="button"
                onClick={() => onChange('marks', val)}
                aria-pressed={active}
                className={`px-3.5 py-2 rounded-lg text-[13px] font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-accent-light text-accent border-accent'
                    : 'bg-surface hover:bg-surfaceLight border-borderMuted text-textSecondary hover:text-textPrimary'
                }`}
              >
                {val}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-borderMuted flex justify-end">
        <Button
          type="submit"
          disabled={!data.marks || !data.marks.trim()}
          size="md"
          icon={ArrowRight}
          iconPosition="right"
        >
          Continue
        </Button>
      </div>
    </form>
  );
}
