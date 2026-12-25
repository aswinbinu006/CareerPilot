import React from 'react';
import Button from '../common/Button';
import { ArrowRight, Check } from 'lucide-react';

export default function Step8Goals({ data, onChange, onSubmit, isSubmitting }) {
  const [consent, setConsent] = React.useState(false);

  const commonGoals = [
    'Work at a premier technology company or build an AI startup',
    'Pursue clinical medical practice or specialized biomedical research',
    'Join an investment bank, consulting firm or become a Chartered Accountant',
    'Lead digital product design, creative direction or launch an agency',
    'Clear the UPSC Civil Services / State Administrative Examination',
    'Conduct scientific research, academia or pursue global Masters/Ph.D.',
  ];

  const isValid = data.career_goals && data.career_goals.trim().length >= 5;

  return (
    <div className="w-full space-y-7">
      <div className="space-y-2">
        <p className="text-[13px] font-semibold text-accent">Step 8</p>
        <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-textPrimary leading-tight">
          What kind of work do you want to aim for?
        </h2>
        <p className="text-[15px] text-textSecondary leading-relaxed">
          Describe a field or role in plain words. A matching goal adds 4 points to your preference ranking.
        </p>
      </div>

      <div>
        <label className="block text-[13px] font-medium text-textPrimary mb-2">
          Your goals <span className="text-accent">*</span>
        </label>
        <textarea
          rows={4}
          value={data.career_goals || ''}
          onChange={(e) => onChange('career_goals', e.target.value)}
          placeholder="e.g. Develop software products, practice clinical medicine, work in corporate finance..."
          className="w-full px-4 py-3 rounded-lg bg-surface border border-borderMuted focus:border-accent text-[15px] text-textPrimary placeholder:text-textMuted focus:outline-none resize-none"
        />
      </div>

      <div>
        <span className="block text-[13px] font-medium text-textSecondary mb-2.5">
          Common examples
        </span>
        <div className="space-y-2">
          {commonGoals.map((goal) => {
            const isSelected = data.career_goals === goal;
            return (
              <button
                key={goal}
                type="button"
                onClick={() => onChange('career_goals', goal)}
                aria-pressed={isSelected}
                className={`w-full text-left p-3 rounded-lg text-[13px] border transition-colors flex items-center gap-2.5 cursor-pointer ${
                  isSelected
                    ? 'bg-accent-light border-accent text-textPrimary font-medium'
                    : 'bg-surface hover:bg-surfaceLight border-borderMuted text-textSecondary hover:text-textPrimary'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full shrink-0 border flex items-center justify-center ${
                    isSelected
                      ? 'bg-accent border-accent text-white'
                      : 'border-borderStrong text-transparent'
                  }`}
                >
                  <Check className="w-2.5 h-2.5 stroke-[2.5]" />
                </span>
                <span>{goal}</span>
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex items-start gap-3 p-4 rounded-lg bg-surfaceLight border border-borderMuted text-[14px] text-textPrimary leading-relaxed cursor-pointer">
        <input
          type="checkbox"
          className="mt-1 shrink-0"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
        />
        <span>I am 18 or older and agree to save my answers and report in my own account.</span>
      </label>

      <div className="pt-4 border-t border-borderMuted flex justify-end">
        <Button
          onClick={() => onSubmit(consent)}
          disabled={!consent || !isValid || isSubmitting}
          size="lg"
          variant="primary"
          icon={ArrowRight}
          iconPosition="right"
        >
          {isSubmitting ? 'Preparing report...' : 'Generate Career Dossier'}
        </Button>
      </div>
    </div>
  );
}
