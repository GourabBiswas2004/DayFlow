import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Trash2,
  Bell,
  Volume2,
  User,
  Camera,
  LogOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACCENT_COLORS } from '../types';
import { resetAllData } from '../db/database';
import { resizeImageToDataURL } from '../utils/imageUtils';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export function SettingsPage() {
  const { settings, updateSettings, showToast } = useApp();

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
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | 'unsupported'>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const photoInputRef = useRef<HTMLInputElement>(null);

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

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataURL(file, 256);
      await updateSettings({ avatarDataUrl: dataUrl });
      showToast('Profile photo updated');
    } catch {
      showToast('Could not upload image', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const requestNotificationPermission = async () => {
    if (typeof Notification === 'undefined') {
      showToast('Browser notifications are not supported on this device', 'error');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    if (perm === 'granted') {
      showToast('Notifications enabled');
      new Notification('DayFlow', {
        body: 'Task reminders are now active!',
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
    showToast('Profile & schedule saved');
  };

  const handleReset = async () => {
    await resetAllData();
    showToast('All data has been reset', 'info');
  };

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Profile & Settings
          </h1>
          <p className="text-sm text-[#9CA3AF] mt-0.5">
            Customize your profile photo, daily schedule, and app preferences
          </p>
        </div>

        <button
          type="button"
          onClick={() => updateSettings({ onboarded: false })}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#161920] border border-white/10 text-xs font-medium text-[#D1D5DB] hover:text-white self-start"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Switch Profile</span>
        </button>
      </div>

      {/* Profile Photo & Info Card */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-[#161920]/90 backdrop-blur-md border border-white/10 rounded-3xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <User className="w-4 h-4 text-[#BDD6FF]" />
          <h2>Your Profile</h2>
        </div>

        {/* Avatar Photo Uploader */}
        <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-[#0B0D12]/60 border border-white/10">
          <div className="relative w-16 h-16 rounded-full bg-[#BDD6FF] text-[#0B0D12] font-bold text-lg flex items-center justify-center overflow-hidden shrink-0">
            {settings.avatarDataUrl ? (
              <img
                src={settings.avatarDataUrl}
                alt={settings.userName}
                className="w-full h-full object-cover"
              />
            ) : (
              settings.userName.slice(0, 2).toUpperCase() || 'DF'
            )}
          </div>

          <div className="flex-1 min-w-[180px]">
            <p className="text-sm font-semibold text-white">{settings.userName}</p>
            <p className="text-xs text-[#9CA3AF]">
              {settings.profession || 'Personal Account'}
              {settings.age ? ` · ${settings.age} yrs` : ''}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-2.5">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#BDD6FF] hover:bg-[#A6C8FF] text-[#0B0D12] text-xs font-semibold transition-colors"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{settings.avatarDataUrl ? 'Change Photo' : 'Add Photo'}</span>
              </button>
              {settings.avatarDataUrl && (
                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ avatarDataUrl: undefined });
                    showToast('Profile photo removed', 'info');
                  }}
                  className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-[#D1D5DB] hover:text-rose-400 transition-colors"
                >
                  Remove
                </button>
              )}
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>
          </div>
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
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-sm text-white focus:outline-none focus:border-[#BDD6FF]"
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
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-sm text-white focus:outline-none focus:border-[#BDD6FF]"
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
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-sm text-white focus:outline-none focus:border-[#BDD6FF]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Wake-Up Time
            </label>
            <input
              type="time"
              value={wakeUpTime}
              onChange={(e) => setWakeUpTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-sm text-white focus:outline-none focus:border-[#BDD6FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Sleep Time
            </label>
            <input
              type="time"
              value={sleepTime}
              onChange={(e) => setSleepTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-sm text-white focus:outline-none focus:border-[#BDD6FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Work Start
            </label>
            <input
              type="time"
              value={workStartTime}
              onChange={(e) => setWorkStartTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-sm text-white focus:outline-none focus:border-[#BDD6FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Work End
            </label>
            <input
              type="time"
              value={workEndTime}
              onChange={(e) => setWorkEndTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-sm text-white focus:outline-none focus:border-[#BDD6FF]"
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
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-sm text-white focus:outline-none focus:border-[#BDD6FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Focus Timer (mins)
            </label>
            <input
              type="number"
              min={5}
              max={120}
              value={pomodoroDuration}
              onChange={(e) => setPomodoroDuration(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-sm text-white focus:outline-none focus:border-[#BDD6FF]"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-[#BDD6FF] hover:bg-[#A6C8FF] text-[#0B0D12] text-sm font-semibold transition-colors"
          >
            Save Profile
          </button>
        </div>
      </form>

      {/* Appearance & Preferences */}
      <div className="bg-[#161920]/90 backdrop-blur-md border border-white/10 rounded-3xl p-5 sm:p-6 space-y-5">
        <h2 className="text-sm font-semibold text-white">Appearance & Preferences</h2>

        <div>
          <label className="block text-xs font-medium text-[#9CA3AF] mb-2.5">
            Accent Theme
          </label>
          <div className="flex flex-wrap items-center gap-2.5">
            {ACCENT_COLORS.map((color) => {
              const selected = settings.accentColor === color.value;
              return (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => {
                    updateSettings({ accentColor: color.value });
                    showToast(`Theme updated to ${color.name}`);
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-medium transition-all ${
                    selected
                      ? 'bg-[#0B0D12] border-[#BDD6FF] text-white'
                      : 'bg-[#0B0D12]/60 border-white/10 text-[#9CA3AF] hover:text-white'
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

        <div className="space-y-3 pt-2 border-t border-white/10">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="flex items-center gap-2.5 text-sm text-[#D1D5DB]">
              <Bell className="w-4 h-4 text-[#9CA3AF]" />
              <span>Task Reminders</span>
            </span>
            <input
              type="checkbox"
              checked={settings.notificationsEnabled}
              onChange={(e) =>
                updateSettings({ notificationsEnabled: e.target.checked })
              }
              className="w-4 h-4 accent-[#BDD6FF] rounded"
            />
          </label>

          {notifPerm !== 'granted' && notifPerm !== 'unsupported' && (
            <button
              type="button"
              onClick={requestNotificationPermission}
              className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-[#BDD6FF] hover:bg-white/10"
            >
              Allow System Notifications
            </button>
          )}

          <label className="flex items-center justify-between cursor-pointer pt-1">
            <span className="flex items-center gap-2.5 text-sm text-[#D1D5DB]">
              <Volume2 className="w-4 h-4 text-[#9CA3AF]" />
              <span>Completion Sound</span>
            </span>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#BDD6FF] rounded"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer pt-1">
            <span className="flex items-center gap-2.5 text-sm text-[#D1D5DB]">
              <CheckCircle2 className="w-4 h-4 text-[#9CA3AF]" />
              <span>Smooth Animations</span>
            </span>
            <input
              type="checkbox"
              checked={settings.animationsEnabled}
              onChange={(e) => updateSettings({ animationsEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#BDD6FF] rounded"
            />
          </label>
        </div>
      </div>

      {/* Minimal Footer with Reset Option */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-2 text-xs text-[#6B7280]">
        <span>DayFlow · Version 2.0.0</span>
        <button
          type="button"
          onClick={() => setResetConfirmOpen(true)}
          className="inline-flex items-center gap-1.5 text-rose-400/80 hover:text-rose-400 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Reset App Data</span>
        </button>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleReset}
        title="Reset App Data"
        description="This will clear all tasks, routines, habits, goals, and journal entries on this device."
        confirmLabel="Reset Everything"
      />
    </div>
  );
}
