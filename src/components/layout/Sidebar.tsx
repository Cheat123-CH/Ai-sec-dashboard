import {
  LayoutDashboard, Monitor, ShieldAlert, ScrollText, Bot, Settings,
  Shield, ChevronDown,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { logout } from '@/pages/LogoutScreen';
import { useAuth } from '@/auth/AuthContext';
import { useEndpoints, useQuarantine } from '@/data/store';

export type PageKey = 'overview' | 'endpoints' | 'enroll-endpoint' | 'response' | 'admin-log' | 'ai-assistant' | 'settings' | 'card-detail';

interface SidebarProps {
  active: PageKey;
  onNavigate: (page: PageKey) => void;
}

interface MenuItem {
  key: PageKey;
  label: string;
  icon: LucideIcon;
  badge?: { text: string; variant: 'red' | 'ai' };
}

const menuItems: MenuItem[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'endpoints', label: 'Endpoints', icon: Monitor, badge: { text: '12', variant: 'red' } },
  { key: 'response', label: 'Quarantine & Restoration', icon: ShieldAlert, badge: { text: '6', variant: 'red' } },
  { key: 'admin-log', label: 'Audit Log', icon: ScrollText },
  { key: 'ai-assistant', label: 'AI Assistant', icon: Bot, badge: { text: 'AI', variant: 'ai' } },
  { key: 'settings', label: 'Setting', icon: Settings },
];

export default function Sidebar({ active, onNavigate }: SidebarProps) {
  const { user, signOut } = useAuth();
  const endpoints = useEndpoints();
  const quarantine = useQuarantine();
  const [profileOpen, setProfileOpen] = useState(false);
  const displayName = user?.user_metadata.display_name || user?.email?.split('@')[0] || 'Administrator';
  const initials = displayName.split(/\s+/).map((part: string) => part[0]).join('').slice(0, 2).toUpperCase();

  return (
    <aside className="flex w-60 flex-shrink-0 flex-col border-r border-navy-200 bg-white">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-aisec-600 shadow-sm">
          <Shield className="h-5 w-5 text-white" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold tracking-tight text-navy-900">AI-SEC</span>
          <span className="text-[10px] font-medium tracking-wide text-navy-400">ENDPOINT PROTECTION</span>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
        {menuItems.map((item) => {
          const isActive = item.key === active;
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              onClick={() => onNavigate(item.key)}
              className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? 'bg-aisec-50 text-aisec-700'
                  : 'text-navy-500 hover:bg-navy-50 hover:text-navy-700'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-aisec-600' : 'text-navy-400 group-hover:text-navy-600'} />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    item.badge.variant === 'red'
                      ? 'bg-red-500 text-white'
                      : 'bg-aisec-500 text-white'
                  }`}
                >
                  {item.key === 'endpoints' ? endpoints.length : item.key === 'response' ? quarantine.length : item.badge.text}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User profile */}
      <div className="relative border-t border-navy-100 px-3 py-3">
        {profileOpen && (
          <div className="absolute bottom-[76px] left-3 right-3 rounded-xl border border-navy-200 bg-white p-2 shadow-lg">
            <div className="border-b border-navy-100 px-3 py-2"><p className="truncate text-xs font-medium text-navy-700">{user?.email}</p><p className="mt-0.5 text-[11px] text-navy-400">Administrator session</p></div>
            <button type="button" onClick={() => { setProfileOpen(false); logout(); void signOut(); }} className="mt-1 flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50">Sign out</button>
          </div>
        )}
        <button type="button" onClick={() => setProfileOpen((open) => !open)} className="flex w-full items-center gap-3 rounded-lg p-2 transition-colors hover:bg-navy-50">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-aisec-600 text-xs font-bold text-white">{initials}</div>
          <div className="flex min-w-0 flex-1 flex-col text-left">
            <span className="truncate text-sm font-semibold text-navy-800">{displayName}</span>
            <span className="text-[11px] text-navy-400">Security Administrator</span>
          </div>
          <ChevronDown size={16} className={`text-navy-300 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>
    </aside>
  );
}
