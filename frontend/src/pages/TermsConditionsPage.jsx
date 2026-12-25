import React from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

export default function TermsConditionsPage() {
  const sections = [
    { id: 'eligibility', title: '1. Eligibility' },
    { id: 'free-charter', title: '2. Free access' },
    { id: 'user-responsibilities', title: '3. Accuracy of inputs' },
    { id: 'ai-disclaimer', title: '4. Advisory disclaimer' },
    { id: 'intellectual-property', title: '5. Reports and content' },
    { id: 'account-suspension', title: '6. Account security' },
    { id: 'liability', title: '7. Limitation of liability' },
    { id: 'contact', title: '8. Contact' },
  ];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-6 py-12 sm:py-14">
        <div className="max-w-2xl mb-10 pb-6 border-b border-borderMuted space-y-2.5">
          <p className="text-[13px] font-semibold text-accent">Terms</p>
          <h1 className="text-[32px] sm:text-[40px] font-semibold tracking-[-0.03em] text-textPrimary leading-tight">
            Terms & conditions
          </h1>
          <p className="text-[15px] text-textSecondary leading-relaxed">
            Please read these terms before using CareerPilot assessments or saved reports.
          </p>
          <p className="text-[12px] text-textMuted">Last updated: September 2026</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <aside className="lg:col-span-4 lg:sticky lg:top-24 hidden lg:block p-5 rounded-xl bg-surface border border-borderMuted">
            <span className="text-[12px] font-semibold text-textMuted block mb-3">
              On this page
            </span>
            <nav className="space-y-1 text-[13px]">
              {sections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className="w-full text-left py-1.5 text-textSecondary hover:text-textPrimary transition-colors cursor-pointer block truncate"
                >
                  {sec.title}
                </button>
              ))}
            </nav>
          </aside>

          <article className="lg:col-span-8 space-y-9 text-[15px] text-textSecondary leading-[1.7] max-w-[65ch]">
            <section id="eligibility" className="scroll-mt-24 space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">1. Eligibility</h2>
              <p>
                CareerPilot is designed for Class 12 students and recent graduates exploring undergraduate options. Saved accounts are only for users 18 and older. Private exploration is available without an account.
              </p>
            </section>
            <section id="free-charter" className="scroll-mt-24 p-5 rounded-xl bg-accent-light border border-accent/20 space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">2. Free access</h2>
              <p className="text-textPrimary">
                You can use the student assessment and reports without submitting payment details.
              </p>
            </section>
            <section id="user-responsibilities" className="scroll-mt-24 space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">3. Accuracy of inputs</h2>
              <p>
                The comparison depends on your inputs. The preference score measures keyword overlap and makes no prediction about exam results.
              </p>
            </section>
            <section id="ai-disclaimer" className="scroll-mt-24 p-5 rounded-xl bg-surface border border-borderMuted space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">4. Advisory disclaimer</h2>
              <p>
                CareerPilot suggests directions to explore. It cannot guarantee admission or employment.
              </p>
              <p className="text-[14px]">
                Final university cutoffs are determined independently by admission authorities (JoSAA, MCC, CSAS, CLAT Consortium). Verify critical deadlines on official government portals.
              </p>
            </section>
            <section id="intellectual-property" className="scroll-mt-24 space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">5. Reports and content</h2>
              <p>
                Generated reports are provided for your personal educational and family planning use.
              </p>
            </section>
            <section id="account-suspension" className="scroll-mt-24 space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">6. Account security</h2>
              <p>
                Users agree not to scrape, probe, or disrupt the service. Accounts engaging in automated abuse may be suspended.
              </p>
            </section>
            <section id="liability" className="scroll-mt-24 space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">7. Limitation of liability</h2>
              <p>
                To the extent permitted by applicable law, CareerPilot is not liable for decisions resulting from college admissions choices or examination results.
              </p>
            </section>
            <section id="contact" className="scroll-mt-24 pt-6 border-t border-borderMuted space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">8. Contact</h2>
              <p>Contact information is pending verification.</p>
            </section>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
