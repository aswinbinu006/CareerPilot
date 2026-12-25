import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import { ShieldAlert, ArrowLeft, Mail } from 'lucide-react';

export default function AccessDeniedPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-5 py-16">
        <div className="max-w-md w-full bg-surface p-7 sm:p-8 rounded-xl border border-borderMuted shadow-card text-center space-y-5">
          <span className="w-11 h-11 rounded-lg bg-secondary text-textSecondary flex items-center justify-center mx-auto">
            <ShieldAlert className="w-5 h-5 stroke-[1.75]" />
          </span>
          <div className="space-y-1.5">
            <p className="text-[12px] font-mono text-textMuted">403 · Access restricted</p>
            <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-textPrimary">
              Permission required
            </h1>
            <p className="text-[14px] text-textSecondary leading-relaxed">
              This page requires additional authorization.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2.5 pt-2">
            <Button variant="secondary" size="md" icon={ArrowLeft} onClick={() => navigate(-1)}>
              Go back
            </Button>
            <Link to="/contact">
              <Button variant="primary" size="md" icon={Mail}>
                Contact
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
