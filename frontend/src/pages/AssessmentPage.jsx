import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import ProgressStepper from '../components/assessment/ProgressStepper';
import Step1Personal from '../components/assessment/Step1Personal';
import Step2Stream from '../components/assessment/Step2Stream';
import Step3Marks from '../components/assessment/Step3Marks';
import Step4Subjects from '../components/assessment/Step4Subjects';
import Step5Interests from '../components/assessment/Step5Interests';
import Step6Budget from '../components/assessment/Step6Budget';
import Step7Location from '../components/assessment/Step7Location';
import Step8Goals from '../components/assessment/Step8Goals';
import { SkeletonAssessment } from '../components/common/Skeleton';
import { api } from '../services/api';
import { CheckCircle2, RotateCcw, ArrowUpRight, Calendar, LayoutDashboard } from 'lucide-react';

export default function AssessmentPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const currentUser = api.getCurrentUser();
  const draftKey = currentUser?.email
    ? `careerpilot_assessment_draft_${currentUser.email.toLowerCase().trim()}`
    : 'careerpilot_assessment_draft';

  const [checkingHistory, setCheckingHistory] = useState(true);
  const [previousSessions, setPreviousSessions] = useState([]);
  const [retakeRequested, setRetakeRequested] = useState(
    searchParams.get('retake') === 'true'
  );

  const [formData, setFormData] = useState(() => {
    try {
      const saved = !currentUser?.supervised && sessionStorage.getItem(draftKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.name && currentUser?.name) parsed.name = currentUser.name;
        return parsed;
      }
    } catch {}
    return {
      name: currentUser?.name || '',
      stream:
        searchParams.get('stream') === 'pcm'
          ? 'PCM (Physics, Chemistry, Maths)'
          : searchParams.get('stream') === 'pcb'
          ? 'PCB (Physics, Chemistry, Biology)'
          : searchParams.get('stream') === 'commerce'
          ? 'Commerce with Maths'
          : searchParams.get('stream') === 'arts'
          ? 'Arts / Humanities'
          : '',
      marks: '',
      favorite_subjects: '',
      interests: '',
      budget: '',
      preferred_location: '',
      career_goals: '',
    };
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState('forward');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchUserHistory = async () => {
      setCheckingHistory(true);
      try {
        const user = api.getCurrentUser();
        const sessions = await api.getUserSessions(user);
        if (isMounted) setPreviousSessions(sessions || []);
      } catch {
        if (isMounted) setPreviousSessions([]);
      } finally {
        if (isMounted) setCheckingHistory(false);
      }
    };
    fetchUserHistory();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (retakeRequested || previousSessions.length === 0) {
      try {
        if (!currentUser?.supervised) sessionStorage.setItem(draftKey, JSON.stringify(formData));
      } catch {}
    }
  }, [formData, retakeRequested, previousSessions.length, draftKey]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setDirection('forward');
    setCurrentStep((prev) => Math.min(prev + 1, 8));
  };

  const handleBack = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setDirection('back');
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleStartRetake = () => {
    try {
      sessionStorage.removeItem(draftKey);
    } catch {}
    setRetakeRequested(true);
    setCurrentStep(1);
    setSearchParams({ retake: 'true' }, { replace: true });
  };

  const handleSubmit = async (consent) => {
    if (consent !== true || isSubmitting) return;
    setIsSubmitting(true);
    const submissionData = {
      ...formData,
      request_id: crypto.randomUUID(),
      consent,
      adult_account: !currentUser?.supervised,
      name: formData.name || currentUser?.name || 'Class 12 Student',
      user_email: currentUser?.email || '',
    };
    if (currentUser?.supervised) api.stageMinorProfile(submissionData);
    else sessionStorage.setItem('careerpilot_active_profile', JSON.stringify(submissionData));
    try {
      sessionStorage.removeItem(draftKey);
    } catch {}
    navigate('/processing');
  };

  const stepTitles = [
    'Your name',
    'Stream',
    'Board marks',
    'Subjects',
    'Interests',
    'Budget',
    'Location',
    'Goals',
  ];

  const latestSession = previousSessions.length > 0 ? previousSessions[0] : null;

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />

      {checkingHistory && (
        <main className="flex-1 flex items-start justify-center px-5">
          <SkeletonAssessment />
        </main>
      )}

      {!checkingHistory && previousSessions.length > 0 && !retakeRequested && latestSession && (
        <main className="flex-1 flex items-center justify-center px-5 py-12">
          <div className="w-full max-w-lg bg-surface border border-borderMuted rounded-xl p-7 sm:p-8 shadow-card">
            <div className="inline-flex items-center gap-1.5 text-[13px] font-medium text-accent mb-4">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                Completed {previousSessions.length}{' '}
                {previousSessions.length === 1 ? 'time' : 'times'}
              </span>
            </div>

            <h1 className="text-[26px] font-semibold tracking-[-0.025em] text-textPrimary mb-2">
              You already have a saved report
            </h1>

            <p className="text-[14px] text-textSecondary leading-relaxed mb-6">
              Open your latest saved report below, or start a new assessment to compare different answers.
            </p>

            <div className="bg-surfaceLight rounded-lg p-4 border border-borderMuted mb-6 space-y-1.5">
              <div className="text-[12px] text-textMuted">Latest direction</div>
              <div className="text-[18px] font-semibold text-textPrimary">
                {latestSession.recommended_degree}
              </div>
              {latestSession.stream && (
                <div className="text-[13px] text-textSecondary">
                  Stream: {latestSession.stream}
                </div>
              )}
              {latestSession.created_at && (
                <div className="text-[12px] text-textMuted pt-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>
                    {new Date(latestSession.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <Link
                to={`/report/${latestSession.session_id}`}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-accent hover:bg-accent-hover text-white rounded-lg text-[14px] font-medium transition-colors"
              >
                <span>Open saved report</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={handleStartRetake}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-surface hover:bg-surfaceLight text-textPrimary border border-borderMuted hover:border-borderStrong rounded-lg text-[14px] font-medium transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-textSecondary" />
                <span>Start a new assessment</span>
              </button>
            </div>

            <div className="mt-5 pt-4 border-t border-borderMuted text-center">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-textSecondary hover:text-textPrimary transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Return to dashboard</span>
              </Link>
            </div>
          </div>
        </main>
      )}

      {!checkingHistory && (previousSessions.length === 0 || retakeRequested) && (
        <>
          {previousSessions.length > 0 && retakeRequested && (
            <div className="bg-accent-light border-b border-accent/20 px-5 py-2.5 text-[13px] text-textPrimary">
              <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
                <span>
                  Starting a new assessment. Your previous {previousSessions.length}{' '}
                  {previousSessions.length === 1 ? 'report remains' : 'reports remain'} saved.
                </span>
                <button
                  type="button"
                  onClick={() => setRetakeRequested(false)}
                  className="text-accent underline font-medium shrink-0 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <ProgressStepper
            currentStep={currentStep}
            totalSteps={8}
            onBack={handleBack}
            stepTitle={stepTitles[currentStep - 1]}
          />

          <main className="flex-1 flex items-start justify-center px-5 sm:px-6 py-10 sm:py-14 overflow-x-clip">
            <div
              key={currentStep}
              className={`w-full max-w-xl ${direction === 'forward' ? 'animate-slide-right' : 'animate-slide-left'}`}
            >
              {currentStep === 1 && (
                <Step1Personal data={formData} onChange={handleChange} onNext={handleNext} />
              )}
              {currentStep === 2 && (
                <Step2Stream data={formData} onChange={handleChange} onNext={handleNext} />
              )}
              {currentStep === 3 && (
                <Step3Marks data={formData} onChange={handleChange} onNext={handleNext} />
              )}
              {currentStep === 4 && (
                <Step4Subjects data={formData} onChange={handleChange} onNext={handleNext} />
              )}
              {currentStep === 5 && (
                <Step5Interests data={formData} onChange={handleChange} onNext={handleNext} />
              )}
              {currentStep === 6 && (
                <Step6Budget data={formData} onChange={handleChange} onNext={handleNext} />
              )}
              {currentStep === 7 && (
                <Step7Location data={formData} onChange={handleChange} onNext={handleNext} />
              )}
              {currentStep === 8 && (
                <Step8Goals
                  data={formData}
                  onChange={handleChange}
                  onSubmit={handleSubmit}
                  isSubmitting={isSubmitting}
                />
              )}
            </div>
          </main>
        </>
      )}
    </div>
  );
}
