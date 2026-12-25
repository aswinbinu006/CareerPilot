import React from 'react';
import { Check } from 'lucide-react';
import { SkeletonRecommendationCard } from '../common/Skeleton';

/**
 * Honest indeterminate processing state paired with result-shaped skeletons.
 * Never fabricates progress percentages or simulated agent logs.
 */
export default function AgentStoryteller({ studentName, isCompleted }) {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <section
        role="status"
        aria-live="polite"
        aria-busy={!isCompleted}
        className="p-6 sm:p-7 rounded-2xl bg-surface border border-borderMuted shadow-card flex flex-col sm:flex-row sm:items-center gap-4"
      >
        {isCompleted ? (
          <div className="w-11 h-11 rounded-xl bg-accent-light text-accent flex items-center justify-center shrink-0">
            <Check className="w-5 h-5 stroke-[2.2]" />
          </div>
        ) : (
          <div className="w-11 h-11 rounded-xl bg-accent-light flex items-center justify-center shrink-0">
            <span className="w-5 h-5 rounded-full border-2 border-accent/25 border-t-accent motion-safe:animate-spin" />
          </div>
        )}
        <div className="space-y-1">
          <h1 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em] text-textPrimary">
            {isCompleted ? 'Your report is ready' : 'Evaluating your assessment responses'}
          </h1>
          <p className="text-[14px] text-textSecondary leading-relaxed">
            {isCompleted
              ? 'Opening your saved report...'
              : `${studentName}, comparing your answers across 27 career directions and attaching reviewed references. Your submitted answers are preserved.`}
          </p>
        </div>
      </section>

      {!isCompleted && <SkeletonRecommendationCard count={2} />}
    </div>
  );
}
