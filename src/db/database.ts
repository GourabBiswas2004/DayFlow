import Dexie, { Table } from 'dexie';
import {
  BackupSnapshot,
  DailyReview,
  FocusSession,
  Habit,
  JournalEntry,
  LongTermGoal,
  RoutineItem,
  Task,
  UserSettings,
} from '../types';
import { addDaysISO, generateId, getTodayISO } from '../utils/dateUtils';

export class DayFlowDatabase extends Dexie {
  tasks!: Table<Task, string>;
  routines!: Table<RoutineItem, string>;
  habits!: Table<Habit, string>;
  focusSessions!: Table<FocusSession, string>;
  settings!: Table<UserSettings, string>;
  journalEntries!: Table<JournalEntry, string>;
  goals!: Table<LongTermGoal, string>;
  backups!: Table<BackupSnapshot, string>;
  dailyReviews!: Table<DailyReview, string>;

  constructor() {
    super('DayFlowDB');
    this.version(1).stores({
      tasks: 'id, dueDate, priority, category, completed, important, createdAt',
      routines: 'id, startTime, category, createdAt',
      habits: 'id, category, frequency, createdAt',
      focusSessions: 'id, date, mode, completedAt',
      settings: 'id',
    });

    this.version(2).stores({
      tasks: 'id, dueDate, priority, category, completed, important, goalId, createdAt',
      routines: 'id, startTime, category, createdAt',
      habits: 'id, category, frequency, createdAt',
      focusSessions: 'id, date, mode, completedAt',
      settings: 'id',
      journalEntries: 'id, date, mood, createdAt',
      goals: 'id, deadline, category, completed, createdAt',
      backups: 'id, createdAt',
    });

    this.version(3).stores({
      tasks: 'id, dueDate, priority, category, completed, important, goalId, order, createdAt',
      routines: 'id, startTime, category, createdAt',
      habits: 'id, category, frequency, createdAt',
      focusSessions: 'id, date, mode, completedAt',
      settings: 'id',
      journalEntries: 'id, date, mood, createdAt',
      goals: 'id, deadline, category, completed, createdAt',
      backups: 'id, createdAt',
      dailyReviews: 'id, date, createdAt',
    });
  }
}

export const db = new DayFlowDatabase();

export const DEFAULT_SETTINGS: UserSettings = {
  id: 'settings',
  userName: 'Friend',
  age: undefined,
  profession: '',
  wakeUpTime: '06:30',
  sleepTime: '22:30',
  workStartTime: '09:00',
  workEndTime: '18:00',
  dailyReviewTime: '20:00',
  pomodoroDuration: 25,
  animationsEnabled: true,
  accentColor: '#8B7CFF',
  notificationsEnabled: true,
  soundEnabled: true,
  onboarded: false,
};

export async function ensureSettings(): Promise<UserSettings> {
  const existing = await db.settings.get('settings');
  if (existing) {
    return { ...DEFAULT_SETTINGS, ...existing };
  }
  await db.settings.put(DEFAULT_SETTINGS);
  return DEFAULT_SETTINGS;
}

