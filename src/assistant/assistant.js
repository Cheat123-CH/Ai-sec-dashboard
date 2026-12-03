// This file owns the assistant frontend, API routes, mock mode, history, and plain-JavaScript UI.
// It never logs tokens or puts credentials in the browser.
const MOCK_MODE = true;

// Route paths live here so the team can update backend routes in one place.
const API = {
  data: '/api/ai/data',
  explainAlert: '/api/ai/explain-alert',
  endpointInsights: '/api/ai/endpoint-insights',
  threatSummary: '/api/ai/threat-summary',
  quarantineGuidance: '/api/ai/quarantine-guidance',
};

const TASKS = [
  { key: 'explain-alert', label: 'Explain Security Alert', description: 'Why an alert was triggered and its supporting evidence.' },
  { key: 'endpoint-insights', label: 'Endpoint Security Insights', description: 'Endpoint status, agent health and relevant alerts.' },
  { key: 'threat-summary', label: 'Threat Activity Summary', description: 'Recorded security activity for a selected period.' },
  { key: 'quarantine-guidance', label: 'Quarantine & Restoration Guidance', description: 'Quarantine evidence and restoration considerations.' },
];

const MOCK_DATA = {
  evidence_source: 'demo',
  alerts: [
    { id: 'ALR-2041', severity: 'Critical', title: 'Ransomware behaviour detected', endpoint: 'FIN-WS-014', detected: 'Demo timestamp: recent', status: 'Open', detectionRule: 'More than 200 files were renamed in 60 seconds', process: 'invoice.exe', file: 'C:\\Users\\jdoe\\Downloads\\invoice.exe', hash: 'demo-hash-2041', eventIds: ['EVT-1001', 'EVT-1002'], user: 'FIN\\jdoe' },
    { id: 'ALR-2040', severity: 'High', title: 'Suspicious PowerShell execution', endpoint: 'HR-WS-007', detected: 'Demo timestamp: recent', status: 'Investigating', detectionRule: 'Encoded PowerShell command', process: 'powershell.exe', commandLine: 'powershell.exe -NoProfile -enc SGVsbG8=', eventIds: ['EVT-1004'] },
  ],
  endpoints: [
    { id: 'EP-9821', hostname: 'FIN-WS-014', department: 'Finance', status: 'Critical', agentHealth: 'Critical', openAlerts: 1, os: 'Windows 11 Pro 23H2', agentVersion: '3.2.1', lastHeartbeat: '2 min ago' },
    { id: 'EP-9818', hostname: 'HR-WS-007', department: 'Human Resources', status: 'Warning', agentHealth: 'Needs Attention', openAlerts: 1, os: 'Windows 11 Pro 23H2', agentVersion: '3.2.1', lastHeartbeat: '1 min ago' },
  ],
  quarantine: [
    { id: 'R-3008', file: 'invoice.exe', endpoint: 'FIN-WS-014', status: 'Request Restore', severity: 'High', threat: 'Malicious File', threatType: 'Suspicious behavior', path: 'C:\\Users\\jdoe\\Downloads\\invoice.exe', restoreReason: 'User says this is a supplier invoice.', restorationHistory: [{ action: 'Quarantined automatically', by: 'AISecAgent', at: 'Demo timestamp: recent' }] },
  ],
};

function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value) {
  return typeof value === 'string' ? value : '';
}

function isCitedFields(value) {
  return Array.isArray(value) && value.every((item) => isObject(item) && typeof item.path === 'string' && typeof item.value === 'string');
}

function validateAlertAnswer(answer) {
  if (!isObject(answer) || typeof answer.summary !== 'string' || typeof answer.trigger_intro !== 'string') return false;
  if (!isObject(answer.risk) || !['critical', 'high', 'medium', 'low', 'info'].includes(answer.risk.concern) || typeof answer.risk.headline !== 'string' || typeof answer.risk.assessment !== 'string') return false;
  if (!Array.isArray(answer.trigger_points) || !answer.trigger_points.every((item) => isObject(item) && typeof item.label === 'string' && typeof item.detail === 'string' && isCitedFields(item.sources))) return false;
  return Array.isArray(answer.limitations) && answer.limitations.every((item) => typeof item === 'string');
}

