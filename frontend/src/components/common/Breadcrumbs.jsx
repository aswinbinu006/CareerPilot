import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function Breadcrumbs({ customCrumbs = null }) {
  const location = useLocation();

  const pathMap = {
    '/dashboard': 'Dashboard',
    '/assessment': 'Assessment',
    '/processing': 'Preparing report',
    '/profile': 'Profile & Settings',
    '/settings': 'Profile & Settings',
    '/support': 'Support',
    '/contact': 'Contact',
    '/privacy': 'Privacy Policy',
    '/terms': 'Terms & Conditions',
    '/cookies': 'Cookie Preferences',
    '/notifications': 'Notifications',
    '/maintenance': 'Service Status',
    '/offline': 'Offline',
    '/reset-password': 'Password Recovery',
    '/verify-email': 'Email Verification',
  };

  const currentPath = location.pathname;
  if (currentPath === '/') return null;

  let crumbs = customCrumbs;
  if (!crumbs) {
    if (currentPath.startsWith('/report/')) {
      crumbs = [
        { label: 'Dashboard', path: '/dashboard' },
        { label: 'Report', path: currentPath },
      ];
    } else {
      crumbs = [{ label: pathMap[currentPath] || 'Page', path: currentPath }];
    }
  }

  return (
    <nav
      aria-label="Breadcrumb"
      className="max-w-5xl w-full mx-auto px-5 sm:px-6 pt-6 pb-1 flex items-center gap-2 text-[13px] text-textMuted no-print"
    >
      <Link to="/" className="hover:text-textPrimary transition-colors">
        Home
      </Link>
      {crumbs.map((crumb, idx) => {
        const isLast = idx === crumbs.length - 1;
        return (
          <React.Fragment key={idx}>
            <ChevronRight className="w-3.5 h-3.5 text-borderStrong shrink-0" />
            {isLast ? (
              <span className="text-textPrimary font-medium truncate max-w-xs">
                {crumb.label}
              </span>
            ) : (
              <Link
                to={crumb.path}
                className="hover:text-textPrimary transition-colors truncate max-w-xs"
              >
                {crumb.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
