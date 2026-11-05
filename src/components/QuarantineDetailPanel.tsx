// ====================================================================
// QuarantineDetailPanel.tsx — The shared slide-in detail panel used by
// both the Overview page and the Quarantine & Restoration page.
// Both pages call this with the clicked row's data so the detail view
// is always the same design and shows the correct file information.
// ====================================================================

import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2, Clock3, XCircle, ShieldCheck, Search,
  FileWarning, FileText, FileCode2, Monitor, X, RotateCcw, UserRound,
  CalendarDays, ShieldAlert, Copy, Check, LockKeyhole, Info, Ban,
  Activity, Shield, CircleHelp,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import type { QuarantineItem } from '@/data/store';

type PanelTab = 'details' | 'timeline' | 'endpoint';
type PendingAction = 'restore' | 'reject' | null;

const statusStyles = {
  Quarantined: { icon: ShieldCheck, className: 'bg-aisec-100 text-aisec-700' },
  Pending: { icon: Clock3, className: 'bg-amber-100 text-amber-700' },
  Completed: { icon: CheckCircle2, className: 'bg-green-100 text-green-700' },
  Failed: { icon: XCircle, className: 'bg-red-100 text-red-700' },
} as const;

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

interface QuarantineDetailPanelProps {
  file: QuarantineItem;           // The clicked row's data
  onClose: () => void;            // Called when the panel should close
  onRestore: (id: string) => void; // Called when restore is confirmed
  onReject: (id: string) => void;  // Called when reject is confirmed
  onNotice: (message: string) => void; // Called to show a toast message
}

