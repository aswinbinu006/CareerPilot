import React from 'react';

/**
 * Centralized, accessible, dimension-matched Skeleton Loading System.
 * All decorative skeleton shapes are hidden from assistive technology;
 * container wrappers set aria-busy="true" with a single concise status label.
 */

export function Skeleton({ className = '', style }) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer rounded-md ${className}`}
      style={style}
    />
  );
}

export function SkeletonHeading({ width = '60%', size = 'lg', className = '' }) {
  const heights = {
    sm: 'h-5',
    md: 'h-6',
    lg: 'h-8',
    xl: 'h-10 sm:h-12',
  };
  return (
    <Skeleton
      className={`${heights[size] || heights.lg} rounded-lg ${className}`}
      style={{ width }}
    />
  );
}

export function SkeletonText({ lines = 3, className = '', lastWidth = '65%' }) {
  return (
    <div className={`space-y-2.5 ${className}`} aria-hidden="true">
      {Array.from({ length: lines }).map((_, idx) => (
        <Skeleton
          key={idx}
          className="h-3.5 rounded"
          style={{ width: lines > 1 && idx === lines - 1 ? lastWidth : '100%' }}
        />
      ))}
    </div>
  );
}

export function SkeletonImage({ aspect = 'aspect-[16/9]', className = '' }) {
  return (
    <Skeleton className={`w-full ${aspect} rounded-xl ${className}`} />
  );
}

export function SkeletonAvatar({ size = 'md', className = '' }) {
  const dims = {
    sm: 'w-8 h-8 rounded-md',
    md: 'w-10 h-10 rounded-lg',
    lg: 'w-12 h-12 rounded-xl',
  };
  return <Skeleton className={`${dims[size] || dims.md} shrink-0 ${className}`} />;
}

export function SkeletonButton({ width = 'w-32', size = 'md', className = '' }) {
  const heights = {
    sm: 'h-8',
    md: 'h-10',
    lg: 'h-12',
  };
  return (
    <Skeleton className={`${heights[size] || heights.md} ${width} rounded-lg ${className}`} />
  );
}

export function SkeletonCard({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`p-5 sm:p-6 rounded-xl bg-surface border border-borderMuted space-y-4 ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-20 rounded-md" />
        <Skeleton className="h-4 w-12 rounded" />
      </div>
      <SkeletonHeading width="72%" size="md" />
      <SkeletonText lines={3} />
      <div className="pt-3 border-t border-borderMuted flex items-center justify-between gap-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-16" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 4, cols = 'grid-cols-1 md:grid-cols-2', className = '' }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading items"
      className={`grid ${cols} gap-4 sm:gap-5 ${className}`}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={idx} />
      ))}
      <span className="sr-only">Loading...</span>
    </div>
  );
}

export function SkeletonChart({ className = '' }) {
  const heights = [42, 68, 54, 88, 60, 78, 48];
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading chart"
      className={`p-5 sm:p-6 rounded-xl bg-surface border border-borderMuted space-y-4 ${className}`}
    >
      <div className="flex items-center justify-between">
        <SkeletonHeading width="40%" size="sm" />
        <Skeleton className="h-6 w-20 rounded-md" />
      </div>
      <div className="h-44 flex items-end gap-3 pt-4" aria-hidden="true">
        {heights.map((h, i) => (
          <Skeleton
            key={i}
            className="flex-1 rounded-t-md rounded-b-none"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
      <span className="sr-only">Loading chart...</span>
    </div>
  );
}

export function SkeletonTable({ rows = 4, cols = 4, className = '' }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading table"
      className={`rounded-xl bg-surface border border-borderMuted overflow-hidden ${className}`}
    >
      <div className="grid gap-4 p-4 bg-surfaceLight border-b border-borderMuted" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }} aria-hidden="true">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-3.5 w-2/3" />
        ))}
      </div>
      <div className="divide-y divide-borderMuted" aria-hidden="true">
        {Array.from({ length: rows }).map((_, r) => (
          <div
            key={r}
            className="grid gap-4 p-4"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: cols }).map((_, c) => (
              <Skeleton key={c} className="h-4" style={{ width: c === 0 ? '85%' : '65%' }} />
            ))}
          </div>
        ))}
      </div>
      <span className="sr-only">Loading table...</span>
    </div>
  );
}

export function SkeletonList({ count = 4, className = '' }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading list"
      className={`bg-surface border border-borderMuted rounded-xl divide-y divide-borderMuted overflow-hidden ${className}`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-5 flex items-start gap-4" aria-hidden="true">
          <SkeletonAvatar size="sm" />
          <div className="flex-1 space-y-2.5 min-w-0">
            <div className="flex justify-between gap-4">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3.5 w-14 shrink-0" />
            </div>
            <Skeleton className="h-3.5 w-5/6" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading list...</span>
    </div>
  );
}

