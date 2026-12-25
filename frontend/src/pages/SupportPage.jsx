import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { HelpCircle, Mail, Phone, MessageSquare, ChevronDown, BookOpen, Compass, GraduationCap, FileCheck } from 'lucide-react';
import gsap from 'gsap';

export default function SupportPage() {
  const [openCard, setOpenCard] = useState(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !containerRef.current) return;

    gsap.fromTo(
      containerRef.current,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }
    );
  }, []);

  const categories = [
    {
      id: 'assessment',
      icon: Compass,
      title: 'Assessment & Stream Matching',
      desc: 'A goal match adds four points, interest three and subject two. Each category counts once.',
      articles: [
        'Marks are separate from preference scores.',
        'Retake your assessment to change the answers.',
        'Try a project before committing to a direction.',
      ],
    },
    {
      id: 'admissions',
      icon: GraduationCap,
      title: 'University Cutoffs & State Quotas',
      desc: 'Use the university bulletin for the exact admission year.',
      articles: [
        'Check that the course accepts your exam.',
        'Verify domicile requirements separately.',
        'Exclude unconfirmed scholarships from your budget.',
      ],
    },
    {
      id: 'dossier',
      icon: FileCheck,
      title: 'Dossier Storage & A4 Export',
      desc: 'Saving reports, printing high-resolution summaries, and sharing with mentors.',
      articles: [
        'Use Print and select Save as PDF.',
        'Sign back in to open recent reports.',
        'Your private link requires your sign-in.',
      ],
    },
  ];

  const popularFaqs = [
    {
      q: 'Is CareerPilot official counseling or an advisory recommendation?',
      a: 'This is an exploration tool. Admission decisions belong to the institutions and counselling authorities.',
    },
    {
      q: 'How are family budgets mapped against college tuition fees?',
      a: 'Enter the annual costs from the institution in your report. The calculator subtracts confirmed aid and compares the result to your annual budget.',
    },
    {
      q: 'Can I test parallel backup degrees in other streams?',
      a: 'Retake the assessment with other interests and compare the suggested activities. Check each course prerequisite separately.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />

      <main ref={containerRef} className="flex-1 max-w-6xl w-full mx-auto px-6 py-14">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-borderMuted text-xs font-mono text-accent mb-4">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>ADVISORY SUPPORT KNOWLEDGE BASE</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl text-textPrimary mb-4">
            How can our advisory board assist you?
          </h1>
          <p className="text-sm sm:text-base text-textSecondary leading-relaxed">
            Find guidance on your assessment, saved reports and cost calculations.
          </p>
        </div>

        {/* Knowledge Categories */}
        <div className="mb-16">
          <h2 className="font-serif text-2xl sm:text-3xl text-textPrimary mb-6">
            Help Documentation by Topic
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.id}
                  className="p-6 rounded-2xl bg-surface border border-borderMuted hover:border-accent/40 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-9 h-9 rounded-lg bg-background border border-borderMuted flex items-center justify-center text-accent mb-4">
                      <Icon className="w-5 h-5 stroke-[1.75]" />
                    </div>
                    <h3 className="font-serif text-xl text-textPrimary mb-2">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-textSecondary leading-relaxed mb-4">
                      {cat.desc}
                    </p>
                  </div>
                  <ul className="space-y-2 text-xs font-mono text-accent border-t border-borderMuted/60 pt-4">
                    {cat.articles.map((art, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span>&bull;</span>
                        <span className="break-words">{art}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* Expandable Popular Questions */}
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl text-textPrimary mb-6">
            Frequently Referenced Solutions
          </h2>
          <div className="divide-y divide-borderMuted border-y border-borderMuted">
            {popularFaqs.map((faq, idx) => {
              const isOpen = openCard === idx;
              return (
                <div key={idx} className="py-5">
                  <button
                    onClick={() => setOpenCard(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between text-left gap-4 cursor-pointer group"
                  >
                    <span className="font-serif text-xl text-textPrimary group-hover:text-accent transition-colors">
                      {faq.q}
                    </span>
                    <div
                      className={`w-7 h-7 rounded-full border border-borderMuted flex items-center justify-center text-textSecondary transition-transform duration-200 ${
                        isOpen ? 'rotate-180 bg-surface' : ''
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm text-textSecondary leading-relaxed pr-8 animate-fade-in">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
