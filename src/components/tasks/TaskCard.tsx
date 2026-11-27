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
  const { rescheduleTask } = useApp();
  const [rescheduleOpen, setRescheduleOpen] = useState(false);

  const todayISO = getTodayISO();
  const tomorrowISO = addDaysISO(todayISO, 1);

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`group relative rounded-3xl p-4 sm:p-5 border transition-all duration-200 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] ${
        task.completed
          ? 'bg-[#161920]/45 border-white/5 opacity-70'
          : 'bg-[#161920]/90 backdrop-blur-md border-white/10 hover:border-[#BDD6FF]/35 hover:-translate-y-0.5'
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
              ? 'bg-[#BDD6FF] border-[#BDD6FF] text-[#0B0D12]'
              : 'border-[#4B5563] hover:border-[#BDD6FF]'
          }`}
          aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
        >
          {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
        </button>

        <div className="flex-1 min-w-0">
          {/* Subtle Metadata Tags Row (Matches Reference Screenshot) */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#9CA3AF] mb-1.5">
            <span>{task.category}</span>
            <span className="capitalize">{task.priority}</span>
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
              <span className="inline-flex items-center gap-1 text-[#BDD6FF]">
                <Repeat className="w-3 h-3" />
                <span className="capitalize">{task.recurring}</span>
              </span>
            )}
          </div>

          {/* Title */}
          <p
            className={`text-base font-semibold leading-snug break-words ${
              task.completed ? 'line-through text-[#6B7280]' : 'text-white'
            }`}
          >
            {task.title}
          </p>

          {task.description && (
            <p className="text-xs text-[#9CA3AF] mt-1 line-clamp-2">{task.description}</p>
          )}

          {/* Quick Reschedule Strip */}
          {rescheduleOpen && !task.completed && (
            <div className="mt-3 p-2.5 rounded-2xl bg-[#0B0D12]/80 border border-white/10 flex flex-wrap items-center gap-2 animate-fade-in">
              <span className="text-[11px] text-[#9CA3AF]">Move to:</span>
              <button
                type="button"
                onClick={() => {
                  rescheduleTask(task, tomorrowISO);
                  setRescheduleOpen(false);
                }}
                className="px-2.5 py-1 rounded-full bg-[#161920] border border-white/10 text-[11px] text-white hover:border-[#BDD6FF]"
              >
                Tomorrow
              </button>
              <button
                type="button"
                onClick={() => {
                  rescheduleTask(task, addDaysISO(todayISO, 3));
                  setRescheduleOpen(false);
                }}
                className="px-2.5 py-1 rounded-full bg-[#161920] border border-white/10 text-[11px] text-white hover:border-[#BDD6FF]"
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
                className="px-2 py-0.5 rounded-lg bg-[#161920] border border-white/10 text-[11px] text-white"
              />
            </div>
          )}

          {/* Bottom Action Row */}
          <div className="flex items-center justify-end gap-1.5 mt-3">
            {!task.completed && (
              <button
                type="button"
                onClick={() => setRescheduleOpen((v) => !v)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-[#9CA3AF] hover:text-white flex items-center justify-center transition-colors"
                title="Reschedule"
                aria-label="Reschedule task"
              >
                <CalendarClock className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleImportant(task)}
              className={`w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors ${
                task.important ? 'text-amber-300' : 'text-[#9CA3AF] hover:text-amber-300'
              }`}
              aria-label="Mark important"
            >
              <Star className={`w-3.5 h-3.5 ${task.important ? 'fill-amber-300' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-[#9CA3AF] hover:text-white flex items-center justify-center transition-colors"
              aria-label="Edit task"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-rose-500/20 text-[#9CA3AF] hover:text-rose-400 flex items-center justify-center transition-colors"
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
