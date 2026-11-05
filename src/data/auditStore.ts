// ====================================================================
// auditStore.ts — Shared audit log store backed by localStorage.
// Every admin action calls addAuditLog() so the Audit Log page stays
// live without a manual refresh. Newest entries go first.
// ====================================================================

import { useSyncExternalStore } from 'react';

// The kinds of admin action we record.
export type AuditActionType = 'Add' | 'Remove' | 'Update' | 'Restore';
export type AuditStatus = 'Success' | 'Failed';

export interface AuditEntry {
  id: string;
  timestamp: string;          // e.g. "05 Nov 2026, 14:32"
  timestampWithSeconds: string; // e.g. "05 Nov 2026, 14:32:08"
  actor: string;              // admin name
  actionType: AuditActionType;
  target: string;             // agent name, config name, or file name
  details: string;
  status: AuditStatus;
}

const STORAGE_KEY = 'aisec-audit-log';

// ---- helpers ----
function now(): { timestamp: string; timestampWithSeconds: string } {
  const d = new Date();
  const day = d.getDate().toString().padStart(2, '0');
  const month = d.toLocaleString('en-GB', { month: 'short' });
  const year = d.getFullYear();
  const hh = d.getHours().toString().padStart(2, '0');
  const mm = d.getMinutes().toString().padStart(2, '0');
  const ss = d.getSeconds().toString().padStart(2, '0');
  return {
    timestamp: `${day} ${month} ${year}, ${hh}:${mm}`,
    timestampWithSeconds: `${day} ${month} ${year}, ${hh}:${mm}:${ss}`,
  };
}

function load(): AuditEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as AuditEntry[];
  } catch {
    return [];
  }
}

function save(entries: AuditEntry[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // ignore quota errors
  }
}

// ---- in-memory state + subscription (same pattern as store.ts) ----
let entries: AuditEntry[] = load();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => fn());
}

export function subscribeAudit(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

// React hook — components use this to read the live audit log.
export function useAuditLog(): AuditEntry[] {
  return useSyncExternalStore(subscribeAudit, () => entries);
}

// ---- the shared function every admin action calls ----
export function addAuditLog(params: {
  actionType: AuditActionType;
  target: string;
  details: string;
  actor?: string;    // admin name; defaults to "Admin"
  status?: AuditStatus; // defaults to "Success"
}): void {
  const { timestamp, timestampWithSeconds } = now();
  const entry: AuditEntry = {
    id: `LOG-${Date.now()}`,
    timestamp,
    timestampWithSeconds,
    actor: params.actor || 'Admin',
    actionType: params.actionType,
    target: params.target,
    details: params.details,
    status: params.status ?? 'Success',
  };
  // Newest first.
  entries = [entry, ...entries];
  save(entries);
  emit();
}
