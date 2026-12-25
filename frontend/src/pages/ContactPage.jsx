import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';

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
      <main className="flex-1 w-full max-w-xl mx-auto px-5 sm:px-6 py-14 space-y-6">
        <div className="space-y-2">
          <p className="text-[13px] font-semibold text-accent">Contact</p>
          <h1 className="text-[32px] font-semibold tracking-[-0.03em] text-textPrimary">
            Contact and support
          </h1>
          <p className="text-[15px] text-textSecondary leading-relaxed">
            Direct messaging is unavailable. You can draft a question here or{' '}
            <Link to="/support" className="font-medium text-accent underline underline-offset-2">
              browse support
            </Link>
            .
          </p>
        </div>

        <div className="p-6 rounded-xl bg-surface border border-borderMuted space-y-4">
          <label className="block text-[13px] font-medium text-textPrimary">
            Your question
            <textarea
              rows={6}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                setStatus('');
              }}
              className="mt-2 w-full p-3.5 rounded-lg bg-background border border-borderMuted focus:border-accent text-[14px] text-textPrimary focus:outline-none resize-none"
            />
          </label>
          <p className="text-[13px] text-textMuted">
            Leave out passwords and personal details. This draft disappears when you leave.
          </p>
          <Button disabled={!message.trim()} onClick={copyDraft}>
            Copy draft
          </Button>
          {status && (
            <p role="status" className="text-[13px] font-medium text-accent">
              {status}
            </p>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
