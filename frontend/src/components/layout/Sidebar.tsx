/**
 * Sidebar.tsx
 */

import {
  Bell,
  Calendar,
  CheckCheck,
  CheckSquare,
  Kanban,
  LayoutDashboard,
  LogOut,
  Settings,
  Timer,
  X,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { formatTime, useTimer } from '../../context/TimerContext';
import { notificationService } from '../../services/notificationService';
import type { AppNotification } from '../../types/auth';
import Modal from '../common/Modal';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'My Tasks', icon: CheckSquare },
  { to: '/kanban', label: 'Task Board', icon: Kanban },
  { to: '/calendar', label: 'Calendar', icon: Calendar },
  { to: '/timer', label: 'Focus Timer', icon: Timer },
  { to: '/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { secondsLeft, isRunning, mode } = useTimer();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await notificationService.list();
      setNotifications(res.notifications);
      setUnreadCount(res.unreadCount);
    } catch {
      // Silently ignore
    }
  }, []);

  useEffect(() => { void loadNotifications(); }, [loadNotifications]);

  const handleOpenNotifications = () => {
    setNotifOpen(true);
    void loadNotifications();
  };

  const handleMarkRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      toast.error('Failed to update notification');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      toast.error('Failed to mark all notifications as read');
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/login', { replace: true });
  };

  const displayName = user?.fullName ?? 'User';
  const displaySub = user?.company || user?.role || 'Shnoor LLC';
  const avatarInitial = displayName[0]?.toUpperCase() ?? 'U';

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-ink/40 z-20 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-white border-r border-line
          flex flex-col z-30 transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-auto
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-line">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-ink tracking-tight">TaskFlow</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={handleOpenNotifications}
              className="relative p-1.5 rounded-lg hover:bg-page text-muted hover:text-primary transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={onClose}
              className="lg:hidden p-1 rounded-lg hover:bg-page text-muted"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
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
                    ? 'bg-primary-soft text-primary'
                    : 'text-muted hover:bg-page hover:text-ink'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User profile */}
        <div className="px-4 py-3 border-t border-line">
          {isRunning && (
            <NavLink
              to="/timer"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2 mb-2 rounded-xl bg-primary-soft border border-primary/20 hover:bg-primary-soft transition-colors"
            >
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse shrink-0" />
              <span className="text-xs font-semibold text-primary tabular-nums">
                {formatTime(secondsLeft)}
              </span>
              <span className="text-xs text-primary/70 ml-auto">
                {mode === 'work' ? 'Focus' : 'Break'}
              </span>
            </NavLink>
          )}

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-sm font-semibold shrink-0">
              {avatarInitial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink truncate">{displayName}</p>
              <p className="text-xs text-muted truncate">
                {displaySub} {user?.role ? `· ${user.role}` : ''}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg hover:bg-red-50 text-muted hover:text-red-500 transition-colors"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {notifOpen && (
        <Modal title="Notifications" onClose={() => setNotifOpen(false)}>
          <div className="space-y-3">
            {unreadCount > 0 && (
              <div className="flex justify-end">
                <button
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all as read
                </button>
              </div>
            )}
            {notifications.length === 0 ? (
              <p className="text-sm text-muted text-center py-6">No notifications yet.</p>
            ) : (
              <ul className="divide-y divide-line max-h-80 overflow-y-auto">
                {notifications.map((n) => (
                  <li
                    key={n.id}
                    className={`py-3 px-2 rounded-lg flex items-start justify-between gap-3 ${
                      n.isRead ? 'opacity-70' : 'bg-primary-soft'
                    }`}
                  >
                    <div>
                      <p className="text-sm text-ink">{n.message}</p>
                      <p className="text-xs text-muted mt-0.5">
                        {new Date(n.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {!n.isRead && (
                      <button
                        onClick={() => handleMarkRead(n.id)}
                        className="text-xs font-medium text-primary hover:underline shrink-0"
                      >
                        Mark read
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
