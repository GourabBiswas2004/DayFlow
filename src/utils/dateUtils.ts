import { RecurringType, TimeBlockId } from '../types';

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO(): string {
  return toISODate(new Date());
}

export function addDaysISO(dateISO: string, days: number): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export function getNextRecurringDate(
  currentISO: string,
  recurring: RecurringType
): string | null {
  if (recurring === 'none') return null;
  if (recurring === 'daily') return addDaysISO(currentISO, 1);
  if (recurring === 'weekly') return addDaysISO(currentISO, 7);
  if (recurring === 'weekdays') {
    let next = addDaysISO(currentISO, 1);
    const [y, m, d] = next.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const day = dt.getDay();
    if (day === 6) next = addDaysISO(next, 2); // Sat -> Mon
    if (day === 0) next = addDaysISO(next, 1); // Sun -> Mon
    return next;
  }
  return null;
}

export function formatTime12h(time24?: string): string {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatDisplayDate(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateISO: string): string {
  const today = getTodayISO();
  if (dateISO === today) return 'Today';
  if (dateISO === addDaysISO(today, 1)) return 'Tomorrow';
  if (dateISO === addDaysISO(today, -1)) return 'Yesterday';
  const [y, m, d] = dateISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function getTimeBlock(startTime: string): TimeBlockId {
  const hour = Number(startTime.split(':')[0] ?? 9);
  if (hour >= 5 && hour < 8) return 'early-morning';
  if (hour >= 8 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 16) return 'afternoon';
  if (hour >= 16 && hour < 20) return 'evening';
  return 'night';
}

export const TIME_BLOCKS: {
  id: TimeBlockId;
  label: string;
  range: string;
}[] = [
  { id: 'early-morning', label: 'Early Morning', range: '5 AM – 8 AM' },
  { id: 'morning', label: 'Morning', range: '8 AM – 12 PM' },
  { id: 'afternoon', label: 'Afternoon', range: '12 PM – 4 PM' },
  { id: 'evening', label: 'Evening', range: '4 PM – 8 PM' },
  { id: 'night', label: 'Night', range: '8 PM – 12 AM' },
];

export function calculateStreak(completedDates: string[]): number {
  if (!completedDates.length) return 0;
  const dateSet = new Set(completedDates);
  const today = getTodayISO();
  const yesterday = addDaysISO(today, -1);

  let cursor = dateSet.has(today) ? today : dateSet.has(yesterday) ? yesterday : null;
  if (!cursor) return 0;

  let streak = 0;
  while (cursor && dateSet.has(cursor)) {
    streak += 1;
    cursor = addDaysISO(cursor, -1);
  }
  return streak;
}

export function calculateLongestStreak(completedDates: string[]): number {
  if (!completedDates.length) return 0;
  const uniqueSorted = Array.from(new Set(completedDates)).sort();
  let longest = 1;
  let current = 1;
  for (let i = 1; i < uniqueSorted.length; i++) {
    if (addDaysISO(uniqueSorted[i - 1], 1) === uniqueSorted[i]) {
      current += 1;
      if (current > longest) longest = current;
    } else {
      current = 1;
    }
  }
  return longest;
}

export function getLastNDaysISO(n: number): string[] {
  const today = getTodayISO();
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    days.push(addDaysISO(today, -i));
  }
  return days;
}

const DAILY_QUOTES = [
  'Small daily improvements over time lead to stunning results.',
  'Discipline is choosing between what you want now and what you want most.',
  'Focus on being productive instead of busy.',
  'You do not rise to the level of your goals; you fall to the level of your systems.',
  'Win the morning, win the day.',
  'Consistency beats intensity when building a life you love.',
  'Your future is created by what you do today, not tomorrow.',
  'Simplicity is about subtracting the obvious and adding the meaningful.',
  'One task at a time. Progress over perfection.',
  'The secret of getting ahead is getting started.',
  'Protect your focus like your most valuable asset.',
  'A year from now you may wish you had started today.',
  'Motivation gets you going, but habit keeps you growing.',
  'Do the most important thing first, and the rest will fall into place.',
  'Quiet mornings and clear intentions create extraordinary days.',
  'Every completed task is a promise kept to yourself.',
  'Clarity comes from action, not thought.',
  'Build routines that respect your energy and your goals.',
  'Great things are done by a series of small things brought together.',
  'Stay patient, stay consistent, trust the process.',
  'Energy flows where attention goes.',
  'Make each day your masterpiece.',
  'Action is the foundational key to all success.',
  'Don’t watch the clock; do what it does. Keep going.',
  'Your habits shape your identity every single day.',
  'Start where you are. Use what you have. Do what you can.',
  'Little by little, a little becomes a lot.',
  'Dream big, start small, act now.',
  'Success is the sum of small efforts repeated day in and day out.',
  'Take care of your body and mind—they are your greatest tools.',
  'Show up today, even if it is just for 15 focused minutes.',
];

export function getDailyQuote(): string {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
}

const REMINDER_THOUGHTS = [
  'You’ve got this—take the first step now.',
  'Stay present and finish one thing well.',
  'Small progress today builds unstoppable momentum.',
  'Breathe, focus, and give this task 100%.',
  'Your future self will thank you for doing this now.',
];

export function getMotivationalThought(seed = 0): string {
  const idx = (new Date().getHours() + seed) % REMINDER_THOUGHTS.length;
  return REMINDER_THOUGHTS[idx];
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
