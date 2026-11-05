// ====================================================================
// Endpoints.tsx — The endpoint inventory. Reads from the store, so the
// counts and table stay in sync. Filters actually filter the real data.
// KPI cards are clickable and open a detail list.
// Clicking a row opens a detail panel below the table (like Audit Log).
// ====================================================================

import { useMemo, useState } from 'react';
import {
  Monitor, Wifi, Wrench, AlertTriangle, HeartPulse,
  Search, Download, Plus, X, Info, Shield, Clock, Cpu,
  Activity, Network, Settings as SettingsIcon,
} from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';
import KpiCard from '@/components/ui/KpiCard';
import Button from '@/components/ui/Button';
import { useEndpoints, type CardKey, type EndpointItem, type AgentHealth } from '@/data/store';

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
  // "All Agent version" = show every endpoint. The dropdown lists the
  // real version numbers found in the data (e.g. v3.2.1, v3.2.0, v3.1.8).
  const [agentVersion, setAgentVersion] = useState('All Agent version');
  const [agentHealth, setAgentHealth] = useState('All agent health');

  // ---- Selected endpoint for the detail panel below the table ----
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);

  // Build the version dropdown options from the real data so the
  // filter always matches what is actually in the table.
  const versionOptions = useMemo(
    () => Array.from(new Set(endpoints.map((ep) => ep.agentVersion))).sort(),
    [endpoints],
  );

  const filtered = useMemo(() => endpoints.filter((ep) => {
    const q = search.toLowerCase();
    const matchesSearch = !q || [ep.hostname, ep.endpointId, ep.department].some((v) => v.toLowerCase().includes(q));
    // Match the version string exactly (e.g. "3.2.1").
    const matchesVersion = agentVersion === 'All Agent version' || ep.agentVersion === agentVersion;
    const matchesHealth = agentHealth === 'All agent health' || ep.agentHealth === agentHealth;
    return matchesSearch && matchesVersion && matchesHealth;
  }), [endpoints, search, agentVersion, agentHealth]);

  const selected = endpoints.find((ep) => ep.id === selectedId) ?? null;

  // Clicking a row opens the detail panel and highlights the row.
  const handleRowClick = (ep: EndpointItem) => {
    setSelectedId(ep.id);
    setPanelOpen(true);
  };

  const closePanel = () => {
    setPanelOpen(false);
  };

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
        {/* Agent version filter — options come from the real data */}
        <SelectFilterWrapper label="All Agent version" options={versionOptions.map((v) => `v${v}`)} value={agentVersion === 'All Agent version' ? 'All Agent version' : `v${agentVersion}`} onChange={(v) => setAgentVersion(v.replace(/^v/, ''))} />
        <SelectFilterWrapper label="All agent health" options={['Healthy', 'Needs Attention', 'Critical', 'Offline']} value={agentHealth} onChange={setAgentHealth} />
      </div>

      {/* Table — built from the filtered real data. Rows are clickable. */}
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
              ) : filtered.map((ep) => {
                const isSelected = ep.id === selectedId && panelOpen;
                return (
                  <tr
                    key={ep.id}
                    onClick={() => handleRowClick(ep)}
                    className={`cursor-pointer border-b border-navy-50 transition-colors ${isSelected ? 'bg-aisec-50' : 'hover:bg-navy-50/60'}`}
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-navy-800">{ep.hostname}</div>
                      <div className="text-xs text-navy-400">{ep.department}</div>
                    </td>
                    <td className="px-4 py-3.5 text-navy-500 font-mono text-xs">{ep.endpointId}</td>
                    <td className="px-4 py-3.5 text-navy-500">v{ep.agentVersion}</td>
                    <td className="px-4 py-3.5 text-navy-400">{ep.lastHeartbeat}</td>
                    <td className="px-4 py-3.5">
                      <span className={`action-btn action-health ${healthBadgeClass(ep.agentHealth)}`}>{ep.agentHealth}</span>
                    </td>
                  </tr>
                );
              })}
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

      {/* ---- Detail panel below the table (like the Audit Log) ---- */}
      {panelOpen && selected && (
        <section aria-label="Endpoint details" className="mt-5 overflow-hidden rounded-xl border border-navy-200 bg-white shadow-card animate-fadeIn">
          {/* Panel header with hostname, status badge, and close button */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-100 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-aisec-50 text-aisec-600"><Monitor size={18} /></span>
              <h2 className="text-base font-bold text-navy-900">{selected.hostname}</h2>
              <span className={`action-btn action-health ${healthBadgeClass(selected.agentHealth)}`}>{selected.agentHealth}</span>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${selected.status === 'Active' ? 'bg-green-100 text-green-700' : selected.status === 'Warning' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                <Activity size={13} />{selected.status}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-navy-400">Endpoint ID: {selected.endpointId}</span>
              <button type="button" onClick={closePanel} aria-label="Close endpoint details" className="flex h-9 w-9 items-center justify-center rounded-lg text-navy-400 hover:bg-navy-50 hover:text-navy-700"><X size={17} /></button>
            </div>
          </div>

          {/* Detail columns — 4 columns like the Audit Log layout */}
          <div className="grid grid-cols-1 divide-y divide-navy-100 md:grid-cols-2 md:divide-x md:divide-y-0 xl:grid-cols-4">
            {/* Column 1: Device Information */}
            <DetailColumn icon={Monitor} title="Device Information">
              <InfoRow label="Hostname" value={selected.hostname} />
              <InfoRow label="Department" value={selected.department} />
              <InfoRow label="Endpoint ID" value={selected.endpointId} />
              <InfoRow label="Operating System" value={selected.os} />
            </DetailColumn>

            {/* Column 2: Agent Status */}
            <DetailColumn icon={Cpu} title="Agent Status">
              <InfoRow label="Agent Version" value={`v${selected.agentVersion}`} />
              <InfoRow label="Agent Health"><span className={`action-btn action-health ${healthBadgeClass(selected.agentHealth)}`}>{selected.agentHealth}</span></InfoRow>
              <InfoRow label="Endpoint Status">
                <span className={`inline-flex items-center gap-1.5 font-semibold ${selected.status === 'Active' ? 'text-green-600' : selected.status === 'Warning' ? 'text-amber-600' : 'text-red-600'}`}>
                  <Activity size={15} />{selected.status}
                </span>
              </InfoRow>
              <InfoRow label="Last Heartbeat" value={selected.lastHeartbeat} />
            </DetailColumn>

            {/* Column 3: Security Posture */}
            <DetailColumn icon={Shield} title="Security Posture">
              <InfoRow label="Open Alerts">
                {selected.openAlerts > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">{selected.openAlerts}</span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-green-600"><Shield size={14} /> None</span>
                )}
              </InfoRow>
              <InfoRow label="Protection Agent" value="AI-SEC Endpoint Protection" />
              <InfoRow label="Real-time Scan" value="Enabled" />
              <InfoRow label="Tamper Protection" value="Active" />
            </DetailColumn>

            {/* Column 4: Connectivity & Events */}
            <DetailColumn icon={Network} title="Connectivity & Events">
              <InfoRow label="Connection State">
                <span className={`inline-flex items-center gap-1.5 font-semibold ${selected.agentHealth === 'Offline' ? 'text-red-600' : 'text-green-600'}`}>
                  {selected.agentHealth === 'Offline' ? <><X size={14} /> Offline</> : <><Wifi size={14} /> Online</>}
                </span>
              </InfoRow>
              <InfoRow label="Management Server" value="aisec.institute.internal:8443" />
              <InfoRow label="Policy Group" value="Default" />
              <InfoRow label="Last Policy Sync" value={selected.lastHeartbeat} />
            </DetailColumn>
          </div>
        </section>
      )}
    </Layout>
  );
}

// ---- Maps an agent health value to its button-style colour class ----
// Used by the table and the detail panel so both stay in sync.
function healthBadgeClass(health: AgentHealth): string {
  switch (health) {
    case 'Healthy': return 'health-healthy';
    case 'Needs Attention': return 'health-needs-attention';
    case 'Critical': return 'health-critical';
    case 'Offline': return 'health-offline';
    default: return 'health-healthy';
  }
}

// ---- Detail column wrapper (matches the Audit Log look) ----
function DetailColumn({ icon: Icon, title, children }: { icon: typeof Info; title: string; children: React.ReactNode }) {
  return <div className="min-w-0 p-5"><div className="mb-4 flex items-center gap-2 text-sm font-bold text-navy-900"><Icon size={17} className="text-aisec-600" />{title}</div>{children}</div>;
}

// ---- A single label / value row inside a detail column ----
function InfoRow({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return <div className="flex items-start justify-between gap-4 border-b border-navy-50 py-2.5 last:border-0"><span className="text-xs text-navy-400">{label}</span><span className="text-right text-sm font-medium text-navy-800">{value}{children}</span></div>;
}

// A small wrapper around the select that passes the current value so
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
