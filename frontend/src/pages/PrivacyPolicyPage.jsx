import React, { useEffect, useRef } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { Shield, ArrowUpRight, Lock, CheckCircle2 } from 'lucide-react';
import gsap from 'gsap';

export default function PrivacyPolicyPage() {
  const containerRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !containerRef.current) return;

    gsap.fromTo(
      containerRef.current,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }
    );
  }, []);

  const sections = [
    { id: 'information-collected', title: '1. Information We Collect' },
    { id: 'academic-information', title: '2. Academic & Stream Records' },
    { id: 'assessment-data', title: '3. Advisory Assessment Telemetry' },
    { id: 'cookies-tracking', title: '4. Essential Cookies & Local State' },
    { id: 'data-storage', title: '5. Data Persistence & Cryptography' },
    { id: 'third-party', title: '6. Third-Party Search & LLM Grounding' },
    { id: 'user-rights', title: '7. Student & Parental Rights' },
    { id: 'contact', title: '8. Data Governance Contact' },
  ];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />

      <main ref={containerRef} className="flex-1 max-w-7xl w-full mx-auto px-6 py-14">
        {/* Header */}
        <div className="max-w-3xl mb-12 pb-8 border-b border-borderMuted">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-borderMuted text-xs font-mono text-accent mb-4">
            <Shield className="w-3.5 h-3.5" />
            <span>STUDENT PRIVACY</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl text-textPrimary leading-tight mb-4">
            Privacy Policy & Data Ethics
          </h1>
          <p className="text-textSecondary text-sm sm:text-base leading-relaxed">
            This page describes how the current application handles student information.
          </p>
          <div className="mt-4 text-xs font-mono text-textMuted">
            Review pending before public release
          </div>
        </div>

        {/* Layout with Sticky Table of Contents */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Sticky Table of Contents */}
          <aside className="lg:col-span-4 sticky top-28 hidden lg:block p-6 rounded-2xl bg-surface border border-borderMuted">
            <span className="text-xs font-mono uppercase tracking-widest text-textSecondary block mb-4">
              Table of Contents
            </span>
            <nav className="space-y-2 text-xs font-mono">
              {sections.map((sec) => (
                <button
                  key={sec.id}
                  onClick={() => scrollToSection(sec.id)}
                  className="w-full text-left py-1 text-textSecondary hover:text-accent hover:translate-x-1 transition-all cursor-pointer block truncate"
                >
                  {sec.title}
                </button>
              ))}
            </nav>
            <div className="mt-6 pt-6 border-t border-borderMuted/80 text-[11px] text-textMuted leading-normal">
              If you are under 18, review these details with a parent or guardian before sharing information.
            </div>
          </aside>

          {/* Policy Clauses */}
          <article className="lg:col-span-8 space-y-12 text-sm sm:text-base text-textSecondary leading-relaxed font-sans">
            <section id="information-collected" className="scroll-mt-28">
              <h2 className="font-serif text-2xl sm:text-3xl text-textPrimary mb-3">
                1. Information We Collect
              </h2>
              <p className="mb-3">
                Accounts store your name, email and a password hash. Avoid including identity documents or payment details in your answers.
              </p>
            </section>

            <section id="academic-information" className="scroll-mt-28">
              <h2 className="font-serif text-2xl sm:text-3xl text-textPrimary mb-3">
                2. Academic & Stream Records
              </h2>
              <p className="mb-3">
                Assessments use the information you provide, including marks, interests, career goals, location preferences and budget.
              </p>
            </section>

            <section id="assessment-data" className="scroll-mt-28">
              <h2 className="font-serif text-2xl sm:text-3xl text-textPrimary mb-3">
                3. Advisory Assessment Telemetry
              </h2>
              <p className="mb-3">
                The application saves assessment details, recommendations, reports and related processing records. Mentor conversations are also saved.
              </p>
            </section>

            <section id="cookies-tracking" className="scroll-mt-28">
              <h2 className="font-serif text-2xl sm:text-3xl text-textPrimary mb-3">
                4. Essential Cookies & Local State
              </h2>
              <p className="mb-3">
                The browser uses session storage for sign-in and assessment data. Sign out on shared devices and remove any downloaded copies.
              </p>
            </section>

            <section id="data-storage" className="scroll-mt-28">
              <h2 className="font-serif text-2xl sm:text-3xl text-textPrimary mb-3">
                5. Data Persistence & Cryptography
              </h2>
              <p className="mb-3">
                The backend stores account and assessment records in SQLite. Encryption at rest and transport protections depend on the deployment.
              </p>
            </section>

            <section id="third-party" className="scroll-mt-28">
              <h2 className="font-serif text-2xl sm:text-3xl text-textPrimary mb-3">
                6. Third-Party Search & LLM Grounding
              </h2>
              <p className="mb-3">
                When enabled, Groq and Tavily can receive model prompts or search queries derived from your inputs. Avoid entering sensitive personal details in free text.
              </p>
            </section>

            <section id="user-rights" className="scroll-mt-28">
              <h2 className="font-serif text-2xl sm:text-3xl text-textPrimary mb-3">
                7. Student & Parental Rights
              </h2>
              <p className="mb-3">
                In Settings you can update your academic profile, download a JSON copy of your profile, reports and mentor messages, or delete your account. Deletion covers linked records in the active database. Backup retention and external provider records are separate.
              </p>
            </section>

            <section id="contact" className="scroll-mt-28 pt-6 border-t border-borderMuted">
              <h2 className="font-serif text-2xl sm:text-3xl text-textPrimary mb-3">
                8. Data Governance Contact
              </h2>
              <p className="mb-4">
                A verified privacy contact is pending. Use Settings for available account controls. Do not send sensitive information to unverified addresses.
              </p>
            </section>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
