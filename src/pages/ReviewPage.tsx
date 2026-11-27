import { useMemo, useState } from 'react';
import {
  ClipboardCheck,
  CheckCircle2,
  AlertCircle,
  Flame,
  Timer,
  TrendingUp,
  CalendarClock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { addDaysISO, getTodayISO } from '../utils/dateUtils';
import { formatDurationMinutes } from '../utils/productivity';

export function ReviewPage() {
  const { tasks, habits, focusSessions, journalEntries, bulkRescheduleTasks } =
    useApp();

  const [weekOffset, setWeekOffset] = useState<0 | -1>(0);
  const todayISO = getTodayISO();

  const report = useMemo(() => {
    const endISO = addDaysISO(todayISO, weekOffset * 7);
    const startISO = addDaysISO(endISO, -6);

    const prevEndISO = addDaysISO(startISO, -1);
    const prevStartISO = addDaysISO(prevEndISO, -6);

    const weekTasks = tasks.filter(
      (t) => t.dueDate >= startISO && t.dueDate <= endISO
    );
    const completedTasks = weekTasks.filter((t) => t.completed);
    const missedTasks = weekTasks.filter(
      (t) => !t.completed && t.dueDate < todayISO
    );

    const prevCompletedCount = tasks.filter(
      (t) => t.completed && t.dueDate >= prevStartISO && t.dueDate <= prevEndISO
    ).length;

    const trendDelta = completedTasks.length - prevCompletedCount;

    // Habit consistency across the 7-day window
    const totalPossibleHabits = habits.length * 7;
    const habitCheckIns = habits.reduce(
      (sum, h) =>
        sum + h.completedDates.filter((d) => d >= startISO && d <= endISO).length,
      0
    );
    const habitConsistency =
      totalPossibleHabits > 0
        ? Math.round((habitCheckIns / totalPossibleHabits) * 100)
        : 0;

    // Focus time
    const focusMinutes = focusSessions
      .filter(
        (s) => s.mode === 'focus' && s.date >= startISO && s.date <= endISO
      )
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    const journalsThisWeek = journalEntries.filter(
      (j) => j.date >= startISO && j.date <= endISO
    );

    return {
      startISO,
      endISO,
      completedTasks,
      missedTasks,
      trendDelta,
      habitCheckIns,
      habitConsistency,
      focusMinutes,
      journalsThisWeek,
    };
  }, [tasks, habits, focusSessions, journalEntries, weekOffset, todayISO]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Weekly Review
          </h1>
          <p className="text-sm text-[#9CA3AF] mt-0.5">
            Automatic report for {report.startISO} to {report.endISO}
          </p>
        </div>

        <div className="flex items-center bg-[#191B21] border border-[#292C34] rounded-xl p-1 self-start">
          <button
            type="button"
            onClick={() => setWeekOffset(0)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              weekOffset === 0
                ? 'bg-[var(--accent-soft)] text-white'
                : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            Last 7 Days
          </button>
          <button
            type="button"
            onClick={() => setWeekOffset(-1)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              weekOffset === -1
                ? 'bg-[var(--accent-soft)] text-white'
                : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            Previous Week
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Tasks Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {report.completedTasks.length}
          </p>
          <p className="text-[11px] text-[#9CA3AF] mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-[var(--accent)]" />
            {report.trendDelta >= 0
              ? `+${report.trendDelta} vs prior week`
              : `${report.trendDelta} vs prior week`}
          </p>
        </div>

        <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Missed Tasks</span>
            <AlertCircle className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {report.missedTasks.length}
          </p>
          <p className="text-[11px] text-[#9CA3AF] mt-1">Unfinished past due</p>
        </div>

        <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Habit Consistency</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {report.habitConsistency}%
          </p>
          <p className="text-[11px] text-[#9CA3AF] mt-1">
            {report.habitCheckIns} total check-ins
          </p>
        </div>

        <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Focus Time</span>
            <Timer className="w-4 h-4 text-[var(--accent)]" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {formatDurationMinutes(report.focusMinutes)}
          </p>
          <p className="text-[11px] text-[#9CA3AF] mt-1">
            {report.journalsThisWeek.length} journal entries
          </p>
        </div>
      </div>

      {/* Missed Tasks Recovery */}
      {report.missedTasks.length > 0 && (
        <div className="bg-[#191B21] border border-amber-500/30 rounded-2xl p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CalendarClock className="w-5 h-5 text-amber-400" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Unfinished Tasks from This Period
                </h2>
                <p className="text-xs text-[#9CA3AF]">
                  Reschedule them cleanly to today or tomorrow without losing original dates.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => bulkRescheduleTasks(report.missedTasks, todayISO)}
              className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-medium self-start sm:self-center"
            >
              Reschedule All to Today
            </button>
          </div>

          <div className="space-y-1.5">
            {report.missedTasks.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#101114] border border-[#292C34] text-xs"
              >
                <span className="text-white truncate">{t.title}</span>
                <span className="text-[#9CA3AF] shrink-0 ml-2">{t.dueDate}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Completed Highlights */}
      <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-white">
            Completed Highlights ({report.completedTasks.length})
          </h2>
        </div>

        {report.completedTasks.length === 0 ? (
          <p className="text-xs text-[#6B7280] py-2">
            No completed tasks recorded in this 7-day window.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {report.completedTasks.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="text-[#E5E7EB] truncate flex-1">{t.title}</span>
                <span className="text-[#6B7280] shrink-0">{t.dueDate}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
