import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';
import SelectFilter from '@/components/ui/SelectFilter';

interface LogEntry {
  id: string;
  action: string;
  actor: string;
  target: string;
  timestamp: string;
  level: 'Info' | 'Warning' | 'Critical';
}

const logEntries: LogEntry[] = [
  { id: 'LOG-0042', action: 'Isolated endpoint', actor: 'Amelia Rahman', target: 'FIN-WS-014', timestamp: '22 Oct 2025, 09:14', level: 'Critical' },
  { id: 'LOG-0041', action: 'Updated alert thresholds', actor: 'Amelia Rahman', target: 'Alert thresholds', timestamp: '22 Oct 2025, 08:30', level: 'Info' },
  { id: 'LOG-0040', action: 'Enrolled new endpoint', actor: 'Amelia Rahman', target: 'ACC-WS-021', timestamp: '21 Oct 2025, 16:45', level: 'Info' },
  { id: 'LOG-0039', action: 'Tamper protection triggered', actor: 'System (Auto)', target: 'SALES-WS-011', timestamp: '21 Oct 2025, 14:22', level: 'Warning' },
  { id: 'LOG-0038', action: 'Response request failed', actor: 'System (Auto)', target: 'R-3002', timestamp: '21 Oct 2025, 14:38', level: 'Warning' },
  { id: 'LOG-0037', action: 'Disabled read-only analyst mode', actor: 'Amelia Rahman', target: 'Security preferences', timestamp: '20 Oct 2025, 17:10', level: 'Info' },
  { id: 'LOG-0036', action: 'Agent upgraded', actor: 'System (Auto)', target: 'OPS-WS-002 (v3.1.8 → v3.2.0)', timestamp: '20 Oct 2025, 11:05', level: 'Info' },
];

const levelVariant = {
  Info: 'bg-aisec-100 text-aisec-700',
  Warning: 'bg-amber-100 text-amber-700',
  Critical: 'bg-red-100 text-red-700',
} as const;

export default function AdminLog({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('All levels');
  const filteredEntries = useMemo(() => logEntries.filter((entry) => {
    const matchesQuery = !query || [entry.id, entry.action, entry.actor, entry.target].some((value) => value.toLowerCase().includes(query.toLowerCase()));
    const matchesLevel = level === 'All levels' || entry.level === level;
    return matchesQuery && matchesLevel;
  }), [query, level]);

  return (
    <Layout
      active="admin-log"
      onNavigate={onNavigate}
      title="Audit Log"
      subtitle="Audit trail of administrator and system actions."
      showTimeFilter
    >
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-sm">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search audit log…"
            className="w-full rounded-lg border border-navy-200 bg-white py-2 pl-9 pr-3 text-sm text-navy-700 transition-colors placeholder:text-navy-300 focus:border-aisec-400 focus:outline-none focus:ring-2 focus:ring-aisec-100"
          />
        </div>
        <SelectFilter label="All actions" options={['Isolate', 'Enroll', 'Update', 'Disable', 'Upgrade']} />
        <select value={level} onChange={(event) => setLevel(event.target.value)} className="rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-700 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100"><option>All levels</option><option>Info</option><option>Warning</option><option>Critical</option></select>
      </div>

      <div className="overflow-hidden rounded-xl border border-navy-200 bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-navy-100 bg-navy-50/50 text-left text-xs font-medium text-navy-400">
                <th className="px-4 py-3 font-medium">Log ID</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Actor</th>
                <th className="px-4 py-3 font-medium">Target</th>
                <th className="px-4 py-3 font-medium">Timestamp</th>
                <th className="px-4 py-3 font-medium">Level</th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.map((entry) => (
                <tr key={entry.id} className="border-b border-navy-50 transition-colors hover:bg-navy-50/60">
                  <td className="px-4 py-3.5 font-medium text-navy-700">{entry.id}</td>
                  <td className="px-4 py-3.5 text-navy-800">{entry.action}</td>
                  <td className="px-4 py-3.5 text-navy-600">{entry.actor}</td>
                  <td className="px-4 py-3.5 text-navy-500">{entry.target}</td>
                  <td className="px-4 py-3.5 text-navy-400">{entry.timestamp}</td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${levelVariant[entry.level]}`}>
                      {entry.level}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-navy-100 px-5 py-3">
          <span className="text-xs text-navy-400">Showing {filteredEntries.length} of {logEntries.length} entries</span>
          <div className="flex items-center gap-2">
            <button className="rounded-md border border-navy-200 px-3 py-1.5 text-xs text-navy-400" disabled>Previous</button>
            <button className="rounded-md bg-aisec-600 px-3 py-1.5 text-xs text-white">1</button>
            <button className="rounded-md border border-navy-200 px-3 py-1.5 text-xs text-navy-500 hover:bg-navy-50">2</button>
            <button className="rounded-md border border-navy-200 px-3 py-1.5 text-xs text-navy-500 hover:bg-navy-50">3</button>
            <button className="rounded-md border border-navy-200 px-3 py-1.5 text-xs text-navy-500 hover:bg-navy-50">Next</button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
