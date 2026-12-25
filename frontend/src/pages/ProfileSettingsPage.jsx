import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import { User, BookOpen, Bell, Shield, KeyRound, Trash2, Check, AlertTriangle, Save } from 'lucide-react';
import { SkeletonProfile } from '../components/common/Skeleton';
import { api } from '../services/api';

export default function ProfileSettingsPage() {
  const [activeTab, setActiveTab] = useState('personal');
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [verification, setVerification] = useState(null);
  const [stream, setStream] = useState('');
  const [board, setBoard] = useState('');
  const [marks, setMarks] = useState('');

  const [alerts, setAlerts] = useState(null);
  const [notice, setNotice] = useState('');
  const [updating, setUpdating] = useState(false);

  const [currPassword, setCurrPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changing, setChanging] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getAlerts()
      .then((value) => {
        if (active) setAlerts(value);
      })
      .catch(() => {
        if (active) setNotice('Unable to load preferences. Please reload.');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    api.verification().then((value) => { if (active) setVerification(value); }).catch(() => {});
    api
      .getProfile()
      .then(({ name, email, academic }) => {
        if (!active) return;
        setName(name);
        setEmail(email);
        setBoard(academic?.board ?? '');
        setStream(academic?.stream ?? '');
        setMarks(academic?.marks ?? '');
        setReady(true);
      })
      .catch(() => {
        if (active) setError('Could not load your profile. Reload to try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function updateAlerts() {
    setUpdating(true);
    setNotice('');
    try {
      const result = await api.saveAlerts(alerts);
      if (!Object.keys(alerts).every((key) => result[key] === alerts[key])) throw new Error();
      setNotice('Notification preferences saved.');
    } catch {
      setNotice('Could not confirm your changes. Please retry.');
    } finally {
      setUpdating(false);
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    if (changing) return;
    if (newPassword !== confirmPassword) return setPasswordError('New passwords do not match.');
    if (
      newPassword === currPassword ||
      [...newPassword].length < 15 ||
      [...newPassword].length > 128 ||
      new Set(newPassword.trim()).size < 2
    ) {
      return setPasswordError('Choose a different, varied passphrase of 15 to 128 characters.');
    }
    setChanging(true);
    setPasswordError('');
    try {
      await api.changePassword(currPassword, newPassword);
      window.location.replace('/login');
    } catch (err) {
      setPasswordError(
        err.status === 403
          ? 'Incorrect current password.'
          : [423, 429].includes(err.status)
          ? 'Too many attempts. Try again later.'
          : 'Password change could not be confirmed. Try signing in again.'
      );
      setChanging(false);
    }
  }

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
      setDeleteError(
        messages[err.status] || 'Deletion could not be confirmed. Check your account before retrying.'
      );
      setDeleting(false);
    }
  }

  async function downloadData() {
    setExporting(true);
    setExportError('');
    try {
      const data = await api.exportAccount();
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      );
      const link = document.createElement('a');
      link.href = url;
      link.download = 'careerpilot.json';
      document.body.appendChild(link);
      try {
        link.click();
      } finally {
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      }
    } catch {
      setExportError('Could not prepare your download. Please try again.');
    } finally {
      setExporting(false);
    }
  }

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

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg bg-background border border-borderMuted focus:border-accent text-[14px] text-textPrimary focus:outline-none transition-colors';

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-6 py-10 sm:py-12">
        <div className="mb-8 pb-6 border-b border-borderMuted">
          <p className="text-[13px] font-medium text-textMuted mb-1">Account</p>
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.03em] text-textPrimary">
            Profile & settings
          </h1>
          <p className="text-[14px] text-textSecondary mt-1">
            Manage your account details, notification preferences, data export, and password.
          </p>
        </div>

        {loading && (
          <p role="status" className="text-[14px] text-textSecondary mb-4">
            Loading profile...
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="mb-5 p-3.5 rounded-lg bg-danger-light border border-danger-border text-danger text-[13px]"
          >
            {error}
          </p>
        )}
        {saved && activeTab === 'academic' && (
          <div className="mb-5 p-3.5 rounded-lg bg-accent-light border border-accent/25 text-accent flex items-center gap-2 text-[13px] font-medium">
            <Check className="w-4 h-4 shrink-0" />
            <span role="status">Academic profile saved.</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setCurrPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                    setPasswordError('');
                    setActiveTab(item.id);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-[14px] font-medium transition-colors cursor-pointer text-left ${
                    isActive
                      ? 'bg-surface border border-borderMuted text-textPrimary shadow-subtle font-semibold'
                      : 'text-textSecondary hover:text-textPrimary hover:bg-secondary/60 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-accent' : 'text-textMuted'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Settings Sheet */}
          <div key={activeTab} className="lg:col-span-9 p-6 sm:p-8 rounded-xl bg-surface border border-borderMuted shadow-subtle animate-fade-in">
            {activeTab === 'personal' && loading ? (
              <SkeletonProfile />
            ) : activeTab === 'personal' && (
              <form onSubmit={(e) => e.preventDefault()} className="space-y-6 max-w-lg">
                <div>
                  <h2 className="text-[20px] font-semibold text-textPrimary mb-1">
                    Personal details
                  </h2>
                  <p className="text-[13px] text-textSecondary">
                    Account name and email are currently read-only.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-surfaceLight border border-borderMuted text-[13px]">
                  {verification?.verified ? (
                    <span className="text-accent font-medium">Email verified</span>
                  ) : verification?.available ? (
                    <a className="text-accent font-medium underline" href="/verify-email">
                      Verify your email
                    </a>
                  ) : (
                    <span className="text-textSecondary">Email verification is unavailable.</span>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[13px] font-medium text-textPrimary mb-1.5">
                      Display name
                    </label>
                    <input type="text" value={name} readOnly className={`${inputClass} opacity-80`} />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-textPrimary mb-1.5">
                      Email address
                    </label>
                    <input type="email" value={email} readOnly className={`${inputClass} opacity-80`} />
                  </div>
                </div>
              </form>
            )}

            {activeTab === 'academic' && (
              <form onSubmit={handleSave} onChange={() => { setSaved(false); setError(''); }} className="max-w-lg">
                <fieldset disabled={!ready || saving} className="space-y-6">
                  <div>
                    <h2 className="text-[20px] font-semibold text-textPrimary mb-1">
                      Academic profile
                    </h2>
                    <p className="text-[13px] text-textSecondary">
                      Saved to your account. Existing reports stay unchanged.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[13px] font-medium text-textPrimary mb-1.5">
                        Education board
                      </label>
                      <select
                        required
                        value={board}
                        onChange={(e) => setBoard(e.target.value)}
                        className={inputClass}
                      >
                        <option value="" disabled>Select your board</option>
                        <option value="cbse">CBSE (Central Board of Secondary Education)</option>
                        <option value="cisce">CISCE (ISC - Indian School Certificate)</option>
                        <option value="state">State Higher Secondary Board</option>
                        <option value="ib_cambridge">International Baccalaureate (IB) / Cambridge</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-textPrimary mb-1.5">
                        Class 12 stream
                      </label>
                      <select
                        required
                        value={stream}
                        onChange={(e) => setStream(e.target.value)}
                        className={inputClass}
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
                      <label className="block text-[13px] font-medium text-textPrimary mb-1.5">
                        Board marks percentage
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="any"
                        required
                        value={marks}
                        onChange={(e) => setMarks(e.target.value)}
                        placeholder="e.g. 88.5"
                        className={`${inputClass} tabular-nums`}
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

            {activeTab === 'notifications' && (
              <div className="space-y-6 max-w-lg">
                <div>
                  <h2 className="text-[20px] font-semibold text-textPrimary mb-1">
                    In-app notifications
                  </h2>
                  <p className="text-[13px] text-textSecondary">
                    Choose what appears on the notifications page. Email alerts are off.
                  </p>
                </div>

                {alerts && (
                  <div className="divide-y divide-borderMuted border border-borderMuted rounded-lg overflow-hidden">
                    {Object.entries({
                      exams: 'Exam portals',
                      scholarships: 'Scholarship resources',
                      reports: 'Saved reports',
                    }).map(([key, label]) => (
                      <label
                        key={key}
                        className="flex items-center justify-between p-4 bg-background hover:bg-surfaceLight transition-colors text-[14px] text-textPrimary cursor-pointer"
                      >
                        <span>{label}</span>
                        <input
                          type="checkbox"
                          disabled={updating}
                          checked={alerts[key]}
                          onChange={(event) => {
                            setNotice('');
                            setAlerts({ ...alerts, [key]: event.target.checked });
                          }}
                        />
                      </label>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Button disabled={!alerts || updating} onClick={updateAlerts} icon={Save}>
                    Save preferences
                  </Button>
                  {notice && (
                    <p role="status" className="text-[13px] font-medium text-accent">
                      {notice}
                    </p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="space-y-6 max-w-xl">
                <div>
                  <h2 className="text-[20px] font-semibold text-textPrimary mb-1">
                    Privacy & data
                  </h2>
                  <p className="text-[13px] text-textSecondary">
                    Export a copy of your saved records or permanently delete your account.
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-surfaceLight border border-borderMuted space-y-3">
                  <h3 className="text-[15px] font-semibold text-textPrimary">
                    Download your data
                  </h3>
                  <p className="text-[13px] text-textSecondary leading-relaxed">
                    Includes your profile, saved reports, and mentor conversations. Keep the downloaded file private.
                  </p>
                  <button
                    type="button"
                    onClick={downloadData}
                    disabled={exporting}
                    className="px-4 py-2 rounded-lg bg-surface hover:bg-secondary border border-borderMuted text-[13px] font-medium text-textPrimary transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {exporting ? 'Preparing...' : 'Download JSON'}
                  </button>
                  {exportError && (
                    <p role="alert" className="text-[13px] text-danger">
                      {exportError}
                    </p>
                  )}
                </div>

                <div className="p-5 rounded-xl bg-danger-light border border-danger-border space-y-3">
                  <div className="flex items-center gap-2 text-danger text-[13px] font-semibold">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Danger zone</span>
                  </div>
                  <h3 className="text-[15px] font-semibold text-textPrimary">
                    Delete account
                  </h3>
                  <p className="text-[13px] text-textSecondary leading-relaxed">
                    Removes your account, academic profile, saved reports, and mentor messages from the active database. Download a copy first if needed.
                  </p>
                  <button
                    type="button"
                    disabled={exporting}
                    onClick={() => {
                      setDeleteError('');
                      setShowDeleteModal(true);
                    }}
                    className="px-4 py-2 rounded-lg bg-danger hover:opacity-90 text-white text-[13px] font-medium transition-opacity cursor-pointer"
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <form onSubmit={changePassword} className="space-y-5 max-w-lg">
                <div>
                  <h2 className="text-[20px] font-semibold text-textPrimary mb-1">
                    Change password
                  </h2>
                  <p className="text-[13px] text-textSecondary">
                    Changing your password signs you out on all devices.
                  </p>
                </div>

                {passwordError && (
                  <p
                    role="alert"
                    className="p-3 rounded-lg bg-danger-light border border-danger-border text-danger text-[13px]"
                  >
                    {passwordError}
                  </p>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-[13px] font-medium text-textPrimary mb-1.5">
                      Current password
                    </label>
                    <input
                      type="password"
                      required
                      autoComplete="current-password"
                      value={currPassword}
                      onChange={(e) => setCurrPassword(e.target.value)}
                      placeholder="••••••••"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-textPrimary mb-1.5">
                      New password
                    </label>
                    <input
                      type="password"
                      required
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="15 to 128 characters"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-textPrimary mb-1.5">
                      Confirm new password
                    </label>
                    <input
                      type="password"
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      className={inputClass}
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

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4 animate-backdrop-in">
          <form
            onSubmit={deleteAccount}
            role="dialog"
            aria-modal="true"
            aria-label="Delete account"
            className="max-w-md max-h-[90vh] overflow-auto w-full bg-surface p-6 sm:p-7 rounded-xl border border-danger-border shadow-popover space-y-4 animate-panel-up"
          >
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-lg bg-danger-light text-danger flex items-center justify-center shrink-0">
                <Trash2 className="w-4 h-4" />
              </span>
              <h3 className="text-[18px] font-semibold text-textPrimary">
                Confirm account deletion
              </h3>
            </div>

            <p className="text-[13px] text-textSecondary leading-relaxed">
              Delete <strong className="text-textPrimary">{email}</strong> and sign out all sessions? This cannot be undone.
            </p>

            <label className="block text-[13px] font-medium text-textPrimary">
              Current password
              <input
                required
                autoFocus
                type="password"
                name="password"
                autoComplete="current-password"
                maxLength={128}
                className={`${inputClass} mt-1.5`}
              />
            </label>

            <label className="block text-[13px] font-medium text-textPrimary">
              Type DELETE to confirm
              <input
                required
                name="confirmation"
                pattern="DELETE"
                autoComplete="off"
                className={`${inputClass} mt-1.5 font-mono`}
              />
            </label>

            {deleteError && (
              <p role="alert" className="text-[13px] text-danger">
                {deleteError}
              </p>
            )}

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded-lg bg-surface border border-borderMuted text-[13px] font-medium text-textPrimary cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={deleting}
                className="px-4 py-2 rounded-lg bg-danger text-white text-[13px] font-medium cursor-pointer disabled:opacity-50"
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
