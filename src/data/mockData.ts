export type SeverityLevel = 'Critical' | 'High' | 'Medium' | 'Low';
export type EndpointStatus = 'Active' | 'Warning' | 'Critical';
export type AgentHealth = 'Healthy' | 'Needs Attention' | 'Critical' | 'Offline';
export type ResponseStatus = 'Completed' | 'Pending' | 'Failed';

export interface Alert {
  id: string;
  severity: SeverityLevel;
  title: string;
  endpoint: string;
  detected: string;
  status: 'Open' | 'Investigating' | 'Resolved';
}

export interface Endpoint {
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

export interface ResponseRequest {
  id: string;
  endpoint: string;
  target: string;
  requestedBy: string;
  requestTime: string;
  status: ResponseStatus;
}

export const alerts: Alert[] = [
  { id: 'ALR-2041', severity: 'Critical', title: 'Ransomware behaviour detected', endpoint: 'FIN-WS-014', detected: '2 min ago', status: 'Open' },
  { id: 'ALR-2040', severity: 'High', title: 'Suspicious PowerShell execution', endpoint: 'HR-WS-007', detected: '14 min ago', status: 'Investigating' },
  { id: 'ALR-2039', severity: 'High', title: 'Unauthorised registry modification', endpoint: 'OPS-WS-002', detected: '31 min ago', status: 'Investigating' },
  { id: 'ALR-2038', severity: 'Medium', title: 'Anomalous network beaconing', endpoint: 'ACC-WS-021', detected: '1 hr ago', status: 'Open' },
  { id: 'ALR-2037', severity: 'Medium', title: 'Credential dumping attempt blocked', endpoint: 'DEV-WS-005', detected: '2 hr ago', status: 'Resolved' },
];

export const endpoints: Endpoint[] = [
  { id: '1', hostname: 'FIN-WS-014', department: 'Finance', endpointId: 'EP-9821', os: 'Windows 11 Pro 23H2', agentVersion: '3.2.1', status: 'Critical', lastHeartbeat: '2 min ago', agentHealth: 'Critical', openAlerts: 3 },
  { id: '2', hostname: 'HR-WS-007', department: 'Human Resources', endpointId: 'EP-9818', os: 'Windows 11 Pro 23H2', agentVersion: '3.2.1', status: 'Warning', lastHeartbeat: '1 min ago', agentHealth: 'Needs Attention', openAlerts: 2 },
  { id: '3', hostname: 'OPS-WS-002', department: 'Operations', endpointId: 'EP-9803', os: 'Windows 10 Pro 22H2', agentVersion: '3.2.0', status: 'Warning', lastHeartbeat: '3 min ago', agentHealth: 'Needs Attention', openAlerts: 2 },
  { id: '4', hostname: 'ACC-WS-021', department: 'Accounting', endpointId: 'EP-9835', os: 'Windows 11 Pro 23H2', agentVersion: '3.2.1', status: 'Active', lastHeartbeat: '1 min ago', agentHealth: 'Healthy', openAlerts: 1 },
  { id: '5', hostname: 'DEV-WS-005', department: 'Engineering', endpointId: 'EP-9809', os: 'Windows 11 Pro 23H2', agentVersion: '3.2.1', status: 'Active', lastHeartbeat: '2 min ago', agentHealth: 'Healthy', openAlerts: 0 },
  { id: '6', hostname: 'SALES-WS-011', department: 'Sales', endpointId: 'EP-9826', os: 'Windows 10 Pro 22H2', agentVersion: '3.1.8', status: 'Active', lastHeartbeat: '47 min ago', agentHealth: 'Offline', openAlerts: 3 },
];

export const responseRequests: ResponseRequest[] = [
  { id: 'R-3008', endpoint: 'FIN-WS-014', target: 'C:\\Users\\jdoe\\Downloads\\invoice.exe', requestedBy: 'Amelia Rahman', requestTime: '22 Oct 2025, 09:14', status: 'Completed' },
  { id: 'R-3007', endpoint: 'HR-WS-007', target: 'HKLM\\SOFTWARE\\MaliciousEntry', requestedBy: 'Amelia Rahman', requestTime: '22 Oct 2025, 08:52', status: 'Completed' },
  { id: 'R-3006', endpoint: 'OPS-WS-002', target: 'Powershell.exe -enc SGVsbG8=', requestedBy: 'System (Auto)', requestTime: '22 Oct 2025, 08:31', status: 'Completed' },
  { id: 'R-3005', endpoint: 'ACC-WS-021', target: '198.51.100.42:4444', requestedBy: 'Amelia Rahman', requestTime: '22 Oct 2025, 07:48', status: 'Pending' },
  { id: 'R-3004', endpoint: 'DEV-WS-005', target: 'C:\\ProgramData\\tmp\\agent.dll', requestedBy: 'System (Auto)', requestTime: '21 Oct 2025, 18:22', status: 'Completed' },
  { id: 'R-3003', endpoint: 'SALES-WS-011', target: 'C:\\Users\\public\\Updater.exe', requestedBy: 'Amelia Rahman', requestTime: '21 Oct 2025, 16:05', status: 'Completed' },
  { id: 'R-3002', endpoint: 'FIN-WS-014', target: 'schtasks /create /tn Update', requestedBy: 'System (Auto)', requestTime: '21 Oct 2025, 14:38', status: 'Failed' },
  { id: 'R-3001', endpoint: 'HR-WS-007', target: 'C:\\Windows\\Temp\\cache.dat', requestedBy: 'Amelia Rahman', requestTime: '21 Oct 2025, 11:12', status: 'Completed' },
];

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

export const kpiSparklines: Record<string, number[]> = {
  total: [5, 6, 6, 7, 7, 8, 8],
  completed: [3, 4, 4, 5, 5, 6, 6],
  pending: [2, 2, 1, 2, 1, 1, 1],
  failed: [0, 1, 0, 0, 1, 0, 1],
};
