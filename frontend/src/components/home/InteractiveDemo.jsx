import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, AlertTriangle, Check } from 'lucide-react';
import { useSlidingIndicator } from '../../hooks/useGSAPReveal';

const SAMPLE_SCENARIOS = {
  software: {
    label: 'Software',
    goal: 'Build software products',
    interest: 'programming and web apps',
    subject: 'Computer Science',
    matched: 'Software development',
    conflictLabel: 'Add “avoid debugging”',
    conflictTerm: 'Software development',
    reasons: [
      { field: 'career goal', term: '“software”', pts: 4 },
      { field: 'interest', term: '“programming”', pts: 3 },
      { field: 'favourite subject', term: '“computer science”', pts: 2 },
    ],
    exercise: 'Build a small revision planner. Compare the time you enjoy spending on debugging with designing screens.',
    source: { label: 'IGNOU · BCA (BCS-053)', url: 'https://www.ignou.ac.in/schools/programme/bca_new', reviewed: '2026-12-25' },
  },
  data: {
    label: 'Data Analytics',
    goal: 'Work in data science',
    interest: 'statistics and data charts',
    subject: 'Mathematics',
    matched: 'Data analytics',
    conflictLabel: 'Add “not statistics”',
    conflictTerm: 'Data analytics',
    reasons: [
      { field: 'career goal', term: '“data science”', pts: 4 },
      { field: 'interest', term: '“statistics”', pts: 3 },
      { field: 'favourite subject', term: '“mathematics”', pts: 2 },
    ],
    exercise: 'Plot a public dataset, explain one trend, and identify a possible confounder.',
    source: { label: 'IIT Madras · Statistics for Data Science I', url: 'https://study.iitm.ac.in/ds/course_pages/BSMA1002.html', reviewed: '2026-12-25' },
  },
  design: {
    label: 'Interaction Design',
    goal: 'Product design & UX',
    interest: 'prototyping and user research',
    subject: 'Design',
    matched: 'Interaction design',
    conflictLabel: 'Add “hate prototyping”',
    conflictTerm: 'Interaction design',
    reasons: [
      { field: 'career goal', term: '“product design”', pts: 4 },
      { field: 'interest', term: '“prototyping”', pts: 3 },
      { field: 'favourite subject', term: '“design”', pts: 2 },
    ],
    exercise: 'Prototype an accessible form and watch a volunteer try it. Compare usability testing with coding.',
    source: { label: 'NID · Interaction Design', url: 'https://www.nid.edu/academics/programmes/master-of-design-mdes/interaction-design-mdes.html', reviewed: '2026-12-25' },
  },
  medicine: {
    label: 'Medicine',
    goal: 'Clinical medicine',
    interest: 'patient care',
    subject: 'Biology',
    matched: 'Clinical medicine',
    conflictLabel: 'Add “avoid patient care”',
    conflictTerm: 'Clinical medicine',
    reasons: [
      { field: 'career goal', term: '“clinical medicine”', pts: 4 },
      { field: 'interest', term: '“patient care”', pts: 3 },
      { field: 'favourite subject', term: '“biology”', pts: 2 },
    ],
    exercise: 'Compare patient-facing work with research. Ask a clinician about supervision and typical duties.',
    source: { label: 'NTA · NEET UG (2026)', url: 'https://neet.nta.nic.in/about-department/introduction/', reviewed: '2026-12-25' },
  },
};

