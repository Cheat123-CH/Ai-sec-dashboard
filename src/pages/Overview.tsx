import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Filter, ShieldCheck } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';
import KpiCard from '@/components/ui/KpiCard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import DonutChart from '@/components/ui/DonutChart';
import LineChart from '@/components/ui/LineChart';
import { alertSeverityData, endpointStatusData, alertTrendData } from '@/data/mockData';

type ThreatStatus = 'pending' | 'quarantined' | 'restore-requested';
type FileTone = 'red' | 'blue' | 'green';

interface ThreatActivity {
  id: number;
  fileName: string;
  path: string;
  tone: FileTone;
  endpoint: string;
  user: string;
  date: string;
  time: string;
  status: ThreatStatus;
}

const initialThreatActivity: ThreatActivity[] = [
  { id: 1, fileName: 'invoice.exe', path: 'C:\\Users\\jdoe\\Downloads\\invoice.exe', tone: 'red', endpoint: 'FIN-WS-014', user: 'Amelia Rahman', date: '22 Oct 2025', time: '09:14', status: 'pending' },
  { id: 2, fileName: 'MaliciousEntry', path: 'HKLM\\SOFTWARE\\MaliciousEntry', tone: 'blue', endpoint: 'HR-WS-007', user: 'Amelia Rahman', date: '22 Oct 2025', time: '08:52', status: 'pending' },
  { id: 3, fileName: 'powershell.exe', path: 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe', tone: 'green', endpoint: 'OPS-WS-002', user: 'System (Auto)', date: '22 Oct 2025', time: '08:31', status: 'pending' },
  { id: 4, fileName: 'agent.dll', path: 'C:\\ProgramData\\tmp\\agent.dll', tone: 'red', endpoint: 'ACC-WS-021', user: 'System (Auto)', date: '21 Oct 2025', time: '18:22', status: 'quarantined' },
  { id: 5, fileName: 'updater.exe', path: 'C:\\Users\\public\\Updater.exe', tone: 'blue', endpoint: 'DEV-WS-005', user: 'Amelia Rahman', date: '21 Oct 2025', time: '16:05', status: 'quarantined' },
  { id: 6, fileName: 'create_tn.bat', path: 'C:\\Users\\public\\create_tn.bat', tone: 'red', endpoint: 'SALES-WS-011', user: 'System (Auto)', date: '21 Oct 2025', time: '14:38', status: 'quarantined' },
];

interface OverviewProps { onNavigate: (page: PageKey) => void; }

export default function Overview({ onNavigate }: OverviewProps) {
  const [activity, setActivity] = useState(initialThreatActivity);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<number | undefined>(undefined);
  const allSelected = selectedIds.length === activity.length;
  const someSelected = selectedIds.length > 0 && !allSelected;
  const selectedPending = useMemo(() => activity.filter((item) => selectedIds.includes(item.id) && item.status === 'pending'), [activity, selectedIds]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const showToast = (text: string) => {
    setToast(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 3000);
  };

  const toggleAll = () => setSelectedIds(allSelected ? [] : activity.map((item) => item.id));
  const toggleRow = (id: number) => setSelectedIds((current) => current.includes(id) ? current.filter((selectedId) => selectedId !== id) : [...current, id]);

  const updateStatus = (id: number, nextStatus: ThreatStatus) => {
    setActivity((current) => current.map((item) => item.id === id ? { ...item, status: nextStatus } : item));
    setSelectedIds((current) => current.filter((selectedId) => selectedId !== id));
    showToast(nextStatus === 'quarantined' ? 'File quarantined' : 'Restore request sent');
  };

  const quarantineSelected = () => {
    if (!selectedPending.length) return;
    if (!window.confirm(`Quarantine ${selectedPending.length} selected file${selectedPending.length === 1 ? '' : 's'}?`)) return;
    const ids = new Set(selectedPending.map((item) => item.id));
    setActivity((current) => current.map((item) => ids.has(item.id) ? { ...item, status: 'quarantined' } : item));
    setSelectedIds([]);
    showToast(`${selectedPending.length} file${selectedPending.length === 1 ? '' : 's'} quarantined`);
  };

  return <Layout active="overview" onNavigate={onNavigate} title="Overview" subtitle="Security posture summary for 12 managed endpoints" showTimeFilter>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6"><KpiCard label="Total Endpoints" value={12} icon={<MonitorIcon />} /><KpiCard label="Online Endpoints" value={10} subValue="83% of total" icon={<WifiIcon />} accent="green" /><KpiCard label="Total Quarantine" value={2} subValue="17% of total" icon={<WifiOffIcon />} accent="red" /><KpiCard label="Restore Requests" value={11} icon={<ShieldAlertIcon />} accent="amber" /><KpiCard label="Critical Alerts" value={4} icon={<AlertIcon />} accent="red" /><KpiCard label="Agents Needing Attention" value={6} icon={<WrenchIcon />} accent="amber" /></div>
    <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3"><Card title="Alert Severity" subtitle="11 open alerts"><DonutChart data={alertSeverityData} total={11} /></Card><Card title="Recent Alert Trends" subtitle="13 Oct – 19 Oct"><LineChart days={alertTrendData.days} critical={alertTrendData.critical} high={alertTrendData.high} mediumLow={alertTrendData.mediumLow} /></Card><Card title="Endpoint Status" subtitle="12 endpoints"><DonutChart data={endpointStatusData} total={12} /></Card></div>
    <div className="mt-6"><Card title="Quarantine / Threat Activity" subtitle="Recent endpoint activity requiring review" action={<div className="flex items-center gap-2"><Button variant="outline" onClick={() => onNavigate('event-explorer')}><Filter size={14} /> Filter activity</Button><Button variant="outline" onClick={() => onNavigate('response')}>View response centre</Button></div>} bodyClassName="p-0">
      {selectedIds.length > 0 && <div className="quarantine-toolbar"><span><strong>{selectedIds.length}</strong> selected</span><button type="button" onClick={quarantineSelected} disabled={!selectedPending.length} className="quarantine-bulk-button" aria-label="Quarantine selected files"><ShieldCheck size={16} /> Quarantine selected</button></div>}
      <div className="overflow-x-auto"><table className="quarantine-table w-full text-left"><thead><tr><th scope="col" className="quarantine-check-cell"><input ref={(input) => { if (input) input.indeterminate = someSelected; }} type="checkbox" checked={allSelected} onChange={toggleAll} className="quarantine-checkbox" aria-label="Select all threat activity" /></th><th scope="col">File / Activity</th><th scope="col">Endpoint</th><th scope="col">Request Time</th><th scope="col">Action</th></tr></thead><tbody>{activity.map((item) => <ThreatRow key={item.id} item={item} selected={selectedIds.includes(item.id)} onToggle={() => toggleRow(item.id)} onAction={updateStatus} />)}</tbody></table></div>
    </Card></div>
    {toast && <div className="quarantine-toast" role="status" aria-live="polite"><ShieldCheck size={17} /> {toast}</div>}
  </Layout>;
}

function ThreatRow({ item, selected, onToggle, onAction }: { item: ThreatActivity; selected: boolean; onToggle: () => void; onAction: (id: number, status: ThreatStatus) => void }) {
  const action = item.status === 'pending' ? { label: 'Quarantine', icon: <ShieldCheckIcon />, next: 'quarantined' as ThreatStatus } : item.status === 'quarantined' ? { label: 'Request Restore', icon: <RestoreIcon />, next: 'restore-requested' as ThreatStatus } : { label: 'Restore Requested', icon: <ClockIcon />, next: 'restore-requested' as ThreatStatus };
  return <tr className={selected ? 'is-selected' : ''}><td className="quarantine-check-cell"><input type="checkbox" checked={selected} onChange={onToggle} className="quarantine-checkbox" aria-label={`Select ${item.fileName}`} /></td><td><div className="file-activity"><span className={`file-icon file-icon-${item.tone}`}><FileIcon tone={item.tone} /></span><span className="min-w-0"><strong>{item.fileName}</strong><span className="file-path" title={item.path}>{item.path}</span></span></div></td><td><div className="endpoint-cell"><MonitorIcon /><span><strong>{item.endpoint}</strong><small>{item.user}</small></span></div></td><td><div className="request-time"><strong>{item.date}</strong><span>{item.time}</span></div></td><td><button type="button" disabled={item.status === 'restore-requested'} onClick={() => item.status === 'pending' && window.confirm(`Quarantine ${item.fileName}?`) ? onAction(item.id, action.next) : item.status === 'quarantined' ? onAction(item.id, action.next) : undefined} className={`quarantine-action ${item.status === 'restore-requested' ? 'is-disabled' : ''}`} aria-label={`${action.label} ${item.fileName}`}>{action.icon}{action.label}</button></td></tr>;
}

function SvgIcon({ children, size = 18 }: { children: ReactNode; size?: number }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>; }
function MonitorIcon() { return <SvgIcon><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></SvgIcon>; }
function WifiIcon() { return <SvgIcon><path d="M5 12.5a10 10 0 0 1 14 0M8 15.5a6 6 0 0 1 8 0M11 18.5a2 2 0 0 1 2 0" /></SvgIcon>; }
function WifiOffIcon() { return <SvgIcon><path d="m3 3 18 18M5 12.5a10 10 0 0 1 4-2.2M15 10.3a10 10 0 0 1 4 2.2M8 15.5a6 6 0 0 1 2.5-1.2M14 14.3a6 6 0 0 1 2 1.2M11 18.5a2 2 0 0 1 2 0" /></SvgIcon>; }
function ShieldAlertIcon() { return <SvgIcon><path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z" /><path d="M12 8v4M12 15h.01" /></SvgIcon>; }
function AlertIcon() { return <SvgIcon><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" /></SvgIcon>; }
function WrenchIcon() { return <SvgIcon><path d="m14.7 6.3 3-3a5 5 0 0 0-6.4 6.4l-6 6a2.1 2.1 0 1 0 3 3l6-6a5 5 0 0 0 6.4-6.4l-3 3-3-3Z" /></SvgIcon>; }
function ShieldCheckIcon() { return <SvgIcon><path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></SvgIcon>; }
function RestoreIcon() { return <SvgIcon><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 4v4h4" /></SvgIcon>; }
function ClockIcon() { return <SvgIcon><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></SvgIcon>; }
function FileIcon({ tone }: { tone: FileTone }) { if (tone === 'red') return <SvgIcon><circle cx="12" cy="12" r="8" /><path d="M12 8v5M12 16h.01" /></SvgIcon>; if (tone === 'green') return <SvgIcon><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" /></SvgIcon>; return <SvgIcon><path d="M6 3h8l4 4v14H6V3Z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></SvgIcon>; }
