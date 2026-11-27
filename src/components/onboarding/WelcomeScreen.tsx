import React, { useState } from 'react';
import { ArrowUpRight, User, Briefcase, Calendar, TrendingUp, CheckCircle2 } from 'lucide-react';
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
      <div className="w-full max-w-md bg-[#16171B]/95 backdrop-blur-xl border border-[#2A2D35] rounded-[28px] p-6 sm:p-8 shadow-2xl animate-scale-in">
        {/* Top Row: Eyebrow + Decorative Badges */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-[#9CA3AF] uppercase">
            DayFlow · Pro Active
          </span>
          <div className="flex items-center -space-x-2">
            <span className="w-9 h-9 rounded-full bg-[#3B5BFF] text-white text-xs font-bold flex items-center justify-center shadow">
              24
            </span>
            <span className="w-9 h-9 rounded-full bg-[#D8FF62] text-[#111214] flex items-center justify-center shadow">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-[1.12]">
          Take Charge Of Your Activity
        </h1>
        <p className="text-[#9CA3AF] mt-2.5 text-sm leading-relaxed">
          Organize daily tasks, healthy habits, and routines effortlessly.
        </p>

        {/* Mini Bento Graphics Preview */}
        <div className="grid grid-cols-2 gap-3 my-5">
          <div className="p-3.5 rounded-2xl bg-[#1D1F24] border border-[#2A2D35] flex flex-col justify-between">
            <span className="text-[11px] text-[#9CA3AF]">Daily Flow</span>
            <div className="my-2 flex items-center justify-center">
              <svg viewBox="0 0 80 46" className="w-20 h-11">
                <path
                  d="M 10 40 A 30 30 0 0 1 70 40"
                  fill="none"
                  stroke="#2A2D35"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <path
                  d="M 10 40 A 30 30 0 0 1 56 15"
                  fill="none"
                  stroke="#D6DEFF"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="text-[10px] text-center py-1 px-2 rounded-lg bg-[#141519] text-[#D1D5DB]">
              Build consistency
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#1D1F24] border border-[#2A2D35] flex flex-col justify-between">
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-bold text-white">78%</span>
              <span className="text-[10px] text-[#D8FF62]">Productivity</span>
            </div>
            <div className="flex items-end gap-1.5 h-12 mt-2">
              {[45, 75, 58, 95, 70].map((h, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-t-md bg-[#D8FF62]"
                  style={{ height: `${h}%`, opacity: 0.75 + idx * 0.05 }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleStart} className="space-y-3.5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">
              {error}
            </div>
          )}

          <div>
            <div className="relative">
              <User className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name *"
                autoFocus
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#1D1F24] border border-[#2A2D35] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#D8FF62] transition-colors"
              />
            </div>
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
                className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-[#1D1F24] border border-[#2A2D35] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#D8FF62]"
              />
            </div>

            <input
              type="time"
              value={wakeUpTime}
              onChange={(e) => setWakeUpTime(e.target.value)}
              aria-label="Wake-up time"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#1D1F24] border border-[#2A2D35] text-sm text-white focus:outline-none focus:border-[#D8FF62]"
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
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#1D1F24] border border-[#2A2D35] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#D8FF62]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {PROFESSION_SUGGESTIONS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setProfession(p)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                    profession === p
                      ? 'bg-[#D8FF62] border-[#D8FF62] text-[#111214]'
                      : 'bg-[#1D1F24] border-[#2A2D35] text-[#9CA3AF] hover:text-white'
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
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs text-[#9CA3AF] hover:text-white transition-colors"
          >
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${
                includeSamples ? 'text-[#D8FF62]' : 'text-[#4B5563]'
              }`}
            />
            <span>Include starter daily tasks (Wake up, Drink water, Meals, Walk)</span>
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-between p-1.5 pl-6 rounded-full bg-[#1D1F24] border border-[#2A2D35] hover:border-[#D8FF62]/60 text-white font-semibold text-sm transition-all active:scale-[0.99]"
          >
            <span>Get Started</span>
            <span className="w-10 h-10 rounded-full bg-[#D8FF62] text-[#111214] flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5" />
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
