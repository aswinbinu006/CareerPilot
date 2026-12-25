import React, { useState, useEffect } from 'react';
import { WifiOff, CheckCircle2 } from 'lucide-react';

export default function NetworkStatusBar() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      setRestored(true);
      setTimeout(() => setRestored(false), 3500);
    };
    const handleOffline = () => {
      setIsOffline(true);
      setRestored(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline && !restored) return null;

  return (
    <div
      role="alert"
      className={`w-full py-2 px-5 text-[13px] text-center flex items-center justify-center gap-2 no-print ${
        isOffline
          ? 'bg-warning-light text-warning border-b border-warning-border'
          : 'bg-accent-light text-accent border-b border-accent/20'
      }`}
    >
      {isOffline ? (
        <>
          <WifiOff className="w-4 h-4" />
          <span>You are offline. Your assessment draft stays saved on this device.</span>
        </>
      ) : (
        <>
          <CheckCircle2 className="w-4 h-4" />
          <span>Back online.</span>
        </>
      )}
    </div>
  );
}
