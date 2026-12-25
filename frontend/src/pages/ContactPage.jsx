import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

export default function ContactPage() {
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(message);
      setStatus('Copied to your clipboard. No message was sent.');
    } catch {
      setStatus('Select the text and copy it manually. No message was sent.');
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />
      <main className="flex-1 w-full max-w-xl mx-auto px-6 py-24 space-y-6">
        <h1 className="font-serif text-4xl">Contact and support</h1>
        <p>Direct messaging is unavailable. You can prepare a question here or
          {' '}<Link to="/support" className="underline text-accent">browse support</Link>.</p>
        <label className="block">Your question
          <textarea rows={6} value={message} onChange={event => {
            setMessage(event.target.value);
            setStatus('');
          }} className="mt-2 w-full p-4 rounded-xl bg-surface border border-borderMuted" />
        </label>
        <p className="text-sm">Leave out passwords and personal details. This draft disappears when you leave.</p>
        <button disabled={!message.trim()} onClick={copyDraft}
          className="rounded-full bg-accent text-white px-5 py-3 disabled:opacity-50">Copy draft</button>
        <p role="status">{status}</p>
      </main>
      <Footer />
    </div>
  );
}
