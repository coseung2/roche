# Roche

Roche is a **ChatGPT browser-extension development workstation backed by DevSpace**.

The product goal is to keep using ChatGPT in the browser, add a workstation-style pane UI around it, and move all durable development execution to DevSpace so work can continue from any device even when the original development PC is offline.

## Target architecture

```text
ChatGPT Web
    ↕
Roche browser extension
    ├─ main ChatGPT augmentation
    ├─ worker panes
    ├─ terminal/process panes
    └─ review / input / cancel / resume controls
    ↕ explicit snapshots/events/actions
DevSpace
    ├─ workspace source of truth
    ├─ files and shell
    ├─ durable tasks
    ├─ workers and processes
    ├─ Codex / Web GPT execution
    ├─ orchestration and recovery
    └─ authenticated remote connectivity
```

**DevSpace is the execution and state authority.** The extension is a presentation and browser-integration client. Closing the extension or browser must not terminate running work.

## Product direction

Roche is effectively the Chat On Steroids browser-workstation idea with a cloud-capable DevSpace backend instead of a PC-bound local executor.

The MIT-licensed `totec448-spec/chat-on-steroids` project is a useful reference for ChatGPT conversation attribution, browser-side turn completion detection, worker ChatGPT creation/revival, Compact & Resume semantics, and extension-side worker UX.

Roche intentionally differs in the backend boundary: no local Electron execution authority, no local Rust/egui/WebView2 workstation, no local durable worker broker, and no requirement that the user's original PC remain on. Those responsibilities belong to DevSpace.

## Repository layout

```text
browser-extension/   Chromium/Whale MV3 workstation client
docs/                current architecture, protocol, status, and decisions
.github/             project automation and issue templates
```

The old Rust desktop implementation has been removed rather than retained as a legacy runtime. Git history remains available if an old implementation detail is ever needed.

## Browser extension

The current extension is a no-build MV3 side-panel prototype. It renders Main ChatGPT, Worker, and Terminal panes and exposes a thin `RocheTransport` boundary.

For local development it can talk to DevSpace-compatible endpoints:

- `GET /worker.snapshot`
- `POST /worker.action`

Loopback is development-only. The production transport must be authenticated and remotely reachable so the same durable DevSpace state can be resumed from another browser/device.

Load unpacked:

1. Open `chrome://extensions` or `whale://extensions`.
2. Enable Developer mode.
3. Choose **Load unpacked**.
4. Select `browser-extension/`.
5. Open the Roche side panel.

Validate:

```bash
node browser-extension/check.mjs
```

## Design rules

1. DevSpace is the source of truth for tasks, workers, processes, results, recovery, and orchestration.
2. Browser lifecycle is not worker lifecycle.
3. Reconnect must never silently replay uncertain work.
4. ChatGPT conversation attribution must fail closed rather than guess.
5. DOM/Fiber observation may establish browser facts but never execution truth.
6. Do not copy cookies, browser profiles, developer-mode grants, or account credentials.
7. Keep the extension thin; execution and orchestration stay in DevSpace.

See [`docs/PROJECT_STATUS.md`](docs/PROJECT_STATUS.md) and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
