import React, { useEffect, useState } from 'react';
import { Zap, Star, Calendar } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Priority, TASK_CATEGORIES } from '../../types';
import { addDaysISO, getTodayISO } from '../../utils/dateUtils';
import { Modal } from '../ui/Modal';

export function QuickCaptureModal() {
  const { quickCaptureOpen, setQuickCaptureOpen, addTask } = useApp();
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(getTodayISO());
  const [priority, setPriority] = useState<Priority>('medium');
  const [important, setImportant] = useState(false);

  const todayISO = getTodayISO();
  const tomorrowISO = addDaysISO(todayISO, 1);

  useEffect(() => {
    if (quickCaptureOpen) {
      setTitle('');
      setDueDate(getTodayISO());
      setPriority('medium');
      setImportant(false);
    }
  }, [quickCaptureOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addTask({
      title: title.trim(),
      dueDate,
      priority,
      category: TASK_CATEGORIES[0],
      important,
      urgent: priority === 'high',
      reminder: false,
      recurring: 'none',
    });
    setQuickCaptureOpen(false);
  };

  return (
    <Modal
      open={quickCaptureOpen}
      onClose={() => setQuickCaptureOpen(false)}
      title="Quick Capture"
      subtitle="Capture a task from anywhere (Ctrl+K / Cmd+K)"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Zap className="w-4 h-4 text-[var(--accent)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to get done?"
            autoFocus
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDueDate(todayISO)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              dueDate === todayISO
                ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-white'
                : 'bg-[#101114] border-[#292C34] text-[#9CA3AF]'
            }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setDueDate(tomorrowISO)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              dueDate === tomorrowISO
                ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-white'
                : 'bg-[#101114] border-[#292C34] text-[#9CA3AF]'
            }`}
          >
            Tomorrow
          </button>
          <div className="flex items-center gap-1 bg-[#101114] border border-[#292C34] rounded-lg px-2 py-1">
            <Calendar className="w-3.5 h-3.5 text-[#6B7280]" />
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="bg-transparent text-xs text-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {(['low', 'medium', 'high'] as Priority[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium capitalize border transition-colors ${
                  priority === p
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-white'
                    : 'bg-[#101114] border-[#292C34] text-[#9CA3AF]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setImportant((v) => !v)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              important
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                : 'bg-[#101114] border-[#292C34] text-[#9CA3AF]'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${important ? 'fill-amber-400' : ''}`} />
            <span>Important</span>
          </button>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-[#292C34]">
          <button
            type="button"
            onClick={() => setQuickCaptureOpen(false)}
            className="px-4 py-2 rounded-xl text-xs font-medium border border-[#292C34] text-[#D1D5DB]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!title.trim()}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-40 text-white transition-colors"
          >
            Add Task
          </button>
        </div>
      </form>
    </Modal>
  );
}
