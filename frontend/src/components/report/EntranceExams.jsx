import React, { useMemo } from 'react';
import { ExternalLink, Info } from 'lucide-react';
import { parseEntranceExams } from '../../utils/pathwayParser';

export default function EntranceExams({ pathwayData, markdownContent = '', recommendation }) {
  const degree = recommendation?.recommended_degree || '';
  const exams = useMemo(
    () => parseEntranceExams(pathwayData?.entrance_exams_data, markdownContent, degree),
    [pathwayData, markdownContent, degree]
  );

  return (
    <section className="w-full space-y-5">
      <div className="space-y-1">
        <p className="text-[12px] font-semibold text-accent">Entrance exams</p>
        <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-textPrimary">
          Reference examinations
        </h3>
        <p className="text-[14px] text-textSecondary">
          Check dates, eligibility, and syllabi directly on the conducting authority’s portal.
        </p>
      </div>

      {exams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exams.map((exam, idx) => (
            <div
              key={idx}
              className="p-5 rounded-xl bg-surface border border-borderMuted flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-medium text-accent">
                    {exam.conductingBody || 'Conducting authority'}
                  </span>
                  {exam.level && (
                    <span className="px-2 py-0.5 rounded-md bg-secondary text-textSecondary">
                      {exam.level}
                    </span>
                  )}
                </div>

                <h4 className="text-[18px] font-semibold text-textPrimary leading-snug">
                  {exam.name}
                </h4>

                {exam.scope && (
                  <p className="text-[13px] text-textMuted">{exam.scope}</p>
                )}

                {exam.details && (
                  <p className="text-[13px] text-textSecondary leading-relaxed">
                    {exam.details}
                  </p>
                )}
              </div>

              {exam.url && (
                <div className="pt-3 border-t border-borderMuted flex items-center justify-between text-[13px]">
                  <span className="text-textMuted">Official portal</span>
                  <a
                    href={exam.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                  >
                    <span>Visit website</span>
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
            No entrance exams listed for this report.
          </p>
          <p className="text-[13px] text-textSecondary">
            Check the programme bulletin to confirm whether admission uses an entrance test or board merit.
          </p>
        </div>
      )}
    </section>
  );
}
