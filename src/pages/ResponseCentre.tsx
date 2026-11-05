// ====================================================================
// ResponseCentre.tsx — Quarantine & Restoration. Reads from the store,
// so the KPI cards and table stay in sync. Filters filter the real data.
// The Action column shows button-style labels ("Quarantine" = red,
// "Request Restore" = green) that are not real buttons.
// Clicking a row opens the shared detail panel.
// Every summary card is clickable and opens a detail list page.
// ====================================================================

import { useMemo, useState } from 'react';
import {
  Biohazard, CheckCircle2, Clock3, Search,
  SlidersHorizontal, FileWarning, FileText, FileCode2,
  Monitor, ChevronRight, ChevronLeft, ShieldCheck, RotateCcw,
} from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';
import KpiCard from '@/components/ui/KpiCard';
import QuarantineDetailPanel from '@/components/QuarantineDetailPanel';
import {
  useQuarantine, restoreFile,
  type QuarantineItem, type CardKey,
} from '@/data/store';

const fileIcons = { red: FileWarning, blue: FileText, green: FileCode2 };

interface ResponseCentreProps { onNavigate: (page: PageKey, card?: CardKey) => void; }

export default function ResponseCentre({ onNavigate }: ResponseCentreProps) {
  // Live data from the store.
  const requests = useQuarantine();

  // Counts from real data — these match the action column labels.
  const totalQuarantined = requests.filter((r) => r.status === 'Quarantine').length;
  const pendingRestores = requests.filter((r) => r.status === 'Request Restore').length;

  // State for filters, selected row, and toast messages.
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  // Status filter options: All | Quarantine | Request Restore
  const [statusFilter, setStatusFilter] = useState('All');
  const [notice, setNotice] = useState('');

  const selected = requests.find((r) => r.id === selectedId) ?? null;

  // Filters that filter the real data.
  // The status filter matches the Action column value of each row.
  const filteredRequests = useMemo(() => requests.filter((r) => {
    const query = search.toLowerCase();
    const matchesSearch = !query || [r.file, r.endpoint, r.user, r.id].some((v) => v.toLowerCase().includes(query));
    // "All" shows every row; otherwise match the exact status label.
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [requests, search, statusFilter]);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2600);
  };

  // Clicking any row opens the detail panel for that row.
  const handleRowClick = (request: QuarantineItem) => {
    setSelectedId(request.id);
  };

  const closeDetails = () => setSelectedId(null);

  // Restore / reject are triggered from inside the detail panel.
  const handleRestore = (id: string) => {
    restoreFile(id);
    showNotice('File restored successfully');
  };

  const handleReject = (id: string) => {
    const item = requests.find((r) => r.id === id);
    showNotice(`${item?.file ?? 'File'} restore request rejected`);
  };

  return (
    <Layout active="response" onNavigate={onNavigate} title="Quarantine & Restoration" subtitle="Review, restore, and remove detected threats across your endpoints." showTimeFilter>
      {/* KPI cards — counts from real data. Each card is clickable
          and opens a detail list page (same as Overview cards). */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total Quarantined Files" value={totalQuarantined} icon={<Biohazard size={22} />} accent="red" onClick={() => onNavigate('card-detail', 'qr-total-quarantine')} />
        <KpiCard label="Request Restore" value={pendingRestores} icon={<RotateCcw size={22} />} accent="green" onClick={() => onNavigate('card-detail', 'qr-request-restore')} />
        <KpiCard label="Completed Restorations" value={0} icon={<CheckCircle2 size={22} />} accent="default" onClick={() => onNavigate('card-detail', 'qr-completed')} />
        <KpiCard label="Rejected Requests" value={0} icon={<FileWarning size={22} />} accent="amber" onClick={() => onNavigate('card-detail', 'qr-rejected')} />
      </div>

      <section className="mt-5 min-w-0 overflow-hidden rounded-xl border border-navy-200 bg-white shadow-card">
        <div className="flex flex-col gap-4 border-b border-navy-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-navy-900">Quarantined Files</h2>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative"><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by filename, endpoint, or user..." className="w-full rounded-lg border border-navy-200 py-2 pl-9 pr-3 text-xs text-navy-700 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100 sm:w-64" /></div>
            {/* Status filter: All | Quarantine | Request Restore (no "Pending") */}
            <div className="relative"><SlidersHorizontal size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full appearance-none rounded-lg border border-navy-200 bg-white py-2 pl-9 pr-8 text-xs text-navy-600 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100 sm:w-40"><option>All</option><option>Quarantine</option><option>Request Restore</option></select></div>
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
                // The Action column: "Quarantine" (red) or "Request Restore" (green).
                const isQuarantine = request.status === 'Quarantine';
                return (
                  <tr key={request.id} tabIndex={0} onClick={() => handleRowClick(request)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handleRowClick(request); } }} className={`cursor-pointer border-b border-navy-50 transition-colors focus:bg-aisec-50 focus:outline-none ${isSelected ? 'bg-aisec-50/70' : 'hover:bg-navy-50/60'}`}>
                    <td className="px-3 py-3.5"><div className="flex items-center gap-3"><span className={`flex h-8 w-8 items-center justify-center rounded-md ${request.color === 'red' ? 'bg-red-100 text-red-500' : request.color === 'green' ? 'bg-green-100 text-green-600' : 'bg-aisec-100 text-aisec-600'}`}><FileIcon size={15} /></span><div className="min-w-0"><div className="font-medium text-navy-800">{request.file}</div><div className="max-w-[180px] truncate text-[10px] text-navy-400">{request.path}</div></div></div></td>
                    <td className="px-3 py-3.5"><div className="flex items-center gap-2 text-xs font-medium text-navy-700"><Monitor size={15} className="text-navy-500" />{request.endpoint}</div><div className="pl-5 text-[10px] text-navy-400">{request.user}</div></td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-[11px] text-navy-500">{request.date}<br />{request.time}</td>
                    {/* Button-style label badge — looks like a button but
                        clicking it does nothing. Clicking the row opens
                        the detail panel. Shared .action-btn size class +
                        red or green colour class. */}
                    <td className="px-3 py-3.5"><span className={`action-btn ${isQuarantine ? 'action-quarantine' : 'action-restore'}`}>{isQuarantine ? <><ShieldCheck size={13} /> Quarantine</> : <><RotateCcw size={13} /> Request Restore</>}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-navy-100 px-4 py-3"><span className="text-[11px] text-navy-400">Showing {filteredRequests.length} of {requests.length} files</span><div className="flex items-center gap-2"><button type="button" aria-label="Previous page" className="rounded-md border border-navy-200 p-1.5 text-navy-400"><ChevronLeft size={14} /></button><button type="button" className="rounded-md bg-aisec-600 px-3 py-1.5 text-xs font-semibold text-white">1</button><button type="button" aria-label="Next page" className="rounded-md border border-navy-200 p-1.5 text-navy-500"><ChevronRight size={14} /></button></div></div>
      </section>

      {/* The shared detail panel — opens when a row is clicked */}
      {selected && (
        <QuarantineDetailPanel
          file={selected}
          onClose={closeDetails}
          onRestore={handleRestore}
          onReject={handleReject}
          onNotice={showNotice}
        />
      )}

      {notice && <div role="status" aria-live="polite" className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-medium text-green-700 shadow-lg">{notice}</div>}
    </Layout>
  );
}
