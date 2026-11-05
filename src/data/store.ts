// ====================================================================
// store.ts — The single source of truth for the whole dashboard.
// Every page, card, table and counter reads from the lists in this file.
// When you add or remove an item here (or via the buttons on screen),
// the numbers update everywhere automatically.
// ====================================================================

import { useSyncExternalStore } from 'react';

// ----- Types: the shape of each kind of data -----

export type ThreatColor = 'red' | 'blue' | 'green';
// The two action-column labels used everywhere in the dashboard.
export type QuarantineStatus = 'Quarantine' | 'Request Restore';
export type AgentHealth = 'Healthy' | 'Needs Attention' | 'Critical' | 'Offline';
export type EndpointStatus = 'Active' | 'Warning' | 'Critical';

export interface EndpointItem {
  id: string;
  hostname: string;
  department: string;
  endpointId: string;
  os: string;
  agentVersion: string;
  status: EndpointStatus;
  lastHeartbeat: string;
  agentHealth: AgentHealth;
  openAlerts: number;
}

export interface QuarantineItem {
  id: string;
  file: string;
  path: string;
  endpoint: string;
  user: string;
  threat: string;
  threatType: string;
  date: string;
  time: string;
  status: QuarantineStatus;
  color: ThreatColor;
  size: string;
  hash: string;
  severity: string;
  detectedBy: string;
  detectedOn: string;
  operatingSystem: string;
  deviceId: string;
  lastCheckIn: string;
}

export interface LogItem {
  id: string;
  action: string;
  actor: string;
  target: string;
  timestamp: string;
  timestampWithSeconds: string;
  level: 'Info' | 'Warning' | 'Critical';
  eventType: string;
  result: 'Successful' | 'Failed';
  description: string;
  source: string;
  endpointId: string;
}

// ----- The real data (three lists) -----
// These are the only lists the dashboard uses. Add or remove rows here
// and every page, card and counter follows along.

let endpoints: EndpointItem[] = [
  { id: '1', hostname: 'FIN-WS-014', department: 'Finance', endpointId: 'EP-9821', os: 'Windows 11 Pro 23H2', agentVersion: '3.2.1', status: 'Critical', lastHeartbeat: '2 min ago', agentHealth: 'Critical', openAlerts: 3 },
  { id: '2', hostname: 'HR-WS-007', department: 'Human Resources', endpointId: 'EP-9818', os: 'Windows 11 Pro 23H2', agentVersion: '3.2.1', status: 'Warning', lastHeartbeat: '1 min ago', agentHealth: 'Needs Attention', openAlerts: 2 },
  { id: '3', hostname: 'OPS-WS-002', department: 'Operations', endpointId: 'EP-9803', os: 'Windows 10 Pro 22H2', agentVersion: '3.2.0', status: 'Warning', lastHeartbeat: '3 min ago', agentHealth: 'Needs Attention', openAlerts: 2 },
  { id: '4', hostname: 'ACC-WS-021', department: 'Accounting', endpointId: 'EP-9835', os: 'Windows 11 Pro 23H2', agentVersion: '3.2.1', status: 'Active', lastHeartbeat: '1 min ago', agentHealth: 'Healthy', openAlerts: 1 },
  { id: '5', hostname: 'DEV-WS-005', department: 'Engineering', endpointId: 'EP-9809', os: 'Windows 11 Pro 23H2', agentVersion: '3.2.1', status: 'Active', lastHeartbeat: '2 min ago', agentHealth: 'Healthy', openAlerts: 0 },
  { id: '6', hostname: 'SALES-WS-011', department: 'Sales', endpointId: 'EP-9826', os: 'Windows 10 Pro 22H2', agentVersion: '3.1.8', status: 'Active', lastHeartbeat: '47 min ago', agentHealth: 'Offline', openAlerts: 3 },
  { id: '7', hostname: 'MKT-WS-003', department: 'Marketing', endpointId: 'EP-9805', os: 'Windows 11 Pro 23H2', agentVersion: '3.2.1', status: 'Active', lastHeartbeat: '1 min ago', agentHealth: 'Healthy', openAlerts: 0 },
  { id: '8', hostname: 'IT-WS-001', department: 'IT', endpointId: 'EP-9801', os: 'Windows 11 Pro 23H2', agentVersion: '3.2.1', status: 'Active', lastHeartbeat: '30 sec ago', agentHealth: 'Healthy', openAlerts: 1 },
  { id: '9', hostname: 'LEG-WS-009', department: 'Legal', endpointId: 'EP-9820', os: 'Windows 10 Pro 22H2', agentVersion: '3.2.0', status: 'Warning', lastHeartbeat: '5 min ago', agentHealth: 'Needs Attention', openAlerts: 1 },
  { id: '10', hostname: 'HR-WS-019', department: 'Human Resources', endpointId: 'EP-9830', os: 'Windows 11 Pro 23H2', agentVersion: '3.2.1', status: 'Active', lastHeartbeat: '2 min ago', agentHealth: 'Healthy', openAlerts: 0 },
  { id: '11', hostname: 'FIN-WS-022', department: 'Finance', endpointId: 'EP-9836', os: 'Windows 11 Pro 23H2', agentVersion: '3.2.1', status: 'Active', lastHeartbeat: '1 min ago', agentHealth: 'Healthy', openAlerts: 0 },
  { id: '12', hostname: 'OPS-WS-031', department: 'Operations', endpointId: 'EP-9841', os: 'Windows 10 Pro 22H2', agentVersion: '3.1.8', status: 'Critical', lastHeartbeat: '12 min ago', agentHealth: 'Critical', openAlerts: 4 },
];

