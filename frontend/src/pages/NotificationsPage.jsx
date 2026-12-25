import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { SkeletonList } from '../components/common/Skeleton';
import { Bell, CheckCheck, Calendar, Award, GraduationCap, Compass, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useSlidingIndicator } from '../hooks/useGSAPReveal';

export default function NotificationsPage() {
  const [filter, setFilter] = useState('all');
  const [notifications, setNotifications] = useState([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const { containerRef: filterRef, register: registerFilter, indicatorStyle: filterIndicator } = useSlidingIndicator(filter);

  useEffect(() => {
    const loadDynamicNotifications = async () => {
      setLoading(true);
      const user = api.getCurrentUser();
      let realSessions = [];
      let prefs;

      try {
        const response = await api.getRecentSessions();
        prefs = await api.getAlerts();
        if (response && Array.isArray(response.recent_sessions)) {
          realSessions = response.recent_sessions;
        }
      } catch {
        setFailed(true);
        setLoading(false);
        return;
      }

      const userNotifications = [];
      if (realSessions.length > 0) {
        realSessions.forEach((s, idx) => {
          userNotifications.push({
            id: `session-${s.session_id || idx}`,
            category: 'career',
            title: `Assessment Dossier Finalized: ${s.recommended_degree}`,
            desc: `Report ready for ${s.student_name || user?.name || 'Student'}.`,
            time: s.created_at
              ? new Date(s.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
              : 'Recent',
            read: false,
            icon: Compass,
            link: `/report/${s.session_id}`,
            isExternal: false,
          });
        });
      } else {
        userNotifications.push({
          id: 'welcome-01',
          category: 'career',
          title: 'Welcome to CareerPilot',
          desc: 'Complete the 8-step evaluation to generate career suggestions and practical activities.',
          time: 'Getting started',
          read: false,
          icon: Compass,
          link: '/assessment',
          isExternal: false,
        });
      }

      const officialBulletins = [
        {
          id: 'official-cuet',
          category: 'exams',
          title: 'CUET-UG reference link',
          desc: 'National Testing Agency (NTA) gateway for central and state university admissions.',
          time: 'NTA',
          read: true,
          icon: Calendar,
          link: 'https://cuet.nta.nic.in/',
          isExternal: true,
        },
        {
          id: 'official-nsp',
          category: 'career',
          title: 'National Scholarship Portal (NSP) Central Sector Scheme',
          desc: 'Check the latest scholarship notice for eligibility and deadlines.',
          time: 'NSP',
          read: true,
          icon: Award,
          link: 'https://scholarships.gov.in',
          isExternal: true,
        },
        {
          id: 'official-nta',
          category: 'exams',
          title: 'NTA National Admissions & Examination Portal',
          desc: 'Public gateway for national exam notices and schedules.',
          time: 'NTA',
          read: true,
          icon: GraduationCap,
          link: 'https://nta.ac.in',
          isExternal: true,
        },
      ];

      let read = [];
      try {
        read = JSON.parse(sessionStorage.getItem('careerpilot_report_read') || '[]');
      } catch {}
      const reports = prefs.reports
        ? userNotifications.map((item) => ({
            ...item,
            read: Array.isArray(read) && read.includes(item.id),
          }))
        : [];
      setNotifications([
        ...reports,
        ...officialBulletins.filter((item) =>
          item.id === 'official-nsp' ? prefs.scholarships : prefs.exams
        ),
      ]);
      setLoading(false);
    };

    loadDynamicNotifications();
  }, []);

  const markAllRead = () => {
    try {
      sessionStorage.setItem(
        'careerpilot_report_read',
        JSON.stringify(notifications.map((n) => n.id))
      );
    } catch {}
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const filteredNotifications = notifications.filter((item) => {
    if (filter === 'unread') return !item.read;
    if (filter === 'career') return item.category === 'career';
    if (filter === 'exams') return item.category === 'exams';
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-5 sm:px-6 py-10 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-6 border-b border-borderMuted">
          <div>
            <p className="text-[13px] font-medium text-textMuted mb-1">Inbox</p>
            <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.03em] text-textPrimary">
              Notifications
            </h1>
            <p className="text-[14px] text-textSecondary mt-1">
              Your saved reports and official links. Check each portal for current deadlines.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface hover:bg-surfaceLight border border-borderMuted text-[13px] font-medium text-textPrimary transition-colors cursor-pointer self-start sm:self-auto shrink-0"
            >
              <CheckCheck className="w-4 h-4 text-accent" />
              <span>Mark all read</span>
            </button>
          )}
        </div>

        <div
          ref={filterRef}
          className="relative flex items-center gap-0.5 p-1 rounded-lg bg-secondary border border-borderMuted mb-6 w-fit max-w-full overflow-x-auto"
        >
          <span
            aria-hidden="true"
            className="absolute top-1 bottom-1 rounded-md bg-surface shadow-subtle transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              opacity: filterIndicator.opacity,
              left: filterIndicator.left,
              width: filterIndicator.width,
            }}
          />
          {[
            ['all', `All (${notifications.length})`],
            ['unread', `Unread (${unreadCount})`],
            ['career', 'Reports & Aid'],
            ['exams', 'Exam Portals'],
          ].map(([key, label]) => (
            <button
              key={key}
              ref={registerFilter(key)}
              type="button"
              onClick={() => setFilter(key)}
              className={`relative z-10 px-3 py-1.5 rounded-md text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer tabular-nums ${
                filter === key
                  ? 'text-textPrimary'
                  : 'text-textSecondary hover:text-textPrimary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <SkeletonList count={4} />
        ) : filteredNotifications.length === 0 ? (
          <div className="py-14 px-6 text-center rounded-xl bg-surface border border-dashed border-borderStrong">
            <Bell className="w-6 h-6 text-textMuted mx-auto mb-3" />
            <h3 className="text-[17px] font-semibold text-textPrimary mb-1">
              You’re caught up
            </h3>
            <p className="text-[13px] text-textSecondary">
              {failed
                ? 'Could not load notifications. Please retry.'
                : 'No notifications in this view.'}
            </p>
          </div>
        ) : (
          <div key={filter} className="bg-surface border border-borderMuted rounded-xl divide-y divide-borderMuted overflow-hidden animate-fade-in">
            {filteredNotifications.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className={`p-5 flex items-start gap-4 transition-colors ${
                    !item.read ? 'bg-accent-light/40' : ''
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      !item.read
                        ? 'bg-accent text-white'
                        : 'bg-secondary text-textSecondary'
                    }`}
                  >
                    <Icon className="w-4 h-4 stroke-[1.75]" />
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-1">
                      <h4 className="text-[15px] font-semibold text-textPrimary leading-snug">
                        {item.title}
                      </h4>
                      <span className="text-[12px] text-textMuted shrink-0 tabular-nums">
                        {item.time}
                      </span>
                    </div>

                    <p className="text-[13px] text-textSecondary leading-relaxed mb-2.5">
                      {item.desc}
                    </p>

                    {item.isExternal ? (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[13px] font-medium text-accent hover:underline"
                      >
                        <span>Official portal</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <Link
                        to={item.link}
                        className="inline-flex items-center gap-1 text-[13px] font-medium text-accent hover:underline"
                      >
                        <span>Open details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
