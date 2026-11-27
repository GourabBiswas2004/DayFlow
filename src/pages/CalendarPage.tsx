import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, CalendarDays, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Task } from '../types';
import {
  formatDisplayDate,
  formatTime12h,
  getTodayISO,
  toISODate,
} from '../utils/dateUtils';
import { TaskCard } from '../components/tasks/TaskCard';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarPage() {
  const {
    tasks,
    routines,
    openTaskModal,
    setTaskModalState,
    toggleTaskCompletion,
    toggleTaskImportant,
    deleteTask,
  } = useApp();

  const todayISO = getTodayISO();
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  const monthLabel = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { dateISO: string; day: number; inMonth: boolean }[] = [];

    // Leading padding from previous month
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      cells.push({
        dateISO: toISODate(new Date(year, month - 1, d)),
        day: d,
        inMonth: false,
      });
    }

    // Current month
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        dateISO: toISODate(new Date(year, month, d)),
        day: d,
        inMonth: true,
      });
    }

    // Trailing padding to complete 6 rows (42 cells) or 5 rows (35 cells)
    const totalCells = cells.length <= 35 ? 35 : 42;
    let nextDay = 1;
    while (cells.length < totalCells) {
      cells.push({
        dateISO: toISODate(new Date(year, month + 1, nextDay)),
        day: nextDay,
        inMonth: false,
      });
      nextDay++;
    }

    return cells;
  }, [currentMonth]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      const list = map.get(task.dueDate) ?? [];
      list.push(task);
      map.set(task.dueDate, list);
    }
    return map;
  }, [tasks]);

  const selectedTasks = useMemo(() => {
    return (tasksByDate.get(selectedDate) ?? []).sort((a, b) =>
      (a.startTime ?? '99:99').localeCompare(b.startTime ?? '99:99')
    );
  }, [tasksByDate, selectedDate]);

  const selectedWeekday = useMemo(() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    return new Date(y, m - 1, d).getDay();
  }, [selectedDate]);

  const selectedRoutines = useMemo(() => {
    return routines
      .filter((r) => r.repeatType === 'daily' || r.repeatDays.includes(selectedWeekday))
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [routines, selectedWeekday]);

  const navigateMonth = (delta: number) => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Calendar</h1>
          <p className="text-sm text-[#9CA3AF] mt-0.5">
            Plan ahead and inspect scheduled tasks for any date
          </p>
        </div>
        <button
          type="button"
          onClick={() => openTaskModal({ dueDate: selectedDate })}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Task on Date</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Calendar Grid */}
        <div className="lg:col-span-7 bg-[#191B21] border border-[#292C34] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-white">{monthLabel}</h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                  setSelectedDate(todayISO);
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#101114] border border-[#292C34] text-[#D1D5DB] hover:text-white"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => navigateMonth(-1)}
                className="p-1.5 rounded-lg bg-[#101114] border border-[#292C34] text-[#9CA3AF] hover:text-white"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateMonth(1)}
                className="p-1.5 rounded-lg bg-[#101114] border border-[#292C34] text-[#9CA3AF] hover:text-white"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2 text-center">
            {WEEKDAY_HEADERS.map((day) => (
              <div key={day} className="text-[11px] font-medium text-[#6B7280] py-1">
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((cell) => {
              const dayTasks = tasksByDate.get(cell.dateISO) ?? [];
              const pendingTasks = dayTasks.filter((t) => !t.completed).length;
              const isToday = cell.dateISO === todayISO;
              const isSelected = cell.dateISO === selectedDate;

              return (
                <button
                  key={cell.dateISO}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateISO)}
                  className={`h-14 sm:h-16 rounded-xl border p-1.5 flex flex-col items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-white'
                      : isToday
                        ? 'bg-[#101114] border-[var(--accent)]/50 text-white'
                        : cell.inMonth
                          ? 'bg-[#101114]/60 border-[#292C34]/70 text-[#D1D5DB] hover:border-[#3A3F4B]'
                          : 'bg-transparent border-transparent text-[#4B5563]'
                  }`}
                >
                  <span
                    className={`text-xs font-medium w-6 h-6 rounded-full flex items-center justify-center ${
                      isToday ? 'bg-[var(--accent)] text-white' : ''
                    }`}
                  >
                    {cell.day}
                  </span>

                  {/* Task Dots */}
                  <div className="flex items-center gap-1 h-2">
                    {dayTasks.length > 0 && (
                      <>
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            pendingTasks > 0 ? 'bg-[var(--accent)]' : 'bg-emerald-400'
                          }`}
                        />
                        {dayTasks.length > 1 && (
                          <span className="text-[9px] text-[#9CA3AF] leading-none">
                            {dayTasks.length}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Details */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[var(--accent)] font-medium uppercase tracking-wider">
                  Selected Date
                </p>
                <h3 className="text-base font-semibold text-white mt-0.5">
                  {formatDisplayDate(selectedDate)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => openTaskModal({ dueDate: selectedDate })}
                className="p-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors"
                aria-label="Add task for selected date"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {selectedTasks.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No tasks on this day"
                description="Add a task for this date to plan ahead."
                actionLabel="Schedule Task"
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
          </div>

          {/* Routine Preview for Selected Weekday */}
          {selectedRoutines.length > 0 && (
            <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">
                <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Routine Schedule ({selectedRoutines.length})</span>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {selectedRoutines.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-xs"
                  >
                    <span className="font-medium text-white truncate">{r.title}</span>
                    <span className="text-[#9CA3AF] shrink-0">
                      {formatTime12h(r.startTime)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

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
