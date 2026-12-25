import React from 'react';
import Button from '../common/Button';
import { ArrowRight } from 'lucide-react';

export default function Step1Personal({ data, onChange, onNext }) {
  const isValid = data.name && data.name.trim().length >= 2;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isValid) onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-8">
      <div className="space-y-2">
        <p className="text-[13px] font-semibold text-accent">Step 1</p>
        <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-textPrimary leading-tight">
          What should we call you?
        </h2>
        <p className="text-[15px] text-textSecondary leading-relaxed">
          You can use your full name or a nickname. It only appears on your report header.
        </p>
      </div>

      <div>
        <label className="block text-[13px] font-medium text-textPrimary mb-2">
          Full name <span className="text-accent">*</span>
        </label>
        <input
          type="text"
          autoFocus
          value={data.name || ''}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="Enter your full name"
          className="w-full px-4 py-3 rounded-lg bg-surface border border-borderMuted focus:border-accent text-[16px] text-textPrimary placeholder:text-textMuted focus:outline-none transition-colors"
        />
      </div>

      <div className="pt-4 border-t border-borderMuted flex justify-end">
        <Button type="submit" disabled={!isValid} size="md" icon={ArrowRight} iconPosition="right">
          Continue
        </Button>
      </div>
    </form>
  );
}
