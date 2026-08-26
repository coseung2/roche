# Roche Workstation browser extension

This is a no-build Chromium/Whale-compatible MV3 side-panel client for the DevSpace Tasks worker surface. It renders task, worker, and process snapshots and keeps a small incremental-event transport boundary in `window.RocheTransport`.

## Load unpacked

1. Open `chrome://extensions` in Chrome, or `whale://extensions` in Whale.
2. Enable **Developer mode**.
3. Choose **Load unpacked**.
4. Select this exact folder: `C:\Users\coseung2\Desktop\Projects\roche\browser-extension`.
5. Pin the extension if desired and click its toolbar action; the service worker opens the side panel. The panel starts in deterministic mock mode; use **Run demo cycle** to exercise working, input-required, needs-review, and completed states.

Enter a DevSpace loopback endpoint and choose **Connect**. The panel polls `<endpoint>/worker.snapshot` and sends explicit controls to `<endpoint>/worker.action`; DevSpace remains the source of truth for Tasks and process state. The endpoint is stored with `chrome.storage.local`, and reconnect restores the newest durable task. Only `http://127.0.0.1/*` and `http://localhost/*` are permitted, so a remote DevSpace must be brought to loopback by user-owned tunnel infrastructure.

## Non-goals and boundaries

- No cookies, browser session copying, API keys, or credentials.
- No DOM scraping as the protocol. The extension consumes explicit snapshots/events only.
- No MCP server, task orchestration, worker scheduling, or duplicated durable state.
- No local process ownership; DevSpace owns execution and lifecycle.
- Pane/view preferences are local to this page and are intentionally not persisted.
