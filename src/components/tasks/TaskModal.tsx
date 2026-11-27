import React, { useEffect, useMemo, useState } from 'react';
import { Bell, Star, AlertTriangle, Flame } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Priority, RecurringType, TASK_CATEGORIES } from '../../types';
import { formatTime12h, getTodayISO } from '../../utils/dateUtils';
import { detectTimeConflicts } from '../../utils/productivity';
import { Modal } from '../ui/Modal';

export function TaskModal() {
  const {
    taskModalState,
    setTaskModalState,
    addTask,
    updateTask,
    tasks,
    routines,
    goals,
  } = useApp();
  const { open, editingTask, prefill } = taskModalState;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(getTodayISO());
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<string>(TASK_CATEGORIES[0]);
  const [important, setImportant] = useState(false);
  const [urgent, setUrgent] = useState(false);
  const [reminder, setReminder] = useState(false);
  const [recurring, setRecurring] = useState<RecurringType>('none');
  const [goalId, setGoalId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description ?? '');
      setDueDate(editingTask.dueDate);
      setStartTime(editingTask.startTime ?? '');
      setEndTime(editingTask.endTime ?? '');
      setEstimatedMinutes(editingTask.estimatedMinutes ?? 30);
      setPriority(editingTask.priority);
      setCategory(editingTask.category);
      setImportant(editingTask.important);
      setUrgent(Boolean(editingTask.urgent));
      setReminder(editingTask.reminder);
      setRecurring(editingTask.recurring);
      setGoalId(editingTask.goalId ?? '');
    } else {
      setTitle(prefill?.title ?? '');
      setDescription(prefill?.description ?? '');
      setDueDate(prefill?.dueDate ?? getTodayISO());
      setStartTime(prefill?.startTime ?? '');
      setEndTime(prefill?.endTime ?? '');
      setEstimatedMinutes(prefill?.estimatedMinutes ?? 30);
      setPriority(prefill?.priority ?? 'medium');
      setCategory(prefill?.category ?? TASK_CATEGORIES[0]);
      setImportant(prefill?.important ?? false);
      setUrgent(prefill?.urgent ?? false);
      setReminder(prefill?.reminder ?? false);
      setRecurring(prefill?.recurring ?? 'none');
      setGoalId(prefill?.goalId ?? '');
    }
  }, [open, editingTask, prefill]);

  const conflicts = useMemo(() => {
    if (!startTime || !dueDate) return [];
    return detectTimeConflicts(
      {
        id: editingTask?.id,
        dueDate,
        startTime,
        endTime: endTime || undefined,
      },
      tasks,
      routines
    );
  }, [editingTask?.id, dueDate, startTime, endTime, tasks, routines]);

  const handleClose = () => {
    setTaskModalState({ open: false });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a task title.');
      return;
    }
    if (!dueDate) {
      setError('Please select a due date.');
      return;
    }
    if (startTime && endTime && endTime <= startTime) {
      setError('End time must be after start time.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim() || undefined,
      dueDate,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      estimatedMinutes,
      priority,
      category,
      important,
      urgent,
      reminder,
      recurring,
      goalId: goalId || undefined,
    };

    if (editingTask) {
      await updateTask(editingTask.id, payload);
    } else {
      await addTask(payload);
    }
    handleClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={editingTask ? 'Edit Task' : 'Create New Task'}
      subtitle="Assign time blocks, priority, and Eisenhower urgency"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">
            {error}
          </div>
        )}

        {conflicts.length > 0 && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Time Block Conflict Detected</p>
              <p className="text-amber-200/80 mt-0.5">
                Overlaps with {conflicts[0].source}: “{conflicts[0].title}” (
                {formatTime12h(conflicts[0].startTime)}
                {conflicts[0].endTime ? ` – ${formatTime12h(conflicts[0].endTime)}` : ''}).
              </p>
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
            Task Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Finish quarterly report"
            autoFocus
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)] transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
            Description (Optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="Add notes, links, or sub-steps..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)] transition-colors resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Due Date *
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Start Time
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              End Time
            </label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Priority
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`py-2 rounded-xl text-xs font-medium capitalize border transition-all ${
                    priority === p
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-white'
                      : 'bg-[#101114] border-[#292C34] text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            >
              {TASK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Recurring
            </label>
            <select
              value={recurring}
              onChange={(e) => setRecurring(e.target.value as RecurringType)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            >
              <option value="none">Does not repeat</option>
              <option value="daily">Every day</option>
              <option value="weekdays">Weekdays (Mon–Fri)</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>

          <div className="flex items-end">
            <div className="w-full">
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                Duration (Plan My Day)
              </label>
              <select
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
              >
                <option value={15}>15 mins</option>
                <option value={30}>30 mins</option>
                <option value={45}>45 mins</option>
                <option value={60}>1 hour</option>
                <option value={90}>1.5 hours</option>
                <option value={120}>2 hours</option>
              </select>
            </div>
          </div>

          {goals.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                Link to Goal (Optional)
              </label>
              <select
                value={goalId}
                onChange={(e) => setGoalId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
              >
                <option value="">None</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setImportant((v) => !v)}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-medium border transition-colors ${
              important
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                : 'bg-[#101114] border-[#292C34] text-[#9CA3AF] hover:text-white'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${important ? 'fill-amber-400' : ''}`} />
            Important
          </button>
          <button
            type="button"
            onClick={() => setUrgent((v) => !v)}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-medium border transition-colors ${
              urgent
                ? 'bg-rose-500/10 border-rose-500/40 text-rose-400'
                : 'bg-[#101114] border-[#292C34] text-[#9CA3AF] hover:text-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Urgent
          </button>
          <button
            type="button"
            onClick={() => setReminder((v) => !v)}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-medium border transition-colors ${
              reminder
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                : 'bg-[#101114] border-[#292C34] text-[#9CA3AF] hover:text-white'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            Reminder
          </button>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#292C34]">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 rounded-xl text-sm font-medium border border-[#292C34] text-[#D1D5DB] hover:bg-[#292C34]/40 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-sm font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition-colors"
          >
            {editingTask ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
