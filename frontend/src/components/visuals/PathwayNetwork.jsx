import React, { useState } from 'react';
import { Target, ShieldAlert, Layers, BookCheck } from 'lucide-react';

const NODES = [
  {
    id: 'inputs',
    title: 'Your answers',
    tag: 'Step 1',
    icon: Target,
    detail: 'Career goal (+4), interest (+3), and favourite subject (+2). Marks, budget, and location are kept separate from preference scoring.',
  },
  {
    id: 'negation',
    title: 'Negation & conflict check',
    tag: 'Step 2',
    icon: ShieldAlert,
    detail: 'Detects phrases like “not”, “avoid”, “hate”, or “instead of” across English, Hindi, and Malayalam clauses so excluded fields are left out of rankings.',
  },
  {
    id: 'ranking',
    title: 'Deterministic scoring',
    tag: 'Step 3',
    icon: Layers,
    detail: 'Scores 27 career paths on a 0–9 keyword rubric. Favourite subjects alone cannot create a recommendation. Ties break alphabetically.',
  },
  {
    id: 'sources',
    title: 'Reviewed references & cost',
    tag: 'Step 4',
    icon: BookCheck,
    detail: 'Each matched field pairs with a practical weekly activity and a reviewed institution/syllabus link. Annual INR cost check runs separately.',
  },
];

/**
 * Interactive SVG Animated Beam workflow diagram (Aceternity / Magic UI inspired).
 * Visualizes CareerPilot's actual v2 deterministic guidance pipeline.
 */
export default function PathwayNetwork() {
  const [activeId, setActiveId] = useState('inputs');
  const active = NODES.find((n) => n.id === activeId) || NODES[0];

  return (
    <div className="space-y-6">
      {/* Desktop connected beam diagram */}
      <div className="relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 40"
          preserveAspectRatio="none"
          className="hidden lg:block w-full h-10 absolute top-11 left-0 pointer-events-none"
        >
          <path
            d="M 120 20 L 880 20"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M 120 20 L 880 20"
            stroke="#34D399"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
            className="animate-beam"
          />
        </svg>

        <div
          role="tablist"
          aria-label="Recommendation pipeline stages"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10"
        >
          {NODES.map((node, idx) => {
            const Icon = node.icon;
            const isActive = node.id === activeId;
            return (
              <button
                key={node.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(node.id)}
                className={`text-left p-5 rounded-lg border border-white/15 text-sm font-medium transition-all duration-200 cursor-pointer flex flex-col gap-3 min-h-[128px] relative z-10 text-white ${
                  isActive
                    ? 'bg-[#082E25] ring-1 ring-emerald-300 shadow-elevated'
                    : 'bg-[#082E25] hover:bg-[#0B392E]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-emerald-400 text-[#062C23]'
                        : 'bg-white/10 text-emerald-300'
                    }`}
                  >
                    <Icon className="w-5 h-5 stroke-[1.9]" />
                  </span>
                  <span className="font-mono text-xs text-emerald-300 tabular-nums">
                    0{idx + 1}
                  </span>
                </div>
                <div>
                  <span className="text-base font-semibold text-white block leading-snug">
                    {node.title}
                  </span>
                  <span className="text-xs text-emerald-100">{node.tag}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Stage Explanation Panel */}
      <div
        key={active.id}
        role="tabpanel"
        className="animate-fade-in rounded-xl border border-white/15 bg-[#041F18]/85 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
      >
        <div className="space-y-1.5 max-w-[68ch]">
          <div className="text-[12px] font-mono font-medium text-emerald-300">
            {active.tag} · {active.title}
          </div>
          <p className="text-sm sm:text-base text-emerald-100 leading-relaxed">
            {active.detail}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0 text-[12px] font-mono">
          {['English', 'हिन्दी', 'മലയാളം'].map((lang) => (
            <span
              key={lang}
              className="px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-emerald-100"
            >
              {lang}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
