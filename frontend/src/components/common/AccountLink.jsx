import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import Button from './Button';
import { api } from '../../services/api';

export default function AccountLink({ kind }) {
  const [token] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('token'));
  React.useEffect(() => {
    if (token) window.history.replaceState(window.history.state, '', window.location.pathname);
  }, [token]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const reset = kind === 'reset';
  const action = reset
    ? token
      ? 'Change password'
      : 'Request reset link'
    : token
    ? 'Verify email'
    : 'Request verification link';

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = token ? { token } : {};
    if (reset && !token) payload.email = form.get('email').trim();
    if (reset && token) {
      payload.new_password = form.get('password');
      if (payload.new_password !== form.get('confirm')) return setError('Passwords do not match.');
      if (
        [...payload.new_password].length < 15 ||
        [...payload.new_password].length > 128 ||
        new Set(payload.new_password.trim()).size < 2
      ) {
        return setError('Use a varied passphrase of 15 to 128 characters.');
      }
    }
    setBusy(true);
    setError('');
    try {
      await api.accountLink(kind, payload);
      setMessage(
        token
          ? reset
            ? 'Password updated. Sign in again on all devices.'
            : 'Email verified.'
          : 'If this account can receive a link, check your inbox. Links expire after 15 minutes.'
      );
    } catch (err) {
      setError(
        err.status === 503
          ? 'Email delivery is currently unavailable.'
          : err.status === 429
          ? 'Too many requests. Please try again later.'
          : token && [400, 422].includes(err.status)
          ? 'This link is invalid or expired. Request another link.'
          : 'Request failed. Check your details and connection.'
      );
    } finally {
      setBusy(false);
    }
  }

  const field =
    'block w-full px-3.5 py-2.5 mt-1.5 rounded-lg border border-borderMuted focus:border-accent bg-background text-[14px] text-textPrimary focus:outline-none';

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />
      <main className="flex-1 w-full max-w-md mx-auto px-5 py-16 flex items-center">
        <div className="w-full p-7 sm:p-8 rounded-xl bg-surface border border-borderMuted shadow-card space-y-5">
          <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-textPrimary">
            {reset ? 'Password recovery' : 'Email verification'}
          </h1>

          {message ? (
            <p
              role="status"
              className="p-3.5 rounded-lg bg-accent-light border border-accent/25 text-accent text-[14px]"
            >
              {message}
            </p>
          ) : !reset && !token && !api.isAuthenticated() ? (
            <p className="text-[14px] text-textSecondary">
              Sign in to request a verification link.
            </p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              {reset && !token && (
                <label className="block text-[13px] font-medium text-textPrimary">
                  Account email
                  <input name="email" type="email" required autoComplete="email" className={field} />
                </label>
              )}
              {reset && token && (
                <>
                  <label className="block text-[13px] font-medium text-textPrimary">
                    New passphrase (15 to 128 characters)
                    <input
                      name="password"
                      required
                      type="password"
                      autoComplete="new-password"
                      className={field}
                    />
                  </label>
                  <label className="block text-[13px] font-medium text-textPrimary">
                    Confirm passphrase
                    <input
                      name="confirm"
                      required
                      type="password"
                      autoComplete="new-password"
                      className={field}
                    />
                  </label>
                </>
              )}
              {error && (
                <p role="alert" className="text-[13px] text-danger">
                  {error}
                </p>
              )}
              <Button type="submit" disabled={busy} className="w-full">
                {busy ? 'Please wait...' : action}
              </Button>
            </form>
          )}

          <Link
            className="inline-block text-[13px] font-medium text-accent hover:underline"
            to={api.isAuthenticated() ? '/settings' : '/login'}
          >
            {api.isAuthenticated() ? 'Return to settings' : 'Sign in'}
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
