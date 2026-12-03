import { useState, type Dispatch, type SetStateAction } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  User, ShieldCheck, HeartPulse, AlertTriangle, LockKeyhole,
  Package, Server, Activity, Database, Loader2, CheckCircle2, ChevronDown, ExternalLink,
} from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';
import { useAuth } from '@/auth/AuthContext';
import Button from '@/components/ui/Button';
import Toggle from '@/components/ui/Toggle';

/* ------------------------------------------------------------------ */
/*  Settings data — defined at the top so it can be swapped for an API */
/* ------------------------------------------------------------------ */

interface ToggleRow {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
}

interface NumberField {
  id: string;
  label: string;
  value: number;
  helper: string;
  min: number;
  max: number;
  unit?: string;
}

interface SelectField {
  id: string;
  label: string;
  value: string;
  options: string[];
  helper?: string;
  disabled?: boolean;
  disabledText?: string;
}

interface SystemInfoCell {
  label: string;
  value: string;
}

const defaultSecurityToggles: ToggleRow[] = [
  { id: 'mfa', title: 'Require multi-factor authentication', description: 'Enforce a second factor for every administrator sign-in.', enabled: true },
  { id: 'rtm', title: 'Real-time monitoring', description: 'Stream detections into the incident queue as they arrive.', enabled: true },
  { id: 'ati', title: 'Automatic threat investigation', description: 'Auto-enrich new critical alerts with related events.', enabled: true },
  { id: 'email', title: 'Email notifications for critical alerts', description: 'Notify the on-call security mailbox immediately.', enabled: true },
  { id: 'confirm', title: 'Require confirmation for destructive actions', description: 'Show a confirmation dialog before quarantine or isolation.', enabled: true },
  { id: 'tamper', title: 'Tamper protection', description: 'Prevent local users from stopping or removing the agent service.', enabled: true },
  { id: 'readonly', title: 'Read-only analyst mode', description: 'Restrict response actions to view-only for analysts.', enabled: false },
];

const defaultHeartbeatFields: NumberField[] = [
  { id: 'hb-interval', label: 'Agent heartbeat interval', value: 30, helper: 'Seconds between agent check-ins', min: 10, max: 300, unit: 'sec' },
  { id: 'hb-offline', label: 'Offline / missed-heartbeat threshold', value: 90, helper: 'Seconds without heartbeat before endpoint is flagged offline', min: 30, max: 600, unit: 'sec' },
  { id: 'session-timeout', label: 'Console session timeout', value: 30, helper: 'Minutes of inactivity before automatic sign-out', min: 5, max: 480, unit: 'min' },
  { id: 'isolation-timeout', label: 'Isolation / command timeout', value: 120, helper: 'Seconds before a remote command is aborted', min: 10, max: 600, unit: 'sec' },
];

const defaultThresholdNumbers: NumberField[] = [
  { id: 'failed-logon', label: 'Failed logon attempts before alert', value: 5, helper: 'Threshold within a 1-minute window', min: 1, max: 100 },
  { id: 'file-mod', label: 'File modifications per minute', value: 120, helper: 'Encryption heuristic trigger', min: 10, max: 10000 },
  { id: 'outbound-conn', label: 'Outbound connections per minute', value: 250, helper: 'Network beaconing heuristic', min: 10, max: 5000 },
  { id: 'crit-escalation', label: 'Critical alert escalation timer', value: 10, helper: 'Minutes before auto-escalation', min: 1, max: 1440, unit: 'min' },
  { id: 'min-confidence', label: 'Minimum confidence for auto-escalation', value: 85, helper: 'Percentage threshold for AI-driven escalation', min: 1, max: 100, unit: '%' },
  { id: 'alert-retention', label: 'Alert retention', value: 180, helper: 'Days before alerts are archived', min: 30, max: 3650, unit: 'days' },
];

const defaultThresholdToggles: ToggleRow[] = [
  { id: 'suppress', title: 'Suppress duplicate detections', description: 'Correlate repeated detections on the same host into one alert.', enabled: true },
  { id: 'aggressive', title: 'Aggressive heuristics for privileged accounts', description: 'Lower thresholds for accounts in the local administrators group.', enabled: true },
];

