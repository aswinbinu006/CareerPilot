import React from 'react';
import Button from '../common/Button';
import { ArrowRight, Check } from 'lucide-react';

export default function Step7Location({ data, onChange, onNext }) {
  const commonLocations = [
    'Open to Relocate Anywhere in India',
    'Bengaluru / Karnataka',
    'Delhi NCR (New Delhi, Noida, Gurugram)',
    'Mumbai / Pune / Maharashtra',
    'Chennai / Tamil Nadu',
    'Hyderabad / Telangana',
    'Kolkata / Eastern India',
    'North / Central India (Jaipur, Lucknow, Chandigarh)',
  ];

  const selected = data.preferred_location || '';

  return (
    <div className="w-full space-y-7">
      <div className="space-y-2">
        <p className="text-[13px] font-semibold text-accent">Step 7</p>
        <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-textPrimary leading-tight">
          Where would you prefer to study?
        </h2>
        <p className="text-[15px] text-textSecondary leading-relaxed">
          Saved as a planning note on your report. Verify state domicile rules directly with each institution.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {commonLocations.map((loc) => {
          const isSelected = selected === loc;
          return (
            <button
              key={loc}
              type="button"
              onClick={() => onChange('preferred_location', loc)}
              aria-pressed={isSelected}
              className={`p-3.5 rounded-lg text-left text-[13px] border transition-colors flex items-center gap-2.5 cursor-pointer ${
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
              <span className="leading-snug">{loc}</span>
            </button>
          );
        })}
      </div>

      <div>
        <label className="block text-[13px] font-medium text-textPrimary mb-2">
          Or enter a city or state
        </label>
        <input
          type="text"
          value={data.preferred_location || ''}
          onChange={(e) => onChange('preferred_location', e.target.value)}
          placeholder="e.g. Chandigarh, Ahmedabad, or Jaipur"
          className="w-full px-4 py-2.5 rounded-lg bg-surface border border-borderMuted focus:border-accent text-[14px] text-textPrimary placeholder:text-textMuted focus:outline-none"
        />
      </div>

      <div className="pt-4 border-t border-borderMuted flex justify-end">
        <Button
          onClick={onNext}
          disabled={!selected.trim()}
          size="md"
          icon={ArrowRight}
          iconPosition="right"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
