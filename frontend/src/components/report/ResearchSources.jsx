import React from 'react';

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
    <section className="rounded-3xl border border-borderMuted bg-surface p-6 space-y-5">
      <h2 className="font-serif text-2xl text-textPrimary">Admissions and funding</h2>
      {Object.entries({ entrance_exams: 'Entrance exams', colleges: 'Colleges', scholarships: 'Scholarships' })
        .map(([key, heading]) => {
          const status = pathway?.research_status?.[key];
          const rows = pathway?.[key + '_data'];
          return (
            <div key={key}>
              <h3 className="font-semibold text-textPrimary">{heading}</h3>
              <p className="text-textSecondary">{messages[status] || 'This older report has no source checks. Confirm details independently.'}</p>
              {Array.isArray(rows) && rows.map((item, i) => {
                if (!item || item.verification_status !== status) return null;
                if (status === 'example') return <p key={i}>Example only · {item.title}</p>;
                if (status !== 'unverified' || !/^https:\/\//i.test(item.url)) return null;
                return (
                  <a className="block underline break-words text-accent" key={i}
                    href={item.url} target="_blank" rel="noopener noreferrer">{item.title}</a>
                );
              })}
            </div>
          );
        })}
    </section>
  );
}