function validateQuarantineAnswer(answer) {
  if (!isObject(answer) || typeof answer.summary !== 'string' || typeof answer.restoration_assessment !== 'string' || typeof answer.recommendation !== 'string') return false;
  if (!['high_risk', 'needs_verification', 'lower_risk'].includes(answer.restoration_rating)) return false;
  if (!Array.isArray(answer.considerations) || !answer.considerations.every((item) => isObject(item) && typeof item.label === 'string' && typeof item.detail === 'string' && isCitedFields(item.sources))) return false;
  return Array.isArray(answer.limitations) && answer.limitations.every((item) => typeof item === 'string');
}

function validateBriefing(answer) {
  if (!isObject(answer) || typeof answer.overview !== 'string' || typeof answer.assessment !== 'string') return false;
  if (!Array.isArray(answer.limitations) || !answer.limitations.every((item) => typeof item === 'string')) return false;
  return Array.isArray(answer.highlights) && answer.highlights.length > 0 && answer.highlights.every((item) => isObject(item) && typeof item.title === 'string' && typeof item.detail === 'string' && ['critical', 'high', 'medium', 'low', 'info'].includes(item.concern) && isCitedFields(item.sources));
}

function validateResultEnvelope(body, task) {
  if (!isObject(body) || body.task !== task) return false;
  if (!['explained', 'insufficient_evidence'].includes(body.status)) return false;
  if (!isObject(body.subject) || typeof body.subject.type !== 'string' || typeof body.subject.label !== 'string' || !Array.isArray(body.subject.ids)) return false;
  if (!['demo', 'database'].includes(body.evidence_source) || !isObject(body.recorded_evidence) || !Array.isArray(body.missing_fields) || !Array.isArray(body.notes) || typeof body.generated_at !== 'string') return false;
  if (body.status === 'insufficient_evidence') return body.answer === null && typeof body.insufficient_reason === 'string';
  if (body.status !== 'explained' || typeof body.model !== 'string' || typeof body.provider !== 'string') return false;
  if (body.fallback_reason !== null && typeof body.fallback_reason !== 'string') return false;
  if (body.format === 'alert') return validateAlertAnswer(body.answer);
  if (body.format === 'quarantine') return validateQuarantineAnswer(body.answer);
  if (body.format === 'briefing') return validateBriefing(body.answer);
  return false;
}

function cloneMock(value) {
  return JSON.parse(JSON.stringify(value));
}

