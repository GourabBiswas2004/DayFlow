import React, { useMemo, useState } from 'react';
import { Plus, Flame, Check, Trash2, Pencil } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HABIT_CATEGORIES, Habit } from '../types';
import { calculateLongestStreak, calculateStreak, getLastNDaysISO, getTodayISO } from '../utils/dateUtils';
import { CircularProgress } from '../components/ui/CircularProgress';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const HABIT_COLORS = ['#8B7CFF', '#22C55E', '#38BDF8', '#F59E0B', '#F43F5E', '#A855F7'];

export function HabitsPage() {
  const { habits, addHabit, updateHabit, toggleHabitForDate, deleteHabit } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(HABIT_CATEGORIES[0]);
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');
  const [targetPerWeek, setTargetPerWeek] = useState(7);
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [error, setError] = useState('');

  const todayISO = getTodayISO();
  const last7Days = useMemo(() => getLastNDaysISO(7), []);
  const last30Days = useMemo(() => getLastNDaysISO(30), []);

  const completedToday = habits.filter((h) => h.completedDates.includes(todayISO)).length;
  const todayPct = habits.length ? Math.round((completedToday / habits.length) * 100) : 0;

  const openCreateModal = () => {
    setEditingHabit(null);
    setTitle('');
    setDescription('');
    setCategory(HABIT_CATEGORIES[0]);
    setFrequency('daily');
    setTargetPerWeek(7);
    setColor(HABIT_COLORS[0]);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (habit: Habit) => {
    setEditingHabit(habit);
    setTitle(habit.title);
    setDescription(habit.description ?? '');
    setCategory(habit.category);
    setFrequency(habit.frequency);
    setTargetPerWeek(habit.targetPerWeek);
    setColor(habit.color);
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a habit name.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim() || undefined,
      category,
      frequency,
      targetPerWeek: frequency === 'daily' ? 7 : Math.max(1, Math.min(7, targetPerWeek)),
      color,
    };

    if (editingHabit) {
      await updateHabit(editingHabit.id, payload);
    } else {
      await addHabit(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Habit Tracker</h1>
          <p className="text-sm text-[#9CA3AF] mt-0.5">
            Build consistency with daily check-ins, streaks, and 30-day heatmaps
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#BDD6FF] hover:bg-[#A6C8FF] text-[#0B0D12] text-xs font-semibold transition-colors"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Habit</span>
        </button>
      </div>

      {/* Overview Banner */}
      {habits.length > 0 && (
        <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <CircularProgress percentage={todayPct} size={68} strokeWidth={7}>
              <span className="text-sm font-bold text-white">{todayPct}%</span>
            </CircularProgress>
            <div>
              <h2 className="text-base font-semibold text-white">Today’s Habit Progress</h2>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                {completedToday} of {habits.length} habits completed today
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#101114] border border-[#292C34]">
            <Flame className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-medium text-white">
              Best Streak:{' '}
              {Math.max(0, ...habits.map((h) => calculateStreak(h.completedDates)))} days
            </span>
          </div>
        </div>
      )}

      {/* Habit Cards */}
      {habits.length === 0 ? (
        <EmptyState
          icon={Flame}
          title="No habits tracked yet"
          description="Create daily or weekly habits like reading, hydration, exercise, or meditation."
          actionLabel="Create Your First Habit"
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {habits.map((habit) => {
            const streak = calculateStreak(habit.completedDates);
            const longestStreak = calculateLongestStreak(habit.completedDates);
            const doneToday = habit.completedDates.includes(todayISO);
            const weekCompleted = last7Days.filter((d) =>
              habit.completedDates.includes(d)
            ).length;
            const monthCompleted = last30Days.filter((d) =>
              habit.completedDates.includes(d)
            ).length;
            const monthPct = Math.round((monthCompleted / 30) * 100);

            return (
              <div
                key={habit.id}
                className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5 space-y-4 hover:border-[#3A3F4B] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <CircularProgress
                      percentage={monthPct}
                      size={52}
                      strokeWidth={5}
                      color={habit.color}
                    >
                      <span className="text-[11px] font-bold text-white">{monthPct}%</span>
                    </CircularProgress>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-white truncate">
                        {habit.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#101114] border border-[#292C34] text-[#D1D5DB]">
                          {habit.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-400">
                          <Flame className="w-3.5 h-3.5" />
                          {streak}d streak · Best {longestStreak}d
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(habit)}
                      className="p-1.5 rounded-lg text-[#6B7280] hover:text-white hover:bg-[#292C34]/50 transition-colors"
                      aria-label="Edit habit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHabitToDelete(habit)}
                      className="p-1.5 rounded-lg text-[#6B7280] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      aria-label="Delete habit"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleHabitForDate(habit, todayISO)}
                      className={`ml-1 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        doneToday
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/40'
                          : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{doneToday ? 'Done' : 'Check In'}</span>
                    </button>
                  </div>
                </div>

                {habit.description && (
                  <p className="text-xs text-[#9CA3AF]">{habit.description}</p>
                )}

                {/* 7-Day Interactive Strip */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#9CA3AF] mb-2">
                    <span>Last 7 Days</span>
                    <span>
                      {weekCompleted}/{habit.targetPerWeek} this week
                    </span>
                  </div>
                  <div className="grid grid-cols-7 gap-1.5">
                    {last7Days.map((dateISO) => {
                      const [y, m, d] = dateISO.split('-').map(Number);
                      const dayLabel = new Date(y, m - 1, d).toLocaleDateString('en-US', {
                        weekday: 'narrow',
                      });
                      const checked = habit.completedDates.includes(dateISO);
                      return (
                        <button
                          key={dateISO}
                          type="button"
                          onClick={() => toggleHabitForDate(habit, dateISO)}
                          title={dateISO}
                          className={`py-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                            checked
                              ? 'border-transparent text-white'
                              : 'bg-[#101114] border-[#292C34] text-[#6B7280] hover:border-[#3A3F4B]'
                          }`}
                          style={
                            checked
                              ? { backgroundColor: `${habit.color}28`, borderColor: `${habit.color}80` }
                              : undefined
                          }
                        >
                          <span className="text-[10px] font-medium">{dayLabel}</span>
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{
                              backgroundColor: checked ? habit.color : '#292C34',
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 30-Day Monthly Calendar Heatmap */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#9CA3AF] mb-1.5">
                    <span>30-Day Progress</span>
                    <span>{monthCompleted}/30 days</span>
                  </div>
                  <div className="grid grid-cols-15 gap-1">
                    {last30Days.map((dateISO) => {
                      const checked = habit.completedDates.includes(dateISO);
                      return (
                        <div
                          key={dateISO}
                          title={`${dateISO}${checked ? ' — Completed' : ''}`}
                          className="h-2.5 rounded-[3px] transition-colors"
                          style={{
                            backgroundColor: checked ? habit.color : '#101114',
                            border: checked ? 'none' : '1px solid #292C34',
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Habit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingHabit ? 'Edit Habit' : 'Create New Habit'}
        subtitle="Small consistent actions compound into lasting change"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Habit Name *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Read 20 pages, Drink 2.5L water"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Description (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why this habit matters..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
              >
                {HABIT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                Frequency
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as 'daily' | 'weekly')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
              >
                <option value="daily">Daily (7x/week)</option>
                <option value="weekly">Weekly Goal</option>
              </select>
            </div>
          </div>

          {frequency === 'weekly' && (
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                Days per week: {targetPerWeek}
              </label>
              <input
                type="range"
                min={1}
                max={7}
                value={targetPerWeek}
                onChange={(e) => setTargetPerWeek(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-2">
              Accent Color
            </label>
            <div className="flex items-center gap-2.5">
              {HABIT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full transition-transform ${
                    color === c ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#191B21]' : ''
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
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
              {editingHabit ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(habitToDelete)}
        onClose={() => setHabitToDelete(null)}
        onConfirm={() => {
          if (habitToDelete) deleteHabit(habitToDelete.id);
        }}
        title="Delete Habit"
        description={`Delete "${habitToDelete?.title}" and its streak history?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
