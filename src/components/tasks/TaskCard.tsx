import React, { useState } from 'react';
import {
  Check,
  Clock,
  Star,
  Pencil,
  Trash2,
  Repeat,
  Calendar,
  CalendarClock,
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

const PRIORITY_BADGE = {
  high: 'bg-[#D6DEFF] text-[#111214]',
  medium: 'bg-[#D8FF62] text-[#111214]',
  low: 'bg-white text-[#111214]',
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
  const { rescheduleTask, updateTask } = useApp();
  const [rescheduleOpen, setRescheduleOpen] = useState(false);

  const todayISO = getTodayISO();
  const tomorrowISO = addDaysISO(todayISO, 1);

  const isInProgress = !task.completed && task.status === 'in_progress';
  const progressPct = task.completed ? 100 : isInProgress ? 60 : 15;

  const toggleInProgress = () => {
    if (task.completed) return;
    updateTask(task.id, {
      status: isInProgress ? 'pending' : 'in_progress',
    });
  };

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`group relative rounded-3xl p-4 sm:p-5 border transition-all duration-200 ${
        task.completed
          ? 'bg-[#1D1F24]/60 border-[#2A2D35]/60 opacity-80'
          : 'bg-[#1D1F24] border-[#2A2D35] hover:border-[#3A3F4B]'
      }`}
    >
      <div className="flex items-start gap-3">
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
              ? 'bg-[#D8FF62] border-[#D8FF62] text-[#111214]'
              : 'border-[#4B5563] hover:border-[#D8FF62]'
          }`}
          aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
        >
          {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
        </button>

        <div className="flex-1 min-w-0">
          {/* Top Row: Title + Priority Pill */}
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0">
              <p
                className={`text-sm sm:text-base font-semibold leading-snug break-words ${
                  task.completed ? 'line-through text-[#6B7280]' : 'text-white'
                }`}
              >
                {task.title}
              </p>
              <p className="text-[11px] text-[#9CA3AF] mt-0.5 flex flex-wrap items-center gap-2">
                <span>{task.category}</span>
                {showDate && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatShortDate(task.dueDate)}
                  </span>
                )}
                {task.startTime && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatTime12h(task.startTime)}
                  </span>
                )}
                {task.recurring !== 'none' && (
                  <span className="inline-flex items-center gap-1 text-[#D8FF62]">
                    <Repeat className="w-3 h-3" />
                    <span className="capitalize">{task.recurring}</span>
                  </span>
                )}
              </p>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-[11px] font-semibold capitalize shrink-0 ${PRIORITY_BADGE[task.priority]}`}
            >
              {task.priority} Priority
            </span>
          </div>

          {task.description && (
            <p className="text-xs text-[#9CA3AF] mt-2 line-clamp-2">{task.description}</p>
          )}

          {/* Striped Progress Bar (Matches Reference Design) */}
          <div className="mt-3.5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <button
                type="button"
                onClick={toggleInProgress}
                disabled={task.completed}
                className="text-[#9CA3AF] hover:text-white transition-colors"
              >
                {task.completed ? 'Completed' : isInProgress ? 'In Progress' : 'Progress'}
              </button>
              <span className="font-semibold text-white">{progressPct}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full striped-track overflow-hidden">
              <div
                className="h-full rounded-full bg-[#D8FF62] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Quick Reschedule Strip */}
          {rescheduleOpen && !task.completed && (
            <div className="mt-3 p-2.5 rounded-2xl bg-[#141519] border border-[#2A2D35] flex flex-wrap items-center gap-2 animate-fade-in">
              <span className="text-[11px] text-[#9CA3AF]">Move to:</span>
              <button
                type="button"
                onClick={() => {
                  rescheduleTask(task, tomorrowISO);
                  setRescheduleOpen(false);
                }}
                className="px-2.5 py-1 rounded-full bg-[#1D1F24] border border-[#2A2D35] text-[11px] text-white hover:border-[#D8FF62]"
              >
                Tomorrow
              </button>
              <button
                type="button"
                onClick={() => {
                  rescheduleTask(task, addDaysISO(todayISO, 3));
                  setRescheduleOpen(false);
                }}
                className="px-2.5 py-1 rounded-full bg-[#1D1F24] border border-[#2A2D35] text-[11px] text-white hover:border-[#D8FF62]"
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
                className="px-2 py-0.5 rounded-lg bg-[#1D1F24] border border-[#2A2D35] text-[11px] text-white"
              />
            </div>
          )}

          {/* Subtle Action Icons Row */}
          <div className="flex items-center justify-end gap-1 mt-2.5">
            {!task.completed && (
              <button
                type="button"
                onClick={() => setRescheduleOpen((v) => !v)}
                className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#D8FF62] hover:bg-[#2A2D35]/50 transition-colors"
                title="Reschedule"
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
                  ? 'text-amber-400'
                  : 'text-[#6B7280] hover:text-amber-400 hover:bg-[#2A2D35]/50'
              }`}
              aria-label="Mark important"
            >
              <Star className={`w-3.5 h-3.5 ${task.important ? 'fill-amber-400' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="p-1.5 rounded-lg text-[#6B7280] hover:text-white hover:bg-[#2A2D35]/50 transition-colors"
              aria-label="Edit task"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="p-1.5 rounded-lg text-[#6B7280] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              aria-label="Delete task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
