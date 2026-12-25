import React, { useMemo } from 'react';
import { ExternalLink, Info } from 'lucide-react';
import { parseScholarships } from '../../utils/pathwayParser';

export default function ScholarshipsList({ pathwayData, markdownContent = '', recommendation = null }) {
  const scholarships = useMemo(
    () =>
      parseScholarships(
        pathwayData?.scholarships_data,
        markdownContent,
        recommendation?.recommended_degree || ''
      ),
    [pathwayData, markdownContent, recommendation]
  );

  return (
    <section className="w-full space-y-5">
      <div className="space-y-1">
        <p className="text-[12px] font-semibold text-accent">Financial aid</p>
        <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-textPrimary">
          Scholarships to research
        </h3>
        <p className="text-[14px] text-textSecondary">
          Only subtract aid from your annual budget once it is formally confirmed.
        </p>
      </div>

      {scholarships.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scholarships.map((sch, idx) => (
            <div
              key={idx}
              className="p-5 rounded-xl bg-surface border border-borderMuted flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="px-2 py-0.5 rounded-md bg-accent-light text-accent font-medium tabular-nums">
                    {sch.amount || 'Grant details on portal'}
                  </span>
                  <span className="text-textMuted truncate">{sch.provider}</span>
                </div>

                <h4 className="text-[18px] font-semibold text-textPrimary leading-snug">
                  {sch.title}
                </h4>

                {sch.points && sch.points.length > 0 ? (
                  <ul className="space-y-1.5 text-[13px] text-textSecondary">
                    {sch.points.map((point, pIdx) => {
                      const parts = point.split(':');
                      const title = parts.length > 1 ? parts[0].trim() : '';
                      const text = parts.length > 1 ? parts.slice(1).join(':').trim() : point;
                      return (
                        <li key={pIdx} className="flex items-start gap-2 leading-relaxed">
                          <span className="w-1 h-1 rounded-full bg-accent mt-2 shrink-0" />
                          <span>
                            {title && <strong className="text-textPrimary font-medium mr-1">{title}:</strong>}
                            {text}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  sch.details && (
                    <p className="text-[13px] text-textSecondary leading-relaxed">{sch.details}</p>
                  )
                )}

                {sch.explanation && (
                  <p className="p-3 rounded-lg bg-surfaceLight border border-borderMuted text-[13px] text-textSecondary leading-relaxed">
                    {sch.explanation}
                  </p>
                )}

                {sch.howToApply && (
                  <p className="text-[12px] text-textMuted">{sch.howToApply}</p>
                )}
              </div>

              {sch.url && (
                <div className="pt-3 border-t border-borderMuted flex items-center justify-end text-[13px]">
                  <a
                    href={sch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                  >
                    <span>Official portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="p-8 rounded-xl bg-surface border border-dashed border-borderStrong text-center space-y-2">
          <Info className="w-5 h-5 text-textMuted mx-auto" />
          <p className="text-[15px] font-semibold text-textPrimary">
            No scholarships listed for this session.
          </p>
          <p className="text-[13px] text-textSecondary">
            Check the National Scholarship Portal (NSP) directly for current schemes.
          </p>
        </div>
      )}
    </section>
  );
}
