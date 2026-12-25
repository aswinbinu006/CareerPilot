import React from 'react';

export default function AgentStoryteller({ studentName, isCompleted }) {
  return <section role="status" aria-live="polite" className="max-w-md mx-auto space-y-4 text-center">
    <div className="mx-auto w-12 h-12 rounded-full border-2 border-borderMuted border-t-accent motion-safe:animate-spin" />
    <h1 className="text-3xl font-serif">{isCompleted ? 'Your report is ready' : 'Preparing your report'}</h1>
    <p>{isCompleted ? 'Opening your saved results...' : studentName + ', we are comparing your answers with career paths and checking available references.'}</p>
  </section>;
}
