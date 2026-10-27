import { useState } from 'react';
import {
  ArrowLeft, CheckCircle2, Clipboard, Download, Info, KeyRound,
  Link2, Monitor, ShieldCheck,
} from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';
import type { Endpoint } from '@/data/mockData';
import { saveStoredEndpoint } from '@/data/endpointStorage';
import Button from '@/components/ui/Button';

export default function EndpointEnrollment({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  const [serverUrl, setServerUrl] = useState('https://aisec.institute.internal:8443');
  const [hostname, setHostname] = useState('');
  const [department, setDepartment] = useState('');
  const [token, setToken] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2600);
  };

  const generateToken = () => {
    const randomPart = Array.from(crypto.getRandomValues(new Uint8Array(12)), (value) => value.toString(16).padStart(2, '0')).join('');
    setToken(`aisec_${randomPart}`);
    showNotice('Enrollment token generated');
  };

  const copyToken = async () => {
    if (!token) return;
    await navigator.clipboard.writeText(token);
    setCopied(true);
    showNotice('Enrollment token copied');
    window.setTimeout(() => setCopied(false), 1800);
  };

  const downloadAgent = () => {
    const instructions = `AI-SEC Endpoint Agent\nManagement Server: ${serverUrl}\n\nInstall the signed Windows agent on the target device.`;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([instructions], { type: 'text/plain' }));
    link.download = 'AI-SEC-Agent-1.0.0-x64.msi.txt';
    link.click();
    URL.revokeObjectURL(link.href);
    showNotice('Agent download started');
  };

  const addEndpoint = () => {
    if (!hostname.trim() || !token) return;
    const newEndpoint: Endpoint = {
      id: `enrolled-${Date.now()}`,
      hostname: hostname.trim().toUpperCase(),
      department: department.trim() || 'Unassigned',
      endpointId: `EP-${Math.floor(1000 + Math.random() * 8999)}`,
      os: 'Windows 11 Pro 23H2',
      agentVersion: '1.0.0',
      status: 'Active',
      lastHeartbeat: 'Just now',
      agentHealth: 'Healthy',
      openAlerts: 0,
    };
    saveStoredEndpoint(newEndpoint);
    onNavigate('endpoints');
  };

  return (
    <Layout active="endpoints" onNavigate={onNavigate} title="Add New Enrollment" subtitle="Enroll a new device by installing the AI-SEC Windows agent.">
      <div className="mb-6 flex items-start gap-4">
        <button type="button" onClick={() => onNavigate('endpoints')} aria-label="Back to endpoints" className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-aisec-100 bg-aisec-50 text-aisec-600 transition-colors hover:bg-aisec-100"><ArrowLeft size={20} /></button>
        <div><div className="mb-1 flex items-center gap-2 text-xs font-medium text-navy-400"><span>Endpoints</span><span>/</span><span className="text-navy-600">New enrollment</span></div><h1 className="text-2xl font-bold tracking-tight text-navy-900">Add New Enrollment</h1><p className="mt-1 max-w-2xl text-sm leading-relaxed text-navy-500">Install the AI-SEC Windows agent on the target device. The agent will register with your organization once the enrollment token is generated.</p></div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.15fr_1fr]">
        <section className="rounded-xl border border-navy-200 bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-start gap-4"><span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-aisec-100 text-aisec-600"><Monitor size={23} /></span><div><h2 className="text-lg font-bold text-navy-900">1. Download Agent</h2><p className="mt-1 text-sm leading-relaxed text-navy-500">Install the Windows agent on the target device. Make sure the device is connected to the internet and has no other endpoint agent installed.</p></div></div>
          <div className="mt-6 flex flex-col gap-4 rounded-xl bg-aisec-50/70 p-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-aisec-600 shadow-sm"><Monitor size={23} /></span><div><p className="text-sm font-bold text-navy-800">AI-SEC-Agent-1.0.0-x64.msi</p><p className="mt-1 text-xs text-navy-500">Windows Installer Package <span className="mx-1">•</span> 42.6 MB <span className="mx-1">•</span> SHA-256</p><p className="text-[11px] text-navy-400">b7e4c1a9f0d3...8a52 (demo placeholder)</p></div></div><Button onClick={downloadAgent}><Download size={15} /> Download MSI</Button></div>
          <div className="mt-4 rounded-xl border border-aisec-100 bg-aisec-50/60 p-4"><div className="flex items-center gap-2 text-sm font-semibold text-aisec-700"><Info size={17} /> Important Notes</div><ul className="mt-2 space-y-1 pl-5 text-xs leading-relaxed text-navy-600"><li>Runs as the Windows service <code className="rounded bg-white px-1 text-[11px] text-navy-700">AISecAgentSvc</code>.</li><li>Starts at boot, restarts on failure, and runs as LocalSystem with a hardened ACL.</li><li>Telemetry is buffered locally and forwarded when the server is reachable.</li></ul></div>
        </section>

        <section className="rounded-xl border border-navy-200 bg-white p-5 shadow-card sm:p-6"><div className="flex items-start gap-4"><span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-aisec-100 text-aisec-600"><span className="text-lg font-bold">2</span></span><div><h2 className="text-lg font-bold text-navy-900">Enrollment Details</h2><p className="mt-1 text-sm text-navy-500">Generate a one-time enrollment token for the new device.</p></div></div><div className="mt-6 space-y-4"><label className="block"><span className="mb-2 block text-sm font-semibold text-navy-700">Device name</span><input value={hostname} onChange={(event) => setHostname(event.target.value)} placeholder="e.g. FIN-LAPTOP-024" className="w-full rounded-lg border border-navy-200 px-3 py-2.5 text-sm text-navy-800 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100" /></label><label className="block"><span className="mb-2 block text-sm font-semibold text-navy-700">Department <span className="font-normal text-navy-400">(optional)</span></span><input value={department} onChange={(event) => setDepartment(event.target.value)} placeholder="e.g. Finance" className="w-full rounded-lg border border-navy-200 px-3 py-2.5 text-sm text-navy-800 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100" /></label><label className="block"><span className="mb-2 flex items-center gap-2 text-sm font-semibold text-navy-700"><Link2 size={15} className="text-aisec-600" /> Management Server URL</span><input value={serverUrl} onChange={(event) => setServerUrl(event.target.value)} className="w-full rounded-lg border border-navy-200 px-3 py-2.5 text-sm text-navy-800 outline-none focus:border-aisec-400 focus:ring-2 focus:ring-aisec-100" /></label><div><span className="mb-2 flex items-center gap-2 text-sm font-semibold text-navy-700"><KeyRound size={15} className="text-aisec-600" /> Enrollment Token</span><div className="flex gap-2"><input readOnly value={token || 'Not generated yet'} className="min-w-0 flex-1 rounded-lg border border-navy-200 bg-navy-50 px-3 py-2.5 font-mono text-xs text-navy-600 outline-none" /><button type="button" onClick={copyToken} disabled={!token} className="inline-flex items-center gap-2 rounded-lg border border-navy-200 px-3 text-xs font-semibold text-navy-600 transition-colors hover:bg-navy-50 disabled:cursor-not-allowed disabled:opacity-50"><Clipboard size={15} />{copied ? 'Copied' : 'Copy'}</button></div></div><Button className="w-full" onClick={generateToken}><KeyRound size={15} /> Generate Token</Button><Button className="w-full" onClick={addEndpoint} disabled={!hostname.trim() || !token}><CheckCircle2 size={15} /> Add Endpoint to Console</Button></div></section>
      </div>
      <div className="mt-5 flex items-center gap-2 text-xs text-navy-400"><ShieldCheck size={15} className="text-green-500" /> Tokens are one-time use and expire after 24 hours.</div>
      {notice && <div role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-aisec-200 bg-white px-4 py-3 text-sm font-medium text-aisec-700 shadow-lg">{notice}</div>}
    </Layout>
  );
}
