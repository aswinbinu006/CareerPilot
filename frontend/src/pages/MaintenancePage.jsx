import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import { api } from '../services/api';

export default function MaintenancePage() {
  const [message, setMessage] = useState('');
  const [checking, setChecking] = useState(false);
  const navigate = useNavigate();

  async function check() {
    setChecking(true);
    setMessage('Checking connection...');
    const result = await api.checkHealth();
    setChecking(false);
    if (result.status === 'healthy') navigate('/', { replace: true });
    else setMessage('The server is unavailable. Please try again later.');
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-5 py-16">
        <div className="max-w-md w-full bg-surface p-7 sm:p-8 rounded-xl border border-borderMuted shadow-card space-y-4">
          <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-textPrimary">
            Service availability
          </h1>
          <p className="text-[14px] text-textSecondary leading-relaxed">
            Check whether the server is ready before continuing your assessment.
          </p>
          <Button variant="primary" disabled={checking} onClick={check}>
            {checking ? 'Checking...' : 'Check and return home'}
          </Button>
          {message && (
            <p role="status" className="text-[13px] text-textSecondary">
              {message}
            </p>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
