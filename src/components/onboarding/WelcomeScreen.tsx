import React, { useState } from 'react';
import { ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { seedSampleData } from '../../db/database';

export function WelcomeScreen() {
  const { updateSettings, showToast } = useApp();
  const [name, setName] = useState('');
  const [wakeUpTime, setWakeUpTime] = useState('06:30');
  const [includeSamples, setIncludeSamples] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      if (includeSamples) {
        await seedSampleData();
      }
      await updateSettings({
        userName: name.trim() || 'Friend',
        wakeUpTime,
        onboarded: true,
      });
      showToast('Welcome to DayFlow! Your workspace is ready.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101114] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg bg-[#191B21] border border-[#292C34] rounded-3xl p-7 sm:p-10 shadow-2xl animate-scale-in">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-2xl bg-[#101114] border border-[#292C34] flex items-center justify-center">
            <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
              <circle cx="18" cy="18" r="11" stroke="#292C34" strokeWidth="3" />
              <path
                d="M18 7 A11 11 0 1 1 8.5 23.5"
                stroke="#8B7CFF"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M13.5 18.2 L16.6 21.3 L23.2 14.5"
                stroke="#22C55E"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <span className="text-lg font-bold text-white tracking-tight block leading-none">
              DayFlow
            </span>
            <span className="text-xs text-[#9CA3AF]">100% Offline-First Productivity</span>
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Make Every Day Count.
        </h1>
        <p className="text-[#9CA3AF] mt-2.5 text-sm sm:text-base leading-relaxed">
          Organize your time. Build better habits. Become your best self.
        </p>

        <form onSubmit={handleStart} className="mt-8 space-y-5">
          <div>
            <label className="block text-xs font-medium text-[#D1D5DB] mb-2">
              What should we call you?
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              autoFocus
              className="w-full px-4 py-3 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#D1D5DB] mb-2">
              Preferred daily wake-up time
            </label>
            <input
              type="time"
              value={wakeUpTime}
              onChange={(e) => setWakeUpTime(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <button
            type="button"
            onClick={() => setIncludeSamples((v) => !v)}
            className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors ${
              includeSamples
                ? 'bg-[var(--accent-soft)] border-[var(--accent)]/40 text-white'
                : 'bg-[#101114] border-[#292C34] text-[#9CA3AF]'
            }`}
          >
            <CheckCircle2
              className={`w-5 h-5 shrink-0 ${
                includeSamples ? 'text-[var(--accent)]' : 'text-[#4B5563]'
              }`}
            />
            <div>
              <p className="text-sm font-medium">Include starter tasks, routines & habits</p>
              <p className="text-xs text-[#9CA3AF]">
                Optional sample schedule you can edit or delete anytime
              </p>
            </div>
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm shadow-lg transition-all active:scale-[0.99]"
          >
            <Sparkles className="w-4 h-4" />
            <span>Start My DayFlow</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
