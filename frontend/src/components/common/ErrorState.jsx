import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from './Button';

export default function ErrorState({
  title = 'Could not load this section',
  message = 'Unable to reach the CareerPilot server right now. Check your connection and try again.',
  onRetry,
}) {
  return (
    <div className="w-full p-8 rounded-xl border border-danger-border bg-danger-light flex flex-col items-center text-center">
      <div className="w-10 h-10 rounded-lg bg-surface border border-danger-border flex items-center justify-center text-danger mb-4">
        <AlertCircle className="w-5 h-5 stroke-[1.75]" />
      </div>
      <h3 className="text-lg font-semibold text-textPrimary mb-1.5">
        {title}
      </h3>
      <p className="text-sm text-textSecondary max-w-md mb-5 leading-relaxed">
        {message}
      </p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} icon={RefreshCw}>
          Retry
        </Button>
      )}
    </div>
  );
}