const defaultAgentSelects: SelectField[] = [
  { id: 'agent-channel', label: 'Agent channel', value: 'Stable', options: ['Stable', 'Beta', 'Insider'], helper: 'Latest published version: v1.0.0' },
  { id: 'auto-update', label: 'Automatic agent update', value: 'Enabled (maintenance window 02:00–04:00)', options: ['Enabled (maintenance window 02:00–04:00)', 'Disabled', 'Notify only'] },
  { id: 'telemetry-profile', label: 'Telemetry collection profile', value: 'Balanced (process, file, network, script, logon)', options: ['Minimal (process, network)', 'Balanced (process, file, network, script, logon)', 'Full (all telemetry sources)'] },
];

const defaultAgentNumbers: NumberField[] = [
  { id: 'local-buffer', label: 'Local telemetry buffer', value: 512, helper: 'Maximum MB stored on the endpoint before upload', min: 64, max: 4096, unit: 'MB' },
];

const defaultAgentToggles: ToggleRow[] = [
  { id: 'proc-create', title: 'Process creation events', description: 'Full command line capture for every new process.', enabled: true },
  { id: 'script-block', title: 'Script block logging', description: 'Capture PowerShell and WMI script content.', enabled: true },
  { id: 'net-conn', title: 'Network connection metadata', description: 'Record destination IP, port and owning process.', enabled: true },
  { id: 'removable', title: 'Removable media monitoring', description: 'Log USB mass-storage mount and file copy activity.', enabled: true },
];

const systemInfoCells: SystemInfoCell[] = [
  { label: 'Product', value: 'AI-SEC Endpoint Protection' },
  { label: 'Management server version', value: 'v1.0.0 (build 2026.10.14)' },
  { label: 'Agent version (latest)', value: 'v1.0.0' },
  { label: 'Console deployment', value: 'On-premises, SME SOC' },
  { label: 'Database', value: 'PostgreSQL 16 · telemetry + audit' },
  { label: 'Telemetry ingest rate', value: '~1,240 events / min (sample)' },
  { label: 'Licence status', value: 'Evaluation — Capstone 2 prototype' },
  { label: 'Last configuration sync', value: 'Just now' },
];

/* ------------------------------------------------------------------ */
/*  Helper components                                                  */
/* ------------------------------------------------------------------ */

interface NavItem { id: string; label: string; icon: LucideIcon; subtitle: string }

const navItems: NavItem[] = [
  { id: 'profile', label: 'Account profile', icon: User, subtitle: 'Your organization-managed account details' },
  { id: 'security', label: 'Security preferences', icon: ShieldCheck, subtitle: 'Console hardening and session controls' },
  { id: 'heartbeat', label: 'Heartbeat & timeouts', icon: HeartPulse, subtitle: 'Agent and session timing parameters' },
  { id: 'thresholds', label: 'Alert thresholds', icon: AlertTriangle, subtitle: 'Detection sensitivity and escalation rules' },
  { id: 'privacy', label: 'Security & privacy', icon: LockKeyhole, subtitle: 'Identity and browser session privacy' },
  { id: 'system', label: 'System information & retention', icon: Server, subtitle: 'Platform status, agent policy and data retention' },
];

function SettingsCard({
  icon: Icon,
  title,
  subtitle,
  headerAction,
  children,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-navy-200 bg-white shadow-card">
      <div className="flex items-start justify-between border-b border-navy-100 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-aisec-50">
            <Icon size={18} className="text-aisec-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-navy-900">{title}</h3>
            <p className="mt-0.5 text-xs text-navy-400">{subtitle}</p>
          </div>
        </div>
        {headerAction}
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

function FormGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">{children}</div>;
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-navy-700">{label}</span>
      <div className="rounded-lg border border-navy-200 bg-navy-50/60 px-3 py-2.5 text-sm text-navy-800">{value}</div>
    </div>
  );
}

