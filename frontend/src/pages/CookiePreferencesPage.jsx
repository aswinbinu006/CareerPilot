import { readPreferences, savePreferences, essential, optional } from '../services/preferences';
import React, { useState } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import { Check, Save } from 'lucide-react';

export default function CookiePreferencesPage() {
  const [preferences, setPreferences] = useState(readPreferences);
  const [saveError, setSaveError] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleToggle = (category) => {
    if (category === 'necessary') return;
    setSavedSuccess(false);
    setPreferences((prev) => ({ ...prev, [category]: !prev[category] }));
  };

  function persist(value) {
    const saved = savePreferences(value);
    setSaveError(!saved);
    setSavedSuccess(saved);
    if (saved) setPreferences(value);
  }

  const categories = [
    {
      id: 'necessary',
      name: 'Essential storage',
      locked: true,
      description: 'Required for sign-in sessions, assessment drafts, and security tokens.',
    },
    {
      id: 'functional',
      name: 'Display preferences',
      locked: false,
      description: 'Remembers theme and filter preferences across sessions.',
    },
    {
      id: 'analytics',
      name: 'Optional analytics',
      locked: false,
      description: 'Allow optional performance metrics. Currently inactive.',
    },
    {
      id: 'marketing',
      name: 'Outreach',
      locked: false,
      description: 'Allow optional updates about scholarships and colleges. Currently inactive.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-5 sm:px-6 py-12 sm:py-14">
        <div className="mb-8 pb-6 border-b border-borderMuted space-y-2">
          <p className="text-[13px] font-semibold text-accent">Privacy</p>
          <h1 className="text-[32px] font-semibold tracking-[-0.03em] text-textPrimary">
            Cookie & storage preferences
          </h1>
          <p className="text-[15px] text-textSecondary leading-relaxed">
            Choices are stored in this browser. Optional analytics and outreach services are currently inactive.
          </p>
        </div>

        {saveError && (
          <p role="alert" className="mb-5 p-3.5 rounded-lg bg-danger-light border border-danger-border text-danger text-[13px]">
            Could not save. Check browser storage permissions.
          </p>
        )}
        {savedSuccess && (
          <div className="mb-6 p-3.5 rounded-lg bg-accent-light border border-accent/25 text-accent flex items-center gap-2 text-[13px] font-medium">
            <Check className="w-4 h-4 stroke-[2]" />
            <span>Your preferences have been saved.</span>
          </div>
        )}

        <div className="bg-surface border border-borderMuted rounded-xl divide-y divide-borderMuted overflow-hidden mb-8">
          {categories.map((cat) => {
            const isChecked = preferences[cat.id];
            return (
              <div
                key={cat.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[16px] font-semibold text-textPrimary">{cat.name}</h3>
                    {cat.locked && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-secondary text-textMuted">
                        Required
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] text-textSecondary leading-relaxed">
                    {cat.description}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    disabled={cat.locked}
                    onClick={() => handleToggle(cat.id)}
                    aria-label={`Toggle ${cat.name}`}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-70 ${
                      isChecked ? 'bg-accent' : 'bg-borderStrong'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        isChecked ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className="text-[12px] font-medium text-textSecondary w-7">
                    {isChecked ? 'On' : 'Off'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" size="md" onClick={() => persist(optional)}>
              Accept All
            </Button>
            <Button variant="ghost" size="md" onClick={() => persist(essential)}>
              Reject Optional
            </Button>
          </div>
          <Button variant="primary" size="md" icon={Save} onClick={() => persist(preferences)}>
            Save Preferences
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
}