export async function seedSampleData(): Promise<void> {
  const today = getTodayISO();
  const tomorrow = addDaysISO(today, 1);
  const now = new Date().toISOString();

  const sampleTasks: Task[] = [
    {
      id: generateId(),
      title: 'Wake up early & make the bed',
      description: 'Start the morning with a quick win and fresh air.',
      dueDate: today,
      startTime: '06:30',
      endTime: '06:45',
      estimatedMinutes: 15,
      priority: 'medium',
      status: 'pending',
      order: 0,
      category: 'Personal',
      completed: false,
      important: false,
      urgent: false,
      reminder: true,
      recurring: 'daily',
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Drink 2.5L of water throughout the day',
      description: 'Start with a full glass right after waking up.',
      dueDate: today,
      startTime: '07:00',
      endTime: '07:15',
      estimatedMinutes: 15,
      priority: 'medium',
      status: 'pending',
      order: 1,
      category: 'Health',
      completed: false,
      important: false,
      urgent: false,
      reminder: true,
      recurring: 'daily',
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Eat a balanced breakfast',
      description: 'Fuel up with protein, fruit, and hydration.',
      dueDate: today,
      startTime: '07:45',
      endTime: '08:15',
      estimatedMinutes: 30,
      priority: 'low',
      status: 'pending',
      order: 2,
      category: 'Health',
      completed: false,
      important: false,
      urgent: false,
      reminder: false,
      recurring: 'daily',
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Review daily priorities & plan top 3 goals',
      description: 'Identify the highest-leverage work for today before checking messages.',
      dueDate: today,
      startTime: '09:00',
      endTime: '09:30',
      estimatedMinutes: 30,
      priority: 'high',
      status: 'pending',
      order: 3,
      category: 'Work',
      completed: false,
      important: true,
      urgent: true,
      reminder: true,
      recurring: 'daily',
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Deep work sprint (90 mins)',
      description: 'Focus session with notifications muted.',
      dueDate: today,
      startTime: '10:30',
      endTime: '12:00',
      estimatedMinutes: 90,
      priority: 'high',
      status: 'pending',
      order: 4,
      category: 'Work',
      completed: false,
      important: true,
      urgent: false,
      reminder: false,
      recurring: 'none',
      createdAt: now,
    },
    {
      id: generateId(),
      title: '30-minute afternoon walk',
      description: 'Step outside for fresh air and sunlight.',
      dueDate: today,
      startTime: '16:30',
      endTime: '17:00',
      estimatedMinutes: 30,
      priority: 'medium',
      status: 'pending',
      order: 5,
      category: 'Health',
      completed: false,
      important: false,
      urgent: false,
      reminder: false,
      recurring: 'daily',
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Wind down & prepare for sleep',
      description: 'Put screens away 30 minutes before bed.',
      dueDate: today,
      startTime: '22:00',
      endTime: '22:30',
      estimatedMinutes: 30,
      priority: 'low',
      status: 'pending',
      order: 6,
      category: 'Personal',
      completed: false,
      important: false,
      urgent: false,
      reminder: false,
      recurring: 'daily',
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Prepare tomorrow’s study notes',
      description: 'Organize key takeaways and flashcard prompts.',
      dueDate: tomorrow,
      startTime: '18:00',
      endTime: '18:45',
      estimatedMinutes: 45,
      priority: 'low',
      status: 'pending',
      order: 7,
      category: 'Study',
      completed: false,
      important: false,
      urgent: false,
      reminder: false,
      recurring: 'none',
      createdAt: now,
    },
  ];

  const sampleRoutines: RoutineItem[] = [
    {
      id: generateId(),
      title: 'Wake Up & Hydrate',
      description: 'Drink a glass of water and get natural light.',
      startTime: '06:00',
      endTime: '06:30',
      category: 'Wellness',
      repeatType: 'daily',
      repeatDays: [0, 1, 2, 3, 4, 5, 6],
      completedDates: [],
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Morning Exercise',
      description: 'Strength training or mobility flow.',
      startTime: '06:30',
      endTime: '07:30',
      category: 'Fitness',
      repeatType: 'daily',
      repeatDays: [0, 1, 2, 3, 4, 5, 6],
      completedDates: [],
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Healthy Breakfast',
      description: 'Balanced protein and slow carbs.',
      startTime: '07:30',
      endTime: '08:15',
      category: 'Meals',
      repeatType: 'daily',
      repeatDays: [0, 1, 2, 3, 4, 5, 6],
      completedDates: [],
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Study / Deep Work',
      description: 'Core focus block for primary projects.',
      startTime: '09:00',
      endTime: '12:00',
      category: 'Work & Study',
      repeatType: 'custom',
      repeatDays: [1, 2, 3, 4, 5],
      completedDates: [],
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Lunch & Recharge',
      description: 'Step away from screens while eating.',
      startTime: '13:00',
      endTime: '14:00',
      category: 'Meals',
      repeatType: 'daily',
      repeatDays: [0, 1, 2, 3, 4, 5, 6],
      completedDates: [],
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Skill Development',
      description: 'Practice coding, reading, or creative craft.',
      startTime: '17:00',
      endTime: '18:30',
      category: 'Work & Study',
      repeatType: 'daily',
      repeatDays: [0, 1, 2, 3, 4, 5, 6],
      completedDates: [],
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Personal Time & Unwind',
      description: 'Journal, family time, or light reading.',
      startTime: '20:00',
      endTime: '21:30',
      category: 'Personal',
      repeatType: 'daily',
      repeatDays: [0, 1, 2, 3, 4, 5, 6],
      completedDates: [],
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Sleep',
      description: 'Screens off for restorative rest.',
      startTime: '22:30',
      endTime: '23:30',
      category: 'Rest',
      repeatType: 'daily',
      repeatDays: [0, 1, 2, 3, 4, 5, 6],
      completedDates: [],
      createdAt: now,
    },
  ];

  const sampleHabits: Habit[] = [
    {
      id: generateId(),
      title: 'Drink 2.5L Water',
      description: 'Stay hydrated throughout the day.',
      category: 'Health',
      frequency: 'daily',
      targetPerWeek: 7,
      color: '#38BDF8',
      completedDates: [addDaysISO(today, -2), addDaysISO(today, -1)],
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Read 20 Pages',
      description: 'Non-fiction or classic literature.',
      category: 'Learning',
      frequency: 'daily',
      targetPerWeek: 7,
      color: '#8B7CFF',
      completedDates: [addDaysISO(today, -1)],
      createdAt: now,
    },
    {
      id: generateId(),
      title: '10-Min Meditation',
      description: 'Mindful breathing and clarity.',
      category: 'Mindfulness',
      frequency: 'daily',
      targetPerWeek: 7,
      color: '#22C55E',
      completedDates: [addDaysISO(today, -3), addDaysISO(today, -2), addDaysISO(today, -1)],
      createdAt: now,
    },
  ];

  await db.transaction('rw', db.tasks, db.routines, db.habits, async () => {
    await db.tasks.bulkPut(sampleTasks);
    await db.routines.bulkPut(sampleRoutines);
    await db.habits.bulkPut(sampleHabits);
  });
}

