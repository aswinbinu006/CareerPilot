import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  Trash2,
  Copy,
  Check,
  ExternalLink,
  Compass,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../../services/api';
import { answerGuideQuery } from '../../services/guideEngine';
import { getPageContext, isApprovedRoute } from '../../data/guideRegistry';
import { PixelCompassMascot } from '../editorial/MangaIllustrations';

/**
 * CareerPilot Guide — Persistent Intelligent Onboarding & Navigation Assistant.
 *
 * Hybrid architecture:
 * - Guide mode (all pages): deterministic, offline-safe feature registry,
 *   page-aware suggestions, validated internal navigation, and guided tour control.
 *   Messages stay in React memory only.
 * - Report mode (/report/:sessionId when signed in): connects to existing backend
 *   /mentor/chat, /mentor/history, /mentor/starters with explicit save consent.
 */
export default function FloatingContactButton({
  isOpenExternal,
  setIsOpenExternal,
  onStartTour,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = isOpenExternal !== undefined ? isOpenExternal : internalOpen;
  const setIsOpen = setIsOpenExternal || setInternalOpen;

  const navigate = useNavigate();
  const location = useLocation();
  const isLandingRoute = location.pathname === '/';
  const isReportRoute = /^\/report\/([^/]+)$/.test(location.pathname);
  const isAuthenticated = api.isAuthenticated();
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    if (!isLandingRoute) {
      setPastHero(true);
      return;
    }
    const onScroll = () => {
      setPastHero(window.scrollY > 240);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isLandingRoute]);

  // Mode: 'report' on /report/:id when authenticated, otherwise 'guide'
  const [mode, setMode] = useState(isReportRoute && isAuthenticated ? 'report' : 'guide');

  // Guide mode state (strictly in-memory for privacy)
  const pageCtx = getPageContext(location.pathname, isAuthenticated);
  const [guideMessages, setGuideMessages] = useState([]);
  const [guideInput, setGuideInput] = useState('');

  // Report mentor mode state (reuses existing backend endpoints)
  const [remember, setRemember] = useState(false);
  const [clearError, setClearError] = useState('');
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [starters, setStarters] = useState([]);
  const [studentSession, setStudentSession] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Sync mode when entering/leaving a report page
  useEffect(() => {
    if (isReportRoute && api.isAuthenticated()) {
      setMode('report');
    } else if (!isReportRoute) {
      setMode('guide');
    }
  }, [isReportRoute, location.pathname]);

  // Seed initial in-memory welcome message when Guide opens
  useEffect(() => {
    if (isOpen && mode === 'guide' && guideMessages.length === 0) {
      setGuideMessages([
        {
          id: 'guide-welcome',
          role: 'assistant',
          text: pageCtx.greeting,
          actions:
            location.pathname === '/'
              ? [{ type: 'tour', label: 'Take a Quick Tour' }]
              : [],
        },
      ]);
    }
  }, [isOpen, mode, guideMessages.length, pageCtx.greeting, location.pathname]);

  useEffect(() => {
    if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
  }, [guideMessages, messages, isTyping, isOpen, mode]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 100);
    const onKey = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, setIsOpen]);

  // Load authorized report context when in report mode
  useEffect(() => {
    if (!isOpen || mode !== 'report') return;
    let isMounted = true;

    const initReportChat = async () => {
      const user = api.getCurrentUser();
      if (!user?.email) return;
      const reportId = location.pathname.match(/^\/report\/([^/]+)$/)?.[1];
      setLoadingReport(true);
      let activeSession;
      try {
        if (reportId) {
          const report = await api.getReport(reportId);
          activeSession = {
            session_id: report.session_id,
            recommended_degree: report.recommendation.recommended_degree,
          };
        } else {
          const { recent_sessions } = await api.getRecentSessions();
          activeSession = recent_sessions?.[0];
        }
      } catch {
        if (isMounted) {
          setMessages([
            {
              id: 'error',
              role: 'assistant',
              content:
                'Could not load your report right now. You can still switch to Website Guide for navigation help.',
            },
          ]);
          setLoadingReport(false);
        }
        return;
      }

      if (!isMounted) return;
      setStudentSession(activeSession);
      const sid = activeSession?.session_id;
      if (!sid) {
        setMessages([
          {
            id: 'empty',
            role: 'assistant',
            content: 'Complete an assessment to ask questions about your saved report.',
          },
        ]);
        setLoadingReport(false);
        return;
      }

      try {
        const starterRes = await api.getMentorStarters(sid, user.email);
        if (isMounted && starterRes?.starters) setStarters(starterRes.starters);
      } catch {}

      try {
        const historyRes = await api.getMentorHistory(sid, user.email);
        if (!isMounted) return;
        if (historyRes?.history?.length > 0) {
          setMessages(
            historyRes.history.map((m) => ({
              id: m.id,
              role: m.role,
              content: m.content,
              agent_used: m.agent_used || 'Report guide',
              sources: m.sources || [],
              timestamp: m.created_at
                ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : 'Just now',
            }))
          );
        } else {
          setMessages([
            {
              id: 'welcome',
              role: 'assistant',
              content: `Hello ${
                user.name?.split(' ')[0] || 'there'
              }. Your latest direction is **${activeSession.recommended_degree}**. Ask why it matched, compare options, or plan a project.`,
              agent_used: 'Report guide',
              sources: [],
              timestamp: 'Just now',
            },
          ]);
        }
      } catch {}
      if (isMounted) setLoadingReport(false);
    };

    initReportChat();
    return () => {
      isMounted = false;
    };
  }, [isOpen, mode, location.pathname]);

  // Execute validated action
  const runAction = (action) => {
    if (!action) return;
    if (action.type === 'tour') {
      setIsOpen(false);
      onStartTour?.();
      return;
    }
    if (action.type === 'navigate' && isApprovedRoute(action.route)) {
      if (action.route.startsWith('/#')) {
        const hash = action.route.slice(1);
        setIsOpen(false);
        if (location.pathname !== '/') {
          navigate(action.route);
        } else {
          document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }
      setIsOpen(false);
      navigate(action.route);
    }
  };

  // Send in Guide mode (deterministic, instant, offline-safe)
  const handleSendGuide = (rawText) => {
    const text = (rawText !== undefined ? rawText : guideInput).trim();
    if (!text) return;
    const reply = answerGuideQuery(text, {
      isAuthenticated: api.isAuthenticated(),
      pathname: location.pathname,
    });
    setGuideMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text },
      { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply.text, actions: reply.actions },
    ]);
    setGuideInput('');
  };

  // Send in Report mentor mode (reuses existing backend /mentor/chat)
  const handleSendReport = async (textToSend) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isTyping || !studentSession?.session_id) return;

    const user = api.getCurrentUser();
    setMessages((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await api.sendMentorMessage(
        text,
        studentSession.session_id,
        user?.email,
        remember
      );
      if (response) {
        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: response.response,
            agent_used: response.agent_used || 'Report guide',
            sources: response.sources || [],
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        if (response.starters?.length > 0) setStarters(response.starters);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content:
            'Unable to reach the server right now. Switch to Website Guide for offline navigation and help.',
          agent_used: 'Report guide',
          sources: [],
          timestamp: 'Just now',
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClear = async () => {
    if (mode === 'guide') {
      setGuideMessages([
        { id: 'guide-reset', role: 'assistant', text: pageCtx.greeting, actions: [] },
      ]);
      return;
    }
    const sid = studentSession?.session_id;
    if (!sid) return;
    try {
      setClearError('');
      await api.clearMentorHistory(sid);
      setMessages([
        {
          id: 'cleared',
          role: 'assistant',
          content: 'Conversation cleared. Ask anything about your current report.',
          agent_used: 'Report guide',
          sources: [],
          timestamp: 'Just now',
        },
      ]);
    } catch {
      setClearError('Could not confirm deletion. Please retry.');
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const renderInlineStyles = (text) =>
    text.split(/(\*\*.*?\*\*)/g).map((part, i) =>
      part.startsWith('**') && part.endsWith('**') ? (
        <strong key={i} className="font-semibold text-textPrimary">
          {part.slice(2, -2)}
        </strong>
      ) : (
        part
      )
    );

  const renderFormattedMarkdown = (content) => {
    if (!content) return null;
    return (
      <div className="space-y-1.5 text-[13px] leading-relaxed">
        {content.split('\n').map((line, idx) => {
          const trimmed = line.trim();
          if (!trimmed) return <div key={idx} className="h-1" />;
          if (trimmed.startsWith('### '))
            return <h5 key={idx} className="font-semibold text-textPrimary pt-1">{trimmed.slice(4)}</h5>;
          if (trimmed.startsWith('## '))
            return <h4 key={idx} className="font-semibold text-sm text-textPrimary pt-1">{trimmed.slice(3)}</h4>;
          if (trimmed.startsWith('- ') || trimmed.startsWith('* '))
            return (
              <div key={idx} className="flex items-start gap-2 pl-1">
                <span className="text-accent">•</span>
                <span>{renderInlineStyles(trimmed.slice(2))}</span>
              </div>
            );
          return <p key={idx}>{renderInlineStyles(trimmed)}</p>;
        })}
      </div>
    );
  };

  const launcherAriaLabel = isReportRoute
    ? 'Open Report guide'
    : 'Open CareerPilot Guide';

  const showLauncher = !isLandingRoute || pastHero || isOpen;

  return (
    <>
      {/* Persistent Compact Floating Launcher (waits until scrolled past hero on landing page) */}
      {showLauncher && (
        <div className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-40 no-print">
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={launcherAriaLabel}
            aria-expanded={isOpen}
            className={`flex items-center gap-2 px-3 py-2 rounded-[2px] border-[1.5px] text-xs font-semibold shadow-panel-sm transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 cursor-pointer min-h-[40px] ${
              isOpen
                ? 'bg-[#2448D8] text-white border-borderStrong'
                : 'bg-surface hover:bg-secondary text-textPrimary border-borderStrong'
            }`}
          >
            {isOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <PixelCompassMascot className="w-4 h-4 shrink-0" />
            )}
            <span className="hidden sm:inline">{isReportRoute ? 'Report guide' : 'CareerPilot Guide'}</span>
            <span className="sm:hidden">{isReportRoute ? 'Report' : 'Guide'}</span>
          </button>
        </div>
      )}

      {/* Assistant Panel (Desktop floating / Mobile responsive bottom sheet) */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="CareerPilot Guide assistant"
          className="fixed inset-x-2 bottom-16 sm:inset-auto sm:bottom-[4.5rem] sm:right-5 z-50 sm:w-[420px] max-h-[calc(100dvh-5.5rem)] h-[560px] bg-surface/95 backdrop-blur-md border-[1.5px] border-borderStrong rounded-[2px] shadow-panel-lg flex flex-col overflow-hidden text-textPrimary animate-panel-up no-print"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b-[1.5px] border-borderStrong bg-surfaceLight flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <PixelCompassMascot className="w-8 h-8 shrink-0" />
              <div className="min-w-0">
                <h2 className="text-sm font-semibold leading-tight text-textPrimary truncate font-sans">
                  CareerPilot Guide
                </h2>
                <div className="text-xs font-mono text-textMuted truncate">
                  {mode === 'report'
                    ? studentSession?.recommended_degree || 'Saved report Q&A'
                    : `${pageCtx.pageName} · Rules-based help`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onStartTour?.();
                }}
                title="Restart guided tour"
                aria-label="Restart guided tour"
                className="p-1.5 rounded-md text-textSecondary hover:text-textPrimary hover:bg-secondary transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="p-1.5 rounded-md text-textSecondary hover:text-textPrimary hover:bg-secondary transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Chat"
                className="p-1.5 rounded-md text-textSecondary hover:text-textPrimary hover:bg-secondary transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Optional Mode Switcher on Authorized Report Pages */}
          {isReportRoute && isAuthenticated && (
            <div className="px-3 py-2 border-b border-borderMuted bg-background flex gap-1 shrink-0 text-[12px]">
              <button
                type="button"
                onClick={() => setMode('report')}
                className={`flex-1 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                  mode === 'report'
                    ? 'bg-accent text-white'
                    : 'text-textSecondary hover:bg-secondary'
                }`}
              >
                Report guide
              </button>
              <button
                type="button"
                onClick={() => setMode('guide')}
                className={`flex-1 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                  mode === 'guide'
                    ? 'bg-accent text-white'
                    : 'text-textSecondary hover:bg-secondary'
                }`}
              >
                Website guide
              </button>
            </div>
          )}

          {/* Body */}
          {mode === 'guide' ? (
            <>
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-3.5">
                {guideMessages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col animate-fade-in ${
                        isUser ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`px-3.5 py-2.5 rounded-[2px] border-[1.5px] max-w-[90%] text-sm leading-relaxed ${
                          isUser
                            ? 'bg-[#2448D8] border-borderStrong text-white shadow-panel-sm'
                            : 'bg-surfaceLight border-borderStrong text-textPrimary shadow-panel-sm'
                        }`}
                      >
                        <p>{msg.text}</p>

                        {!isUser && msg.actions?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2 border-t border-borderMuted">
                            {msg.actions.map((action, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => runAction(action)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-surface hover:bg-accent-light border border-borderMuted hover:border-accent/40 text-[12px] font-semibold text-accent transition-colors cursor-pointer"
                              >
                                <span>{action.label}</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Contextual Starters */}
              <div className="px-3 py-2 border-t border-borderMuted bg-surfaceLight flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
                {pageCtx.starters.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleSendGuide(s)}
                    className="px-2.5 py-1.5 rounded-md bg-surface hover:bg-secondary border border-borderMuted text-[12px] text-textPrimary whitespace-nowrap transition-colors cursor-pointer shrink-0"
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="p-3 border-t border-borderMuted bg-surface shrink-0">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendGuide();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    ref={inputRef}
                    maxLength={500}
                    type="text"
                    value={guideInput}
                    onChange={(e) => setGuideInput(e.target.value)}
                    placeholder="Ask about streams, scoring, costs, or pages..."
                    className="flex-1 bg-background border border-borderMuted focus:border-accent rounded-lg px-3 py-2 text-[13px] text-textPrimary placeholder:text-textMuted outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!guideInput.trim()}
                    aria-label="Send message"
                    className="p-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
                <div className="text-xs font-mono text-textMuted pt-1.5 px-0.5 flex justify-between">
                  <span>General guidance · Not stored</span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onStartTour?.();
                    }}
                    className="text-accent font-medium hover:underline cursor-pointer"
                  >
                    Take tour
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-3.5">
                {loadingReport ? (
                  <div className="space-y-3" role="status" aria-busy="true">
                    <div className="skeleton-shimmer h-16 w-4/5 rounded-xl" aria-hidden="true" />
                    <div className="skeleton-shimmer h-10 w-3/5 rounded-xl ml-auto" aria-hidden="true" />
                    <span className="sr-only">Loading report guide...</span>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col animate-fade-in ${
                          isUser ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div className="text-[11px] text-textMuted mb-1 px-0.5">
                          {!isUser && `${msg.agent_used || 'Report guide'} · `}
                          <span className="tabular-nums">{msg.timestamp}</span>
                        </div>
                        <div
                          className={`px-3.5 py-2.5 rounded-xl max-w-[90%] text-[13px] leading-relaxed ${
                            isUser
                              ? 'bg-accent text-white'
                              : 'bg-surfaceLight border border-borderMuted text-textPrimary'
                          }`}
                        >
                          {isUser ? (
                            <p className="whitespace-pre-wrap">{msg.content}</p>
                          ) : (
                            renderFormattedMarkdown(msg.content)
                          )}

                          {!isUser && msg.sources?.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-borderMuted text-[12px] space-y-1">
                              <div className="font-medium text-textPrimary">
                                Unverified search links
                              </div>
                              {msg.sources
                                .filter((s) => /^https:\/\//i.test(s?.url))
                                .map((s, sIdx) => (
                                  <a
                                    key={sIdx}
                                    href={s.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 hover:underline text-accent truncate"
                                  >
                                    <ExternalLink className="w-3 h-3 shrink-0" />
                                    <span className="truncate">{s.title || s.url}</span>
                                  </a>
                                ))}
                            </div>
                          )}

                          {!isUser && (
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.content)}
                              className="mt-2 inline-flex items-center gap-1 text-[11px] text-textMuted hover:text-textPrimary cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3 h-3 text-accent" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}

                {isTyping && (
                  <div className="flex items-center gap-2 text-[12px] text-textSecondary">
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-borderStrong border-t-accent animate-spin" />
                    <span>Checking your report...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {starters.length > 0 && !isTyping && (
                <div className="px-3 py-2 border-t border-borderMuted bg-surfaceLight flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
                  {starters.slice(0, 4).map((starter, sIdx) => (
                    <button
                      key={sIdx}
                      type="button"
                      onClick={() => handleSendReport(starter)}
                      className="px-2.5 py-1.5 rounded-md bg-surface hover:bg-secondary text-[12px] text-textPrimary border border-borderMuted whitespace-nowrap cursor-pointer shrink-0"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              )}

              <div className="p-3 border-t border-borderMuted bg-surface shrink-0">
                {clearError && (
                  <p role="alert" className="text-[12px] text-danger mb-2">
                    {clearError}
                  </p>
                )}
                <label className="flex items-center gap-2 text-[12px] text-textSecondary mb-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  <span>Save new messages to my account</span>
                </label>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendReport();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    ref={inputRef}
                    maxLength={2000}
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Ask about your report..."
                    className="flex-1 bg-background border border-borderMuted focus:border-accent rounded-lg px-3 py-2 text-[13px] text-textPrimary placeholder:text-textMuted outline-none"
                    disabled={isTyping}
                  />
                  <button
                    type="submit"
                    disabled={!studentSession || !inputMessage.trim() || isTyping}
                    aria-label="Send message"
                    className="p-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
