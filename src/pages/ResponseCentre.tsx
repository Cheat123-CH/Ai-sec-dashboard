import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import {
  Biohazard, CheckCircle2, Clock3, XCircle, ShieldCheck, Search,
  SlidersHorizontal, FileWarning, FileText, FileCode2, FileBox,
  Monitor, ChevronRight, ChevronLeft, X, RotateCcw, UserRound,
  CalendarDays, ShieldAlert, Copy, Check, LockKeyhole, Info, Ban,
  Activity, Shield, CircleHelp,
} from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';
import KpiCard from '@/components/ui/KpiCard';
import Button from '@/components/ui/Button';
import Sparkline from '@/components/ui/Sparkline';

interface QuarantineRequest {
  id: string;
  file: string;
  path: string;
  endpoint: string;
  requester: string;
  threat: string;
  threatType: string;
  requestTime: string;
  status: 'Quarantined' | 'Pending' | 'Completed' | 'Failed';
  color: 'red' | 'blue' | 'green';
  size: string;
  hash: string;
  severity: 'High';
  detectedBy: string;
  detectedOn: string;
  operatingSystem: string;
  deviceId: string;
  lastCheckIn: string;
}

type PanelTab = 'details' | 'timeline' | 'endpoint';
type PendingAction = 'restore' | 'reject' | null;

