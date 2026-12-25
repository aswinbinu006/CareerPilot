import React, { useEffect, useState } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Exploration from '../components/report/Exploration';
import { SkeletonRecommendationCard } from '../components/common/Skeleton';
import { api } from '../services/api';

export default function DemoPage() {
  const [report, setReport] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .demo()
      .then((data) => {
        if (!data?.synthetic) throw new Error();
        if (active) setReport(data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-5 sm:px-6 py-12 space-y-6">
        <div className="pb-6 border-b border-borderMuted space-y-2">
          <p className="text-[13px] font-semibold text-accent">Fictional example</p>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.03em] text-textPrimary">
            Sample report
          </h1>
          <p className="text-[15px] text-textSecondary">
            This is a fictional student. Nothing from this example is saved to your account.
          </p>
        </div>

        {failed ? (
          <p role="alert" className="p-4 rounded-xl bg-danger-light border border-danger-border text-danger text-[14px]">
            Sample unavailable. Please reload to retry.
          </p>
        ) : report ? (
          <>
            <div className="p-4 rounded-xl bg-surfaceLight border border-borderMuted text-[13px] text-textSecondary">
              <span className="font-medium text-textPrimary">Profile: </span>
              {report.profile.stream} · {report.profile.favorite_subjects} ·{' '}
              {report.profile.interests} · {report.profile.career_goals}
            </div>
            <Exploration report={report} />
          </>
        ) : (
          <div>
            <p role="status" className="sr-only">
              Preparing example...
            </p>
            <SkeletonRecommendationCard count={2} />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
