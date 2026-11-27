export type Priority = 'low' | 'medium' | 'high';

export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export type RecurringType = 'none' | 'daily' | 'weekdays' | 'weekly';

export type NavPage =
  | 'dashboard'
  | 'tasks'
  | 'matrix'
  | 'routine'
  | 'habits'
  | 'goals'
  | 'journal'
  | 'calendar'
  | 'focus'
  | 'stats'
  | 'review'
  | 'achievements'
  | 'settings';

export type TimeBlockId =
  | 'early-morning'
  | 'morning'
  | 'afternoon'
  | 'evening'
  | 'night';

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string; // YYYY-MM-DD
  originalDueDate?: string;
  rescheduleCount?: number;
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  estimatedMinutes?: number; // Default 30 for Plan My Day
  priority: Priority;
  status?: TaskStatus; // 'pending' | 'in_progress' | 'completed'
  order?: number; // Drag-and-drop sort order
  category: string;
  completed: boolean;
  completedAt?: string;
  important: boolean;
  urgent?: boolean;
  reminder: boolean;
  recurring: RecurringType;
  goalId?: string;
  createdAt: string;
}

export interface RoutineItem {
  id: string;
  title: string;
  description?: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  category: string;
  repeatType: 'daily' | 'custom';
  repeatDays: number[];
  completedDates: string[];
  createdAt: string;
}

export interface Habit {
  id: string;
  title: string;
  description?: string;
  category: string;
  frequency: 'daily' | 'weekly';
  targetPerWeek: number;
  color: string;
  completedDates: string[];
  createdAt: string;
}

export interface FocusSession {
  id: string;
  mode: 'focus' | 'shortBreak' | 'longBreak';
  durationMinutes: number;
  taskId?: string;
  taskTitle?: string;
  date: string;
  completedAt: string;
}

export type MoodType = 'great' | 'good' | 'neutral' | 'low' | 'stressed';

export interface JournalEntry {
  id: string;
  date: string;
  mood: MoodType;
  reflection: string;
  gratitude?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DailyReview {
  id: string;
  date: string; // YYYY-MM-DD
  biggestAchievement: string;
  improveTomorrow: string;
  productivityScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface GoalMilestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface LongTermGoal {
  id: string;
  title: string;
  description?: string;
  category: string;
  deadline: string;
  milestones: GoalMilestone[];
  completed: boolean;
  createdAt: string;
}

export interface BackupSnapshot {
  id: string;
  createdAt: string;
  label: string;
  summary: {
    tasks: number;
    habits: number;
    goals: number;
    journals: number;
  };
  payload: string;
}

export interface UserSettings {
  id: 'settings';
  userName: string;
  age?: number;
  profession?: string;
  avatarDataUrl?: string;
  wakeUpTime: string;
  sleepTime: string;
  workStartTime: string;
  workEndTime: string;
  dailyReviewTime: string;
  pomodoroDuration: number;
  animationsEnabled: boolean;
  accentColor: string;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  onboarded: boolean;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export const TASK_CATEGORIES = [
  'Work',
  'Personal',
  'Health',
  'Study',
  'Finance',
  'Errands',
] as const;

export const ROUTINE_CATEGORIES = [
  'Wellness',
  'Fitness',
  'Work & Study',
  'Meals',
  'Personal',
  'Rest',
] as const;

export const HABIT_CATEGORIES = [
  'Health',
  'Fitness',
  'Mindfulness',
  'Learning',
  'Productivity',
  'Lifestyle',
] as const;

export const ACCENT_COLORS = [
  { name: 'Ice Blue', value: '#BDD6FF', hover: '#A6C8FF' },
  { name: 'Violet', value: '#8B7CFF', hover: '#7A69F0' },
  { name: 'Indigo', value: '#6366F1', hover: '#5254E1' },
  { name: 'Sky', value: '#38BDF8', hover: '#20A9E6' },
  { name: 'Emerald', value: '#22C55E', hover: '#18AC4E' },
  { name: 'Rose', value: '#F43F5E', hover: '#DF2948' },
] as const;
