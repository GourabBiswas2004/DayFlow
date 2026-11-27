import { useState } from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Clock,
  Flame,
  Menu,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NAV_ITEMS } from './Sidebar';
import { NavPage } from '../../types';

const PRIMARY_MOBILE_NAV: { id: NavPage; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Today', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'routine', label: 'Routine', icon: Clock },
  { id: 'habits', label: 'Habits', icon: Flame },
];

export function MobileNav() {
  const { activePage, setActivePage, setQuickCaptureOpen } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isSecondaryActive = !['dashboard', 'tasks', 'routine', 'habits'].includes(
    activePage
  );

  return (
    <>
      {/* Mobile Bottom Bar */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#14161B]/95 backdrop-blur-lg border-t border-[#292C34] px-2 py-1.5 flex items-center justify-around"
        aria-label="Mobile navigation"
      >
        {PRIMARY_MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActivePage(item.id);
                setDrawerOpen(false);
              }}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
                isActive ? 'text-[var(--accent)]' : 'text-[#9CA3AF]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
            isSecondaryActive ? 'text-[var(--accent)]' : 'text-[#9CA3AF]'
          }`}
          aria-label="More navigation options"
        >
          <Menu className="w-5 h-5" />
          <span>More</span>
        </button>
      </nav>

      {/* Global Quick Capture Floating Action Button (Desktop & Mobile) */}
      <button
        type="button"
        onClick={() => setQuickCaptureOpen(true)}
        className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-30 w-12 h-12 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white shadow-xl flex items-center justify-center active:scale-95 transition-transform"
        title="Quick Capture (Ctrl+K)"
        aria-label="Quick capture task"
      >
        <Zap className="w-5 h-5" />
      </button>

      {/* Slide-up Navigation Drawer */}
      {drawerOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="w-full bg-[#191B21] border-t border-[#292C34] rounded-t-3xl p-5 pb-8 max-h-[80vh] overflow-y-auto animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <span className="text-base font-semibold text-white">DayFlow Menu</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-xl text-[#9CA3AF] hover:text-white bg-[#292C34]/40"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActivePage(item.id);
                      setDrawerOpen(false);
                    }}
                    className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-medium border transition-colors ${
                      isActive
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)]/40 text-white'
                        : 'bg-[#101114]/60 border-[#292C34] text-[#D1D5DB]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[var(--accent)]' : 'text-[#9CA3AF]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
