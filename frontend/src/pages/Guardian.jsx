import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

export default function Guardian() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function withdraw(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    try {
      await api.guardian('withdraw', form.elements.key.value.trim());
      form.reset();
      setMessage('Consent withdrawn. The invitation or linked account has been removed.');
    } catch (err) { setMessage(err.message); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-2xl px-6 py-12 space-y-6 text-textPrimary leading-relaxed">
    <Link to="/signup" className="underline text-accent">Back to registration</Link>
    <h1 className="text-4xl">Guardian consent</h1>
    <p>For saved accounts under 18, a participating programme reviewer must check your identity, adulthood and legal authority for the student in person. Do not send identity documents to this website. If no reviewer is available, use <Link className="underline" to="/explore">private exploration</Link>.</p>
    <h2 className="text-2xl">Before you sign · guardian-v1</h2>
    <p>The service stores the student’s name, email, academic details, interests, goals, location preferences and budget to provide reports and track progress. It saves up to 50 reports and optional guide messages. Account email goes to the configured mail service. Read the <Link className="underline" to="/privacy">privacy notice</Link>.</p>
    <p>Signing is optional. The reviewer gives you a student code valid for 24 hours and a separate withdrawal key. Share only the student code. Keep the withdrawal key safe. If lost, contact the original reviewer for another in-person identity check.</p>
    <form autoComplete="off" onSubmit={withdraw} className="rounded-xl border border-borderMuted bg-surface p-5 space-y-4">
      <h2 className="text-2xl">Withdraw consent</h2>
      <label className="block">Guardian withdrawal key
        <input required name="key" type="password" autoComplete="off" minLength={43} maxLength={43}
          className="w-full rounded-lg border border-borderMuted bg-background p-3 mt-2" />
      </label>
      <label className="flex gap-2"><input required type="checkbox" className="mt-1 shrink-0" />
        Cancel the invitation or permanently delete the linked account, reports and messages from the active database. This cannot be undone. Backup copies are separate.</label>
      <button disabled={busy} className="bg-danger text-white rounded-lg py-3 px-5">Withdraw consent</button>
      <p role="status">{message}</p>
    </form>
  </main>;
}
