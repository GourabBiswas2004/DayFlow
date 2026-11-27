import React, { useEffect, useRef, useState } from 'react';
import {
  WifiOff,
  CheckCircle2,
  Download,
  Upload,
  Trash2,
  Bell,
  Volume2,
  User,
  ShieldCheck,
  RotateCcw,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACCENT_COLORS, BackupSnapshot } from '../types';
import { exportAllData, importAllData, resetAllData } from '../db/database';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export function SettingsPage() {
  const {
    settings,
    backups,
    updateSettings,
    createBackupNow,
    restoreBackup,
    showToast,
  } = useApp();

  const [userName, setUserName] = useState(settings.userName);
  const [age, setAge] = useState(settings.age ? String(settings.age) : '');
  const [profession, setProfession] = useState(settings.profession ?? '');
  const [wakeUpTime, setWakeUpTime] = useState(settings.wakeUpTime);
  const [sleepTime, setSleepTime] = useState(settings.sleepTime);
  const [workStartTime, setWorkStartTime] = useState(settings.workStartTime);
  const [workEndTime, setWorkEndTime] = useState(settings.workEndTime);
  const [dailyReviewTime, setDailyReviewTime] = useState(settings.dailyReviewTime);
  const [pomodoroDuration, setPomodoroDuration] = useState(settings.pomodoroDuration);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [snapshotToRestore, setSnapshotToRestore] = useState<BackupSnapshot | null>(
    null
  );
  const [swReady, setSwReady] = useState(false);
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | 'unsupported'>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setUserName(settings.userName);
    setAge(settings.age ? String(settings.age) : '');
    setProfession(settings.profession ?? '');
    setWakeUpTime(settings.wakeUpTime);
    setSleepTime(settings.sleepTime);
    setWorkStartTime(settings.workStartTime);
    setWorkEndTime(settings.workEndTime);
    setDailyReviewTime(settings.dailyReviewTime);
    setPomodoroDuration(settings.pomodoroDuration);
  }, [settings]);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then(() => setSwReady(true))
        .catch(() => setSwReady(false));
    }
  }, []);

  const requestNotificationPermission = async () => {
    if (typeof Notification === 'undefined') {
      showToast('Browser notifications are not supported on this device', 'error');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    if (perm === 'granted') {
      showToast('Local browser notifications enabled');
      new Notification('DayFlow', {
        body: 'Scheduled task reminders are now active!',
        icon: '/icon.svg',
      });
    } else {
      showToast('Notification permission was not granted', 'info');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) {
      showToast('Name cannot be empty', 'error');
      return;
    }
    await updateSettings({
      userName: userName.trim(),
      age: age.trim() ? Number(age) : undefined,
      profession: profession.trim() || undefined,
      wakeUpTime,
      sleepTime,
      workStartTime,
      workEndTime,
      dailyReviewTime,
      pomodoroDuration: Math.max(5, Math.min(120, Number(pomodoroDuration) || 25)),
    });
    showToast('Profile & schedule settings saved');
  };

  const handleExport = async () => {
    try {
      const payload = await exportAllData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dayflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Data exported as JSON');
    } catch {
      showToast('Failed to export data', 'error');
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await importAllData(parsed);
      showToast('Backup imported successfully');
    } catch {
      showToast('Invalid backup file', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleReset = async () => {
    await resetAllData();
    showToast('All application data has been reset', 'info');
  };

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Settings</h1>
          <p className="text-sm text-[#9CA3AF] mt-0.5">
            Personalize DayFlow, notifications, and local data protection
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium self-start">
          {swReady ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <WifiOff className="w-4 h-4" />
          )}
          <span>Offline Ready</span>
        </div>
      </div>

      {/* Profile & Daily Schedule */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <User className="w-4 h-4 text-[var(--accent)]" />
          <h2>Profile & Daily Schedule</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Age
            </label>
            <input
              type="number"
              min={5}
              max={120}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Optional"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Profession
            </label>
            <input
              type="text"
              value={profession}
              onChange={(e) => setProfession(e.target.value)}
              placeholder="e.g., Student, Developer"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Daily Start / Wake-Up Time
            </label>
            <input
              type="time"
              value={wakeUpTime}
              onChange={(e) => setWakeUpTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Daily Sleep Time
            </label>
            <input
              type="time"
              value={sleepTime}
              onChange={(e) => setSleepTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Preferred Work Start
            </label>
            <input
              type="time"
              value={workStartTime}
              onChange={(e) => setWorkStartTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Preferred Work End
            </label>
            <input
              type="time"
              value={workEndTime}
              onChange={(e) => setWorkEndTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Daily Review Time
            </label>
            <input
              type="time"
              value={dailyReviewTime}
              onChange={(e) => setDailyReviewTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Default Pomodoro Duration (mins)
            </label>
            <input
              type="number"
              min={5}
              max={120}
              value={pomodoroDuration}
              onChange={(e) => setPomodoroDuration(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors"
          >
            Save Changes
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ onboarded: false })}
            className="px-4 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm font-medium text-[#D1D5DB] hover:text-white hover:border-[#3A3F4B] transition-colors"
          >
            Open Profile Setup Screen
          </button>
        </div>
      </form>

      {/* Appearance & Local Notifications */}
      <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5 sm:p-6 space-y-5">
        <h2 className="text-sm font-semibold text-white">
          Appearance & Local Notifications
        </h2>

        <div>
          <label className="block text-xs font-medium text-[#9CA3AF] mb-2.5">
            Accent Color
          </label>
          <div className="flex flex-wrap items-center gap-3">
            {ACCENT_COLORS.map((color) => {
              const selected = settings.accentColor === color.value;
              return (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => {
                    updateSettings({ accentColor: color.value });
                    showToast(`Accent updated to ${color.name}`);
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-all ${
                    selected
                      ? 'bg-[#101114] border-white text-white'
                      : 'bg-[#101114]/60 border-[#292C34] text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full"
                    style={{ backgroundColor: color.value }}
                  />
                  <span>{color.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-[#292C34]">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="flex items-center gap-2.5 text-sm text-[#D1D5DB]">
              <Bell className="w-4 h-4 text-[#9CA3AF]" />
              <span>Scheduled Task Reminders</span>
            </span>
            <input
              type="checkbox"
              checked={settings.notificationsEnabled}
              onChange={(e) =>
                updateSettings({ notificationsEnabled: e.target.checked })
              }
              className="w-4 h-4 accent-[var(--accent)] rounded"
            />
          </label>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pl-6">
            <span className="text-xs text-[#9CA3AF]">
              OS/Browser Permission:{' '}
              <strong className="text-white capitalize">{notifPerm}</strong>
            </span>
            {notifPerm !== 'granted' && notifPerm !== 'unsupported' && (
              <button
                type="button"
                onClick={requestNotificationPermission}
                className="px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)]/40 text-xs font-medium text-white self-start"
              >
                Enable System Notifications
              </button>
            )}
          </div>

          <div className="p-3 rounded-xl bg-[#101114] border border-[#292C34] flex items-start gap-2.5 text-xs text-[#9CA3AF]">
            <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <p>
              <strong>Platform Note:</strong> Because DayFlow runs 100% offline with no
              external push server, scheduled notifications fire reliably while the app or
              installed PWA window is open. Completely closed browser tabs cannot wake up
              on all operating systems without a cloud push service.
            </p>
          </div>

          <label className="flex items-center justify-between cursor-pointer pt-1">
            <span className="flex items-center gap-2.5 text-sm text-[#D1D5DB]">
              <Volume2 className="w-4 h-4 text-[#9CA3AF]" />
              <span>Completion & Timer Chime Sound</span>
            </span>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
              className="w-4 h-4 accent-[var(--accent)] rounded"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer pt-1">
            <span className="flex items-center gap-2.5 text-sm text-[#D1D5DB]">
              <CheckCircle2 className="w-4 h-4 text-[#9CA3AF]" />
              <span>Enable Smooth Animations & Splash Motion</span>
            </span>
            <input
              type="checkbox"
              checked={settings.animationsEnabled}
              onChange={(e) => updateSettings({ animationsEnabled: e.target.checked })}
              className="w-4 h-4 accent-[var(--accent)] rounded"
            />
          </label>
        </div>
      </div>

      {/* Data Protection & Local Backups */}
      <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <h2>Data Protection & Recovery</h2>
        </div>
        <p className="text-xs text-[#9CA3AF]">
          All tasks, routines, habits, goals, journals, and focus sessions are stored
          locally in IndexedDB. Create local recovery snapshots or export JSON backups.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => createBackupNow('Manual Snapshot')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-sm font-medium text-white transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Create Snapshot Now</span>
          </button>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm font-medium text-white hover:border-[#3A3F4B] transition-colors"
          >
            <Download className="w-4 h-4 text-[var(--accent)]" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm font-medium text-white hover:border-[#3A3F4B] transition-colors"
          >
            <Upload className="w-4 h-4 text-emerald-400" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImport}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm font-medium text-rose-400 hover:bg-rose-500/20 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Reset Data</span>
          </button>
        </div>

        {/* Local Recovery Snapshots */}
        {backups.length > 0 && (
          <div className="pt-3 border-t border-[#292C34] space-y-2">
            <p className="text-xs font-medium text-[#9CA3AF]">
              Local Recovery Snapshots ({backups.length})
            </p>
            <div className="space-y-2">
              {backups.map((snap) => (
                <div
                  key={snap.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#101114] border border-[#292C34] text-xs"
                >
                  <div>
                    <p className="font-medium text-white">
                      {snap.label} · {new Date(snap.createdAt).toLocaleString()}
                    </p>
                    <p className="text-[#9CA3AF] mt-0.5">
                      {snap.summary.tasks} tasks · {snap.summary.habits} habits ·{' '}
                      {snap.summary.goals} goals · {snap.summary.journals} journals
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSnapshotToRestore(snap)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#191B21] border border-[#292C34] text-white hover:border-[var(--accent)] shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* App Version */}
      <div className="flex items-center justify-between px-2 text-xs text-[#6B7280]">
        <span>DayFlow – Offline-First Productivity Assistant</span>
        <span>Version 2.0.0</span>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleReset}
        title="Reset All Data"
        description="This will permanently delete all your tasks, routines, habits, goals, and journal entries on this device."
        confirmLabel="Reset Everything"
      />

      <ConfirmDialog
        open={Boolean(snapshotToRestore)}
        onClose={() => setSnapshotToRestore(null)}
        onConfirm={() => {
          if (snapshotToRestore) restoreBackup(snapshotToRestore);
        }}
        title="Restore Local Snapshot"
        description="Restoring this snapshot will replace your current data with the saved state. Continue?"
        confirmLabel="Restore Snapshot"
        danger={false}
      />
    </div>
  );
}
