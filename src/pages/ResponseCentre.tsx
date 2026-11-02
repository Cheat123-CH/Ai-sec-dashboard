import { useMemo, useState } from 'react';
import {
  Biohazard, CheckCircle2, Clock3, XCircle, ShieldCheck, Search,
  SlidersHorizontal, FileWarning, FileText, FileCode2, FileBox,
  Monitor, ChevronRight, ChevronLeft, X, RotateCcw,
  UserRound, CalendarDays, ShieldAlert,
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
}

const quarantineRequests: QuarantineRequest[] = [
  { id: 'R-3008', file: 'invoice.exe', path: 'C:\\Users\\jdoe\\Downloads\\', endpoint: 'FIN-WS-014', requester: 'Amelia Rahman', threat: 'Malicious File', threatType: 'Suspicious behavior', requestTime: '22 Oct 2025\n09:14', status: 'Quarantined', color: 'red' },
  { id: 'R-3007', file: 'MaliciousEntry', path: 'HKLM\\SOFTWARE\\...', endpoint: 'HR-WS-007', requester: 'Amelia Rahman', threat: 'Registry Modification', threatType: 'Persistence', requestTime: '22 Oct 2025\n08:52', status: 'Quarantined', color: 'blue' },
  { id: 'R-3006', file: 'powershell.exe', path: '-enc SGVsbG8=', endpoint: 'OPS-WS-002', requester: 'System (Auto)', threat: 'Command Injection', threatType: 'Encoded command', requestTime: '22 Oct 2025\n08:31', status: 'Quarantined', color: 'green' },
  { id: 'R-3005', file: 'agent.dll', path: 'C:\\ProgramData\\tmp\\agent.dll', endpoint: 'ACC-WS-021', requester: 'System (Auto)', threat: 'C2 Beacon', threatType: 'External connection', requestTime: '21 Oct 2025\n18:22', status: 'Pending', color: 'red' },
  { id: 'R-3004', file: 'updater.exe', path: 'C:\\Users\\public\\Updater.exe', endpoint: 'DEV-WS-005', requester: 'Amelia Rahman', threat: 'PUP', threatType: 'Potentially unwanted program', requestTime: '21 Oct 2025\n16:05', status: 'Completed', color: 'blue' },
  { id: 'R-3003', file: 'create_tn.bat', path: 'schtasks /create /tn Update', endpoint: 'SALES-WS-011', requester: 'System (Auto)', threat: 'Suspicious Activity', threatType: 'Scheduled task', requestTime: '21 Oct 2025\n14:38', status: 'Failed', color: 'red' },
  { id: 'R-3002', file: 'cache.dat', path: 'C:\\Windows\\Temp\\cache.dat', endpoint: 'FIN-WS-014', requester: 'Amelia Rahman', threat: 'Suspicious File', threatType: 'Unknown source', requestTime: '21 Oct 2025\n11:12', status: 'Completed', color: 'blue' },
];

const statusStyles = {
  Quarantined: { icon: ShieldCheck, className: 'bg-aisec-100 text-aisec-700' },
  Pending: { icon: Clock3, className: 'bg-amber-100 text-amber-700' },
  Completed: { icon: CheckCircle2, className: 'bg-green-100 text-green-700' },
  Failed: { icon: XCircle, className: 'bg-red-100 text-red-700' },
};

const fileIcons = { red: FileWarning, blue: FileText, green: FileCode2 };

