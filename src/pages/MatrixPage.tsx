import { useMemo } from 'react';
import { Check, Plus, Flame, CalendarClock, Sparkles, Archive } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Task } from '../types';
import { formatShortDate } from '../utils/dateUtils';
import { isTaskUrgent } from '../utils/productivity';

interface QuadrantConfig {
  id: 'do' | 'schedule' | 'delegate' | 'eliminate';
  title: string;
  subtitle: string;
  badgeColor: string;
  borderColor: string;
  icon: typeof Flame;
  important: boolean;
  urgent: boolean;
}

const QUADRANTS: QuadrantConfig[] = [
  {
    id: 'do',
    title: 'Do First',
    subtitle: 'Urgent & Important',
    badgeColor: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
    borderColor: 'border-rose-500/30',
    icon: Flame,
    important: true,
    urgent: true,
  },
  {
    id: 'schedule',
    title: 'Schedule',
    subtitle: 'Important, Not Urgent',
    badgeColor: 'text-[var(--accent)] bg-[var(--accent-soft)] border-[var(--accent)]/30',
    borderColor: 'border-[var(--accent)]/30',
    icon: CalendarClock,
    important: true,
    urgent: false,
  },
  {
    id: 'delegate',
    title: 'Delegate / Quick',
    subtitle: 'Urgent, Not Important',
    badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    borderColor: 'border-amber-500/30',
    icon: Sparkles,
    important: false,
    urgent: true,
  },
  {
    id: 'eliminate',
    title: 'Later / Eliminate',
    subtitle: 'Neither Urgent nor Important',
    badgeColor: 'text-[#9CA3AF] bg-[#101114] border-[#292C34]',
    borderColor: 'border-[#292C34]',
    icon: Archive,
    important: false,
    urgent: false,
  },
];

export function MatrixPage() {
  const { tasks, toggleTaskCompletion, updateTask, openTaskModal } = useApp();

  const pendingTasks = useMemo(() => tasks.filter((t) => !t.completed), [tasks]);

  const getQuadrantTasks = (q: QuadrantConfig) =>
    pendingTasks.filter((t) => {
      const imp = t.important;
      const urg = isTaskUrgent(t);
      return imp === q.important && urg === q.urgent;
    });

  const moveTask = async (task: Task, important: boolean, urgent: boolean) => {
    await updateTask(task.id, { important, urgent });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Eisenhower Matrix
          </h1>
          <p className="text-sm text-[#9CA3AF] mt-0.5">
            Prioritize pending tasks by urgency and importance
          </p>
        </div>
        <button
          type="button"
          onClick={() => openTaskModal()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {QUADRANTS.map((q) => {
          const Icon = q.icon;
          const qTasks = getQuadrantTasks(q);

          return (
            <section
              key={q.id}
              className={`bg-[#191B21] border ${q.borderColor} rounded-2xl p-5 flex flex-col min-h-[260px]`}
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className={`p-2 rounded-xl border ${q.badgeColor}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-white">{q.title}</h2>
                    <p className="text-xs text-[#9CA3AF]">{q.subtitle}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#101114] border border-[#292C34] text-[#9CA3AF]">
                    {qTasks.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      openTaskModal({
                        important: q.important,
                        urgent: q.urgent,
                        priority: q.urgent ? 'high' : 'medium',
                      })
                    }
                    className="p-1.5 rounded-lg bg-[#101114] border border-[#292C34] text-[#9CA3AF] hover:text-white transition-colors"
                    aria-label={`Add task to ${q.title}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {qTasks.length === 0 ? (
                <div className="flex-1 flex items-center justify-center border border-dashed border-[#292C34] rounded-xl p-6 text-center">
                  <p className="text-xs text-[#6B7280]">No tasks in this quadrant.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {qTasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-3 rounded-xl bg-[#101114] border border-[#292C34] flex items-start gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTaskCompletion(task)}
                        className="mt-0.5 w-4 h-4 rounded-full border-2 border-[#4B5563] hover:border-emerald-400 flex items-center justify-center shrink-0 transition-colors"
                        aria-label="Complete task"
                      >
                        <Check className="w-2.5 h-2.5 text-transparent hover:text-emerald-400" />
                      </button>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {task.title}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2 mt-1.5">
                          <span className="text-[11px] text-[#9CA3AF]">
                            {formatShortDate(task.dueDate)} · {task.category}
                          </span>
                          <div className="flex items-center gap-1">
                            {QUADRANTS.filter((other) => other.id !== q.id).map((other) => (
                              <button
                                key={other.id}
                                type="button"
                                onClick={() =>
                                  moveTask(task, other.important, other.urgent)
                                }
                                className="px-1.5 py-0.5 rounded bg-[#191B21] border border-[#292C34] text-[10px] text-[#9CA3AF] hover:text-white transition-colors"
                                title={`Move to ${other.title}`}
                              >
                                {other.title.split(' ')[0]}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
