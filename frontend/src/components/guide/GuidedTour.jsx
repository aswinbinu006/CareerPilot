import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { X, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { TOUR_STEPS } from '../../data/guideRegistry';

/**
 * Accessible, responsive spotlight Guided Tour.
 * - Uses verified TOUR_STEPS from guideRegistry.js.
 * - Waits up to 2s for lazy-loaded targets to mount; skips gracefully if missing.
 * - Clamps popover cleanly inside desktop and mobile viewports.
 * - Supports keyboard navigation (Escape, ArrowRight, ArrowLeft).
 */
export default function GuidedTour({ isOpen, onClose, onComplete }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState(null);
  const [waiting, setWaiting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const nextBtnRef = useRef(null);

  const step = TOUR_STEPS[stepIndex];
  const total = TOUR_STEPS.length;
  const isLast = stepIndex === total - 1;

  const finish = useCallback(() => {
    setStepIndex(0);
    setRect(null);
    onComplete?.();
  }, [onComplete]);

  const dismiss = useCallback(() => {
    setStepIndex(0);
    setRect(null);
    onClose?.();
  }, [onClose]);

  const goNext = useCallback(() => {
    if (stepIndex >= total - 1) finish();
    else setStepIndex((i) => i + 1);
  }, [stepIndex, total, finish]);

  const goBack = useCallback(() => {
    setStepIndex((i) => Math.max(0, i - 1));
  }, []);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') dismiss();
      else if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goBack();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, dismiss, goNext, goBack]);

  // Reset to step 0 when opened
  useEffect(() => {
    if (isOpen) setStepIndex(0);
  }, [isOpen]);

  // Locate target element across routes with lazy-load tolerance
  useEffect(() => {
    if (!isOpen || !step) return;

    if (step.route && location.pathname !== step.route) {
      navigate(step.route);
      return;
    }

    let cancelled = false;
    let attempts = 0;
    let timer = null;

    const measureTarget = (el) => {
      const r = el.getBoundingClientRect();
      const pad = 8;
      const top = Math.max(8, r.top - pad);
      const maxH = Math.max(40, window.innerHeight - top - 8);
      setRect({
        top,
        left: Math.max(8, r.left - pad),
        width: Math.min(window.innerWidth - 16, r.width + pad * 2),
        height: Math.min(r.height + pad * 2, maxH),
        rawHeight: r.height,
      });
    };

    const locate = () => {
      if (cancelled) return;
      const el = document.querySelector(step.target);
      if (el) {
        setWaiting(false);
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => {
          if (!cancelled) {
            measureTarget(el);
            nextBtnRef.current?.focus({ preventScroll: true });
          }
        }, 280);
        return;
      }
      if (attempts < 12) {
        attempts++;
        setWaiting(true);
        timer = setTimeout(locate, 150);
      } else {
        // Target unavailable: skip step gracefully instead of breaking tour
        setWaiting(false);
        if (stepIndex < total - 1) {
          setStepIndex((i) => i + 1);
        } else {
          setRect(null);
        }
      }
    };

    locate();

    const onResizeOrScroll = () => {
      const el = document.querySelector(step.target);
      if (el) measureTarget(el);
    };
    window.addEventListener('resize', onResizeOrScroll);
    window.addEventListener('scroll', onResizeOrScroll, { passive: true });

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      window.removeEventListener('resize', onResizeOrScroll);
      window.removeEventListener('scroll', onResizeOrScroll);
    };
  }, [isOpen, step, stepIndex, total, location.pathname, navigate]);

  if (!isOpen || !step) return null;

  const progress = Math.round(((stepIndex + 1) / total) * 100);

  // Compute safe popover position (centered bottom card on mobile or large targets, smart clamped on desktop)
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  let popoverStyle = {};
  if (!isMobile && rect) {
    const popW = 348;
    const estH = 220;
    const spaceBelow = window.innerHeight - (rect.top + rect.height);
    const spaceAbove = rect.top;
    const isLargeTarget = (rect.rawHeight || rect.height) >= window.innerHeight * 0.58;

    if (isLargeTarget || (spaceBelow < estH + 24 && spaceAbove < estH + 24)) {
      popoverStyle = {
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        width: popW,
      };
    } else {
      const top =
        spaceBelow >= estH + 24
          ? rect.top + rect.height + 14
          : Math.max(16, rect.top - estH - 14);
      const left = Math.min(
        window.innerWidth - popW - 16,
        Math.max(16, rect.left)
      );
      popoverStyle = { top, left, width: popW };
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Guided tour step ${stepIndex + 1} of ${total}`}
      className="fixed inset-0 z-[60] no-print"
    >
      {/* Dimmed Backdrop with SVG Spotlight Cutout */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-auto"
        onClick={dismiss}
      >
        <defs>
          <mask id="careerpilot-tour-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {rect && (
              <rect
                x={rect.left}
                y={rect.top}
                width={rect.width}
                height={rect.height}
                rx="12"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(6, 28, 22, 0.58)"
          mask="url(#careerpilot-tour-mask)"
        />
        {rect && (
          <rect
            x={rect.left}
            y={rect.top}
            width={rect.width}
            height={rect.height}
            rx="2"
            fill="none"
            stroke="#F4C430"
            strokeWidth="2.5"
          />
        )}
      </svg>

      {/* Tour Popover */}
      <div
        className={`${
          isMobile
            ? 'fixed inset-x-3 bottom-3 pb-safe'
            : 'fixed'
        } z-10 p-5 rounded-[2px] bg-surface border-[1.5px] border-borderStrong shadow-panel-lg text-textPrimary animate-panel-up`}
        style={isMobile || !rect ? (isMobile ? undefined : { top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 340 }) : popoverStyle}
      >
        <div className="flex items-center justify-between gap-3 mb-2">
          <span className="chapter-label text-accent tabular-nums">
            Step {stepIndex + 1} / {total}
          </span>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close tour"
            className="p-1 rounded-md text-textMuted hover:text-textPrimary hover:bg-secondary cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hairline Progress Bar */}
        <div className="h-1.5 w-full bg-secondary border border-borderStrong overflow-hidden mb-3.5">
          <div
            className="h-full bg-[#2448D8] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <h3 className="text-[17px] font-semibold text-textPrimary mb-1.5 leading-snug">
          {step.title}
        </h3>
        <p className="text-[13px] sm:text-[14px] text-textSecondary leading-relaxed mb-4">
          {waiting ? 'Locating section...' : step.description}
        </p>

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-borderMuted">
          <button
            type="button"
            onClick={dismiss}
            className="text-[13px] font-medium text-textMuted hover:text-textPrimary cursor-pointer px-1"
          >
            Skip
          </button>

          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surfaceLight border border-borderMuted hover:border-borderStrong text-[13px] font-medium text-textPrimary cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}
            <button
              ref={nextBtnRef}
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-[2px] bg-[#2448D8] hover:bg-[#1C39B0] border-[1.5px] border-borderStrong text-white text-sm font-semibold shadow-panel-sm cursor-pointer"
            >
              <span>{isLast ? 'Finish' : 'Next'}</span>
              {isLast ? <Check className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
