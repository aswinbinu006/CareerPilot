import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import { Lock } from 'lucide-react';

export default function AccountLockedPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-5 py-16">
        <div className="max-w-md w-full bg-surface p-7 sm:p-8 rounded-xl border border-borderMuted shadow-card text-center space-y-5">
          <span className="w-11 h-11 rounded-lg bg-warning-light text-warning flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5 stroke-[1.75]" />
          </span>
          <div className="space-y-1.5">
            <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-textPrimary">
              Sign-in temporarily paused
            </h1>
            <p className="text-[14px] text-textSecondary leading-relaxed">
              Too many sign-in attempts were made for this email address. Please wait before trying again.
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-surfaceLight border border-borderMuted text-[13px] flex justify-between">
            <span className="text-textSecondary">Automatic release</span>
            <span className="text-textPrimary font-medium">Up to 30 minutes</span>
          </div>
          <Link to="/login" className="block">
            <Button variant="primary" size="md" className="w-full">
              Return to sign in
            </Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
