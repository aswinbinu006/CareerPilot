import React, { useState, useRef, useEffect } from 'react';
import SectionHeader from '../common/SectionHeader';
import { Plus, Minus } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);
  const containerRef = useRef(null);

  const faqs = [
    {
      q: 'Which Class 12 education boards and streams are supported?',
      a: 'Choose PCM, PCB, Commerce with or without Maths, or Arts. Check your individual board qualifications against each course bulletin.',
    },
    {
      q: 'How does CareerPilot account for family budgets and state quotas?',
      a: 'Use the report calculator to compare a year of tuition and other costs with your budget. Only confirmed aid reduces the estimate. Verify state quota rules separately.',
    },
    {
      q: 'What happens if a student has low marks or doubts about their stream?',
      a: 'A low mark does not remove a career from the list. Compare your exact percentage with the minimum stated in the programme bulletin.',
    },
    {
      q: 'Is CareerPilot integrated with actual entrance exam dates and NIRF rankings?',
      a: 'Use the official sources on your report for further checks. CareerPilot does not verify current exam dates, cutoffs or rankings.',
    },
    {
      q: 'Is CareerPilot really 100% free for students?',
      a: 'Yes, absolutely. CareerPilot is an open public educational resource built to democratize high-grade academic guidance for Class 12 students across India. There are no paid subscriptions, hidden fees, locked features, or credit card requirements.',
    },
    {
      q: 'Can I print or save my final Career Guidance Report?',
      a: 'Print a saved report from the dashboard or download a JSON copy in Settings. Keep copies privately because older reports can expire.',
    },
  ];

  const toggle = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  // Scroll reveal on viewport entrance
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const items = containerRef.current.querySelectorAll('.faq-item');
      gsap.fromTo(
        items,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 80%',
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="faq" className="w-full py-24 bg-background border-t border-borderMuted">
      <div ref={containerRef} className="max-w-4xl mx-auto px-6">
        <SectionHeader
          tag="Factual Inquiries"
          title="Frequently asked questions."
          description="Straightforward answers about our counseling methodology, data grounding, and student privacy."
          align="left"
          className="mb-3"
        />

        <div className="text-xs font-mono text-textMuted mb-6">
          Last updated: September 2026
        </div>

        <div className="divide-y divide-borderMuted border-y border-borderMuted">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx} className="faq-item py-6 transition-colors duration-200">
                <button
                  onClick={() => toggle(idx)}
                  data-cursor={isOpen ? 'Collapse' : 'Expand'}
                  className="w-full flex items-center justify-between text-left gap-6 group focus:outline-hidden cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="font-serif text-xl sm:text-2xl text-textPrimary group-hover:text-accent transition-colors duration-200">
                    {faq.q}
                  </span>
                  <div
                    className={`w-9 h-9 rounded-full border border-borderMuted flex items-center justify-center transition-all duration-300 group-hover:border-accent/40 ${
                      isOpen
                        ? 'bg-charcoal dark:bg-accent text-white border-charcoal dark:border-accent shadow-xs'
                        : 'bg-surface text-textSecondary hover:bg-surfaceLight'
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="w-4 h-4 stroke-[2]" />
                    ) : (
                      <Plus className="w-4 h-4 stroke-[2]" />
                    )}
                  </div>
                </button>

                {/* Notion-style smooth grid height accordion */}
                <div
                  className={`grid transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen
                      ? 'grid-rows-[1fr] opacity-100 mt-4'
                      : 'grid-rows-[0fr] opacity-0 mt-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="text-textSecondary text-sm sm:text-base leading-relaxed pr-8 pb-2">
                      {faq.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
