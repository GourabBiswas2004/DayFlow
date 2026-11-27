import React, { useMemo, useState } from 'react';
import {
  Plus,
  Check,
  Clock,
  Pencil,
  Trash2,
  Repeat,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROUTINE_CATEGORIES, RoutineItem, TimeBlockId } from '../types';
import {
  formatTime12h,
  getTimeBlock,
  getTodayISO,
  TIME_BLOCKS,
} from '../utils/dateUtils';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const BLOCK_ICONS: Record<TimeBlockId, typeof Sunrise> = {
  'early-morning': Sunrise,
  morning: Sun,
  afternoon: Sparkles,
  evening: Sunset,
  night: Moon,
};

export function RoutinePage() {
  const { routines, addRoutine, updateRoutine, toggleRoutineForDate, deleteRoutine } =
    useApp();

  const [viewMode, setViewMode] = useState<'today' | 'all'>('today');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RoutineItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<RoutineItem | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('07:00');
  const [endTime, setEndTime] = useState('08:00');
  const [category, setCategory] = useState<string>(ROUTINE_CATEGORIES[0]);
  const [repeatType, setRepeatType] = useState<'daily' | 'custom'>('daily');
  const [repeatDays, setRepeatDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [error, setError] = useState('');

  const todayISO = getTodayISO();
  const todayWeekday = new Date().getDay();

  const visibleRoutines = useMemo(() => {
    const sorted = [...routines].sort((a, b) => a.startTime.localeCompare(b.startTime));
    if (viewMode === 'all') return sorted;
    return sorted.filter(
      (r) => r.repeatType === 'daily' || r.repeatDays.includes(todayWeekday)
    );
  }, [routines, viewMode, todayWeekday]);

  const completedTodayCount = visibleRoutines.filter((r) =>
    r.completedDates.includes(todayISO)
  ).length;

  const openCreateModal = () => {
    setEditingItem(null);
    setTitle('');
    setDescription('');
    setStartTime('07:00');
    setEndTime('08:00');
    setCategory(ROUTINE_CATEGORIES[0]);
    setRepeatType('daily');
    setRepeatDays([0, 1, 2, 3, 4, 5, 6]);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (item: RoutineItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setDescription(item.description ?? '');
    setStartTime(item.startTime);
    setEndTime(item.endTime);
    setCategory(item.category);
    setRepeatType(item.repeatType);
    setRepeatDays(item.repeatDays);
    setError('');
    setModalOpen(true);
  };

  const toggleDay = (dayIndex: number) => {
    setRepeatDays((prev) =>
      prev.includes(dayIndex) ? prev.filter((d) => d !== dayIndex) : [...prev, dayIndex].sort()
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter an activity title.');
      return;
    }
    if (!startTime || !endTime) {
      setError('Please set both start and end times.');
      return;
    }
    if (repeatType === 'custom' && repeatDays.length === 0) {
      setError('Please select at least one weekday.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim() || undefined,
      startTime,
      endTime,
      category,
      repeatType,
      repeatDays: repeatType === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : repeatDays,
    };

    if (editingItem) {
      await updateRoutine(editingItem.id, payload);
    } else {
      await addRoutine(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Daily Routine</h1>
          <p className="text-sm text-[#9CA3AF] mt-0.5">
            {completedTodayCount} of {visibleRoutines.length} routine blocks completed today
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-[#161920]/90 border border-white/10 rounded-full p-1">
            <button
              type="button"
              onClick={() => setViewMode('today')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                viewMode === 'today'
                  ? 'bg-[#BDD6FF] text-[#0B0D12]'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                viewMode === 'all'
                  ? 'bg-[#BDD6FF] text-[#0B0D12]'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              All Routines
            </button>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#BDD6FF] hover:bg-[#A6C8FF] text-[#0B0D12] text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Activity</span>
          </button>
        </div>
      </div>

      {/* Vertical Timeline by Time Blocks */}
      {visibleRoutines.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No routine activities yet"
          description="Design your ideal daily rhythm by adding morning, afternoon, and evening blocks."
          actionLabel="Add First Activity"
          onAction={openCreateModal}
        />
      ) : (
        <div className="space-y-6">
          {TIME_BLOCKS.map((block) => {
            const blockItems = visibleRoutines.filter(
              (item) => getTimeBlock(item.startTime) === block.id
            );
            if (blockItems.length === 0) return null;
            const BlockIcon = BLOCK_ICONS[block.id];

            return (
              <section key={block.id} className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent)]">
                    <BlockIcon className="w-4 h-4" />
                  </div>
                  <h2 className="text-sm font-semibold text-white">{block.label}</h2>
                  <span className="text-xs text-[#6B7280]">{block.range}</span>
                </div>

                {/* Timeline List */}
                <div className="relative pl-6 ml-3.5 border-l border-[#292C34] space-y-3">
                  {blockItems.map((item) => {
                    const isDone = item.completedDates.includes(todayISO);
                    return (
                      <div key={item.id} className="relative group">
                        {/* Timeline Node */}
                        <span
                          className={`absolute -left-[29px] top-5 w-2.5 h-2.5 rounded-full border-2 transition-colors ${
                            isDone
                              ? 'bg-emerald-500 border-emerald-500'
                              : 'bg-[#101114] border-[var(--accent)]'
                          }`}
                        />

                        <div
                          className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-all ${
                            isDone
                              ? 'bg-[#191B21]/50 border-[#292C34]/60 opacity-75'
                              : 'bg-[#191B21] border-[#292C34] hover:border-[#3A3F4B]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleRoutineForDate(item, todayISO)}
                            className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                              isDone
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : 'border-[#4B5563] hover:border-[var(--accent)]'
                            }`}
                            aria-label={isDone ? 'Mark incomplete' : 'Mark completed'}
                          >
                            {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                          </button>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="text-xs font-semibold text-[var(--accent)]">
                                  {formatTime12h(item.startTime)} – {formatTime12h(item.endTime)}
                                </span>
                                <h3
                                  className={`text-sm font-semibold mt-0.5 ${
                                    isDone ? 'line-through text-[#6B7280]' : 'text-white'
                                  }`}
                                >
                                  {item.title}
                                </h3>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(item)}
                                  className="p-1.5 rounded-lg text-[#6B7280] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:text-white hover:bg-[#292C34]/50 transition-colors"
                                  aria-label="Edit activity"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setItemToDelete(item)}
                                  className="p-1.5 rounded-lg text-[#6B7280] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                  aria-label="Delete activity"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {item.description && (
                              <p className="text-xs text-[#9CA3AF] mt-1">{item.description}</p>
                            )}

                            <div className="flex flex-wrap items-center gap-2 mt-2.5">
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#101114] border border-[#292C34] text-[#D1D5DB]">
                                {item.category}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] text-[#9CA3AF]">
                                <Repeat className="w-3 h-3" />
                                {item.repeatType === 'daily'
                                  ? 'Every day'
                                  : item.repeatDays.map((d) => WEEKDAYS[d]).join(', ')}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Add/Edit Routine Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Routine Activity' : 'Add Routine Activity'}
        subtitle="Build a consistent daily rhythm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Activity Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Morning Exercise"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)]"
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
              placeholder="Notes or routine details..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)] resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                Start Time *
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                End Time *
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
            >
              {ROUTINE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Repeat Schedule
            </label>
            <div className="grid grid-cols-2 gap-2 mb-2.5">
              <button
                type="button"
                onClick={() => setRepeatType('daily')}
                className={`py-2 rounded-xl text-xs font-medium border transition-colors ${
                  repeatType === 'daily'
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-white'
                    : 'bg-[#101114] border-[#292C34] text-[#9CA3AF]'
                }`}
              >
                Every Day
              </button>
              <button
                type="button"
                onClick={() => setRepeatType('custom')}
                className={`py-2 rounded-xl text-xs font-medium border transition-colors ${
                  repeatType === 'custom'
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-white'
                    : 'bg-[#101114] border-[#292C34] text-[#9CA3AF]'
                }`}
              >
                Selected Weekdays
              </button>
            </div>

            {repeatType === 'custom' && (
              <div className="grid grid-cols-7 gap-1.5">
                {WEEKDAYS.map((day, idx) => {
                  const selected = repeatDays.includes(idx);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(idx)}
                      className={`py-2 rounded-lg text-xs font-medium border transition-colors ${
                        selected
                          ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                          : 'bg-[#101114] border-[#292C34] text-[#9CA3AF]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#292C34]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium border border-[#292C34] text-[#D1D5DB] hover:bg-[#292C34]/40"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)]"
            >
              {editingItem ? 'Save Changes' : 'Add Activity'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(itemToDelete)}
        onClose={() => setItemToDelete(null)}
        onConfirm={() => {
          if (itemToDelete) deleteRoutine(itemToDelete.id);
        }}
        title="Remove Routine Activity"
        description={`Are you sure you want to remove "${itemToDelete?.title}" from your routine?`}
        confirmLabel="Remove"
      />
    </div>
  );
}