function NumberInput({
  field,
  onChange,
}: {
  field: NumberField;
  onChange: (id: string, value: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-navy-700">{field.label}</label>
      <div className="relative">
        <input
          type="number"
          value={field.value}
          min={field.min}
          max={field.max}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (!isNaN(v)) onChange(field.id, Math.max(field.min, Math.min(field.max, v)));
          }}
          className="w-full rounded-lg border border-navy-200 bg-white px-3 py-2.5 text-sm text-navy-800 transition-colors focus:border-aisec-400 focus:outline-none focus:ring-2 focus:ring-aisec-100"
        />
        {field.unit && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-navy-400">{field.unit}</span>
        )}
      </div>
      <span className="text-xs text-navy-400">{field.helper}</span>
    </div>
  );
}

function SelectInput({
  field,
  onChange,
}: {
  field: SelectField;
  onChange: (id: string, value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-navy-700">{field.label}</label>
      <div className="relative">
        <select
          value={field.value}
          disabled={field.disabled}
          onChange={(e) => onChange(field.id, e.target.value)}
          className={`w-full appearance-none rounded-lg border px-3 py-2.5 pr-9 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-aisec-100 ${
            field.disabled
              ? 'cursor-not-allowed border-navy-200 bg-navy-50 text-navy-400'
              : 'border-navy-200 bg-white text-navy-800 focus:border-aisec-400'
          }`}
        >
          {field.options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-navy-400" size={16} />
      </div>
      {field.helper && <span className="text-xs text-navy-400">{field.helper}</span>}
      {field.disabled && field.disabledText && <span className="text-xs text-navy-400">{field.disabledText}</span>}
    </div>
  );
}

function ToggleList({
  rows,
  onToggle,
}: {
  rows: ToggleRow[];
  onToggle: (id: string) => void;
}) {
  return (
    <div className="divide-y divide-navy-50">
      {rows.map((row) => (
        <div key={row.id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
          <div className="flex flex-col gap-0.5 pr-6">
            <span className="text-sm font-semibold text-navy-800">{row.title}</span>
            <span className="text-xs text-navy-400">{row.description}</span>
          </div>
          <Toggle enabled={row.enabled} onChange={() => onToggle(row.id)} />
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Settings page                                                 */
/* ------------------------------------------------------------------ */

export default function Settings({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  const { user } = useAuth();
  const [activeNav, setActiveNav] = useState('profile');
  const displayName = user?.user_metadata.display_name || user?.email?.split('@')[0] || 'Administrator';
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const language = navigator.language.startsWith('en') ? 'English' : navigator.language;
  const keycloakUrl = import.meta.env.VITE_KEYCLOAK_URL?.replace(/\/+$/, '');
  const keycloakRealm = import.meta.env.VITE_KEYCLOAK_REALM;
  const accountManagementUrl = keycloakUrl && keycloakRealm
    ? `${keycloakUrl}/realms/${encodeURIComponent(keycloakRealm)}/account/`
    : undefined;

  // Security toggles
  const [securityToggles, setSecurityToggles] = useState(defaultSecurityToggles);

  // Heartbeat
  const [heartbeatFields, setHeartbeatFields] = useState(defaultHeartbeatFields);

  // Thresholds
  const [thresholdNumbers, setThresholdNumbers] = useState(defaultThresholdNumbers);
  const [thresholdToggles, setThresholdToggles] = useState(defaultThresholdToggles);

  // Agent
  const [agentSelects, setAgentSelects] = useState(defaultAgentSelects);
  const [agentNumbers, setAgentNumbers] = useState(defaultAgentNumbers);
  const [agentToggles, setAgentToggles] = useState(defaultAgentToggles);

  // System info
  const [healthState, setHealthState] = useState<'idle' | 'loading' | 'healthy'>('idle');
  const [auditRetention, setAuditRetention] = useState(365);
  const [telemetryRetention, setTelemetryRetention] = useState(90);

  /* ---- mutation helpers ---- */
  const toggleIn = (setter: Dispatch<SetStateAction<ToggleRow[]>>) => (id: string) =>
    setter((prev) => prev.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t)));

  const changeNumber = (setter: Dispatch<SetStateAction<NumberField[]>>) => (id: string, value: number) =>
    setter((prev) => prev.map((f) => (f.id === id ? { ...f, value } : f)));

  const changeSelect = (setter: Dispatch<SetStateAction<SelectField[]>>) => (id: string, value: string) =>
    setter((prev) => prev.map((s) => (s.id === id ? { ...s, value } : s)));

  /* ---- actions ---- */
  const runHealthCheck = () => {
    setHealthState('loading');
    setTimeout(() => setHealthState('healthy'), 1800);
  };

  const activeItem = navItems.find((n) => n.id === activeNav)!;

  /* ---- render section content ---- */
  function renderSection() {
    switch (activeNav) {
      case 'profile':
        return (
          <SettingsCard icon={User} title="Account profile" subtitle={activeItem.subtitle}>
            <FormGrid>
              <ProfileField label="Display name" value={displayName} />
              <ProfileField label="Email address" value={user?.email || 'Not provided by identity provider'} />
              <ProfileField label="Account role" value="Pending verification" />
              <ProfileField label="Organization" value="Pending assignment" />
              <ProfileField label="Browser time zone" value={timeZone} />
              <ProfileField label="Console language" value={language} />
            </FormGrid>
            <p className="mt-4 text-xs text-navy-400">Profile information is provided by AI-SEC Identity Management.</p>
            {accountManagementUrl ? (
              <a
                href={accountManagementUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-aisec-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-aisec-700"
              >
                Edit account profile <ExternalLink size={14} />
              </a>
            ) : (
              <p className="mt-3 text-xs text-amber-700">Account management is unavailable because Keycloak is not configured.</p>
            )}
          </SettingsCard>
        );

      case 'security':
        return (
          <SettingsCard icon={ShieldCheck} title="Security Preferences" subtitle={activeItem.subtitle}>
            <ToggleList rows={securityToggles} onToggle={toggleIn(setSecurityToggles)} />
          </SettingsCard>
        );

      case 'heartbeat':
        return (
          <SettingsCard icon={HeartPulse} title="Heartbeat & Timeouts" subtitle={activeItem.subtitle}>
            <FormGrid>
              {heartbeatFields.map((f) => (
                <NumberInput key={f.id} field={f} onChange={changeNumber(setHeartbeatFields)} />
              ))}
            </FormGrid>
          </SettingsCard>
        );

      case 'thresholds':
        return (
          <SettingsCard icon={AlertTriangle} title="Alert Thresholds" subtitle={activeItem.subtitle}>
            <FormGrid>
              {thresholdNumbers.map((f) => (
                <NumberInput key={f.id} field={f} onChange={changeNumber(setThresholdNumbers)} />
              ))}
            </FormGrid>
            <div className="mt-5 border-t border-navy-100 pt-4">
              <ToggleList rows={thresholdToggles} onToggle={toggleIn(setThresholdToggles)} />
            </div>
          </SettingsCard>
        );

      case 'privacy':
        return (
          <div className="space-y-5">
            <SettingsCard icon={LockKeyhole} title="Security & privacy" subtitle={activeItem.subtitle}>
              <div className="space-y-4 text-sm leading-6 text-navy-600">
                <p>Your account identity is managed by Keycloak. This console displays the name and email returned by your identity provider; role and organization access must be assigned by your platform administrator.</p>
                <p>The sign-in session is held in this browser tab. Signing out clears the local session and returns you to the identity provider.</p>
              </div>
            </SettingsCard>
            <SettingsCard icon={ShieldCheck} title="Account security" subtitle="Organization-managed authentication controls">
              <p className="text-sm leading-6 text-navy-600">
                Multi-factor authentication and account recovery are managed by your organization’s identity provider. Use the account profile link to review the options available to your account.
              </p>
              {accountManagementUrl && (
                <a href={accountManagementUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-aisec-700 hover:text-aisec-800">
                  Open identity management <ExternalLink size={14} />
                </a>
              )}
            </SettingsCard>
          </div>
        );

      case 'system':
        return (
          <div className="space-y-5">
            <SettingsCard
              icon={Server}
              title="System Information"
              subtitle={activeItem.subtitle}
              headerAction={
                <div className="flex items-center gap-3">
                  {healthState === 'healthy' && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600">
                      <CheckCircle2 size={14} /> All services healthy
                    </span>
                  )}
                  <Button variant="outline" onClick={runHealthCheck} disabled={healthState === 'loading'}>
                    {healthState === 'loading' ? (
                      <><Loader2 size={14} className="animate-spin" /> Checking…</>
                    ) : (
                      <><Activity size={14} /> Run health check</>
                    )}
                  </Button>
                </div>
              }
            >
              <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-navy-200 sm:grid-cols-2">
                {systemInfoCells.map((cell) => (
                  <div key={cell.label} className="bg-navy-50/40 px-4 py-3.5">
                    <div className="text-[10px] font-semibold uppercase tracking-wide text-navy-400">{cell.label}</div>
                    <div className="mt-1 text-sm font-semibold text-navy-900">{cell.value}</div>
                  </div>
                ))}
              </div>
            </SettingsCard>

            <SettingsCard icon={Database} title="Data & Retention" subtitle="Audit and telemetry storage policy">
              <FormGrid>
                <NumberInput
                  field={{ id: 'audit-ret', label: 'Audit log retention', value: auditRetention, helper: 'Days before audit records are archived', min: 30, max: 3650, unit: 'days' }}
                  onChange={(_, v) => setAuditRetention(v)}
                />
                <NumberInput
                  field={{ id: 'telemetry-ret', label: 'Telemetry retention', value: telemetryRetention, helper: 'Days before raw telemetry is purged', min: 7, max: 3650, unit: 'days' }}
                  onChange={(_, v) => setTelemetryRetention(v)}
                />
              </FormGrid>
            </SettingsCard>

            <SettingsCard icon={Package} title="Agent Configuration" subtitle="Policy applied to new and existing agent installs">
              <FormGrid>
                {agentSelects.map((s) => (
                  <SelectInput key={s.id} field={s} onChange={changeSelect(setAgentSelects)} />
                ))}
              </FormGrid>
              <div className="mt-4">
                <FormGrid>
                  {agentNumbers.map((f) => (
                    <NumberInput key={f.id} field={f} onChange={changeNumber(setAgentNumbers)} />
                  ))}
                </FormGrid>
              </div>
              <div className="mt-5 border-t border-navy-100 pt-4">
                <ToggleList rows={agentToggles} onToggle={toggleIn(setAgentToggles)} />
              </div>
            </SettingsCard>
          </div>
        );

      default:
        return null;
    }
  }

  return (
    <Layout
      active="settings"
      onNavigate={onNavigate}
      title="Settings"
      subtitle="Manage your account and security configuration."
    >
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-aisec-200 bg-aisec-50 px-4 py-3">
        <ShieldCheck size={18} className="flex-shrink-0 text-aisec-600" />
        <p className="text-sm text-aisec-800">
          Your account is protected by AI-SEC Identity Management. Profile access is organization-managed; policy controls in this prototype are local only.
        </p>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:gap-4">
        <nav aria-label="Settings sections" className="lg:w-[160px] lg:flex-shrink-0">
          <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {navItems.map((item) => {
              const isActive = item.id === activeNav;
              return (
                <li key={item.id} className="flex-shrink-0">
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setActiveNav(item.id)}
                    className={`flex items-center rounded-xl px-3 py-2.5 text-xs font-medium transition-all lg:w-full ${
                      isActive
                        ? 'bg-white text-aisec-700 shadow-card'
                        : 'text-navy-500 hover:bg-white/60 hover:text-navy-700'
                    }`}
                  >
                    <span className="whitespace-nowrap text-left lg:whitespace-normal">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="min-w-0 flex-1">
          {renderSection()}
        </div>
      </div>
    </Layout>
  );
}