export default function InteractiveDemo() {
  const [scenarioKey, setScenarioKey] = useState('software');
  const [includeGoal, setIncludeGoal] = useState(true);
  const [includeInterest, setIncludeInterest] = useState(true);
  const [includeSubject, setIncludeSubject] = useState(true);
  const [simulateConflict, setSimulateConflict] = useState(false);

  const { containerRef: tabRef, register, indicatorStyle } = useSlidingIndicator(scenarioKey);
  const scenario = SAMPLE_SCENARIOS[scenarioKey];

  const activeReasons = useMemo(() => {
    const list = [];
    if (includeGoal) list.push(scenario.reasons[0]);
    if (includeInterest) list.push(scenario.reasons[1]);
    if (includeSubject) list.push(scenario.reasons[2]);
    return list;
  }, [scenario, includeGoal, includeInterest, includeSubject]);

  const hasNonSubjectSignal = includeGoal || includeInterest;
  const totalPoints = simulateConflict || !hasNonSubjectSignal
    ? 0
    : activeReasons.reduce((sum, r) => sum + r.pts, 0);

  return (
    <section className="w-full py-16 sm:py-20 lg:py-24 bg-secondary/50 border-y border-borderMuted">
      <div className="shell-fluid">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-[13px] font-semibold text-accent mb-2">Interactive walkthrough</p>
            <h2
              className="font-semibold tracking-[-0.03em] text-textPrimary leading-[1.12] mb-2.5"
              style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.85rem)' }}
            >
              Test how CareerPilot scores your answers.
            </h2>
            <p className="text-[15px] text-textSecondary leading-relaxed">
              Toggle inputs or add a conflict phrase to see the exact deterministic rule engine behaviour. Demonstration data only.
            </p>
          </div>

          {/* Gliding Profile Switcher */}
          <div
            ref={tabRef}
            role="tablist"
            aria-label="Choose demonstration scenario"
            className="relative inline-flex items-center p-1 rounded-lg bg-surface border border-borderMuted self-start lg:self-end overflow-x-auto max-w-full"
          >
            <span
              aria-hidden="true"
              className="absolute top-1 bottom-1 rounded-md bg-accent transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: indicatorStyle.opacity,
                left: indicatorStyle.left,
                width: indicatorStyle.width,
              }}
            />
            {Object.entries(SAMPLE_SCENARIOS).map(([key, item]) => {
              const active = scenarioKey === key;
              return (
                <button
                  key={key}
                  ref={register(key)}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setScenarioKey(key);
                    setSimulateConflict(false);
                  }}
                  className={`relative z-10 px-3.5 py-2 rounded-md text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active ? 'text-white font-semibold' : 'text-textSecondary hover:text-textPrimary'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full-Width Interactive Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Student Input Toggles */}
          <div className="lg:col-span-5 p-6 sm:p-7 rounded-2xl bg-surface border border-borderMuted shadow-subtle space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="text-[13px] font-semibold text-textPrimary pb-3 border-b border-borderMuted">
                1. Toggle sample inputs
              </div>

              {[
                {
                  checked: includeGoal,
                  toggle: () => setIncludeGoal((v) => !v),
                  label: 'Career goal (+4)',
                  value: scenario.goal,
                },
                {
                  checked: includeInterest,
                  toggle: () => setIncludeInterest((v) => !v),
                  label: 'Interest (+3)',
                  value: scenario.interest,
                },
                {
                  checked: includeSubject,
                  toggle: () => setIncludeSubject((v) => !v),
                  label: 'Favourite subject (+2)',
                  value: scenario.subject,
                },
              ].map((ctrl) => (
                <label
                  key={ctrl.label}
                  className={`flex items-start justify-between gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                    ctrl.checked
                      ? 'bg-accent-light/70 border-accent/40'
                      : 'bg-surfaceLight border-borderMuted hover:border-borderStrong'
                  }`}
                >
                  <div>
                    <div className="text-[12px] font-semibold text-accent">{ctrl.label}</div>
                    <div className="text-[14px] font-medium text-textPrimary mt-0.5">{ctrl.value}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={ctrl.checked}
                    onChange={ctrl.toggle}
                    className="mt-1 shrink-0"
                  />
                </label>
              ))}

              <label
                className={`flex items-start justify-between gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                  simulateConflict
                    ? 'bg-warning-light border-warning-border'
                    : 'bg-surfaceLight border-borderMuted hover:border-borderStrong'
                }`}
              >
                <div>
                  <div className="text-[12px] font-semibold text-warning">Conflict test</div>
                  <div className="text-[14px] font-medium text-textPrimary mt-0.5">
                    {scenario.conflictLabel}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={simulateConflict}
                  onChange={(e) => setSimulateConflict(e.target.checked)}
                  className="mt-1 shrink-0"
                />
              </label>
            </div>

            <div className="pt-4 border-t border-borderMuted flex items-center justify-between text-[13px]">
              <span className="text-textMuted">Mirrors backend rules</span>
              <Link
                to="/explore"
                className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
              >
                <span>Open full explorer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right: Live Ranked Output */}
          <div
            aria-live="polite"
            className="lg:col-span-7 p-6 sm:p-7 rounded-2xl bg-surface border border-borderMuted shadow-subtle flex flex-col justify-between space-y-5"
          >
            <div className="space-y-5">
              <div className="text-[13px] font-semibold text-textPrimary pb-3 border-b border-borderMuted flex items-center justify-between">
                <span>2. Resulting output</span>
                <span className="font-mono text-[12px] text-textMuted">Deterministic · 0–9 scale</span>
              </div>

              {simulateConflict ? (
                <div className="animate-fade-in p-5 rounded-xl bg-warning-light border border-warning-border space-y-2">
                  <div className="flex items-center gap-2 text-warning font-semibold text-[15px]">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Excluded due to conflicting preference</span>
                  </div>
                  <p className="text-[14px] text-textPrimary leading-relaxed">
                    Because your input contains a negation clause targeting <strong>{scenario.conflictTerm}</strong>, CareerPilot removes it from the ranking and asks a clarifying question instead of forcing a match.
                  </p>
                </div>
              ) : !hasNonSubjectSignal ? (
                <div className="animate-fade-in p-5 rounded-xl bg-surfaceLight border border-borderMuted space-y-2">
                  <div className="font-semibold text-[15px] text-textPrimary">
                    Too little information to rank
                  </div>
                  <p className="text-[14px] text-textSecondary leading-relaxed">
                    By design, a favourite subject alone cannot create a recommendation. Turn on a goal or interest to see a ranked result.
                  </p>
                </div>
              ) : (
                <div key={`${scenarioKey}-${totalPoints}`} className="animate-fade-in space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-[12px] text-textMuted mb-1">Ranked direction</div>
                      <h3 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.025em] text-textPrimary">
                        {scenario.matched}
                      </h3>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[30px] font-bold text-accent tabular-nums leading-none">
                        {totalPoints}
                        <span className="text-[16px] text-textMuted font-medium"> / 9</span>
                      </div>
                      <div className="w-24 h-2 bg-secondary rounded-full overflow-hidden mt-2">
                        <div
                          className="h-full bg-accent-secondary rounded-full animate-bar-fill"
                          style={{ width: `${Math.round((totalPoints / 9) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-[14px]">
                    {activeReasons.map((r) => (
                      <div
                        key={r.field}
                        className="flex items-center justify-between gap-3 py-2 px-3.5 rounded-lg bg-surfaceLight border border-borderMuted"
                      >
                        <span className="text-textSecondary">
                          <span className="font-medium text-textPrimary">{r.field}</span> matched {r.term}
                        </span>
                        <span className="font-semibold text-accent tabular-nums">+{r.pts}</span>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-xl bg-accent-light border border-accent/20 flex items-start gap-2.5 text-[14px] text-textPrimary">
                    <Check className="w-4 h-4 text-accent stroke-[2.2] shrink-0 mt-1" />
                    <div>
                      <strong className="font-semibold">Try this week: </strong>
                      {scenario.exercise}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-borderMuted flex flex-wrap items-center justify-between gap-3 text-[13px]">
              <a
                href={scenario.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
              >
                <span>{scenario.source.label}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <span className="text-textMuted text-[12px]">Reviewed {scenario.source.reviewed}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
