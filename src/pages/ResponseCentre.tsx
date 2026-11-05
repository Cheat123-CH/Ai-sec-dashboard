// ====================================================================
// ResponseCentre.tsx — Quarantine & Restoration. Reads from the store,
// so the KPI cards and table stay in sync. Filters filter the real data.
// "Restore File" actually removes the file from quarantine.
// ====================================================================

import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import {
  Biohazard, CheckCircle2, Clock3, XCircle, ShieldCheck, Search,
  SlidersHorizontal, FileWarning, FileText, FileCode2,
  Monitor, ChevronRight, ChevronLeft, X, RotateCcw, UserRound,
  CalendarDays, ShieldAlert, Copy, Check, LockKeyhole, Info, Ban,
  Activity, Shield, CircleHelp,
} from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';
import KpiCard from '@/components/ui/KpiCard';
import Button from '@/components/ui/Button';
import {
  useQuarantine, quarantineFile, restoreFile,
  type QuarantineItem,
} from '@/data/store';

type PanelTab = 'details' | 'timeline' | 'endpoint';
type PendingAction = 'restore' | 'reject' | null;

const statusStyles = {
  Quarantined: { icon: ShieldCheck, className: 'bg-aisec-100 text-aisec-700' },
  Pending: { icon: Clock3, className: 'bg-amber-100 text-amber-700' },
  Completed: { icon: CheckCircle2, className: 'bg-green-100 text-green-700' },
  Failed: { icon: XCircle, className: 'bg-red-100 text-red-700' },
} as const;

const fileIcons = { red: FileWarning, blue: FileText, green: FileCode2 };

