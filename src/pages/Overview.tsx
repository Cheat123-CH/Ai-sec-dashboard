import {
  Monitor, Wifi, WifiOff, ShieldAlert, AlertTriangle, Wrench, Filter,
} from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';
import KpiCard from '@/components/ui/KpiCard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge, { severityVariant, statusVariant } from '@/components/ui/Badge';
import DonutChart from '@/components/ui/DonutChart';
import LineChart from '@/components/ui/LineChart';
import {
  alerts, alertSeverityData, endpointStatusData, alertTrendData,
} from '@/data/mockData';

interface OverviewProps {
  onNavigate: (page: PageKey) => void;
}

export default function Overview({ onNavigate }: OverviewProps) {
  return (
    <Layout
      active="overview"
      onNavigate={onNavigate}
      title="Overview"
      subtitle="Security posture summary for 12 managed endpoints"
      showTimeFilter
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total Endpoints" value={12} icon={<Monitor size={18} />} />
        <KpiCard label="Online Endpoints" value={10} subValue="83% of total" icon={<Wifi size={18} />} accent="green" />
        <KpiCard label="Offline Endpoints" value={2} subValue="17% of total" icon={<WifiOff size={18} />} accent="red" />
        <KpiCard label="Open Alerts" value={11} icon={<ShieldAlert size={18} />} accent="amber" />
        <KpiCard label="Critical Alerts" value={4} icon={<AlertTriangle size={18} />} accent="red" />
        <KpiCard label="Agents Needing Attention" value={6} icon={<Wrench size={18} />} accent="amber" />
      </div>

      {/* Charts Row */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title="Alert Severity" subtitle="11 open alerts">
          <DonutChart data={alertSeverityData} total={11} />
        </Card>
        <Card title="Recent Alert Trends" subtitle="13 Oct – 19 Oct" className="lg:col-span-1">
          <LineChart
            days={alertTrendData.days}
            critical={alertTrendData.critical}
            high={alertTrendData.high}
            mediumLow={alertTrendData.mediumLow}
          />
        </Card>
        <Card title="Endpoint Status" subtitle="12 endpoints">
          <DonutChart data={endpointStatusData} total={12} />
        </Card>
      </div>

      {/* Alerts Table */}
      <div className="mt-6">
        <Card
          title="Recent Endpoint Activity"
          action={
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => onNavigate('event-explorer')}>
                <Filter size={14} /> Filter activity
              </Button>
              <Button variant="outline" onClick={() => onNavigate('event-explorer')}>View all activity</Button>
            </div>
          }
          bodyClassName="p-0"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-100 text-left text-xs font-medium text-navy-400">
                  <th className="px-5 py-3 font-medium">Activity ID</th>
                  <th className="px-5 py-3 font-medium">Severity</th>
                  <th className="px-5 py-3 font-medium">Activity</th>
                  <th className="px-5 py-3 font-medium">Endpoint</th>
                  <th className="px-5 py-3 font-medium">Detected</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((alert) => (
                  <tr key={alert.id} className="border-b border-navy-50 transition-colors hover:bg-navy-50/60">
                    <td className="px-5 py-3.5 font-medium text-navy-700">{alert.id}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={severityVariant(alert.severity)} dot>{alert.severity}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-navy-800">{alert.title}</td>
                    <td className="px-5 py-3.5 text-navy-600">{alert.endpoint}</td>
                    <td className="px-5 py-3.5 text-navy-400">{alert.detected}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={statusVariant(alert.status)} dot>{alert.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
