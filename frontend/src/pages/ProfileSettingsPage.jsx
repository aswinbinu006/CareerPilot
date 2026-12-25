import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import MagneticButton from '../components/common/MagneticButton';
import { User, BookOpen, Bell, Shield, KeyRound, Trash2, Check, AlertTriangle, Save } from 'lucide-react';
import gsap from 'gsap';
import { api } from '../services/api';

export default function ProfileSettingsPage() {
  const [activeTab, setActiveTab] = useState('personal');
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const containerRef = useRef(null);

  // Form states grounded in real user data
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [verification, setVerification] = useState(null);
  const [stream, setStream] = useState('');
  const [board, setBoard] = useState('');
  const [marks, setMarks] = useState('');

  const [alerts, setAlerts] = useState(null);
  const [notice, setNotice] = useState('');
  const [updating, setUpdating] = useState(false);
  useEffect(() => {
    let active = true;
    api.getAlerts().then(value => { if (active) setAlerts(value); })
      .catch(() => { if (active) setNotice('Unable to load preferences. Please reload.'); });
    return () => { active = false; };
  }, []);
  async function updateAlerts() {
    setUpdating(true);
    setNotice('');
    try {
      const result = await api.saveAlerts(alerts);
      if (!Object.keys(alerts).every(key => result[key] === alerts[key])) throw new Error();
      setNotice('Notification preferences saved.');
    } catch { setNotice('Could not confirm your changes. Please retry.'); }
    finally { setUpdating(false); }
  }

  // Password fields
  const [currPassword, setCurrPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [changing, setChanging] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  async function changePassword(event) {
    event.preventDefault();
    if (changing) return;
    if (newPassword !== confirmPassword) return setPasswordError('New passwords do not match.');
    if (newPassword === currPassword || [...newPassword].length < 15 ||
        [...newPassword].length > 128 || new Set(newPassword.trim()).size < 2) {
      return setPasswordError('Choose a different, varied passphrase of 15 to 128 characters.');
    }
    setChanging(true);
    setPasswordError('');
    try {
      await api.changePassword(currPassword, newPassword);
      window.location.replace('/login');
    } catch (err) {
      setPasswordError(err.status === 403 ? 'Incorrect current password.' :
        [423, 429].includes(err.status) ? 'Too many attempts. Try again later.' :
        'Password change could not be confirmed. Try signing in again.');
      setChanging(false);
    }
  }

  // Delete modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  async function deleteAccount(event) {
    event.preventDefault();
    if (deleting) return;
    const form = new FormData(event.currentTarget);
    setDeleting(true);
    setDeleteError('');
    try {
      await api.deleteAccount(form.get('password'), form.get('confirmation'));
      window.location.replace('/');
    } catch (err) {
      const messages = {
        403: 'Incorrect password. Please try again.',
        409: 'Account details need review. Sign in again and contact support if this continues.',
        423: 'Too many attempts. Try again later.',
        429: 'Too many attempts. Try again later.',
      };
      setDeleteError(messages[err.status] || 'Deletion could not be confirmed. Check your account before retrying.');
      setDeleting(false);
    }
  }
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  async function downloadData() {
    setExporting(true);
    setExportError('');
    try {
      const data = await api.exportAccount();
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'careerpilot.json';
      document.body.appendChild(link);
      try { link.click(); } finally {
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      }
    } catch {
      setExportError('Could not prepare your download. Please try again.');
    } finally {
      setExporting(false);
    }
  }

  useEffect(() => {
    let active = true;
    api.verification().then(value => { if (active) setVerification(value); }).catch(() => {});
    api.getProfile().then(({ name, email, academic }) => {
      if (!active) return;
      setName(name);
      setEmail(email);
      setBoard(academic?.board ?? '');
      setStream(academic?.stream ?? '');
      setMarks(academic?.marks ?? '');
      setReady(true);
    }).catch(() => {
      if (active) setError('Could not load your profile. Reload to try again.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !containerRef.current) return;

    gsap.fromTo(
      containerRef.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }
    );
  }, [activeTab]);

  const handleSave = async (event) => {
    event.preventDefault();
    if (!ready || saving) return;
    setSaved(false);
    setError('');
    setSaving(true);
    try {
      await api.saveProfile({ board, stream, marks: Number(marks) });
      setSaved(true);
    } catch {
      setError('Could not confirm the save. Check your details and try again.');
    } finally {
      setSaving(false);
    }
  };

  const navItems = [
    { id: 'personal', label: 'Personal Details', icon: User },
    { id: 'academic', label: 'Academic Profile', icon: BookOpen },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy & Data', icon: Shield },
    { id: 'security', label: 'Security & Password', icon: KeyRound },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-14">
        <div className="mb-10 pb-6 border-b border-borderMuted">
          <span className="text-xs font-mono uppercase tracking-widest text-accent block mb-1">
            ACCOUNT GOVERNANCE
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-textPrimary">
            Profile & Advisory Settings
          </h1>
          <p className="text-xs sm:text-sm text-textSecondary mt-1">
            Configure your student identity, baseline 12th credentials, and privacy safeguards.
          </p>
        </div>

        {loading && <p role="status">Loading profile...</p>}
        {error && <p role="alert" className="mb-4 text-red-600">{error}</p>}
        {saved && activeTab === 'academic' && (
          <div className="mb-6 p-4 rounded-xl bg-accent-light border border-accent/20 text-accent flex items-center gap-2 text-xs font-mono animate-fade-in">
            <Check className="w-4 h-4" />
            <span role="status">Academic profile saved.</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Segmented Sidebar Tabs */}
          <aside className="lg:col-span-4 p-2 rounded-2xl bg-surface border border-borderMuted space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                    setPasswordError('');
                    setActiveTab(item.id);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-mono tracking-wide transition-all cursor-pointer ${
                    isActive
                      ? 'bg-charcoal dark:bg-accent text-white font-semibold shadow-xs'
                      : 'text-textSecondary hover:text-textPrimary hover:bg-background/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Tab Content Panel */}
          <div
            ref={containerRef}
            className="lg:col-span-8 p-8 rounded-3xl bg-surface border border-borderMuted shadow-xs"
          >
            {/* 1. Personal Information */}
            {activeTab === 'personal' && (
              <form onSubmit={e => e.preventDefault()} className="space-y-6">
                <div>
                  <h2 className="font-serif text-2xl text-textPrimary mb-1">Personal Identity</h2>
                  <p className="text-xs text-textSecondary mb-6">Account name and email are currently read-only.</p>
                  {verification?.verified ? <p>Email verified</p> : verification?.available
                    ? <a className="text-accent underline" href="/verify-email">Verify your email</a>
                    : <p>Email verification is unavailable.</p>}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-textSecondary mb-1.5">
                      Full Legal Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      readOnly
                      className="w-full px-4 py-3 rounded-xl bg-background border border-borderMuted text-sm text-textPrimary focus:border-accent focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-textSecondary mb-1.5">
                      Primary Contact Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      readOnly
                      className="w-full px-4 py-3 rounded-xl bg-background border border-borderMuted text-sm text-textPrimary focus:border-accent focus:outline-hidden"
                    />
                  </div>
                </div>

              </form>
            )}

            {/* 2. Academic Profile */}
            {activeTab === 'academic' && (
              <form onSubmit={handleSave} onChange={() => { setSaved(false); setError(''); }}>
                <fieldset disabled={!ready || saving} className="space-y-6">
                <div>
                  <h2 className="font-serif text-2xl text-textPrimary mb-1">Academic Credentials</h2>
                  <p className="text-xs text-textSecondary mb-6">Saved to your account. Assessments and existing reports stay unchanged.</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-textSecondary mb-1.5">
                      Education Board
                    </label>
                    <select
                      required value={board}
                      onChange={(e) => setBoard(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-background border border-borderMuted text-sm text-textPrimary focus:border-accent focus:outline-hidden"
                    >
                      <option value="" disabled>Select your board</option>
                      <option value="cbse">CBSE (Central Board of Secondary Education)</option>
                      <option value="cisce">CISCE (ISC - Indian School Certificate)</option>
                      <option value="state">State Higher Secondary Board</option>
                      <option value="ib_cambridge">International Baccalaureate (IB) / Cambridge</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-textSecondary mb-1.5">
                      Class 12 Stream
                    </label>
                    <select
                      required value={stream}
                      onChange={(e) => setStream(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-background border border-borderMuted text-sm text-textPrimary focus:border-accent focus:outline-hidden"
                    >
                      <option value="" disabled>Select your stream</option>
                      <option value="pcm">PCM (Physics, Chemistry, Maths)</option>
                      <option value="pcb">PCB (Physics, Chemistry, Biology)</option>
                      <option value="commerce_math">Commerce with Maths</option>
                      <option value="commerce">Commerce without Maths</option>
                      <option value="arts">Arts & Humanities</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-textSecondary mb-1.5">
                      Board Marks Aggregate / Percentage
                    </label>
                    <input
                      type="number" min="0" max="100" step="any" required
                      value={marks}
                      onChange={(e) => setMarks(e.target.value)}
                      placeholder="e.g. 88.5"
                      className="w-full px-4 py-3 rounded-xl bg-background border border-borderMuted text-sm text-textPrimary focus:border-accent focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-borderMuted">
                  <Button type="submit" variant="primary" size="md" icon={Save}>
                    {saving ? 'Saving...' : 'Update Academic Profile'}
                  </Button>
                </div>
                </fieldset>
              </form>
            )}

            {/* 3. Notification Preferences */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <h2 className="font-serif text-2xl">In-app notifications</h2>
                <p>Choose what appears on the notifications page. These are saved reports and reference links. Email alerts are off.</p>
                {alerts && Object.entries({ exams: 'Exam portals', scholarships: 'Scholarship resources', reports: 'Saved reports' }).map(([key, label]) => (
                  <label key={key} className="flex justify-between p-4 rounded-xl border border-borderMuted">
                    {label}
                    <input type="checkbox" disabled={updating} checked={alerts[key]} onChange={event => {
                      setNotice('');
                      setAlerts({ ...alerts, [key]: event.target.checked });
                    }} />
                  </label>
                ))}
                <Button disabled={!alerts || updating} onClick={updateAlerts} icon={Save}>Save preferences</Button>
                <p role="status">{notice}</p>
              </div>
            )}

            {/* 4. Privacy & Data Export */}
            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-2xl text-textPrimary mb-1">Data Governance & Export</h2>
                  <p className="text-xs text-textSecondary mb-6">Manage your saved records.</p>
                </div>

                <div className="p-5 rounded-2xl bg-background border border-borderMuted space-y-3">
                  <h4 className="font-serif text-lg text-textPrimary">Download your data</h4>
                  <p className="text-xs text-textSecondary leading-relaxed">
                    Includes your profile, saved reports and mentor conversations. Keep the downloaded file private.
                  </p>
                  <button
                    onClick={downloadData} disabled={exporting}
                    className="px-4 py-2 rounded-full bg-surface hover:bg-surfaceLight border border-borderMuted text-xs font-mono uppercase tracking-wider text-textPrimary cursor-pointer"
                  >
                    {exporting ? 'Preparing...' : 'Download JSON'}
                  </button>
                  {exportError && <p role="alert">{exportError}</p>}
                </div>

                <div className="p-5 rounded-2xl bg-red-50/60 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 space-y-3">
                  <div className="flex items-center gap-2 text-red-800 dark:text-red-300 text-xs font-mono uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Danger Zone</span>
                  </div>
                  <h4 className="font-serif text-lg text-textPrimary">Delete Student Dossier & Account</h4>
                  <p className="text-xs text-textSecondary leading-relaxed">
                    Removes your account, academic profile, saved reports, linked traces and mentor messages from the active database. Download a copy first if needed. Existing downloads and backups are outside this action.
                  </p>
                  <button
                    disabled={exporting} onClick={() => { setDeleteError(''); setShowDeleteModal(true); }}
                    className="px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-mono uppercase tracking-wider cursor-pointer"
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            )}

            {/* 5. Security & Password */}
            {activeTab === 'security' && (
              <form onSubmit={changePassword} className="space-y-6">
                {passwordError && <p role="alert">{passwordError}</p>}
                <div>
                  <h2 className="font-serif text-2xl text-textPrimary mb-1">Change password</h2>
                  <p className="text-xs text-textSecondary mb-6">Changing your password signs you out on all devices. Sign back in with your new password.</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-textSecondary mb-1.5">
                      Current Password
                    </label>
                    <input
                      type="password"
                      required autoComplete="current-password" value={currPassword}
                      onChange={(e) => setCurrPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-3 rounded-xl bg-background border border-borderMuted text-sm text-textPrimary focus:border-accent focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-textSecondary mb-1.5">
                      New Password
                    </label>
                    <input
                      type="password"
                      required autoComplete="new-password" value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="15 to 128 characters"
                      className="w-full px-4 py-3 rounded-xl bg-background border border-borderMuted text-sm text-textPrimary focus:border-accent focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-textSecondary mb-1.5">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required autoComplete="new-password" value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      className="w-full px-4 py-3 rounded-xl bg-background border border-borderMuted text-sm text-textPrimary focus:border-accent focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-borderMuted">
                  <Button disabled={changing} type="submit" variant="primary" size="md" icon={KeyRound}>
                    {changing ? 'Updating...' : 'Change password'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Account Deletion Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/60 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-6 animate-fade-in">
          <form onSubmit={deleteAccount} role="dialog" aria-modal="true" aria-label="Delete account"
            className="max-w-md max-h-[90vh] overflow-auto w-full bg-surface p-8 rounded-3xl border border-red-200 dark:border-red-900/50 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-2xl text-textPrimary mb-2">Confirm Account Deletion</h3>
            <p className="text-xs text-textSecondary leading-relaxed mb-6">
              Delete {email} and sign out all sessions? This cannot be undone.
            </p>
            <label className="block mb-4">Current password
              <input required autoFocus type="password" name="password" autoComplete="current-password"
                maxLength={128} className="w-full bg-background p-3 rounded-xl" />
            </label>
            <label className="block mb-4">Type DELETE to confirm
              <input required name="confirmation" pattern="DELETE" autoComplete="off"
                className="w-full bg-background p-3 rounded-xl" />
            </label>
            {deleteError && <p role="alert" className="mb-4">{deleteError}</p>}
            <div className="flex gap-3">
              <button
                type="button" disabled={deleting}
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-2.5 rounded-full bg-background border border-borderMuted text-xs font-mono uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit" disabled={deleting}
                className="flex-1 py-2.5 rounded-full bg-red-600 text-white text-xs font-mono uppercase tracking-wider"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </form>
        </div>
      )}

      <Footer />
    </div>
  );
}
