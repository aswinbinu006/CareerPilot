import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function ProgressStepper({
  currentStep,
  totalSteps = 8,
  onBack,
  stepTitle,
}) {
  const progressPercent = Math.round((currentStep / totalSteps) * 100);

  return (
    <div className="w-full bg-surface border-b border-borderMuted sticky top-16 z-20">
      <div className="max-w-2xl mx-auto px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        <div className="w-20">
          {currentStep > 1 && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-textSecondary hover:text-textPrimary transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          )}
        </div>

        <div className="text-center min-w-0">
          <div className="text-[12px] text-textMuted tabular-nums">
            Step {currentStep} of {totalSteps}
            {stepTitle ? ` · ${stepTitle}` : ''}
          </div>
        </div>

        <div className="w-20 text-right">
          <span className="text-[12px] font-medium text-textSecondary tabular-nums">
            {progressPercent}%
          </span>
        </div>
      </div>

      <div className="h-[2px] w-full bg-secondary overflow-hidden">
        <div
          className="h-full bg-accent transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
