import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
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
  const action = reset ? (token ? 'Change password' : 'Request reset link')
    : (token ? 'Verify email' : 'Request verification link');

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = token ? { token } : {};
    if (reset && !token) payload.email = form.get('email').trim();
    if (reset && token) {
      payload.new_password = form.get('password');
      if (payload.new_password !== form.get('confirm')) return setError('Passwords do not match.');
      if ([...payload.new_password].length < 15 || [...payload.new_password].length > 128 ||
          new Set(payload.new_password.trim()).size < 2) return setError('Use a varied passphrase of 15 to 128 characters.');
    }
    setBusy(true);
    setError('');
    try {
      await api.accountLink(kind, payload);
      setMessage(token ? (reset ? 'Password updated. Sign in again on all devices.' : 'Email verified.')
        : 'If this account can receive a link, check your inbox. Links expire after 15 minutes.');
    } catch (err) {
      setError(err.status === 503 ? 'Email delivery is currently unavailable.' :
        err.status === 429 ? 'Too many requests. Please try again later.' :
        token && [400, 422].includes(err.status) ? 'This link is invalid or expired. Request another link.' :
        'Request failed. Check your details and connection.');
    } finally { setBusy(false); }
  }

  const field = 'block w-full p-3 mt-2 rounded-xl border border-borderMuted bg-background';
  return <div className="min-h-screen flex flex-col bg-background text-textPrimary">
    <Navbar />
    <main className="flex-1 w-full max-w-lg mx-auto px-6 py-24 space-y-6">
      <h1 className="font-serif text-3xl">{reset ? 'Password recovery' : 'Email verification'}</h1>
      {message ? <p role="status">{message}</p> : !reset && !token && !api.isAuthenticated()
        ? <p>Sign in to request a verification link.</p> :
        <form onSubmit={submit} className="space-y-5">
          {reset && !token && <label className="block">Account email<input name="email" type="email" required autoComplete="email" className={field} /></label>}
          {reset && token && <>
            <label className="block">New passphrase (15 to 128 characters)<input name="password" required type="password" autoComplete="new-password" className={field} /></label>
            <label className="block">Confirm passphrase<input name="confirm" required type="password" autoComplete="new-password" className={field} /></label>
          </>}
          {error && <p role="alert">{error}</p>}
          <button disabled={busy} className="px-6 py-3 rounded-full bg-accent text-white">{busy ? 'Please wait...' : action}</button>
        </form>}
      <Link className="block text-accent underline" to={api.isAuthenticated() ? '/settings' : '/login'}>
        {api.isAuthenticated() ? 'Return to settings' : 'Sign in'}
      </Link>
    </main>
    <Footer />
  </div>;
}
