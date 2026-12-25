import React from 'react';
import { ExternalLink } from 'lucide-react';

const messages = {
  historical: 'Older or expired information found. Check the current admission cycle.',
  conflicting: 'Sources disagree. Confirm the details directly with the institution.',
  unsupported: 'No matching source supports the proposed result. Details withheld.',
  unavailable: 'No usable search results. Check the issuing authority’s current notice.',
  example: 'Offline example only. Check whether it applies to your programme.',
  unverified: 'Search links only. Confirm dates, eligibility and costs before applying.',
};

export default function ResearchSources({ pathway }) {
  return (
    <section className="rounded-xl border border-borderMuted bg-surface p-6 space-y-5 shadow-subtle">
      <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-textPrimary">
        Admissions and funding
      </h2>
      <div className="divide-y divide-borderMuted">
        {Object.entries({
          entrance_exams: 'Entrance exams',
          colleges: 'Colleges',
          scholarships: 'Scholarships',
        }).map(([key, heading]) => {
          const status = pathway?.research_status?.[key];
          const rows = pathway?.[key + '_data'];
          return (
            <div key={key} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
              <h3 className="text-[15px] font-semibold text-textPrimary">{heading}</h3>
              <p className="text-[14px] text-textSecondary">
                {messages[status] ||
                  'This older report has no source checks. Confirm details independently.'}
              </p>
              {Array.isArray(rows) &&
                rows.map((item, i) => {
                  if (!item || item.verification_status !== status) return null;
                  if (status === 'example') {
                    return (
                      <p key={i} className="text-[13px] text-textMuted">
                        Example only · {item.title}
                      </p>
                    );
                  }
                  if (status !== 'unverified' || !/^https:\/\//i.test(item.url)) return null;
                  return (
                    <a
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-accent hover:underline break-words mr-4"
                      key={i}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{item.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  );
                })}
            </div>
          );
        })}
      </div>
    </section>
  );
}
