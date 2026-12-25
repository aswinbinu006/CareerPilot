import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export default function CopyButton({
  text,
  label = 'Copy',
  successLabel = 'Copied',
  className = '',
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${text}`}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium border transition-colors cursor-pointer ${
        copied
          ? 'bg-accent-light text-accent border-accent/30'
          : 'bg-surface hover:bg-surfaceLight text-textSecondary hover:text-textPrimary border-borderMuted'
      } ${className}`}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 stroke-[2]" />
          <span>{successLabel}</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 stroke-[1.75]" />
          {label && <span>{label}</span>}
        </>
      )}
    </button>
  );
}
