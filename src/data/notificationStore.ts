// ====================================================================
// notificationStore.ts — Shared notification store backed by
// localStorage. Starts with 3 sample notifications. New admin actions
// add a notification so the bell badge count goes up automatically.
// ====================================================================

import { useSyncExternalStore } from 'react';

export interface AppNotification {
  id: string;
  icon: 'malware' | 'offline' | 'restore' | 'add' | 'remove' | 'update' | 'config';
  title: string;
  message: string;
  time: string;      // e.g. "5 min ago"
  read: boolean;
  page?: string;     // which page to navigate to when clicked
}

const STORAGE_KEY = 'aisec-notifications';

// Seed notifications shown on first visit.
const sampleNotifications: AppNotification[] = [
  { id: 'n-1', icon: 'malware', title: 'Malware detected', message: 'Malware detected on FIN-WS-014', time: '2 min ago', read: false, page: 'response' },
  { id: 'n-2', icon: 'offline', title: 'Agent offline', message: 'Agent offline: SALES-WS-011', time: '8 min ago', read: false, page: 'endpoints' },
  { id: 'n-3', icon: 'restore', title: 'File restore request', message: 'File restore request pending for HR-WS-007', time: '15 min ago', read: false, page: 'response' },
];

function load(): AppNotification[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return sampleNotifications;
    return JSON.parse(raw) as AppNotification[];
  } catch {
    return sampleNotifications;
  }
}

function save(notifs: AppNotification[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifs));
  } catch {
    // ignore quota errors
  }
}

let notifications: AppNotification[] = load();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => fn());
}

export function subscribeNotifications(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useNotifications(): AppNotification[] {
  return useSyncExternalStore(subscribeNotifications, () => notifications);
}

export function unreadCount(): number {
  return notifications.filter((n) => !n.read).length;
}

// Mark one notification as read.
export function markAsRead(id: string) {
  notifications = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
  save(notifications);
  emit();
}

// Mark all as read.
export function markAllAsRead() {
  notifications = notifications.map((n) => ({ ...n, read: true }));
  save(notifications);
  emit();
}

// Add a new notification from an admin action.
export function addNotification(params: {
  icon: AppNotification['icon'];
  title: string;
  message: string;
  page?: string;
}) {
  const entry: AppNotification = {
    id: `n-${Date.now()}`,
    icon: params.icon,
    title: params.title,
    message: params.message,
    time: 'Just now',
    read: false,
    page: params.page,
  };
  notifications = [entry, ...notifications];
  save(notifications);
  emit();
}
