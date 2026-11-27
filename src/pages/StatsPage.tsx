import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import { CheckCircle2, Flame, Trophy, TrendingUp, Target, Calendar, Timer, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateStreak,
  getLastNDaysISO,
  getTodayISO,
} from '../utils/dateUtils';
import { computeDailyProductivityScore, formatDurationMinutes } from '../utils/productivity';

export function StatsPage() {
  const { tasks, habits, routines, focusSessions, journalEntries } = useApp();
  const todayISO = getTodayISO();

  const stats = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.completed).length;
    const completionPct =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const todayTasks = tasks.filter((t) => t.dueDate === todayISO);
    const todayCompleted = todayTasks.filter((t) => t.completed).length;

    const totalHabitsCompleted = habits.reduce(
      (sum, h) => sum + h.completedDates.length,
      0
    );

    const bestStreak = Math.max(
      0,
      ...habits.map((h) => calculateStreak(h.completedDates))
    );

    const totalFocusMinutes = focusSessions
      .filter((s) => s.mode === 'focus')
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    const dailyScore = computeDailyProductivityScore({
      dateISO: todayISO,
      tasks,
      habits,
      routines,
      focusSessions,
    });

    const weekdayCounts = [0, 0, 0, 0, 0, 0, 0];
    const weekdayNames = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ];

    tasks.forEach((t) => {
      if (t.completed) {
        const [y, m, d] = t.dueDate.split('-').map(Number);
        const day = new Date(y, m - 1, d).getDay();
        weekdayCounts[day] += 1;
      }
    });

    habits.forEach((h) => {
      h.completedDates.forEach((dateISO) => {
        const [y, m, d] = dateISO.split('-').map(Number);
        const day = new Date(y, m - 1, d).getDay();
        weekdayCounts[day] += 1;
      });
    });

    const maxActivity = Math.max(...weekdayCounts);
    const mostProductiveDay =
      maxActivity > 0 ? weekdayNames[weekdayCounts.indexOf(maxActivity)] : 'Not enough data';

    return {
      totalTasks,
      completedTasks,
      completionPct,
      todayCompleted,
      todayTotal: todayTasks.length,
      totalHabitsCompleted,
      bestStreak,
      totalFocusMinutes,
      dailyScore,
      mostProductiveDay,
    };
  }, [tasks, habits, routines, focusSessions, todayISO]);

  // GitHub-style 364-day (52 weeks x 7 days) Yearly Productivity Heatmap
  const yearlyHeatmap = useMemo(() => {
    const days = getLastNDaysISO(364);
    const activityMap = new Map<string, number>();

    for (const t of tasks) {
      if (t.completed) {
        activityMap.set(t.dueDate, (activityMap.get(t.dueDate) ?? 0) + 1);
      }
    }
    for (const h of habits) {
      for (const d of h.completedDates) {
        activityMap.set(d, (activityMap.get(d) ?? 0) + 1);
      }
    }
    for (const s of focusSessions) {
      if (s.mode === 'focus') {
        activityMap.set(s.date, (activityMap.get(s.date) ?? 0) + 1);
      }
    }
    for (const j of journalEntries) {
      activityMap.set(j.date, (activityMap.get(j.date) ?? 0) + 1);
    }

    const cells = days.map((dateISO) => ({
      dateISO,
      count: activityMap.get(dateISO) ?? 0,
    }));

    const activeDays = cells.filter((c) => c.count > 0).length;
    const weeks: typeof cells[] = [];
    for (let i = 0; i < cells.length; i += 7) {
      weeks.push(cells.slice(i, i + 7));
    }

    return { weeks, activeDays };
  }, [tasks, habits, focusSessions, journalEntries]);

  const weeklyChartData = useMemo(() => {
    const days = getLastNDaysISO(7);
    return days.map((dateISO) => {
      const [y, m, d] = dateISO.split('-').map(Number);
      const label = new Date(y, m - 1, d).toLocaleDateString('en-US', {
        weekday: 'short',
      });
      const completedTasks = tasks.filter(
        (t) => t.dueDate === dateISO && t.completed
      ).length;
      const completedHabits = habits.filter((h) =>
        h.completedDates.includes(dateISO)
      ).length;
      return {
        name: label,
        Tasks: completedTasks,
        Habits: completedHabits,
      };
    });
  }, [tasks, habits]);

  const monthlyChartData = useMemo(() => {
    const days = getLastNDaysISO(30);
    return days.map((dateISO) => {
      const [, m, d] = dateISO.split('-');
      const completedTasks = tasks.filter(
        (t) => t.dueDate === dateISO && t.completed
      ).length;
      const completedHabits = habits.filter((h) =>
        h.completedDates.includes(dateISO)
      ).length;
      return {
        date: `${m}/${d}`,
        Score: completedTasks + completedHabits,
      };
    });
  }, [tasks, habits]);

  const statCards = [
    {
      label: 'Daily Productivity Score',
      value: `${stats.dailyScore}/100`,
      icon: Zap,
      color: 'text-[var(--accent)]',
    },
    {
      label: 'Total Focus Time',
      value: formatDurationMinutes(stats.totalFocusMinutes),
      icon: Timer,
      color: 'text-sky-400',
    },
    {
      label: 'Today Completed',
      value: `${stats.todayCompleted}/${stats.todayTotal}`,
      icon: Target,
      color: 'text-[var(--accent)]',
    },
    {
      label: 'Total Tasks Done',
      value: stats.completedTasks,
      icon: CheckCircle2,
      color: 'text-emerald-400',
    },
    {
      label: 'Completion Rate',
      value: `${stats.completionPct}%`,
      icon: TrendingUp,
      color: 'text-sky-400',
    },
    {
      label: 'Current Best Streak',
      value: `${stats.bestStreak}d`,
      icon: Flame,
      color: 'text-amber-400',
    },
    {
      label: 'Habits Completed',
      value: stats.totalHabitsCompleted,
      icon: Trophy,
      color: 'text-purple-400',
    },
    {
      label: 'Most Productive Day',
      value: stats.mostProductiveDay,
      icon: TrendingUp,
      color: 'text-emerald-400',
    },
  ];

  const getHeatColor = (count: number) => {
    if (count === 0) return '#101114';
    if (count === 1) return '#3A3276';
    if (count <= 3) return '#5D4FC4';
    if (count <= 5) return '#8B7CFF';
    return '#22C55E';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Productivity & Statistics
        </h1>
        <p className="text-sm text-[#9CA3AF] mt-0.5">
          Live analytics updated automatically as you complete tasks and habits
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-[#191B21] border border-[#292C34] rounded-2xl p-4 sm:p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#9CA3AF]">{card.label}</span>
                <Icon className={`w-4 h-4 ${card.color}`} />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-white mt-2 truncate">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* GitHub-Style Yearly Productivity Heatmap */}
      <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[var(--accent)]" />
            <div>
              <h2 className="text-base font-semibold text-white">
                Yearly Productivity Heatmap
              </h2>
              <p className="text-xs text-[#9CA3AF]">
                {yearlyHeatmap.activeDays} active days in the past 52 weeks
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#9CA3AF]">
            <span>Less</span>
            {[0, 1, 2, 4, 6].map((lvl) => (
              <span
                key={lvl}
                className="w-3 h-3 rounded-[3px] border border-[#292C34]"
                style={{ backgroundColor: getHeatColor(lvl) }}
              />
            ))}
            <span>More</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="inline-flex gap-1">
            {yearlyHeatmap.weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1">
                {week.map((day) => (
                  <div
                    key={day.dateISO}
                    title={`${day.dateISO}: ${day.count} completion${day.count === 1 ? '' : 's'}`}
                    className="w-3 h-3 rounded-[3px] border border-[#292C34]/70 transition-colors"
                    style={{ backgroundColor: getHeatColor(day.count) }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-white">Weekly Productivity</h2>
            <p className="text-xs text-[#9CA3AF]">
              Tasks and habits completed over the last 7 days
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#292C34" vertical={false} />
                <XAxis dataKey="name" stroke="#6B7280" fontSize={12} tickLine={false} />
                <YAxis
                  stroke="#6B7280"
                  fontSize={12}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101114',
                    borderColor: '#292C34',
                    borderRadius: '12px',
                    color: '#F3F4F6',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Tasks" fill="#8B7CFF" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Habits" fill="#22C55E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#191B21] border border-[#292C34] rounded-2xl p-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-white">Monthly Momentum</h2>
            <p className="text-xs text-[#9CA3AF]">
              Combined daily completions over the last 30 days
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyChartData}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B7CFF" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#8B7CFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#292C34" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="#6B7280"
                  fontSize={11}
                  tickLine={false}
                  interval={4}
                />
                <YAxis
                  stroke="#6B7280"
                  fontSize={12}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101114',
                    borderColor: '#292C34',
                    borderRadius: '12px',
                    color: '#F3F4F6',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="Score"
                  stroke="#8B7CFF"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#scoreGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
