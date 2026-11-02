import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, CheckCircle2, FileText, Grid2X2, Info, Search,
  UserRound, X,
} from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';

interface LogEntry {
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

const logEntries: LogEntry[] = [
  { id: 'LOG-0042', action: 'Isolated endpoint', actor: 'Amelia Rahman', target: 'FIN-WS-014', timestamp: '22 Oct 2025, 09:14', timestampWithSeconds: '22 Oct 2025, 09:14:32', level: 'Critical', eventType: 'Security Response', result: 'Successful', description: 'The endpoint was isolated from the network to prevent potential security threats from spreading. Network access was restricted while local security controls remained active.', source: 'Admin Console', endpointId: 'FIN-WS-014' },
  { id: 'LOG-0041', action: 'Updated alert thresholds', actor: 'Amelia Rahman', target: 'Alert thresholds', timestamp: '22 Oct 2025, 08:30', timestampWithSeconds: '22 Oct 2025, 08:30:14', level: 'Info', eventType: 'Configuration Change', result: 'Successful', description: 'Alert thresholds were updated for the endpoint detection policy.', source: 'Admin Console', endpointId: 'Policy-THR-01' },
  { id: 'LOG-0040', action: 'Enrolled new endpoint', actor: 'Amelia Rahman', target: 'ACC-WS-021', timestamp: '21 Oct 2025, 16:45', timestampWithSeconds: '21 Oct 2025, 16:45:08', level: 'Info', eventType: 'Endpoint Management', result: 'Successful', description: 'A new endpoint was enrolled and assigned to the accounting device group.', source: 'Admin Console', endpointId: 'ACC-WS-021' },
  { id: 'LOG-0039', action: 'Tamper protection triggered', actor: 'System (Auto)', target: 'SALES-WS-011', timestamp: '21 Oct 2025, 14:22', timestampWithSeconds: '21 Oct 2025, 14:22:44', level: 'Warning', eventType: 'Agent Protection', result: 'Successful', description: 'Tamper protection blocked an attempt to stop the endpoint protection service.', source: 'Endpoint Agent', endpointId: 'SALES-WS-011' },
  { id: 'LOG-0038', action: 'Response request failed', actor: 'System (Auto)', target: 'R-3002', timestamp: '21 Oct 2025, 14:38', timestampWithSeconds: '21 Oct 2025, 14:38:19', level: 'Warning', eventType: 'Security Response', result: 'Failed', description: 'The response request could not be completed because the endpoint was unavailable.', source: 'Response Centre', endpointId: 'FIN-WS-014' },
  { id: 'LOG-0037', action: 'Disabled read-only analyst mode', actor: 'Amelia Rahman', target: 'Security preferences', timestamp: '20 Oct 2025, 17:10', timestampWithSeconds: '20 Oct 2025, 17:10:05', level: 'Info', eventType: 'Configuration Change', result: 'Successful', description: 'Read-only analyst mode was disabled for the administrator console.', source: 'Admin Console', endpointId: 'Security preferences' },
  { id: 'LOG-0036', action: 'Agent upgraded', actor: 'System (Auto)', target: 'OPS-WS-002 (v3.1.8 → v3.2.0)', timestamp: '20 Oct 2025, 11:05', timestampWithSeconds: '20 Oct 2025, 11:05:27', level: 'Info', eventType: 'Agent Management', result: 'Successful', description: 'The endpoint agent was upgraded to the latest approved version.', source: 'Agent Manager', endpointId: 'OPS-WS-002' },
];

const levelVariant = {
  Info: 'bg-aisec-100 text-aisec-700',
  Warning: 'bg-amber-100 text-amber-700',
  Critical: 'bg-red-100 text-red-700',
} as const;

export default function AdminLog({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  const [query, setQuery] = useState('');
  const [action, setAction] = useState('All actions');
  const [level, setLevel] = useState('All levels');
  const [selectedId, setSelectedId] = useState(logEntries[0].id);
  const [panelOpen, setPanelOpen] = useState(true);
  const selected = logEntries.find((entry) => entry.id === selectedId) ?? logEntries[0];

  const filteredEntries = useMemo(() => logEntries.filter((entry) => {
    const normalizedQuery = query.toLowerCase();
    const matchesQuery = !normalizedQuery || [entry.id, entry.action, entry.actor, entry.target].some((value) => value.toLowerCase().includes(normalizedQuery));
    const matchesAction = action === 'All actions' || entry.action.toLowerCase().includes(action.toLowerCase());
    const matchesLevel = level === 'All levels' || entry.level === level;
    return matchesQuery && matchesAction && matchesLevel;
  }), [action, level, query]);

  useEffect(() => {
    if (filteredEntries.length && !filteredEntries.some((entry) => entry.id === selectedId)) setSelectedId(filteredEntries[0].id);
  }, [filteredEntries, selectedId]);

  return (
    <Layout active="admin-log" onNavigate={onNavigate} title="Audit Log" subtitle="Audit trail of administrator and system actions." showTimeFilter>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] max-w-sm flex-1"><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" /><input type="text" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search audit log..." className="w-full rounded-lg border border-navy-200 bg-white py-2 pl-9 pr-3 text-sm text-navy-700 outline-none transition-colors placeholder:text-navy-300 focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100" /></div>
        <select value={action} onChange={(event) => setAction(event.target.value)} className="rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-700 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100"><option>All actions</option><option>Isolated</option><option>Updated</option><option>Enrolled</option><option>Triggered</option><option>Response</option><option>Disabled</option><option>Upgraded</option></select>
        <select value={level} onChange={(event) => setLevel(event.target.value)} className="rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-700 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100"><option>All levels</option><option>Info</option><option>Warning</option><option>Critical</option></select>
      </div>

      <section className="overflow-hidden rounded-xl border border-navy-200 bg-white shadow-card">
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-sm"><thead><tr className="border-b border-navy-100 bg-navy-50/50 text-left text-xs font-medium text-navy-400"><th className="px-5 py-3 font-medium">Log ID</th><th className="px-5 py-3 font-medium">Action</th><th className="px-5 py-3 font-medium">Target</th><th className="px-5 py-3 font-medium">Timestamp</th></tr></thead><tbody>{filteredEntries.map((entry) => { const selectedRow = entry.id === selectedId && panelOpen; return <tr key={entry.id} onClick={() => { setSelectedId(entry.id); setPanelOpen(true); }} className={`cursor-pointer border-b border-navy-50 transition-colors ${selectedRow ? 'bg-aisec-50' : 'hover:bg-navy-50/60'}`}><td className="px-5 py-3.5 font-medium text-navy-700">{entry.id}</td><td className="px-5 py-3.5 text-navy-800">{entry.action}</td><td className="px-5 py-3.5 text-navy-600">{entry.target}</td><td className="px-5 py-3.5 text-navy-400">{entry.timestamp}</td></tr>; })}</tbody></table></div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-navy-100 px-5 py-3"><span className="text-xs text-navy-400">Showing {filteredEntries.length} of 42 entries</span><div className="flex items-center gap-2"><button type="button" disabled className="rounded-md border border-navy-200 px-3 py-1.5 text-xs text-navy-400">Previous</button><button type="button" className="rounded-md bg-aisec-600 px-3 py-1.5 text-xs text-white">1</button><button type="button" onClick={() => setPanelOpen(false)} className="rounded-md border border-navy-200 px-3 py-1.5 text-xs text-navy-500 hover:bg-navy-50">2</button><button type="button" onClick={() => setPanelOpen(false)} className="rounded-md border border-navy-200 px-3 py-1.5 text-xs text-navy-500 hover:bg-navy-50">3</button><button type="button" onClick={() => setPanelOpen(false)} className="rounded-md border border-navy-200 px-3 py-1.5 text-xs text-navy-500 hover:bg-navy-50">Next</button></div></div>
      </section>

      {panelOpen && <section aria-label="Log details" className="mt-5 overflow-hidden rounded-xl border border-navy-200 bg-white shadow-card"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-100 px-5 py-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-aisec-50 text-aisec-600"><FileText size={18} /></span><h2 className="text-base font-bold text-navy-900">Log Details</h2></div><div className="flex items-center gap-3"><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${levelVariant[selected.level]}`}><AlertTriangle size={13} />{selected.level}</span><span className="hidden h-5 w-px bg-navy-200 sm:block" /><span className="text-xs text-navy-400">{selected.timestampWithSeconds}</span><button type="button" onClick={() => setPanelOpen(false)} aria-label="Close log details" className="flex h-9 w-9 items-center justify-center rounded-lg text-navy-400 hover:bg-navy-50 hover:text-navy-700"><X size={17} /></button></div></div><div className="grid grid-cols-1 divide-y divide-navy-100 md:grid-cols-2 md:divide-x md:divide-y-0 xl:grid-cols-4"><LogDetailColumn icon={Info} title="Event Information"><InfoRow label="Action" value={selected.action} /><InfoRow label="Target" value={selected.target} /><InfoRow label="Event Type" value={selected.eventType} /><InfoRow label="Result"><span className="inline-flex items-center gap-1.5 font-semibold text-green-600"><CheckCircle2 size={15} />{selected.result}</span></InfoRow></LogDetailColumn><LogDetailColumn icon={FileText} title="Description"><p className="text-sm leading-6 text-navy-600">{selected.description}</p></LogDetailColumn><LogDetailColumn icon={UserRound} title="Initiated By"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-aisec-600 text-xs font-bold text-white">AR</span><div><p className="text-sm font-semibold text-navy-900">{selected.actor}</p><p className="mt-1 text-xs text-navy-400">Security Administrator</p></div></div></LogDetailColumn><LogDetailColumn icon={Grid2X2} title="Additional Details"><InfoRow label="Endpoint ID" value={selected.endpointId} /><InfoRow label="Source" value={selected.source} /><InfoRow label="Timestamp" value={selected.timestampWithSeconds} /></LogDetailColumn></div></section>}
    </Layout>
  );
}

function LogDetailColumn({ icon: Icon, title, children }: { icon: typeof Info; title: string; children: React.ReactNode }) {
  return <div className="min-w-0 p-5"><div className="mb-4 flex items-center gap-2 text-sm font-bold text-navy-900"><Icon size={17} className="text-aisec-600" />{title}</div>{children}</div>;
}

function InfoRow({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return <div className="flex items-start justify-between gap-4 border-b border-navy-50 py-2.5 last:border-0"><span className="text-xs text-navy-400">{label}</span><span className="text-right text-sm font-medium text-navy-800">{value}{children}</span></div>;
}
