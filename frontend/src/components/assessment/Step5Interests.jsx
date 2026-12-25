import React from 'react';
import Button from '../common/Button';
import { ArrowRight, Check } from 'lucide-react';

export default function Step5Interests({ data, onChange, onNext }) {
  const quickInterests = [
    'Software engineering & programming',
    'Artificial intelligence & robotics',
    'Biomedical research & laboratory experiments',
    'Financial markets, investing & stocks',
    'UI/UX product design & creative arts',
    'Corporate law & dispute advocacy',
    'Environmental science & renewable energy',
    'Data analytics & mathematical modeling',
    'Public policy & governance',
    'Writing, digital journalism & storytelling',
  ];

  const currentList = data.interests
    ? data.interests.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const toggleInterest = (interest) => {
    const updated = currentList.includes(interest)
      ? currentList.filter((s) => s !== interest)
      : [...currentList, interest];
    onChange('interests', updated.join(', '));
  };

  const isValid = (data.interests && data.interests.trim().length > 3) || currentList.length > 0;

  return (
    <div className="w-full space-y-7">
      <div className="space-y-2">
        <p className="text-[13px] font-semibold text-accent">Step 5</p>
        <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-textPrimary leading-tight">
          What activities hold your attention?
        </h2>
        <p className="text-[15px] text-textSecondary leading-relaxed">
          Select examples or describe what you enjoy doing in your own words. A matching interest adds 3 points.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {quickInterests.map((interest) => {
          const isSelected = currentList.includes(interest);
          return (
            <button
              key={interest}
              type="button"
              onClick={() => toggleInterest(interest)}
              aria-pressed={isSelected}
              className={`p-3.5 rounded-lg text-left text-[13px] border transition-colors flex items-start gap-2.5 cursor-pointer ${
                isSelected
                  ? 'bg-accent-light border-accent text-textPrimary font-medium'
                  : 'bg-surface hover:bg-surfaceLight border-borderMuted text-textSecondary hover:text-textPrimary'
              }`}
            >
              <span
                className={`w-4 h-4 mt-0.5 rounded shrink-0 border flex items-center justify-center ${
                  isSelected
                    ? 'bg-accent border-accent text-white'
                    : 'border-borderStrong text-transparent'
                }`}
              >
                <Check className="w-3 h-3 stroke-[2.5]" />
              </span>
              <span className="leading-snug">{interest}</span>
            </button>
          );
        })}
      </div>

      <div>
        <label className="block text-[13px] font-medium text-textPrimary mb-2">
          In your own words
        </label>
        <textarea
          rows={3}
          value={data.interests || ''}
          onChange={(e) => onChange('interests', e.target.value)}
          placeholder="e.g. Building small web projects in Python, editing documentaries, reading case studies..."
          className="w-full px-4 py-3 rounded-lg bg-surface border border-borderMuted focus:border-accent text-[14px] text-textPrimary placeholder:text-textMuted focus:outline-none resize-none"
        />
      </div>

      <div className="pt-4 border-t border-borderMuted flex justify-end">
        <Button onClick={onNext} disabled={!isValid} size="md" icon={ArrowRight} iconPosition="right">
          Continue
        </Button>
      </div>
    </div>
  );
}
