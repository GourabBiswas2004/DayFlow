import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Settings as SettingsIcon,
  Plus,
  ArrowUpDown,
  CheckCircle2,
  Sparkles,
  ListTodo,
  CalendarClock,
  Clock,
  Flame,
  Wand2,
  MoonStar,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { addDailyEssentialTasks } from '../db/database';
import { Priority, Task } from '../types';
import {
  addDaysISO,
  formatDisplayDate,
  formatTime12h,
  getDailyQuote,
  getGreeting,
  getTodayISO,
} from '../utils/dateUtils';
import {
  calculateAvailableFreeMinutes,
  computeDailyProductivityScore,
  formatDurationMinutes,
  PlannedSlot,
  planMyDaySlots,
} from '../utils/productivity';
import { CircularProgress } from '../components/ui/CircularProgress';
import { TaskCard } from '../components/tasks/TaskCard';
import { QuickTodoBuilder } from '../components/tasks/QuickTodoBuilder';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Modal } from '../components/ui/Modal';

export function DashboardPage() {
  const {
    tasks,
    routines,
    habits,
    focusSessions,
    dailyReviews,
    settings,
    setActivePage,
    openTaskModal,
    setTaskModalState,
    toggleTaskCompletion,
    toggleTaskImportant,
    updateTask,
    bulkRescheduleTasks,
    deleteTask,
    setDailyReviewOpen,
    showToast,
  } = useApp();

  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [sortByTime, setSortByTime] = useState(true);
  const [showReminders, setShowReminders] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [planPreview, setPlanPreview] = useState<PlannedSlot[] | null>(null);
  const [nowClock, setNowClock] = useState(() => new Date());

  // Live Clock
  useEffect(() => {
    const id = window.setInterval(() => setNowClock(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const todayISO = getTodayISO();
  const tomorrowISO = addDaysISO(todayISO, 1);
  const dailyQuote = useMemo(() => getDailyQuote(), []);
  const greeting = getGreeting();

  const liveTimeStr = nowClock.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const currentHHMM = `${String(nowClock.getHours()).padStart(2, '0')}:${String(
    nowClock.getMinutes()
  ).padStart(2, '0')}`;
  const hasReviewedToday = dailyReviews.some((r) => r.date === todayISO);
  const showReviewPrompt =
    !hasReviewedToday && currentHHMM >= (settings.dailyReviewTime || '20:00');

  const todayTasks = useMemo(
    () => tasks.filter((t) => t.dueDate === todayISO),
    [tasks, todayISO]
  );

  const upcomingTasks = useMemo(
    () =>
      tasks
        .filter((t) => !t.completed && t.dueDate > todayISO)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 3),
    [tasks, todayISO]
  );

  const overdueTasks = useMemo(
    () => tasks.filter((t) => !t.completed && t.dueDate < todayISO),
    [tasks, todayISO]
  );

  const totalCount = todayTasks.length;
  const completedCount = todayTasks.filter((t) => t.completed).length;
  const remainingCount = totalCount - completedCount;
  const percentage =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const productivityScore = useMemo(
    () =>
      computeDailyProductivityScore({
        dateISO: todayISO,
        tasks,
        habits,
        routines,
        focusSessions,
      }),
    [todayISO, tasks, habits, routines, focusSessions]
  );

  const freeMinutes = useMemo(
    () => calculateAvailableFreeMinutes(todayISO, tasks, routines, settings),
    [todayISO, tasks, routines, settings]
  );

  const todayRoutines = useMemo(() => {
    const weekday = nowClock.getDay();
    return routines
      .filter((r) => r.repeatType === 'daily' || r.repeatDays.includes(weekday))
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [routines, nowClock]);

  const habitsCompletedToday = habits.filter((h) =>
    h.completedDates.includes(todayISO)
  ).length;

  const reminderTasks = useMemo(
    () => todayTasks.filter((t) => t.reminder && !t.completed),
    [todayTasks]
  );

  const filteredTasks = useMemo(() => {
    const list =
      priorityFilter === 'all'
        ? todayTasks
        : todayTasks.filter((t) => t.priority === priorityFilter);

    return [...list].sort((a, b) => {
      if (sortByTime) {
        const ta = a.startTime ?? '99:99';
        const tb = b.startTime ?? '99:99';
        if (ta !== tb) return ta.localeCompare(tb);
      }
      const pWeight = { high: 0, medium: 1, low: 2 };
      return pWeight[a.priority] - pWeight[b.priority];
    });
  }, [todayTasks, priorityFilter, sortByTime]);

  const pendingTasks = filteredTasks.filter((t) => !t.completed);
  const completedTasks = filteredTasks.filter((t) => t.completed);

  const handlePlanMyDay = () => {
    const slots = planMyDaySlots({
      dateISO: todayISO,
      tasks,
      routines,
      settings,
    });
    if (slots.length === 0) {
      showToast(
        'No unscheduled tasks or open working-hour slots found for today.',
        'info'
      );
      return;
    }
    setPlanPreview(slots);
  };

  const applyPlannedSlots = async () => {
    if (!planPreview) return;
    for (const slot of planPreview) {
      await updateTask(slot.task.id, {
        startTime: slot.startTime,
        endTime: slot.endTime,
      });
    }
    showToast(`Scheduled ${planPreview.length} task(s) into your day!`);
    setPlanPreview(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header with Live Clock */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium">
            <span className="text-[var(--accent)] uppercase tracking-wider">
              {formatDisplayDate(todayISO)}
            </span>
            <span className="text-[#4B5563]">•</span>
            <span className="text-[#D1D5DB] tabular-nums">{liveTimeStr}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
            {greeting}, {settings.userName}
          </h1>
          <p className="text-sm text-[#9CA3AF] mt-1.5 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            <span>“{dailyQuote}”</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center relative">
          <button
            type="button"
            onClick={handlePlanMyDay}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/40 text-xs font-medium text-white hover:bg-[var(--accent)] transition-colors"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Plan My Day</span>
          </button>

          <button
            type="button"
            onClick={() => setDailyReviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#191B21] border border-[#292C34] text-xs font-medium text-[#D1D5DB] hover:text-white hover:border-[#3B3F4B] transition-colors"
          >
            <MoonStar className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Reflect</span>
          </button>

          <button
            type="button"
            onClick={() => setShowReminders((v) => !v)}
            className="relative p-2.5 rounded-xl bg-[#191B21] border border-[#292C34] text-[#D1D5DB] hover:text-white hover:border-[#3B3F4B] transition-colors"
            aria-label="Toggle reminders"
          >
            <Bell className="w-4 h-4" />
            {reminderTasks.length > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[var(--accent)]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActivePage('settings')}
            className="p-2.5 rounded-xl bg-[#191B21] border border-[#292C34] text-[#D1D5DB] hover:text-white hover:border-[#3B3F4B] transition-colors"
            aria-label="Open settings"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>

          {showReminders && (
            <div className="absolute right-0 top-12 z-30 w-72 bg-[#191B21] border border-[#292C34] rounded-2xl p-4 shadow-2xl animate-scale-in">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-white">Today’s Reminders</span>
                <span className="text-[11px] text-[#9CA3AF]">
                  {reminderTasks.length} active
                </span>
              </div>
              {reminderTasks.length === 0 ? (
                <p className="text-xs text-[#6B7280] py-2">
                  No pending reminders for today.
                </p>
              ) : (
                <ul className="space-y-2 max-h-56 overflow-y-auto">
                  {reminderTasks.map((t) => (
                    <li
                      key={t.id}
                      className="p-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-xs"
                    >
                      <p className="font-medium text-white truncate">{t.title}</p>
                      <p className="text-[#9CA3AF] mt-0.5">
                        {t.startTime ? formatTime12h(t.startTime) : 'Anytime today'}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Evening Daily Review Prompt */}
      {showReviewPrompt && (
        <div className="bg-[var(--accent-soft)] border border-[var(--accent)]/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <MoonStar className="w-5 h-5 text-[var(--accent)] shrink-0" />
            <div>
              <p className="text-sm font-semibold text-white">
                Time to Reflect on Your Day
              </p>
              <p className="text-xs text-[#D1D5DB]">
                Capture today’s biggest win and prepare tomorrow’s plan.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDailyReviewOpen(true)}
            className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold self-start sm:self-center"
          >
            Reflect on Your Day
          </button>
        </div>
      )}

      {/* Smart Rescheduling Banner for Overdue Tasks */}
      {overdueTasks.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CalendarClock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-white">
                {overdueTasks.length} unfinished task{overdueTasks.length > 1 ? 's' : ''}{' '}
                from earlier days
              </p>
              <p className="text-xs text-amber-200/80 mt-0.5">
                Move them forward without losing their original due date.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => bulkRescheduleTasks(overdueTasks, todayISO)}
              className="px-3 py-1.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-medium"
            >
              Move to Today
            </button>
            <button
              type="button"
              onClick={() => bulkRescheduleTasks(overdueTasks, tomorrowISO)}
              className="px-3 py-1.5 rounded-xl bg-[#191B21] border border-[#292C34] text-[#D1D5DB] hover:text-white text-xs font-medium"
            >
              Tomorrow
            </button>
          </div>
        </div>
      )}

      {/* Your Day at a Glance */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#9CA3AF]">
            Your Day at a Glance
          </h2>
          <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
            Free Time: {formatDurationMinutes(freeMinutes)}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Circular Progress & Productivity Score */}
          <div className="lg:col-span-7 bg-[#191B21] border border-[#292C34] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <CircularProgress percentage={percentage} size={118} strokeWidth={10}>
                <span className="text-2xl font-bold text-white">{percentage}%</span>
                <span className="text-[11px] text-[#9CA3AF]">Tasks</span>
              </CircularProgress>

              <div className="flex-1 w-full text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-between gap-2">
                  <h3 className="text-lg font-semibold text-white">
                    Productivity Score: {productivityScore}
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                    {productivityScore >= 80
                      ? 'Peak Flow'
                      : productivityScore >= 50
                        ? 'Steady'
                        : 'Building'}
                  </span>
                </div>
                <p className="text-sm text-[#9CA3AF] mt-0.5">
                  {totalCount === 0
                    ? 'Add tasks to start tracking your day.'
                    : percentage === 100
                      ? 'All tasks completed! Amazing work today.'
                      : `Your day is ${percentage}% complete. Keep going!`}
                </p>

                <div className="w-full h-2 bg-[#101114] rounded-full overflow-hidden mt-3.5 border border-[#292C34]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: percentage === 100 ? '#22C55E' : 'var(--accent)',
                    }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2.5 mt-4">
                  <div className="p-2.5 rounded-xl bg-[#101114] border border-[#292C34]">
                    <p className="text-[11px] text-[#9CA3AF]">Completed</p>
                    <p className="text-base font-bold text-emerald-400">
                      {completedCount}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#101114] border border-[#292C34]">
                    <p className="text-[11px] text-[#9CA3AF]">Pending</p>
                    <p className="text-base font-bold text-[var(--accent)]">
                      {remainingCount}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#101114] border border-[#292C34]">
                    <p className="text-[11px] text-[#9CA3AF]">Habits</p>
                    <p className="text-base font-bold text-amber-400">
                      {habitsCompletedToday}/{habits.length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Today's Routine & Upcoming Preview */}
          <div className="lg:col-span-5 bg-[#191B21] border border-[#292C34] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-[var(--accent)]" />
                Today’s Routine Timeline
              </h3>
              <button
                type="button"
                onClick={() => setActivePage('routine')}
                className="text-xs text-[var(--accent)] hover:underline"
              >
                View all
              </button>
            </div>

            {todayRoutines.length === 0 ? (
              <p className="text-xs text-[#6B7280] py-2">
                No routine blocks scheduled for today.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {todayRoutines.slice(0, 5).map((r) => {
                  const done = r.completedDates.includes(todayISO);
                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#101114] border border-[#292C34] text-xs"
                    >
                      <span
                        className={`truncate flex items-center gap-2 ${
                          done ? 'line-through text-[#6B7280]' : 'text-white'
                        }`}
                      >
                        <Check
                          className={`w-3 h-3 shrink-0 ${
                            done ? 'text-emerald-400' : 'text-[#4B5563]'
                          }`}
                        />
                        {r.title}
                      </span>
                      <span className="text-[#9CA3AF] shrink-0">
                        {formatTime12h(r.startTime)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-2 border-t border-[#292C34] flex items-center justify-between text-xs">
              <span className="text-[#9CA3AF] flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                Upcoming: {upcomingTasks.length} scheduled
              </span>
              <button
                type="button"
                onClick={() => openTaskModal({ dueDate: todayISO })}
                className="text-[var(--accent)] font-medium hover:underline"
              >
                + Quick Add Task
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick To-Do List Builder */}
      <QuickTodoBuilder />

      {/* Today's Tasks Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-semibold text-white">Today’s Tasks</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#191B21] border border-[#292C34] text-[#9CA3AF]">
              {pendingTasks.length} pending
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-[#191B21] border border-[#292C34] rounded-xl p-1">
              {(['all', 'high', 'medium', 'low'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriorityFilter(p)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                    priorityFilter === p
                      ? 'bg-[var(--accent-soft)] text-white'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSortByTime((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                sortByTime
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)]/40 text-white'
                  : 'bg-[#191B21] border-[#292C34] text-[#9CA3AF] hover:text-white'
              }`}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Time</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                const added = await addDailyEssentialTasks();
                showToast(
                  added > 0
                    ? `Added ${added} daily essential task(s)!`
                    : 'Daily essential tasks are already on your list.',
                  added > 0 ? 'success' : 'info'
                );
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#191B21] border border-[#292C34] text-[#D1D5DB] hover:text-white hover:border-[#3A3F4B] transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Daily Essentials</span>
            </button>

            <button
              type="button"
              onClick={() => openTaskModal({ dueDate: todayISO })}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          </div>
        </div>

        {todayTasks.length === 0 ? (
          <EmptyState
            icon={ListTodo}
            title="No tasks scheduled for today"
            description="Your slate is clean. Add a task to structure your day and build momentum."
            actionLabel="Add Today's First Task"
            onAction={() => openTaskModal({ dueDate: todayISO })}
          />
        ) : (
          <div className="space-y-6">
            <div className="space-y-2.5">
              {pendingTasks.length === 0 ? (
                <div className="p-6 rounded-2xl bg-[#191B21]/60 border border-[#292C34] text-center">
                  <CheckCircle2 className="w-7 h-7 text-emerald-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-white">
                    {priorityFilter === 'all'
                      ? 'All pending tasks for today are done!'
                      : `No pending ${priorityFilter} priority tasks.`}
                  </p>
                </div>
              ) : (
                pendingTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggle={toggleTaskCompletion}
                    onToggleImportant={toggleTaskImportant}
                    onEdit={(t) => setTaskModalState({ open: true, editingTask: t })}
                    onDelete={(t) => setTaskToDelete(t)}
                  />
                ))
              )}
            </div>

            {completedTasks.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  Completed ({completedTasks.length})
                </h3>
                {completedTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggle={toggleTaskCompletion}
                    onToggleImportant={toggleTaskImportant}
                    onEdit={(t) => setTaskModalState({ open: true, editingTask: t })}
                    onDelete={(t) => setTaskToDelete(t)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Plan My Day Preview Modal */}
      <Modal
        open={Boolean(planPreview)}
        onClose={() => setPlanPreview(null)}
        title="Plan My Day – Proposed Schedule"
        subtitle="Unscheduled tasks fitted into your open working hours without overwriting existing blocks"
      >
        <div className="space-y-3">
          {planPreview?.map((slot) => (
            <div
              key={slot.task.id}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#101114] border border-[#292C34] text-xs"
            >
              <span className="font-medium text-white truncate">{slot.task.title}</span>
              <span className="text-[var(--accent)] font-semibold shrink-0">
                {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
              </span>
            </div>
          ))}
          <div className="flex justify-end gap-2 pt-3 border-t border-[#292C34]">
            <button
              type="button"
              onClick={() => setPlanPreview(null)}
              className="px-4 py-2 rounded-xl text-xs font-medium border border-[#292C34] text-[#D1D5DB]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={applyPlannedSlots}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white"
            >
              Apply Schedule
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
        onConfirm={() => {
          if (taskToDelete) deleteTask(taskToDelete.id);
        }}
        title="Delete Task"
        description={`Are you sure you want to delete "${taskToDelete?.title}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
