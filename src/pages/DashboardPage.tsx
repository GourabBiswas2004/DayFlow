import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Search,
  CalendarClock,
  MoonStar,
  ListTodo,
  X,
  Sparkles,
  Check,
  Clock,
  Repeat,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RoutineItem, Task } from '../types';
import {
  addDaysISO,
  formatDisplayDate,
  formatTime12h,
  getDailyQuote,
  getGreeting,
  getMotivationalThought,
  getTodayISO,
} from '../utils/dateUtils';
import { TaskCard } from '../components/tasks/TaskCard';
import { QuickTodoBuilder } from '../components/tasks/QuickTodoBuilder';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

type HomeFilter = 'all' | 'tasks' | 'routine' | 'completed';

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
    toggleRoutineForDate,
    bulkRescheduleTasks,
    deleteTask,
    setDailyReviewOpen,
  } = useApp();

  const todayISO = getTodayISO();
  const tomorrowISO = addDaysISO(todayISO, 1);

  const [filter, setFilter] = useState<HomeFilter>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showReminders, setShowReminders] = useState(false);
  const [hideProgressCard, setHideProgressCard] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [nowClock, setNowClock] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNowClock(new Date()), 60000);
    return () => window.clearInterval(id);
  }, []);

  const greeting = getGreeting();
  const dailyQuote = useMemo(() => getDailyQuote(), []);
  const todayWeekday = nowClock.getDay();

  const currentHHMM = `${String(nowClock.getHours()).padStart(2, '0')}:${String(
    nowClock.getMinutes()
  ).padStart(2, '0')}`;
  const hasReviewedToday = dailyReviews.some((r) => r.date === todayISO);
  const showReviewPrompt =
    !hasReviewedToday && currentHHMM >= (settings.dailyReviewTime || '20:00');

  // Strictly today's tasks only (never future/next-day tasks)
  const todayTasks = useMemo(
    () => tasks.filter((t) => t.dueDate === todayISO),
    [tasks, todayISO]
  );

  // Today's connected Daily Routine items
  const todayRoutines = useMemo(
    () =>
      routines
        .filter((r) => r.repeatType === 'daily' || r.repeatDays.includes(todayWeekday))
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [routines, todayWeekday]
  );

  const totalTasksCount = todayTasks.length;
  const completedTasksCount = todayTasks.filter((t) => t.completed).length;
  const totalRoutinesCount = todayRoutines.length;
  const completedRoutinesCount = todayRoutines.filter((r) =>
    r.completedDates.includes(todayISO)
  ).length;

  const totalCombined = totalTasksCount + totalRoutinesCount;
  const completedCombined = completedTasksCount + completedRoutinesCount;
  const progressPct =
    totalCombined === 0 ? 0 : Math.round((completedCombined / totalCombined) * 100);

  const overdueTasks = useMemo(
    () => tasks.filter((t) => !t.completed && t.dueDate < todayISO),
    [tasks, todayISO]
  );

  const reminderTasks = useMemo(
    () => todayTasks.filter((t) => t.reminder && !t.completed),
    [todayTasks]
  );

  type CombinedItem =
    | { kind: 'task'; sortTime: string; completed: boolean; data: Task }
    | { kind: 'routine'; sortTime: string; completed: boolean; data: RoutineItem };

  const displayedItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const items: CombinedItem[] = [];

    if (filter === 'all' || filter === 'tasks' || filter === 'completed') {
      for (const t of todayTasks) {
        if (filter === 'completed' && !t.completed) continue;
        if (q && !t.title.toLowerCase().includes(q)) continue;
        items.push({
          kind: 'task',
          sortTime: t.startTime ?? '99:99',
          completed: t.completed,
          data: t,
        });
      }
    }

    if (filter === 'all' || filter === 'routine' || filter === 'completed') {
      for (const r of todayRoutines) {
        const isDone = r.completedDates.includes(todayISO);
        if (filter === 'completed' && !isDone) continue;
        if (q && !r.title.toLowerCase().includes(q)) continue;
        items.push({
          kind: 'routine',
          sortTime: r.startTime,
          completed: isDone,
          data: r,
        });
      }
    }

    return items.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return a.sortTime.localeCompare(b.sortTime);
    });
  }, [todayTasks, todayRoutines, filter, searchQuery, todayISO]);

  const filterTabs: { id: HomeFilter; label: string }[] = [
    { id: 'all', label: 'All Today' },
    { id: 'tasks', label: 'Tasks' },
    { id: 'routine', label: 'Daily Routine' },
    { id: 'completed', label: 'Completed' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Bar: Avatar + Name/Greeting + Circular Search, Reflect & Bell */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setActivePage('settings')}
            className="w-11 h-11 rounded-full bg-[#BDD6FF] text-[#0B0D12] font-bold text-sm flex items-center justify-center shrink-0 shadow overflow-hidden"
            aria-label="Open profile settings"
          >
            {settings.avatarDataUrl ? (
              <img
                src={settings.avatarDataUrl}
                alt={settings.userName}
                className="w-full h-full object-cover"
              />
            ) : (
              settings.userName.slice(0, 2).toUpperCase() || 'DF'
            )}
          </button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-semibold text-white truncate">
              {settings.userName}
            </h1>
            <p className="text-xs text-[#9CA3AF] truncate">{greeting}</p>
          </div>
        </div>

        <div className="relative flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="w-10 h-10 rounded-full bg-[#161920]/90 border border-white/10 text-[#D1D5DB] hover:text-white flex items-center justify-center transition-colors"
            aria-label="Search today"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setDailyReviewOpen(true)}
            className="w-10 h-10 rounded-full bg-[#161920]/90 border border-white/10 text-[#D1D5DB] hover:text-white flex items-center justify-center transition-colors"
            title="Reflect on Your Day"
            aria-label="Reflect on your day"
          >
            <MoonStar className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowReminders((v) => !v)}
            className="relative w-10 h-10 rounded-full bg-[#161920]/90 border border-white/10 text-[#D1D5DB] hover:text-white flex items-center justify-center transition-colors"
            aria-label="Reminders"
          >
            <Bell className="w-4 h-4" />
            {reminderTasks.length > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#BDD6FF]" />
            )}
          </button>

          {showReminders && (
            <div className="absolute right-0 top-12 z-30 w-80 bg-[#161920] border border-white/10 rounded-3xl p-4 shadow-2xl animate-scale-in space-y-3">
              {/* Motivational Thought Banner inside Reminders */}
              <div className="p-3 rounded-2xl bg-[#BDD6FF]/12 border border-[#BDD6FF]/25">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#BDD6FF] flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3" />
                  Daily Thought
                </p>
                <p className="text-xs text-white mt-1 leading-relaxed">
                  “{getMotivationalThought()}”
                </p>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Today’s Reminders</span>
                <span className="text-[11px] text-[#9CA3AF]">
                  {reminderTasks.length} active
                </span>
              </div>
              {reminderTasks.length === 0 ? (
                <p className="text-xs text-[#6B7280] py-1">
                  No pending reminders right now. Stay consistent!
                </p>
              ) : (
                <ul className="space-y-2 max-h-52 overflow-y-auto">
                  {reminderTasks.map((t) => (
                    <li
                      key={t.id}
                      className="p-2.5 rounded-2xl bg-[#0B0D12]/80 border border-white/10 text-xs"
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

      {/* Expandable Search Input */}
      {searchOpen && (
        <div className="flex items-center gap-2 bg-[#161920]/90 border border-white/10 rounded-2xl px-4 py-2.5 animate-fade-in">
          <Search className="w-4 h-4 text-[#9CA3AF] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search today's tasks & routine..."
            autoFocus
            className="flex-1 bg-transparent text-sm text-white placeholder-[#6B7280] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSearchOpen(false);
            }}
            className="text-[#9CA3AF] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Daily Productivity Heading + Quote + Ice-Blue Hero Card */}
      <section className="space-y-3.5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Daily Productivity
          </h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            {formatDisplayDate(todayISO)}
          </p>
          <p className="text-xs sm:text-sm text-[#BDD6FF]/90 mt-2 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#BDD6FF] shrink-0" />
            <span className="italic">“{dailyQuote}”</span>
          </p>
        </div>

        {!hideProgressCard && (
          <div className="relative overflow-hidden bg-gradient-to-br from-[#DCEAFF] via-[#BDD6FF] to-[#98BDFC] text-[#0B0D12] rounded-3xl p-5 sm:p-6 shadow-2xl">
            <svg
              className="absolute -right-8 -bottom-10 w-44 h-44 opacity-20 pointer-events-none"
              viewBox="0 0 160 160"
              fill="none"
            >
              <circle cx="80" cy="80" r="64" stroke="#0B0D12" strokeWidth="10" />
              <circle cx="80" cy="80" r="42" stroke="#0B0D12" strokeWidth="6" />
            </svg>

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#0B0D12]/10 text-[#0B0D12]/80 mb-1.5">
                  Daily Overview
                </span>
                <h3 className="text-lg sm:text-xl font-bold tracking-tight">
                  Today’s Routine & Tasks
                </h3>
                <p className="text-xs text-[#0B0D12]/75 font-medium mt-0.5">
                  {completedCombined}/{totalCombined} Completed ({completedTasksCount}/{totalTasksCount} tasks · {completedRoutinesCount}/{totalRoutinesCount} routine)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHideProgressCard(true)}
                className="w-7 h-7 rounded-full bg-white/80 text-[#0B0D12] flex items-center justify-center hover:bg-white transition-colors shrink-0"
                aria-label="Dismiss progress card"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="relative z-10 mt-5 flex items-center justify-between gap-3">
              <div className="flex-1 h-2.5 rounded-full bg-white/55 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0B0D12] transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-sm font-extrabold tabular-nums shrink-0">
                {progressPct}%
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Evening Reflection Prompt */}
      {showReviewPrompt && (
        <div className="bg-[#161920]/90 border border-[#BDD6FF]/30 rounded-3xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <MoonStar className="w-5 h-5 text-[#BDD6FF] shrink-0" />
            <div>
              <p className="text-sm font-semibold text-white">Reflect on Your Day</p>
              <p className="text-xs text-[#9CA3AF]">Save today’s win & plan tomorrow</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDailyReviewOpen(true)}
            className="px-4 py-2 rounded-full bg-[#BDD6FF] text-[#0B0D12] text-xs font-semibold shrink-0"
          >
            Reflect
          </button>
        </div>
      )}

      {/* Overdue Smart Reschedule */}
      {overdueTasks.length > 0 && (
        <div className="bg-[#161920]/90 border border-amber-400/30 rounded-3xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CalendarClock className="w-5 h-5 text-amber-300 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-white">
                {overdueTasks.length} unfinished task{overdueTasks.length > 1 ? 's' : ''}
              </p>
              <p className="text-xs text-[#9CA3AF]">Move overdue tasks to today</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => bulkRescheduleTasks(overdueTasks, todayISO)}
              className="px-3.5 py-1.5 rounded-full bg-[#BDD6FF] text-[#0B0D12] text-xs font-semibold"
            >
              Move to Today
            </button>
            <button
              type="button"
              onClick={() => bulkRescheduleTasks(overdueTasks, tomorrowISO)}
              className="px-3.5 py-1.5 rounded-full bg-[#0B0D12]/80 border border-white/10 text-[#D1D5DB] text-xs font-medium"
            >
              Tomorrow
            </button>
          </div>
        </div>
      )}

      {/* Quick To-Do Builder */}
      <QuickTodoBuilder />

      {/* Connected Today's Routine & Tasks Section */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            Today’s Schedule & Tasks
          </h2>
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => setActivePage('routine')}
              className="font-medium text-[#BDD6FF] hover:underline"
            >
              Edit Routine
            </button>
            <button
              type="button"
              onClick={() => setActivePage('tasks')}
              className="font-medium text-[#9CA3AF] hover:text-white transition-colors"
            >
              All Tasks
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                  active
                    ? 'bg-[#BDD6FF] border-[#BDD6FF] text-[#0B0D12]'
                    : 'bg-[#161920]/85 border-white/10 text-[#D1D5DB] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {displayedItems.length === 0 ? (
          <EmptyState
            icon={ListTodo}
            title="Nothing scheduled here yet"
            description="Tap any everyday preset above or tap + to add a task for today."
            actionLabel="Create Task"
            onAction={() => openTaskModal({ dueDate: todayISO })}
          />
        ) : (
          <div className="space-y-3">
            {displayedItems.map((item) => {
              if (item.kind === 'task') {
                return (
                  <TaskCard
                    key={`task-${item.data.id}`}
                    task={item.data}
                    onToggle={toggleTaskCompletion}
                    onToggleImportant={toggleTaskImportant}
                    onEdit={(t) => setTaskModalState({ open: true, editingTask: t })}
                    onDelete={(t) => setTaskToDelete(t)}
                  />
                );
              }

              // Connected Daily Routine Item Card
              const routine = item.data;
              const isDone = item.completed;
              return (
                <div
                  key={`routine-${routine.id}`}
                  className={`rounded-3xl p-4 sm:p-5 border transition-all duration-200 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] ${
                    isDone
                      ? 'bg-[#161920]/45 border-white/5 opacity-70'
                      : 'bg-[#161920]/90 backdrop-blur-md border-white/10 hover:border-[#BDD6FF]/35'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleRoutineForDate(routine, todayISO)}
                      className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                        isDone
                          ? 'bg-[#BDD6FF] border-[#BDD6FF] text-[#0B0D12]'
                          : 'border-[#4B5563] hover:border-[#BDD6FF]'
                      }`}
                      aria-label={isDone ? 'Mark routine incomplete' : 'Mark routine complete'}
                    >
                      {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#9CA3AF] mb-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#BDD6FF]/15 text-[#BDD6FF] font-semibold">
                          <Repeat className="w-3 h-3" />
                          Daily Routine
                        </span>
                        <span>{routine.category}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatTime12h(routine.startTime)} – {formatTime12h(routine.endTime)}
                        </span>
                      </div>

                      <p
                        className={`text-base font-semibold leading-snug break-words ${
                          isDone ? 'line-through text-[#6B7280]' : 'text-white'
                        }`}
                      >
                        {routine.title}
                      </p>

                      {routine.description && (
                        <p className="text-xs text-[#9CA3AF] mt-1">{routine.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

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
