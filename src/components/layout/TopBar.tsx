// ====================================================================
// TopBar.tsx — Page header with the dark mode toggle and a working
// notifications bell. The bell shows a red badge with the unread count,
// opens a dropdown panel, supports "mark all as read" and "mark one as
// read", closes on outside-click / Escape, and works in light + dark.
// ====================================================================

import { useEffect, useRef, useState } from 'react';
import {
  Bell, Moon, Sun, X, ShieldAlert, WifiOff, RotateCcw,
  Monitor, Plus, Trash2, Wrench, Settings as SettingsIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { useTheme, toggleTheme } from '@/data/themeStore';
import {
  useNotifications, markAsRead, markAllAsRead, unreadCount,
  type AppNotification,
} from '@/data/notificationStore';
import type { PageKey } from './Sidebar';

interface TopBarProps {
  title: string;
  subtitle: string;
  onNavigate: (page: PageKey) => void;
}

// Map each notification icon type to a lucide icon + colour.
const iconMap: Record<AppNotification['icon'], { icon: LucideIcon; color: string }> = {
  malware: { icon: ShieldAlert, color: 'text-red-500' },
  offline: { icon: WifiOff, color: 'text-amber-500' },
  restore: { icon: RotateCcw, color: 'text-aisec-600' },
  add: { icon: Plus, color: 'text-green-600' },
  remove: { icon: Trash2, color: 'text-red-600' },
  update: { icon: Wrench, color: 'text-aisec-600' },
  config: { icon: SettingsIcon, color: 'text-navy-500' },
};

export default function TopBar({ title, subtitle, onNavigate }: TopBarProps) {
  const { user } = useAuth();
  const theme = useTheme();
  const notifications = useNotifications();
  const unread = unreadCount();

  const displayName = user?.user_metadata.display_name || user?.email?.split('@')[0] || 'Administrator';
  const initials = displayName.split(/\s+/).map((part: string) => part[0]).join('').slice(0, 2).toUpperCase();

  // Notifications dropdown open / closed.
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close the dropdown on outside-click.
  useEffect(() => {
    if (!notifOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [notifOpen]);

  // Close the dropdown on Escape.
  useEffect(() => {
    if (!notifOpen) return;
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setNotifOpen(false); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [notifOpen]);

  // Click a notification: mark as read, navigate, close.
  const handleNotifClick = (n: AppNotification) => {
    markAsRead(n.id);
    setNotifOpen(false);
    if (n.page) {
      onNavigate(n.page as PageKey);
    }
  };

  return (
    <header className="flex items-center justify-between border-b border-navy-200 bg-white px-6 py-4">
      <div className="flex flex-col">
        <h1 className="text-xl font-bold text-navy-900">{title}</h1>
        <p className="mt-0.5 text-sm text-navy-400">{subtitle}</p>
      </div>
      <div className="flex items-center gap-4">
        {/* Dark mode toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-navy-500 transition-colors hover:bg-navy-50"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications bell + dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((open) => !open)}
            aria-label="Notifications"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-navy-500 transition-colors hover:bg-navy-50"
          >
            <Bell size={18} />
          </button>
          {/* Red badge — hidden when unread count is 0 */}
          {unread > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
              {unread}
            </span>
          )}

          {/* Dropdown panel */}
          {notifOpen && (
            <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-xl border border-navy-200 bg-white shadow-lg">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-navy-100 px-4 py-3">
                <span className="text-sm font-bold text-navy-900">Notifications</span>
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="text-xs font-medium text-aisec-600 hover:text-aisec-800"
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              {/* List */}
              <div className="max-h-80 overflow-y-auto scrollbar-thin">
                {notifications.length === 0 ? (
                  <div className="px-4 py-10 text-center text-sm text-navy-400">No notifications</div>
                ) : (
                  notifications.map((n) => {
                    const config = iconMap[n.icon];
                    const Icon = config.icon;
                    return (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => handleNotifClick(n)}
                        className="flex w-full items-start gap-3 border-b border-navy-50 px-4 py-3 text-left transition-colors last:border-0 hover:bg-navy-50/60"
                      >
                        <Icon size={18} className={`mt-0.5 flex-shrink-0 ${config.color}`} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-navy-800">{n.title}</span>
                            {!n.read && <span className="h-2 w-2 flex-shrink-0 rounded-full bg-aisec-500" />}
                          </div>
                          <p className="mt-0.5 text-xs text-navy-500">{n.message}</p>
                          <span className="mt-1 block text-[10px] text-navy-400">{n.time}</span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile avatar */}
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-aisec-600 text-xs font-bold text-white" title={user?.email ?? 'Administrator'}>
          {initials}
        </div>
      </div>
    </header>
  );
}
