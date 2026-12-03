// This file mounts the plain-JavaScript assistant UI inside the React page.
// It sends record IDs to the Node API; real dashboard data should replace demo data later.
import './assistant.css';

const TASKS = [
  ['explain-alert', 'Explain Security Alert'],
  ['endpoint-insights', 'Endpoint Security Insights'],
  ['threat-summary', 'Threat Activity Summary'],
  ['quarantine-guidance', 'Quarantine & Restoration Guidance'],
];

// Escape labels before inserting them into HTML; generated answers use textContent instead.
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

export function mountAiAssistant(root, accessToken) {
  let records = { alerts: [], endpoints: [], quarantine: [] };
  let activeTask = TASKS[0][0];
  const controller = new AbortController();
  const { signal } = controller;

  root.innerHTML = `<section class="ai-assistant-shell" aria-label="AI Security Assistant">
    <div class="ai-assistant-intro"><div><h2>AI Security Assistant</h2><p>Evidence-based decision support. The assistant cannot change alerts, endpoints, or quarantine state.</p></div><span class="ai-assistant-demo-badge">Demo data</span></div>
    <div class="ai-assistant-tabs" role="tablist" aria-label="Assistant workflows"></div>
    <div class="ai-assistant-workspace"><form class="ai-assistant-form"><label class="ai-assistant-label" for="ai-assistant-record">Select a record</label><select class="ai-assistant-select" id="ai-assistant-record"></select><div class="ai-assistant-dates"><label>From <input class="ai-assistant-input" type="date" name="from"></label><label>To <input class="ai-assistant-input" type="date" name="to"></label></div><button class="ai-assistant-submit" type="submit">Generate analysis</button></form><div class="ai-assistant-output" aria-live="polite">Loading demo records…</div></div>
  </section>`;

  const tabs = root.querySelector('.ai-assistant-tabs');
  const form = root.querySelector('.ai-assistant-form');
  const select = root.querySelector('#ai-assistant-record');
  const output = root.querySelector('.ai-assistant-output');
  const submit = root.querySelector('.ai-assistant-submit');
  tabs.innerHTML = TASKS.map(([key, title]) => `<button type="button" class="ai-assistant-tab" role="tab" aria-selected="${key === activeTask}" data-task="${key}">${escapeHtml(title)}</button>`).join('');

  function currentRecords() {
    if (activeTask === 'explain-alert') return records.alerts;
    if (activeTask === 'endpoint-insights') return records.endpoints;
    if (activeTask === 'quarantine-guidance') return records.quarantine;
    return [];
  }

  function updateOptions() {
    const list = currentRecords();
    select.disabled = list.length === 0;
    select.innerHTML = list.length
      ? list.map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.id)} — ${escapeHtml(item.title || item.hostname || item.file || '')}</option>`).join('')
      : '<option value="">All endpoints / date range</option>';
    tabs.querySelectorAll('button').forEach((button) => {
      button.setAttribute('aria-selected', String(button.dataset.task === activeTask));
    });
  }

  function handleTabClick(event) {
    const button = event.target.closest('[data-task]');
    if (!button) return;
    activeTask = button.dataset.task;
    updateOptions();
    output.textContent = 'Select the records or period, then generate an analysis.';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const selectedId = select.value;
    const formData = new FormData(form);
    const input = activeTask === 'explain-alert' ? { alertId: selectedId }
      : activeTask === 'endpoint-insights' ? { endpointIds: [selectedId] }
        : activeTask === 'quarantine-guidance' ? { quarantineId: selectedId }
          : { from: formData.get('from'), to: formData.get('to'), endpointIds: [] };

    if (activeTask === 'threat-summary' && (!input.from || !input.to)) {
      output.textContent = 'Choose both dates first.';
      return;
    }
    if (activeTask !== 'threat-summary' && !selectedId) {
      output.textContent = 'No matching demo record is available.';
      return;
    }

    submit.disabled = true;
    output.textContent = 'Analysing recorded demo data…';
    try {
      const response = await fetch(`/api/ai/${activeTask}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify(input),
        signal,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Analysis request failed.');
      // Plain text keeps model output from being treated as executable markup.
      output.textContent = result.answer;
    } catch (error) {
      if (error.name !== 'AbortError') {
        output.textContent = error instanceof Error ? error.message : 'Assistant request failed.';
      }
    } finally {
      if (!signal.aborted) submit.disabled = false;
    }
  }

  tabs.addEventListener('click', handleTabClick);
  form.addEventListener('submit', handleSubmit);

  void fetch('/api/ai/data', { headers: { Authorization: `Bearer ${accessToken}` }, signal })
    .then(async (response) => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not load records.');
      return result;
    })
    .then((result) => {
      records = result;
      updateOptions();
      output.textContent = 'Select the records or period, then generate an analysis.';
    })
    .catch((error) => {
      if (error.name !== 'AbortError') output.textContent = error.message || 'Could not load assistant records.';
    });

  // React calls this when the page unmounts so listeners and requests do not linger.
  return () => {
    controller.abort();
    tabs.removeEventListener('click', handleTabClick);
    form.removeEventListener('submit', handleSubmit);
  };
}
