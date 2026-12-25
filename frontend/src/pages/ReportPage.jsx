import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { SkeletonRecommendationCard } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Exploration from '../components/report/Exploration';
import ReportHeader from '../components/report/ReportHeader';
import BestCareerMatch from '../components/report/BestCareerMatch';
import WhyThisFits from '../components/report/WhyThisFits';
import ResearchSources from '../components/report/ResearchSources';
import RoadmapTimeline from '../components/report/RoadmapTimeline';
import SkillsRoadmap from '../components/report/SkillsRoadmap';
import BackupOptions from '../components/report/BackupOptions';
import Breadcrumbs from '../components/common/Breadcrumbs';
import CopyButton from '../components/common/CopyButton';
import { ArrowLeft, Printer } from 'lucide-react';
import { api } from '../services/api';

export default function ReportPage() {
  const { sessionId } = useParams();
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      setLoading(true);
      setError(null);
      setReportData(null);
      try {
        const result = await api.getReport(sessionId);
        if (isMounted) {
          if (result) setReportData(result);
          else throw new Error('Report data not found for this session identifier.');
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Unable to retrieve your career report.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (sessionId) loadData();
    return () => {
      isMounted = false;
    };
  }, [sessionId]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />

      <Breadcrumbs
        customCrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: `Report ${sessionId}`, path: `/report/${sessionId}` },
        ]}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-5 sm:px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-7 no-print">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-textSecondary hover:text-textPrimary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to dashboard</span>
          </Link>

          {reportData && (
            <div className="flex items-center gap-2">
              <CopyButton
                text={window.location.href}
                label="Copy private link"
                successLabel="Link copied"
              />
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-accent hover:bg-accent-hover text-white rounded-lg text-[13px] font-medium transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print report</span>
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <SkeletonRecommendationCard count={2} />
        ) : error ? (
          <ErrorState
            title="Could not load report"
            message={error}
            onRetry={() => window.location.reload()}
          />
        ) : !reportData ? (
          <EmptyState
            variant="assessments"
            title="Career report not found"
            description="No record matching this session ID exists in your account."
            actionText="Start new assessment"
            actionLink="/assessment"
          />
        ) : (
          <article className="w-full space-y-6">
            <ReportHeader sessionData={reportData} />

            {reportData.recommendation?.version === 2 ? (
              <Exploration report={reportData} />
            ) : (
              <>
                <p className="p-4 rounded-xl border border-warning-border bg-warning-light text-warning text-[14px]">
                  Legacy report. Treat estimates and admission claims as unverified.
                </p>
                <BestCareerMatch
                  recommendation={reportData.recommendation}
                  confidence={reportData.confidence}
                />
                <WhyThisFits
                  recommendation={reportData.recommendation}
                  markdownContent={reportData.report_markdown}
                  stream={reportData.stream}
                />
                <ResearchSources pathway={reportData.pathway_research} />
                <RoadmapTimeline
                  recommendation={reportData.recommendation}
                  markdownContent={reportData.report_markdown}
                  stream={reportData.stream}
                />
                <SkillsRoadmap
                  recommendation={reportData.recommendation}
                  markdownContent={reportData.report_markdown}
                  stream={reportData.stream}
                />
                <BackupOptions
                  recommendation={reportData.recommendation}
                  markdownContent={reportData.report_markdown}
                  stream={reportData.stream}
                />
              </>
            )}

            <div className="pt-6 mt-10 border-t border-borderMuted text-[12px] text-textMuted flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span>CareerPilot · Private student report</span>
              <div className="flex items-center gap-2">
                <span>Session ID:</span>
                <CopyButton text={reportData.session_id} label={reportData.session_id} />
              </div>
            </div>
          </article>
        )}
      </main>

      <Footer />
    </div>
  );
}
