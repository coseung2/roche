(() => {
  const labels = {
    working: 'WORKING',
    input_required: 'INPUT REQUIRED',
    review: 'NEEDS REVIEW',
    completed: 'COMPLETED',
    failed: 'FAILED',
    cancelled: 'CANCELLED',
    disconnected: 'DISCONNECTED',
  };
  const phases = [
    { status:'working', statusMessage:'Mock worker is streaming events', progress:42, event:'worker.started', terminal:'$ devspace worker --task t-2048\n> process started; streaming snapshot' },
    { status:'input_required', statusMessage:'Worker is waiting for a user response', progress:58, event:'task.input_required', terminal:'> checkpoint reached\n? input required: approve the next step' },
    { status:'review', statusMessage:'Work is complete and waiting for approval', progress:86, event:'task.needs_review', terminal:'> changes ready for review\n> completion is gated by approval' },
    { status:'completed', statusMessage:'Task completed', progress:100, event:'task.completed', terminal:'> task completed successfully\n$ exit 0' },
    { status:'failed', statusMessage:'Worker failed; retry is available in DevSpace', progress:64, event:'task.failed', terminal:'! worker exited with code 1\n> retry is owned by DevSpace' },
    { status:'cancelled', statusMessage:'Task cancellation acknowledged', progress:31, event:'task.cancelled', terminal:'> cancellation acknowledged\n$ exit 130' },
  ];
  const state = {
    phase: 0,
    endpoint: '',
    connected: true,
    focused: false,
    resized: false,
    panes: { chat:true, worker:true, terminal:true },
    tasks: [],
    currentTask: null,
    pollTimer: null,
  };
  const $ = (id) => document.getElementById(id);
  const paneRoot = $('panes');
  const storage = globalThis.chrome?.storage?.local ?? {
    async get(key) {
      const value = globalThis.localStorage?.getItem(key);
      return value ? { [key]: value } : {};
    },
    async set(values) {
      for (const [key, value] of Object.entries(values)) globalThis.localStorage?.setItem(key, String(value));
    },
  };

  function toast(message) {
    const node = $('toast');
    node.textContent = message;
    node.classList.add('show');
    setTimeout(() => node.classList.remove('show'), 1800);
  }

  function isReview(task) {
    return task?.status === 'input_required' && /review|approve/i.test(task.statusMessage || '');
  }

  function currentView() {
    if (!state.connected) return {
      status:'disconnected',
      statusMessage:'DevSpace endpoint is unavailable',
      progress:0,
      event:'transport.disconnected',
      terminal:'! disconnected from DevSpace\n> check the configured endpoint and reconnect',
    };
    if (!state.endpoint) return phases[state.phase];
    const task = state.currentTask;
    if (!task) return {
      status:'working',
      statusMessage:'Connected; no tasks have been created yet',
      progress:0,
      event:'snapshot.empty',
      terminal:'$ connected to DevSpace\n> waiting for task snapshots',
    };
    const status = isReview(task) ? 'review' : task.status;
    const process = task.process || {};
    const resultText = task.result?.content?.find?.((block) => block.type === 'text')?.text;
    const terminal = process.output || resultText || `> ${task.operation || 'worker'}\n> ${task.statusMessage || task.status}`;
    const progress = task.status === 'completed' ? 100 : task.status === 'working' ? 50 : task.status === 'input_required' ? 75 : 0;
    return {
      ...task,
      status,
      statusMessage: task.statusMessage || `Task ${task.status}`,
      progress,
      event:`task.${task.status}`,
      terminal,
    };
  }

  function render() {
    const phase = currentView();
    $('state-badge').textContent = labels[phase.status] || String(phase.status).toUpperCase();
    $('state-badge').className = `badge ${phase.status}`;
    $('state-message').textContent = phase.statusMessage;
    $('worker-status').textContent = (labels[phase.status] || phase.status).replace('NEEDS REVIEW','Needs review').replace('INPUT REQUIRED','Input required');
    $('worker-status').className = `state-chip ${phase.status}`;
    $('task-status').textContent = phase.status === 'working' ? 'running' : phase.status;
    $('progress').textContent = `${phase.progress}%`;
    $('chat-detail').textContent = phase.statusMessage;
    $('worker-name').textContent = phase.agentId || 'DevSpace worker';
    $('task-id').textContent = `task: ${phase.taskId || 'mock'}`;
    $('runtime').textContent = phase.operation || 'command';
    $('process-id').textContent = `session ${phase.process?.sessionId ?? '—'}`;
    $('input-action').textContent = phase.status === 'review' ? 'Approve' : 'Resume';
    const event = document.createElement('div');
    event.className = 'event';
    const time = document.createElement('time');
    time.textContent = 'now';
    event.append(time, document.createTextNode(phase.event));
    $('event-log').replaceChildren(event);
    $('terminal-output').textContent = phase.terminal;
    $('connection-label').textContent = state.connected ? (state.endpoint ? 'Connected' : 'Mock mode') : 'Disconnected';
    $('connection-dot').classList.toggle('offline', !state.connected);
    paneRoot.classList.toggle('focused', state.focused);
    paneRoot.classList.toggle('resizing', state.resized);
    document.querySelectorAll('.pane').forEach((pane) => {
      pane.classList.toggle('hidden', !state.panes[pane.dataset.pane]);
      pane.classList.toggle('focused-pane', pane.dataset.pane === 'worker');
    });
  }

  function baseEndpoint(endpoint = state.endpoint) {
    return endpoint.trim().replace(/\/$/, '');
  }

  async function fetchSnapshot(endpoint = state.endpoint) {
    const response = await fetch(`${baseEndpoint(endpoint)}/worker.snapshot`, { cache:'no-store' });
    if (!response.ok) throw new Error(`snapshot ${response.status}`);
    return response.json();
  }

  async function applySnapshot(snapshot) {
    state.connected = snapshot.connected !== false;
    state.tasks = Array.isArray(snapshot.tasks) ? snapshot.tasks : [];
    const currentId = state.currentTask?.taskId;
    state.currentTask = state.tasks.find((task) => task.taskId === currentId) || state.tasks[0] || null;
    render();
  }

  async function poll() {
    if (!state.endpoint) return;
    try {
      await applySnapshot(await fetchSnapshot());
    } catch (error) {
      state.connected = false;
      render();
    }
  }

  function startPolling() {
    if (state.pollTimer) clearInterval(state.pollTimer);
    state.pollTimer = state.endpoint ? setInterval(poll, 1500) : null;
  }

  async function connect() {
    state.endpoint = baseEndpoint($('endpoint').value);
    if (!state.endpoint) {
      state.connected = true;
      state.tasks = [];
      state.currentTask = null;
      startPolling();
      render();
      toast('Mock mode enabled');
      return;
    }
    try {
      await applySnapshot(await fetchSnapshot());
      await storage.set({ devspaceEndpoint: state.endpoint });
      startPolling();
      toast('Connected to DevSpace');
    } catch (error) {
      state.connected = false;
      render();
      toast(error instanceof Error ? error.message : 'Connection failed');
    }
  }

  async function sendAction(action, input) {
    if (!state.endpoint || !state.currentTask) {
      toast('Connect to a task first');
      return;
    }
    const response = await fetch(`${baseEndpoint()}/worker.action`, {
      method:'POST',
      headers:{ 'content-type':'application/json' },
      body:JSON.stringify({ action, taskId:state.currentTask.taskId, input }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || `action ${response.status}`);
    await poll();
  }

  function cycle() {
    state.connected = true;
    state.phase = (state.phase + 1) % phases.length;
    render();
    toast(`Demo: ${labels[phases[state.phase].status]}`);
  }

  document.querySelectorAll('[data-action]').forEach((button) => button.addEventListener('click', () => {
    const action = button.dataset.action;
    if (action === 'split') state.focused = false;
    if (action === 'focus') state.focused = true;
    if (action === 'resize') state.resized = !state.resized;
    if (action === 'close') state.panes.worker = false;
    render();
    toast(`${action[0].toUpperCase()}${action.slice(1)} applied`);
  }));
  document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => {
    state.panes[button.dataset.close] = false;
    render();
    toast('Pane closed');
  }));
  $('demo-cycle').addEventListener('click', cycle);
  $('connect').addEventListener('click', connect);
  $('input-action').addEventListener('click', async () => {
    try {
      await sendAction(isReview(state.currentTask) ? 'approve' : 'resume', 'approved from Roche Workstation');
      toast('Task resumed');
    } catch (error) { toast(error.message); }
  });
  $('cancel-action').addEventListener('click', async () => {
    try { await sendAction('cancel'); toast('Cancellation requested'); } catch (error) { toast(error.message); }
  });
  $('send-chat').addEventListener('click', async () => {
    const input = $('chat-input');
    if (!input.value.trim()) return;
    try {
      await sendAction('send_input', input.value.trim());
      input.value = '';
      toast('Input sent to DevSpace');
    } catch (error) { toast(error.message); }
  });
  $('chat-input').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') $('send-chat').click();
  });

  window.RocheTransport = {
    snapshot: () => ({ ...state, panes:{ ...state.panes }, pollTimer:undefined }),
    subscribe: (onEvent) => {
      const id = setInterval(async () => {
        const snapshot = state.endpoint ? await fetchSnapshot().catch(() => ({ connected:false, tasks:[] })) : { connected:true, tasks:[phases[state.phase]] };
        onEvent({ type:'snapshot', data:snapshot });
      }, 1500);
      return () => clearInterval(id);
    },
    fetchSnapshot,
    sendAction,
  };

  storage.get('devspaceEndpoint').then(({ devspaceEndpoint }) => {
    if (typeof devspaceEndpoint === 'string' && devspaceEndpoint) {
      $('endpoint').value = devspaceEndpoint;
      state.endpoint = baseEndpoint(devspaceEndpoint);
      connect();
    } else {
      render();
    }
  });
})();
