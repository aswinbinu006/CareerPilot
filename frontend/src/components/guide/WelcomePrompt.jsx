import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { PixelCompassMascot } from '../editorial/MangaIllustrations';

const STORAGE_KEY = 'careerpilot_onboarding_state';

/**
 * First-time visitor onboarding prompt — Cobalt Manga Editorial Edition.
 * Translucent editorial speech-bubble card anchored cleanly above the launcher.
 */
export default function WelcomePrompt({ onStartTour, onOpenGuide, assistantOpen, tourOpen }) {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pathname !== '/' || assistantOpen || tourOpen) {
      setVisible(false);
      return;
    }
    try {
      const state = localStorage.getItem(STORAGE_KEY);
      if (state === 'dismissed' || state === 'completed') return;
      const consent = localStorage.getItem('careerpilot_privacy_consent');
      if (!consent) return;
      const timer = setTimeout(() => setVisible(true), 700);
      return () => clearTimeout(timer);
    } catch {}
  }, [pathname, assistantOpen, tourOpen]);

  const dismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, 'dismissed');
    } catch {}
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      role="region"
      aria-label="CareerPilot Guide welcome"
      className="fixed bottom-16 right-4 sm:right-5 left-4 sm:left-auto sm:w-[330px] z-30 p-4 rounded-[2px] bg-surface/85 backdrop-blur-md border-[1.5px] border-borderStrong shadow-panel animate-panel-up no-print"
    >
      <div className="flex items-start justify-between gap-2.5 mb-2.5">
        <div className="flex items-center gap-2.5">
          <PixelCompassMascot className="w-7 h-7 shrink-0" />
          <div className="leading-tight">
            <span className="text-sm font-semibold text-textPrimary block">CareerPilot Guide</span>
            <span className="font-mono text-xs tracking-wide text-textMuted">Reader Note</span>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss welcome prompt"
          className="p-1 rounded-[2px] text-textSecondary hover:text-textPrimary hover:bg-secondary cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-sm text-textPrimary leading-relaxed mb-3.5">
        New to this edition? Take a quick tour or ask the guide where to begin.
      </p>

      <div className="flex flex-col gap-1.5 text-sm">
        <button
          type="button"
          onClick={() => {
            setVisible(false);
            onStartTour?.();
          }}
          className="w-full py-2.5 px-3 rounded-[2px] bg-[#2448D8] hover:bg-[#1C39B0] text-white border-[1.5px] border-borderStrong font-semibold shadow-panel-sm transition-colors cursor-pointer"
        >
          Take a Quick Tour
        </button>
        <button
          type="button"
          onClick={() => {
            setVisible(false);
            onOpenGuide?.();
          }}
          className="w-full py-2 px-3 rounded-[2px] bg-surface hover:bg-secondary border-[1.5px] border-borderStrong text-textPrimary font-semibold transition-colors cursor-pointer"
        >
          Ask CareerPilot Guide
        </button>
        <button
          type="button"
          onClick={dismiss}
          className="w-full py-1.5 px-3 rounded-[2px] text-textSecondary hover:text-textPrimary font-medium transition-colors cursor-pointer"
        >
          Explore on My Own
        </button>
      </div>
    </aside>
  );
}
