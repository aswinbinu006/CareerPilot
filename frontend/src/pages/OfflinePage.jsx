import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import MagneticButton from '../components/common/MagneticButton';
import { WifiOff, RefreshCw } from 'lucide-react';
import { api } from '../services/api';

export default function OfflinePage() {
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const cardRef = useRef(null);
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

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div
          ref={cardRef}
          className="max-w-md w-full bg-surface p-8 sm:p-10 rounded-3xl border border-borderMuted shadow-md text-center"
        >
          <div className="w-16 h-16 rounded-full bg-stone-200 text-textSecondary flex items-center justify-center mx-auto mb-6 shadow-xs">
            <WifiOff className="w-8 h-8 stroke-[1.75]" />
          </div>

          <span className="text-xs font-mono uppercase tracking-widest text-textSecondary block mb-2">
            NETWORK DISCONNECTED
          </span>

          <h1 className="font-serif text-3xl text-textPrimary mb-3">
            Offline Advisory State
          </h1>

          <p className="text-xs sm:text-sm text-textSecondary leading-relaxed mb-6">
            Check your connection and retry to see if CareerPilot is reachable.
          </p>
          {error && <p role="alert" className="mb-4">{error}</p>}

          <MagneticButton className="w-full">
            <Button
              variant="primary"
              size="md"
              icon={RefreshCw}
              disabled={checking}
              onClick={handleRetry}
              className="w-full justify-center"
            >
              <span>{checking ? 'Checking Connection...' : 'Retry Connection'}</span>
            </Button>
          </MagneticButton>
        </div>
      </main>

      <Footer />
    </div>
  );
}