function mockResult(task, params) {
  if (task === 'explain-alert') {
    const alert = MOCK_DATA.alerts.find((item) => item.id === params.alertId) || MOCK_DATA.alerts[0];
    return { task, status: 'explained', format: 'alert', subject: { type: 'alert', ids: [alert.id], label: `${alert.id} · ${alert.title}` }, evidence_source: 'demo', recorded_evidence: { alert }, missing_fields: [], notes: [], attention: null, generated_at: new Date().toISOString(), model: 'mock', provider: 'mock', fallback_reason: null, insufficient_reason: null, answer: { summary: `${alert.title} was recorded on ${alert.endpoint}.`, trigger_intro: 'The alert was triggered by the recorded detection rule:', trigger_points: [{ label: 'Detection rule', detail: alert.detectionRule || 'Detection rule not recorded.', sources: [{ path: `alert[${alert.id}].detectionRule`, value: alert.detectionRule || 'Not recorded' }] }], risk_concern: alert.severity === 'Critical' ? 'critical' : 'high', risk_headline: 'Potential security threat', risk_assessment: 'The record is concerning, but the demo evidence does not confirm every detail.', limitations: ['This response uses demo evidence only.'] } };
  }
  if (task === 'endpoint-insights') {
    const endpoints = MOCK_DATA.endpoints.filter((item) => params.endpointIds.includes(item.id));
    return { task, status: 'explained', format: 'briefing', subject: { type: 'endpoints', ids: params.endpointIds, label: endpoints.length === 1 ? endpoints[0].hostname : `${endpoints.length} endpoints` }, evidence_source: 'demo', recorded_evidence: { endpoints }, missing_fields: [], notes: [], attention: { level: endpoints.some((item) => item.agentHealth === 'Critical') ? 'high' : 'elevated', label: 'Attention recommended', reasons: ['Recorded demo endpoint status requires review.'] }, generated_at: new Date().toISOString(), model: 'mock', provider: 'mock', fallback_reason: null, insufficient_reason: null, answer: { overview: 'Recorded demo endpoint status is available for review.', highlights: [{ title: endpoints[0]?.hostname || 'Endpoints', concern: 'high', detail: 'The endpoint agent has a recorded issue that needs attention.', sources: [{ path: `endpoints[${endpoints[0]?.id || ''}].agentHealth`, value: endpoints[0]?.agentHealth || 'Not recorded' }] }], assessment: 'Prioritize the recorded endpoint health issues before any manual response action.', limitations: ['This response uses demo evidence only.'] } };
  }
  if (task === 'threat-summary') {
    return { task, status: 'explained', format: 'briefing', subject: { type: 'period', ids: params.endpointIds, label: `${params.from.slice(0, 10)} → ${params.to.slice(0, 10)}` }, evidence_source: 'demo', recorded_evidence: { counts: { alerts: 2, events: 3 } }, missing_fields: [], notes: [], attention: { level: 'elevated', label: 'Attention recommended', reasons: ['Two demo alerts were recorded in the selected period.'] }, generated_at: new Date().toISOString(), model: 'mock', provider: 'mock', fallback_reason: null, insufficient_reason: null, answer: { overview: 'Recorded demo activity includes one critical and one high-severity alert.', highlights: [{ title: 'Recent alerts', concern: 'high', detail: 'Two demo alerts were recorded in the selected period.', sources: [{ path: 'counts.alerts', value: '2' }] }], assessment: 'Review the demo alerts and any matching endpoint evidence first.', limitations: ['This response uses demo evidence only.'] } };
  }
  const item = MOCK_DATA.quarantine[0];
  return { task, status: 'explained', format: 'quarantine', subject: { type: 'quarantine', ids: [item.id], label: `${item.id} · ${item.file}` }, evidence_source: 'demo', recorded_evidence: { quarantine_item: item }, missing_fields: [], notes: [], attention: null, generated_at: new Date().toISOString(), model: 'mock', provider: 'mock', fallback_reason: null, insufficient_reason: null, answer: { summary: `${item.file} was quarantined for a recorded demo threat.`, restoration_rating: 'needs_verification', restoration_assessment: 'Restoration is not recommended until the requester’s claim and demo evidence are verified.', considerations: [{ label: 'Restore reason', detail: 'Verify the requester’s stated reason independently.', sources: [{ path: `quarantine_item[${item.id}].restoreReason`, value: item.restoreReason }] }], recommendation: 'Keep the item quarantined until verification is complete.', limitations: ['This response uses demo evidence only.'] } };
}

function el(tag, className, textValue) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (textValue !== undefined) node.textContent = textValue;
  return node;
}

