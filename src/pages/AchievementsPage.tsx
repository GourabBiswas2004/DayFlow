import { useMemo } from 'react';
import { Award, Flame, Trophy, Zap, CheckCircle2, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { computeGamification } from '../utils/productivity';

export function AchievementsPage() {
  const { tasks, habits, focusSessions, journalEntries, goals } = useApp();

  const game = useMemo(
    () =>
      computeGamification({
        tasks,
        habits,
        focusSessions,
        journalEntries,
        goals,
      }),
    [tasks, habits, focusSessions, journalEntries, goals]
  );

  const unlockedCount = game.badges.filter((b) => b.unlocked).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Achievements & XP
        </h1>
        <p className="text-sm text-[#9CA3AF] mt-0.5">
          Earn XP, level up, unlock badges, and complete weekly productivity challenges
        </p>
      </div>

      {/* Level & XP Hero Card */}
      <section className="bg-[#191B21] border border-[#292C34] rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/40 flex flex-col items-center justify-center">
              <span className="text-[10px] font-semibold uppercase text-[var(--accent)]">
                LVL
              </span>
              <span className="text-xl font-bold text-white leading-none">
                {game.level}
              </span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{game.levelTitle}</h2>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                {game.totalXP} Total XP · {unlockedCount}/{game.badges.length} Badges Unlocked
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#101114] border border-[#292C34] self-start sm:self-center">
            <Flame className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-medium text-white">
              Best Streak: {game.bestStreak} days
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#9CA3AF]">Progress to Level {game.level + 1}</span>
            <span className="text-white font-medium">
              {game.currentLevelXP} / {game.xpPerLevel} XP
            </span>
          </div>
          <div className="w-full h-2.5 bg-[#101114] rounded-full overflow-hidden border border-[#292C34]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
              style={{ width: `${game.levelPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Weekly Challenges */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-[var(--accent)]" />
          <h2 className="text-base font-semibold text-white">Weekly Challenges</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {game.challenges.map((ch) => {
            const pct = Math.round((ch.current / ch.target) * 100);
            const done = ch.current >= ch.target;
            return (
              <div
                key={ch.id}
                className={`p-4 rounded-2xl border space-y-3 ${
                  done
                    ? 'bg-emerald-500/10 border-emerald-500/40'
                    : 'bg-[#191B21] border-[#292C34]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-white">{ch.title}</p>
                  <span className="text-[11px] font-semibold text-[var(--accent)] shrink-0">
                    +{ch.xpReward} XP
                  </span>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                    <span>
                      {ch.current} / {ch.target}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#101114] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: done ? '#22C55E' : 'var(--accent)',
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Badges Grid */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <h2 className="text-base font-semibold text-white">Badges</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {game.badges.map((badge) => (
            <div
              key={badge.id}
              className={`p-4 rounded-2xl border transition-all ${
                badge.unlocked
                  ? 'bg-[#191B21] border-[var(--accent)]/50'
                  : 'bg-[#191B21]/50 border-[#292C34] opacity-65'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    badge.unlocked
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'bg-[#101114] text-[#6B7280]'
                  }`}
                >
                  {badge.unlocked ? (
                    <Award className="w-5 h-5" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </div>
                {badge.unlocked && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                )}
              </div>
              <h3 className="text-sm font-semibold text-white">{badge.title}</h3>
              <p className="text-xs text-[#9CA3AF] mt-0.5">{badge.description}</p>
              <p className="text-[11px] text-[#6B7280] mt-2 font-medium">
                {badge.progressText}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