export function SkeletonCareerCard({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`p-5 sm:p-6 rounded-xl bg-surface border border-borderMuted space-y-4 ${className}`}
    >
      <div className="flex items-start justify-between gap-4 pb-3 border-b border-borderMuted">
        <SkeletonHeading width="55%" size="md" />
        <div className="space-y-1.5 w-20 shrink-0">
          <Skeleton className="h-5 w-12 ml-auto" />
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
      </div>
      <SkeletonText lines={2} lastWidth="78%" />
      <Skeleton className="h-16 w-full rounded-lg" />
      <div className="pt-2 border-t border-borderMuted space-y-2">
        <Skeleton className="h-3.5 w-4/5" />
        <Skeleton className="h-3.5 w-2/5" />
      </div>
    </div>
  );
}

export function SkeletonRecommendationCard({ count = 2, className = '' }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading recommendations"
      className={`space-y-5 ${className}`}
    >
      <div className="p-5 sm:p-6 rounded-xl bg-surface border border-borderMuted space-y-4" aria-hidden="true">
        <SkeletonHeading width="45%" size="md" />
        <SkeletonText lines={2} lastWidth="80%" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Skeleton className="h-14 rounded-lg" />
          <Skeleton className="h-14 rounded-lg" />
          <Skeleton className="h-14 rounded-lg" />
        </div>
      </div>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCareerCard key={i} />
      ))}
      <span className="sr-only">Loading recommendations...</span>
    </div>
  );
}

export function SkeletonProductPreview({ className = '' }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading interactive preview"
      className={`rounded-xl bg-surface border border-borderMuted overflow-hidden ${className}`}
    >
      <div className="px-4 py-3 border-b border-borderMuted bg-surfaceLight flex items-center justify-between" aria-hidden="true">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-7 w-40 rounded-md" />
      </div>
      <div className="p-5 sm:p-6 space-y-5" aria-hidden="true">
        <div className="flex justify-between gap-4 pb-4 border-b border-borderMuted">
          <div className="space-y-2 flex-1">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-6 w-2/3" />
          </div>
          <Skeleton className="h-10 w-16 shrink-0" />
        </div>
        <div className="space-y-3.5">
          {[100, 75, 50].map((w) => (
            <div key={w} className="space-y-1.5">
              <div className="flex justify-between">
                <Skeleton className="h-3.5 w-40" />
                <Skeleton className="h-3.5 w-6" />
              </div>
              <Skeleton className="h-1.5 w-full rounded-full" />
            </div>
          ))}
        </div>
        <Skeleton className="h-20 w-full rounded-lg" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <span className="sr-only">Loading preview...</span>
    </div>
  );
}

export function SkeletonDashboard({ className = '' }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading dashboard" className={`space-y-6 ${className}`}>
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-surface border border-borderMuted rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-borderMuted overflow-hidden" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="p-5 space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-20" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>
      <SkeletonList count={3} />
      <span className="sr-only">Loading dashboard...</span>
    </div>
  );
}

export function SkeletonAssessment({ className = '' }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading assessment" className={`w-full max-w-xl mx-auto space-y-6 py-10 ${className}`}>
      <div className="space-y-2.5" aria-hidden="true">
        <Skeleton className="h-3.5 w-16" />
        <SkeletonHeading width="85%" size="lg" />
        <SkeletonText lines={2} />
      </div>
      <div className="space-y-3" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-xl" />
        ))}
      </div>
      <div className="pt-4 border-t border-borderMuted flex justify-end" aria-hidden="true">
        <SkeletonButton width="w-28" />
      </div>
      <span className="sr-only">Loading assessment...</span>
    </div>
  );
}

export function SkeletonProfile({ className = '' }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading profile" className={`space-y-5 max-w-lg ${className}`}>
      <div className="space-y-2" aria-hidden="true">
        <SkeletonHeading width="45%" size="md" />
        <Skeleton className="h-3.5 w-3/4" />
      </div>
      <div className="space-y-4" aria-hidden="true">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading profile...</span>
    </div>
  );
}

export function SkeletonPage({ className = '' }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading page" className={`shell-fluid py-10 sm:py-14 space-y-8 ${className}`}>
      <div className="space-y-3 max-w-2xl" aria-hidden="true">
        <Skeleton className="h-4 w-28" />
        <SkeletonHeading width="75%" size="xl" />
        <SkeletonText lines={2} />
      </div>
      <SkeletonGrid count={4} cols="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" />
      <span className="sr-only">Loading page...</span>
    </div>
  );
}

export default Skeleton;
