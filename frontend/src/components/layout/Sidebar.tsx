/**
 * Sidebar.tsx
 *
 * LEARNING NOTE – React Router NavLink:
 * NavLink is like <a> but it knows if its route is currently active.
 * We use the `isActive` callback to apply different styles to the active link.
 *
 * LEARNING NOTE – Props for mobile:
 * The parent (AppShell) controls whether the sidebar is open on mobile by
 * passing `isOpen` and `onClose` props. This keeps the sidebar "dumb" –
 * it doesn't manage its own visibility.
 */

import {
  Calendar,
  CheckSquare,
  Kanban,
  LayoutDashboard,
  Settings,
  Timer,
  X,
  Zap,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { formatTime, useTimer } from '../../context/TimerContext';

const NAV_ITEMS = [
  { to: '/',         label: 'Dashboard',   icon: LayoutDashboard },
  { to: '/tasks',    label: 'My Tasks',    icon: CheckSquare },
  { to: '/kanban',   label: 'Task Board',  icon: Kanban },
  { to: '/calendar', label: 'Calendar',    icon: Calendar },
  { to: '/timer',    label: 'Focus Timer', icon: Timer },
  { to: '/settings', label: 'Settings',    icon: Settings },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { secondsLeft, isRunning, mode } = useTimer();
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-white border-r border-slate-100
          flex flex-col z-30 transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-auto
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-800 tracking-tight">TaskFlow</span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded-lg hover:bg-slate-100 text-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <Icon className="w-4.5 h-4.5 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User profile */}
        <div className="px-4 py-3 border-t border-slate-100">
          {/* Mini timer widget — only visible when timer is active */}
          {isRunning && (
            <NavLink
              to="/timer"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2 mb-2 rounded-xl bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 transition-colors"
            >
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shrink-0" />
              <span className="text-xs font-semibold text-indigo-700 tabular-nums">
                {formatTime(secondsLeft)}
              </span>
              <span className="text-xs text-indigo-500 ml-auto">
                {mode === 'work' ? 'Focus' : 'Break'}
              </span>
            </NavLink>
          )}

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-semibold shrink-0">
              A
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">Anil K.</p>
              <p className="text-xs text-slate-400 truncate">Shnoor LLC</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