export default function QuarantineDetailPanel({ file, onClose, onRestore, onReject, onNotice }: QuarantineDetailPanelProps) {
  const [activeTab, setActiveTab] = useState<PanelTab>('details');
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [copied, setCopied] = useState(false);
  const panelRef = useRef<HTMLElement>(null);

  // Focus the panel when it opens.
  useEffect(() => {
    panelRef.current?.focus();
  }, [file.id]);

  // Close on Escape key.
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  // Confirm restore or reject from the dialog.
  const confirmAction = () => {
    if (!pendingAction) return;
    if (pendingAction === 'restore') {
      onRestore(file.id);
    } else {
      onReject(file.id);
    }
    setPendingAction(null);
    onClose();
  };

  const copyHash = async () => {
    await navigator.clipboard.writeText(file.hash);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      {/* Dark overlay on small screens — click to close */}
      <div className="fixed inset-0 z-40 bg-navy-950/45 lg:hidden" aria-hidden="true" onClick={onClose} />

      {/* The slide-in panel on the right side */}
      <aside ref={panelRef} tabIndex={-1} aria-label={`Details for ${file.file}`} className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[430px] flex-col overflow-hidden border-l border-navy-200 bg-white shadow-2xl outline-none animate-slideIn sm:w-[70vw] lg:w-[430px]">
        {/* Header: file name, threat pill, status pill, close button */}
        <div className="flex flex-shrink-0 items-start justify-between border-b border-navy-100 p-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600"><FileWarning size={22} /></span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="break-words text-base font-bold text-navy-900">{file.file}</h2>
                <span className="rounded-full bg-red-100 px-2.5 py-1 text-[10px] font-semibold text-red-700">Malicious</span>
                <StatusPill status={file.status} />
              </div>
              <p className="mt-1 break-words text-xs text-navy-400">{file.path}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close details" className="ml-3 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-navy-400 hover:bg-navy-50 hover:text-navy-700"><X size={20} /></button>
        </div>

        {/* Tabs: Details, Timeline, Endpoint */}
        <div role="tablist" aria-label="File details" className="flex flex-shrink-0 border-b border-navy-100 px-2">
          <TabButton tab="details" activeTab={activeTab} onSelect={setActiveTab} />
          <TabButton tab="timeline" activeTab={activeTab} onSelect={setActiveTab} />
          <TabButton tab="endpoint" activeTab={activeTab} onSelect={setActiveTab} />
        </div>

        {/* Tab content — scrolls independently */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5 scrollbar-thin">
          {activeTab === 'details' && <DetailsTab file={file} copied={copied} onCopy={copyHash} onRestore={() => setPendingAction('restore')} onReject={() => setPendingAction('reject')} />}
          {activeTab === 'timeline' && <TimelineTab file={file} />}
          {activeTab === 'endpoint' && <EndpointTab file={file} onViewDetails={() => onNotice(`${file.endpoint} device details opened`)} />}
        </div>
      </aside>

      {/* Confirmation dialog for restore / reject */}
      {pendingAction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-950/30 p-5">
          <div role="dialog" aria-modal="true" className="w-full max-w-sm rounded-2xl border border-navy-200 bg-white p-5 shadow-2xl">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700"><CircleHelp size={20} /></div>
            <h2 className="mt-4 text-base font-bold text-navy-900">Are you sure?</h2>
            <p className="mt-2 text-sm leading-6 text-navy-500">{pendingAction === 'restore' ? 'This will restore the file to its endpoint and remove it from quarantine.' : 'This will reject the restore request for this file.'}</p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setPendingAction(null)}>Cancel</Button>
              <Button onClick={confirmAction}>{pendingAction === 'restore' ? 'Confirm Restore' : 'Confirm Reject'}</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ---- Tab button ----
function TabButton({ tab, activeTab, onSelect }: { tab: PanelTab; activeTab: PanelTab; onSelect: (tab: PanelTab) => void }) {
  const active = tab === activeTab;
  const label = tab[0].toUpperCase() + tab.slice(1);
  return <button type="button" role="tab" aria-selected={active} onClick={() => onSelect(tab)} className={`flex min-w-0 flex-1 items-center justify-center gap-2 border-b-2 px-2 py-3 text-xs font-semibold transition-colors ${active ? 'border-aisec-600 text-aisec-700' : 'border-transparent text-navy-400 hover:text-navy-700'}`}><TabIcon tab={tab} />{label}</button>;
}

// ---- Details tab: file info, threat info, restore/reject buttons ----
function DetailsTab({ file, copied, onCopy, onRestore, onReject }: { file: QuarantineItem; copied: boolean; onCopy: () => void; onRestore: () => void; onReject: () => void }) {
  return <div role="tabpanel" className="space-y-5">
    <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-red-700"><ShieldAlert size={20} className="mt-0.5 flex-shrink-0" /><div><p className="text-sm font-bold">Threat Contained</p><p className="mt-1 text-xs leading-5">The file has been moved to quarantine to prevent further spread.</p></div></div>
    <section><SectionTitle icon={FileText} title="File Information" /><div className="mt-2"><DetailRow icon={FileText} label="File Name" value={file.file} /><DetailRow icon={FileWarning} label="File Path" value={file.path} /><DetailRow icon={FileWarning} label="File Size" value={file.size} /><DetailRow icon={Shield} label="SHA-256" value={`${file.hash.slice(0, 12)}…`}><button type="button" onClick={onCopy} className="ml-2 inline-flex items-center gap-1 font-semibold text-aisec-600 hover:text-aisec-800">{copied ? <Check size={13} /> : <Copy size={13} />}{copied ? 'Copied!' : 'Copy'}</button></DetailRow></div></section>
    <section><SectionTitle icon={ShieldAlert} title="Threat Details" /><div className="mt-2"><DetailRow icon={ShieldAlert} label="Severity"><span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-semibold text-red-700"><Activity size={12} />{file.severity}</span></DetailRow><DetailRow icon={Shield} label="Detected By" value={file.detectedBy} /><DetailRow icon={CalendarDays} label="Detected On" value={file.detectedOn} /></div></section>
    <section><SectionTitle icon={RotateCcw} title="Response Actions" /><div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"><button type="button" onClick={onRestore} className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-aisec-600 px-4 py-3 text-sm font-semibold text-white hover:bg-aisec-700"><RotateCcw size={16} /> Restore File</button><button type="button" onClick={onReject} className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-red-300 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"><Ban size={16} /> Reject Restore</button></div></section>
  </div>;
}

// ---- Timeline tab: shows how the file was handled ----
function TimelineTab({ file }: { file: QuarantineItem }) {
  const steps = [{ icon: Search, title: 'Threat Detected', text: 'Suspicious file activity was identified on this endpoint.' }, { icon: Shield, title: 'Execution Blocked', text: 'The file execution was prevented.' }, { icon: LockKeyhole, title: 'File Quarantined', text: 'The file was moved to quarantine storage.' }];
  return <div role="tabpanel"><SectionTitle icon={Clock3} title="Quarantine Timeline" subtitle="A quick view of how this file was handled." /><div className="relative mt-6 space-y-7 pl-1 before:absolute before:bottom-7 before:left-[19px] before:top-7 before:w-px before:bg-aisec-300">{steps.map((step, index) => { const Icon = step.icon; return <div key={step.title} className="relative flex gap-4"><span className={`relative z-10 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full ${index === 2 ? 'bg-green-100 text-green-600' : 'bg-aisec-100 text-aisec-600'}`}><Icon size={17} /></span><div><h3 className="text-sm font-bold text-navy-900">{step.title}</h3><p className="mt-1 text-xs font-medium text-navy-700">{file.detectedOn}</p><p className="mt-1 text-xs leading-5 text-navy-500">{step.text}</p></div></div>; })}</div><div className="mt-7 flex gap-3 rounded-xl bg-aisec-50 px-4 py-3.5 text-xs leading-5 text-aisec-800"><Info size={18} className="flex-shrink-0 text-aisec-600" />The file remains in quarantine until an approved action is taken.</div></div>;
}

// ---- Endpoint tab: info about the affected device ----
function EndpointTab({ file, onViewDetails }: { file: QuarantineItem; onViewDetails: () => void }) {
  return <div role="tabpanel"><SectionTitle icon={Monitor} title="Endpoint Information" subtitle="Details about the affected device." /><div className="mt-5 flex items-center gap-3 rounded-xl bg-aisec-50 p-4"><Monitor size={26} className="text-aisec-600" /><div className="min-w-0 flex-1"><p className="text-sm font-bold text-navy-900">{file.endpoint}</p><p className="mt-1 text-xs text-navy-500">{file.user}</p><span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-[10px] font-semibold text-green-700"><CheckCircle2 size={12} /> Agent Online</span></div></div><div className="mt-4"><DetailRow icon={Monitor} label="Operating System" value={file.operatingSystem} /><DetailRow icon={Shield} label="Protection Agent" value="AI-SEC Endpoint Protection" /><DetailRow icon={Clock3} label="Last Check-in" value={file.lastCheckIn} /><DetailRow icon={FileWarning} label="Device ID"><span className="break-all">{file.deviceId.slice(0, 16)}…</span><button type="button" onClick={onViewDetails} className="ml-2 font-semibold text-aisec-600 underline">View Details</button></DetailRow></div><div className="mt-5 flex gap-3 rounded-xl bg-green-50 px-4 py-3.5 text-xs leading-5 text-green-800"><CheckCircle2 size={18} className="flex-shrink-0 text-green-600" /><span><strong>Security Status</strong><br />No other critical threats found on this device.</span></div></div>;
}

function SectionTitle({ icon: Icon, title, subtitle }: { icon: typeof FileText; title: string; subtitle?: string }) {
  return <div className="flex items-start gap-2 border-b border-navy-100 pb-2 text-navy-900"><Icon size={18} className="mt-0.5 text-aisec-600" /><div><h3 className="text-sm font-bold">{title}</h3>{subtitle && <p className="mt-1 text-xs text-navy-500">{subtitle}</p>}</div></div>;
}
