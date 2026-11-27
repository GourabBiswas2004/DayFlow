import React, { useMemo, useState } from 'react';
import {
  Plus,
  Check,
  Sparkles,
  Droplets,
  Sunrise,
  Utensils,
  Gamepad2,
  BookOpen,
  Dumbbell,
  Moon,
  Clock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TASK_CATEGORIES } from '../../types';
import { getTodayISO } from '../../utils/dateUtils';

const DAILY_PRESETS = [
  {
    title: 'Wake up early',
    startTime: '06:30',
    endTime: '06:45',
    category: 'Personal',
    icon: Sunrise,
  },
  {
    title: 'Drink water',
    startTime: '07:00',
    endTime: '07:15',
    category: 'Health',
    icon: Droplets,
  },
  {
    title: 'Eat healthy meals',
    startTime: '08:00',
    endTime: '08:30',
    category: 'Health',
    icon: Utensils,
  },
  {
    title: 'Playing / Sports',
    startTime: '17:30',
    endTime: '18:30',
    category: 'Personal',
    icon: Gamepad2,
  },
  {
    title: 'Exercise',
    startTime: '07:15',
    endTime: '07:45',
    category: 'Health',
    icon: Dumbbell,
  },
  {
    title: 'Study / Read',
    startTime: '19:30',
    endTime: '20:15',
    category: 'Study',
    icon: BookOpen,
  },
  {
    title: 'Sleep on time',
    startTime: '22:30',
    endTime: '23:00',
    category: 'Personal',
    icon: Moon,
  },
] as const;

export function QuickTodoBuilder() {
  const { tasks, addTask, showToast } = useApp();
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [showTimeInput, setShowTimeInput] = useState(false);
  const [category, setCategory] = useState<string>(TASK_CATEGORIES[1]);

  const todayISO = getTodayISO();

  const todayTitles = useMemo(
    () =>
      new Set(
        tasks
          .filter((t) => t.dueDate === todayISO)
          .map((t) => t.title.toLowerCase())
      ),
    [tasks, todayISO]
  );

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addTask({
      title: title.trim(),
      dueDate: todayISO,
      startTime: startTime || undefined,
      estimatedMinutes: 30,
      priority: 'medium',
      status: 'pending',
      category,
      important: false,
      urgent: false,
      reminder: false,
      recurring: 'none',
    });
    setTitle('');
    setStartTime('');
    setShowTimeInput(false);
  };

  const handleAddPreset = async (preset: (typeof DAILY_PRESETS)[number]) => {
    if (todayTitles.has(preset.title.toLowerCase())) {
      showToast(`"${preset.title}" is already in today's list`, 'info');
      return;
    }
    await addTask({
      title: preset.title,
      dueDate: todayISO,
      startTime: preset.startTime,
      endTime: preset.endTime,
      estimatedMinutes: 30,
      priority: 'medium',
      status: 'pending',
      category: preset.category,
      important: false,
      urgent: false,
      reminder: false,
      recurring: 'daily',
    });
  };

  return (
    <section className="bg-[#161920]/90 backdrop-blur-md border border-white/10 rounded-3xl p-4 sm:p-5 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#BDD6FF]" />
          <h2 className="text-sm font-semibold text-white">Quick To-Do</h2>
        </div>
        <span className="text-[11px] text-[#9CA3AF]">
          Type a task or tap a preset
        </span>
      </div>

      <form onSubmit={handleQuickAdd} className="space-y-2.5">
        <div className="flex gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What do you want to do today?"
            className="flex-1 min-w-0 px-4 py-2.5 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#BDD6FF]"
          />
          <button
            type="submit"
            disabled={!title.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#BDD6FF] hover:bg-[#A6C8FF] disabled:opacity-40 text-[#0B0D12] text-xs font-bold transition-all active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-1.5 rounded-full bg-[#0B0D12]/80 border border-white/10 text-xs text-[#D1D5DB] focus:outline-none focus:border-[#BDD6FF]"
            aria-label="Task category"
          >
            {TASK_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {!showTimeInput ? (
            <button
              type="button"
              onClick={() => setShowTimeInput(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0B0D12]/80 border border-white/10 text-xs text-[#9CA3AF] hover:text-white transition-colors"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Set time</span>
            </button>
          ) : (
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="px-3 py-1 rounded-full bg-[#0B0D12]/80 border border-white/10 text-xs text-white focus:outline-none focus:border-[#BDD6FF]"
              aria-label="Task time"
            />
          )}
        </div>
      </form>

      <div className="flex flex-wrap gap-1.5 pt-1">
        {DAILY_PRESETS.map((preset) => {
          const Icon = preset.icon;
          const added = todayTitles.has(preset.title.toLowerCase());
          return (
            <button
              key={preset.title}
              type="button"
              onClick={() => handleAddPreset(preset)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all active:scale-95 ${
                added
                  ? 'bg-[#BDD6FF]/15 border-[#BDD6FF]/40 text-[#BDD6FF]'
                  : 'bg-[#0B0D12]/70 border-white/10 text-[#D1D5DB] hover:border-[#BDD6FF] hover:text-white'
              }`}
            >
              {added ? (
                <Check className="w-3.5 h-3.5 text-[#BDD6FF]" />
              ) : (
                <Icon className="w-3.5 h-3.5 text-[#BDD6FF]" />
              )}
              <span>{preset.title}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
