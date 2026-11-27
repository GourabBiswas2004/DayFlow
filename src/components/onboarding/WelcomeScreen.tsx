import React, { useState } from 'react';
import { ArrowRight, User, Briefcase, Calendar, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { seedSampleData } from '../../db/database';

const PROFESSION_SUGGESTIONS = [
  'Student',
  'Developer',
  'Designer',
  'Entrepreneur',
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
      setError('Please enter your name to continue.');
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
      <div className="w-full max-w-md bg-[#161920]/90 backdrop-blur-xl border border-white/10 rounded-[28px] p-6 sm:p-8 shadow-2xl animate-scale-in">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-[#0B0D12] border border-white/10 flex items-center justify-center">
            <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none">
              <circle cx="18" cy="18" r="11" stroke="rgba(255,255,255,0.14)" strokeWidth="3" />
              <path
                d="M18 7 A11 11 0 1 1 8.5 23.5"
                stroke="#BDD6FF"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M13.5 18.2 L16.6 21.3 L23.2 14.5"
                stroke="#FFFFFF"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <span className="text-base font-bold text-white tracking-tight block leading-none">
              DayFlow
            </span>
            <span className="text-xs text-[#9CA3AF]">Daily Productivity & Routine</span>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Make Every Day Count.
        </h1>
        <p className="text-[#9CA3AF] mt-2 text-sm leading-relaxed">
          Set up your profile to organize your daily tasks and routine.
        </p>

        <form onSubmit={handleStart} className="mt-6 space-y-3.5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">
              {error}
            </div>
          )}

          <div className="relative">
            <User className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name *"
              autoFocus
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#BDD6FF] transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                min={5}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="Age"
                className="w-full pl-10 pr-3 py-3 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#BDD6FF]"
              />
            </div>

            <input
              type="time"
              value={wakeUpTime}
              onChange={(e) => setWakeUpTime(e.target.value)}
              aria-label="Wake-up time"
              className="w-full px-3.5 py-3 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-sm text-white focus:outline-none focus:border-[#BDD6FF]"
            />
          </div>

          <div>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                placeholder="Profession (e.g., Student, Developer)"
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#BDD6FF]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {PROFESSION_SUGGESTIONS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setProfession(p)}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                    profession === p
                      ? 'bg-[#BDD6FF] border-[#BDD6FF] text-[#0B0D12]'
                      : 'bg-[#0B0D12]/60 border-white/10 text-[#9CA3AF] hover:text-white'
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
            className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-xl text-left text-xs text-[#9CA3AF] hover:text-white transition-colors"
          >
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${
                includeSamples ? 'text-[#BDD6FF]' : 'text-[#4B5563]'
              }`}
            />
            <span>Include everyday starter tasks (Wake up, Drink water, Meals, Walk)</span>
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#BDD6FF] hover:bg-[#A6C8FF] text-[#0B0D12] font-semibold text-sm shadow-lg transition-all active:scale-[0.99]"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