function clearNode(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

export function mountAiAssistant(root, accessToken) {
  const controller = new AbortController();
  const histories = new Map();
  const inFlight = new Set();
  let activeTask = TASKS[0].key;
  let data = cloneMock(MOCK_DATA);

  clearNode(root);
  root.className = 'ai-assistant-root';

  const shell = el('section', 'ai-assistant-shell');
  shell.setAttribute('aria-label', 'AI Security Assistant');

  const intro = el('div', 'ai-assistant-intro');
  const introCopy = el('div');
  introCopy.append(el('h2', '', 'AI Security Assistant'), el('p', '', 'Evidence-based decision support. The assistant cannot change alerts, endpoints, or quarantine state.'));
  intro.append(introCopy, el('span', 'ai-assistant-demo-badge', 'Demo data'));

  const tabs = el('div', 'ai-assistant-tabs');
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'Assistant workflows');

  const layout = el('div', 'ai-assistant-layout');
  const left = el('aside', 'ai-assistant-left');
  const right = el('main', 'ai-assistant-right');
  layout.append(left, right);
  shell.append(intro, tabs, layout);
  root.append(shell);

  function historyKey(key, selection) {
    return `${activeTask}:${key}:${selection || ''}`;
  }

  function setLoading(target, message) {
    clearNode(target);
    target.append(el('p', 'ai-assistant-loading', message));
  }

  function setError(target, message, retry) {
    clearNode(target);
    const panel = el('div', 'ai-assistant-error');
    panel.append(el('p', 'ai-assistant-error-title', 'Assistant request failed'), el('p', 'ai-assistant-error-message', message));
    if (retry) {
      const button = el('button', 'ai-assistant-retry', 'Retry');
      button.type = 'button';
      button.addEventListener('click', retry);
      panel.append(button);
    }
    target.append(panel);
  }

  function dataErrorStatus(status, body) {
    if (status === 401) return 'Your Keycloak sign-in is not valid. Sign in again.';
    if (status === 403) return 'Your account does not have permission to use this assistant.';
    const message = isObject(body) && isObject(body.error) ? body.error.message : '';
    return text(message) || `The assistant request failed (HTTP ${status}).`;
  }

  async function fetchJson(route, options, token) {
    if (MOCK_MODE) {
      await new Promise((resolve) => setTimeout(resolve, 150));
      if (route === API.data) return cloneMock({ evidence_source: 'demo', alerts: data.alerts, endpoints: data.endpoints, quarantine: data.quarantine });
      return mockResult(options.task, options.params);
    }
    const response = await fetch(route, { method: options.method || 'GET', headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: options.body ? JSON.stringify(options.body) : undefined, signal: controller.signal });
    let body;
    try { body = await response.json(); } catch { body = null; }
    if (!response.ok) throw Object.assign(new Error(dataErrorStatus(response.status, body)), { status: response.status });
    return body;
  }

  function clearLeft() { clearNode(left); }
  function clearRight() { clearNode(right); }

  function addFieldList(target, entries) {
    const list = el('dl', 'ai-assistant-field-list');
    entries.forEach(([label, value]) => {
      if (value === undefined || value === null || value === '') return;
      const row = el('div', 'ai-assistant-field-row');
      row.append(el('dt', 'ai-assistant-field-label', label), el('dd', 'ai-assistant-field-value', typeof value === 'object' ? JSON.stringify(value) : String(value)));
      list.append(row);
    });
    target.append(list);
  }

  function renderRecorded(title, record) {
    const section = el('section', 'ai-assistant-recorded');
    section.append(el('h3', 'ai-assistant-section-title', title));
    addFieldList(section, Object.entries(record));
    return section;
  }

  function renderCitedSources(target, sources) {
    if (!Array.isArray(sources) || sources.length === 0) return;
    const block = el('p', 'ai-assistant-cited');
    block.append(el('strong', '', 'Recorded: '));
    block.append(document.createTextNode(sources.map((source) => `${source.path} = ${source.value}`).join(' · ')));
    target.append(block);
  }

  function renderDataGaps(result) {
    const gaps = [];
    if (Array.isArray(result.missing_fields)) gaps.push(...result.missing_fields.map((item) => `Not recorded: ${item}`));
    if (Array.isArray(result.notes)) gaps.push(...result.notes);
    if (isObject(result.answer) && Array.isArray(result.answer.limitations)) gaps.push(...result.answer.limitations);
    if (gaps.length === 0) return null;
    const section = el('section', 'ai-assistant-gaps');
    section.append(el('h3', 'ai-assistant-section-title', 'Data gaps'));
    const list = el('ul', 'ai-assistant-gap-list');
    gaps.forEach((gap) => list.append(el('li', '', gap)));
    section.append(list);
    return section;
  }

  function renderAnswer(result) {
    clearRight();
    if (result.status === 'insufficient_evidence') {
      const section = el('section', 'ai-assistant-insufficient');
      section.append(el('h3', 'ai-assistant-section-title', 'Not enough recorded data to analyse'), el('p', '', result.insufficient_reason));
      right.append(section);
      return;
    }

    if (result.attention) {
      const attention = el('section', `ai-assistant-attention ai-assistant-attention-${result.attention.level}`);
      attention.append(el('h3', 'ai-assistant-section-title', result.attention.label));
      const reasons = el('ul');
      result.attention.reasons.forEach((reason) => reasons.append(el('li', '', reason)));
      attention.append(reasons);
      right.append(attention);
    }

    const answer = el('section', 'ai-assistant-answer');
    answer.append(el('h3', 'ai-assistant-answer-title', 'AI analysis'), el('p', 'ai-assistant-ai-label', 'AI-generated · verify before acting'));

    if (result.format === 'alert') {
      answer.append(el('h4', 'ai-assistant-answer-heading', 'Summary'), el('p', 'ai-assistant-answer-text', result.answer.summary));
      if (result.answer.trigger_intro) answer.append(el('h4', 'ai-assistant-answer-heading', 'Why this alert was triggered'), el('p', 'ai-assistant-answer-text', result.answer.trigger_intro));
      const points = el('ul', 'ai-assistant-point-list');
      result.answer.trigger_points.forEach((point) => {
        const item = el('li');
        item.append(el('strong', '', `${point.label}: `), document.createTextNode(point.detail));
        renderCitedSources(item, point.sources);
        points.append(item);
      });
      answer.append(points);
      answer.append(el('h4', 'ai-assistant-answer-heading', 'Risk assessment'), el('p', 'ai-assistant-answer-text', `${result.answer.risk.headline}. ${result.answer.risk.assessment}`));
    } else if (result.format === 'quarantine') {
      answer.append(el('h4', 'ai-assistant-answer-heading', 'Summary'), el('p', 'ai-assistant-answer-text', result.answer.summary));
      answer.append(el('h4', 'ai-assistant-answer-heading', 'Restoration assessment'), el('p', 'ai-assistant-rating', result.answer.restoration_rating), el('p', 'ai-assistant-answer-text', result.answer.restoration_assessment));
      const points = el('ul', 'ai-assistant-point-list');
      result.answer.considerations.forEach((point) => {
        const item = el('li');
        item.append(el('strong', '', `${point.label}: `), document.createTextNode(point.detail));
        renderCitedSources(item, point.sources);
        points.append(item);
      });
      answer.append(el('h4', 'ai-assistant-answer-heading', 'Administrator considerations'), points, el('h4', 'ai-assistant-answer-heading', 'Recommendation'), el('p', 'ai-assistant-answer-text', result.answer.recommendation));
    } else if (result.format === 'briefing') {
      answer.append(el('p', 'ai-assistant-overview', result.answer.overview), el('h4', 'ai-assistant-answer-heading', 'Highlights'));
      const highlights = el('ul', 'ai-assistant-highlight-list');
      result.answer.highlights.forEach((highlight) => {
        const item = el('li');
        item.append(el('strong', '', highlight.title), el('p', '', highlight.detail));
        renderCitedSources(item, highlight.sources);
        highlights.append(item);
      });
      answer.append(highlights, el('h4', 'ai-assistant-answer-heading', 'Overall assessment'), el('p', 'ai-assistant-answer-text', result.answer.assessment));
    }

    const gaps = renderDataGaps(result);
    if (gaps) answer.append(gaps);
    right.append(answer);
  }

  function runTask(task, key, params, recordedTitle, recordedRecord) {
    if (inFlight.has(`${task}:${key}`)) return;
    const inFlightKey = `${task}:${key}`;
    inFlight.add(inFlightKey);
    const historyKey = historyKeyFor(task, key);
    histories.set(historyKey, { kind: 'loading' });
    setLoading(right, 'Generating analysis…');

    const finish = (result) => {
      if (!validateResultEnvelope(result, task)) {
        histories.set(historyKey, { kind: 'error', message: 'Unexpected response: the server response did not match the assistant result shape.' });
        setError(right, 'Unexpected response: the server response did not match the assistant result shape.', () => runTask(task, key, params, recordedTitle, recordedRecord));
        return;
      }
      histories.set(historyKey, { kind: 'done', result });
      clearRight();
      right.append(recordedTitle ? renderRecorded(recordedTitle, recordedRecord) : el('div'));
      renderAnswer(result);
    };

    const fail = (error) => {
      const message = error instanceof Error ? error.message : 'The assistant request failed.';
      histories.set(historyKey, { kind: 'error', message });
      setError(right, message, () => runTask(task, key, params, recordedTitle, recordedRecord));
    };

    const route = task === 'explain-alert' ? API.explainAlert : task === 'endpoint-insights' ? API.endpointInsights : task === 'threat-summary' ? API.threatSummary : API.quarantineGuidance;
    Promise.resolve(fetchJson(route, { method: 'POST', task, params, body: params }, accessToken)).then(finish).catch(fail).finally(() => inFlight.delete(inFlightKey));
  }

  function historyKeyFor(task, key) {
    return `${task}:${key}`;
  }

  function renderAlertTask() {
    clearLeft();
    clearRight();
    const search = el('input', 'ai-assistant-input'); search.type = 'search'; search.placeholder = 'Search ID, title or endpoint';
    const severity = el('select', 'ai-assistant-select'); ['All', 'Critical', 'High', 'Medium', 'Low'].forEach((value) => { const option = el('option', '', value === 'All' ? 'All severities' : value); option.value = value; severity.append(option); });
    left.append(el('h3', 'ai-assistant-panel-title', 'Security alerts'), search, severity);
    const list = el('div', 'ai-assistant-record-list'); left.append(list);

    function draw() {
      clearNode(list);
      const query = search.value.trim().toLowerCase();
      const visible = data.alerts.filter((item) => (severity.value === 'All' || item.severity === severity.value) && (!query || [item.id, item.title, item.endpoint].some((value) => String(value).toLowerCase().includes(query))));
      if (visible.length === 0) { list.append(el('p', 'ai-assistant-empty', 'No alerts match your filters.')); return; }
      visible.forEach((item) => {
        const button = el('button', 'ai-assistant-record-button'); button.type = 'button';
        button.append(el('strong', '', item.id), el('span', 'ai-assistant-record-title', item.title), el('small', '', `${item.endpoint} · ${item.status}`));
        button.addEventListener('click', () => {
          clearRight();
          right.append(renderRecorded('Recorded evidence', item));
          const action = el('button', 'ai-assistant-submit', 'Explain Security Alert'); action.type = 'button';
          action.addEventListener('click', () => runTask('explain-alert', item.id, { alertId: item.id }, 'Recorded evidence', item));
          right.append(action);
          const prior = histories.get(historyKeyFor('explain-alert', item.id));
          if (prior?.kind === 'done') renderAnswer(prior.result);
        });
        list.append(button);
      });
    }
    search.addEventListener('input', draw); severity.addEventListener('change', draw); draw();
  }

  function renderEndpointTask() {
    clearLeft(); clearRight();
    const search = el('input', 'ai-assistant-input'); search.type = 'search'; search.placeholder = 'Hostname, ID or department';
    const department = el('select', 'ai-assistant-select');
    const health = el('select', 'ai-assistant-select');
    const departments = ['All', ...new Set(data.endpoints.map((item) => item.department))];
    departments.forEach((value) => { const option = el('option', '', value === 'All' ? 'All departments' : value); option.value = value; department.append(option); });
    ['All', 'Healthy', 'Needs Attention', 'Critical', 'Offline'].forEach((value) => { const option = el('option', '', value === 'All' ? 'Any agent health' : value); option.value = value; health.append(option); });
    left.append(el('h3', 'ai-assistant-panel-title', 'Endpoints'), search, department, health);
    const list = el('div', 'ai-assistant-record-list'); left.append(list);
    let selected = new Set();

    function draw() {
      clearNode(list);
      const query = search.value.trim().toLowerCase();
      const visible = data.endpoints.filter((item) => (department.value === 'All' || item.department === department.value) && (health.value === 'All' || item.agentHealth === health.value) && (!query || [item.hostname, item.id, item.department].some((value) => String(value).toLowerCase().includes(query))));
      if (visible.length === 0) { list.append(el('p', 'ai-assistant-empty', 'No endpoints match your filters.')); return; }
      visible.forEach((item) => {
        const button = el('button', 'ai-assistant-record-button'); button.type = 'button';
        button.append(el('strong', '', item.hostname), el('span', 'ai-assistant-record-title', `${item.department} · ${item.agentHealth}`));
        button.addEventListener('click', () => { selected = new Set([item.id]); renderSelection([item]); });
        list.append(button);
      });
      const all = el('button', 'ai-assistant-submit', 'Analyse all filtered endpoints'); all.type = 'button';
      all.addEventListener('click', () => renderSelection(visible));
      list.append(all);
    }

    function renderSelection(items) {
      clearRight();
      items.forEach((item) => right.append(renderRecorded('Recorded endpoint data', item)));
      const action = el('button', 'ai-assistant-submit', 'Generate Insights'); action.type = 'button';
      const ids = items.map((item) => item.id).sort();
      action.addEventListener('click', () => runTask('endpoint-insights', ids.join(','), { endpointIds: ids }, 'Recorded endpoint data', items[0]));
      right.append(action);
    }

    search.addEventListener('input', draw); department.addEventListener('change', draw); health.addEventListener('change', draw); draw();
  }

  function renderThreatTask() {
    clearLeft(); clearRight();
    const presets = [['24h', 'Last 24 hours'], ['7d', 'Last 7 days'], ['30d', 'Last 30 days'], ['custom', 'Custom dates']];
    const preset = el('select', 'ai-assistant-select'); presets.forEach(([value, label]) => { const option = el('option', '', label); option.value = value; preset.append(option); }); preset.value = '7d';
    const from = el('input', 'ai-assistant-input'); from.type = 'date';
    const to = el('input', 'ai-assistant-input'); to.type = 'date';
    const now = new Date(); const today = now.toISOString().slice(0, 10); to.value = today; from.value = new Date(now.getTime() - 6 * 86400000).toISOString().slice(0, 10);
    const endpoint = el('select', 'ai-assistant-select'); endpoint.append(el('option', '', 'All endpoints')).lastChild.value = 'All';
    data.endpoints.forEach((item) => { const option = el('option', '', item.hostname); option.value = item.id; endpoint.append(option); });
    left.append(el('h3', 'ai-assistant-panel-title', 'Period & scope'), el('label', 'ai-assistant-label', 'Period'), preset, el('label', 'ai-assistant-label', 'From'), from, el('label', 'ai-assistant-label', 'To'), to, el('label', 'ai-assistant-label', 'Endpoints'), endpoint);
    const action = el('button', 'ai-assistant-submit', 'Summarise Activity'); action.type = 'button';
    action.addEventListener('click', () => {
      let fromDate; let toDate;
      if (preset.value === 'custom') { fromDate = new Date(`${from.value}T00:00:00`); toDate = new Date(`${to.value}T23:59:59.999`); }
      else { const days = preset.value === '24h' ? 1 : preset.value === '30d' ? 30 : 7; toDate = new Date(); fromDate = new Date(toDate.getTime() - days * 86400000); }
      if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime()) || fromDate > toDate) { setError(right, 'Choose a valid start and end date.', null); return; }
      if (toDate.getTime() - fromDate.getTime() > 92 * 86400000) { setError(right, 'Choose a period of 92 days or less.', null); return; }
      const params = { from: fromDate.toISOString(), to: toDate.toISOString(), endpointIds: endpoint.value === 'All' ? [] : [endpoint.value] };
      runTask('threat-summary', `${from.value}:${to.value}:${endpoint.value}`, params, 'Recorded activity', { period: params, counts: { alerts: 2, events: 3 } });
    });
    right.append(action);
  }

  function renderQuarantineTask() {
    clearLeft(); clearRight();
    const search = el('input', 'ai-assistant-input'); search.type = 'search'; search.placeholder = 'ID, file or endpoint';
    const status = el('select', 'ai-assistant-select'); ['All', 'Request Restore', 'Quarantine'].forEach((value) => { const option = el('option', '', value === 'All' ? 'All statuses' : value); option.value = value; status.append(option); });
    left.append(el('h3', 'ai-assistant-panel-title', 'Quarantine records'), search, status);
    const list = el('div', 'ai-assistant-record-list'); left.append(list);
    function draw() {
      clearNode(list);
      const query = search.value.trim().toLowerCase();
      const visible = data.quarantine.filter((item) => (status.value === 'All' || item.status === status.value) && (!query || [item.id, item.file, item.endpoint].some((value) => String(value).toLowerCase().includes(query))));
      if (visible.length === 0) { list.append(el('p', 'ai-assistant-empty', 'No quarantine records match your filters.')); return; }
      visible.forEach((item) => {
        const button = el('button', 'ai-assistant-record-button'); button.type = 'button';
        button.append(el('strong', '', item.id), el('span', 'ai-assistant-record-title', item.file), el('small', '', `${item.endpoint} · ${item.status}`));
        button.addEventListener('click', () => {
          clearRight(); right.append(renderRecorded('Recorded quarantine evidence', item));
          const action = el('button', 'ai-assistant-submit', 'Get Guidance'); action.type = 'button';
          action.addEventListener('click', () => runTask('quarantine-guidance', item.id, { quarantineId: item.id }, 'Recorded quarantine evidence', item));
          right.append(action);
        });
        list.append(button);
      });
    }
    search.addEventListener('input', draw); status.addEventListener('change', draw); draw();
  }

  function renderTask() {
    if (activeTask === 'explain-alert') renderAlertTask();
    else if (activeTask === 'endpoint-insights') renderEndpointTask();
    else if (activeTask === 'threat-summary') renderThreatTask();
    else renderQuarantineTask();
  }

  TASKS.forEach((task) => {
    const button = el('button', 'ai-assistant-tab', task.label); button.type = 'button'; button.setAttribute('role', 'tab'); button.dataset.task = task.key;
    button.setAttribute('aria-selected', String(task.key === activeTask));
    button.addEventListener('click', () => { activeTask = task.key; tabs.querySelectorAll('button').forEach((item) => item.setAttribute('aria-selected', String(item.dataset.task === activeTask))); renderTask(); });
    tabs.append(button);
  });

  async function loadData() {
    try {
      const result = await fetchJson(API.data, { method: 'GET' }, accessToken);
      data = { alerts: Array.isArray(result.alerts) ? result.alerts : [], endpoints: Array.isArray(result.endpoints) ? result.endpoints : [], quarantine: Array.isArray(result.quarantine) ? result.quarantine : [] };
      renderTask();
    } catch (error) {
      clearLeft(); clearRight();
      setError(right, error instanceof Error ? error.message : 'Could not load assistant records.', () => loadData());
    }
  }

  void loadData();

  return () => {
    controller.abort();
    clearNode(root);
    root.className = '';
  };
}
