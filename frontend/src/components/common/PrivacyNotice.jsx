import { savePreferences, essential, optional } from '../../services/preferences';
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function PrivacyNotice() {
  const { pathname } = useLocation();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(false);
    if (pathname === '/cookies') return;
    try {
      const consent = localStorage.getItem('careerpilot_privacy_consent');
      if (!consent) {
        const timer = setTimeout(() => setIsVisible(true), 800);
        return () => clearTimeout(timer);
      }
    } catch {}
  }, [pathname]);

  function choose(value) {
    savePreferences(value);
    setIsVisible(false);
  }

  if (!isVisible) return null;

  return (
    <div
      role="region"
      aria-label="Privacy & Data Preferences"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-40 p-5 rounded-xl bg-surface border border-borderMuted shadow-popover text-textPrimary animate-panel-up no-print"
    >
      <div className="flex items-start gap-3 mb-4">
        <span className="w-8 h-8 rounded-lg bg-accent-light text-accent flex items-center justify-center shrink-0 mt-0.5">
          <ShieldCheck className="w-4 h-4 stroke-[1.75]" />
        </span>
        <div>
          <h4 className="text-[14px] font-semibold text-textPrimary leading-snug mb-1">
            Privacy preferences
          </h4>
          <p className="text-[13px] text-textSecondary leading-relaxed">
            Essential storage keeps you signed in and saves drafts. Optional categories are inactive by default.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-borderMuted text-[13px]">
        <Link
          to="/cookies"
          onClick={() => setIsVisible(false)}
          className="text-textSecondary hover:text-textPrimary underline underline-offset-2 font-medium"
        >
          Manage
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => choose(essential)}
            className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surfaceLight border border-borderMuted text-textPrimary font-medium transition-colors cursor-pointer"
          >
            Reject Optional
          </button>
          <button
            type="button"
            onClick={() => choose(optional)}
            className="px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-medium transition-colors cursor-pointer"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
