// ====================================================================
// CardDetail.tsx — Opens when you click a System card (on Overview or
// Endpoints). It lists every row that makes up the number on the card,
// so the count on the card always matches the rows shown here.
// ====================================================================

import { ArrowLeft, Monitor, FileWarning, Shield } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';
import { getCardRows, type CardKey } from '@/data/store';

interface CardDetailProps {
  cardKey: CardKey;
  onNavigate: (page: PageKey) => void;
}

export default function CardDetail({ cardKey, onNavigate }: CardDetailProps) {
  const { title, subtitle, rows, kind } = getCardRows(cardKey);

  return (
    <Layout
      active="overview"
      onNavigate={onNavigate}
      title={title}
      subtitle={subtitle}
    >
      {/* Back button returns to the page the user came from */}
      <button
        type="button"
        onClick={() => onNavigate('overview')}
        className="mb-5 inline-flex items-center gap-2 rounded-lg border border-navy-200 bg-white px-3.5 py-2 text-sm font-medium text-navy-600 transition-colors hover:bg-navy-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-aisec-200"
      >
        <ArrowLeft size={16} /> Back to Overview
      </button>

      {/* Count banner: the number always equals the rows below */}
      <div className="mb-5 flex items-center gap-3 rounded-xl border border-aisec-100 bg-aisec-50 px-5 py-4">
        <Shield size={22} className="text-aisec-600" />
        <div>
          <p className="text-sm font-bold text-navy-900">{rows.length} {rows.length === 1 ? 'item' : 'items'}</p>
          <p className="text-xs text-navy-500">This count matches the number shown on the {title} card.</p>
        </div>
      </div>

      {/* The list of data inside the card */}
      <div className="overflow-hidden rounded-xl border border-navy-200 bg-white shadow-card">
        <div className="overflow-x-auto">
          {kind === 'endpoint' ? (
            <EndpointTable rows={rows as ReturnType<typeof getCardRows>['rows'] as any} />
          ) : (
            <QuarantineTable rows={rows as ReturnType<typeof getCardRows>['rows'] as any} />
          )}
        </div>
        {rows.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-navy-400">No items in this category right now.</p>
        )}
      </div>
    </Layout>
  );
}

// ---- Endpoint list (used when the card came from the Endpoints data) ----
function EndpointTable({ rows }: { rows: any[] }) {
  if (rows.length === 0) return null;
  return (
    <table className="w-full min-w-[640px] text-sm">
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
        {rows.map((ep) => (
          <tr key={ep.id} className="border-b border-navy-50 transition-colors hover:bg-navy-50/60">
            <td className="px-4 py-3.5">
              <div className="flex items-center gap-2 font-medium text-navy-800"><Monitor size={15} className="text-navy-500" />{ep.hostname}</div>
              <div className="text-xs text-navy-400">{ep.department}</div>
            </td>
            <td className="px-4 py-3.5 font-mono text-xs text-navy-500">{ep.endpointId}</td>
            <td className="px-4 py-3.5 text-navy-500">v{ep.agentVersion}</td>
            <td className="px-4 py-3.5 text-navy-400">{ep.lastHeartbeat}</td>
            <td className="px-4 py-3.5"><HealthBadge health={ep.agentHealth} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ---- Quarantine list (used when the card came from the quarantine data) ----
function QuarantineTable({ rows }: { rows: any[] }) {
  if (rows.length === 0) return null;
  return (
    <table className="w-full min-w-[640px] text-sm">
      <thead>
        <tr className="border-b border-navy-100 bg-navy-50/50 text-left text-xs font-medium text-navy-400">
          <th className="px-4 py-3 font-medium">File / Activity</th>
          <th className="px-4 py-3 font-medium">Endpoint</th>
          <th className="px-4 py-3 font-medium">Request Time</th>
          <th className="px-4 py-3 font-medium">Status</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((q) => (
          <tr key={q.id} className="border-b border-navy-50 transition-colors hover:bg-navy-50/60">
            <td className="px-4 py-3.5">
              <div className="flex items-center gap-3">
                <span className={`flex h-8 w-8 items-center justify-center rounded-md ${q.color === 'red' ? 'bg-red-100 text-red-500' : q.color === 'green' ? 'bg-green-100 text-green-600' : 'bg-aisec-100 text-aisec-600'}`}>
                  <FileWarning size={15} />
                </span>
                <div className="min-w-0">
                  <div className="font-medium text-navy-800">{q.file}</div>
                  <div className="max-w-[220px] truncate text-[11px] text-navy-400" title={q.path}>{q.path}</div>
                </div>
              </div>
            </td>
            <td className="px-4 py-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-navy-700"><Monitor size={15} className="text-navy-500" />{q.endpoint}</div>
              <div className="pl-5 text-[10px] text-navy-400">{q.user}</div>
            </td>
            <td className="px-4 py-3.5 text-[11px] text-navy-500">{q.date}<br />{q.time}</td>
            <td className="px-4 py-3.5"><QuarantineStatusBadge status={q.status} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function HealthBadge({ health }: { health: string }) {
  const map: Record<string, string> = {
    Healthy: 'bg-green-100 text-green-700',
    'Needs Attention': 'bg-amber-100 text-amber-700',
    Critical: 'bg-red-100 text-red-700',
    Offline: 'bg-red-100 text-red-700',
  };
  return <span className={`inline-flex h-7 w-36 items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium ${map[health] ?? 'bg-navy-100 text-navy-600'}`}>{health}</span>;
}

function QuarantineStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Quarantined: 'bg-aisec-100 text-aisec-700',
    Pending: 'bg-amber-100 text-amber-700',
  };
  return <span className={`inline-flex h-7 w-28 items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium ${map[status] ?? 'bg-navy-100 text-navy-600'}`}>{status}</span>;
}
