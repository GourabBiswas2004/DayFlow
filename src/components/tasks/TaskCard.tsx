import React, { useState } from 'react';
import {
  Check,
  Clock,
  Star,
  Pencil,
  Trash2,
  Repeat,
  Bell,
  Calendar,
  CalendarClock,
  AlertTriangle,
  GripVertical,
} from 'lucide-react';
import { Task } from '../../types';
import {
  addDaysISO,
  formatShortDate,
  formatTime12h,
  getTodayISO,
} from '../../utils/dateUtils';
import { useApp } from '../../context/AppContext';
import { detectTimeConflicts } from '../../utils/productivity';

interface TaskCardProps {
  task: Task;
  onToggle: (task: Task) => void;
  onToggleImportant: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  showDate?: boolean;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
}

const PRIORITY_STYLES = {
  high: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  low: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
};

export function TaskCard({
  task,
  onToggle,
  onToggleImportant,
  onEdit,
  onDelete,
  showDate = false,
  draggable = false,
  onDragStart,
  onDragOver,
  onDrop,
}: TaskCardProps) {
  const { tasks, routines, rescheduleTask, updateTask } = useApp();
  const [rescheduleOpen, setRescheduleOpen] = useState(false);

  const todayISO = getTodayISO();
  const tomorrowISO = addDaysISO(todayISO, 1);

  const hasConflict =
    !task.completed &&
    Boolean(task.startTime) &&
    detectTimeConflicts(task, tasks, routines).length > 0;

  const isOverdue = !task.completed && task.dueDate < todayISO;
  const visualStatus = task.completed
    ? 'completed'
    : isOverdue
      ? 'overdue'
      : task.status === 'in_progress'
        ? 'in_progress'
        : 'pending';

  const statusBadge = {
    completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    overdue: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    in_progress: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/40',
    pending: 'bg-[#101114] text-[#9CA3AF] border-[#292C34]',
  }[visualStatus];

  const statusLabel = {
    completed: 'Completed',
    overdue: 'Overdue',
    in_progress: 'In Progress',
    pending: 'Pending',
  }[visualStatus];

  const cycleInProgress = () => {
    if (task.completed) return;
    const next = task.status === 'in_progress' ? 'pending' : 'in_progress';
    updateTask(task.id, { status: next });
  };

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`group relative flex items-start gap-3 p-4 rounded-2xl border transition-all duration-200 ${
        task.completed
          ? 'bg-[#191B21]/50 border-[#292C34]/60 opacity-75 scale-[0.995]'
          : 'bg-[#191B21] border-[#292C34] hover:border-[#3A3F4B]'
      }`}
    >
      {draggable && (
        <span
          className="mt-1 text-[#4B5563] hover:text-[#9CA3AF] cursor-grab active:cursor-grabbing shrink-0"
          title="Drag to reorder"
        >
          <GripVertical className="w-4 h-4" />
        </span>
      )}

      {/* Checkbox */}
      <button
        type="button"
        onClick={() => onToggle(task)}
        className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
          task.completed
            ? 'bg-emerald-500 border-emerald-500 text-white scale-105'
            : 'border-[#4B5563] hover:border-[var(--accent)]'
        }`}
        aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
      >
        {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p
            className={`text-sm font-medium leading-snug break-words transition-colors ${
              task.completed ? 'line-through text-[#6B7280]' : 'text-[#F3F4F6]'
            }`}
          >
            {task.title}
          </p>
          <div className="flex items-center gap-1 shrink-0">
            {!task.completed && (
              <button
                type="button"
                onClick={() => setRescheduleOpen((v) => !v)}
                className="p-1.5 rounded-lg text-[#6B7280] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:text-[var(--accent)] hover:bg-[#292C34]/50 transition-colors"
                title="Smart Reschedule"
                aria-label="Reschedule task"
              >
                <CalendarClock className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleImportant(task)}
              className={`p-1.5 rounded-lg transition-colors ${
                task.important
                  ? 'text-amber-400 hover:bg-amber-400/10'
                  : 'text-[#6B7280] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:text-amber-400 hover:bg-[#292C34]/50'
              }`}
              aria-label={task.important ? 'Remove from important' : 'Mark as important'}
            >
              <Star className={`w-4 h-4 ${task.important ? 'fill-amber-400' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="p-1.5 rounded-lg text-[#6B7280] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:text-white hover:bg-[#292C34]/50 transition-colors"
              aria-label="Edit task"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="p-1.5 rounded-lg text-[#6B7280] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              aria-label="Delete task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {task.description && (
          <p className="text-xs text-[#9CA3AF] mt-1 line-clamp-2">{task.description}</p>
        )}

        {/* Quick Reschedule Strip */}
        {rescheduleOpen && !task.completed && (
          <div className="mt-2.5 p-2.5 rounded-xl bg-[#101114] border border-[#292C34] flex flex-wrap items-center gap-2 animate-fade-in">
            <span className="text-[11px] text-[#9CA3AF]">Move to:</span>
            <button
              type="button"
              onClick={() => {
                rescheduleTask(task, tomorrowISO);
                setRescheduleOpen(false);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#191B21] border border-[#292C34] text-[11px] text-white hover:border-[var(--accent)]"
            >
              Tomorrow
            </button>
            <button
              type="button"
              onClick={() => {
                rescheduleTask(task, addDaysISO(todayISO, 3));
                setRescheduleOpen(false);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#191B21] border border-[#292C34] text-[11px] text-white hover:border-[var(--accent)]"
            >
              +3 Days
            </button>
            <input
              type="date"
              value={task.dueDate}
              onChange={(e) => {
                if (e.target.value) {
                  rescheduleTask(task, e.target.value);
                  setRescheduleOpen(false);
                }
              }}
              className="px-2 py-0.5 rounded-lg bg-[#191B21] border border-[#292C34] text-[11px] text-white"
            />
          </div>
        )}

        {/* Meta Pills */}
        <div className="flex flex-wrap items-center gap-2 mt-2.5">
          <button
            type="button"
            onClick={cycleInProgress}
            disabled={task.completed}
            title={task.completed ? undefined : 'Click to toggle In Progress'}
            className={`text-[11px] font-medium px-2 py-0.5 rounded-md border transition-colors ${statusBadge}`}
          >
            {statusLabel}
          </button>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#101114] border border-[#292C34] text-[#D1D5DB]">
            {task.category}
          </span>
          <span
            className={`text-[11px] font-medium px-2 py-0.5 rounded-md border capitalize ${PRIORITY_STYLES[task.priority]}`}
          >
            {task.priority}
          </span>
          {showDate && (
            <span className="inline-flex items-center gap-1 text-[11px] text-[#9CA3AF]">
              <Calendar className="w-3 h-3" />
              {formatShortDate(task.dueDate)}
            </span>
          )}
          {task.startTime && (
            <span className="inline-flex items-center gap-1 text-[11px] text-[#9CA3AF]">
              <Clock className="w-3 h-3" />
              {formatTime12h(task.startTime)}
              {task.endTime ? ` – ${formatTime12h(task.endTime)}` : ''}
            </span>
          )}
          {hasConflict && (
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-400">
              <AlertTriangle className="w-3 h-3" />
              Conflict
            </span>
          )}
          {task.originalDueDate && (
            <span className="inline-flex items-center gap-1 text-[11px] text-[#9CA3AF]">
              <CalendarClock className="w-3 h-3 text-[var(--accent)]" />
              Orig: {formatShortDate(task.originalDueDate)}
            </span>
          )}
          {task.recurring !== 'none' && (
            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--accent)]">
              <Repeat className="w-3 h-3" />
              <span className="capitalize">{task.recurring}</span>
            </span>
          )}
          {task.reminder && (
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
              <Bell className="w-3 h-3" />
              Reminder
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
