import React from 'react';

export default function WhyThisFits({ recommendation, markdownContent = '' }) {
  const extractWhyFitsSection = (text) => {
    if (!text) return '';
    const match = text.match(/##\s*Why This Fits You([\s\S]*?)(?=##|$)/i);
    return match && match[1] ? match[1].trim() : '';
  };

  const whyFitsMarkdown = extractWhyFitsSection(markdownContent);
  const reasoning = recommendation?.reasoning || recommendation?.rationale || '';

  return (
    <section className="w-full p-6 rounded-xl bg-surface border border-borderMuted shadow-subtle space-y-4">
      <div className="space-y-1">
        <p className="text-[12px] font-semibold text-accent">Reasoning</p>
        <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-textPrimary">
          Why this pathway fits
        </h3>
      </div>

      {whyFitsMarkdown ? (
        <div className="text-[15px] leading-relaxed text-textSecondary whitespace-pre-line">
          {whyFitsMarkdown}
        </div>
      ) : reasoning ? (
        <p className="text-[15px] leading-relaxed text-textSecondary">{reasoning}</p>
      ) : (
        <p className="text-[14px] text-textMuted">
          No separate rationale was recorded for this legacy report.
        </p>
      )}

      {recommendation?.career_stream && (
        <div className="pt-4 border-t border-borderMuted grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
          <div className="p-3.5 rounded-lg bg-surfaceLight border border-borderMuted">
            <span className="text-textMuted block text-[12px] mb-0.5">Stream</span>
            <span className="font-medium text-textPrimary">{recommendation.career_stream}</span>
          </div>
          {recommendation?.recommended_degree && (
            <div className="p-3.5 rounded-lg bg-surfaceLight border border-borderMuted">
              <span className="text-textMuted block text-[12px] mb-0.5">Target degree</span>
              <span className="font-medium text-textPrimary">
                {recommendation.recommended_degree}
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
