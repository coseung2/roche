# Roche project status

Last updated: 2026-08-28

## Current product

Roche is now a **ChatGPT browser-extension workstation backed by DevSpace**. The previous Rust/egui/WebView2 desktop application is not part of the target architecture and has been removed from the active repository tree rather than maintained as a legacy runtime.

## Source of truth

DevSpace owns workspace state, files/shell execution, tasks, workers/child workers, process lifetime, durable results/events, recovery after browser/device loss, and orchestration lifecycle. The browser extension owns browser-facing presentation and integration only.

## Implemented

- [x] Chromium/Whale MV3 extension
- [x] side-panel workstation shell
- [x] Main ChatGPT, Worker, and Terminal panes
- [x] split/focus/resize/close prototype controls
- [x] working / input-required / needs-review / completed / failed / cancelled visual states
- [x] thin `window.RocheTransport` boundary
- [x] development snapshot polling
- [x] explicit send input / resume / approve / cancel actions
- [x] deterministic no-build extension check
- [x] development `GET /worker.snapshot`
- [x] development `POST /worker.action`

The loopback transport is a local development fixture, not the final connectivity model.

## Target architecture

```text
ChatGPT Web
    ↕
Roche Extension
    ├─ conversation attribution
    ├─ worker/task panes
    ├─ terminal/process panes
    ├─ browser turn observations
    └─ explicit user controls
    ↕
Authenticated DevSpace transport
    ↕
DevSpace
    ├─ durable workspace/task/worker state
    ├─ execution and processes
    ├─ Codex/Web-GPT worker routing
    ├─ orchestration
    └─ recovery
```

A browser view can disappear without affecting execution. Reopening Roche from another computer must reconstruct the UI from DevSpace state without replaying work.

## Chat On Steroids reference

Evaluate/adapt these browser-side mechanisms from `totec448-spec/chat-on-steroids`: exact ChatGPT conversation attribution, worker conversation creation, sleeping/revivable workers, turn-completion detection, Compact & Resume ownership transfer, fail-closed worker identity, and browser command delivery deadlines/no silent retry.

Do not import its PC-bound backend topology. In Roche, DevSpace replaces its Electron/local-executor/local-broker role.

## Next implementation order

1. Define DevSpace Worker Protocol v1: versioned snapshot/event/action contract, stable IDs, monotonic revisions, idempotency, reconnect semantics.
2. Add authenticated remote transport so production no longer depends on `127.0.0.1`.
3. Build ChatGPT browser adapter for conversation attribution and turn-state evidence.
4. Implement worker conversation spawn/detach/sleep/revive with DevSpace as lifecycle authority.
5. Build multi-worker/nested-worker pane graph and process panes.
6. Replace normal polling with cursor/revision based incremental events.
7. Complete explicit input/review gates.
8. Add Compact & Resume while preserving durable DevSpace worker identity.
9. Add cross-device recovery tests: browser A closes, DevSpace continues, browser B restores exact state with no duplicate execution.
10. Security hardening: scoped auth, revocation, origin policy, audit trail, payload bounds, zero credential copying.

## Removed architecture

Removed product components: Rust/egui desktop workstation, local Roche `codex app-server` ownership, WebView2 browser host/pool, Rust orchestration persistence, local desktop tunnel supervisor, native performance fixtures, and local desktop account pool. Git history is sufficient if an old implementation detail must be consulted.

## Acceptance target

Start a development task from computer A, let DevSpace continue execution, turn computer A off, open ChatGPT with Roche on computer B, recover the same task/worker/process graph without duplicate execution, and continue input/review/cancel/revival from computer B.
