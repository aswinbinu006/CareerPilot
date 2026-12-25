import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const PRESETS = [
  { label: 'Public degree', budget: 120000, tuition: 45000, other: 55000, confirmed: 0 },
  { label: 'Private degree', budget: 200000, tuition: 185000, other: 75000, confirmed: 0 },
  { label: 'With confirmed aid', budget: 150000, tuition: 140000, other: 50000, confirmed: 50000 },
];

const inr = (v) => '₹' + v.toLocaleString('en-IN');

export default function FinancialPlanning() {
  const [budget, setBudget] = useState(120000);
  const [tuition, setTuition] = useState(90000);
  const [other, setOther] = useState(40000);
  const [confirmed, setConfirmed] = useState(0);

  const gross = tuition + other;
  const net = Math.max(0, gross - confirmed);
  const gap = net - budget;
  const scaleMax = Math.max(budget, gross, 1);

  const tuitionPct = (tuition / scaleMax) * 100;
  const otherPct = (other / scaleMax) * 100;
  const aidPct = Math.min(gross, confirmed) / scaleMax * 100;
  const budgetMarkerPct = Math.min(100, (budget / scaleMax) * 100);

  return (
    <section className="w-full py-16 sm:py-20 lg:py-24 bg-background border-t border-borderMuted">
      <div className="shell-fluid">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Explanation */}
          <div className="lg:col-span-5 space-y-5">
            <p className="text-[13px] font-semibold text-accent">Financially aware planning</p>
            <h2
              className="font-semibold tracking-[-0.03em] text-textPrimary leading-[1.12]"
              style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.85rem)' }}
            >
              See real annual costs before applying.
            </h2>
            <p className="text-[15px] sm:text-[16px] text-textSecondary leading-[1.65] max-w-[50ch]">
              Include tuition plus housing and living expenses for a single academic year. Subtract only scholarships or aid that are formally confirmed — never pending applications.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setBudget(p.budget);
                    setTuition(p.tuition);
                    setOther(p.other);
                    setConfirmed(p.confirmed);
                  }}
                  className="px-3.5 py-2 rounded-lg text-[13px] font-medium bg-surface hover:bg-accent-light hover:text-accent border border-borderMuted hover:border-accent/40 transition-colors cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="pt-2">
              <Link
                to="/explore"
                className="group inline-flex items-center gap-1.5 text-[14px] font-semibold text-accent hover:underline"
              >
                <span>Calculate privately with no account</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <p className="text-[12px] text-textMuted">
              Illustrative figures only. Confirm actual tuition, hostel fees, and scholarship eligibility directly with each institution.
            </p>
          </div>

          {/* Right Interactive Visualizer */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-surface border border-borderMuted shadow-card space-y-6">
            {/* Summary Readout */}
            <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-borderMuted">
              <div>
                <div className="text-[12px] font-medium text-textMuted mb-1">
                  Net annual cost (minimum ₹0)
                </div>
                <div className="text-[32px] sm:text-[38px] font-bold tracking-[-0.03em] text-textPrimary tabular-nums leading-none">
                  {inr(net)}
                </div>
              </div>
              <div
                className={`px-3.5 py-2 rounded-lg border text-[13px] font-semibold tabular-nums ${
                  gap > 0
                    ? 'bg-warning-light border-warning-border text-warning'
                    : 'bg-accent-light border-accent/25 text-accent'
                }`}
              >
                {gap === 0
                  ? 'Exactly on budget'
                  : gap > 0
                  ? `${inr(gap)} over budget`
                  : `${inr(Math.abs(gap))} left in budget`}
              </div>
            </div>

            {/* Visual Stacked Cost Bar with Budget Line */}
            <div className="space-y-3">
              <div className="relative pt-6">
                <div
                  className="absolute top-0 -translate-x-1/2 text-[11px] font-semibold text-textPrimary whitespace-nowrap tabular-nums"
                  style={{ left: `clamp(52px, ${budgetMarkerPct}%, calc(100% - 52px))` }}
                >
                  Budget {inr(budget)}
                </div>
                <div className="h-5 w-full rounded-lg bg-secondary overflow-hidden flex relative">
                  <div
                    className="h-full bg-accent transition-all duration-300 ease-out"
                    style={{ width: `${tuitionPct}%` }}
                  />
                  <div
                    className="h-full bg-accent-secondary transition-all duration-300 ease-out"
                    style={{ width: `${otherPct}%` }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 w-[2.5px] bg-textPrimary"
                    style={{ left: `${budgetMarkerPct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-textSecondary tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-accent" />
                  Tuition: {inr(tuition)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-accent-secondary" />
                  Housing & other: {inr(other)}
                </span>
                {confirmed > 0 && (
                  <span className="inline-flex items-center gap-1.5 text-accent font-medium">
                    Confirmed aid: −{inr(confirmed)} ({Math.round(aidPct)}%)
                  </span>
                )}
              </div>
            </div>

            {/* Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 pt-2">
              {[
                { label: 'Annual budget', value: budget, set: setBudget, max: 500000, step: 5000 },
                { label: 'Tuition fee / year', value: tuition, set: setTuition, max: 500000, step: 5000 },
                { label: 'Housing & other / year', value: other, set: setOther, max: 250000, step: 5000 },
                { label: 'Confirmed aid / year', value: confirmed, set: setConfirmed, max: 250000, step: 5000 },
              ].map((s) => (
                <label key={s.label} className="block space-y-2">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-textPrimary">{s.label}</span>
                    <span className="font-semibold text-accent tabular-nums">{inr(s.value)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={s.max}
                    step={s.step}
                    value={s.value}
                    onChange={(e) => s.set(Number(e.target.value))}
                    className="emerald-slider"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
