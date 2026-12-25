import React, { useState, useMemo } from 'react';
import { Award, MapPin, IndianRupee, ExternalLink, Info } from 'lucide-react';
import { parseColleges } from '../../utils/pathwayParser';

export default function CollegesList({ pathwayData, markdownContent = '', recommendation = null }) {
  const [activeTab, setActiveTab] = useState('all');

  const { colleges, feeTiers, rawSources } = useMemo(() => {
    return parseColleges(
      pathwayData?.colleges_data,
      markdownContent,
      recommendation?.recommended_degree || ''
    );
  }, [pathwayData, markdownContent, recommendation]);

  const isGovtType = (type = '') => {
    const t = type.toLowerCase();
    return t.includes('govt') || t.includes('government') || t.includes('public');
  };

  const isPrivateType = (type = '') => {
    const t = type.toLowerCase();
    return t.includes('private') || t.includes('deemed');
  };

  const filteredColleges = useMemo(() => {
    if (activeTab === 'govt') return colleges.filter((c) => isGovtType(c.type));
    if (activeTab === 'private') return colleges.filter((c) => isPrivateType(c.type));
    return colleges;
  }, [colleges, activeTab]);

  const govtCount = colleges.filter((c) => isGovtType(c.type)).length;
  const privateCount = colleges.filter((c) => isPrivateType(c.type)).length;

  return (
    <section className="w-full space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[12px] font-semibold text-accent">Institutions</p>
          <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-textPrimary">
            Colleges and fee tiers
          </h3>
          <p className="text-[14px] text-textSecondary">
            Confirm current tuition, rankings, and admission criteria directly with each institution.
          </p>
        </div>

        {colleges.length > 2 && (
          <div className="inline-flex p-1 bg-secondary border border-borderMuted rounded-lg text-[13px] font-medium self-start sm:self-end">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                activeTab === 'all' ? 'bg-surface text-textPrimary shadow-subtle' : 'text-textSecondary hover:text-textPrimary'
              }`}
            >
              All ({colleges.length})
            </button>
            {govtCount > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('govt')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  activeTab === 'govt' ? 'bg-surface text-textPrimary shadow-subtle' : 'text-textSecondary hover:text-textPrimary'
                }`}
              >
                Public ({govtCount})
              </button>
            )}
            {privateCount > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('private')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  activeTab === 'private' ? 'bg-surface text-textPrimary shadow-subtle' : 'text-textSecondary hover:text-textPrimary'
                }`}
              >
                Private ({privateCount})
              </button>
            )}
          </div>
        )}
      </div>

      {feeTiers.length > 0 && (
        <div className="p-5 rounded-xl bg-surface border border-borderMuted space-y-3">
          <div className="text-[13px] font-semibold text-textPrimary">Fee tier overview</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {feeTiers.map((tier, idx) => (
              <div key={idx} className="p-3.5 rounded-lg bg-surfaceLight border border-borderMuted space-y-2">
                <span className="text-[13px] font-semibold text-accent tabular-nums">{tier.range}</span>
                <div className="flex flex-wrap gap-1.5">
                  {tier.colleges.slice(0, 4).map((colName, cIdx) => (
                    <span
                      key={cIdx}
                      className="text-[12px] px-2 py-0.5 rounded-md bg-surface text-textSecondary border border-borderMuted"
                    >
                      {colName}
                    </span>
                  ))}
                  {tier.colleges.length > 4 && (
                    <span className="text-[12px] text-textMuted self-center">
                      +{tier.colleges.length - 4} more
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {filteredColleges.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredColleges.map((college, idx) => (
            <div
              key={idx}
              className="p-5 rounded-xl bg-surface border border-borderMuted flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="px-2 py-0.5 rounded-md bg-secondary text-textSecondary font-medium">
                    {college.type}
                  </span>
                  {college.rank && (
                    <span className="inline-flex items-center gap-1 font-medium text-accent">
                      <Award className="w-3.5 h-3.5" />
                      {college.rank}
                    </span>
                  )}
                </div>

                <h4 className="text-[18px] font-semibold text-textPrimary leading-snug">
                  {college.name}
                </h4>

                <div className="grid grid-cols-2 gap-2.5 text-[13px]">
                  <div className="p-2.5 rounded-lg bg-surfaceLight border border-borderMuted flex items-center gap-2 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-textMuted shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-[11px] text-textMuted">Location</span>
                      <span className="font-medium text-textPrimary truncate block">{college.location}</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-surfaceLight border border-borderMuted flex items-center gap-2 min-w-0">
                    <IndianRupee className="w-3.5 h-3.5 text-textMuted shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-[11px] text-textMuted">Est. tuition</span>
                      <span className="font-medium text-textPrimary truncate block tabular-nums">{college.fee}</span>
                    </div>
                  </div>
                </div>

                {college.points && college.points.length > 0 && (
                  <ul className="space-y-1.5 text-[13px] text-textSecondary">
                    {college.points.map((point, pIdx) => {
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
                )}

                {college.explanation && (
                  <p className="p-3 rounded-lg bg-accent-light border border-accent/20 text-[13px] text-textSecondary leading-relaxed">
                    {college.explanation}
                  </p>
                )}
              </div>

              {college.url && (
                <div className="pt-3 border-t border-borderMuted flex items-center justify-end text-[13px]">
                  <a
                    href={college.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                  >
                    <span>Institution website</span>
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
            No institutions matched this filter.
          </p>
          <p className="text-[13px] text-textSecondary">
            Switch back to All to see available reference entries.
          </p>
        </div>
      )}

      {rawSources.length > 0 && (
        <div className="p-4 rounded-lg bg-surfaceLight border border-borderMuted text-[13px] text-textSecondary flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="font-medium text-textPrimary">Reference links:</span>
          {rawSources.map((s, idx) => (
            <a
              key={idx}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline inline-flex items-center gap-1"
            >
              <span>{s.title || `Source ${idx + 1}`}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
