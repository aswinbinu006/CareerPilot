import React, { Suspense, lazy } from 'react';
import PathwayNetwork from '../visuals/PathwayNetwork';

const EmeraldShaderCanvas = lazy(() => import('../visuals/EmeraldShaderCanvas'));

export default function ExplainableIntelligence() {
  return (
    <section
      id="intelligence"
      className="relative w-full py-16 sm:py-22 lg:py-24 bg-[#062C23] text-white overflow-hidden"
    >
      <Suspense
        fallback={
          <div aria-hidden="true" className="absolute inset-0 bg-[#062C23] grid-texture-dark" />
        }
      >
        <EmeraldShaderCanvas />
      </Suspense>

      <div className="shell-fluid relative z-10 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-[13px] font-semibold text-emerald-300">
              Explainable scoring architecture
            </p>
            <h2
              className="font-semibold tracking-[-0.03em] text-white leading-[1.1]"
              style={{ fontSize: 'clamp(1.85rem, 3.3vw, 3rem)' }}
            >
              Every suggestion can be traced back to your words.
            </h2>
            <p className="text-[15px] sm:text-[17px] text-emerald-100/85 leading-[1.6] max-w-[62ch]">
              The active CareerPilot engine uses deterministic keyword and negation rules across 27 paths and reviewed public references — not a black-box prediction model.
            </p>
          </div>

          <div className="lg:col-span-5 lg:text-right">
            <div className="inline-flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl bg-white/[0.06] border border-white/15 text-left text-[13px]">
              <div>
                <div className="font-semibold text-white">Local rules by default</div>
                <div className="text-emerald-100/75 text-[12px]">
                  Your assessment answers are not sent to external AI providers.
                </div>
              </div>
            </div>
          </div>
        </div>

        <PathwayNetwork />

        {/* Honest summary strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-[13px]">
          {[
            {
              title: 'What it measures',
              text: 'Keyword overlap between your stated goals, interests, and favourite subjects.',
            },
            {
              title: 'What it keeps separate',
              text: 'Board marks, family budget, and location constraints are compared independently.',
            },
            {
              title: 'What it never claims',
              text: 'No prediction of admission cutoffs, exam ranks, or future salary outcomes.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-xl bg-white/[0.04] border border-white/12 space-y-1"
            >
              <div className="font-semibold text-emerald-200">{item.title}</div>
              <p className="text-emerald-100/80 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
