import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import DashboardFooter from '../components/dashboard/DashboardFooter';
import Button from '../components/common/Button';
import { SkeletonDashboard } from '../components/common/Skeleton';
import ErrorState from '../components/common/ErrorState';
import {
  Compass,
  ArrowUpRight,
  ExternalLink,
  ArrowRight,
  Check,
  Bell,
  Clock,
} from 'lucide-react';
import { api } from '../services/api';
import { useSlidingIndicator } from '../hooks/useGSAPReveal';

const REFERENCE_EXAMS = [
  {
    id: 'jee-main',
    name: 'JEE (Main)',
    stream: 'PCM',
    agency: 'National Testing Agency (NTA)',
    degrees: 'B.Tech, B.E., Integrated M.Tech',
    timeline: 'Check the current notice',
    portal: 'https://jeemain.nta.nic.in',
    status: 'Reference only',
    eligibility: 'Check the current notice',
  },
  {
    id: 'neet-ug',
    name: 'NEET (UG)',
    stream: 'PCB',
    agency: 'National Testing Agency (NTA)',
    degrees: 'MBBS, BDS, BAMS, BHMS, B.Sc Nursing',
    timeline: 'Check the current notice',
    portal: 'https://neet.nta.nic.in/',
    status: 'Reference only',
    eligibility: 'Check the current notice',
  },
  {
    id: 'cuet-ug',
    name: 'CUET (UG)',
    stream: 'All',
    agency: 'National Testing Agency (NTA)',
    degrees: 'B.Com (Hons), B.A., B.Sc, BBA, BMS',
    timeline: 'Check the current notice',
    portal: 'https://cuet.nta.nic.in',
    status: 'Reference only',
    eligibility: 'Check the current notice',
  },
  {
    id: 'clat',
    name: 'CLAT',
    stream: 'Arts',
    agency: 'Consortium of National Law Universities',
    degrees: '5-Year Integrated B.A. LL.B (Hons), B.B.A. LL.B',
    timeline: 'Check the current notice',
    portal: 'https://consortiumofnlus.ac.in',
    status: 'Reference only',
    eligibility: 'Check the current notice',
  },
  {
    id: 'ca-foundation',
    name: 'ICAI CA Foundation',
    stream: 'Commerce',
    agency: 'Institute of Chartered Accountants of India',
    degrees: 'Chartered Accountancy (CA)',
    timeline: 'Check the current notice',
    portal: 'https://www.icai.org',
    status: 'Reference only',
    eligibility: 'Check the current notice',
  },
  {
    id: 'nata',
    name: 'NATA',
    stream: 'PCM',
    agency: 'Council of Architecture (CoA)',
    degrees: 'Bachelor of Architecture (B.Arch)',
    timeline: 'Check the current notice',
    portal: 'https://www.nata.in',
    status: 'Reference only',
    eligibility: 'Check the current notice',
  },
];

const REFERENCE_SCHOLARSHIPS = [
  {
    title: 'Central Sector Scheme of Scholarships for College and University Students',
    provider: 'Department of Higher Education (MoE)',
    amount: 'Check the current notice',
    eligibility: 'Check the current notice',
    portal: 'https://scholarships.gov.in',
    code: 'NSP-CSSS',
  },
  {
    title: 'INSPIRE Scholarship for Higher Education (SHE)',
    provider: 'Department of Science & Technology (DST)',
    amount: 'Check the current notice',
    eligibility: 'Check the current notice',
    portal: 'https://online-inspire.gov.in',
    code: 'DST-INSPIRE',
  },
];

const STREAM_PATHS = [
  {
    id: 'pcm',
    label: 'Engineering & Physical Sciences',
    title: 'PCM & Computing',
    description:
      'Computer Science, Electrical Engineering, Aerospace, Data Science, and Architecture.',
    exams: 'JEE Main, JEE Advanced, BITSAT, State CETs',
    degrees: 'B.Tech, B.E., B.Arch, Integrated BS-MS',
  },
  {
    id: 'pcb',
    label: 'Medical & Biological Sciences',
    title: 'PCB & Life Sciences',
    description:
      'Medicine (MBBS), Dentistry, Biotechnology, Pharmacy, and Veterinary Medicine.',
    exams: 'NEET UG, ICAR AIEEA, AIIMS Nursing',
    degrees: 'MBBS, BDS, B.Pharm, B.Sc Biotech',
  },
  {
    id: 'commerce',
    label: 'Finance & Management',
    title: 'Commerce & Economics',
    description:
      'Accounting, corporate finance, business analytics, economics, and Chartered Accountancy.',
    exams: 'CUET UG, CA Foundation, IPMAT (IIMs)',
    degrees: 'B.Com (Hons), BBA, CA, BMS, Eco (Hons)',
  },
  {
    id: 'arts',
    label: 'Law, Policy & Humanities',
    title: 'Arts, Humanities & Law',
    description:
      'Public administration, corporate law, journalism, design, and behavioral psychology.',
    exams: 'CLAT, AILET, CUET UG, NIFT, NID',
    degrees: 'B.A. LL.B (Hons), B.A. Psychology, B.Des',
  },
];

