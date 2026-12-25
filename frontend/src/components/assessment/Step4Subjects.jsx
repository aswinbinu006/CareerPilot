import React, { useState } from 'react';
import Button from '../common/Button';
import { ArrowRight, Plus, X, Check } from 'lucide-react';

export default function Step4Subjects({ data, onChange, onNext }) {
  const commonSubjects = [
    'Mathematics',
    'Physics',
    'Computer Science',
    'Chemistry',
    'Biology',
    'Accountancy',
    'Economics',
    'Business Studies',
    'English Literature',
    'Psychology',
    'Sociology',
    'Applied Mathematics',
    'Political Science',
  ];

  const currentList = data.favorite_subjects
    ? data.favorite_subjects.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const [customInput, setCustomInput] = useState('');

  const toggleSubject = (subject) => {
    const updated = currentList.includes(subject)
      ? currentList.filter((s) => s !== subject)
      : [...currentList, subject];
    onChange('favorite_subjects', updated.join(', '));
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    const val = customInput.trim();
    if (val && !currentList.includes(val)) {
      onChange('favorite_subjects', [...currentList, val].join(', '));
      setCustomInput('');
    }
  };

  const isValid = currentList.length > 0;

  return (
    <div className="w-full space-y-7">
      <div className="space-y-2">
        <p className="text-[13px] font-semibold text-accent">Step 4</p>
        <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-textPrimary leading-tight">
          Which subjects did you enjoy most?
        </h2>
        <p className="text-[15px] text-textSecondary leading-relaxed">
          Select at least one subject. A matching subject adds 2 points toward a direction.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {commonSubjects.map((sub) => {
          const isSelected = currentList.includes(sub);
          return (
            <button
              key={sub}
              type="button"
              onClick={() => toggleSubject(sub)}
              aria-pressed={isSelected}
              className={`px-3.5 py-2 rounded-lg text-[14px] font-medium border transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                isSelected
                  ? 'bg-accent text-white border-accent'
                  : 'bg-surface hover:bg-surfaceLight text-textPrimary border-borderMuted hover:border-borderStrong'
              }`}
            >
              {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
              <span>{sub}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddCustom(e)}
          placeholder="Add another subject (e.g. Informatics Practices)"
          className="flex-1 px-4 py-2.5 rounded-lg bg-surface border border-borderMuted focus:border-accent text-[14px] text-textPrimary placeholder:text-textMuted focus:outline-none"
        />
        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={handleAddCustom}
          disabled={!customInput.trim()}
          icon={Plus}
        >
          Add
        </Button>
      </div>

      {currentList.length > 0 && (
        <div className="p-4 rounded-xl bg-surfaceLight border border-borderMuted">
          <span className="text-[12px] font-medium text-textMuted block mb-2.5">
            Selected ({currentList.length})
          </span>
          <div className="flex flex-wrap gap-2">
            {currentList.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface border border-borderMuted text-[13px] font-medium text-textPrimary"
              >
                {item}
                <button
                  type="button"
                  onClick={() => toggleSubject(item)}
                  aria-label={`Remove ${item}`}
                  className="text-textMuted hover:text-danger cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="pt-4 border-t border-borderMuted flex justify-end">
        <Button onClick={onNext} disabled={!isValid} size="md" icon={ArrowRight} iconPosition="right">
          Continue
        </Button>
      </div>
    </div>
  );
}
