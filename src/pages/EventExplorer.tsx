import { useMemo, useState } from 'react';
import {
  CalendarDays, Download, FileSearch, Monitor, Search, Shield,
  FileText, Code2, Network, UserRound, Boxes, MoreHorizontal, Play,
} from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';

interface ExplorerEvent {
  id: string;
  timestamp: string;
  relativeTime: string;
  endpoint: string;
  ip: string;
  type: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  process: string;
  detail: string;
}

const events: ExplorerEvent[] = [
  { id: 'EV-1001', timestamp: '2026-10-19 09:38:14', relativeTime: '12 minutes ago', endpoint: 'OPS-WS-002', ip: '10.20.14.31', type: 'File Write', severity: 'Critical', process: 'C:\\Users\\Public\\backup_sync.exe', detail: '4,912 file writes in 74 s with .locked extension — encryption burst.' },
  { id: 'EV-1002', timestamp: '2026-10-19 09:37:52', relativeTime: '13 minutes ago', endpoint: 'OPS-WS-002', ip: '10.20.14.31', type: 'Process Creation', severity: 'High', process: 'powershell.exe -EncodedCommand', detail: 'Encoded PowerShell launched by unsigned parent in Public folder.' },
  { id: 'EV-1003', timestamp: '2026-10-19 09:12:36', relativeTime: '48 minutes ago', endpoint: 'ACC-WS-021', ip: '10.20.11.16', type: 'Script Execution', severity: 'High', process: 'powershell.exe -nop -w hidden', detail: 'Download cradle retrieved remote payload in memory.' },
  { id: 'EV-1004', timestamp: '2026-10-19 09:10:58', relativeTime: '50 minutes ago', endpoint: 'MKT-WS-003', ip: '10.20.12.45', type: 'Process Creation', severity: 'High', process: 'WINWORD.EXE → powershell.exe', detail: 'Office document spawned a scripting host from an email attachment.' },
  { id: 'EV-1005', timestamp: '2026-10-19 08:57:03', relativeTime: '1 hour ago', endpoint: 'IT-WS-001', ip: '10.20.13.27', type: 'Process Access', severity: 'Critical', process: 'mimikatz_x64.exe → lsass.exe', detail: 'Unrecognised image requested VM read access to LSASS memory.' },
  { id: 'EV-1006', timestamp: '2026-10-19 08:55:41', relativeTime: '1 hour ago', endpoint: 'IT-WS-001', ip: '10.20.13.27', type: 'Logon', severity: 'Low', process: 'Account: a.rahman (Type 10)', detail: 'Remote interactive logon from 10.20.14.31 preceded the LSASS access.' },
  { id: 'EV-1007', timestamp: '2026-10-19 08:44:47', relativeTime: '1 hour ago', endpoint: 'DEV-WS-005', ip: '10.20.16.08', type: 'Registry Modification', severity: 'Medium', process: 'TaskCache\\AIsecUpdateCheck', detail: 'Logon-triggered scheduled task registered for persistence.' },
  { id: 'EV-1008', timestamp: '2026-10-19 08:44:19', relativeTime: '1 hour ago', endpoint: 'DEV-WS-005', ip: '10.20.16.08', type: 'Process Creation', severity: 'High', process: 'upd_7742.exe (unsigned)', detail: 'Unsigned executable launched from the user Temp directory.' },
  { id: 'EV-1009', timestamp: '2026-10-19 08:31:47', relativeTime: '2 hours ago', endpoint: 'OPS-WS-002', ip: '10.20.14.31', type: 'Network Connection', severity: 'Critical', process: 'VADMIN$ → 10.20.14.31', detail: 'SMB administrative share access against five internal hosts.' },
  { id: 'EV-1010', timestamp: '2026-10-19 07:58:20', relativeTime: '2 hours ago', endpoint: 'ACC-WS-021', ip: '10.20.11.16', type: 'Registry Modification', severity: 'Medium', process: 'HKCU\\...\\Run', detail: 'Autorun value added to launch wscript.exe at logon.' },
];

