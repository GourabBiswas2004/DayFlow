import {
  FocusSession,
  Habit,
  JournalEntry,
  LongTermGoal,
  RoutineItem,
  Task,
  UserSettings,
} from '../types';
import { addDaysISO, calculateLongestStreak, calculateStreak, getTodayISO } from './dateUtils';

export function timeToMinutes(hhmm?: string): number | null {
  if (!hhmm) return null;
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

export interface TimeConflict {
  source: 'task' | 'routine';
  title: string;
  startTime: string;
  endTime: string;
}

export function detectTimeConflicts(
  candidate: {
    id?: string;
    dueDate: string;
    startTime?: string;
    endTime?: string;
  },
  tasks: Task[],
  routines: RoutineItem[]
): TimeConflict[] {
  const startMin = timeToMinutes(candidate.startTime);
  if (startMin === null) return [];
  const endMin = timeToMinutes(candidate.endTime) ?? startMin + 30;
  if (endMin <= startMin) return [];

  const conflicts: TimeConflict[] = [];

  // Check tasks on the same date
  for (const t of tasks) {
    if (t.id === candidate.id || t.completed || t.dueDate !== candidate.dueDate) continue;
    const tStart = timeToMinutes(t.startTime);
    if (tStart === null) continue;
    const tEnd = timeToMinutes(t.endTime) ?? tStart + 30;
    if (startMin < tEnd && endMin > tStart) {
      conflicts.push({
        source: 'task',
        title: t.title,
        startTime: t.startTime!,
        endTime: t.endTime ?? '',
      });
    }
  }

  // Check routines active on that weekday
  const [y, m, d] = candidate.dueDate.split('-').map(Number);
  const weekday = new Date(y, m - 1, d).getDay();
  for (const r of routines) {
    if (r.repeatType !== 'daily' && !r.repeatDays.includes(weekday)) continue;
    const rStart = timeToMinutes(r.startTime);
    const rEnd = timeToMinutes(r.endTime);
    if (rStart === null || rEnd === null) continue;
    if (startMin < rEnd && endMin > rStart) {
      conflicts.push({
        source: 'routine',
        title: r.title,
        startTime: r.startTime,
        endTime: r.endTime,
      });
    }
  }

  return conflicts;
}

export function calculateAvailableFreeMinutes(
  dateISO: string,
  tasks: Task[],
  routines: RoutineItem[],
  settings: UserSettings
): number {
  const wakeMin = timeToMinutes(settings.wakeUpTime) ?? 6 * 60 + 30;
  let sleepMin = timeToMinutes(settings.sleepTime) ?? 22 * 60 + 30;
  if (sleepMin <= wakeMin) sleepMin += 24 * 60;

  const totalWaking = Math.max(0, sleepMin - wakeMin);

  // Merge intervals for scheduled tasks & routines on dateISO
  const intervals: [number, number][] = [];

  for (const t of tasks) {
    if (t.dueDate !== dateISO || t.completed) continue;
    const s = timeToMinutes(t.startTime);
    if (s === null) continue;
    const e = timeToMinutes(t.endTime) ?? s + 30;
    if (e > s) intervals.push([Math.max(s, wakeMin), Math.min(e, sleepMin)]);
  }

  const [y, m, d] = dateISO.split('-').map(Number);
  const weekday = new Date(y, m - 1, d).getDay();
  for (const r of routines) {
    if (r.repeatType !== 'daily' && !r.repeatDays.includes(weekday)) continue;
    const s = timeToMinutes(r.startTime);
    const e = timeToMinutes(r.endTime);
    if (s !== null && e !== null && e > s) {
      intervals.push([Math.max(s, wakeMin), Math.min(e, sleepMin)]);
    }
  }

  const valid = intervals.filter(([s, e]) => e > s).sort((a, b) => a[0] - b[0]);
  let busy = 0;
  let curStart = -1;
  let curEnd = -1;
  for (const [s, e] of valid) {
    if (s > curEnd) {
      if (curEnd > curStart) busy += curEnd - curStart;
      curStart = s;
      curEnd = e;
    } else {
      curEnd = Math.max(curEnd, e);
    }
  }
  if (curEnd > curStart) busy += curEnd - curStart;

  return Math.max(0, totalWaking - busy);
}

export function formatDurationMinutes(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function isTaskUrgent(task: Task): boolean {
  if (typeof task.urgent === 'boolean') return task.urgent;
  return task.priority === 'high' || task.dueDate <= getTodayISO();
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressText: string;
}

export interface WeeklyChallenge {
  id: string;
  title: string;
  current: number;
  target: number;
  xpReward: number;
}

export function computeGamification(data: {
  tasks: Task[];
  habits: Habit[];
  focusSessions: FocusSession[];
  journalEntries: JournalEntry[];
  goals: LongTermGoal[];
}) {
  const completedTasks = data.tasks.filter((t) => t.completed);
  const highPriorityDone = completedTasks.filter((t) => t.priority === 'high').length;
  const habitCheckIns = data.habits.reduce((sum, h) => sum + h.completedDates.length, 0);
  const bestStreak = Math.max(0, ...data.habits.map((h) => calculateStreak(h.completedDates)));
  const longestStreakAll = Math.max(
    0,
    ...data.habits.map((h) => calculateLongestStreak(h.completedDates))
  );
  const focusCount = data.focusSessions.filter((s) => s.mode === 'focus').length;
  const focusMinutes = data.focusSessions
    .filter((s) => s.mode === 'focus')
    .reduce((sum, s) => sum + s.durationMinutes, 0);
  const completedGoals = data.goals.filter((g) => g.completed).length;
  const completedMilestones = data.goals.reduce(
    (sum, g) => sum + g.milestones.filter((m) => m.completed).length,
    0
  );

  // Weekly window (last 7 days including today)
  const today = getTodayISO();
  const weekStart = addDaysISO(today, -6);
  const weekTasks = completedTasks.filter(
    (t) => t.dueDate >= weekStart && t.dueDate <= today
  ).length;
  const weekHabits = data.habits.reduce(
    (sum, h) =>
      sum + h.completedDates.filter((d) => d >= weekStart && d <= today).length,
    0
  );
  const weekFocus = data.focusSessions.filter(
    (s) => s.mode === 'focus' && s.date >= weekStart && s.date <= today
  ).length;

  const challenges: WeeklyChallenge[] = [
    {
      id: 'wk-tasks',
      title: 'Complete 15 tasks this week',
      current: Math.min(15, weekTasks),
      target: 15,
      xpReward: 150,
    },
    {
      id: 'wk-habits',
      title: 'Log 10 habit check-ins this week',
      current: Math.min(10, weekHabits),
      target: 10,
      xpReward: 120,
    },
    {
      id: 'wk-focus',
      title: 'Finish 4 focus sprints this week',
      current: Math.min(4, weekFocus),
      target: 4,
      xpReward: 100,
    },
  ];

  const challengeBonusXP = challenges.reduce(
    (sum, c) => sum + (c.current >= c.target ? c.xpReward : 0),
    0
  );

  const totalXP =
    completedTasks.length * 20 +
    highPriorityDone * 10 +
    habitCheckIns * 15 +
    focusCount * 25 +
    data.journalEntries.length * 20 +
    completedMilestones * 25 +
    completedGoals * 100 +
    challengeBonusXP;

  const xpPerLevel = 250;
  const level = Math.floor(totalXP / xpPerLevel) + 1;
  const currentLevelXP = totalXP % xpPerLevel;
  const levelPct = Math.round((currentLevelXP / xpPerLevel) * 100);

  const levelTitles = [
    'Focus Initiate',
    'Routine Builder',
    'Habit Apprentice',
    'Time Architect',
    'Momentum Maker',
    'Deep Work Specialist',
    'Consistency Guardian',
    'Flow Strategist',
    'Productivity Master',
    'DayFlow Legend',
  ];
  const levelTitle = levelTitles[Math.min(level - 1, levelTitles.length - 1)];

  const badges: AchievementBadge[] = [
    {
      id: 'first-task',
      title: 'First Step',
      description: 'Complete your first task',
      unlocked: completedTasks.length >= 1,
      progressText: `${Math.min(1, completedTasks.length)}/1 task`,
    },
    {
      id: 'task-10',
      title: 'Task Finisher',
      description: 'Complete 10 tasks',
      unlocked: completedTasks.length >= 10,
      progressText: `${Math.min(10, completedTasks.length)}/10 tasks`,
    },
    {
      id: 'task-50',
      title: 'Execution Machine',
      description: 'Complete 50 tasks',
      unlocked: completedTasks.length >= 50,
      progressText: `${Math.min(50, completedTasks.length)}/50 tasks`,
    },
    {
      id: 'streak-3',
      title: '3-Day Streak',
      description: 'Reach a 3-day habit streak',
      unlocked: longestStreakAll >= 3,
      progressText: `${Math.min(3, longestStreakAll)}/3 days`,
    },
    {
      id: 'streak-7',
      title: '7-Day Streak',
      description: 'Reach a 7-day habit streak',
      unlocked: longestStreakAll >= 7,
      progressText: `${Math.min(7, longestStreakAll)}/7 days`,
    },
    {
      id: 'streak-30',
      title: '30-Day Streak',
      description: 'Reach a 30-day habit streak',
      unlocked: longestStreakAll >= 30,
      progressText: `${Math.min(30, longestStreakAll)}/30 days`,
    },
    {
      id: 'consistency-champ',
      title: 'Consistency Champion',
      description: 'Log 25 total habit check-ins',
      unlocked: habitCheckIns >= 25,
      progressText: `${Math.min(25, habitCheckIns)}/25 check-ins`,
    },
    {
      id: 'early-bird',
      title: 'Early Bird',
      description: 'Complete a task before 8:00 AM',
      unlocked: completedTasks.some((t) => t.startTime && t.startTime < '08:00'),
      progressText: completedTasks.some((t) => t.startTime && t.startTime < '08:00')
        ? 'Unlocked'
        : '0/1 early task',
    },
    {
      id: 'focus-60',
      title: 'Deep Worker',
      description: 'Log 60 minutes of focus time',
      unlocked: focusMinutes >= 60,
      progressText: `${Math.min(60, focusMinutes)}/60 mins`,
    },
    {
      id: 'journal-5',
      title: 'Mindful Reflector',
      description: 'Write 5 daily journal entries',
      unlocked: data.journalEntries.length >= 5,
      progressText: `${Math.min(5, data.journalEntries.length)}/5 entries`,
    },
    {
      id: 'goal-1',
      title: 'Goal Crusher',
      description: 'Complete a long-term goal',
      unlocked: completedGoals >= 1,
      progressText: `${Math.min(1, completedGoals)}/1 goal`,
    },
  ];

  return {
    totalXP,
    level,
    levelTitle,
    currentLevelXP,
    xpPerLevel,
    levelPct,
    badges,
    challenges,
    bestStreak,
  };
}

export function minutesToHHMM(totalMinutes: number): string {
  const clamped = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function computeDailyProductivityScore(params: {
  dateISO: string;
  tasks: Task[];
  habits: Habit[];
  routines: RoutineItem[];
  focusSessions: FocusSession[];
}): number {
  const { dateISO, tasks, habits, routines, focusSessions } = params;
  const dayTasks = tasks.filter((t) => t.dueDate === dateISO);
  const taskRatio =
    dayTasks.length > 0
      ? dayTasks.filter((t) => t.completed).length / dayTasks.length
      : 0;

  const habitRatio =
    habits.length > 0
      ? habits.filter((h) => h.completedDates.includes(dateISO)).length / habits.length
      : 0;

  const [y, m, d] = dateISO.split('-').map(Number);
  const weekday = new Date(y, m - 1, d).getDay();
  const dayRoutines = routines.filter(
    (r) => r.repeatType === 'daily' || r.repeatDays.includes(weekday)
  );
  const routineRatio =
    dayRoutines.length > 0
      ? dayRoutines.filter((r) => r.completedDates.includes(dateISO)).length /
        dayRoutines.length
      : 0;

  const focusMins = focusSessions
    .filter((s) => s.date === dateISO && s.mode === 'focus')
    .reduce((sum, s) => sum + s.durationMinutes, 0);
  const focusRatio = Math.min(1, focusMins / 50); // 50 mins = full focus score

  const weights =
    (dayTasks.length > 0 ? 0.45 : 0) +
    (habits.length > 0 ? 0.25 : 0) +
    (dayRoutines.length > 0 ? 0.15 : 0) +
    0.15;

  if (weights === 0) return 0;

  const raw =
    (dayTasks.length > 0 ? taskRatio * 0.45 : 0) +
    (habits.length > 0 ? habitRatio * 0.25 : 0) +
    (dayRoutines.length > 0 ? routineRatio * 0.15 : 0) +
    focusRatio * 0.15;

  return Math.min(100, Math.round((raw / weights) * 100));
}

export interface PlannedSlot {
  task: Task;
  startTime: string;
  endTime: string;
}

export function planMyDaySlots(params: {
  dateISO: string;
  tasks: Task[];
  routines: RoutineItem[];
  settings: UserSettings;
}): PlannedSlot[] {
  const { dateISO, tasks, routines, settings } = params;
  const workStart = timeToMinutes(settings.workStartTime) ?? 9 * 60;
  const workEnd = timeToMinutes(settings.workEndTime) ?? 18 * 60;
  if (workEnd <= workStart) return [];

  // Collect busy intervals from existing scheduled tasks + routines
  const busy: [number, number][] = [];

  for (const t of tasks) {
    if (t.dueDate !== dateISO || t.completed || !t.startTime) continue;
    const s = timeToMinutes(t.startTime);
    if (s === null) continue;
    const e = timeToMinutes(t.endTime) ?? s + (t.estimatedMinutes ?? 30);
    if (e > s) busy.push([s, e]);
  }

  const [y, m, d] = dateISO.split('-').map(Number);
  const weekday = new Date(y, m - 1, d).getDay();
  for (const r of routines) {
    if (r.repeatType !== 'daily' && !r.repeatDays.includes(weekday)) continue;
    const s = timeToMinutes(r.startTime);
    const e = timeToMinutes(r.endTime);
    if (s !== null && e !== null && e > s) busy.push([s, e]);
  }

  busy.sort((a, b) => a[0] - b[0]);

  // Build free gaps inside [workStart, workEnd]
  const freeGaps: [number, number][] = [];
  let cursor = workStart;
  for (const [bs, be] of busy) {
    if (be <= cursor) continue;
    if (bs > cursor) {
      freeGaps.push([cursor, Math.min(bs, workEnd)]);
    }
    cursor = Math.max(cursor, be);
    if (cursor >= workEnd) break;
  }
  if (cursor < workEnd) {
    freeGaps.push([cursor, workEnd]);
  }

  // Unscheduled pending tasks for dateISO, sorted by priority + importance
  const pWeight = { high: 0, medium: 1, low: 2 };
  const unscheduled = tasks
    .filter((t) => t.dueDate === dateISO && !t.completed && !t.startTime)
    .sort((a, b) => {
      if (a.important !== b.important) return a.important ? -1 : 1;
      return pWeight[a.priority] - pWeight[b.priority];
    });

  const planned: PlannedSlot[] = [];
  const gapCopy = freeGaps.map((g) => [...g] as [number, number]);

  for (const task of unscheduled) {
    const duration = Math.max(15, task.estimatedMinutes ?? 30);
    for (let i = 0; i < gapCopy.length; i++) {
      const [gs, ge] = gapCopy[i];
      if (ge - gs >= duration) {
        const startMin = gs;
        const endMin = gs + duration;
        planned.push({
          task,
          startTime: minutesToHHMM(startMin),
          endTime: minutesToHHMM(endMin),
        });
        // Leave a 10-minute breathing buffer after scheduled task
        gapCopy[i][0] = endMin + 10;
        break;
      }
    }
  }

  return planned;
}
