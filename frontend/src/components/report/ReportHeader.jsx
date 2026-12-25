import React from 'react';
import { Printer, Calendar, Hash } from 'lucide-react';
import Button from '../common/Button';

export default function ReportHeader({ sessionData }) {
  const name = sessionData?.student_name || 'Student';
  const stream = sessionData?.stream || 'Academic Stream';
  const sessionId = sessionData?.session_id || 'CP-SESSION';
  const dateStr = new Date(sessionData.created_at || Date.now()).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="w-full pb-6 border-b border-borderMuted">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="space-y-2.5">
          <p className="text-[13px] font-semibold text-accent">
            Career exploration report
          </p>
          <h1 className="text-[32px] sm:text-[40px] font-semibold tracking-[-0.03em] text-textPrimary leading-[1.1]">
            {name}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-textSecondary">
            <span className="px-2.5 py-0.5 rounded-md bg-secondary text-textPrimary font-medium">
              {stream}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-textMuted" />
              {dateStr}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[12px] text-textMuted">
              <Hash className="w-3.5 h-3.5" />
              {sessionId}
            </span>
          </div>
        </div>

        <div className="no-print shrink-0">
          <Button variant="secondary" size="sm" onClick={() => window.print()} icon={Printer}>
            Print report
          </Button>
        </div>
      </div>
    </div>
  );
}
