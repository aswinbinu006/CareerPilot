import React from 'react';

export default function LoadingSkeleton({ className = '', lines = 1 }) {
  return (
    <div className="space-y-3 w-full animate-pulse" aria-busy="true" aria-label="Loading">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={`bg-secondary rounded-md h-4 ${className}`}
          style={{ width: lines > 1 && i === lines - 1 ? '62%' : '100%' }}
        />
      ))}
    </div>
  );
}
