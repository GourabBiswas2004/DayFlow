import { useMemo, useState } from 'react';
import { Plus, Search, CheckSquare, X, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Priority, Task, TASK_CATEGORIES } from '../types';
import { getTodayISO } from '../utils/dateUtils';
import { TaskCard } from '../components/tasks/TaskCard';
import { QuickTodoBuilder } from '../components/tasks/QuickTodoBuilder';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

type TaskTab = 'all' | 'completed' | 'in_progress' | 'today' | 'important';

export function TasksPage() {
  const {
    tasks,
    setActivePage,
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
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const todayISO = getTodayISO();

  const counts = useMemo(
    () => ({
      all: tasks.length,
      completed: tasks.filter((t) => t.completed).length,
      in_progress: tasks.filter((t) => !t.completed).length,
      today: tasks.filter((t) => t.dueDate === todayISO).length,
      important: tasks.filter((t) => t.important).length,
    }),
    [tasks, todayISO]
  );

  const tabs: { id: TaskTab; label: string; count: number }[] = [
    { id: 'all', label: 'All task', count: counts.all },
    { id: 'completed', label: 'Completed', count: counts.completed },
    { id: 'in_progress', label: 'In progress', count: counts.in_progress },
    { id: 'today', label: 'Today', count: counts.today },
    { id: 'important', label: 'Important', count: counts.important },
  ];

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        if (activeTab === 'today' && task.dueDate !== todayISO) return false;
        if (activeTab === 'in_progress' && task.completed) return false;
        if (activeTab === 'completed' && !task.completed) return false;
        if (activeTab === 'important' && !task.important) return false;

        if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;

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
  }, [tasks, activeTab, todayISO, categoryFilter, priorityFilter, search]);

  const hasActiveFilters =
    search.trim() !== '' || categoryFilter !== 'all' || priorityFilter !== 'all';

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
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActivePage('dashboard')}
            className="w-10 h-10 rounded-full bg-[#1D1F24] border border-[#2A2D35] text-white flex items-center justify-center hover:border-[#D8FF62] transition-colors"
            aria-label="Back to Today"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              My Tasks
            </h1>
            <p className="text-xs text-[#9CA3AF]">
              Organize, prioritize, and track your progress
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openTaskModal()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#BDD6FF] hover:bg-[#A6C8FF] text-[#0B0D12] text-xs font-semibold transition-colors"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Task</span>
        </button>
      </div>

      {/* Reference-Style Pill Tabs with Count Badges */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                isActive
                  ? 'bg-[#BDD6FF] border-[#BDD6FF] text-[#0B0D12]'
                  : 'bg-[#161920]/85 border-white/10 text-[#D1D5DB] hover:border-white/20'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  isActive
                    ? 'bg-[#0B0D12] text-white'
                    : 'bg-[#0B0D12]/60 text-[#9CA3AF]'
                }`}
              >
                {String(tab.count).padStart(2, '0')}
              </span>
            </button>
          );
        })}
      </div>

      {/* Quick To-Do Builder */}
      <QuickTodoBuilder />

      {/* Search & Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-[#1D1F24] border border-[#2A2D35] rounded-2xl p-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#141519] border border-[#2A2D35] text-xs text-white placeholder-[#6B7280] focus:outline-none focus:border-[#D8FF62]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#141519] border border-[#2A2D35] text-xs text-white focus:outline-none focus:border-[#D8FF62]"
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          {TASK_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | Priority)}
            className="flex-1 px-3 py-2 rounded-xl bg-[#141519] border border-[#2A2D35] text-xs text-white focus:outline-none focus:border-[#D8FF62]"
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategoryFilter('all');
                setPriorityFilter('all');
              }}
              className="p-2 rounded-xl bg-[#141519] border border-[#2A2D35] text-[#9CA3AF] hover:text-white"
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
        <div className="space-y-3">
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