function StatusPill({ status }: { status: QuarantineItem['status'] }) {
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

interface ResponseCentreProps { onNavigate: (page: PageKey) => void; }

export default function ResponseCentre({ onNavigate }: ResponseCentreProps) {
  // Live data from the store.
  const requests = useQuarantine();

  // Counts from real data.
  const totalQuarantined = requests.filter((r) => r.status === 'Quarantined').length;
  const pendingRestores = requests.filter((r) => r.status === 'Pending').length;

  const [selectedId, setSelectedId] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [activeTab, setActiveTab] = useState<PanelTab>('details');
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const selected = requests.find((r) => r.id === selectedId);

  // Filters that filter the real data.
  const filteredRequests = useMemo(() => requests.filter((r) => {
    const query = search.toLowerCase();
    const matchesSearch = !query || [r.file, r.endpoint, r.user, r.id].some((v) => v.toLowerCase().includes(query));
    const matchesStatus = statusFilter === 'All Status' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [requests, search, statusFilter]);

  useEffect(() => {
    if (!selected) return;
    panelRef.current?.focus();
  }, [selected]);

  useEffect(() => {
    if (!selected) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') closeDetails(); };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [selected]);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2600);
  };

  const openDetails = (request: QuarantineItem, trigger: HTMLElement) => {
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

  const handleRowClick = (request: QuarantineItem, event: MouseEvent<HTMLTableRowElement>) => {
    openDetails(request, event.currentTarget);
  };

  // Quarantine a pending file from the table button.
  const handleQuarantine = (request: QuarantineItem, event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (request.status === 'Pending') {
      quarantineFile(request.id);
      showNotice(`${request.file} quarantined`);
    }
  };

  // Restore File from the table button — actually removes it.
  const handleRestore = (request: QuarantineItem, event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (request.status === 'Quarantined') {
      restoreFile(request.id);
      showNotice(`${request.file} restored successfully`);
    }
  };

  // Restore from the detail panel (with confirm dialog).
  const confirmAction = () => {
    if (!selected || !pendingAction) return;
    if (pendingAction === 'restore') {
      restoreFile(selected.id);
      showNotice(`${selected.file} restored successfully`);
    } else {
      showNotice(`${selected.file} restore request rejected`);
    }
    setPendingAction(null);
    setSelectedId('');
  };

  const copyHash = async () => {
    if (!selected) return;
    await navigator.clipboard.writeText(selected.hash);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Layout active="response" onNavigate={onNavigate} title="Quarantine & Restoration" subtitle="Review, restore, and remove detected threats across your endpoints." showTimeFilter>
      {/* KPI cards — counts from real data */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total Quarantined Files" value={totalQuarantined} icon={<Biohazard size={22} />} accent="red" />
        <KpiCard label="Pending Restore Requests" value={pendingRestores} icon={<CheckCircle2 size={22} />} accent="green" />
        <KpiCard label="Completed Restorations" value={0} icon={<Clock3 size={22} />} accent="default" />
        <KpiCard label="Rejected Requests" value={0} icon={<ShieldAlert size={22} />} accent="amber" />
      </div>

      <section className="mt-5 min-w-0 overflow-hidden rounded-xl border border-navy-200 bg-white shadow-card">
        <div className="flex flex-col gap-4 border-b border-navy-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-navy-900">Quarantined Files</h2>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative"><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by filename, endpoint, or user..." className="w-full rounded-lg border border-navy-200 py-2 pl-9 pr-3 text-xs text-navy-700 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100 sm:w-64" /></div>
            <div className="relative"><SlidersHorizontal size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full appearance-none rounded-lg border border-navy-200 bg-white py-2 pl-9 pr-8 text-xs text-navy-600 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100 sm:w-32"><option>All Status</option><option>Quarantined</option><option>Pending</option></select></div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-sm">
            <thead><tr className="border-b border-navy-100 bg-navy-50/50 text-left text-[11px] font-semibold text-navy-500"><th className="px-3 py-3">File / Activity</th><th className="px-3 py-3">Endpoint</th><th className="px-3 py-3">Request Time</th><th className="px-3 py-3">Action</th></tr></thead>
            <tbody>
              {filteredRequests.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-navy-400">No quarantined files match your filters.</td></tr>
              ) : filteredRequests.map((request) => {
                const FileIcon = fileIcons[request.color];
                const isSelected = request.id === selectedId;
                const isPending = request.status === 'Pending';
                return (
                  <tr key={request.id} tabIndex={0} onClick={(event) => handleRowClick(request, event)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openDetails(request, event.currentTarget); } }} className={`cursor-pointer border-b border-navy-50 transition-colors focus:bg-aisec-50 focus:outline-none ${isSelected ? 'bg-aisec-50/70' : 'hover:bg-navy-50/60'}`}>
                    <td className="px-3 py-3.5"><div className="flex items-center gap-3"><span className={`flex h-8 w-8 items-center justify-center rounded-md ${request.color === 'red' ? 'bg-red-100 text-red-500' : request.color === 'green' ? 'bg-green-100 text-green-600' : 'bg-aisec-100 text-aisec-600'}`}><FileIcon size={15} /></span><div className="min-w-0"><div className="font-medium text-navy-800">{request.file}</div><div className="max-w-[180px] truncate text-[10px] text-navy-400">{request.path}</div></div></div></td>
                    <td className="px-3 py-3.5"><div className="flex items-center gap-2 text-xs font-medium text-navy-700"><Monitor size={15} className="text-navy-500" />{request.endpoint}</div><div className="pl-5 text-[10px] text-navy-400">{request.user}</div></td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-[11px] text-navy-500">{request.date}<br />{request.time}</td>
                    <td className="px-3 py-3.5">
                      {isPending ? (
                        <button type="button" onClick={(event) => handleQuarantine(request, event)} className="inline-flex min-h-10 w-40 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-aisec-200 bg-aisec-50 px-3 py-2 text-[11px] font-semibold text-aisec-700 transition-colors hover:bg-aisec-100 focus:outline-none focus:ring-2 focus:ring-aisec-200"><ShieldCheck size={13} /> Quarantine</button>
                      ) : (
                        <button type="button" onClick={(event) => handleRestore(request, event)} className="inline-flex min-h-10 w-40 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-[11px] font-semibold text-blue-700 transition-colors hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-200"><RotateCcw size={13} /> Restore File</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-navy-100 px-4 py-3"><span className="text-[11px] text-navy-400">Showing {filteredRequests.length} of {requests.length} files</span><div className="flex items-center gap-2"><button type="button" aria-label="Previous page" className="rounded-md border border-navy-200 p-1.5 text-navy-400"><ChevronLeft size={14} /></button><button type="button" className="rounded-md bg-aisec-600 px-3 py-1.5 text-xs font-semibold text-white">1</button><button type="button" aria-label="Next page" className="rounded-md border border-navy-200 p-1.5 text-navy-500"><ChevronRight size={14} /></button></div></div>
      </section>

      {selected && <>
        <div className="fixed inset-0 z-40 bg-navy-950/45 lg:hidden" aria-hidden="true" onClick={closeDetails} />
        <aside ref={panelRef} tabIndex={-1} aria-label={`Details for ${selected.file}`} className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[430px] flex-col overflow-hidden border-l border-navy-200 bg-white shadow-2xl outline-none animate-slideIn sm:w-[70vw] lg:w-[430px]">
          <div className="flex flex-shrink-0 items-start justify-between border-b border-navy-100 p-5"><div className="flex min-w-0 items-start gap-3"><span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600"><FileWarning size={22} /></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="break-words text-base font-bold text-navy-900">{selected.file}</h2><span className="rounded-full bg-red-100 px-2.5 py-1 text-[10px] font-semibold text-red-700">Malicious</span><StatusPill status={selected.status} /></div><p className="mt-1 break-words text-xs text-navy-400">{selected.path}</p></div></div><button type="button" onClick={closeDetails} aria-label="Close details" className="ml-3 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-navy-400 hover:bg-navy-50 hover:text-navy-700"><X size={20} /></button></div>
          <div role="tablist" aria-label="File details" className="flex flex-shrink-0 border-b border-navy-100 px-2"><TabButton tab="details" activeTab={activeTab} onSelect={setActiveTab} /><TabButton tab="timeline" activeTab={activeTab} onSelect={setActiveTab} /><TabButton tab="endpoint" activeTab={activeTab} onSelect={setActiveTab} /></div>
          <div className="min-h-0 flex-1 overflow-y-auto p-5 scrollbar-thin">{activeTab === 'details' && <DetailsTab file={selected} copied={copied} onCopy={copyHash} onRestore={() => setPendingAction('restore')} onReject={() => setPendingAction('reject')} />}{activeTab === 'timeline' && <TimelineTab file={selected} />}{activeTab === 'endpoint' && <EndpointTab file={selected} onViewDetails={() => showNotice(`${selected.endpoint} device details opened`)} />}</div>
        </aside>
      </>}

      {pendingAction && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-950/30 p-5"><div role="dialog" aria-modal="true" className="w-full max-w-sm rounded-2xl border border-navy-200 bg-white p-5 shadow-2xl"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700"><CircleHelp size={20} /></div><h2 className="mt-4 text-base font-bold text-navy-900">Are you sure?</h2><p className="mt-2 text-sm leading-6 text-navy-500">{pendingAction === 'restore' ? 'This will restore the file to its endpoint and remove it from quarantine.' : 'This will reject the restore request for this file.'}</p><div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={() => setPendingAction(null)}>Cancel</Button><Button onClick={confirmAction}>{pendingAction === 'restore' ? 'Confirm Restore' : 'Confirm Reject'}</Button></div></div></div>}
      {notice && <div role="status" aria-live="polite" className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-medium text-green-700 shadow-lg">{notice}</div>}
    </Layout>
  );
}

function TabButton({ tab, activeTab, onSelect }: { tab: PanelTab; activeTab: PanelTab; onSelect: (tab: PanelTab) => void }) {
  const active = tab === activeTab;
  const label = tab[0].toUpperCase() + tab.slice(1);
  return <button type="button" role="tab" aria-selected={active} onClick={() => onSelect(tab)} className={`flex min-w-0 flex-1 items-center justify-center gap-2 border-b-2 px-2 py-3 text-xs font-semibold transition-colors ${active ? 'border-aisec-600 text-aisec-700' : 'border-transparent text-navy-400 hover:text-navy-700'}`}><TabIcon tab={tab} />{label}</button>;
}

function DetailsTab({ file, copied, onCopy, onRestore, onReject }: { file: QuarantineItem; copied: boolean; onCopy: () => void; onRestore: () => void; onReject: () => void }) {
  return <div role="tabpanel" className="space-y-5"><div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-red-700"><ShieldAlert size={20} className="mt-0.5 flex-shrink-0" /><div><p className="text-sm font-bold">Threat Contained</p><p className="mt-1 text-xs leading-5">The file has been moved to quarantine to prevent further spread.</p></div></div><section><SectionTitle icon={FileText} title="File Information" /><div className="mt-2"><DetailRow icon={FileText} label="File Name" value={file.file} /><DetailRow icon={FileWarning} label="File Path" value={file.path} /><DetailRow icon={FileWarning} label="File Size" value={file.size} /><DetailRow icon={Shield} label="SHA-256" value={`${file.hash.slice(0, 12)}…`}><button type="button" onClick={onCopy} className="ml-2 inline-flex items-center gap-1 font-semibold text-aisec-600 hover:text-aisec-800">{copied ? <Check size={13} /> : <Copy size={13} />}{copied ? 'Copied!' : 'Copy'}</button></DetailRow></div></section><section><SectionTitle icon={ShieldAlert} title="Threat Details" /><div className="mt-2"><DetailRow icon={ShieldAlert} label="Severity"><span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-semibold text-red-700"><Activity size={12} />{file.severity}</span></DetailRow><DetailRow icon={Shield} label="Detected By" value={file.detectedBy} /><DetailRow icon={CalendarDays} label="Detected On" value={file.detectedOn} /></div></section><section><SectionTitle icon={RotateCcw} title="Response Actions" /><div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"><button type="button" onClick={onRestore} className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-aisec-600 px-4 py-3 text-sm font-semibold text-white hover:bg-aisec-700"><RotateCcw size={16} /> Restore File</button><button type="button" onClick={onReject} className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-red-300 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"><Ban size={16} /> Reject Restore</button></div></section></div>;
}

function TimelineTab({ file }: { file: QuarantineItem }) {
  const steps = [{ icon: Search, title: 'Threat Detected', text: 'Suspicious file activity was identified on this endpoint.' }, { icon: Shield, title: 'Execution Blocked', text: 'The file execution was prevented.' }, { icon: LockKeyhole, title: 'File Quarantined', text: 'The file was moved to quarantine storage.' }];
  return <div role="tabpanel"><SectionTitle icon={Clock3} title="Quarantine Timeline" subtitle="A quick view of how this file was handled." /><div className="relative mt-6 space-y-7 pl-1 before:absolute before:bottom-7 before:left-[19px] before:top-7 before:w-px before:bg-aisec-300">{steps.map((step, index) => { const Icon = step.icon; return <div key={step.title} className="relative flex gap-4"><span className={`relative z-10 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full ${index === 2 ? 'bg-green-100 text-green-600' : 'bg-aisec-100 text-aisec-600'}`}><Icon size={17} /></span><div><h3 className="text-sm font-bold text-navy-900">{step.title}</h3><p className="mt-1 text-xs font-medium text-navy-700">{file.detectedOn}</p><p className="mt-1 text-xs leading-5 text-navy-500">{step.text}</p></div></div>; })}</div><div className="mt-7 flex gap-3 rounded-xl bg-aisec-50 px-4 py-3.5 text-xs leading-5 text-aisec-800"><Info size={18} className="flex-shrink-0 text-aisec-600" />The file remains in quarantine until an approved action is taken.</div></div>;
}

function EndpointTab({ file, onViewDetails }: { file: QuarantineItem; onViewDetails: () => void }) {
  return <div role="tabpanel"><SectionTitle icon={Monitor} title="Endpoint Information" subtitle="Details about the affected device." /><div className="mt-5 flex items-center gap-3 rounded-xl bg-aisec-50 p-4"><Monitor size={26} className="text-aisec-600" /><div className="min-w-0 flex-1"><p className="text-sm font-bold text-navy-900">{file.endpoint}</p><p className="mt-1 text-xs text-navy-500">{file.user}</p><span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-[10px] font-semibold text-green-700"><CheckCircle2 size={12} /> Agent Online</span></div></div><div className="mt-4"><DetailRow icon={Monitor} label="Operating System" value={file.operatingSystem} /><DetailRow icon={Shield} label="Protection Agent" value="AI-SEC Endpoint Protection" /><DetailRow icon={Clock3} label="Last Check-in" value={file.lastCheckIn} /><DetailRow icon={FileWarning} label="Device ID"><span className="break-all">{file.deviceId.slice(0, 16)}…</span><button type="button" onClick={onViewDetails} className="ml-2 font-semibold text-aisec-600 underline">View Details</button></DetailRow></div><div className="mt-5 flex gap-3 rounded-xl bg-green-50 px-4 py-3.5 text-xs leading-5 text-green-800"><CheckCircle2 size={18} className="flex-shrink-0 text-green-600" /><span><strong>Security Status</strong><br />No other critical threats found on this device.</span></div></div>;
}

function SectionTitle({ icon: Icon, title, subtitle }: { icon: typeof FileText; title: string; subtitle?: string }) {
  return <div className="flex items-start gap-2 border-b border-navy-100 pb-2 text-navy-900"><Icon size={18} className="mt-0.5 text-aisec-600" /><div><h3 className="text-sm font-bold">{title}</h3>{subtitle && <p className="mt-1 text-xs text-navy-500">{subtitle}</p>}</div></div>;
}
