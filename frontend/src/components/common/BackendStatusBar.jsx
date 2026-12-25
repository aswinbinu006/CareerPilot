import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ServerOff, RefreshCw, X, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

/**
 * Compact, non-intrusive backend connectivity indicator.
 * Reports genuine /health or 5xx/network failures without dominating the page.
 */
export default function BackendStatusBar() {
  const [isDown, setIsDown] = useState(false);
  const [restored, setRestored] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  const { showToast } = useToast();
  const wasDownRef = useRef(false);
  const autoRetryCountRef = useRef(0);
  const MAX_AUTO_RETRIES = 3;

  const performHealthCheck = useCallback(async (isManualRetry = false) => {
    if (isManualRetry) {
      setIsRetrying(true);
      autoRetryCountRef.current = 0;
    }

    try {
      const res = await api.checkHealth(7000);
      const healthy = res?.status === 'healthy';

      if (!healthy) {
        setIsDown(true);
        if (isManualRetry) {
          showToast('Still unable to reach the server. Please retry shortly.', 'error', 5000);
        }
        wasDownRef.current = true;
      } else {
        autoRetryCountRef.current = 0;
        if (wasDownRef.current) {
          setRestored(true);
          showToast('Connection to the server restored.', 'success', 4000);
          setTimeout(() => setRestored(false), 4500);
        }
        setIsDown(false);
        setIsDismissed(false);
        wasDownRef.current = false;
      }
    } catch {
      setIsDown(true);
      if (isManualRetry) {
        showToast('Still unable to reach the server. Please retry shortly.', 'error', 5000);
      }
      wasDownRef.current = true;
    } finally {
      if (isManualRetry) setIsRetrying(false);
    }
  }, [showToast]);

  useEffect(() => {
    performHealthCheck();

    const handleBackendStatus = (e) => {
      const { isDown: serverDown } = e.detail || {};
      if (serverDown) {
        setIsDown(true);
        wasDownRef.current = true;
      } else if (serverDown === false && wasDownRef.current) {
        autoRetryCountRef.current = 0;
        setIsDown(false);
        setRestored(true);
        showToast('Connection to the server restored.', 'success', 4000);
        setTimeout(() => setRestored(false), 4500);
        wasDownRef.current = false;
      }
    };

    const handleOnline = () => {
      autoRetryCountRef.current = 0;
      performHealthCheck();
    };
    window.addEventListener('careerpilot_backend_status', handleBackendStatus);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('careerpilot_backend_status', handleBackendStatus);
      window.removeEventListener('online', handleOnline);
    };
  }, [performHealthCheck, showToast]);

  useEffect(() => {
    if (!isDown || autoRetryCountRef.current >= MAX_AUTO_RETRIES) return;
    const delayMs = 30000 * Math.pow(2, autoRetryCountRef.current);
    const timerId = setTimeout(() => {
      autoRetryCountRef.current += 1;
      performHealthCheck(false);
    }, delayMs);
    return () => clearTimeout(timerId);
  }, [isDown, performHealthCheck]);

  if (restored) {
    return (
      <aside
        role="status"
        aria-label="Backend status notice"
        className="w-full py-1.5 bg-accent-light border-b border-accent/20 text-accent text-[12px] font-medium no-print"
      >
        <div className="shell-fluid flex items-center justify-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 stroke-[2]" />
          <span>Backend connection restored.</span>
        </div>
      </aside>
    );
  }

  if (!isDown || isDismissed) return null;

  return (
    <aside
      role="status"
      aria-label="Backend status notice"
      className="w-full bg-warning-light border-b border-warning-border text-textPrimary no-print"
    >
      <div className="shell-fluid py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2 min-w-0">
          <ServerOff className="w-3.5 h-3.5 text-warning shrink-0" />
          <span className="truncate sm:whitespace-normal">
            <strong className="font-semibold text-warning">Offline preview:</strong>{' '}
            <span className="text-textSecondary">
              Saved accounts and live report generation require the backend server.
            </span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => performHealthCheck(true)}
            disabled={isRetrying}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-surface border-[1.5px] border-borderStrong hover:bg-secondary text-textPrimary font-semibold text-sm transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${isRetrying ? 'animate-spin' : ''}`} />
            <span>{isRetrying ? 'Checking' : 'Retry'}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            aria-label="Dismiss backend maintenance notification"
            className="p-1.5 text-textPrimary hover:text-accent text-sm font-medium transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
