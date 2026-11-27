import { useMemo, useState } from 'react';
import { Plus, Search, CheckSquare, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Priority, Task, TASK_CATEGORIES } from '../types';
import { getTodayISO } from '../utils/dateUtils';
import { TaskCard } from '../components/tasks/TaskCard';
import { QuickTodoBuilder } from '../components/tasks/QuickTodoBuilder';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

type TaskTab = 'all' | 'today' | 'upcoming' | 'completed' | 'important' | 'overdue';

const TABS: { id: TaskTab; label: string }[] = [
  { id: 'all', label: 'All Tasks' },
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'important', label: 'Important' },
  { id: 'completed', label: 'Completed' },
];

export function TasksPage() {
  const {
    tasks,
    openTaskModal,
    setTaskModalState,
    toggleTaskCompletion,
    toggleTaskImportant,
    reorderTasks,
    deleteTask,
  } = useApp();

  const [activeTab, setActiveTab] = useState<TaskTab>('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const todayISO = getTodayISO();

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        if (activeTab === 'today' && task.dueDate !== todayISO) return false;
        if (activeTab === 'upcoming' && (task.dueDate <= todayISO || task.completed))
          return false;
        if (activeTab === 'overdue' && (task.dueDate >= todayISO || task.completed))
          return false;
        if (activeTab === 'completed' && !task.completed) return false;
        if (activeTab === 'important' && !task.important) return false;

        if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
        if (dateFilter && task.dueDate !== dateFilter) return false;

        if (search.trim()) {
          const q = search.toLowerCase();
          const matchTitle = task.title.toLowerCase().includes(q);
          const matchDesc = task.description?.toLowerCase().includes(q) ?? false;
          if (!matchTitle && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (typeof a.order === 'number' && typeof b.order === 'number') {
          return a.order - b.order;
        }
        if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        return (a.startTime ?? '99:99').localeCompare(b.startTime ?? '99:99');
      });
  }, [tasks, activeTab, todayISO, categoryFilter, priorityFilter, dateFilter, search]);

  const hasActiveFilters =
    search.trim() !== '' ||
    categoryFilter !== 'all' ||
    priorityFilter !== 'all' ||
    dateFilter !== '';

  const handleDrop = async (targetId: string) => {
    if (!draggedId || draggedId === targetId) return;
    const ids = filteredTasks.map((t) => t.id);
    const fromIdx = ids.indexOf(draggedId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    ids.splice(fromIdx, 1);
    ids.splice(toIdx, 0, draggedId);
    setDraggedId(null);
    await reorderTasks(ids);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">My Tasks</h1>
          <p className="text-sm text-[#9CA3AF] mt-0.5">
            Drag to reorder, filter by status, or search across all your tasks
          </p>
        </div>
        <button
          type="button"
          onClick={() => openTaskModal()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>

      {/* Quick To-Do List Builder */}
      <QuickTodoBuilder />

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors ${
                isActive
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)]/40 text-white'
                  : 'bg-[#191B21] border-[#292C34] text-[#9CA3AF] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search & Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#191B21] border border-[#292C34] rounded-2xl p-3.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#101114] border border-[#292C34] text-xs text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#101114] border border-[#292C34] text-xs text-white focus:outline-none focus:border-[var(--accent)]"
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          {TASK_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as 'all' | Priority)}
          className="px-3 py-2 rounded-xl bg-[#101114] border border-[#292C34] text-xs text-white focus:outline-none focus:border-[var(--accent)]"
          aria-label="Filter by priority"
        >
          <option value="all">All Priorities</option>
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl bg-[#101114] border border-[#292C34] text-xs text-white focus:outline-none focus:border-[var(--accent)]"
            aria-label="Filter by date"
          />
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategoryFilter('all');
                setPriorityFilter('all');
                setDateFilter('');
              }}
              className="p-2 rounded-xl bg-[#101114] border border-[#292C34] text-[#9CA3AF] hover:text-white"
              title="Clear filters"
              aria-label="Clear filters"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No matching tasks"
          description={
            hasActiveFilters
              ? 'Try adjusting your search or filter criteria.'
              : 'Create a task to get started.'
          }
          actionLabel="Create Task"
          onAction={() => openTaskModal()}
        />
      ) : (
        <div className="space-y-2.5">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              showDate
              draggable
              onDragStart={() => setDraggedId(task.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(task.id)}
              onToggle={toggleTaskCompletion}
              onToggleImportant={toggleTaskImportant}
              onEdit={(t) => setTaskModalState({ open: true, editingTask: t })}
              onDelete={(t) => setTaskToDelete(t)}
            />
          ))}
        </div>
      )}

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
