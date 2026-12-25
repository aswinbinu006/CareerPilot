import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useLenis } from './hooks/useLenis';
import { useUTM } from './hooks/useUTM';
import { useSessionGuard } from './hooks/useSessionGuard';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { SkeletonPage } from './components/common/Skeleton';

// Eager landing page for instant LCP
import LandingPage from './pages/LandingPage';
import ProtectedRoute from './components/common/ProtectedRoute';

// Lazy-loaded application routes for code splitting & progressive rendering
const DemoPage = lazy(() => import('./pages/DemoPage'));
const PrivateExplorer = lazy(() => import('./pages/PrivateExplorer'));
const Guardian = lazy(() => import('./pages/Guardian'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AssessmentPage = lazy(() => import('./pages/AssessmentPage'));
const ProcessingPage = lazy(() => import('./pages/ProcessingPage'));
const ReportPage = lazy(() => import('./pages/ReportPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsConditionsPage = lazy(() => import('./pages/TermsConditionsPage'));
const CookiePreferencesPage = lazy(() => import('./pages/CookiePreferencesPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const VerifyEmailPage = lazy(() => import('./pages/VerifyEmailPage'));
const AccessDeniedPage = lazy(() => import('./pages/AccessDeniedPage'));
const MaintenancePage = lazy(() => import('./pages/MaintenancePage'));
const SupportPage = lazy(() => import('./pages/SupportPage'));
const SessionExpiredPage = lazy(() => import('./pages/SessionExpiredPage'));
const AccountLockedPage = lazy(() => import('./pages/AccountLockedPage'));
const OfflinePage = lazy(() => import('./pages/OfflinePage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const ProfileSettingsPage = lazy(() => import('./pages/ProfileSettingsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));

// UX & Motion Infrastructure Components
import ScrollProgressBar from './components/common/ScrollProgressBar';
import CustomCursor from './components/common/CustomCursor';
import FloatingContactButton from './components/common/FloatingContactButton';
import GuidedTour from './components/guide/GuidedTour';
import WelcomePrompt from './components/guide/WelcomePrompt';
import AnimatedBackground from './components/common/AnimatedBackground';
import PageTransition from './components/common/PageTransition';
import BackToTopButton from './components/common/BackToTopButton';
import PrivacyNotice from './components/common/PrivacyNotice';
import NetworkStatusBar from './components/common/NetworkStatusBar';
import BackendStatusBar from './components/common/BackendStatusBar';

function AppContent() {
  // Initialize Lenis smooth scroll and connect with GSAP ScrollTrigger
  useLenis();
  
  // Capture marketing campaign telemetry
  useUTM();

  const version = useSessionGuard();

  const location = useLocation();
  const [guideOpen, setGuideOpen] = React.useState(false);
  const [tourOpen, setTourOpen] = React.useState(false);

  const handleCompleteTour = () => {
    setTourOpen(false);
    try {
      localStorage.setItem('careerpilot_onboarding_state', 'completed');
    } catch {}
  };

  const handleCloseTour = () => {
    setTourOpen(false);
    try {
      if (!localStorage.getItem('careerpilot_onboarding_state')) {
        localStorage.setItem('careerpilot_onboarding_state', 'dismissed');
      }
    } catch {}
  };

  return (
    <>
      {/* Backend & Network Connectivity Status */}
      <BackendStatusBar />
      <NetworkStatusBar />

      {/* 8. Scroll Progress Bar */}
      <ScrollProgressBar />

      {/* Desktop Luxury Custom Cursor */}
      <CustomCursor />

      {/* Subtle Ambient Light Drifting Background */}
      <AnimatedBackground />

      {/* Page Transition Container */}
      <div id="main-content" className="min-h-screen flex flex-col">
        <PageTransition key={`${version}:${location.pathname}`}>
          <Suspense fallback={<SkeletonPage />}>
            <Routes location={location}>
            {/* Main Discovery & Advisory Flow */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/demo" element={<DemoPage />} />
            <Route path="/explore" element={<PrivateExplorer />} />
            <Route path="/guardian" element={<Guardian />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/signup" element={<AuthPage />} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/assessment" element={<ProtectedRoute><AssessmentPage /></ProtectedRoute>} />
            <Route path="/processing" element={<ProtectedRoute><ProcessingPage /></ProtectedRoute>} />
            <Route path="/report/:sessionId" element={<ProtectedRoute><ReportPage /></ProtectedRoute>} />

            {/* User Account & Notifications */}
            <Route path="/profile" element={<ProtectedRoute><ProfileSettingsPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><ProfileSettingsPage /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />

            {/* Support & Contact */}
            <Route path="/support" element={<SupportPage />} />
            <Route path="/contact" element={<ContactPage />} />

            {/* Legal & Compliance */}
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsConditionsPage />} />
            <Route path="/cookies" element={<CookiePreferencesPage />} />

            {/* Identity & Verification States */}
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* System & Error Edge-Cases */}
            <Route path="/403" element={<AccessDeniedPage />} />
            <Route path="/maintenance" element={<MaintenancePage />} />
            <Route path="/session-expired" element={<SessionExpiredPage />} />
            <Route path="/account-locked" element={<AccountLockedPage />} />
            <Route path="/offline" element={<OfflinePage />} />
            <Route path="/404" element={<NotFoundPage />} />

            {/* Wildcard Fallback -> Custom 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          </Suspense>
        </PageTransition>
      </div>

      {/* 4. Scroll Back-to-Top Button */}
      <BackToTopButton />

      {/* Non-intrusive First-Time Welcome Prompt */}
      <WelcomePrompt
        assistantOpen={guideOpen}
        tourOpen={tourOpen}
        onStartTour={() => setTourOpen(true)}
        onOpenGuide={() => setGuideOpen(true)}
      />

      {/* Interactive Spotlight Guided Tour */}
      <GuidedTour
        isOpen={tourOpen}
        onClose={handleCloseTour}
        onComplete={handleCompleteTour}
      />

      {/* Persistent CareerPilot Guide & Report Guide */}
      <FloatingContactButton
        key={version + location.pathname}
        isOpenExternal={guideOpen}
        setIsOpenExternal={setGuideOpen}
        onStartTour={() => setTourOpen(true)}
      />

      {/* Minimal Luxury Privacy & Data Notice */}
      <PrivacyNotice />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  );
}
