// ====================================================================
// Overview.tsx — The main dashboard. All cards, counters and the
// quarantine table read from the single data store. Cards are clickable
// and open a detail page. The Action column shows a plain label
// ("Quarantine" or "Restoration") that is not a button. Clicking a row
// opens the shared detail panel.
// ====================================================================

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Filter, ShieldCheck } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';
import KpiCard from '@/components/ui/KpiCard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import DonutChart from '@/components/ui/DonutChart';
import LineChart from '@/components/ui/LineChart';
import QuarantineDetailPanel from '@/components/QuarantineDetailPanel';
import {
  useEndpoints, useQuarantine, quarantineFile, bulkQuarantine, restoreFile,
  alertSeverityData, endpointStatusData, alertTrendData, type CardKey,
  type QuarantineItem,
} from '@/data/store';

type FileTone = 'red' | 'blue' | 'green';

interface OverviewProps { onNavigate: (page: PageKey, card?: CardKey) => void; }

export default function Overview({ onNavigate }: OverviewProps) {
  // Read the live data from the store — numbers update automatically.
  const endpoints = useEndpoints();
  const quarantine = useQuarantine();

  // Counts that come from real data, not hard-coded numbers.
  const totalEndpoints = endpoints.length;
  const onlineEndpoints = endpoints.filter((e) => e.agentHealth !== 'Offline').length;
  const totalQuarantined = quarantine.filter((q) => q.status === 'Quarantine').length;
  const pendingRestores = quarantine.filter((q) => q.status === 'Request Restore').length;
  const criticalAlerts = endpoints.filter((e) => e.status === 'Critical').length;
  const needsAttention = endpoints.filter((e) => e.agentHealth === 'Needs Attention').length;

  // Selection state for the quarantine table checkboxes.
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<number | undefined>(undefined);
  const allSelected = quarantine.length > 0 && selectedIds.length === quarantine.length;
  const someSelected = selectedIds.length > 0 && !allSelected;
  const selectedPending = useMemo(() => quarantine.filter((q) => selectedIds.includes(q.id) && q.status === 'Request Restore'), [quarantine, selectedIds]);

  // The row whose detail panel is open (if any).
  const selectedDetail = quarantine.find((q) => q.id === selectedDetailId) ?? null;

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const showToast = (text: string) => {
    setToast(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 3000);
  };

  const toggleAll = () => setSelectedIds(allSelected ? [] : quarantine.map((q) => q.id));
  const toggleRow = (id: string, event: React.MouseEvent) => {
    // Stop the checkbox click from also opening the detail panel.
    event.stopPropagation();
    setSelectedIds((current) => current.includes(id) ? current.filter((s) => s !== id) : [...current, id]);
  };

  // Quarantine every selected pending file at once (bulk action).
  const quarantineSelected = () => {
    if (!selectedPending.length) return;
    if (!window.confirm(`Quarantine ${selectedPending.length} selected file${selectedPending.length === 1 ? '' : 's'}?`)) return;
    bulkQuarantine(selectedPending.map((q) => q.id));
    setSelectedIds([]);
    showToast(`${selectedPending.length} file${selectedPending.length === 1 ? '' : 's'} quarantined`);
  };

  // Clicking a row opens the shared detail panel.
  const handleRowClick = (item: QuarantineItem) => {
    setSelectedDetailId(item.id);
  };

  const closeDetail = () => setSelectedDetailId(null);

  // Restore / reject triggered from inside the detail panel.
  const handleRestore = (id: string) => {
    const item = quarantine.find((q) => q.id === id);
    restoreFile(id);
    showToast(`${item?.file ?? 'File'} restored successfully`);
  };

  const handleReject = (id: string) => {
    const item = quarantine.find((q) => q.id === id);
    showToast(`${item?.file ?? 'File'} restore request rejected`);
  };

  return <Layout active="overview" onNavigate={onNavigate} title="Overview" subtitle={`Security posture summary for ${totalEndpoints} managed endpoints`} showTimeFilter>
    {/* KPI Cards — each is clickable and opens a detail list */}
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
      <KpiCard label="Total Endpoints" value={totalEndpoints} icon={<MonitorIcon />} onClick={() => onNavigate('card-detail', 'total-endpoints')} />
      <KpiCard label="Online Endpoints" value={onlineEndpoints} subValue={`${totalEndpoints ? Math.round((onlineEndpoints / totalEndpoints) * 100) : 0}% of total`} icon={<WifiIcon />} accent="green" onClick={() => onNavigate('card-detail', 'online-endpoints')} />
      <KpiCard label="Total Quarantine" value={totalQuarantined} icon={<WifiOffIcon />} accent="red" onClick={() => onNavigate('card-detail', 'total-quarantine')} />
      <KpiCard label="Restore Requests" value={pendingRestores} icon={<ShieldAlertIcon />} accent="amber" onClick={() => onNavigate('card-detail', 'restore-requests')} />
      <KpiCard label="Critical Alerts" value={criticalAlerts} icon={<AlertIcon />} accent="red" onClick={() => onNavigate('card-detail', 'critical-endpoints')} />
      <KpiCard label="Agents Needing Attention" value={needsAttention} icon={<WrenchIcon />} accent="amber" onClick={() => onNavigate('card-detail', 'needs-attention')} />
    </div>

    {/* Charts */}
    <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card title="Alert Severity" subtitle="11 open alerts"><DonutChart data={alertSeverityData} total={11} /></Card>
      <Card title="Recent Alert Trends" subtitle="13 Oct – 19 Oct"><LineChart days={alertTrendData.days} critical={alertTrendData.critical} high={alertTrendData.high} mediumLow={alertTrendData.mediumLow} /></Card>
      <Card title="Endpoint Status" subtitle={`${totalEndpoints} endpoints`}><DonutChart data={endpointStatusData} total={totalEndpoints} /></Card>
    </div>

    {/* Quarantine / Threat Activity table — reads from the store.
        Rows are clickable and open the detail panel. */}
    <div className="mt-6"><Card title="Quarantine / Threat Activity" subtitle="Recent endpoint activity requiring review" action={<div className="flex items-center gap-2"><Button variant="outline" onClick={() => onNavigate('response')}><Filter size={14} /> Filter activity</Button><Button variant="outline" onClick={() => onNavigate('response')}>View response centre</Button></div>} bodyClassName="p-0">
      {selectedIds.length > 0 && <div className="quarantine-toolbar"><span><strong>{selectedIds.length}</strong> selected</span><button type="button" onClick={quarantineSelected} disabled={!selectedPending.length} className="quarantine-bulk-button" aria-label="Quarantine selected files"><ShieldCheck size={16} /> Quarantine selected</button></div>}
      <div className="overflow-x-auto"><table className="quarantine-table w-full text-left"><thead><tr><th scope="col" className="quarantine-check-cell"><input ref={(input) => { if (input) input.indeterminate = someSelected; }} type="checkbox" checked={allSelected} onChange={toggleAll} className="quarantine-checkbox" aria-label="Select all threat activity" /></th><th scope="col">File / Activity</th><th scope="col">Endpoint</th><th scope="col">Request Time</th><th scope="col">Action</th></tr></thead><tbody>{quarantine.length === 0 ? <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-navy-400">No files in quarantine right now.</td></tr> : quarantine.map((item) => <ThreatRow key={item.id} item={item} selected={selectedIds.includes(item.id)} onToggle={(event) => toggleRow(item.id, event)} onRowClick={() => handleRowClick(item)} isDetailOpen={item.id === selectedDetailId} />)}</tbody></table></div>
    </Card></div>

    {/* The shared detail panel — opens when a row is clicked */}
    {selectedDetail && (
      <QuarantineDetailPanel
        file={selectedDetail}
        onClose={closeDetail}
        onRestore={handleRestore}
        onReject={handleReject}
        onNotice={showToast}
      />
    )}

    {toast && <div className="quarantine-toast" role="status" aria-live="polite"><ShieldCheck size={17} /> {toast}</div>}
  </Layout>;
}

// A single row in the quarantine table.
// The Action column shows a button-style badge (red or green) that
// looks like a button but does nothing when clicked.
// Clicking anywhere on the row opens the detail panel.
function ThreatRow({ item, selected, onToggle, onRowClick, isDetailOpen }: { item: { id: string; file: string; path: string; color: FileTone; endpoint: string; user: string; date: string; time: string; status: string }; selected: boolean; onToggle: (event: React.MouseEvent) => void; onRowClick: () => void; isDetailOpen: boolean }) {
  // "Quarantine" = red badge, "Request Restore" = green badge.
  const isQuarantine = item.status === 'Quarantine';
  return (
    <tr onClick={onRowClick} className={`cursor-pointer transition-colors ${isDetailOpen ? 'is-selected' : selected ? 'is-selected' : ''} hover:bg-navy-50/60`}>
      <td className="quarantine-check-cell" onClick={onToggle}><input type="checkbox" checked={selected} onChange={() => {}} className="quarantine-checkbox" aria-label={`Select ${item.file}`} /></td>
      <td><div className="file-activity"><span className={`file-icon file-icon-${item.color}`}><FileIcon tone={item.color} /></span><span className="min-w-0"><strong>{item.file}</strong><span className="file-path" title={item.path}>{item.path}</span></span></div></td>
      <td><div className="endpoint-cell"><MonitorIcon /><span><strong>{item.endpoint}</strong><small>{item.user}</small></span></div></td>
      <td><div className="request-time"><strong>{item.date}</strong><span>{item.time}</span></div></td>
      {/* Button-style badge — shared .action-btn size class + red or
          green colour class. cursor: default so it does not act
          clickable. Clicking the row opens the detail panel. */}
      <td><span className={`action-btn ${isQuarantine ? 'action-quarantine' : 'action-restore'}`}>{isQuarantine ? <><ShieldCheckIcon /> Quarantine</> : <>Request Restore</>}</span></td>
    </tr>
  );
}

// ---- Inline SVG icons (no external icon files needed) ----
function SvgIcon({ children, size = 18 }: { children: ReactNode; size?: number }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>; }
function MonitorIcon() { return <SvgIcon><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></SvgIcon>; }
function WifiIcon() { return <SvgIcon><path d="M5 12.5a10 10 0 0 1 14 0M8 15.5a6 6 0 0 1 8 0M11 18.5a2 2 0 0 1 2 0" /></SvgIcon>; }
function WifiOffIcon() { return <SvgIcon><path d="m3 3 18 18M5 12.5a10 10 0 0 1 4-2.2M15 10.3a10 10 0 0 1 4 2.2M8 15.5a6 6 0 0 1 2.5-1.2M14 14.3a6 6 0 0 1 2 1.2M11 18.5a2 2 0 0 1 2 0" /></SvgIcon>; }
function ShieldAlertIcon() { return <SvgIcon><path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z" /><path d="M12 8v4M12 15h.01" /></SvgIcon>; }
function AlertIcon() { return <SvgIcon><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" /></SvgIcon>; }
function WrenchIcon() { return <SvgIcon><path d="m14.7 6.3 3-3a5 5 0 0 0-6.4 6.4l-6 6a2.1 2.1 0 1 0 3 3l6-6a5 5 0 0 0 6.4-6.4l-3 3-3-3Z" /></SvgIcon>; }
function ShieldCheckIcon() { return <SvgIcon><path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></SvgIcon>; }
function FileIcon({ tone }: { tone: FileTone }) { if (tone === 'red') return <SvgIcon><circle cx="12" cy="12" r="8" /><path d="M12 8v5M12 16h.01" /></SvgIcon>; if (tone === 'green') return <SvgIcon><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" /></SvgIcon>; return <SvgIcon><path d="M6 3h8l4 4v14H6V3Z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></SvgIcon>; }
