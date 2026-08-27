# Roche browser extension

This is the browser client for the Roche + DevSpace development workstation.

The extension is deliberately thin: it renders durable DevSpace task/worker/process state, augments ChatGPT with workstation panes, and sends explicit user actions back to DevSpace. It is **not** the execution runtime or durable orchestrator.

## Current prototype

The current no-build Chromium/Whale MV3 side panel provides Main ChatGPT, Worker, and Terminal panes; explicit lifecycle states; split/focus/resize/close controls; a small `window.RocheTransport` boundary; development polling from `/worker.snapshot`; and actions through `/worker.action`.

## Load unpacked

1. Open `chrome://extensions` or `whale://extensions`.
2. Enable **Developer mode**.
3. Choose **Load unpacked**.
4. Select this `browser-extension` directory.
5. Click the extension action to open the side panel.

Run:

```bash
node browser-extension/check.mjs
```

## DevSpace transport

The prototype accepts a loopback endpoint for local development. That is not the production topology. Production Roche must connect to an authenticated DevSpace endpoint that survives the user's original PC going offline. Reopening the extension on another device should restore the same DevSpace task/worker/process graph without resubmitting work.

The transport should evolve into a versioned snapshot + incremental-event/action protocol with stable IDs, revisions/cursors, idempotency, bounded payloads, and explicit reconnect semantics.

## Browser integration direction

Evaluate the proven patterns in `totec448-spec/chat-on-steroids` for ChatGPT conversation attribution, turn-completion evidence, worker conversation creation/revival, Compact & Resume, and fail-closed browser identity. Those browser facts must remain separate from DevSpace execution truth.

## Boundaries

- No local process ownership.
- No shell/filesystem execution inside the extension.
- No durable task/worker state duplicated in `chrome.storage`.
- No ChatGPT cookie/profile/session copying.
- No DOM scraping as the DevSpace protocol.
- No silent replay after ambiguous disconnect.
- No guessed conversation identity for worker-sensitive actions.
