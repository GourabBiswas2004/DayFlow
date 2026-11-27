import { useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Brain,
  Sparkles,
  Clock,
  Sliders,
} from 'lucide-react';
import { FocusTimerMode, useApp } from '../context/AppContext';
import { getTodayISO } from '../utils/dateUtils';
import { formatDurationMinutes } from '../utils/productivity';
import { CircularProgress } from '../components/ui/CircularProgress';

export function FocusPage() {
  const {
    tasks,
    focusSessions,
    settings,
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
  } = useApp();

  const todayISO = getTodayISO();
  const pendingTasks = useMemo(() => tasks.filter((t) => !t.completed), [tasks]);

  const todayFocusSessions = useMemo(
    () => focusSessions.filter((s) => s.date === todayISO && s.mode === 'focus'),
    [focusSessions, todayISO]
  );

  const todayFocusMinutes = todayFocusSessions.reduce(
    (sum, s) => sum + s.durationMinutes,
    0
  );

  const totalFocusMinutesAllTime = useMemo(
    () =>
      focusSessions
        .filter((s) => s.mode === 'focus')
        .reduce((sum, s) => sum + s.durationMinutes, 0),
    [focusSessions]
  );

  const modeMeta: Record<
    FocusTimerMode,
    { label: string; minutes: number; icon: typeof Brain; color: string }
  > = {
    focus: {
      label: 'Focus',
      minutes: settings.pomodoroDuration || 25,
      icon: Brain,
      color: 'var(--accent)',
    },
    shortBreak: {
      label: 'Short Break',
      minutes: 5,
      icon: Coffee,
      color: '#22C55E',
    },
    longBreak: {
      label: 'Long Break',
      minutes: 15,
      icon: Sparkles,
      color: '#38BDF8',
    },
    custom: {
      label: 'Custom',
      minutes: focusCustomMinutes,
      icon: Sliders,
      color: '#A855F7',
    },
  };

  const elapsedPct =
    focusTotalSeconds > 0
      ? Math.round(((focusTotalSeconds - focusSecondsLeft) / focusTotalSeconds) * 100)
      : 0;

  const mins = String(Math.floor(focusSecondsLeft / 60)).padStart(2, '0');
  const secs = String(focusSecondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Focus Mode · Pomodoro 2.0
        </h1>
        <p className="text-sm text-[#9CA3AF] mt-0.5">
          Distraction-free timer that keeps running accurately across pages and tab switches
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Timer Card */}
        <div className="lg:col-span-7 bg-[#191B21] border border-[#292C34] rounded-3xl p-6 sm:p-8 flex flex-col items-center">
          {/* Mode Switcher */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 bg-[#101114] border border-[#292C34] rounded-2xl p-1.5 mb-6">
            {(Object.keys(modeMeta) as FocusTimerMode[]).map((key) => {
              const cfg = modeMeta[key];
              const isActive = focusMode === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => switchFocusMode(key)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-[var(--accent)] text-white shadow'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {cfg.label} ({cfg.minutes}m)
                </button>
              );
            })}
          </div>

          {/* Custom Duration Control */}
          {focusMode === 'custom' && (
            <div className="flex items-center gap-3 mb-6 px-4 py-2 rounded-xl bg-[#101114] border border-[#292C34]">
              <label className="text-xs text-[#9CA3AF]">Custom Minutes:</label>
              <input
                type="number"
                min={1}
                max={120}
                value={focusCustomMinutes}
                disabled={focusIsRunning}
                onChange={(e) => setFocusCustomDuration(Number(e.target.value) || 1)}
                className="w-16 px-2 py-1 rounded-lg bg-[#191B21] border border-[#292C34] text-xs text-white text-center focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          )}

          {/* Countdown Ring */}
          <CircularProgress
            percentage={elapsedPct}
            size={240}
            strokeWidth={12}
            color={modeMeta[focusMode].color}
          >
            <span className="text-xs font-medium uppercase tracking-widest text-[#9CA3AF]">
              {modeMeta[focusMode].label}
            </span>
            <span className="text-5xl font-bold text-white tracking-tight tabular-nums mt-1">
              {mins}:{secs}
            </span>
          </CircularProgress>

          {/* Controls */}
          <div className="flex items-center gap-3 mt-8">
            <button
              type="button"
              onClick={focusIsRunning ? pauseFocusTimer : startFocusTimer}
              className="flex items-center gap-2 px-7 py-3 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm shadow-lg transition-all active:scale-95"
            >
              {focusIsRunning ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              <span>
                {focusIsRunning
                  ? 'Pause'
                  : focusSecondsLeft < focusTotalSeconds
                    ? 'Resume'
                    : 'Start Focus'}
              </span>
            </button>

            <button
              type="button"
              onClick={resetFocusTimer}
              className="p-3 rounded-2xl bg-[#101114] border border-[#292C34] text-[#D1D5DB] hover:text-white hover:border-[#3A3F4B] transition-colors"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Side Panel: Task Link & Daily Stats */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-white">Focus On Task (Optional)</h2>
            <p className="text-xs text-[#9CA3AF]">
              Associate this session with a pending task.
            </p>
            <select
              value={focusSelectedTaskId}
              onChange={(e) => setFocusSelectedTaskId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
              aria-label="Select task to focus on"
            >
              <option value="">No specific task selected</option>
              {pendingTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white">Focus Statistics</h2>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-[#101114] border border-[#292C34]">
                <p className="text-[11px] text-[#9CA3AF]">Today</p>
                <p className="text-lg font-bold text-white mt-0.5">
                  {todayFocusSessions.length}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#101114] border border-[#292C34]">
                <p className="text-[11px] text-[#9CA3AF]">Today Mins</p>
                <p className="text-lg font-bold text-[var(--accent)] mt-0.5">
                  {todayFocusMinutes}m
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#101114] border border-[#292C34]">
                <p className="text-[11px] text-[#9CA3AF]">All Time</p>
                <p className="text-lg font-bold text-emerald-400 mt-0.5">
                  {formatDurationMinutes(totalFocusMinutesAllTime)}
                </p>
              </div>
            </div>

            {todayFocusSessions.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#292C34]">
                <p className="text-[11px] font-medium text-[#9CA3AF] uppercase tracking-wider">
                  Today’s Session History
                </p>
                <div className="space-y-1.5 max-h-44 overflow-y-auto">
                  {todayFocusSessions
                    .slice()
                    .reverse()
                    .map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between text-xs p-2 rounded-lg bg-[#101114] border border-[#292C34]"
                      >
                        <span className="text-[#D1D5DB] truncate flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-[var(--accent)] shrink-0" />
                          {s.taskTitle ?? 'Deep Focus Sprint'}
                        </span>
                        <span className="text-emerald-400 font-medium shrink-0 ml-2">
                          {s.durationMinutes}m
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
