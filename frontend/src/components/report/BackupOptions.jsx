import React, { useMemo } from 'react';
import { extractBackupFromMarkdown } from '../../utils/pathwayParser';

export default function BackupOptions({ recommendation, markdownContent = '' }) {
  const mdBackups = useMemo(() => extractBackupFromMarkdown(markdownContent), [markdownContent]);
  const rawBackups = Array.isArray(recommendation?.backup_degrees)
    ? recommendation.backup_degrees
    : [];

  const backups = useMemo(() => {
    if (mdBackups.length > 0) return mdBackups;
    return rawBackups.map((deg) => ({
      title: deg,
      desc: 'Parallel option for lateral eligibility and postgraduate admissions.',
    }));
  }, [mdBackups, rawBackups]);

  if (backups.length === 0) return null;

  return (
    <section className="w-full p-6 rounded-xl bg-surface border border-borderMuted shadow-subtle space-y-4">
      <div className="space-y-1">
        <p className="text-[12px] font-semibold text-accent">Alternatives</p>
        <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-textPrimary">
          Backup pathways
        </h3>
        <p className="text-[14px] text-textSecondary max-w-[60ch]">
          If cutoffs or interests shift, these parallel options keep similar doors open.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {backups.map((deg, idx) => (
          <div
            key={idx}
            className="p-4 rounded-lg bg-surfaceLight border border-borderMuted flex items-start gap-3"
          >
            <span className="font-mono text-[12px] font-medium text-accent tabular-nums pt-0.5 shrink-0">
              0{idx + 1}
            </span>
            <div>
              <h4 className="text-[15px] font-semibold text-textPrimary mb-1">
                {deg.title}
              </h4>
              <p className="text-[13px] text-textSecondary leading-relaxed">{deg.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