export async function addDailyEssentialTasks(): Promise<number> {
  const today = getTodayISO();
  const now = new Date().toISOString();
  const existingToday = await db.tasks.where('dueDate').equals(today).toArray();
  const existingTitles = new Set(existingToday.map((t) => t.title.toLowerCase()));

  const essentials: Omit<Task, 'id' | 'createdAt'>[] = [
    {
      title: 'Wake up early & make the bed',
      description: 'Start the morning with a quick win and fresh air.',
      dueDate: today,
      startTime: '06:30',
      endTime: '06:45',
      estimatedMinutes: 15,
      priority: 'medium',
      status: 'pending',
      category: 'Personal',
      completed: false,
      important: false,
      urgent: false,
      reminder: true,
      recurring: 'daily',
    },
    {
      title: 'Drink 2.5L of water throughout the day',
      description: 'Start with a full glass right after waking up.',
      dueDate: today,
      startTime: '07:00',
      endTime: '07:15',
      estimatedMinutes: 15,
      priority: 'medium',
      status: 'pending',
      category: 'Health',
      completed: false,
      important: false,
      urgent: false,
      reminder: true,
      recurring: 'daily',
    },
    {
      title: 'Eat a balanced breakfast',
      description: 'Fuel up with protein, fruit, and hydration.',
      dueDate: today,
      startTime: '07:45',
      endTime: '08:15',
      estimatedMinutes: 30,
      priority: 'low',
      status: 'pending',
      category: 'Health',
      completed: false,
      important: false,
      urgent: false,
      reminder: false,
      recurring: 'daily',
    },
    {
      title: 'Playing & outdoor recreation',
      description: 'Take time to play sports, games, or unwind outdoors.',
      dueDate: today,
      startTime: '17:30',
      endTime: '18:30',
      estimatedMinutes: 60,
      priority: 'low',
      status: 'pending',
      category: 'Personal',
      completed: false,
      important: false,
      urgent: false,
      reminder: false,
      recurring: 'daily',
    },
    {
      title: '30-minute afternoon walk',
      description: 'Step outside for fresh air and sunlight.',
      dueDate: today,
      startTime: '16:30',
      endTime: '17:00',
      estimatedMinutes: 30,
      priority: 'medium',
      status: 'pending',
      category: 'Health',
      completed: false,
      important: false,
      urgent: false,
      reminder: false,
      recurring: 'daily',
    },
    {
      title: 'Wind down & prepare for sleep',
      description: 'Put screens away 30 minutes before bed.',
      dueDate: today,
      startTime: '22:00',
      endTime: '22:30',
      estimatedMinutes: 30,
      priority: 'low',
      status: 'pending',
      category: 'Personal',
      completed: false,
      important: false,
      urgent: false,
      reminder: false,
      recurring: 'daily',
    },
  ];

  const toInsert: Task[] = essentials
    .filter((item) => !existingTitles.has(item.title.toLowerCase()))
    .map((item) => ({
      ...item,
      id: generateId(),
      createdAt: now,
    }));

  if (toInsert.length > 0) {
    await db.tasks.bulkPut(toInsert);
  }
  return toInsert.length;
}

