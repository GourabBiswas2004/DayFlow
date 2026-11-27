import React, { useState } from 'react';
import {
  Plus,
  Target,
  Check,
  Trash2,
  ListPlus,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GoalMilestone, LongTermGoal, TASK_CATEGORIES } from '../types';
import { addDaysISO, generateId, getTodayISO } from '../utils/dateUtils';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export function GoalsPage() {
  const {
    goals,
    tasks,
    addGoal,
    updateGoal,
    deleteGoal,
    openTaskModal,
    showToast,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [goalToDelete, setGoalToDelete] = useState<LongTermGoal | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(TASK_CATEGORIES[0]);
  const [deadline, setDeadline] = useState(addDaysISO(getTodayISO(), 30));
  const [milestoneText, setMilestoneText] = useState('');
  const [milestones, setMilestones] = useState<GoalMilestone[]>([]);
  const [error, setError] = useState('');

  const openCreate = () => {
    setTitle('');
    setDescription('');
    setCategory(TASK_CATEGORIES[0]);
    setDeadline(addDaysISO(getTodayISO(), 30));
    setMilestoneText('');
    setMilestones([]);
    setError('');
    setModalOpen(true);
  };

  const addDraftMilestone = () => {
    if (!milestoneText.trim()) return;
    setMilestones((prev) => [
      ...prev,
      { id: generateId(), title: milestoneText.trim(), completed: false },
    ]);
    setMilestoneText('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a goal title.');
      return;
    }
    if (!deadline) {
      setError('Please choose a target deadline.');
      return;
    }

    await addGoal({
      title: title.trim(),
      description: description.trim() || undefined,
      category,
      deadline,
      milestones,
    });
    setModalOpen(false);
  };

  const toggleMilestone = async (goal: LongTermGoal, milestoneId: string) => {
    const updated = goal.milestones.map((m) =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    const allDone = updated.length > 0 && updated.every((m) => m.completed);
    await updateGoal(goal.id, { milestones: updated, completed: allDone });
    if (allDone) {
      showToast(`Goal "${goal.title}" completed!`);
    }
  };

  const toggleGoalComplete = async (goal: LongTermGoal) => {
    await updateGoal(goal.id, { completed: !goal.completed });
    showToast(goal.completed ? 'Goal reopened' : `Goal "${goal.title}" completed!`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Long-Term Goals
          </h1>
          <p className="text-sm text-[#9CA3AF] mt-0.5">
            Break big ambitions into milestones and actionable daily tasks
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Goal</span>
        </button>
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No long-term goals yet"
          description="Define a milestone-driven goal and link actionable tasks to stay on track."
          actionLabel="Create First Goal"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {goals.map((goal) => {
            const linkedTasks = tasks.filter((t) => t.goalId === goal.id);
            const completedMilestones = goal.milestones.filter((m) => m.completed).length;
            const totalItems = goal.milestones.length + linkedTasks.length;
            const doneItems =
              completedMilestones + linkedTasks.filter((t) => t.completed).length;
            const progress = goal.completed
              ? 100
              : totalItems > 0
                ? Math.round((doneItems / totalItems) * 100)
                : 0;

            return (
              <div
                key={goal.id}
                className={`bg-[#191B21] border rounded-2xl p-5 space-y-4 transition-colors ${
                  goal.completed ? 'border-emerald-500/40' : 'border-[#292C34]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#101114] border border-[#292C34] text-[#D1D5DB]">
                        {goal.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#9CA3AF]">
                        <Calendar className="w-3 h-3" />
                        Due {goal.deadline}
                      </span>
                    </div>
                    <h2 className="text-base font-semibold text-white mt-2">
                      {goal.title}
                    </h2>
                    {goal.description && (
                      <p className="text-xs text-[#9CA3AF] mt-1">{goal.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleGoalComplete(goal)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        goal.completed
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                          : 'bg-[#101114] border-[#292C34] text-[#9CA3AF] hover:text-emerald-400'
                      }`}
                      title={goal.completed ? 'Completed' : 'Mark goal complete'}
                      aria-label="Toggle goal completion"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setGoalToDelete(goal)}
                      className="p-1.5 rounded-lg text-[#6B7280] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      aria-label="Delete goal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-[#9CA3AF]">Progress</span>
                    <span className="font-semibold text-white">{progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#101114] rounded-full overflow-hidden border border-[#292C34]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: progress === 100 ? '#22C55E' : 'var(--accent)',
                      }}
                    />
                  </div>
                </div>

                {/* Milestones */}
                {goal.milestones.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-[#9CA3AF] uppercase tracking-wider">
                      Milestones ({completedMilestones}/{goal.milestones.length})
                    </p>
                    {goal.milestones.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMilestone(goal, m.id)}
                        className="w-full flex items-center gap-2.5 p-2 rounded-xl bg-[#101114] border border-[#292C34] text-left hover:border-[#3A3F4B] transition-colors"
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                            m.completed
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-[#4B5563]'
                          }`}
                        >
                          {m.completed && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        <span
                          className={`text-xs ${
                            m.completed ? 'line-through text-[#6B7280]' : 'text-[#E5E7EB]'
                          }`}
                        >
                          {m.title}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Linked Tasks Footer */}
                <div className="flex items-center justify-between pt-2 border-t border-[#292C34]">
                  <span className="text-xs text-[#9CA3AF]">
                    {linkedTasks.length} linked task{linkedTasks.length === 1 ? '' : 's'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      openTaskModal({
                        goalId: goal.id,
                        category: goal.category,
                        important: true,
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    <ListPlus className="w-3.5 h-3.5" />
                    <span>Add Actionable Task</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Goal Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Long-Term Goal"
        subtitle="Set a deadline and break it down into milestones"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Goal Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Launch personal portfolio site"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Why it matters (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Describe your vision..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)] resize-none"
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
                {TASK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                Target Deadline *
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Milestones
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={milestoneText}
                onChange={(e) => setMilestoneText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addDraftMilestone();
                  }
                }}
                placeholder="Add a milestone..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={addDraftMilestone}
                className="px-3.5 py-2 rounded-xl bg-[#292C34] text-xs font-medium text-white hover:bg-[#3A3F4B]"
              >
                Add
              </button>
            </div>
            {milestones.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {milestones.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#101114] border border-[#292C34] text-xs text-[#D1D5DB]"
                  >
                    <span>{m.title}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setMilestones((prev) => prev.filter((x) => x.id !== m.id))
                      }
                      className="text-[#6B7280] hover:text-rose-400"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#292C34]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium border border-[#292C34] text-[#D1D5DB]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)]"
            >
              Create Goal
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(goalToDelete)}
        onClose={() => setGoalToDelete(null)}
        onConfirm={() => {
          if (goalToDelete) deleteGoal(goalToDelete.id);
        }}
        title="Delete Goal"
        description={`Delete "${goalToDelete?.title}"? Linked tasks will remain in your task list.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