const eventTypeIcons: Record<string, typeof FileText> = {
  'File Write': FileText,
  'Process Creation': Code2,
  'Script Execution': Code2,
  'Process Access': Shield,
  Logon: UserRound,
  'Registry Modification': Boxes,
  'Network Connection': Network,
};

const severityStyles = {
  Critical: 'bg-red-100 text-red-700',
  High: 'bg-orange-100 text-orange-700',
  Medium: 'bg-amber-100 text-amber-700',
  Low: 'bg-aisec-100 text-aisec-700',
};

export default function EventExplorer({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  const [query, setQuery] = useState('');
  const [endpoint, setEndpoint] = useState('All Endpoints');
  const [type, setType] = useState('All Event Types');
  const [severity, setSeverity] = useState('All Severities');
  const [notice, setNotice] = useState('');
  const [huntMode, setHuntMode] = useState(false);

  const filteredEvents = useMemo(() => events.filter((event) => {
    const search = query.toLowerCase();
    const matchesQuery = !search || [event.endpoint, event.type, event.process, event.detail].some((value) => value.toLowerCase().includes(search));
    const matchesEndpoint = endpoint === 'All Endpoints' || event.endpoint === endpoint;
    const matchesType = type === 'All Event Types' || event.type === type;
    const matchesSeverity = severity === 'All Severities' || event.severity === severity;
    return matchesQuery && matchesEndpoint && matchesType && matchesSeverity;
  }), [query, endpoint, type, severity]);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2400);
  };

  const exportEvents = () => {
    const header = 'Timestamp,Endpoint,Event Type,Severity,Process or File,Summary';
    const rows = filteredEvents.map((event) => [event.timestamp, event.endpoint, event.type, event.severity, event.process, event.detail].map((value) => `"${value.replace(/"/g, '""')}"`).join(','));
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'aisec-event-explorer.csv';
    link.click();
    URL.revokeObjectURL(link.href);
    showNotice(`${filteredEvents.length} events exported`);
  };

  return (
    <Layout active="event-explorer" onNavigate={onNavigate} title="Event Explorer" subtitle="View and analyze telemetry events from enrolled endpoints.">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <p className="text-sm text-navy-500">Use filters to quickly find relevant events and investigate specific hosts or processes.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="inline-flex items-center gap-2 rounded-lg border border-navy-200 bg-white px-3.5 py-2.5 text-sm font-medium text-navy-700 hover:bg-navy-50"><CalendarDays size={16} /> Last 24 hours</button>
          <button type="button" onClick={exportEvents} className="inline-flex items-center gap-2 rounded-lg border border-navy-200 bg-white px-3.5 py-2.5 text-sm font-medium text-navy-700 hover:bg-navy-50"><Download size={16} /> Export</button>
          <button type="button" onClick={() => setHuntMode((current) => !current)} className="inline-flex items-center gap-2 rounded-lg bg-aisec-600 px-3.5 py-2.5 text-sm font-medium text-white hover:bg-aisec-700"><Play size={15} /> {huntMode ? 'Close Hunt Query' : 'Hunt Query'}</button>
        </div>
      </div>

      {huntMode && <div className="mb-4 flex items-center gap-3 rounded-xl border border-aisec-200 bg-aisec-50 p-3"><FileSearch size={18} className="text-aisec-600" /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try a hunt query, process name, endpoint, or event type..." className="flex-1 bg-transparent text-sm text-navy-800 outline-none placeholder:text-aisec-400" /><button type="button" onClick={() => setQuery('')} className="text-xs font-semibold text-aisec-700">Clear</button></div>}

      <section className="overflow-hidden rounded-xl border border-navy-200 bg-white shadow-card">
        <div className="flex flex-wrap items-center gap-3 border-b border-navy-100 bg-white p-3">
          <div className="relative min-w-[230px] flex-1"><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by process, file path, event, endpoint..." className="w-full rounded-lg border border-navy-200 py-2.5 pl-9 pr-3 text-sm text-navy-700 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100" /></div>
          <FilterSelect icon={Monitor} value={endpoint} onChange={setEndpoint} options={['All Endpoints', ...Array.from(new Set(events.map((event) => event.endpoint)))]} />
          <FilterSelect icon={FileSearch} value={type} onChange={setType} options={['All Event Types', ...Array.from(new Set(events.map((event) => event.type)))]} />
          <FilterSelect icon={Shield} value={severity} onChange={setSeverity} options={['All Severities', 'Critical', 'High', 'Medium', 'Low']} />
          <span className="ml-auto px-2 text-xs font-medium text-navy-400">{filteredEvents.length} of {events.length} events</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1120px] text-sm">
            <thead><tr className="border-b border-navy-100 bg-navy-50/50 text-left text-xs font-semibold text-navy-500"><th className="w-10 px-4 py-3"><input aria-label="Select all events" type="checkbox" className="rounded border-navy-300 text-aisec-600 focus:ring-aisec-400" /></th><th className="px-3 py-3">Timestamp</th><th className="px-3 py-3">Endpoint</th><th className="px-3 py-3">Event Type</th><th className="px-3 py-3">Severity</th><th className="px-3 py-3">Process / File</th><th className="px-3 py-3">Event Summary</th><th className="px-3 py-3 text-right">Actions</th></tr></thead>
            <tbody>{filteredEvents.map((event) => { const EventIcon = eventTypeIcons[event.type] ?? FileSearch; return <tr key={event.id} className="border-b border-navy-50 transition-colors hover:bg-navy-50/60"><td className="px-4 py-3.5"><input aria-label={`Select ${event.id}`} type="checkbox" className="rounded border-navy-300 text-aisec-600 focus:ring-aisec-400" /></td><td className="whitespace-nowrap px-3 py-3.5"><div className="font-medium text-navy-700">{event.timestamp}</div><div className="text-[10px] text-navy-400">{event.relativeTime}</div></td><td className="px-3 py-3.5"><div className="flex items-center gap-2 font-semibold text-aisec-700"><Monitor size={15} />{event.endpoint}</div><div className="pl-5 text-[10px] text-navy-400">{event.ip}</div></td><td className="px-3 py-3.5"><div className="flex items-center gap-2 text-xs font-medium text-navy-600"><EventIcon size={16} className="text-navy-500" />{event.type}</div></td><td className="px-3 py-3.5"><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${severityStyles[event.severity]}`}><Shield size={12} />{event.severity}</span></td><td className="max-w-[190px] px-3 py-3.5"><span className="block truncate text-xs text-navy-700" title={event.process}>{event.process}</span></td><td className="max-w-[280px] px-3 py-3.5 text-xs leading-relaxed text-navy-600">{event.detail}</td><td className="px-3 py-3.5 text-right"><button type="button" onClick={() => showNotice(`${event.id} copied to investigation queue`)} aria-label={`More actions for ${event.id}`} className="rounded-md p-1.5 text-navy-400 hover:bg-navy-100 hover:text-navy-700"><MoreHorizontal size={18} /></button></td></tr>; })}</tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-navy-100 px-4 py-3"><span className="text-xs text-navy-400">Showing {filteredEvents.length} of {events.length} events</span><div className="flex items-center gap-2"><button type="button" disabled className="rounded-md border border-navy-200 p-1.5 text-navy-300"><span className="sr-only">Previous page</span>‹</button><button type="button" className="rounded-md bg-aisec-600 px-3 py-1.5 text-xs font-semibold text-white">1</button><button type="button" onClick={() => showNotice('All available prototype events are shown')} className="rounded-md border border-navy-200 p-1.5 text-navy-500"><span className="sr-only">Next page</span>›</button></div></div>
      </section>
      {notice && <div role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-aisec-200 bg-white px-4 py-3 text-sm font-medium text-aisec-700 shadow-lg">{notice}</div>}
    </Layout>
  );
}

function FilterSelect({ icon: Icon, value, onChange, options }: { icon: typeof Monitor; value: string; onChange: (value: string) => void; options: string[] }) {
  return <div className="relative"><Icon size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" /><select value={value} onChange={(event) => onChange(event.target.value)} className="w-full appearance-none rounded-lg border border-navy-200 bg-white py-2.5 pl-9 pr-8 text-sm text-navy-700 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100 sm:min-w-[165px]">{options.map((option) => <option key={option}>{option}</option>)}</select></div>;
}
