import {
  LayoutDashboard,
  CheckSquare,
  Clock,
  Flame,
  CalendarDays,
  Timer,
  Settings,
  Plus,
  Zap,
  LogOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NavPage } from '../../types';
import { getTodayISO } from '../../utils/dateUtils';

export const NAV_ITEMS: { id: NavPage; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Today', icon: LayoutDashboard },
  { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
  { id: 'routine', label: 'Daily Routine', icon: Clock },
  { id: 'habits', label: 'Habits', icon: Flame },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'focus', label: 'Focus Timer', icon: Timer },
  { id: 'settings', label: 'Profile & Settings', icon: Settings },
];

export function Sidebar() {
  const {
    activePage,
    setActivePage,
    settings,
    openTaskModal,
    setQuickCaptureOpen,
    updateSettings,
    tasks,
  } = useApp();
  const todayISO = getTodayISO();
  const pendingCount = tasks.filter(
    (t) => !t.completed && t.dueDate <= todayISO
  ).length;

  return (
    <aside className="hidden md:flex md:flex-col md:w-64 lg:w-68 shrink-0 bg-[#11141B]/85 backdrop-blur-xl border-r border-white/10 h-screen sticky top-0 select-none">
      {/* Brand Header */}
      <div className="px-5 pt-6 pb-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#191B21] border border-[#292C34] flex items-center justify-center shadow-sm">
          <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none">
            <circle cx="18" cy="18" r="11" stroke="#292C34" strokeWidth="3" />
            <path
              d="M18 7 A11 11 0 1 1 8.5 23.5"
              stroke="var(--accent)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M13.5 18.2 L16.6 21.3 L23.2 14.5"
              stroke="#22C55E"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div>
          <span className="text-base font-bold tracking-tight text-white block leading-none">
            DayFlow
          </span>
          <span className="text-[11px] text-[#6B7280] font-medium">Smart Routine</span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 mb-3 space-y-2">
        <button
          type="button"
          onClick={() => openTaskModal()}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#BDD6FF] hover:bg-[#A6C8FF] text-[#0B0D12] text-sm font-semibold shadow-lg shadow-black/20 transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Task</span>
        </button>

        <button
          type="button"
          onClick={() => setQuickCaptureOpen(true)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#191B21] border border-[#292C34] text-xs text-[#9CA3AF] hover:text-white hover:border-[#3A3F4B] transition-colors"
        >
          <span className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Quick Capture</span>
          </span>
          <kbd className="px-1.5 py-0.5 rounded bg-[#101114] border border-[#292C34] text-[10px] text-[#6B7280]">
            Ctrl+K
          </kbd>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-1 space-y-0.5 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#BDD6FF] text-[#0B0D12] font-semibold shadow'
                  : 'text-[#9CA3AF] hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 ${isActive ? 'text-[#0B0D12]' : 'text-[#6B7280]'}`}
                />
                <span>{item.label}</span>
              </span>
              {item.id === 'tasks' && pendingCount > 0 && (
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                    isActive ? 'bg-[#0B0D12] text-white' : 'bg-white/10 text-[#D1D5DB]'
                  }`}
                >
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-[#292C34] flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActivePage('settings')}
          className="flex-1 min-w-0 flex items-center gap-3 p-2 rounded-xl hover:bg-[#191B21] transition-colors text-left"
        >
          <div className="w-8 h-8 rounded-full bg-[#BDD6FF] text-[#0B0D12] flex items-center justify-center text-xs font-bold uppercase shrink-0 overflow-hidden">
            {settings.avatarDataUrl ? (
              <img
                src={settings.avatarDataUrl}
                alt={settings.userName}
                className="w-full h-full object-cover"
              />
            ) : (
              settings.userName.slice(0, 2) || 'DF'
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">{settings.userName}</p>
            <p className="text-[11px] text-[#9CA3AF] truncate">
              {settings.profession ? settings.profession : 'Personal Space'}
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => updateSettings({ onboarded: false })}
          className="p-2 rounded-xl text-[#9CA3AF] hover:text-white hover:bg-[#191B21] transition-colors shrink-0"
          title="Switch Profile / Profile Setup"
          aria-label="Switch profile"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
