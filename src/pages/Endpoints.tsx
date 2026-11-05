// ====================================================================
// Endpoints.tsx — The endpoint inventory. Reads from the store, so the
// counts and table stay in sync. Filters actually filter the real data.
// KPI cards are clickable and open a detail list.
// ====================================================================

import { useMemo, useState } from 'react';
import {
  Monitor, Wifi, Wrench, AlertTriangle, HeartPulse,
  Search, Download, Plus,
} from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';
import KpiCard from '@/components/ui/KpiCard';
import Button from '@/components/ui/Button';
import Badge, { healthVariant } from '@/components/ui/Badge';
import SelectFilter from '@/components/ui/SelectFilter';
import { useEndpoints, type CardKey } from '@/data/store';

interface EndpointsProps { onNavigate: (page: PageKey, card?: CardKey) => void; }

export default function Endpoints({ onNavigate }: EndpointsProps) {
  const endpoints = useEndpoints();

  // ---- Counts that come from the real data ----
  const total = endpoints.length;
  const online = endpoints.filter((e) => e.agentHealth !== 'Offline').length;
  const needsAttention = endpoints.filter((e) => e.agentHealth === 'Needs Attention').length;
  const critical = endpoints.filter((e) => e.status === 'Critical').length;
  const healthy = endpoints.filter((e) => e.agentHealth === 'Healthy').length;

  // ---- Filters that actually filter the real data ----
  const [search, setSearch] = useState('');
  const [connectivity, setConnectivity] = useState('All connectivity');
  const [agentHealth, setAgentHealth] = useState('All agent health');

  const filtered = useMemo(() => endpoints.filter((ep) => {
    // Search matches hostname, endpoint ID, or department.
    const q = search.toLowerCase();
    const matchesSearch = !q || [ep.hostname, ep.endpointId, ep.department].some((v) => v.toLowerCase().includes(q));
    // Connectivity filter: Online = not Offline, Offline = Offline.
    const matchesConn = connectivity === 'All connectivity' || (connectivity === 'Online' && ep.agentHealth !== 'Offline') || (connectivity === 'Offline' && ep.agentHealth === 'Offline');
    // Agent health filter matches the exact health label.
    const matchesHealth = agentHealth === 'All agent health' || ep.agentHealth === agentHealth;
    return matchesSearch && matchesConn && matchesHealth;
  }), [endpoints, search, connectivity, agentHealth]);

  return (
    <Layout
      active="endpoints"
      onNavigate={onNavigate}
      title="Endpoints"
      subtitle={`${total} enrolled devices — Windows 10 and Windows 11`}
    >
      {/* Top right actions */}
      <div className="mb-5 flex items-center justify-end gap-3">
        <Button variant="outline"><Download size={15} /> Export CSV</Button>
        <Button onClick={() => onNavigate('enroll-endpoint')}><Plus size={15} /> Enroll new endpoint</Button>
      </div>

      {/* KPI Cards — clickable, open a detail list */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <KpiCard label="Total" value={total} compact icon={<Monitor size={16} />} onClick={() => onNavigate('card-detail', 'total-endpoints')} />
        <KpiCard label="Online" value={online} compact icon={<Wifi size={16} />} accent="green" onClick={() => onNavigate('card-detail', 'online-endpoints')} />
        <KpiCard label="Needs Attention" value={needsAttention} compact icon={<Wrench size={16} />} accent="amber" onClick={() => onNavigate('card-detail', 'needs-attention')} />
        <KpiCard label="Critical" value={critical} compact icon={<AlertTriangle size={16} />} accent="red" onClick={() => onNavigate('card-detail', 'critical-endpoints')} />
        <KpiCard label="Healthy" value={healthy} compact icon={<HeartPulse size={16} />} accent="green" onClick={() => onNavigate('card-detail', 'healthy-endpoints')} />
      </div>

      {/* Filters — these now filter the real data */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-sm">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by hostname or endpoint ID…"
            className="w-full rounded-lg border border-navy-200 bg-white py-2 pl-9 pr-3 text-sm text-navy-700 transition-colors placeholder:text-navy-300 focus:border-aisec-400 focus:outline-none focus:ring-2 focus:ring-aisec-100"
          />
        </div>
        <SelectFilterWrapper label="All connectivity" options={['Online', 'Offline']} value={connectivity} onChange={setConnectivity} />
        <SelectFilterWrapper label="All agent health" options={['Healthy', 'Needs Attention', 'Critical', 'Offline']} value={agentHealth} onChange={setAgentHealth} />
      </div>

      {/* Table — built from the filtered real data */}
      <div className="mt-4 overflow-hidden rounded-xl border border-navy-200 bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-navy-100 bg-navy-50/50 text-left text-xs font-medium text-navy-400">
                <th className="px-4 py-3 font-medium">Hostname</th>
                <th className="px-4 py-3 font-medium">Endpoint ID</th>
                <th className="px-4 py-3 font-medium">Agent Ver.</th>
                <th className="px-4 py-3 font-medium">Last Heartbeat</th>
                <th className="px-4 py-3 font-medium">Agent Health</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-navy-400">No endpoints match your filters.</td></tr>
              ) : filtered.map((ep) => (
                <tr key={ep.id} className="border-b border-navy-50 transition-colors hover:bg-navy-50/60">
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-navy-800">{ep.hostname}</div>
                    <div className="text-xs text-navy-400">{ep.department}</div>
                  </td>
                  <td className="px-4 py-3.5 text-navy-500 font-mono text-xs">{ep.endpointId}</td>
                  <td className="px-4 py-3.5 text-navy-500">v{ep.agentVersion}</td>
                  <td className="px-4 py-3.5 text-navy-400">{ep.lastHeartbeat}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant={healthVariant(ep.agentHealth)} dot className="h-7 w-36 justify-center">{ep.agentHealth}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-navy-100 px-5 py-3">
          <span className="text-xs text-navy-400">Showing {filtered.length} of {total} endpoints</span>
          <div className="flex items-center gap-2">
            <button className="rounded-md border border-navy-200 px-3 py-1.5 text-xs text-navy-500 transition-colors hover:bg-navy-50">Previous</button>
            <button className="rounded-md bg-aisec-600 px-3 py-1.5 text-xs text-white">1</button>
            <button className="rounded-md border border-navy-200 px-3 py-1.5 text-xs text-navy-500 transition-colors hover:bg-navy-50">Next</button>
          </div>
        </div>
      </div>
    </Layout>
  );
}

// A small wrapper around SelectFilter that passes the current value so
// the filter dropdown shows what is selected.
function SelectFilterWrapper({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="appearance-none rounded-lg border border-navy-200 bg-white py-2 pl-3 pr-9 text-sm text-navy-700 transition-colors hover:border-navy-300 focus:border-aisec-400 focus:outline-none focus:ring-2 focus:ring-aisec-100"
      >
        <option value={label}>{label}</option>
        {options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
      </select>
      <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-navy-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
    </div>
  );
}
