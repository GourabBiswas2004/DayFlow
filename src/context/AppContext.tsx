import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  createLocalSnapshot,
  db,
  DEFAULT_SETTINGS,
  ensureSettings,
  importAllData,
} from '../db/database';
import {
  ACCENT_COLORS,
  BackupSnapshot,
  DailyReview,
  FocusSession,
  Habit,
  JournalEntry,
  LongTermGoal,
  NavPage,
  RoutineItem,
  Task,
  ToastMessage,
  UserSettings,
} from '../types';
import {
  generateId,
  getMotivationalThought,
  getNextRecurringDate,
  getTodayISO,
} from '../utils/dateUtils';
import { playChime } from '../utils/sound';

export type FocusTimerMode = 'focus' | 'shortBreak' | 'longBreak' | 'custom';

interface AppContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  tasks: Task[];
  routines: RoutineItem[];
  habits: Habit[];
  focusSessions: FocusSession[];
  journalEntries: JournalEntry[];
  goals: LongTermGoal[];
  backups: BackupSnapshot[];
  dailyReviews: DailyReview[];
  settings: UserSettings;
  isLoading: boolean;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  // Task actions
  addTask: (
    task: Omit<Task, 'id' | 'createdAt' | 'completed' | 'completedAt'>
  ) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  toggleTaskCompletion: (task: Task) => Promise<void>;
  toggleTaskImportant: (task: Task) => Promise<void>;
  rescheduleTask: (task: Task, newDateISO: string) => Promise<void>;
  bulkRescheduleTasks: (tasksToMove: Task[], newDateISO: string) => Promise<void>;
  reorderTasks: (orderedIds: string[]) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  // Routine actions
  addRoutine: (
    routine: Omit<RoutineItem, 'id' | 'createdAt' | 'completedDates'>
  ) => Promise<void>;
  updateRoutine: (id: string, updates: Partial<RoutineItem>) => Promise<void>;
  toggleRoutineForDate: (routine: RoutineItem, dateISO?: string) => Promise<void>;
  deleteRoutine: (id: string) => Promise<void>;
  // Habit actions
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'completedDates'>) => Promise<void>;
  updateHabit: (id: string, updates: Partial<Habit>) => Promise<void>;
  toggleHabitForDate: (habit: Habit, dateISO?: string) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  // Focus 2.0 persistent timer
  focusMode: FocusTimerMode;
  focusSecondsLeft: number;
  focusTotalSeconds: number;
  focusIsRunning: boolean;
  focusCustomMinutes: number;
  focusSelectedTaskId: string;
  setFocusSelectedTaskId: (id: string) => void;
  startFocusTimer: () => void;
  pauseFocusTimer: () => void;
  resetFocusTimer: () => void;
  switchFocusMode: (mode: FocusTimerMode) => void;
  setFocusCustomDuration: (minutes: number) => void;
  // Journal actions
  saveJournalEntry: (
    entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
  deleteJournalEntry: (id: string) => Promise<void>;
  // Daily Review actions
  saveDailyReview: (
    review: Omit<DailyReview, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
  dailyReviewOpen: boolean;
  setDailyReviewOpen: React.Dispatch<React.SetStateAction<boolean>>;
  // Goal actions
  addGoal: (
    goal: Omit<LongTermGoal, 'id' | 'createdAt' | 'completed'>
  ) => Promise<void>;
  updateGoal: (id: string, updates: Partial<LongTermGoal>) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  // Backup actions
  createBackupNow: (label?: string) => Promise<void>;
  restoreBackup: (snapshot: BackupSnapshot) => Promise<void>;
  // Settings actions
  updateSettings: (updates: Partial<UserSettings>) => Promise<void>;
  // Modals
  openTaskModal: (prefill?: Partial<Task>) => void;
  taskModalState: { open: boolean; prefill?: Partial<Task>; editingTask?: Task };
  setTaskModalState: React.Dispatch<
    React.SetStateAction<{ open: boolean; prefill?: Partial<Task>; editingTask?: Task }>
  >;
  quickCaptureOpen: boolean;
  setQuickCaptureOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [settingsReady, setSettingsReady] = useState(false);
  const [quickCaptureOpen, setQuickCaptureOpen] = useState(false);
  const [dailyReviewOpen, setDailyReviewOpen] = useState(false);
  const [taskModalState, setTaskModalState] = useState<{
    open: boolean;
    prefill?: Partial<Task>;
    editingTask?: Task;
  }>({ open: false });

  useEffect(() => {
    ensureSettings().then(() => setSettingsReady(true));
  }, []);

  const tasks = useLiveQuery(() => db.tasks.toArray(), [], []);
  const routines = useLiveQuery(() => db.routines.orderBy('startTime').toArray(), [], []);
  const habits = useLiveQuery(() => db.habits.orderBy('createdAt').toArray(), [], []);
  const focusSessions = useLiveQuery(() => db.focusSessions.toArray(), [], []);
  const journalEntries = useLiveQuery(
    () => db.journalEntries.orderBy('date').reverse().toArray(),
    [],
    []
  );
  const goals = useLiveQuery(() => db.goals.orderBy('deadline').toArray(), [], []);
  const backups = useLiveQuery(
    () => db.backups.orderBy('createdAt').reverse().toArray(),
    [],
    []
  );
  const dailyReviews = useLiveQuery(
    () => db.dailyReviews.orderBy('date').reverse().toArray(),
    [],
    []
  );
  const settingsRecord = useLiveQuery(() => db.settings.get('settings'), []);
  const settings = settingsRecord
    ? { ...DEFAULT_SETTINGS, ...settingsRecord }
    : DEFAULT_SETTINGS;

  // Apply accent color & animation preference
  useEffect(() => {
    const colorObj =
      ACCENT_COLORS.find((c) => c.value === settings.accentColor) ?? ACCENT_COLORS[0];
    document.documentElement.style.setProperty('--accent', colorObj.value);
    document.documentElement.style.setProperty('--accent-hover', colorObj.hover);
    const hex = colorObj.value.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    document.documentElement.style.setProperty(
      '--accent-soft',
      `rgba(${r}, ${g}, ${b}, 0.14)`
    );

    if (settings.animationsEnabled) {
      document.documentElement.classList.remove('no-animations');
    } else {
      document.documentElement.classList.add('no-animations');
    }
  }, [settings.accentColor, settings.animationsEnabled]);

  // Global Quick Capture keyboard shortcut (Ctrl+K / Cmd+K)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickCaptureOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastMessage['type'] = 'success') => {
      const id = generateId();
      setToasts((prev) => [...prev.slice(-1), { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2400);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Roll over completed recurring tasks when a new day arrives
  const rolloverDoneRef = useRef<string | null>(null);
  useEffect(() => {
    if (!settingsReady || tasks.length === 0) return;
    const todayISO = getTodayISO();
    if (rolloverDoneRef.current === todayISO) return;
    rolloverDoneRef.current = todayISO;

    const toReopen = tasks.filter(
      (t) => t.completed && t.recurring !== 'none' && t.dueDate < todayISO
    );
    if (toReopen.length === 0) return;

    db.transaction('rw', db.tasks, async () => {
      for (const task of toReopen) {
        let nextDate = getNextRecurringDate(task.dueDate, task.recurring);
        while (nextDate && nextDate < todayISO) {
          nextDate = getNextRecurringDate(nextDate, task.recurring);
        }
        if (nextDate) {
          await db.tasks.update(task.id, {
            dueDate: nextDate,
            completed: false,
            status: 'pending',
            completedAt: undefined,
          });
        }
      }
    });
  }, [settingsReady, tasks]);

  // ---------- Persistent Pomodoro 2.0 Timer (wall-clock accurate) ----------
  const [focusMode, setFocusMode] = useState<FocusTimerMode>('focus');
  const [focusCustomMinutes, setFocusCustomMinutes] = useState(45);
  const [focusSecondsLeft, setFocusSecondsLeft] = useState(
    (settings.pomodoroDuration || 25) * 60
  );
  const [focusIsRunning, setFocusIsRunning] = useState(false);
  const [focusSelectedTaskId, setFocusSelectedTaskId] = useState('');
  const targetEndTimeRef = useRef<number | null>(null);

  const getModeDurationMinutes = useCallback(
    (m: FocusTimerMode, customMin = focusCustomMinutes) => {
      if (m === 'focus') return settings.pomodoroDuration || 25;
      if (m === 'shortBreak') return 5;
      if (m === 'longBreak') return 15;
      return Math.max(1, Math.min(120, customMin));
    },
    [settings.pomodoroDuration, focusCustomMinutes]
  );

  const focusTotalSeconds = getModeDurationMinutes(focusMode) * 60;

  // Keep default focus duration synced when user changes Pomodoro setting while idle
  useEffect(() => {
    if (!focusIsRunning && focusMode === 'focus') {
      setFocusSecondsLeft((settings.pomodoroDuration || 25) * 60);
    }
  }, [settings.pomodoroDuration, focusIsRunning, focusMode]);

  const completeTimerSession = useCallback(async () => {
    setFocusIsRunning(false);
    targetEndTimeRef.current = null;

    const durationMinutes = getModeDurationMinutes(focusMode);
    const linkedTask = tasks.find((t) => t.id === focusSelectedTaskId);
    const dbMode: FocusSession['mode'] =
      focusMode === 'shortBreak'
        ? 'shortBreak'
        : focusMode === 'longBreak'
          ? 'longBreak'
          : 'focus';

    await db.focusSessions.put({
      id: generateId(),
      mode: dbMode,
      durationMinutes,
      taskId: linkedTask?.id,
      taskTitle: linkedTask?.title,
      date: getTodayISO(),
      completedAt: new Date().toISOString(),
    });

    playChime(settings.soundEnabled);
    showToast(
      dbMode === 'focus'
        ? `Focus session complete! +${durationMinutes} mins logged.`
        : 'Break complete! Ready for the next focus sprint.'
    );
    setFocusSecondsLeft(durationMinutes * 60);
  }, [
    focusMode,
    focusSelectedTaskId,
    getModeDurationMinutes,
    settings.soundEnabled,
    showToast,
    tasks,
  ]);

  useEffect(() => {
    if (!focusIsRunning) return;

    const syncRemaining = () => {
      if (!targetEndTimeRef.current) return;
      const diffSec = Math.ceil((targetEndTimeRef.current - Date.now()) / 1000);
      if (diffSec <= 0) {
        completeTimerSession();
      } else {
        setFocusSecondsLeft(diffSec);
      }
    };

    syncRemaining();
    const interval = window.setInterval(syncRemaining, 500);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncRemaining();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [focusIsRunning, completeTimerSession]);

  const startFocusTimer = useCallback(() => {
    targetEndTimeRef.current = Date.now() + focusSecondsLeft * 1000;
    setFocusIsRunning(true);
  }, [focusSecondsLeft]);

  const pauseFocusTimer = useCallback(() => {
    if (targetEndTimeRef.current) {
      const diffSec = Math.max(
        1,
        Math.ceil((targetEndTimeRef.current - Date.now()) / 1000)
      );
      setFocusSecondsLeft(diffSec);
    }
    targetEndTimeRef.current = null;
    setFocusIsRunning(false);
  }, []);

  const resetFocusTimer = useCallback(() => {
    targetEndTimeRef.current = null;
    setFocusIsRunning(false);
    setFocusSecondsLeft(getModeDurationMinutes(focusMode) * 60);
  }, [focusMode, getModeDurationMinutes]);

  const switchFocusMode = useCallback(
    (newMode: FocusTimerMode) => {
      targetEndTimeRef.current = null;
      setFocusIsRunning(false);
      setFocusMode(newMode);
      setFocusSecondsLeft(getModeDurationMinutes(newMode) * 60);
    },
    [getModeDurationMinutes]
  );

  const setFocusCustomDuration = useCallback(
    (minutes: number) => {
      const clamped = Math.max(1, Math.min(120, minutes));
      setFocusCustomMinutes(clamped);
      if (focusMode === 'custom' && !focusIsRunning) {
        setFocusSecondsLeft(clamped * 60);
      }
    },
    [focusMode, focusIsRunning]
  );

  // ---------- Local Scheduled Reminder Checker ----------
  const notifiedKeysRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!settings.notificationsEnabled) return;

    const checkReminders = () => {
      const now = new Date();
      const todayISO = getTodayISO();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      for (const task of tasks) {
        if (
          task.completed ||
          !task.reminder ||
          task.dueDate !== todayISO ||
          task.startTime !== hhmm
        ) {
          continue;
        }
        const key = `${task.id}-${todayISO}-${hhmm}`;
        if (notifiedKeysRef.current.has(key)) continue;
        notifiedKeysRef.current.add(key);

        const thought = getMotivationalThought(task.title.length);
        playChime(settings.soundEnabled);
        showToast(`Reminder: ${task.title} — ${thought}`, 'info');

        if (
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted'
        ) {
          try {
            new Notification(`DayFlow Reminder: ${task.title}`, {
              body: thought,
              icon: '/icon.svg',
            });
          } catch {
            // Ignore
          }
        }
      }
    };

    checkReminders();
    const timer = window.setInterval(checkReminders, 30000);
    return () => window.clearInterval(timer);
  }, [tasks, settings.notificationsEnabled, settings.soundEnabled, showToast]);

  const openTaskModal = useCallback((prefill?: Partial<Task>) => {
    setTaskModalState({ open: true, prefill, editingTask: undefined });
  }, []);

  const addTask = useCallback(
    async (task: Omit<Task, 'id' | 'createdAt' | 'completed' | 'completedAt'>) => {
      const newTask: Task = {
        ...task,
        status: task.status ?? 'pending',
        id: generateId(),
        completed: false,
        createdAt: new Date().toISOString(),
      };
      await db.tasks.put(newTask);
      showToast('Task added');
    },
    [showToast]
  );

  const updateTask = useCallback(
    async (id: string, updates: Partial<Task>) => {
      await db.tasks.update(id, updates);
      showToast('Task updated');
    },
    [showToast]
  );

  const toggleTaskCompletion = useCallback(
    async (task: Task) => {
      const nextCompleted = !task.completed;
      await db.tasks.update(task.id, {
        completed: nextCompleted,
        status: nextCompleted ? 'completed' : 'pending',
        completedAt: nextCompleted ? new Date().toISOString() : undefined,
      });

      if (nextCompleted) {
        playChime(settings.soundEnabled);
        showToast(
          task.recurring !== 'none'
            ? 'Task completed! Will reopen on its next scheduled day.'
            : 'Task completed'
        );
      } else {
        showToast('Task marked as pending', 'info');
      }
    },
    [settings.soundEnabled, showToast]
  );

  const toggleTaskImportant = useCallback(async (task: Task) => {
    await db.tasks.update(task.id, { important: !task.important });
  }, []);

  const rescheduleTask = useCallback(
    async (task: Task, newDateISO: string) => {
      await db.tasks.update(task.id, {
        dueDate: newDateISO,
        originalDueDate: task.originalDueDate ?? task.dueDate,
        rescheduleCount: (task.rescheduleCount ?? 0) + 1,
      });
      showToast(`Rescheduled "${task.title}" to ${newDateISO}`);
    },
    [showToast]
  );

  const bulkRescheduleTasks = useCallback(
    async (tasksToMove: Task[], newDateISO: string) => {
      if (tasksToMove.length === 0) return;
      await db.transaction('rw', db.tasks, async () => {
        for (const t of tasksToMove) {
          await db.tasks.update(t.id, {
            dueDate: newDateISO,
            originalDueDate: t.originalDueDate ?? t.dueDate,
            rescheduleCount: (t.rescheduleCount ?? 0) + 1,
          });
        }
      });
      showToast(`Rescheduled ${tasksToMove.length} task(s) to ${newDateISO}`);
    },
    [showToast]
  );

  const reorderTasks = useCallback(async (orderedIds: string[]) => {
    await db.transaction('rw', db.tasks, async () => {
      for (let i = 0; i < orderedIds.length; i++) {
        await db.tasks.update(orderedIds[i], { order: i });
      }
    });
  }, []);

  const deleteTask = useCallback(
    async (id: string) => {
      await db.tasks.delete(id);
      showToast('Task deleted', 'info');
    },
    [showToast]
  );

  const addRoutine = useCallback(
    async (routine: Omit<RoutineItem, 'id' | 'createdAt' | 'completedDates'>) => {
      await db.routines.put({
        ...routine,
        id: generateId(),
        completedDates: [],
        createdAt: new Date().toISOString(),
      });
      showToast('Routine activity added');
    },
    [showToast]
  );

  const updateRoutine = useCallback(
    async (id: string, updates: Partial<RoutineItem>) => {
      await db.routines.update(id, updates);
      showToast('Routine activity updated');
    },
    [showToast]
  );

  const toggleRoutineForDate = useCallback(
    async (routine: RoutineItem, dateISO = getTodayISO()) => {
      const exists = routine.completedDates.includes(dateISO);
      const completedDates = exists
        ? routine.completedDates.filter((d) => d !== dateISO)
        : [...routine.completedDates, dateISO];
      await db.routines.update(routine.id, { completedDates });
      if (!exists) {
        playChime(settings.soundEnabled);
        showToast('Routine activity completed');
      }
    },
    [settings.soundEnabled, showToast]
  );

  const deleteRoutine = useCallback(
    async (id: string) => {
      await db.routines.delete(id);
      showToast('Routine activity removed', 'info');
    },
    [showToast]
  );

  const addHabit = useCallback(
    async (habit: Omit<Habit, 'id' | 'createdAt' | 'completedDates'>) => {
      await db.habits.put({
        ...habit,
        id: generateId(),
        completedDates: [],
        createdAt: new Date().toISOString(),
      });
      showToast('Habit created');
    },
    [showToast]
  );

  const updateHabit = useCallback(
    async (id: string, updates: Partial<Habit>) => {
      await db.habits.update(id, updates);
      showToast('Habit updated');
    },
    [showToast]
  );

  const toggleHabitForDate = useCallback(
    async (habit: Habit, dateISO = getTodayISO()) => {
      const exists = habit.completedDates.includes(dateISO);
      const completedDates = exists
        ? habit.completedDates.filter((d) => d !== dateISO)
        : [...habit.completedDates, dateISO];
      await db.habits.update(habit.id, { completedDates });
      if (!exists) {
        playChime(settings.soundEnabled);
        showToast(`${habit.title} checked in!`);
      }
    },
    [settings.soundEnabled, showToast]
  );

  const deleteHabit = useCallback(
    async (id: string) => {
      await db.habits.delete(id);
      showToast('Habit deleted', 'info');
    },
    [showToast]
  );

  const saveJournalEntry = useCallback(
    async (
      entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>,
      existingId?: string
    ) => {
      const now = new Date().toISOString();
      if (existingId) {
        await db.journalEntries.update(existingId, { ...entry, updatedAt: now });
        showToast('Journal entry updated');
      } else {
        await db.journalEntries.put({
          ...entry,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        });
        showToast('Journal entry saved');
      }
    },
    [showToast]
  );

  const deleteJournalEntry = useCallback(
    async (id: string) => {
      await db.journalEntries.delete(id);
      showToast('Journal entry deleted', 'info');
    },
    [showToast]
  );

  const saveDailyReview = useCallback(
    async (
      review: Omit<DailyReview, 'id' | 'createdAt' | 'updatedAt'>,
      existingId?: string
    ) => {
      const now = new Date().toISOString();
      if (existingId) {
        await db.dailyReviews.update(existingId, { ...review, updatedAt: now });
        showToast('Daily review updated');
      } else {
        await db.dailyReviews.put({
          ...review,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        });
        showToast('Daily reflection saved!');
      }
    },
    [showToast]
  );

  const addGoal = useCallback(
    async (goal: Omit<LongTermGoal, 'id' | 'createdAt' | 'completed'>) => {
      await db.goals.put({
        ...goal,
        id: generateId(),
        completed: false,
        createdAt: new Date().toISOString(),
      });
      showToast('Long-term goal created');
    },
    [showToast]
  );

  const updateGoal = useCallback(
    async (id: string, updates: Partial<LongTermGoal>) => {
      await db.goals.update(id, updates);
    },
    []
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      await db.goals.delete(id);
      showToast('Goal deleted', 'info');
    },
    [showToast]
  );

  const createBackupNow = useCallback(
    async (label = 'Manual Snapshot') => {
      await createLocalSnapshot(label);
      showToast('Local backup snapshot created');
    },
    [showToast]
  );

  const restoreBackup = useCallback(
    async (snapshot: BackupSnapshot) => {
      const parsed = JSON.parse(snapshot.payload);
      await importAllData(parsed);
      showToast('Backup restored successfully');
    },
    [showToast]
  );

  const updateSettings = useCallback(async (updates: Partial<UserSettings>) => {
    const current = await ensureSettings();
    await db.settings.put({ ...current, ...updates, id: 'settings' });
  }, []);

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage,
        tasks,
        routines,
        habits,
        focusSessions,
        journalEntries,
        goals,
        backups,
        dailyReviews,
        settings,
        isLoading: !settingsReady,
        toasts,
        showToast,
        dismissToast,
        addTask,
        updateTask,
        toggleTaskCompletion,
        toggleTaskImportant,
        rescheduleTask,
        bulkRescheduleTasks,
        reorderTasks,
        deleteTask,
        addRoutine,
        updateRoutine,
        toggleRoutineForDate,
        deleteRoutine,
        addHabit,
        updateHabit,
        toggleHabitForDate,
        deleteHabit,
        focusMode,
        focusSecondsLeft,
        focusTotalSeconds,
        focusIsRunning,
        focusCustomMinutes,
        focusSelectedTaskId,
        setFocusSelectedTaskId,
        startFocusTimer,
        pauseFocusTimer,
        resetFocusTimer,
        switchFocusMode,
        setFocusCustomDuration,
        saveJournalEntry,
        deleteJournalEntry,
        saveDailyReview,
        dailyReviewOpen,
        setDailyReviewOpen,
        addGoal,
        updateGoal,
        deleteGoal,
        createBackupNow,
        restoreBackup,
        updateSettings,
        openTaskModal,
        taskModalState,
        setTaskModalState,
        quickCaptureOpen,
        setQuickCaptureOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
