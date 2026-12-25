import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, ExternalLink, ArrowRight } from 'lucide-react';

const inr = (v) => '₹' + v.toLocaleString('en-IN');

const MODULES = [
  {
    id: 'assessment',
    num: '01',
    tab: 'Assessment',
    title: 'Discover Yourself',
    summary: 'Structured 8-step intake covering stream, marks, subjects, interests, goals, and budget. Marks never lower fit.',
  },
  {
    id: 'matches',
    num: '02',
    tab: 'Career Matches',
    title: 'Explore Your Options',
    summary: 'Up to three ranked directions from 27 paths, paired with reviewed public references and starter tasks.',
  },
  {
    id: 'reasoning',
    num: '03',
    tab: 'Reasoning',
    title: 'Understand Your Match',
    summary: 'Every suggestion traces to matched phrases and detects negative clauses across English, Hindi, and Malayalam.',
  },
  {
    id: 'costs',
    num: '04',
    tab: 'Education Costs',
    title: 'Plan Realistically',
    summary: 'Compare annual tuition and housing against your budget. Only confirmed scholarships reduce net cost.',
  },
];

export default function WhyCareerPilot() {
  const [activeId, setActiveId] = useState('reasoning');
  const [negate, setNegate] = useState(false);
  const [tuition, setTuition] = useState(90000);

  const active = MODULES.find((m) => m.id === activeId) || MODULES[0];
  const budget = 120000;
  const housing = 40000;
  const gap = tuition + housing - budget;

  return (
    <section
      id="intelligence"
      data-tour="capabilities"
      className="w-full py-12 sm:py-16 bg-surface border-b-[1.5px] border-borderStrong"
    >
      <div className="shell-fluid">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8 pb-5 border-b-[1.5px] border-borderStrong">
          <h2
            className="font-serif font-semibold text-textPrimary leading-[1.06] tracking-[-0.025em]"
            style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.5rem)' }}
          >
            More than a <span className="italic">career quiz.</span>
          </h2>
          <Link
            to="/demo"
            className="inline-flex items-center gap-1.5 text-sm font-mono font-semibold text-accent hover:underline shrink-0"
          >
            <span>Open full sample report</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Integrated Asymmetric Editorial Feature Spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Clean Editorial Contents Index */}
          <div
            role="tablist"
            aria-label="Career intelligence capabilities"
            className="lg:col-span-5 divide-y divide-borderMuted border-b border-borderMuted lg:border-b-0"
          >
            {MODULES.map((mod) => {
              const isSelected = mod.id === activeId;
              return (
                <button
                  key={mod.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(mod.id)}
                  className={`w-full text-left py-4 px-3.5 transition-colors cursor-pointer flex items-start gap-4 border-l-[3px] ${
                    isSelected
                      ? 'border-[#2448D8] bg-secondary/75'
                      : 'border-transparent hover:bg-secondary/40'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-bold pt-1.5 shrink-0 ${
                      isSelected ? 'text-accent' : 'text-textMuted'
                    }`}
                  >
                    {mod.num}
                  </span>
                  <div className="space-y-1">
                    <span className="font-serif font-semibold text-[22px] text-textPrimary block leading-tight">
                      {mod.title}
                    </span>
                    <span className="text-sm text-textSecondary leading-snug block">
                      {mod.summary}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Live Demonstration Surface (clean ink dividers, no nested box clutter) */}
          <div className="lg:col-span-7 border-t-[2px] border-b-[2px] border-borderStrong bg-background p-6 sm:p-8 min-h-[280px] flex flex-col justify-between">
            <div key={active.id} className="space-y-5 animate-fade-in">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-borderMuted flex-wrap">
                <span className="font-mono text-xs font-semibold text-accent">
                  {active.num} · {active.tab}
                </span>
                <span className="font-mono text-xs text-textMuted">Illustrative sample</span>
              </div>

              {active.id === 'assessment' && (
                <div className="space-y-4">
                  <h3 className="font-serif font-semibold text-[26px] text-textPrimary leading-tight">
                    Structured scoring without bias against marks.
                  </h3>
                  <div className="grid grid-cols-3 gap-3 pt-1">
                    {[
                      { label: 'Career goal', pts: '+4', bg: 'bg-[#2448D8] text-white' },
                      { label: 'Interest', pts: '+3', bg: 'bg-[#F4C430] text-[#171717]' },
                      { label: 'Subject', pts: '+2', bg: 'bg-surface text-textPrimary' },
                    ].map((item) => (
                      <div key={item.label} className={`p-4 border-[1.5px] border-borderStrong ${item.bg}`}>
                        <div className="font-mono text-2xl font-bold tabular-nums">{item.pts}</div>
                        <div className="text-xs font-medium mt-1">{item.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {active.id === 'matches' && (
                <div className="space-y-3">
                  <h3 className="font-serif font-semibold text-[26px] text-textPrimary leading-tight">
                    Ranked options linked to official bulletins.
                  </h3>
                  <div className="divide-y divide-borderMuted border-t border-b border-borderMuted">
                    {[
                      { name: 'Software development', stream: 'PCM', color: '#2448D8', source: 'IGNOU · BCA syllabus' },
                      { name: 'Clinical medicine', stream: 'PCB', color: '#397D54', source: 'NTA · NEET UG' },
                      { name: 'Accounting & auditing', stream: 'Commerce', color: '#F4C430', source: 'ICAI · Foundation' },
                    ].map((row) => (
                      <div key={row.name} className="py-3.5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-2.5 h-7 border border-borderStrong shrink-0"
                            style={{ backgroundColor: row.color }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <div className="font-serif font-semibold text-lg text-textPrimary truncate">
                              {row.name}
                            </div>
                            <div className="font-mono text-xs text-textMuted inline-flex items-center gap-1">
                              {row.source}
                              <ExternalLink className="w-3 h-3" />
                            </div>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-semibold text-textSecondary shrink-0">
                          {row.stream}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {active.id === 'reasoning' && (
                <div className="space-y-4">
                  <h3 className="font-serif font-semibold text-[26px] text-textPrimary leading-tight">
                    Every match has a reason — and respects exclusions.
                  </h3>
                  <div className="border-t border-b border-borderMuted py-4 space-y-3">
                    <label className="flex items-center justify-between gap-3 cursor-pointer">
                      <span className="font-mono text-sm text-textPrimary">
                        Simulate adding “avoid bedside care”
                      </span>
                      <input
                        type="checkbox"
                        checked={negate}
                        onChange={(e) => setNegate(e.target.checked)}
                      />
                    </label>
                    <div className="pt-3 border-t border-borderMuted flex items-center justify-between gap-3 text-sm">
                      {negate ? (
                        <span className="inline-flex items-center gap-2 font-semibold text-[#B9363E]">
                          <X className="w-4 h-4 stroke-[2.5]" />
                          Nursing excluded from ranking (conflict flagged)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 font-semibold text-[#397D54]">
                          <Check className="w-4 h-4 stroke-[2.5]" />
                          “patient care” matched · +3 pts
                        </span>
                      )}
                      <span className="font-mono text-xs text-textMuted">EN · HI · ML</span>
                    </div>
                  </div>
                </div>
              )}

              {active.id === 'costs' && (
                <div className="space-y-4">
                  <h3 className="font-serif font-semibold text-[26px] text-textPrimary leading-tight">
                    Annual INR checks separate from interest scoring.
                  </h3>
                  <div className="border-t border-b border-borderMuted py-4 space-y-4 tabular-nums">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm text-textSecondary">
                        Tuition: <strong className="font-mono text-textPrimary">{inr(tuition)}</strong>
                      </span>
                      <span
                        className={`px-2 py-0.5 border border-borderStrong font-mono text-xs font-semibold ${
                          gap > 0 ? 'bg-[#FDF4D1] text-[#8C6400]' : 'bg-[#E9EDFC] text-[#1E3BB8]'
                        }`}
                      >
                        {gap === 0 ? 'On budget' : gap > 0 ? `${inr(gap)} over` : `${inr(Math.abs(gap))} left`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20000}
                      max={200000}
                      step={5000}
                      value={tuition}
                      onChange={(e) => setTuition(Number(e.target.value))}
                      aria-label="Illustrative annual tuition fee"
                      className="cobalt-slider"
                    />
                    <div className="flex justify-between font-mono text-xs text-textMuted">
                      <span>+ ₹40,000 housing · vs ₹1,20,000 budget</span>
                      <Link to="/explore" className="text-accent font-semibold hover:underline">
                        Open calculator
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-5 mt-6 border-t border-borderMuted flex items-center justify-between gap-3 text-xs font-mono text-textMuted">
              <span>Deterministic local rules · No fabricated AI claims</span>
              <Link to="/assessment" className="text-accent font-semibold hover:underline">
                Start your intake →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
