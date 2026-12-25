import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import MagneticButton from '../components/common/MagneticButton';
import { Lock, ShieldAlert, Mail, HelpCircle } from 'lucide-react';
import gsap from 'gsap';

export default function AccountLockedPage() {
  const cardRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion && cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' }
      );
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div
          ref={cardRef}
          className="max-w-md w-full bg-surface p-8 sm:p-10 rounded-3xl border border-borderMuted shadow-md text-center"
        >
          <div className="w-16 h-16 rounded-full bg-stone-200 text-textSecondary flex items-center justify-center mx-auto mb-6 shadow-xs">
            <Lock className="w-8 h-8 stroke-[1.75]" />
          </div>

          <span className="text-xs font-mono uppercase tracking-widest text-textSecondary block mb-2">
            DEFENSIVE SECURITY HOLD
          </span>

          <h1 className="font-serif text-3xl text-textPrimary mb-3">
            Sign-in temporarily paused
          </h1>

          <p className="text-xs sm:text-sm text-textSecondary leading-relaxed mb-6">
            Too many sign-in attempts were made for this email address. Please wait before trying again.
          </p>

          <div className="p-4 rounded-xl bg-background border border-borderMuted text-xs font-mono text-left text-textSecondary space-y-2 mb-8">
            <div className="flex justify-between">
              <span>Automatic Release:</span>
              <span className="text-textPrimary font-semibold">Up to 30 minutes</span>
            </div>
          </div>

          <div className="space-y-3">
            <MagneticButton className="w-full">
              <Link to="/login">
                <Button variant="primary" size="md" className="w-full justify-center">
                  Return to sign in
                </Button>
              </Link>
            </MagneticButton>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
