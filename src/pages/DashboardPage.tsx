import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Settings as SettingsIcon,
  Plus,
  ArrowUpRight,
  Clock,
  CalendarClock,
  MoonStar,
  ListTodo,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Task } from '../types';
import {
  addDaysISO,
  formatTime12h,
  getDailyQuote,
  getGreeting,
  getTodayISO,
} from '../utils/dateUtils';
import {
  calculateAvailableFreeMinutes,
  formatDurationMinutes,
  PlannedSlot,
  planMyDaySlots,
} from '../utils/productivity';
import { TaskCard } from '../components/tasks/TaskCard';
import { QuickTodoBuilder } from '../components/tasks/QuickTodoBuilder';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Modal } from '../components/ui/Modal';

export function DashboardPage() {
  const {
    tasks,
    routines,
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

  const todayISO = getTodayISO();
  const tomorrowISO = addDaysISO(todayISO, 1);

  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [showReminders, setShowReminders] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [planPreview, setPlanPreview] = useState<PlannedSlot[] | null>(null);
  const [nowClock, setNowClock] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNowClock(new Date()), 60000);
    return () => window.clearInterval(id);
  }, []);

  const greeting = getGreeting();
  const dailyQuote = useMemo(() => getDailyQuote(), []);

  // 7-day strip centered around today (-2 to +4 days)
  const weekStrip = useMemo(() => {
    const days: { dateISO: string; dayNum: string; monthShort: string }[] = [];
    for (let i = -2; i <= 4; i++) {
      const iso = addDaysISO(todayISO, i);
      const [y, m, d] = iso.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      days.push({
        dateISO: iso,
        dayNum: String(d).padStart(2, '0'),
        monthShort: dt.toLocaleDateString('en-US', { month: 'short' }),
      });
    }
    return days;
  }, [todayISO]);

  const currentHHMM = `${String(nowClock.getHours()).padStart(2, '0')}:${String(
    nowClock.getMinutes()
  ).padStart(2, '0')}`;
  const hasReviewedToday = dailyReviews.some((r) => r.date === todayISO);
  const showReviewPrompt =
    !hasReviewedToday && currentHHMM >= (settings.dailyReviewTime || '20:00');

  const selectedTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.dueDate === selectedDate)
        .sort((a, b) => {
          if (a.completed !== b.completed) return a.completed ? 1 : -1;
          return (a.startTime ?? '99:99').localeCompare(b.startTime ?? '99:99');
        }),
    [tasks, selectedDate]
  );

  const overdueTasks = useMemo(
    () => tasks.filter((t) => !t.completed && t.dueDate < todayISO),
    [tasks, todayISO]
  );

  const totalCount = selectedTasks.length;
  const completedCount = selectedTasks.filter((t) => t.completed).length;
  const inProgressCount = selectedTasks.filter((t) => !t.completed).length;

  const freeMinutes = useMemo(
    () => calculateAvailableFreeMinutes(selectedDate, tasks, routines, settings),
    [selectedDate, tasks, routines, settings]
  );

  const reminderTasks = useMemo(
    () => tasks.filter((t) => t.dueDate === todayISO && t.reminder && !t.completed),
    [tasks, todayISO]
  );

  const handlePlanMyDay = () => {
    const slots = planMyDaySlots({
      dateISO: selectedDate,
      tasks,
      routines,
      settings,
    });
    if (slots.length === 0) {
      showToast('No unscheduled tasks or open slots found for this day.', 'info');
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
    showToast(`Scheduled ${planPreview.length} task(s)!`);
    setPlanPreview(null);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top Bar: Avatar + Hello + Pill Actions */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setActivePage('settings')}
            className="w-11 h-11 rounded-full bg-[#D6DEFF] text-[#111214] font-bold text-sm flex items-center justify-center shrink-0 shadow"
            aria-label="Profile"
          >
            {settings.userName.slice(0, 2).toUpperCase() || 'DF'}
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-white truncate">
              Hello, {settings.userName}
            </h1>
            <p className="text-xs text-[#9CA3AF] truncate">{greeting}!</p>
          </div>
        </div>

        <div className="relative flex items-center gap-1 bg-[#1D1F24] border border-[#2A2D35] rounded-full p-1 shrink-0">
          <button
            type="button"
            onClick={() => setDailyReviewOpen(true)}
            className="p-2 rounded-full text-[#D1D5DB] hover:text-white hover:bg-[#2A2D35]/60 transition-colors"
            title="Reflect on Your Day"
            aria-label="Reflect on your day"
          >
            <MoonStar className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowReminders((v) => !v)}
            className="relative p-2 rounded-full text-[#D1D5DB] hover:text-white hover:bg-[#2A2D35]/60 transition-colors"
            aria-label="Reminders"
          >
            <Bell className="w-4 h-4" />
            {reminderTasks.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D8FF62]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActivePage('settings')}
            className="p-2 rounded-full text-[#D1D5DB] hover:text-white hover:bg-[#2A2D35]/60 transition-colors"
            aria-label="Settings"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>

          {showReminders && (
            <div className="absolute right-0 top-12 z-30 w-72 bg-[#1D1F24] border border-[#2A2D35] rounded-3xl p-4 shadow-2xl animate-scale-in">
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
                      className="p-2.5 rounded-2xl bg-[#141519] border border-[#2A2D35] text-xs"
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

      {/* Primary Electric Lime Pill CTA */}
      <button
        type="button"
        onClick={() => openTaskModal({ dueDate: selectedDate })}
        className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#D8FF62] hover:bg-[#C8F24B] text-[#111214] font-semibold text-sm shadow-lg transition-all active:scale-[0.99]"
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
        <span>Create new task</span>
      </button>

      {/* Evening Daily Review Prompt */}
      {showReviewPrompt && (
        <div className="bg-[#1D1F24] border border-[#D8FF62]/40 rounded-3xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <MoonStar className="w-5 h-5 text-[#D8FF62] shrink-0" />
            <div>
              <p className="text-sm font-semibold text-white">Reflect on Your Day</p>
              <p className="text-xs text-[#9CA3AF]">Save today’s win & plan tomorrow</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDailyReviewOpen(true)}
            className="px-4 py-2 rounded-full bg-[#D8FF62] text-[#111214] text-xs font-semibold shrink-0"
          >
            Reflect
          </button>
        </div>
      )}

      {/* Smart Rescheduling Banner for Overdue Tasks */}
      {overdueTasks.length > 0 && (
        <div className="bg-[#1D1F24] border border-amber-500/30 rounded-3xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CalendarClock className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-white">
                {overdueTasks.length} unfinished task{overdueTasks.length > 1 ? 's' : ''}
              </p>
              <p className="text-xs text-[#9CA3AF]">
                Move overdue tasks forward cleanly
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => bulkRescheduleTasks(overdueTasks, todayISO)}
              className="px-3.5 py-1.5 rounded-full bg-[#D8FF62] text-[#111214] text-xs font-semibold"
            >
              Move to Today
            </button>
            <button
              type="button"
              onClick={() => bulkRescheduleTasks(overdueTasks, tomorrowISO)}
              className="px-3.5 py-1.5 rounded-full bg-[#141519] border border-[#2A2D35] text-[#D1D5DB] text-xs font-medium"
            >
              Tomorrow
            </button>
          </div>
        </div>
      )}

      {/* Task Overview + 7-Day Interactive Date Strip */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Task overview</h2>
          <button
            type="button"
            onClick={handlePlanMyDay}
            className="px-3.5 py-1 rounded-full bg-[#3B5BFF] hover:bg-[#2F4DF0] text-white text-xs font-medium transition-colors"
          >
            Auto-Plan
          </button>
        </div>

        {/* 7-Day Strip */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {weekStrip.map((day) => {
            const isSelected = day.dateISO === selectedDate;
            return (
              <button
                key={day.dateISO}
                type="button"
                onClick={() => setSelectedDate(day.dateISO)}
                className={`py-2.5 px-1 rounded-2xl border flex flex-col items-center justify-center transition-all ${
                  isSelected
                    ? 'bg-[#D8FF62] border-[#D8FF62] text-[#111214] font-bold shadow'
                    : 'bg-[#1D1F24] border-[#2A2D35] text-[#D1D5DB] hover:border-[#3A3F4B]'
                }`}
              >
                <span className="text-sm leading-none">{day.dayNum}</span>
                <span
                  className={`text-[10px] mt-1 ${
                    isSelected ? 'text-[#111214]/80 font-semibold' : 'text-[#9CA3AF]'
                  }`}
                >
                  {day.monthShort}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bento Stats Grid (Matches Reference Layout) */}
        <div className="space-y-3">
          {/* Top Full-Width Bento Card */}
          <div className="bg-[#1D1F24] border border-[#2A2D35] rounded-3xl p-5 flex items-center justify-between">
            <div>
              <span className="text-4xl font-bold text-white tabular-nums tracking-tight">
                {String(totalCount).padStart(2, '0')}
              </span>
              <p className="text-xs text-[#9CA3AF] mt-1">Current Tasks</p>
              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141519] border border-[#2A2D35] text-[11px] text-[#D1D5DB]">
                <Clock className="w-3 h-3 text-[#D6DEFF]" />
                <span>Free: {formatDurationMinutes(freeMinutes)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActivePage('tasks')}
              className="w-10 h-10 rounded-full bg-[#D8FF62] hover:bg-[#C8F24B] text-[#111214] flex items-center justify-center transition-transform active:scale-95 shrink-0"
              aria-label="Open all tasks"
            >
              <ArrowUpRight className="w-5 h-5" />
            </button>
          </div>

          {/* 2-Column Bento Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#1D1F24] border border-[#2A2D35] rounded-3xl p-4 sm:p-5 flex items-start justify-between">
              <div>
                <span className="text-3xl font-bold text-white tabular-nums">
                  {String(completedCount).padStart(2, '0')}
                </span>
                <p className="text-xs text-[#9CA3AF] mt-1">Completed</p>
              </div>
              <button
                type="button"
                onClick={() => setActivePage('stats')}
                className="w-9 h-9 rounded-full bg-[#D8FF62] hover:bg-[#C8F24B] text-[#111214] flex items-center justify-center transition-transform active:scale-95 shrink-0"
                aria-label="View statistics"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#1D1F24] border border-[#2A2D35] rounded-3xl p-4 sm:p-5 flex items-start justify-between">
              <div>
                <span className="text-3xl font-bold text-white tabular-nums">
                  {String(inProgressCount).padStart(2, '0')}
                </span>
                <p className="text-xs text-[#9CA3AF] mt-1">In progress</p>
              </div>
              <button
                type="button"
                onClick={() => setActivePage('habits')}
                className="w-9 h-9 rounded-full bg-[#D8FF62] hover:bg-[#C8F24B] text-[#111214] flex items-center justify-center transition-transform active:scale-95 shrink-0"
                aria-label="View habits"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick To-Do Builder (Everyday Tasks + Inline Input) */}
      <QuickTodoBuilder />

      {/* Daily Tasks List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">
            {selectedDate === todayISO ? 'Today’s Tasks' : `Tasks · ${selectedDate}`}
          </h2>
          <span className="text-xs text-[#9CA3AF] italic truncate max-w-[55%]">
            “{dailyQuote}”
          </span>
        </div>

        {selectedTasks.length === 0 ? (
          <EmptyState
            icon={ListTodo}
            title="No tasks for this day"
            description="Tap any preset above or click Create new task to plan your day."
            actionLabel="Create new task"
            onAction={() => openTaskModal({ dueDate: selectedDate })}
          />
        ) : (
          <div className="space-y-2.5">
            {selectedTasks.map((task) => (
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

        {selectedTasks.length > 0 && inProgressCount === 0 && (
          <div className="p-4 rounded-2xl bg-[#1D1F24] border border-emerald-500/30 flex items-center gap-3 text-xs text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>All tasks for this day are completed!</span>
          </div>
        )}
      </section>

      {/* Plan My Day Preview Modal */}
      <Modal
        open={Boolean(planPreview)}
        onClose={() => setPlanPreview(null)}
        title="Auto-Plan Schedule"
        subtitle="Proposed time slots for your unscheduled tasks"
      >
        <div className="space-y-3">
          {planPreview?.map((slot) => (
            <div
              key={slot.task.id}
              className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#141519] border border-[#2A2D35] text-xs"
            >
              <span className="font-medium text-white truncate">{slot.task.title}</span>
              <span className="text-[#D8FF62] font-semibold shrink-0">
                {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
              </span>
            </div>
          ))}
          <div className="flex justify-end gap-2 pt-3 border-t border-[#2A2D35]">
            <button
              type="button"
              onClick={() => setPlanPreview(null)}
              className="px-4 py-2 rounded-full text-xs font-medium border border-[#2A2D35] text-[#D1D5DB]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={applyPlannedSlots}
              className="px-5 py-2 rounded-full text-xs font-semibold bg-[#D8FF62] text-[#111214]"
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
