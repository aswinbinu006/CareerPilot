import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useLocation, Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import { Compass, Eye, EyeOff, AlertCircle, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useSlidingIndicator } from '../hooks/useGSAPReveal';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(window.location.pathname !== '/signup');
  const [name, setName] = useState('');
  const [adult, setAdult] = useState(false);
  const [code, setCode] = useState('');
  const [approved, setApproved] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const modeKey = isLogin ? 'login' : 'signup';
  const { containerRef: authTabRef, register: registerAuthTab, indicatorStyle: authIndicator } = useSlidingIndicator(modeKey);

  useEffect(() => {
    if (api.isAuthenticated()) {
      const target = searchParams.get('redirect') || location.state?.from?.pathname || '/dashboard';
      navigate(/^\/(?![\\/])/.test(target) ? target : '/dashboard', { replace: true });
    }
  }, [navigate, searchParams, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    if (
      !isLogin &&
      ([...password].length < 15 || [...password].length > 128 || new Set(password.trim()).size < 2)
    ) {
      setError('Use a varied passphrase of 15 to 128 characters.');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      try {
        localStorage.removeItem('careerpilot_latest_session_id');
        localStorage.removeItem('careerpilot_completed_sessions');
        localStorage.removeItem('careerpilot_completed_sessions_student.demo@careerpilot.edu');
      } catch {}

      if (isLogin) {
        await api.login({ email, password });
      } else {
        await api.signup({ email, password, name, adult_account: adult, guardian_code: approved || undefined });
      }
      const target = searchParams.get('redirect') || location.state?.from?.pathname || '/dashboard';
      navigate(/^\/(?![\\/])/.test(target) ? target : '/dashboard', { replace: true });
    } catch (err) {
      if (
        err.message &&
        (err.message.toLowerCase().includes('locked') || err.message.toLowerCase().includes('suspended'))
      ) {
        navigate('/account-locked', { state: { email } });
        return;
      }
      setError(err.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg bg-background border border-borderMuted focus:border-accent text-[14px] text-textPrimary placeholder:text-textMuted focus:outline-none transition-colors';

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-6 py-12 sm:py-16 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left editorial column */}
          <div className="lg:col-span-5 lg:pt-6 space-y-6 hidden lg:block">
            <span className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center text-white">
              <Compass className="w-5 h-5 stroke-[1.8]" />
            </span>

            <h2 className="text-[30px] font-semibold tracking-[-0.03em] leading-[1.15] text-textPrimary">
              Save reports and track activities in one place.
            </h2>

            <p className="text-[15px] text-textSecondary leading-[1.6]">
              Adults and students with verified guardian consent can save reports. You can also explore privately without an account.
            </p>

            <div className="pt-4 border-t border-borderMuted space-y-3 text-[13px] text-textSecondary">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <span>Download a JSON copy or delete your account anytime in Settings.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <span>No payment details, subscriptions, or third-party ad trackers.</span>
              </div>
            </div>
          </div>

          {/* Right auth sheet */}
          <div className="lg:col-span-7 w-full max-w-md mx-auto lg:max-w-none lg:mx-0">
            <div className="bg-surface p-6 sm:p-8 rounded-xl border border-borderMuted shadow-card">
              <div className="mb-6">
                <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-textPrimary mb-1.5">
                  {isLogin ? 'Sign in to CareerPilot' : 'Create your account'}
                </h1>
                <p className="text-[14px] text-textSecondary">
                  {isLogin
                    ? 'Access your saved assessments, reports, and settings.'
                    : 'Choose adult registration or enter your student code.'}
                </p>
              </div>

              {searchParams.get('redirect')?.includes('assessment') && (
                <div className="mb-5 p-3.5 rounded-lg bg-accent-light border border-accent/20 text-[13px] text-textPrimary flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                  <span>Sign in to save a report, or explore privately below.</span>
                </div>
              )}

              {/* Segmented Tab Control */}
              <div
                ref={authTabRef}
                className="relative flex p-1 rounded-lg bg-secondary border border-borderMuted mb-5"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-1 bottom-1 rounded-md bg-surface shadow-subtle transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    opacity: authIndicator.opacity,
                    left: authIndicator.left,
                    width: authIndicator.width,
                  }}
                />
                <button
                  ref={registerAuthTab('login')}
                  type="button"
                  onClick={() => {
                    setIsLogin(true);
                    setError('');
                  }}
                  className={`relative z-10 flex-1 py-2 rounded-md text-[13px] font-medium transition-colors cursor-pointer ${
                    isLogin
                      ? 'text-textPrimary'
                      : 'text-textSecondary hover:text-textPrimary'
                  }`}
                >
                  Sign In
                </button>
                <button
                  ref={registerAuthTab('signup')}
                  type="button"
                  onClick={() => {
                    setIsLogin(false);
                    setError('');
                  }}
                  className={`relative z-10 flex-1 py-2 rounded-md text-[13px] font-medium transition-colors cursor-pointer ${
                    !isLogin
                      ? 'text-textPrimary'
                      : 'text-textSecondary hover:text-textPrimary'
                  }`}
                >
                  Register
                </button>
              </div>

              <div className="mb-5 space-y-3 text-[13px]">
                <Link
                  className="inline-flex items-center gap-1 text-accent font-medium hover:underline underline-offset-2"
                  to="/explore"
                >
                  <span>Under 18 or prefer no account? Explore privately</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                {!isLogin && (
                  <label className="flex gap-2.5 items-start p-3 rounded-lg bg-surfaceLight border border-borderMuted text-textPrimary cursor-pointer">
                    <input
                      className="mt-0.5 shrink-0"
                      type="checkbox"
                      checked={adult}
                      disabled={Boolean(approved)}
                      onChange={(e) => { setAdult(e.target.checked); setCode(''); }}
                    />
                    <span className="leading-snug">
                      I am 18 or older and want a saved account for myself.
                    </span>
                  </label>
                )}
                {!isLogin && !adult && <section className="space-y-3 text-sm">
                  <Link className="underline text-accent" to="/guardian">Guardian verification and withdrawal</Link>
                  {approved ? <p role="status">Consent verified. Use the approved student email.</p> :
                    <form className="space-y-2" onSubmit={async event => {
                      event.preventDefault();
                      setError('');
                      setIsLoading(true);
                      try {
                        await api.guardian('check', code);
                        setApproved(code);
                        setCode('');
                        setAdult(false);
                      } catch (err) { setError(err.message); }
                      finally { setIsLoading(false); }
                    }}>
                      <label>Under 18? Enter your student code
                        <input type="password" autoComplete="off" value={code} disabled={isLoading}
                          onChange={e => setCode(e.target.value.trim())} required minLength={43} maxLength={43}
                          className="block w-full rounded-lg border border-borderMuted bg-surface p-3 mt-1" />
                      </label>
                      <button className="text-accent underline" disabled={isLoading}>Check student code</button>
                    </form>}
                </section>}
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-lg bg-danger-light border border-danger-border flex items-start gap-2.5 text-danger text-[13px]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {(isLogin || adult || approved) && (
                <form key={modeKey} onSubmit={handleSubmit} className="space-y-4 animate-fade-in">
                  {!isLogin && (
                    <div>
                      <label className="block text-[13px] font-medium text-textPrimary mb-1.5">
                        Display name or nickname
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        className={inputClass}
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[13px] font-medium text-textPrimary mb-1.5">
                      Email address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[13px] font-medium text-textPrimary">
                        Password
                      </label>
                      {isLogin && (
                        <Link
                          to="/reset-password"
                          className="text-[12px] font-medium text-accent hover:underline"
                        >
                          Forgot password?
                        </Link>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={isLogin ? 'current-password' : 'new-password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className={`${inputClass} pr-10`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary p-1 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {!isLogin && (
                      <p className="text-[12px] text-textMuted mt-1.5">
                        Use a varied passphrase of 15 to 128 characters.
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      disabled={isLoading}
                      icon={ArrowRight}
                      iconPosition="right"
                      className="w-full"
                    >
                      {isLoading
                        ? 'Signing in...'
                        : isLogin
                        ? 'Access Dossier'
                        : 'Create Account'}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
