import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Compass,
  User,
  LogOut,
  ArrowRight,
  Menu,
  X,
  Sun,
  Moon,
  LayoutDashboard,
  HelpCircle,
} from 'lucide-react';
import { api } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import ConfirmationModal from './ConfirmationModal';

export default function Navbar() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('');
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const getInitials = (name) => {
    if (!name || typeof name !== 'string') return 'CP';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  useEffect(() => {
    const syncUser = () => setCurrentUser(api.getCurrentUser());
    syncUser();

    window.addEventListener('careerpilot_auth_changed', syncUser);
    window.addEventListener('storage', syncUser);

    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('careerpilot_auth_changed', syncUser);
      window.removeEventListener('storage', syncUser);
    };
  }, [location.pathname]);

  useEffect(() => {
    setActiveTab(location.hash || '');
    setMobileMenuOpen(false);
  }, [location.hash, location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const confirmLogout = () => {
    api.logout();
    setCurrentUser(null);
    setLogoutModalOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  const publicNavLinks = [
    { label: 'Crossroads', href: '/#crossroads', hash: '#crossroads' },
    { label: 'Intelligence', href: '/#intelligence', hash: '#intelligence' },
    { label: 'Process', href: '/#how-it-works', hash: '#how-it-works' },
    { label: 'Streams', href: '/#streams', hash: '#streams' },
    { label: 'Explore', href: '/explore', hash: '' },
    { label: 'FAQ', href: '/#faq', hash: '#faq' },
  ];

  const authenticatedNavLinks = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Assessment', href: '/assessment', icon: Compass },
    { label: 'Explore', href: '/explore', icon: Compass },
    { label: 'Support', href: '/support', icon: HelpCircle },
  ];

  const scrollToTarget = (targetHash) => {
    const hash = targetHash.startsWith('#') ? targetHash : `#${targetHash}`;
    const el =
      document.querySelector(hash) ||
      (hash === '#how-it-works' ? document.querySelector('#methodology') : null);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.pushState(null, '', hash);
      setActiveTab(hash);
    }
  };

  const handlePublicNavClick = (e, link) => {
    if (link.hash && location.pathname === '/') {
      e.preventDefault();
      scrollToTarget(link.hash);
    }
    setMobileMenuOpen(false);
  };

  const handleLogoClick = (e) => {
    setMobileMenuOpen(false);
    if (!currentUser && location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.history.pushState(null, '', '/');
      setActiveTab('');
    }
  };

  const firstName = currentUser?.name?.trim().split(/\s+/)[0] || 'Student';

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full border-b-[1.5px] border-borderStrong transition-colors duration-200 no-print ${
          isScrolled ? 'bg-background/95 backdrop-blur-md' : 'bg-background'
        }`}
      >
        <div className="shell-fluid h-16 flex items-center justify-between gap-4">
          {/* Masthead Wordmark */}
          <Link
            to={currentUser ? '/dashboard' : '/'}
            onClick={handleLogoClick}
            className="flex items-center gap-2.5 shrink-0 group min-h-[44px]"
          >
            <span className="w-8 h-8 rounded-[2px] bg-[#2448D8] border-[1.5px] border-borderStrong flex items-center justify-center text-[#F4C430] shadow-panel-sm transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5">
              <Compass className="w-4 h-4 stroke-[2.2]" />
            </span>
            <span className="font-serif text-[22px] font-bold tracking-[-0.02em] text-textPrimary group-hover:text-accent transition-colors leading-none">
              CareerPilot
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1 text-[13px] xl:text-sm font-medium">
            {currentUser
              ? authenticatedNavLinks.map((link) => {
                  const isActive =
                    location.pathname === link.href ||
                    (link.href !== '/dashboard' && location.pathname.startsWith(link.href));
                  return (
                    <Link
                      key={link.label}
                      to={link.href}
                      className={`px-2 xl:px-3 py-2 rounded-[2px] transition-colors whitespace-nowrap ${
                        isActive
                          ? 'text-accent bg-accent-light font-semibold'
                          : 'text-textSecondary hover:text-textPrimary hover:bg-secondary'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })
              : publicNavLinks.map((link) => {
                  const isActive =
                    (link.hash && activeTab === link.hash) ||
                    (!link.hash && location.pathname === link.href);
                  return (
                    <Link
                      key={link.label}
                      to={link.href}
                      onClick={(e) => handlePublicNavClick(e, link)}
                      className={`px-2 xl:px-3 py-2 rounded-[2px] transition-colors whitespace-nowrap ${
                        isActive
                          ? 'text-accent bg-accent-light font-semibold'
                          : 'text-textSecondary hover:text-textPrimary hover:bg-secondary'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-10 h-10 flex items-center justify-center text-sm font-medium text-textPrimary hover:text-accent hover:bg-surface transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="h-5 w-px bg-borderMuted mx-1" aria-hidden="true" />

            {currentUser ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  title="Profile and settings"
                  className={`flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-[2px] border-[1.5px] text-sm font-medium transition-colors ${
                    location.pathname === '/profile' || location.pathname === '/settings'
                      ? 'bg-accent-light border-accent text-accent'
                      : 'bg-surface border-borderStrong text-textPrimary hover:bg-secondary'
                  }`}
                >
                  <span className="w-6 h-6 rounded-[2px] bg-[#2448D8] text-white flex items-center justify-center text-xs font-mono font-semibold">
                    {getInitials(currentUser.name)}
                  </span>
                  <span>{firstName}</span>
                </Link>

                {location.pathname !== '/assessment' ? (
                  <Link
                    to="/assessment"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2448D8] hover:bg-[#1C39B0] text-white border-[1.5px] border-borderStrong rounded-[2px] text-sm font-semibold shadow-panel-sm transition-all active:translate-x-[1px] active:translate-y-[1px]"
                  >
                    <span>Take assessment</span>
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface hover:bg-secondary text-textPrimary border-[1.5px] border-borderStrong rounded-[2px] text-sm font-semibold transition-colors"
                  >
                    <span>Dashboard</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => setLogoutModalOpen(true)}
                  aria-label="Sign out"
                  title="Sign out"
                  className="w-10 h-10 flex items-center justify-center text-textSecondary hover:text-danger hover:bg-danger-light rounded-[2px] transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/auth"
                  className="px-3 py-2 text-sm font-medium text-textPrimary hover:text-accent transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/assessment"
                  className="group inline-flex items-center gap-1.5 px-3 xl:px-4 py-2 bg-[#2448D8] hover:bg-[#1C39B0] text-white border-[1.5px] border-borderStrong rounded-[2px] text-[13px] xl:text-sm font-semibold shadow-panel-sm transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 whitespace-nowrap"
                >
                  <span>Start Assessment</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile/Tablet Controls (44px+ touch targets) */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-11 h-11 rounded-[2px] flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-secondary cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              className="w-11 h-11 rounded-[2px] flex items-center justify-center border-[1.5px] border-borderStrong bg-surface text-textPrimary shadow-panel-sm cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="fixed inset-x-0 top-16 bottom-0 z-30 bg-background border-t-[1.5px] border-borderStrong lg:hidden flex flex-col justify-between p-5 pb-safe overflow-y-auto animate-panel-up"
        >
          {currentUser ? (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-surface border border-borderMuted flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary text-textPrimary flex items-center justify-center font-semibold text-sm">
                  {getInitials(currentUser.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-semibold text-textPrimary truncate">
                    {currentUser.name}
                  </div>
                  <div className="text-[13px] text-textSecondary truncate">
                    {currentUser.email || 'Signed in'}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                {authenticatedNavLinks.map((link) => {
                  const IconComp = link.icon;
                  const isActive =
                    location.pathname === link.href ||
                    (link.href !== '/dashboard' && location.pathname.startsWith(link.href));
                  return (
                    <Link
                      key={link.label}
                      to={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-[16px] font-medium transition-colors min-h-[48px] ${
                        isActive
                          ? 'bg-accent-light text-accent font-semibold'
                          : 'text-textPrimary hover:bg-secondary'
                      }`}
                    >
                      <IconComp className="w-4 h-4" />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-[16px] font-medium transition-colors min-h-[48px] ${
                    location.pathname === '/profile'
                      ? 'bg-accent-light text-accent font-semibold'
                      : 'text-textPrimary hover:bg-secondary'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>Profile & Settings</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              {publicNavLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={(e) => handlePublicNavClick(e, link)}
                  className="flex items-center px-4 py-3.5 rounded-lg text-[17px] font-medium text-textPrimary hover:bg-secondary transition-colors min-h-[48px]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}

          <div className="pt-5 border-t border-borderMuted space-y-2.5 mt-6">
            {currentUser ? (
              <>
                <Link
                  to={location.pathname !== '/assessment' ? '/assessment' : '/dashboard'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-accent hover:bg-accent-hover text-white rounded-lg text-[15px] font-semibold min-h-[48px]"
                >
                  <span>{location.pathname !== '/assessment' ? 'Take assessment' : 'Back to dashboard'}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setLogoutModalOpen(true)}
                  className="w-full flex items-center justify-center gap-2 py-3.5 text-[15px] font-medium text-danger bg-danger-light rounded-lg cursor-pointer min-h-[48px]"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center py-3.5 text-[15px] font-medium text-textPrimary bg-surface border border-borderMuted rounded-lg min-h-[48px]"
                >
                  Sign In
                </Link>
                <Link
                  to="/assessment"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-accent hover:bg-accent-hover text-white rounded-lg text-[15px] font-semibold min-h-[48px]"
                >
                  <span>Start Free Assessment</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={logoutModalOpen}
        title="Sign out"
        message="Are you sure you want to sign out? Your saved reports will remain available when you sign back in."
        confirmLabel="Sign out"
        onConfirm={confirmLogout}
        onCancel={() => setLogoutModalOpen(false)}
      />
    </>
  );
}