export interface ExportPayload {
  version: string;
  exportedAt: string;
  tasks: Task[];
  routines: RoutineItem[];
  habits: Habit[];
  focusSessions: FocusSession[];
  journalEntries?: JournalEntry[];
  goals?: LongTermGoal[];
  dailyReviews?: DailyReview[];
  settings: UserSettings;
}

export async function exportAllData(): Promise<ExportPayload> {
  const [
    tasks,
    routines,
    habits,
    focusSessions,
    journalEntries,
    goals,
    dailyReviews,
    settings,
  ] = await Promise.all([
    db.tasks.toArray(),
    db.routines.toArray(),
    db.habits.toArray(),
    db.focusSessions.toArray(),
    db.journalEntries.toArray(),
    db.goals.toArray(),
    db.dailyReviews.toArray(),
    ensureSettings(),
  ]);

  return {
    version: '2.0.0',
    exportedAt: new Date().toISOString(),
    tasks,
    routines,
    habits,
    focusSessions,
    journalEntries,
    goals,
    dailyReviews,
    settings,
  };
}

export async function createLocalSnapshot(label = 'Auto Backup'): Promise<BackupSnapshot> {
  const payload = await exportAllData();
  const snapshot: BackupSnapshot = {
    id: generateId(),
    createdAt: new Date().toISOString(),
    label,
    summary: {
      tasks: payload.tasks.length,
      habits: payload.habits.length,
      goals: payload.goals?.length ?? 0,
      journals: payload.journalEntries?.length ?? 0,
    },
    payload: JSON.stringify(payload),
  };

  await db.backups.put(snapshot);

  const all = await db.backups.orderBy('createdAt').reverse().toArray();
  if (all.length > 5) {
    const toDelete = all.slice(5).map((b) => b.id);
    await db.backups.bulkDelete(toDelete);
  }

  return snapshot;
}

export async function importAllData(payload: ExportPayload): Promise<void> {
  if (
    !payload ||
    !Array.isArray(payload.tasks) ||
    !Array.isArray(payload.routines) ||
    !Array.isArray(payload.habits)
  ) {
    throw new Error('Invalid DayFlow backup file format.');
  }

  await db.transaction(
    'rw',
    [
      db.tasks,
      db.routines,
      db.habits,
      db.focusSessions,
      db.journalEntries,
      db.goals,
      db.dailyReviews,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.tasks.clear(),
        db.routines.clear(),
        db.habits.clear(),
        db.focusSessions.clear(),
        db.journalEntries.clear(),
        db.goals.clear(),
        db.dailyReviews.clear(),
      ]);

      if (payload.tasks.length) await db.tasks.bulkPut(payload.tasks);
      if (payload.routines.length) await db.routines.bulkPut(payload.routines);
      if (payload.habits.length) await db.habits.bulkPut(payload.habits);
      if (Array.isArray(payload.focusSessions) && payload.focusSessions.length) {
        await db.focusSessions.bulkPut(payload.focusSessions);
      }
      if (Array.isArray(payload.journalEntries) && payload.journalEntries.length) {
        await db.journalEntries.bulkPut(payload.journalEntries);
      }
      if (Array.isArray(payload.goals) && payload.goals.length) {
        await db.goals.bulkPut(payload.goals);
      }
      if (Array.isArray(payload.dailyReviews) && payload.dailyReviews.length) {
        await db.dailyReviews.bulkPut(payload.dailyReviews);
      }
      if (payload.settings) {
        await db.settings.put({
          ...DEFAULT_SETTINGS,
          ...payload.settings,
          id: 'settings',
          onboarded: true,
        });
      }
    }
  );
}

export async function resetAllData(): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.tasks,
      db.routines,
      db.habits,
      db.focusSessions,
      db.journalEntries,
      db.goals,
      db.dailyReviews,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.tasks.clear(),
        db.routines.clear(),
        db.habits.clear(),
        db.focusSessions.clear(),
        db.journalEntries.clear(),
        db.goals.clear(),
        db.dailyReviews.clear(),
        db.settings.put({ ...DEFAULT_SETTINGS, onboarded: true }),
      ]);
    }
  );
}
