import { useState } from 'react';
import {
  Home,
  CheckSquare,
  Plus,
  CalendarDays,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NAV_ITEMS } from './Sidebar';

export function MobileNav() {
  const { activePage, setActivePage, openTaskModal } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      {/* Floating Glassmorphic Bottom Pill Dock */}
      <div className="md:hidden fixed bottom-4 inset-x-4 z-40 flex justify-center pointer-events-none">
        <nav
          className="pointer-events-auto flex items-center justify-between gap-2 px-3 py-2 rounded-full bg-[#161920]/90 backdrop-blur-xl border border-white/10 shadow-2xl w-full max-w-sm"
          aria-label="Mobile navigation"
        >
          <button
            type="button"
            onClick={() => {
              setActivePage('dashboard');
              setDrawerOpen(false);
            }}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
              activePage === 'dashboard'
                ? 'bg-white/10 text-white'
                : 'text-[#9CA3AF] hover:text-white'
            }`}
            aria-label="Home"
          >
            <Home className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setActivePage('tasks');
              setDrawerOpen(false);
            }}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
              activePage === 'tasks'
                ? 'bg-white/10 text-white'
                : 'text-[#9CA3AF] hover:text-white'
            }`}
            aria-label="Tasks"
          >
            <CheckSquare className="w-5 h-5" />
          </button>

          {/* Center Ice-Blue Action Button */}
          <button
            type="button"
            onClick={() => openTaskModal()}
            className="w-12 h-12 rounded-full bg-[#BDD6FF] hover:bg-[#A6C8FF] text-[#0B0D12] flex items-center justify-center shadow-lg transition-transform active:scale-95"
            aria-label="Create new task"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setActivePage('calendar');
              setDrawerOpen(false);
            }}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
              activePage === 'calendar'
                ? 'bg-white/10 text-white'
                : 'text-[#9CA3AF] hover:text-white'
            }`}
            aria-label="Calendar"
          >
            <CalendarDays className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
              drawerOpen ? 'bg-white/10 text-white' : 'text-[#9CA3AF] hover:text-white'
            }`}
            aria-label="More menu"
          >
            <User className="w-5 h-5" />
          </button>
        </nav>
      </div>

      {/* Slide-up Navigation Drawer */}
      {drawerOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="w-full bg-[#161920] border-t border-white/10 rounded-t-3xl p-5 pb-8 max-h-[80vh] overflow-y-auto animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <span className="text-base font-semibold text-white">Menu</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-full text-[#9CA3AF] hover:text-white bg-white/5"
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
                    className={`flex items-center gap-2.5 p-3 rounded-2xl text-xs font-medium border transition-colors ${
                      isActive
                        ? 'bg-[#BDD6FF] border-[#BDD6FF] text-[#0B0D12]'
                        : 'bg-[#0B0D12]/60 border-white/10 text-[#D1D5DB]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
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
