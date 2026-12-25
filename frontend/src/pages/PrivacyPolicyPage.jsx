import React from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

export default function PrivacyPolicyPage() {
  const sections = [
    { id: 'information-collected', title: '1. Information we collect' },
    { id: 'academic-information', title: '2. Academic records' },
    { id: 'assessment-data', title: '3. Saved reports and messages' },
    { id: 'cookies-tracking', title: '4. Storage and sessions' },
    { id: 'data-storage', title: '5. Data storage' },
    { id: 'third-party', title: '6. External services' },
    { id: 'user-rights', title: '7. Your controls' },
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
          <p className="text-[13px] font-semibold text-accent">Privacy</p>
          <h1 className="text-[32px] sm:text-[40px] font-semibold tracking-[-0.03em] text-textPrimary leading-tight">
            Privacy policy
          </h1>
          <p className="text-[15px] text-textSecondary leading-relaxed">
            How the current application handles account details, assessment answers, and local storage.
          </p>
          <p className="text-[12px] text-textMuted">Review pending before public release</p>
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
            <div className="mt-5 pt-4 border-t border-borderMuted text-[12px] text-textMuted leading-relaxed">
              Under 18? Use{' '}
              <a href="/explore" className="text-accent underline">
                private exploration
              </a>
              . Adults declare their own age. Under-18 accounts require <a className="underline" href="/guardian">in-person guardian verification and signed consent</a>. We store the reviewer, consent version, date, evidence reference and hashed codes. Unused invitations expire after 24 hours and are removed on the next invitation check or registration. Signed records are held separately by the reviewer.
            </div>
          </aside>

          <article className="lg:col-span-8 space-y-9 text-[15px] text-textSecondary leading-[1.7] max-w-[65ch]">
            <section id="information-collected" className="scroll-mt-24 space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">1. Information we collect</h2>
              <p>
                Accounts store a display name, email, and password hash. You can use a nickname. Avoid including identity documents or payment details in your answers.
              </p>
            </section>
            <section id="academic-information" className="scroll-mt-24 space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">2. Academic records</h2>
              <p>
                Saved assessments include your answers, such as marks, location preferences, and budget. Private exploration downloads the same list for everyone and keeps your selections and calculations in this page only. The host still receives standard web requests.
              </p>
            </section>
            <section id="assessment-data" className="scroll-mt-24 space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">3. Saved reports and messages</h2>
              <p>
                The app keeps up to 50 saved reports per account, with older reports removed first. New report guide messages are stored only when you select Save new messages. Delete a report to remove its linked messages and progress. Unattributed historical records are isolated pending review.
              </p>
            </section>
            <section id="cookies-tracking" className="scroll-mt-24 space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">4. Storage and sessions</h2>
              <p>
                The browser uses session storage for sign-in and assessment drafts. Sign out on shared devices and remove any downloaded copies.
              </p>
            </section>
            <section id="data-storage" className="scroll-mt-24 space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">5. Data storage</h2>
              <p>
                The backend stores account and assessment records in SQLite. Encryption at rest and transport protections depend on the deployment.
              </p>
            </section>
            <section id="third-party" className="scroll-mt-24 space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">6. External services</h2>
              <p>
                The current assessment uses local rules and a public reference catalogue. It sends no answers to external AI providers. The legacy workflow is disabled by default. Following an official link visits that provider. If configured, the email service receives your address and account link.
              </p>
            </section>
            <section id="user-rights" className="scroll-mt-24 space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">7. Your controls</h2>
              <p>
                In Settings you can update your academic profile, download a JSON copy of your profile, reports, and mentor messages, or delete your account. Deletion covers linked records in the active database. Backup retention and external provider records are separate.
              </p>
            </section>
            <section id="contact" className="scroll-mt-24 pt-6 border-t border-borderMuted space-y-2">
              <h2 className="text-[20px] font-semibold text-textPrimary">8. Contact</h2>
              <p>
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
