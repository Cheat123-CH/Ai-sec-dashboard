import { useState } from 'react';
import {
  Monitor, Wifi, Wrench, AlertTriangle, HeartPulse,
  Search, Download, Plus, Eye, MoreVertical,
} from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';
import KpiCard from '@/components/ui/KpiCard';
import Button from '@/components/ui/Button';
import Badge, { healthVariant } from '@/components/ui/Badge';
import SelectFilter from '@/components/ui/SelectFilter';
import { endpoints } from '@/data/mockData';
import { getStoredEndpoints } from '@/data/endpointStorage';

const statusDotColor: Record<string, string> = {
  Active: 'bg-green-500',
  Warning: 'bg-amber-500',
  Critical: 'bg-red-500',
};

export default function Endpoints({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  const [endpointRows] = useState(() => [...endpoints, ...getStoredEndpoints()]);

  return (
    <Layout
      active="endpoints"
      onNavigate={onNavigate}
      title="Endpoints"
      subtitle={`${endpointRows.length + 5} enrolled devices — Windows 10 and Windows 11`}
    >
      {/* Top right actions */}
      <div className="mb-5 flex items-center justify-end gap-3">
        <Button variant="outline"><Download size={15} /> Export CSV</Button>
        <Button onClick={() => onNavigate('enroll-endpoint')}><Plus size={15} /> Enroll new endpoint</Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <KpiCard label="Total" value={endpointRows.length + 6} compact icon={<Monitor size={16} />} />
        <KpiCard label="Online" value={10} compact icon={<Wifi size={16} />} accent="green" />
        <KpiCard label="Needs Attention" value={4} compact icon={<Wrench size={16} />} accent="amber" />
        <KpiCard label="Critical" value={2} compact icon={<AlertTriangle size={16} />} accent="red" />
        <KpiCard label="Healthy" value={6} compact icon={<HeartPulse size={16} />} accent="green" />
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-sm">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" />
          <input
            type="text"
            placeholder="Search by hostname or endpoint ID…"
            className="w-full rounded-lg border border-navy-200 bg-white py-2 pl-9 pr-3 text-sm text-navy-700 transition-colors placeholder:text-navy-300 focus:border-aisec-400 focus:outline-none focus:ring-2 focus:ring-aisec-100"
          />
        </div>
        <SelectFilter label="All connectivity" options={['Online', 'Offline']} />
        <SelectFilter label="All agent health" options={['Healthy', 'Needs Attention', 'Critical', 'Offline']} />
        <SelectFilter label="All operating systems" options={['Windows 11 Pro 23H2', 'Windows 10 Pro 22H2']} />
      </div>

      {/* Table */}
      <div className="mt-4 overflow-hidden rounded-xl border border-navy-200 bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-navy-100 bg-navy-50/50 text-left text-xs font-medium text-navy-400">
                <th className="px-4 py-3"><input type="checkbox" className="rounded border-navy-300 text-aisec-600 focus:ring-aisec-400" /></th>
                <th className="px-4 py-3 font-medium">Hostname</th>
                <th className="px-4 py-3 font-medium">Endpoint ID</th>
                <th className="px-4 py-3 font-medium">Operating System</th>
                <th className="px-4 py-3 font-medium">Agent Ver.</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Last Heartbeat</th>
                <th className="px-4 py-3 font-medium">Agent Health</th>
                <th className="px-4 py-3 font-medium text-center">Open Alerts</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {endpointRows.map((ep) => (
                <tr key={ep.id} className="border-b border-navy-50 transition-colors hover:bg-navy-50/60">
                  <td className="px-4 py-3.5"><input type="checkbox" className="rounded border-navy-300 text-aisec-600 focus:ring-aisec-400" /></td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-navy-800">{ep.hostname}</div>
                    <div className="text-xs text-navy-400">{ep.department}</div>
                  </td>
                  <td className="px-4 py-3.5 text-navy-500 font-mono text-xs">{ep.endpointId}</td>
                  <td className="px-4 py-3.5 text-navy-600">{ep.os}</td>
                  <td className="px-4 py-3.5 text-navy-500">v{ep.agentVersion}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${statusDotColor[ep.status]}`} />
                      <span className="text-navy-700">{ep.status}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-navy-400">{ep.lastHeartbeat}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant={healthVariant(ep.agentHealth)} dot>{ep.agentHealth}</Badge>
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    {ep.openAlerts > 0 ? (
                      <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-red-700">
                        {ep.openAlerts}
                      </span>
                    ) : (
                      <span className="text-navy-300">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <button className="inline-flex items-center gap-1 text-xs font-medium text-aisec-600 hover:text-aisec-700">
                        <Eye size={13} /> View details
                      </button>
                      <button className="rounded p-1 text-navy-400 transition-colors hover:bg-navy-100 hover:text-navy-600">
                        <MoreVertical size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-navy-100 px-5 py-3">
          <span className="text-xs text-navy-400">Showing {endpointRows.length} of {endpointRows.length + 6} endpoints</span>
          <div className="flex items-center gap-2">
            <button className="rounded-md border border-navy-200 px-3 py-1.5 text-xs text-navy-500 transition-colors hover:bg-navy-50">Previous</button>
            <button className="rounded-md bg-aisec-600 px-3 py-1.5 text-xs text-white">1</button>
            <button className="rounded-md border border-navy-200 px-3 py-1.5 text-xs text-navy-500 transition-colors hover:bg-navy-50">2</button>
            <button className="rounded-md border border-navy-200 px-3 py-1.5 text-xs text-navy-500 transition-colors hover:bg-navy-50">Next</button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