export default function DashboardPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [recentSessions, setRecentSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [examStreamFilter, setExamStreamFilter] = useState('All');
  const { containerRef: dashTabsRef, register: registerDashTab, indicatorStyle: dashIndicator } = useSlidingIndicator(activeTab);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const user = api.getCurrentUser();
      setCurrentUser(user);
      const sessions = await api.getUserSessions(user);
      setRecentSessions(sessions || []);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    window.addEventListener('careerpilot_auth_changed', loadData);
    return () => window.removeEventListener('careerpilot_auth_changed', loadData);
  }, []);

  const totalSessions = recentSessions.length;
  const latestSession = totalSessions > 0 ? recentSessions[0] : null;
  const studentName = currentUser?.name || 'Student';

  const filteredExams =
    examStreamFilter === 'All'
      ? REFERENCE_EXAMS
      : REFERENCE_EXAMS.filter(
          (ex) => ex.stream === examStreamFilter || ex.stream === 'All'
        );

  const tabs = [
    { id: 'overview', label: 'Reports & activities', count: totalSessions },
    { id: 'exams', label: 'Exam portals' },
    { id: 'scholarships', label: 'National Scholarships (NSP)' },
    { id: 'streams', label: 'Stream Pathfinder' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />

      <main className="flex-1 shell-fluid py-8 sm:py-10">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6">
          <div>
            <p className="text-[13px] font-medium text-textMuted mb-1">
              Workspace
            </p>
            <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-textPrimary">
              Welcome back, {studentName}
            </h1>
            <p className="text-[14px] text-textSecondary mt-1">
              Review your saved reports and official reference links.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/notifications"
              aria-label="Notifications"
              title="Notifications"
              className="p-2.5 rounded-lg bg-surface hover:bg-surfaceLight text-textSecondary hover:text-textPrimary border border-borderMuted transition-colors"
            >
              <Bell className="w-4 h-4" />
            </Link>
            <Link to="/assessment">
              <Button variant="primary" size="md" icon={Compass}>
                {totalSessions > 0 ? 'New assessment' : 'Start assessment'}
              </Button>
            </Link>
          </div>
        </div>

        {/* Summary Strip (Stripe-style hairline KPI row) */}
        {!loading && !error && (
          <div className="grid grid-cols-2 lg:grid-cols-4 bg-surface border border-borderMuted rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-borderMuted mb-8 overflow-hidden">
            <div className="p-5">
              <span className="text-[12px] font-medium text-textMuted block mb-1.5">
                Saved reports
              </span>
              <span className="text-[24px] font-semibold tracking-[-0.02em] text-textPrimary tabular-nums block">
                {totalSessions}
              </span>
              <span className="text-[12px] text-textSecondary mt-0.5 block">
                {totalSessions > 0 ? 'Stored in your account' : 'No assessments yet'}
              </span>
            </div>

            <div className="p-5 border-l border-borderMuted lg:border-l-0">
              <span className="text-[12px] font-medium text-textMuted block mb-1.5">
                Latest direction
              </span>
              <span className="text-[17px] font-semibold text-textPrimary leading-snug block truncate">
                {latestSession?.recommended_degree || 'Pending'}
              </span>
              <span className="text-[12px] text-textSecondary mt-1 block">
                {latestSession?.stream || 'Complete an assessment'}
              </span>
            </div>

            <div className="p-5">
              <span className="text-[12px] font-medium text-textMuted block mb-1.5">
                Admissions info
              </span>
              <span className="text-[17px] font-semibold text-textPrimary block">
                Reference only
              </span>
              <span className="text-[12px] text-textSecondary mt-1 block">
                Verify current notices
              </span>
            </div>

            <div className="p-5 border-l border-borderMuted lg:border-l-0">
              <span className="text-[12px] font-medium text-textMuted block mb-1.5">
                Scoring method
              </span>
              <span className="text-[17px] font-semibold text-textPrimary block">
                3 scored inputs
              </span>
              <span className="text-[12px] text-textSecondary mt-1 block">
                Goals, interests, subjects
              </span>
            </div>
          </div>
        )}

        {/* Horizontal Underline Tabs */}
        {totalSessions > 0 && (
          <div
            ref={dashTabsRef}
            role="tablist"
            aria-label="Dashboard sections"
            className="relative flex items-center gap-6 border-b border-borderMuted mb-8 overflow-x-auto no-scrollbar"
          >
            <span
              aria-hidden="true"
              className="absolute bottom-0 h-[2px] bg-accent transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: dashIndicator.opacity,
                left: dashIndicator.left,
                width: dashIndicator.width,
              }}
            />
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={registerDashTab(tab.id)}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 text-[14px] font-medium whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? 'text-textPrimary font-semibold'
                      : 'text-textSecondary hover:text-textPrimary'
                  }`}
                >
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && (
                    <span className="text-[12px] px-1.5 py-0.5 rounded-md bg-secondary text-textSecondary tabular-nums">
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Loading & Error */}
        {loading && <SkeletonDashboard />}

        {error && <ErrorState message={error} onRetry={loadData} />}

        {/* Tab 1: Overview */}
        {!loading && !error && activeTab === 'overview' && (
          <div key="overview" className="space-y-8 animate-fade-in">
            {totalSessions === 0 ? (
              <div className="p-7 sm:p-10 rounded-xl bg-surface border border-borderMuted shadow-subtle">
                <div className="max-w-2xl">
                  <span className="text-[13px] font-semibold text-accent block mb-2">
                    Getting started
                  </span>
                  <h2 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.025em] text-textPrimary mb-3 leading-tight">
                    Take the 8-step assessment to generate your first report.
                  </h2>
                  <p className="text-[15px] text-textSecondary leading-relaxed mb-7">
                    Tell us your stream, subjects, interests, budget, and goals. Your report lists the matched keywords, suggests a short activity to test the field, and lets you calculate yearly costs.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 pb-7 mb-7 border-b border-borderMuted text-[14px]">
                    {[
                      'Transparent 9-point preference breakdown',
                      'Practical weekly activity for each direction',
                      'Annual INR budget calculator',
                      'Links to official issuing authorities',
                    ].map((item) => (
                      <div key={item} className="flex items-start gap-2.5 text-textPrimary">
                        <Check className="w-4 h-4 text-accent stroke-[2.2] shrink-0 mt-1" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <Link to="/assessment">
                      <Button variant="primary" size="lg" icon={ArrowRight} iconPosition="right">
                        Begin 8-Step Assessment
                      </Button>
                    </Link>
                    <span className="text-[13px] text-textMuted inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      About 5 minutes · Free
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Saved Reports List */}
                <section>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h2 className="text-[18px] font-semibold text-textPrimary">
                      Saved reports
                    </h2>
                    <Link
                      to="/assessment"
                      className="text-[13px] font-medium text-accent hover:underline inline-flex items-center gap-1"
                    >
                      <span>Run again</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="bg-surface border border-borderMuted rounded-xl divide-y divide-borderMuted overflow-hidden">
                    {recentSessions.map((session) => {
                      const formattedDate = session.created_at
                        ? new Date(session.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '';

                      return (
                        <div
                          key={session.session_id}
                          className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surfaceLight/60 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <h3 className="text-[16px] font-semibold text-textPrimary">
                                {session.recommended_degree}
                              </h3>
                              <span className="px-2 py-0.5 rounded-md text-[12px] font-medium bg-accent-light text-accent">
                                {session.stream}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-textSecondary">
                              <span>{session.student_name || studentName}</span>
                              {formattedDate && (
                                <>
                                  <span className="text-borderStrong">·</span>
                                  <span>{formattedDate}</span>
                                </>
                              )}
                              <span className="text-borderStrong">·</span>
                              <span className="font-mono text-[12px] text-textMuted">
                                {session.session_id}
                              </span>
                            </div>
                          </div>

                          <Link
                            to={`/report/${session.session_id}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface hover:bg-secondary border border-borderMuted text-[13px] font-medium text-textPrimary shrink-0 transition-colors self-start sm:self-center"
                          >
                            <span>Open report</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-textMuted" />
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Quick Reference Links Preview */}
                <section>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div>
                      <h2 className="text-[18px] font-semibold text-textPrimary">
                        Entrance exam directory
                      </h2>
                      <p className="text-[13px] text-textSecondary">
                        Static reference links only. Check the current notice before applying.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('exams')}
                      className="text-[13px] font-medium text-accent hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <span>View all</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {REFERENCE_EXAMS.slice(0, 3).map((exam) => (
                      <a
                        key={exam.id}
                        href={exam.portal}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="card-lift p-5 rounded-xl bg-surface border border-borderMuted hover:border-accent/50 flex flex-col justify-between group"
                      >
                        <div>
                          <div className="flex items-center justify-between text-[12px] mb-2">
                            <span className="font-medium text-accent">{exam.stream}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-textMuted group-hover:text-accent" />
                          </div>
                          <h3 className="text-[16px] font-semibold text-textPrimary mb-1">
                            {exam.name}
                          </h3>
                          <p className="text-[13px] text-textSecondary">{exam.degrees}</p>
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>
        )}

        {/* Tab 2: Exams Directory */}
        {!loading && !error && activeTab === 'exams' && (
          <div key="exams" className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-[22px] font-semibold text-textPrimary">
                  Entrance examination directory
                </h2>
                <p className="text-[14px] text-textSecondary mt-0.5">
                  These links are reference only. Always verify dates and rules on the issuing portal.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-secondary border border-borderMuted flex-wrap">
                {['All', 'PCM', 'PCB', 'Commerce', 'Arts'].map((stream) => (
                  <button
                    key={stream}
                    type="button"
                    onClick={() => setExamStreamFilter(stream)}
                    className={`px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors cursor-pointer ${
                      examStreamFilter === stream
                        ? 'bg-surface text-textPrimary shadow-subtle'
                        : 'text-textSecondary hover:text-textPrimary'
                    }`}
                  >
                    {stream === 'All' ? 'All' : stream}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-surface border border-borderMuted rounded-xl divide-y divide-borderMuted overflow-hidden">
              {filteredExams.map((exam) => (
                <div
                  key={exam.id}
                  className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[17px] font-semibold text-textPrimary">
                        {exam.name}
                      </h3>
                      <span className="px-2 py-0.5 rounded-md text-[12px] font-medium bg-accent-light text-accent">
                        {exam.stream}
                      </span>
                    </div>
                    <p className="text-[13px] text-textSecondary">{exam.agency}</p>
                    <p className="text-[13px] text-textPrimary">{exam.degrees}</p>
                  </div>

                  <a
                    href={exam.portal}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface hover:bg-surfaceLight border border-borderMuted hover:border-borderStrong text-[13px] font-medium text-textPrimary transition-colors shrink-0 self-start md:self-center"
                  >
                    <span>Official portal</span>
                    <ExternalLink className="w-3.5 h-3.5 text-textMuted" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Scholarships */}
        {!loading && !error && activeTab === 'scholarships' && (
          <div key="scholarships" className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-[22px] font-semibold text-textPrimary">
                National scholarships
              </h2>
              <p className="text-[14px] text-textSecondary mt-0.5">
                Examples only. Verify current funding, deadlines, and eligibility directly with each provider.
              </p>
            </div>

            <div className="bg-surface border border-borderMuted rounded-xl divide-y divide-borderMuted overflow-hidden">
              {REFERENCE_SCHOLARSHIPS.map((sch) => (
                <div
                  key={sch.code}
                  className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-[12px]">
                      <span className="font-mono font-medium px-2 py-0.5 rounded-md bg-secondary text-textSecondary">
                        {sch.code}
                      </span>
                      <span className="text-textMuted">{sch.provider}</span>
                    </div>
                    <h3 className="text-[17px] font-semibold text-textPrimary leading-snug">
                      {sch.title}
                    </h3>
                    <p className="text-[13px] text-textSecondary">
                      Eligibility & amount: {sch.eligibility}
                    </p>
                  </div>

                  <a
                    href={sch.portal}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-[13px] font-medium transition-colors shrink-0 self-start md:self-center"
                  >
                    <span>Open portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Streams */}
        {!loading && !error && activeTab === 'streams' && (
          <div key="streams" className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-[22px] font-semibold text-textPrimary">
                Class 12 stream overview
              </h2>
              <p className="text-[14px] text-textSecondary mt-0.5">
                Compare typical degrees and entrance exams across streams.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {STREAM_PATHS.map((item) => (
                <div
                  key={item.id}
                  className="p-6 rounded-xl bg-surface border border-borderMuted flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[12px] font-medium text-accent block mb-1.5">
                      {item.label}
                    </span>
                    <h3 className="text-[20px] font-semibold text-textPrimary mb-2">
                      {item.title}
                    </h3>
                    <p className="text-[14px] text-textSecondary leading-relaxed mb-4">
                      {item.description}
                    </p>
                    <div className="space-y-1.5 text-[13px] text-textSecondary pt-3 border-t border-borderMuted mb-5">
                      <div>
                        <span className="font-medium text-textPrimary">Exams: </span>
                        {item.exams}
                      </div>
                      <div>
                        <span className="font-medium text-textPrimary">Degrees: </span>
                        {item.degrees}
                      </div>
                    </div>
                  </div>
                  <Link
                    to={`/assessment?stream=${item.id}`}
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent hover:underline"
                  >
                    <span>Start with {item.title.split(' ')[0]}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <DashboardFooter />
    </div>
  );
}
