import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function BestCareerMatch({ recommendation, confidence }) {
  const degree = recommendation?.recommended_degree || 'Undergraduate Recommendation';
  const stream = recommendation?.career_stream || recommendation?.stream || 'Class 12 Pathway';
  const reasoning = recommendation?.reasoning || recommendation?.rationale || '';
  const jobRoles = Array.isArray(recommendation?.primary_job_roles)
    ? recommendation.primary_job_roles
    : [];

  const rawConfidence =
    typeof confidence === 'number' && confidence > 0
      ? confidence
      : typeof recommendation?.confidence === 'number' && recommendation.confidence > 0
      ? recommendation.confidence
      : null;

  const confidencePercent = rawConfidence !== null ? Math.round(rawConfidence * 100) : null;

  return (
    <div className="w-full p-6 rounded-xl bg-surface border border-borderMuted shadow-subtle space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-[12px] font-semibold text-accent">Primary recommendation</p>
          <h2 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.025em] text-textPrimary leading-tight">
            {degree}
          </h2>
          <span className="inline-block text-[12px] font-medium text-textSecondary bg-secondary px-2.5 py-0.5 rounded-md">
            {stream}
          </span>
        </div>

        <div className="sm:w-44 p-3.5 rounded-lg bg-surfaceLight border border-borderMuted shrink-0 space-y-2">
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-textSecondary">Match score</span>
            <span className="font-semibold text-textPrimary tabular-nums">
              {confidencePercent !== null ? `${confidencePercent}%` : '—'}
            </span>
          </div>
          <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full"
              style={{ width: confidencePercent !== null ? `${confidencePercent}%` : '0%' }}
            />
          </div>
        </div>
      </div>

      {reasoning && (
        <p className="text-[15px] text-textSecondary leading-relaxed">{reasoning}</p>
      )}

      {jobRoles.length > 0 && (
        <div className="pt-4 border-t border-borderMuted">
          <span className="block text-[12px] font-medium text-textMuted mb-2.5">
            Related roles
          </span>
          <div className="flex flex-wrap gap-2">
            {jobRoles.map((role, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-surfaceLight border border-borderMuted text-[13px] font-medium text-textPrimary"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                <span>{role}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