let quarantine: QuarantineItem[] = [
  { id: 'R-3008', file: 'invoice.exe', path: 'C:\\Users\\jdoe\\Downloads\\invoice.exe', endpoint: 'FIN-WS-014', user: 'Amelia Rahman', threat: 'Malicious File', threatType: 'Suspicious behavior', date: '22 Oct 2025', time: '09:14', status: 'Request Restore', color: 'red', size: '2.4 MB', hash: 'a3f5e2d4e1b6c72f8a9d2b4c6e7f103a8b5c9d1e2f4a6b8c0d3e5f7a9b1c2d4', severity: 'High', detectedBy: 'AI-SEC Endpoint Protection', detectedOn: '22 Oct 2025, 09:14 (GMT+7)', operatingSystem: 'Windows 11', deviceId: 'd8f4e7c2-9a1b-4e3f-b6c2-71d4a8f90325', lastCheckIn: '22 Oct 2025, 09:16 (GMT+7)' },
  { id: 'R-3007', file: 'MaliciousEntry', path: 'HKLM\\SOFTWARE\\MaliciousEntry', endpoint: 'HR-WS-007', user: 'Amelia Rahman', threat: 'Registry Modification', threatType: 'Persistence', date: '22 Oct 2025', time: '08:52', status: 'Request Restore', color: 'blue', size: '12 KB', hash: 'b2d4f6a8c0e1b3d5f7a9c2e4b6d8f0a1c3e5b7d9f2a4c6e8b0d2f4a6c8e1b3', severity: 'High', detectedBy: 'AI-SEC Endpoint Protection', detectedOn: '22 Oct 2025, 08:52 (GMT+7)', operatingSystem: 'Windows 11', deviceId: 'a4c8e2f1-7b3d-49e6-8c10-5d2a9f7b4318', lastCheckIn: '22 Oct 2025, 08:55 (GMT+7)' },
  { id: 'R-3006', file: 'powershell.exe', path: 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe', endpoint: 'OPS-WS-002', user: 'System (Auto)', threat: 'Command Injection', threatType: 'Encoded command', date: '22 Oct 2025', time: '08:31', status: 'Request Restore', color: 'green', size: '448 KB', hash: 'c1e3a5f7b9d2e4c6a8f0b2d4e6c8a1f3b5d7e9c2a4f6b8d0e2c4a6f8b1d3e5', severity: 'High', detectedBy: 'AI-SEC Endpoint Protection', detectedOn: '22 Oct 2025, 08:31 (GMT+7)', operatingSystem: 'Windows 10', deviceId: 'f1a6d3b8-2c9e-45f7-a104-6b8d2e9c5317', lastCheckIn: '22 Oct 2025, 08:34 (GMT+7)' },
  { id: 'R-3005', file: 'agent.dll', path: 'C:\\ProgramData\\tmp\\agent.dll', endpoint: 'ACC-WS-021', user: 'System (Auto)', threat: 'C2 Beacon', threatType: 'External connection', date: '21 Oct 2025', time: '18:22', status: 'Quarantine', color: 'red', size: '1.1 MB', hash: 'd4f6b8a0c2e4f7a9b1d3e5c7a9f2b4d6e8c0a2f4b6d8e1c3a5f7b9d2e4c6a8', severity: 'High', detectedBy: 'AI-SEC Endpoint Protection', detectedOn: '21 Oct 2025, 18:22 (GMT+7)', operatingSystem: 'Windows 11', deviceId: 'c7e2a9f4-1b6d-48c3-a805-9e2f7b4d1638', lastCheckIn: '21 Oct 2025, 18:25 (GMT+7)' },
  { id: 'R-3004', file: 'updater.exe', path: 'C:\\Users\\public\\Updater.exe', endpoint: 'DEV-WS-005', user: 'Amelia Rahman', threat: 'PUP', threatType: 'Potentially unwanted program', date: '21 Oct 2025', time: '16:05', status: 'Quarantine', color: 'blue', size: '3.8 MB', hash: 'e5c7a9b1d3f6e8c0a2b4d6f8a1c3e5b7d9f2a4c6e8b0d2f4a6c8e1b3d5f7a9', severity: 'High', detectedBy: 'AI-SEC Endpoint Protection', detectedOn: '21 Oct 2025, 16:05 (GMT+7)', operatingSystem: 'Windows 11', deviceId: 'b9d4f1a7-6c2e-43f8-a105-7b3d9e2c4816', lastCheckIn: '21 Oct 2025, 16:08 (GMT+7)' },
  { id: 'R-3003', file: 'create_tn.bat', path: 'C:\\Users\\public\\create_tn.bat', endpoint: 'SALES-WS-011', user: 'System (Auto)', threat: 'Suspicious Activity', threatType: 'Scheduled task', date: '21 Oct 2025', time: '14:38', status: 'Quarantine', color: 'red', size: '4 KB', hash: 'f6d8b0e2c4a6f8b1d3e5c7a9b2d4f6e8c0a2b4d6f8e1c3a5b7d9f2e4c6a8b0', severity: 'High', detectedBy: 'AI-SEC Endpoint Protection', detectedOn: '21 Oct 2025, 14:38 (GMT+7)', operatingSystem: 'Windows 10', deviceId: 'e3a8c5f1-9d2b-47e6-b104-6c8f2a7d5319', lastCheckIn: '21 Oct 2025, 14:41 (GMT+7)' },
];

let logs: LogItem[] = [
  { id: 'LOG-0042', action: 'Isolated endpoint', actor: 'Amelia Rahman', target: 'FIN-WS-014', timestamp: '22 Oct 2025, 09:14', timestampWithSeconds: '22 Oct 2025, 09:14:32', level: 'Critical', eventType: 'Security Response', result: 'Successful', description: 'The endpoint was isolated from the network to prevent potential security threats from spreading. Network access was restricted while local security controls remained active.', source: 'Admin Console', endpointId: 'FIN-WS-014' },
  { id: 'LOG-0041', action: 'Updated alert thresholds', actor: 'Amelia Rahman', target: 'Alert thresholds', timestamp: '22 Oct 2025, 08:30', timestampWithSeconds: '22 Oct 2025, 08:30:14', level: 'Info', eventType: 'Configuration Change', result: 'Successful', description: 'Alert thresholds were updated for the endpoint detection policy.', source: 'Admin Console', endpointId: 'Policy-THR-01' },
  { id: 'LOG-0040', action: 'Enrolled new endpoint', actor: 'Amelia Rahman', target: 'ACC-WS-021', timestamp: '21 Oct 2025, 16:45', timestampWithSeconds: '21 Oct 2025, 16:45:08', level: 'Info', eventType: 'Endpoint Management', result: 'Successful', description: 'A new endpoint was enrolled and assigned to the accounting device group.', source: 'Admin Console', endpointId: 'ACC-WS-021' },
  { id: 'LOG-0039', action: 'Tamper protection triggered', actor: 'System (Auto)', target: 'SALES-WS-011', timestamp: '21 Oct 2025, 14:22', timestampWithSeconds: '21 Oct 2025, 14:22:44', level: 'Warning', eventType: 'Agent Protection', result: 'Successful', description: 'Tamper protection blocked an attempt to stop the endpoint protection service.', source: 'Endpoint Agent', endpointId: 'SALES-WS-011' },
  { id: 'LOG-0038', action: 'Response request failed', actor: 'System (Auto)', target: 'R-3002', timestamp: '21 Oct 2025, 14:38', timestampWithSeconds: '21 Oct 2025, 14:38:19', level: 'Warning', eventType: 'Security Response', result: 'Failed', description: 'The response request could not be completed because the endpoint was unavailable.', source: 'Response Centre', endpointId: 'FIN-WS-014' },
  { id: 'LOG-0037', action: 'Disabled read-only analyst mode', actor: 'Amelia Rahman', target: 'Security preferences', timestamp: '20 Oct 2025, 17:10', timestampWithSeconds: '20 Oct 2025, 17:10:05', level: 'Info', eventType: 'Configuration Change', result: 'Successful', description: 'Read-only analyst mode was disabled for the administrator console.', source: 'Admin Console', endpointId: 'Security preferences' },
  { id: 'LOG-0036', action: 'Agent upgraded', actor: 'System (Auto)', target: 'OPS-WS-002 (v3.1.8 → v3.2.0)', timestamp: '20 Oct 2025, 11:05', timestampWithSeconds: '20 Oct 2025, 11:05:27', level: 'Info', eventType: 'Agent Management', result: 'Successful', description: 'The endpoint agent was upgraded to the latest approved version.', source: 'Agent Manager', endpointId: 'OPS-WS-002' },
];

// ----- Chart data (small fixed datasets used by the Overview charts) -----

export const alertSeverityData = [
  { label: 'Critical', value: 4, color: '#ef4444' },
  { label: 'High', value: 5, color: '#f97316' },
  { label: 'Medium', value: 2, color: '#eab308' },
  { label: 'Low', value: 0, color: '#22c55e' },
];

export const endpointStatusData = [
  { label: 'Active', value: 8, color: '#22c55e' },
  { label: 'Warning', value: 2, color: '#f59e0b' },
  { label: 'Critical', value: 2, color: '#ef4444' },
];

export const alertTrendData = {
  days: ['13 Oct', '14 Oct', '15 Oct', '16 Oct', '17 Oct', '18 Oct', '19 Oct'],
  critical: [2, 3, 1, 4, 3, 5, 4],
  high: [4, 5, 3, 6, 4, 7, 5],
  mediumLow: [6, 7, 5, 8, 6, 9, 2],
};

// ----- Subscription system -----
// This lets React components re-render automatically whenever the data
// changes. A component calls one of the hooks below (useEndpoints, etc.)
// and it stays in sync with the lists above.

const listeners = new Set<() => void>();

// Tell every listening component that the data changed.
function emit() {
  listeners.forEach((fn) => fn());
}

// A component gives us its update function; we return a way to stop.
export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

// ----- React hooks: the way pages read the live data -----

export function useEndpoints() {
  // useSyncExternalStore keeps this hook in sync with the endpoints list.
  return useSyncExternalStore(subscribe, () => endpoints);
}

export function useQuarantine() {
  return useSyncExternalStore(subscribe, () => quarantine);
}

export function useLogs() {
  return useSyncExternalStore(subscribe, () => logs);
}

// ----- Actions: the way pages change the data -----
// Each action updates the list and calls emit() so every card and table
// refreshes immediately.

// Add a new endpoint (used by the enrollment page).
export function addEndpoint(item: EndpointItem) {
  endpoints = [...endpoints, item];
  emit();
}

// Move a "Request Restore" file into quarantine (status -> Quarantine).
export function quarantineFile(id: string) {
  quarantine = quarantine.map((item) =>
    item.id === id ? { ...item, status: 'Quarantine' } : item
  );
  emit();
}

// Quarantine several files at once (used by the bulk button).
export function bulkQuarantine(ids: string[]) {
  const set = new Set(ids);
  quarantine = quarantine.map((item) =>
    set.has(item.id) ? { ...item, status: 'Quarantine' } : item
  );
  emit();
}

// Restore a quarantined file: remove it from the quarantine list entirely.
// The counts drop because the item is gone.
export function restoreFile(id: string) {
  quarantine = quarantine.filter((item) => item.id !== id);
  emit();
}

// ----- Card keys: which card was clicked, for the "card detail" page -----
// These are the clickable cards on the Overview and Endpoints pages.

export type CardKey =
  | 'total-endpoints' | 'online-endpoints' | 'offline-endpoints'
  | 'total-quarantine' | 'restore-requests'
  | 'critical-endpoints' | 'needs-attention' | 'healthy-endpoints'
  | 'qr-total-quarantine' | 'qr-request-restore'
  | 'qr-completed' | 'qr-rejected';

// Small helper: given a card key, return the matching endpoints or
// quarantine rows. The number on the card always equals the row count here.
export function getCardRows(key: CardKey): { title: string; subtitle: string; rows: (EndpointItem | QuarantineItem)[]; kind: 'endpoint' | 'quarantine' } {
  switch (key) {
    case 'total-endpoints':
      return { title: 'Total Endpoints', subtitle: `${endpoints.length} enrolled devices`, rows: endpoints, kind: 'endpoint' };
    case 'online-endpoints':
      return { title: 'Online Endpoints', subtitle: `${endpoints.filter((e) => e.agentHealth !== 'Offline').length} online`, rows: endpoints.filter((e) => e.agentHealth !== 'Offline'), kind: 'endpoint' };
    case 'offline-endpoints':
      return { title: 'Offline Endpoints', subtitle: `${endpoints.filter((e) => e.agentHealth === 'Offline').length} offline`, rows: endpoints.filter((e) => e.agentHealth === 'Offline'), kind: 'endpoint' };
    case 'healthy-endpoints':
      return { title: 'Healthy Endpoints', subtitle: `${endpoints.filter((e) => e.agentHealth === 'Healthy').length} healthy`, rows: endpoints.filter((e) => e.agentHealth === 'Healthy'), kind: 'endpoint' };
    case 'needs-attention':
      return { title: 'Agents Needing Attention', subtitle: `${endpoints.filter((e) => e.agentHealth === 'Needs Attention').length} need attention`, rows: endpoints.filter((e) => e.agentHealth === 'Needs Attention'), kind: 'endpoint' };
    case 'critical-endpoints':
      return { title: 'Critical Endpoints', subtitle: `${endpoints.filter((e) => e.status === 'Critical').length} critical`, rows: endpoints.filter((e) => e.status === 'Critical'), kind: 'endpoint' };
    case 'total-quarantine':
      return { title: 'Total Quarantine', subtitle: `${quarantine.filter((q) => q.status === 'Quarantine').length} quarantined files`, rows: quarantine.filter((q) => q.status === 'Quarantine'), kind: 'quarantine' };
    case 'restore-requests':
      return { title: 'Restore Requests', subtitle: `${quarantine.filter((q) => q.status === 'Request Restore').length} pending review`, rows: quarantine.filter((q) => q.status === 'Request Restore'), kind: 'quarantine' };
    // ---- Cards on the Quarantine & Restoration page ----
    case 'qr-total-quarantine':
      return { title: 'Total Quarantined Files', subtitle: `${quarantine.filter((q) => q.status === 'Quarantine').length} quarantined files`, rows: quarantine.filter((q) => q.status === 'Quarantine'), kind: 'quarantine' };
    case 'qr-request-restore':
      return { title: 'Request Restore', subtitle: `${quarantine.filter((q) => q.status === 'Request Restore').length} files awaiting restore`, rows: quarantine.filter((q) => q.status === 'Request Restore'), kind: 'quarantine' };
    case 'qr-completed':
      return { title: 'Completed Restorations', subtitle: '0 completed restorations', rows: [], kind: 'quarantine' };
    case 'qr-rejected':
      return { title: 'Rejected Requests', subtitle: '0 rejected requests', rows: [], kind: 'quarantine' };
    default:
      return { title: '', subtitle: '', rows: [], kind: 'endpoint' };
  }
}
