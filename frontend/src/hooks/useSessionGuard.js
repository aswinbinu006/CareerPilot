import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

// All routes share one timer. Only actual interaction renews the idle window.
export function useSessionGuard() {
  const navigate = useNavigate();
  const [version, setVersion] = useState(api.sessionVersion);
  useEffect(() => {
    const sync = () => setVersion(api.sessionVersion());
    const expire = () => navigate('/session-expired', { replace: true });
    const resume = (event) => {
      if (event.persisted) window.location.reload();
      else api.checkSession(true);
    };
    const activity = (event) => { if (event.isTrusted) api.recordActivity(); };
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    events.forEach(name => window.addEventListener(name, activity, { passive: true }));
    window.addEventListener('careerpilot_auth_changed', sync);
    window.addEventListener('careerpilot_expired', expire);
    window.addEventListener('pageshow', resume);
    window.addEventListener('focus', resume);
    const idle = setInterval(() => api.checkSession(), 1000);
    const validate = setInterval(() => api.checkSession(true), 300000);
    return () => {
      clearInterval(idle);
      clearInterval(validate);
      events.forEach(name => window.removeEventListener(name, activity));
      window.removeEventListener('careerpilot_auth_changed', sync);
      window.removeEventListener('careerpilot_expired', expire);
      window.removeEventListener('pageshow', resume);
      window.removeEventListener('focus', resume);
    };
  }, [navigate]);
  return version;
}
