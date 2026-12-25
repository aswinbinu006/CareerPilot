import React, { useState } from 'react';
import { Plus } from 'lucide-react';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(-1);

  const faqs = [
    {
      q: 'What exactly does CareerPilot do?',
      a: 'It matches your Class 12 stream, interests, and goals against 27 career directions using a transparent 9-point rubric, reviewed public references, and a separate annual cost check.',
    },
    {
      q: 'Who can use CareerPilot?',
      a: 'Class 12 students exploring after-school options across PCM, PCB, Commerce, and Arts & Law. Adult (18+) accounts can save reports; anyone can use Explore Privately with no account.',
    },
    {
      q: 'How are careers recommended?',
      a: 'Deterministic keyword scoring adds +4 for career goal, +3 for interest, and +2 for favourite subject. Negative clauses across English, Hindi, and Malayalam exclude conflicting fields. Marks never lower your fit score.',
    },
    {
      q: 'Does CareerPilot consider education costs?',
      a: 'Yes. Compare one year of tuition and housing against your family budget inside the report calculator or Private Explorer. Only confirmed aid reduces net cost.',
    },
    {
      q: 'Is CareerPilot free to use?',
      a: 'Yes. There are no subscriptions, paid tiers, or payment details required.',
    },
  ];

  return (
    <section id="faq" className="w-full py-12 sm:py-16 bg-background border-b-[1.5px] border-borderStrong">
      <div className="shell-fluid">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <h2
            className="lg:col-span-4 font-serif font-semibold text-textPrimary leading-[1.06] tracking-[-0.025em]"
            style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.25rem)' }}
          >
            A few things you <span className="italic">might wonder.</span>
          </h2>

          <div className="lg:col-span-8 divide-y divide-borderStrong border-t-[1.5px] border-b-[1.5px] border-borderStrong">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `faq-panel-${idx}`;
              const btnId = `faq-button-${idx}`;
              return (
                <div key={faq.q} className="py-4 sm:py-5">
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex((prev) => (prev === idx ? -1 : idx))}
                    className="w-full flex items-center justify-between text-left gap-6 group cursor-pointer min-h-[44px] text-sm font-semibold text-textPrimary"
                  >
                    <span className="text-base font-semibold text-textPrimary group-hover:text-accent transition-colors leading-snug">
                      {faq.q}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-[2px] border-[1.5px] border-borderStrong flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        isOpen ? 'bg-[#2448D8] text-white rotate-45' : 'bg-surface text-textPrimary'
                      }`}
                    >
                      <Plus className="w-4 h-4 stroke-[2.2]" />
                    </span>
                  </button>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className={`grid transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0 mt-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="text-sm text-textSecondary leading-relaxed pr-10 max-w-[65ch]">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