const quarantineRequests: QuarantineRequest[] = [
  { id: 'R-3008', file: 'invoice.exe', path: 'C:\\Users\\jdoe\\Downloads\\invoice.exe', endpoint: 'FIN-WS-014', requester: 'Amelia Rahman', threat: 'Malicious File', threatType: 'Suspicious behavior', requestTime: '22 Oct 2025\n09:14', status: 'Quarantined', color: 'red', size: '2.4 MB', hash: 'a3f5e2d4e1b6c72f8a9d2b4c6e7f103a8b5c9d1e2f4a6b8c0d3e5f7a9b1c2d4', severity: 'High', detectedBy: 'AI-SEC Endpoint Protection', detectedOn: '22 Oct 2025, 09:14 (GMT+7)', operatingSystem: 'Windows 11', deviceId: 'd8f4e7c2-9a1b-4e3f-b6c2-71d4a8f90325', lastCheckIn: '22 Oct 2025, 09:16 (GMT+7)' },
  { id: 'R-3007', file: 'MaliciousEntry', path: 'HKLM\\SOFTWARE\\MaliciousEntry', endpoint: 'HR-WS-007', requester: 'Amelia Rahman', threat: 'Registry Modification', threatType: 'Persistence', requestTime: '22 Oct 2025\n08:52', status: 'Quarantined', color: 'blue', size: '12 KB', hash: 'b2d4f6a8c0e1b3d5f7a9c2e4b6d8f0a1c3e5b7d9f2a4c6e8b0d2f4a6c8e1b3', severity: 'High', detectedBy: 'AI-SEC Endpoint Protection', detectedOn: '22 Oct 2025, 08:52 (GMT+7)', operatingSystem: 'Windows 11', deviceId: 'a4c8e2f1-7b3d-49e6-8c10-5d2a9f7b4318', lastCheckIn: '22 Oct 2025, 08:55 (GMT+7)' },
  { id: 'R-3006', file: 'powershell.exe', path: 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe', endpoint: 'OPS-WS-002', requester: 'System (Auto)', threat: 'Command Injection', threatType: 'Encoded command', requestTime: '22 Oct 2025\n08:31', status: 'Quarantined', color: 'green', size: '448 KB', hash: 'c1e3a5f7b9d2e4c6a8f0b2d4e6c8a1f3b5d7e9c2a4f6b8d0e2c4a6f8b1d3e5', severity: 'High', detectedBy: 'AI-SEC Endpoint Protection', detectedOn: '22 Oct 2025, 08:31 (GMT+7)', operatingSystem: 'Windows 10', deviceId: 'f1a6d3b8-2c9e-45f7-a104-6b8d2e9c5317', lastCheckIn: '22 Oct 2025, 08:34 (GMT+7)' },
  { id: 'R-3005', file: 'agent.dll', path: 'C:\\ProgramData\\tmp\\agent.dll', endpoint: 'ACC-WS-021', requester: 'System (Auto)', threat: 'C2 Beacon', threatType: 'External connection', requestTime: '21 Oct 2025\n18:22', status: 'Pending', color: 'red', size: '1.1 MB', hash: 'd4f6b8a0c2e4f7a9b1d3e5c7a9f2b4d6e8c0a2f4b6d8e1c3a5f7b9d2e4c6a8', severity: 'High', detectedBy: 'AI-SEC Endpoint Protection', detectedOn: '21 Oct 2025, 18:22 (GMT+7)', operatingSystem: 'Windows 11', deviceId: 'c7e2a9f4-1b6d-48c3-a805-9e2f7b4d1638', lastCheckIn: '21 Oct 2025, 18:25 (GMT+7)' },
  { id: 'R-3004', file: 'updater.exe', path: 'C:\\Users\\public\\Updater.exe', endpoint: 'DEV-WS-005', requester: 'Amelia Rahman', threat: 'PUP', threatType: 'Potentially unwanted program', requestTime: '21 Oct 2025\n16:05', status: 'Completed', color: 'blue', size: '3.8 MB', hash: 'e5c7a9b1d3f6e8c0a2b4d6f8a1c3e5b7d9f2a4c6e8b0d2f4a6c8e1b3d5f7a9', severity: 'High', detectedBy: 'AI-SEC Endpoint Protection', detectedOn: '21 Oct 2025, 16:05 (GMT+7)', operatingSystem: 'Windows 11', deviceId: 'b9d4f1a7-6c2e-43f8-a105-7b3d9e2c4816', lastCheckIn: '21 Oct 2025, 16:08 (GMT+7)' },
  { id: 'R-3003', file: 'create_tn.bat', path: 'C:\\Users\\public\\create_tn.bat', endpoint: 'SALES-WS-011', requester: 'System (Auto)', threat: 'Suspicious Activity', threatType: 'Scheduled task', requestTime: '21 Oct 2025\n14:38', status: 'Failed', color: 'red', size: '4 KB', hash: 'f6d8b0e2c4a6f8b1d3e5c7a9b2d4f6e8c0a2b4d6f8e1c3a5b7d9f2e4c6a8b0', severity: 'High', detectedBy: 'AI-SEC Endpoint Protection', detectedOn: '21 Oct 2025, 14:38 (GMT+7)', operatingSystem: 'Windows 10', deviceId: 'e3a8c5f1-9d2b-47e6-b104-6c8f2a7d5319', lastCheckIn: '21 Oct 2025, 14:41 (GMT+7)' },
];

const statusStyles = {
  Quarantined: { icon: ShieldCheck, className: 'bg-aisec-100 text-aisec-700' },
  Pending: { icon: Clock3, className: 'bg-amber-100 text-amber-700' },
  Completed: { icon: CheckCircle2, className: 'bg-green-100 text-green-700' },
  Failed: { icon: XCircle, className: 'bg-red-100 text-red-700' },
} as const;

const fileIcons = { red: FileWarning, blue: FileText, green: FileCode2 };

function StatusPill({ status }: { status: QuarantineRequest['status'] }) {
  const config = statusStyles[status];
  const Icon = config.icon;
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${config.className}`}><Icon size={12} /> {status}</span>;
}

function DetailRow({ icon: Icon, label, value, children }: { icon: typeof UserRound; label: string; value?: string; children?: React.ReactNode }) {
  return <div className="flex items-start gap-3 border-b border-navy-50 py-2.5 last:border-0"><Icon size={15} className="mt-0.5 flex-shrink-0 text-navy-400" /><span className="w-28 flex-shrink-0 text-xs text-navy-500">{label}</span><span className="min-w-0 flex-1 break-words text-right text-xs font-medium text-navy-700">{value}{children}</span></div>;
}

function TabIcon({ tab }: { tab: PanelTab }) {
  if (tab === 'details') return <Info size={16} />;
  if (tab === 'timeline') return <Activity size={16} />;
  return <Monitor size={16} />;
}

export default function ResponseCentre({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  const [selectedId, setSelectedId] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [requests, setRequests] = useState(quarantineRequests);
  const [activeTab, setActiveTab] = useState<PanelTab>('details');
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const selected = requests.find((request) => request.id === selectedId);
  const filteredRequests = useMemo(() => requests.filter((request) => {
    const query = search.toLowerCase();
    const matchesSearch = !query || [request.file, request.endpoint, request.requester, request.id].some((value) => value.toLowerCase().includes(query));
    const matchesStatus = statusFilter === 'All Status' || request.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [requests, search, statusFilter]);

  useEffect(() => {
    if (!selected) return;
    panelRef.current?.focus();
  }, [selected]);

  useEffect(() => {
    if (!selected) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDetails();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [selected]);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2600);
  };

  const openDetails = (request: QuarantineRequest, trigger: HTMLElement) => {
    lastTriggerRef.current = trigger;
    setSelectedId(request.id);
    setActiveTab('details');
    setPendingAction(null);
  };

  function closeDetails() {
    setSelectedId('');
    setPendingAction(null);
    window.setTimeout(() => lastTriggerRef.current?.focus(), 20);
  }

  const handleRowClick = (request: QuarantineRequest, event: MouseEvent<HTMLTableRowElement>) => {
    openDetails(request, event.currentTarget);
  };

  const submitRestoreRequest = (request: QuarantineRequest) => {
    setRequests((previous) => previous.map((item) => item.id === request.id ? { ...item, status: 'Pending' } : item));
    showNotice(`${request.file} restore request submitted`);
  };

  const confirmAction = () => {
    if (!selected || !pendingAction) return;
    const nextStatus = pendingAction === 'restore' ? 'Completed' : 'Failed';
    const message = pendingAction === 'restore' ? `${selected.file} restored successfully` : `${selected.file} restore request rejected`;
    setRequests((previous) => previous.map((item) => item.id === selected.id ? { ...item, status: nextStatus } : item));
    setPendingAction(null);
    showNotice(message);
  };

  const copyHash = async () => {
    if (!selected) return;
    await navigator.clipboard.writeText(selected.hash);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleActionClick = (request: QuarantineRequest, event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (request.status === 'Quarantined') {
      openDetails(request, event.currentTarget);
      showNotice(`${request.file} is already quarantined`);
    } else {
      submitRestoreRequest(request);
    }
  };

  return (
    <Layout active="response" onNavigate={onNavigate} title="Quarantine & Restoration" subtitle="Review, restore, and remove detected threats across your endpoints." showTimeFilter>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
        <KpiCard label="Total Requests" value={8} subValue="Files / activities detected" icon={<Biohazard size={19} />} accent="red" sparkline={<Sparkline data={[5, 6, 7, 6, 8, 7, 8]} color="#ef4444" />} />
        <KpiCard label="Completed" value={6} subValue="Resolved by admin" icon={<CheckCircle2 size={19} />} accent="green" sparkline={<Sparkline data={[3, 4, 4, 5, 6, 5, 6]} color="#22c55e" />} />
        <KpiCard label="Pending" value={1} subValue="Waiting for your action" icon={<Clock3 size={19} />} accent="amber" sparkline={<Sparkline data={[2, 1, 2, 1, 1, 1, 1]} color="#f59e0b" />} />
        <KpiCard label="Failed" value={1} subValue="Could not be processed" icon={<XCircle size={19} />} accent="red" sparkline={<Sparkline data={[0, 1, 0, 0, 1, 0, 1]} color="#ef4444" />} />
        <KpiCard label="Quarantined" value={4} subValue="Isolated from your endpoints" icon={<ShieldCheck size={19} />} sparkline={<Sparkline data={[1, 2, 2, 3, 3, 4, 4]} color="#3b82f6" />} />
      </div>

      <section className="mt-5 min-w-0 overflow-hidden rounded-xl border border-navy-200 bg-white shadow-card">
        <div className="flex flex-col gap-4 border-b border-navy-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-navy-900">Quarantined Files</h2>
          <div className="flex flex-col gap-2 sm:flex-row"><div className="relative"><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by filename, endpoint, or user..." className="w-full rounded-lg border border-navy-200 py-2 pl-9 pr-3 text-xs text-navy-700 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100 sm:w-64" /></div><div className="relative"><SlidersHorizontal size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full appearance-none rounded-lg border border-navy-200 bg-white py-2 pl-9 pr-8 text-xs text-navy-600 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100 sm:w-32"><option>All Status</option><option>Quarantined</option><option>Pending</option><option>Completed</option><option>Failed</option></select></div></div>
        </div>
        <div className="overflow-x-auto"><table className="w-full min-w-[780px] text-sm"><thead><tr className="border-b border-navy-100 bg-navy-50/50 text-left text-[11px] font-semibold text-navy-500"><th className="w-10 px-4 py-3"><input aria-label="Select all files" type="checkbox" className="rounded border-navy-300 text-aisec-600 focus:ring-aisec-400" /></th><th className="px-3 py-3">File / Activity</th><th className="px-3 py-3">Endpoint</th><th className="px-3 py-3">Request Time</th><th className="px-3 py-3">Action</th></tr></thead><tbody>{filteredRequests.map((request) => { const FileIcon = fileIcons[request.color]; const isSelected = request.id === selectedId; return <tr key={request.id} tabIndex={0} onClick={(event) => handleRowClick(request, event)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openDetails(request, event.currentTarget); } }} className={`cursor-pointer border-b border-navy-50 transition-colors focus:bg-aisec-50 focus:outline-none ${isSelected ? 'bg-aisec-50/70' : 'hover:bg-navy-50/60'}`}><td className="px-4 py-3.5" onClick={(event) => event.stopPropagation()}><input type="checkbox" checked={isSelected} onChange={() => setSelectedId(isSelected ? '' : request.id)} aria-label={`Select ${request.file}`} className="rounded border-navy-300 text-aisec-600 focus:ring-aisec-400" /></td><td className="px-3 py-3.5"><div className="flex items-center gap-3"><span className={`flex h-8 w-8 items-center justify-center rounded-md ${request.color === 'red' ? 'bg-red-100 text-red-500' : request.color === 'green' ? 'bg-green-100 text-green-600' : 'bg-aisec-100 text-aisec-600'}`}><FileIcon size={15} /></span><div className="min-w-0"><div className="font-medium text-navy-800">{request.file}</div><div className="max-w-[180px] truncate text-[10px] text-navy-400">{request.path}</div></div></div></td><td className="px-3 py-3.5"><div className="flex items-center gap-2 text-xs font-medium text-navy-700"><Monitor size={15} className="text-navy-500" />{request.endpoint}</div><div className="pl-5 text-[10px] text-navy-400">{request.requester}</div></td><td className="whitespace-pre-line px-3 py-3.5 text-[11px] text-navy-500">{request.requestTime}</td><td className="px-3 py-3.5"><button type="button" onClick={(event) => handleActionClick(request, event)} className={`inline-flex min-h-10 w-40 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-[11px] font-semibold transition-colors focus:outline-none focus:ring-2 ${request.status === 'Quarantined' ? 'border-aisec-200 bg-aisec-50 text-aisec-700 hover:bg-aisec-100 focus:ring-aisec-200' : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 focus:ring-blue-200'}`}>{request.status === 'Quarantined' ? <><ShieldCheck size={13} /> Quarantine</> : <><RotateCcw size={13} /> Request Restore</>}</button></td></tr>; })}</tbody></table></div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-navy-100 px-4 py-3"><span className="text-[11px] text-navy-400">Showing {filteredRequests.length} of {requests.length} files</span><div className="flex items-center gap-2"><button type="button" aria-label="Previous page" className="rounded-md border border-navy-200 p-1.5 text-navy-400"><ChevronLeft size={14} /></button><button type="button" className="rounded-md bg-aisec-600 px-3 py-1.5 text-xs font-semibold text-white">1</button><button type="button" aria-label="Next page" className="rounded-md border border-navy-200 p-1.5 text-navy-500"><ChevronRight size={14} /></button><span className="ml-2 text-[11px] text-navy-400">Rows per page</span><select className="rounded-md border border-navy-200 bg-white px-2 py-1 text-[11px] text-navy-600"><option>10</option></select></div></div>
      </section>

      {selected && <>
        <div className="fixed inset-0 z-40 bg-navy-950/45 lg:hidden" aria-hidden="true" onClick={closeDetails} />
        <aside ref={panelRef} tabIndex={-1} aria-label={`Details for ${selected.file}`} className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[430px] flex-col overflow-hidden border-l border-navy-200 bg-white shadow-2xl outline-none animate-slideIn sm:w-[70vw] lg:w-[430px]">
          <div className="flex flex-shrink-0 items-start justify-between border-b border-navy-100 p-5"><div className="flex min-w-0 items-start gap-3"><span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600"><FileWarning size={22} /></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="break-words text-base font-bold text-navy-900">{selected.file}</h2><span className="rounded-full bg-red-100 px-2.5 py-1 text-[10px] font-semibold text-red-700">Malicious</span><StatusPill status={selected.status} /></div><p className="mt-1 break-words text-xs text-navy-400">{selected.path}</p></div></div><button type="button" onClick={closeDetails} aria-label="Close details" className="ml-3 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-navy-400 hover:bg-navy-50 hover:text-navy-700"><X size={20} /></button></div>
          <div role="tablist" aria-label="File details" className="flex flex-shrink-0 border-b border-navy-100 px-2"><TabButton tab="details" activeTab={activeTab} onSelect={setActiveTab} /><TabButton tab="timeline" activeTab={activeTab} onSelect={setActiveTab} /><TabButton tab="endpoint" activeTab={activeTab} onSelect={setActiveTab} /></div>
          <div className="min-h-0 flex-1 overflow-y-auto p-5 scrollbar-thin">{activeTab === 'details' && <DetailsTab file={selected} copied={copied} onCopy={copyHash} onRestore={() => setPendingAction('restore')} onReject={() => setPendingAction('reject')} />}{activeTab === 'timeline' && <TimelineTab file={selected} />}{activeTab === 'endpoint' && <EndpointTab file={selected} onViewDetails={() => showNotice(`${selected.endpoint} device details opened`)} />}</div>
        </aside>
      </>}

      {pendingAction && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-950/30 p-5"><div role="dialog" aria-modal="true" className="w-full max-w-sm rounded-2xl border border-navy-200 bg-white p-5 shadow-2xl"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700"><CircleHelp size={20} /></div><h2 className="mt-4 text-base font-bold text-navy-900">Are you sure?</h2><p className="mt-2 text-sm leading-6 text-navy-500">{pendingAction === 'restore' ? 'This will restore the file to its endpoint.' : 'This will reject the restore request for this file.'}</p><div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={() => setPendingAction(null)}>Cancel</Button><Button onClick={confirmAction}>{pendingAction === 'restore' ? 'Confirm Restore' : 'Confirm Reject'}</Button></div></div></div>}
      {notice && <div role="status" className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-medium text-green-700 shadow-lg">{notice}</div>}
    </Layout>
  );
}

function TabButton({ tab, activeTab, onSelect }: { tab: PanelTab; activeTab: PanelTab; onSelect: (tab: PanelTab) => void }) {
  const active = tab === activeTab;
  const label = tab[0].toUpperCase() + tab.slice(1);
  return <button type="button" role="tab" aria-selected={active} onClick={() => onSelect(tab)} className={`flex min-w-0 flex-1 items-center justify-center gap-2 border-b-2 px-2 py-3 text-xs font-semibold transition-colors ${active ? 'border-aisec-600 text-aisec-700' : 'border-transparent text-navy-400 hover:text-navy-700'}`}><TabIcon tab={tab} />{label}</button>;
}

function DetailsTab({ file, copied, onCopy, onRestore, onReject }: { file: QuarantineRequest; copied: boolean; onCopy: () => void; onRestore: () => void; onReject: () => void }) {
  return <div role="tabpanel" className="space-y-5"><div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-red-700"><ShieldAlert size={20} className="mt-0.5 flex-shrink-0" /><div><p className="text-sm font-bold">Threat Contained</p><p className="mt-1 text-xs leading-5">The file has been moved to quarantine to prevent further spread.</p></div></div><section><SectionTitle icon={FileText} title="File Information" /><div className="mt-2"><DetailRow icon={FileText} label="File Name" value={file.file} /><DetailRow icon={FileBox} label="File Path" value={file.path} /><DetailRow icon={FileBox} label="File Size" value={file.size} /><DetailRow icon={Shield} label="SHA-256" value={`${file.hash.slice(0, 12)}…`}><button type="button" onClick={onCopy} className="ml-2 inline-flex items-center gap-1 font-semibold text-aisec-600 hover:text-aisec-800">{copied ? <Check size={13} /> : <Copy size={13} />}{copied ? 'Copied!' : 'Copy'}</button></DetailRow></div></section><section><SectionTitle icon={ShieldAlert} title="Threat Details" /><div className="mt-2"><DetailRow icon={ShieldAlert} label="Severity"><span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-semibold text-red-700"><Activity size={12} />{file.severity}</span></DetailRow><DetailRow icon={Shield} label="Detected By" value={file.detectedBy} /><DetailRow icon={CalendarDays} label="Detected On" value={file.detectedOn} /></div></section><section><SectionTitle icon={RotateCcw} title="Response Actions" /><div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"><button type="button" onClick={onRestore} className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-aisec-600 px-4 py-3 text-sm font-semibold text-white hover:bg-aisec-700"><RotateCcw size={16} /> Restore File</button><button type="button" onClick={onReject} className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-red-300 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"><Ban size={16} /> Reject Restore</button></div></section></div>;
}

function TimelineTab({ file }: { file: QuarantineRequest }) {
  const steps = [{ icon: Search, title: 'Threat Detected', text: 'Suspicious file activity was identified on this endpoint.' }, { icon: Shield, title: 'Execution Blocked', text: 'The file execution was prevented.' }, { icon: LockKeyhole, title: 'File Quarantined', text: 'The file was moved to quarantine storage.' }];
  return <div role="tabpanel"><SectionTitle icon={Clock3} title="Quarantine Timeline" subtitle="A quick view of how this file was handled." /><div className="relative mt-6 space-y-7 pl-1 before:absolute before:bottom-7 before:left-[19px] before:top-7 before:w-px before:bg-aisec-300">{steps.map((step, index) => { const Icon = step.icon; return <div key={step.title} className="relative flex gap-4"><span className={`relative z-10 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full ${index === 2 ? 'bg-green-100 text-green-600' : 'bg-aisec-100 text-aisec-600'}`}><Icon size={17} /></span><div><h3 className="text-sm font-bold text-navy-900">{step.title}</h3><p className="mt-1 text-xs font-medium text-navy-700">{file.detectedOn}</p><p className="mt-1 text-xs leading-5 text-navy-500">{step.text}</p></div></div>; })}</div><div className="mt-7 flex gap-3 rounded-xl bg-aisec-50 px-4 py-3.5 text-xs leading-5 text-aisec-800"><Info size={18} className="flex-shrink-0 text-aisec-600" />The file remains in quarantine until an approved action is taken.</div></div>;
}

function EndpointTab({ file, onViewDetails }: { file: QuarantineRequest; onViewDetails: () => void }) {
  return <div role="tabpanel"><SectionTitle icon={Monitor} title="Endpoint Information" subtitle="Details about the affected device." /><div className="mt-5 flex items-center gap-3 rounded-xl bg-aisec-50 p-4"><Monitor size={26} className="text-aisec-600" /><div className="min-w-0 flex-1"><p className="text-sm font-bold text-navy-900">{file.endpoint}</p><p className="mt-1 text-xs text-navy-500">{file.requester}</p><span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-[10px] font-semibold text-green-700"><CheckCircle2 size={12} /> Agent Online</span></div></div><div className="mt-4"><DetailRow icon={Monitor} label="Operating System" value={file.operatingSystem} /><DetailRow icon={Shield} label="Protection Agent" value="AI-SEC Endpoint Protection" /><DetailRow icon={Clock3} label="Last Check-in" value={file.lastCheckIn} /><DetailRow icon={FileBox} label="Device ID"><span className="break-all">{file.deviceId.slice(0, 16)}…</span><button type="button" onClick={onViewDetails} className="ml-2 font-semibold text-aisec-600 underline">View Details</button></DetailRow></div><div className="mt-5 flex gap-3 rounded-xl bg-green-50 px-4 py-3.5 text-xs leading-5 text-green-800"><CheckCircle2 size={18} className="flex-shrink-0 text-green-600" /><span><strong>Security Status</strong><br />No other critical threats found on this device.</span></div></div>;
}

function SectionTitle({ icon: Icon, title, subtitle }: { icon: typeof FileText; title: string; subtitle?: string }) {
  return <div className="flex items-start gap-2 border-b border-navy-100 pb-2 text-navy-900"><Icon size={18} className="mt-0.5 text-aisec-600" /><div><h3 className="text-sm font-bold">{title}</h3>{subtitle && <p className="mt-1 text-xs text-navy-500">{subtitle}</p>}</div></div>;
}
