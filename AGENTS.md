# Roche repository instructions

## Product invariant

Roche is a **ChatGPT browser-extension development workstation backed by DevSpace**.

- ChatGPT remains the primary browser chat surface.
- The Roche Chromium/Whale extension owns presentation and browser integration only.
- **DevSpace is the source of truth** for workspaces, tasks, workers, processes, execution state, durable history, recovery, and orchestration.
- Closing the extension, closing a ChatGPT tab, changing computers, or turning off the user's development PC must not terminate DevSpace work.
- The production architecture must not require a local Roche desktop process, Rust runtime, WebView2 host, local Codex supervisor, or local orchestration database.

Do not reintroduce the removed Rust/egui/WebView2 desktop architecture. Do not add `Cargo.toml`, `src/` Rust application code, a native Roche process, or a local execution authority unless the user explicitly changes the product direction.

## Browser extension boundary

The extension may provide ChatGPT conversation attribution, worker/task panes, terminal/process panes, browser turn observations, review/input/cancel/resume controls, Compact & Resume UX, worker revival UX, and a thin transport adapter to DevSpace.

The extension must not become a second orchestrator. It must not own durable Task/Worker state, schedule workers, run shell commands itself, duplicate DevSpace persistence, or infer execution truth from DOM text.

Browser DOM/Fiber observation is allowed only for browser facts DevSpace cannot know directly, such as current ChatGPT conversation identity or whether a browser turn visibly settled. Keep that code behind a narrow adapter and fail closed when attribution is ambiguous. Do not use browser scraping as the backend protocol.

Never copy or export ChatGPT cookies, session storage, workspace grants, or account credentials. Do not bypass ChatGPT login, developer-mode approval, MCP permissions, rate limits, or user confirmations.

## DevSpace boundary

All execution and orchestration belongs in DevSpace. The extension consumes an explicit versioned worker contract rather than reconstructing state from UI text.

The durable model must support workspace identity, task/worker/process identity, explicit lifecycle states, incremental events or revisioned snapshots, idempotent actions, and reconnect after browser/device loss without replaying submitted work.

Production connectivity must work without the user's original PC. `127.0.0.1` is acceptable for local development only; the product path must use a DevSpace-managed authenticated remote transport or equivalent cloud-reachable surface.

## Chat On Steroids reference

`totec448-spec/chat-on-steroids` is an MIT-licensed architectural reference for the browser layer. Useful patterns include conversation attribution, worker-chat spawn/revival, turn-completion detection, Compact & Resume, and extension UX. Its local Electron executor, local durable broker, local filesystem/shell authority, and PC-bound lifecycle are not the Roche backend model; those responsibilities belong to DevSpace.

If source code is copied rather than independently reimplemented, preserve the upstream MIT license and attribution required by that license.

## Verification

For the current no-build extension, run:

```text
node browser-extension/check.mjs
```
