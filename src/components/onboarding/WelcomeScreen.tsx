import React, { useState } from 'react';
import { ArrowRight, Sparkles, CheckCircle2, User, Briefcase, Calendar } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { seedSampleData } from '../../db/database';

const PROFESSION_SUGGESTIONS = [
  'Student',
  'Software Developer',
  'Designer',
  'Entrepreneur',
  'Working Professional',
  'Freelancer',
];

export function WelcomeScreen() {
  const { updateSettings, showToast } = useApp();
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [profession, setProfession] = useState('');
  const [wakeUpTime, setWakeUpTime] = useState('06:30');
  const [includeSamples, setIncludeSamples] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!name.trim()) {
      setError('Please enter your name to get started.');
      return;
    }
    const parsedAge = age.trim() ? Number(age) : undefined;
    if (parsedAge !== undefined && (Number.isNaN(parsedAge) || parsedAge < 5 || parsedAge > 120)) {
      setError('Please enter a valid age between 5 and 120.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      if (includeSamples) {
        await seedSampleData();
      }
      await updateSettings({
        userName: name.trim(),
        age: parsedAge,
        profession: profession.trim() || undefined,
        wakeUpTime,
        onboarded: true,
      });
      showToast(`Welcome to DayFlow, ${name.trim()}!`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative z-10 min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg bg-[#191B21]/90 backdrop-blur-xl border border-[#292C34] rounded-3xl p-7 sm:p-10 shadow-2xl animate-scale-in">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-6">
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
            <span className="text-xs text-[#9CA3AF]">Personal Profile · 100% Offline</span>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-white tracking-tight">
          Make Every Day Count.
        </h1>
        <p className="text-[#9CA3AF] mt-2 text-sm leading-relaxed">
          Tell us a little about yourself to personalize your daily routine and to-do space.
        </p>

        <form onSubmit={handleStart} className="mt-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#D1D5DB] mb-1.5">
              Your Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Alex"
                autoFocus
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#101114]/90 border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)] transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#D1D5DB] mb-1.5">
                Age
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min={5}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g., 22"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#101114]/90 border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#D1D5DB] mb-1.5">
                Wake-Up Time
              </label>
              <input
                type="time"
                value={wakeUpTime}
                onChange={(e) => setWakeUpTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114]/90 border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#D1D5DB] mb-1.5">
              Profession / Role
            </label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                placeholder="e.g., Student, Developer, Designer..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#101114]/90 border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {PROFESSION_SUGGESTIONS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setProfession(p)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                    profession === p
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-white'
                      : 'bg-[#101114]/70 border-[#292C34] text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIncludeSamples((v) => !v)}
            className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors ${
              includeSamples
                ? 'bg-[var(--accent-soft)] border-[var(--accent)]/40 text-white'
                : 'bg-[#101114]/80 border-[#292C34] text-[#9CA3AF]'
            }`}
          >
            <CheckCircle2
              className={`w-5 h-5 shrink-0 ${
                includeSamples ? 'text-[var(--accent)]' : 'text-[#4B5563]'
              }`}
            />
            <div>
              <p className="text-sm font-medium">Include everyday tasks, routines & habits</p>
              <p className="text-xs text-[#9CA3AF]">
                Adds Wake up, Drink water, Breakfast, Walk & Sleep tasks you can edit anytime
              </p>
            </div>
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm shadow-lg transition-all active:scale-[0.99]"
          >
            <Sparkles className="w-4 h-4" />
            <span>Continue to DayFlow</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
