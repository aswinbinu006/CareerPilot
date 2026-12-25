import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import { Clock, LogIn } from 'lucide-react';

export default function SessionExpiredPage() {
  const [secondsLeft, setSecondsLeft] = useState(8);
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          navigate('/auth');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-5 py-16">
        <div className="max-w-md w-full bg-surface p-7 sm:p-8 rounded-xl border border-borderMuted shadow-card text-center space-y-5">
          <span className="w-11 h-11 rounded-lg bg-secondary text-textSecondary flex items-center justify-center mx-auto">
            <Clock className="w-5 h-5 stroke-[1.75]" />
          </span>
          <div className="space-y-1.5">
            <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-textPrimary">
              Your session expired
            </h1>
            <p className="text-[14px] text-textSecondary leading-relaxed">
              Sign in again to continue viewing your saved reports.
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-surfaceLight border border-borderMuted text-[13px] flex justify-between tabular-nums">
            <span className="text-textSecondary">Redirecting to sign in</span>
            <span className="font-semibold text-accent">{secondsLeft}s</span>
          </div>
          <Link to="/auth" className="block">
            <Button variant="primary" size="md" icon={LogIn} className="w-full">
              Sign in again
            </Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
