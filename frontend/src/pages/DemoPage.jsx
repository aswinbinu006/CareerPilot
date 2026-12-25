import React, { useEffect, useState } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Exploration from '../components/report/Exploration';
import { api } from '../services/api';

export default function DemoPage() {
  const [report, setReport] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    api.demo().then(data => {
      if (!data?.synthetic) throw new Error();
      if (active) setReport(data);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);
  return <div className="min-h-screen bg-background text-textPrimary">
    <Navbar />
    <main className="max-w-4xl mx-auto px-6 py-14 space-y-6">
      <h1 className="font-serif text-4xl">Sample report</h1>
      <p>This is a fictional student. Nothing from this example is saved to your account.</p>
      {failed ? <p role="alert">Sample unavailable. Please reload to retry.</p> :
        report ? <>
          <p>{report.profile.stream} · {report.profile.favorite_subjects} · {report.profile.interests} · {report.profile.career_goals}</p>
          <Exploration report={report} />
        </> : <p role="status">Preparing example...</p>}
    </main>
    <Footer />
  </div>;
}