function QuarantineStatus({ status }: { status: QuarantineRequest['status'] }) {
  const config = statusStyles[status];
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${config.className}`}>
      <Icon size={12} /> {status}
    </span>
  );
}

function DetailRow({ icon: Icon, label, value }: { icon: typeof UserRound; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <Icon size={15} className="mt-0.5 flex-shrink-0 text-navy-400" />
      <span className="w-24 flex-shrink-0 text-xs text-navy-500">{label}</span>
      <span className="text-right text-xs font-medium text-navy-700">{value}</span>
    </div>
  );
}

export default function ResponseCentre({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  const [selectedId, setSelectedId] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [requests, setRequests] = useState(quarantineRequests);
  const [restoring, setRestoring] = useState(false);
  const [notice, setNotice] = useState('');

  const selected = requests.find((request) => request.id === selectedId);
  const filteredRequests = useMemo(() => requests.filter((request) => {
    const query = search.toLowerCase();
    const matchesSearch = !query || [request.file, request.endpoint, request.requester, request.id].some((value) => value.toLowerCase().includes(query));
    const matchesStatus = statusFilter === 'All Status' || request.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [requests, search, statusFilter]);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2500);
  };

  const requestRestore = (request: QuarantineRequest) => {
    setRequests((previous) => previous.map((item) => item.id === request.id ? { ...item, status: 'Pending' } : item));
    setSelectedId(request.id);
    showNotice(`${request.file} restore request submitted`);
  };

  const restoreSelected = () => {
    if (!selected) return;
    setRestoring(true);
    window.setTimeout(() => {
      setRequests((previous) => previous.map((request) => request.id === selected.id ? { ...request, status: 'Completed' } : request));
      setRestoring(false);
      showNotice(`${selected.file} restored successfully`);
    }, 700);
  };

  return (
    <Layout
      active="response"
      onNavigate={onNavigate}
      title="Quarantine & Restoration"
      subtitle="Review, restore, and remove detected threats across your endpoints."
      showTimeFilter
    >
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
        <KpiCard label="Total Requests" value={8} subValue="Files / activities detected" icon={<Biohazard size={19} />} accent="red" sparkline={<Sparkline data={[5, 6, 7, 6, 8, 7, 8]} color="#ef4444" />} />
        <KpiCard label="Completed" value={6} subValue="Resolved by admin" icon={<CheckCircle2 size={19} />} accent="green" sparkline={<Sparkline data={[3, 4, 4, 5, 6, 5, 6]} color="#22c55e" />} />
        <KpiCard label="Pending" value={1} subValue="Waiting for your action" icon={<Clock3 size={19} />} accent="amber" sparkline={<Sparkline data={[2, 1, 2, 1, 1, 1, 1]} color="#f59e0b" />} />
        <KpiCard label="Failed" value={1} subValue="Could not be processed" icon={<XCircle size={19} />} accent="red" sparkline={<Sparkline data={[0, 1, 0, 0, 1, 0, 1]} color="#ef4444" />} />
        <KpiCard label="Quarantined" value={4} subValue="Isolated from your endpoints" icon={<ShieldCheck size={19} />} sparkline={<Sparkline data={[1, 2, 2, 3, 3, 4, 4]} color="#3b82f6" />} />
      </div>

      <div className={`mt-5 grid min-w-0 grid-cols-1 gap-4 ${selected ? 'xl:grid-cols-[minmax(0,1fr)_325px]' : ''}`}>
        <section className="min-w-0 overflow-hidden rounded-xl border border-navy-200 bg-white shadow-card">
          <div className="flex flex-col gap-4 border-b border-navy-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-bold text-navy-900">Quarantine Requests</h2>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by filename, endpoint, or user..." className="w-full rounded-lg border border-navy-200 py-2 pl-9 pr-3 text-xs text-navy-700 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100 sm:w-64" />
              </div>
              <div className="relative">
                <SlidersHorizontal size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" />
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full appearance-none rounded-lg border border-navy-200 bg-white py-2 pl-9 pr-8 text-xs text-navy-600 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100 sm:w-32">
                  <option>All Status</option>
                  <option>Quarantined</option>
                  <option>Pending</option>
                  <option>Completed</option>
                  <option>Failed</option>
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-sm">
              <thead>
                <tr className="border-b border-navy-100 bg-navy-50/50 text-left text-[11px] font-semibold text-navy-500">
                  <th className="w-10 px-4 py-3"><input type="checkbox" className="rounded border-navy-300 text-aisec-600 focus:ring-aisec-400" /></th>
                  <th className="px-3 py-3">File / Activity</th>
                  <th className="px-3 py-3">Endpoint</th>
                  <th className="px-3 py-3">Detected Threat</th>
                  <th className="px-3 py-3">Request Time</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => {
                  const FileIcon = fileIcons[request.color];
                  const isSelected = request.id === selectedId;
                  return (
                    <tr key={request.id} className={`border-b border-navy-50 transition-colors ${isSelected ? 'bg-aisec-50/70' : 'hover:bg-navy-50/60'}`}>
                      <td className="px-4 py-3.5"><input type="checkbox" checked={isSelected} onChange={() => setSelectedId(isSelected ? '' : request.id)} aria-label={`Select ${request.file}`} className="rounded border-navy-300 text-aisec-600 focus:ring-aisec-400" /></td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className={`flex h-7 w-7 items-center justify-center rounded-md ${request.color === 'red' ? 'bg-red-100 text-red-500' : request.color === 'green' ? 'bg-green-100 text-green-600' : 'bg-aisec-100 text-aisec-600'}`}><FileIcon size={15} /></span>
                          <div className="min-w-0"><div className="font-medium text-navy-800">{request.file}</div><div className="max-w-[145px] truncate text-[10px] text-navy-400">{request.path}</div></div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5"><div className="flex items-center gap-2 text-xs font-medium text-navy-700"><Monitor size={15} className="text-navy-500" />{request.endpoint}</div><div className="pl-5 text-[10px] text-navy-400">{request.requester}</div></td>
                      <td className="px-3 py-3.5"><div className={`mb-1 inline-flex rounded-md px-2 py-1 text-[10px] font-semibold ${request.threat === 'PUP' ? 'bg-aisec-100 text-aisec-700' : request.threat === 'C2 Beacon' || request.threat === 'Command Injection' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>{request.threat}</div><div className="text-[10px] text-navy-400">{request.threatType}</div></td>
                      <td className="whitespace-pre-line px-3 py-3.5 text-[11px] text-navy-500">{request.requestTime}</td>
                      <td className="px-3 py-3.5"><QuarantineStatus status={request.status} /></td>
                      <td className="px-3 py-3.5"><button type="button" onClick={() => request.status === 'Quarantined' ? (setSelectedId(request.id), showNotice(`${request.file} is already quarantined`)) : requestRestore(request)} className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition-colors focus:outline-none focus:ring-2 ${request.status === 'Quarantined' ? 'border-aisec-200 bg-aisec-50 text-aisec-700 hover:bg-aisec-100 focus:ring-aisec-200' : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 focus:ring-blue-200'}`}>{request.status === 'Quarantined' ? <><ShieldCheck size={13} /> Quarantine</> : <><RotateCcw size={13} /> Request Restore</>}</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-navy-100 px-4 py-3">
            <span className="text-[11px] text-navy-400">Showing {filteredRequests.length} of 7 requests</span>
            <div className="flex items-center gap-2"><button className="rounded-md border border-navy-200 p-1.5 text-navy-400"><ChevronLeft size={14} /></button><button className="rounded-md bg-aisec-600 px-3 py-1.5 text-xs font-semibold text-white">1</button><button className="rounded-md border border-navy-200 p-1.5 text-navy-500"><ChevronRight size={14} /></button><span className="ml-2 text-[11px] text-navy-400">Rows per page</span><select className="rounded-md border border-navy-200 bg-white px-2 py-1 text-[11px] text-navy-600"><option>10</option></select></div>
          </div>
        </section>

        {selected && (
          <aside aria-label={`Details for ${selected.file}`} className="overflow-hidden rounded-xl border border-navy-200 bg-white shadow-card xl:sticky xl:top-4 xl:self-start">
            <div className="flex items-start justify-between border-b border-navy-100 p-4">
              <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-red-500"><FileWarning size={20} /></span><div><h3 className="text-sm font-bold text-navy-900">{selected.file}</h3><p className="text-[10px] text-navy-400">{selected.path}</p></div></div><button type="button" onClick={() => setSelectedId('')} aria-label="Close request details" className="text-navy-400 hover:text-navy-700"><X size={17} /></button>
            </div>
            <div className="flex border-b border-navy-100 text-xs font-semibold"><button type="button" className="border-b-2 border-aisec-600 px-4 py-3 text-aisec-600">Details</button><button type="button" onClick={() => showNotice('Timeline view is available for this request')} className="px-4 py-3 text-navy-400 hover:text-navy-700">Timeline</button><button type="button" onClick={() => showNotice(`${selected.endpoint} endpoint details opened`)} className="px-4 py-3 text-navy-400 hover:text-navy-700">Endpoint</button></div>
            <div className="p-4">
              <div className="mb-4 flex gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-[11px] leading-relaxed text-red-700"><Biohazard size={18} className="mt-0.5 flex-shrink-0" /><span>This file has been quarantined to prevent further spread or execution.</span></div>
              <div className="divide-y divide-navy-50"><DetailRow icon={FileWarning} label="Threat Type" value="Malicious File" /><DetailRow icon={ShieldAlert} label="Detected By" value="AI-SEC Endpoint Protection" /><DetailRow icon={CalendarDays} label="Detected On" value="22 Oct 2025, 09:14 (GMT+7)" /><DetailRow icon={Monitor} label="Endpoint" value={`${selected.endpoint} (${selected.requester})`} /><DetailRow icon={FileText} label="File Path" value={`${selected.path}${selected.file}`} /><DetailRow icon={FileBox} label="File Size" value="2.4 MB" /></div>
              <div className="mt-3 border-t border-navy-100 pt-3"><div className="flex items-center gap-2 text-xs font-semibold text-green-700"><CheckCircle2 size={16} /> Response Action</div><div className="mt-1 pl-6 text-sm font-bold text-green-700">{selected.status === 'Completed' ? 'Restored' : 'Quarantined'}</div><p className="mt-1 pl-6 text-[10px] text-navy-400">File moved to secure quarantine storage.</p></div>
              <div className="mt-4"><Button className="w-full" onClick={restoreSelected} disabled={restoring}>{restoring ? <><RotateCcw size={14} className="animate-spin" /> Restoring…</> : <><ShieldCheck size={14} /> Release File (if safe)</>}</Button></div>
            </div>
          </aside>
        )}
      </div>
      {notice && <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-medium text-green-700 shadow-lg">{notice}</div>}
    </Layout>
  );
}
