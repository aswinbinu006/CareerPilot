import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import { WifiOff, RefreshCw } from 'lucide-react';
import { api } from '../services/api';

export default function OfflinePage() {
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRetry = async () => {
    setChecking(true);
    setError('');
    const result = await api.checkHealth();
    setChecking(false);
    if (result.status === 'healthy') {
      if (window.history.state?.idx > 0) navigate(-1);
      else navigate('/', { replace: true });
    } else {
      setError('The server is still unreachable. Please try again later.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-5 py-16">
        <div className="max-w-md w-full bg-surface p-7 sm:p-8 rounded-xl border border-borderMuted shadow-card text-center space-y-5">
          <span className="w-11 h-11 rounded-lg bg-secondary text-textSecondary flex items-center justify-center mx-auto">
            <WifiOff className="w-5 h-5 stroke-[1.75]" />
          </span>
          <div className="space-y-1.5">
            <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-textPrimary">
              You’re offline
            </h1>
            <p className="text-[14px] text-textSecondary leading-relaxed">
              Check your connection and retry to see if CareerPilot is reachable.
            </p>
          </div>
          {error && (
            <p role="alert" className="text-[13px] text-danger">
              {error}
            </p>
          )}
          <Button
            variant="primary"
            size="md"
            icon={RefreshCw}
            disabled={checking}
            onClick={handleRetry}
            className="w-full"
          >
            {checking ? 'Checking...' : 'Retry connection'}
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
