import React, { useEffect } from 'react';
import { AlertCircle, X } from 'lucide-react';

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isDestructive = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4 animate-backdrop-in no-print"
      onClick={onCancel}
    >
      <div
        className="max-w-md w-full bg-surface p-6 rounded-xl border border-borderMuted shadow-popover text-textPrimary animate-panel-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
            <span
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                isDestructive
                  ? 'bg-danger-light text-danger'
                  : 'bg-accent-light text-accent'
              }`}
            >
              <AlertCircle className="w-4 h-4 stroke-[2]" />
            </span>
            <h3 className="text-lg font-semibold text-textPrimary leading-tight">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="p-1.5 rounded-md text-textMuted hover:text-textPrimary hover:bg-secondary transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-textSecondary leading-relaxed mb-6 pl-12">
          {message}
        </p>

        <div className="flex items-center justify-end gap-2.5 text-sm">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg bg-surface hover:bg-surfaceLight border border-borderMuted text-textPrimary font-medium transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-white font-medium transition-colors cursor-pointer ${
              isDestructive
                ? 'bg-danger hover:opacity-90'
                : 'bg-accent hover:bg-accent-hover'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
