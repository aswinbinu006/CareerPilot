import React, { useState } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { ChevronDown, Compass, GraduationCap, FileCheck } from 'lucide-react';

export default function SupportPage() {
  const [openCard, setOpenCard] = useState(0);

  const categories = [
    {
      id: 'assessment',
      icon: Compass,
      title: 'Assessment & scoring',
      desc: 'A goal match adds 4 points, an interest adds 3, and a subject adds 2. Each category counts once.',
      articles: [
        'Marks are separate from preference scores.',
        'Retake the assessment to compare different answers.',
        'Try the suggested project before committing.',
      ],
    },
    {
      id: 'admissions',
      icon: GraduationCap,
      title: 'Cutoffs & quotas',
      desc: 'Check the university bulletin for the exact admission year.',
      articles: [
        'Confirm that the course accepts your exam.',
        'Verify domicile requirements separately.',
        'Exclude unconfirmed scholarships from your budget.',
      ],
    },
    {
      id: 'dossier',
      icon: FileCheck,
      title: 'Reports & printing',
      desc: 'Saving reports, exporting PDFs, and managing private links.',
      articles: [
        'Use Print and select Save as PDF.',
        'Sign back in to open recent reports.',
        'Your private link requires your sign-in.',
      ],
    },
  ];

  const popularFaqs = [
    {
      q: 'Is CareerPilot official counseling or an exploration tool?',
      a: 'This is an exploration tool. Admission decisions belong to the institutions and counseling authorities.',
    },
    {
      q: 'How are budgets compared with tuition fees?',
      a: 'Enter the annual costs from the institution in your report. The calculator subtracts confirmed aid and compares the result to your annual budget.',
    },
    {
      q: 'Can I compare options from other streams?',
      a: 'Retake the assessment with other interests and compare the suggested activities. Check each course prerequisite separately.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-6 py-12 sm:py-14 space-y-14">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-[13px] font-semibold text-accent">Support</p>
          <h1 className="text-[32px] sm:text-[42px] font-semibold tracking-[-0.03em] text-textPrimary leading-tight">
            Help & documentation
          </h1>
          <p className="text-[15px] text-textSecondary leading-relaxed">
            How scoring works, how to check official admissions notices, and how to save or export your report.
          </p>
        </div>

        <section>
          <h2 className="text-[20px] font-semibold text-textPrimary mb-5">
            Topics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.id}
                  className="p-6 rounded-xl bg-surface border border-borderMuted flex flex-col justify-between"
                >
                  <div>
                    <span className="w-9 h-9 rounded-lg bg-accent-light text-accent flex items-center justify-center mb-4">
                      <Icon className="w-4 h-4 stroke-[1.9]" />
                    </span>
                    <h3 className="text-[17px] font-semibold text-textPrimary mb-2">
                      {cat.title}
                    </h3>
                    <p className="text-[13px] text-textSecondary leading-relaxed mb-4">
                      {cat.desc}
                    </p>
                  </div>
                  <ul className="space-y-2 text-[13px] text-textPrimary border-t border-borderMuted pt-4">
                    {cat.articles.map((art, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-accent mt-[1px]">•</span>
                        <span>{art}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="text-[20px] font-semibold text-textPrimary mb-5">
            Common questions
          </h2>
          <div className="bg-surface border border-borderMuted rounded-xl divide-y divide-borderMuted px-6">
            {popularFaqs.map((faq, idx) => {
              const isOpen = openCard === idx;
              return (
                <div key={idx} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenCard(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between text-left gap-4 cursor-pointer group"
                  >
                    <span className="text-[16px] font-semibold text-textPrimary group-hover:text-accent transition-colors">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-textMuted shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0 mt-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="text-[14px] text-textSecondary leading-relaxed pr-8">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
