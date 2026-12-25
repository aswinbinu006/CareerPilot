import React from 'react';
import { Compass, Layers, ShieldCheck, BookOpen, IndianRupee } from 'lucide-react';
import { useScrollStagger } from '../../hooks/useGSAPReveal';

export default function FloatingTrendCards() {
  const containerRef = useScrollStagger('[data-reveal]', { y: 14, stagger: 0.06, duration: 0.5 });

  const capabilities = [
    {
      icon: Layers,
      value: '4 academic streams',
      detail: 'PCM, PCB, Commerce, and Arts & Law',
    },
    {
      icon: Compass,
      value: '27 career directions',
      detail: 'From software and medicine to law and design',
    },
    {
      icon: ShieldCheck,
      value: '9-point rubric',
      detail: 'Every matched phrase and weight is shown',
    },
    {
      icon: BookOpen,
      value: '27 reviewed sources',
      detail: 'Public syllabus and institution references',
    },
    {
      icon: IndianRupee,
      value: 'Annual cost check',
      detail: 'Compare tuition, housing, and confirmed aid',
    },
  ];

  return (
    <section className="w-full border-y border-borderMuted bg-surface no-print">
      <div ref={containerRef} className="shell-fluid">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-borderMuted">
          {capabilities.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.value}
                data-reveal
                className="py-5 sm:py-6 px-0 sm:px-5 first:sm:pl-0 last:sm:pr-0 flex items-start gap-3"
              >
                <span className="w-8 h-8 rounded-lg bg-accent-light text-accent flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4 stroke-[1.9]" />
                </span>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-textPrimary leading-snug">
                    {item.value}
                  </div>
                  <p className="text-[12px] sm:text-[13px] text-textSecondary leading-snug mt-0.5">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
