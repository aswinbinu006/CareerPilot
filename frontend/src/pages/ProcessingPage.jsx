import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import AgentStoryteller from '../components/processing/AgentStoryteller';
import ErrorState from '../components/common/ErrorState';
import { api } from '../services/api';

export default function ProcessingPage() {
  const [error, setError] = useState(null);
  const [studentName, setStudentName] = useState('Student');
  const [isCompleted, setIsCompleted] = useState(false);
  const navigate = useNavigate();
  const hasExecuted = useRef(false);
  const pending = useRef(null);

  const rememberLatestSession = (sessionId, user) => {
    if (user?.email) {
      try {
        sessionStorage.setItem(
          `careerpilot_latest_session_id_${user.email.toLowerCase().trim()}`,
          sessionId
        );
      } catch {}
    }
  };

  const executePipeline = async () => {
    setError(null);
    let profileData = null;

    try {
      if (api.getCurrentUser()?.supervised) {
        pending.current ??= api.takeMinorProfile();
        profileData = pending.current;
      } else {
        profileData = JSON.parse(sessionStorage.getItem('careerpilot_active_profile'));
      }
      if (!profileData) {
        navigate('/assessment');
        return;
      }
      setStudentName(profileData.name || 'Student');
    } catch {
      navigate('/assessment');
      return;
    }

    const user = api.getCurrentUser();
    if (!user || profileData.user_email?.toLowerCase() !== user.email.toLowerCase()) {
      sessionStorage.removeItem('careerpilot_active_profile');
      navigate('/assessment', { replace: true });
      return;
    }
    const version = api.sessionVersion();
    try {
      const result = await api.startAssessment(profileData);
      if (version !== api.sessionVersion()) return;
      if (result && result.session_id) {
        rememberLatestSession(result.session_id, user);
        pending.current = null;
        sessionStorage.removeItem('careerpilot_active_profile');
        setIsCompleted(true);
        setTimeout(() => {
          if (version === api.sessionVersion()) navigate(`/report/${result.session_id}`);
        }, 900);
      } else {
        throw new Error('Unexpected response format from the career advisory server.');
      }
    } catch (err) {
      if (version !== api.sessionVersion()) return;
      setError(
        err.message ||
          'Unable to reach the CareerPilot server. Please verify the backend is running.'
      );
    }
  };

  useEffect(() => {
    if (!hasExecuted.current) {
      hasExecuted.current = true;
      executePipeline();
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />
      <main className="flex-1 flex items-center justify-center py-14 px-5">
        {error ? (
          <div className="w-full max-w-md">
            <ErrorState
              title="Could not prepare report"
              message={error}
              onRetry={() => {
                hasExecuted.current = false;
                executePipeline();
              }}
            />
          </div>
        ) : (
          <AgentStoryteller studentName={studentName} isCompleted={isCompleted} />
        )}
      </main>
    </div>
  );
}
