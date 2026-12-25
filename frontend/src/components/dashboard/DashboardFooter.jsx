import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function DashboardFooter() {
  return (
    <footer className="w-full bg-surface border-t border-borderMuted py-5 px-5 sm:px-6 no-print mt-auto">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[13px] text-textSecondary">
        <div className="flex items-center gap-2.5">
          <span className="w-5 h-5 rounded bg-accent flex items-center justify-center text-white">
            <Compass className="w-3 h-3 stroke-[2.2]" />
          </span>
          <span className="font-semibold text-textPrimary">CareerPilot</span>
          <span className="text-borderStrong">·</span>
          <span className="text-textMuted">Confirm admissions details with the issuing authority.</span>
        </div>

        <div className="flex items-center gap-5">
          <Link to="/support" className="hover:text-textPrimary transition-colors">Support</Link>
          <Link to="/privacy" className="hover:text-textPrimary transition-colors">Privacy</Link>
          <Link to="/notifications" className="hover:text-textPrimary transition-colors">Notifications</Link>
          <Link to="/settings" className="hover:text-textPrimary transition-colors">Settings</Link>
        </div>
      </div>
    </footer>
  );
}
