import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, CheckCircle2, Flame, Timer, CalendarPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { addDaysISO, getTodayISO } from '../../utils/dateUtils';
import { computeDailyProductivityScore, formatDurationMinutes } from '../../utils/productivity';
import { Modal } from '../ui/Modal';

export function DailyReviewModal() {
  const {
    dailyReviewOpen,
    setDailyReviewOpen,
    tasks,
    habits,
    routines,
    focusSessions,
    dailyReviews,
    saveDailyReview,
    bulkRescheduleTasks,
    openTaskModal,
  } = useApp();

  const todayISO = getTodayISO();
  const tomorrowISO = addDaysISO(todayISO, 1);

  const existing = useMemo(
    () => dailyReviews.find((r) => r.date === todayISO),
    [dailyReviews, todayISO]
  );

  const [biggestAchievement, setBiggestAchievement] = useState('');
  const [improveTomorrow, setImproveTomorrow] = useState('');

  useEffect(() => {
    if (dailyReviewOpen) {
      setBiggestAchievement(existing?.biggestAchievement ?? '');
      setImproveTomorrow(existing?.improveTomorrow ?? '');
    }
  }, [dailyReviewOpen, existing]);

  const summary = useMemo(() => {
    const todayTasks = tasks.filter((t) => t.dueDate === todayISO);
    const completed = todayTasks.filter((t) => t.completed);
    const unfinished = todayTasks.filter((t) => !t.completed);
    const habitsDone = habits.filter((h) => h.completedDates.includes(todayISO)).length;
    const focusMins = focusSessions
      .filter((s) => s.date === todayISO && s.mode === 'focus')
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    const score = computeDailyProductivityScore({
      dateISO: todayISO,
      tasks,
      habits,
      routines,
      focusSessions,
    });

    return {
      planned: todayTasks.length,
      completed: completed.length,
      unfinished,
      habitsDone,
      focusMins,
      score,
    };
  }, [tasks, habits, routines, focusSessions, todayISO]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveDailyReview(
      {
        date: todayISO,
        biggestAchievement: biggestAchievement.trim(),
        improveTomorrow: improveTomorrow.trim(),
        productivityScore: summary.score,
      },
      existing?.id
    );
    setDailyReviewOpen(false);
  };

  const handlePrepareTomorrow = async () => {
    if (summary.unfinished.length > 0) {
      await bulkRescheduleTasks(summary.unfinished, tomorrowISO);
    }
    setDailyReviewOpen(false);
    openTaskModal({ dueDate: tomorrowISO });
  };

  return (
    <Modal
      open={dailyReviewOpen}
      onClose={() => setDailyReviewOpen(false)}
      title="Reflect on Your Day"
      subtitle={`Daily Review · ${todayISO}`}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSave} className="space-y-5">
        {/* Daily Metrics Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <div className="p-3 rounded-xl bg-[#101114] border border-[#292C34]">
            <p className="text-[11px] text-[#9CA3AF]">Productivity Score</p>
            <p className="text-lg font-bold text-[var(--accent)] mt-0.5">
              {summary.score}/100
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#101114] border border-[#292C34]">
            <p className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              Tasks
            </p>
            <p className="text-lg font-bold text-white mt-0.5">
              {summary.completed}/{summary.planned}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#101114] border border-[#292C34]">
            <p className="text-[11px] text-[#9CA3AF]">Unfinished</p>
            <p className="text-lg font-bold text-amber-400 mt-0.5">
              {summary.unfinished.length}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#101114] border border-[#292C34]">
            <p className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
              <Flame className="w-3 h-3 text-amber-400" />
              Habits
            </p>
            <p className="text-lg font-bold text-white mt-0.5">
              {summary.habitsDone}/{habits.length}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#101114] border border-[#292C34] col-span-2">
            <p className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
              <Timer className="w-3 h-3 text-sky-400" />
              Total Focus Time
            </p>
            <p className="text-lg font-bold text-white mt-0.5">
              {formatDurationMinutes(summary.focusMins)}
            </p>
          </div>
        </div>

        {/* Reflection Questions */}
        <div>
          <label className="block text-xs font-medium text-[#D1D5DB] mb-1.5">
            What was your biggest achievement today?
          </label>
          <textarea
            value={biggestAchievement}
            onChange={(e) => setBiggestAchievement(e.target.value)}
            rows={2}
            placeholder="Celebrate a win, big or small..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)] resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#D1D5DB] mb-1.5">
            What would you like to improve tomorrow?
          </label>
          <textarea
            value={improveTomorrow}
            onChange={(e) => setImproveTomorrow(e.target.value)}
            rows={2}
            placeholder="One adjustment for a smoother tomorrow..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)] resize-none"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-[#292C34]">
          <button
            type="button"
            onClick={handlePrepareTomorrow}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#101114] border border-[#292C34] text-xs font-medium text-white hover:border-[var(--accent)] transition-colors"
          >
            <CalendarPlus className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>
              {summary.unfinished.length > 0
                ? `Carry ${summary.unfinished.length} Unfinished & Plan Tomorrow`
                : "Prepare Tomorrow's Plan"}
            </span>
          </button>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setDailyReviewOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium border border-[#292C34] text-[#D1D5DB]"
            >
              Close
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Save Reflection</span>
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
