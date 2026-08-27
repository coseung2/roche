# Roche architecture

## Purpose

Roche turns ChatGPT into a durable development workstation by combining a thin browser extension with DevSpace-backed execution.

## Authority split

### Roche extension

Owns browser-local facts and presentation: current ChatGPT conversation attribution, browser turn visibility/completion evidence, pane layout, rendering DevSpace state, and explicit user actions. It does not own execution truth.

### DevSpace

Owns durable development truth: workspace/repository identity, task and worker graph, shell/process sessions, worker runtime selection, orchestration/scheduling, results/events, review/input gates, cancellation/recovery, and cross-device continuation.

## Required protocol properties

The extension/DevSpace contract must be explicit and versioned. It must provide stable task/worker/process IDs, monotonic revision or cursor semantics, bounded payloads, idempotent mutation requests, terminal-state clarity, and reconnect without implicit replay.

A minimal state vocabulary is:

```text
queued
working
input_required
needs_review
completed
failed
cancelled
```

Browser detachment is not an execution state.

## Browser-worker lifecycle

A browser-hosted ChatGPT conversation can be associated with a durable DevSpace worker, but the conversation is not the worker's authority. A worker may outlive the browser tab that presents it.

Sleeping/revival semantics from Chat On Steroids are useful, but the durable sleep/revive decision belongs to DevSpace rather than the extension.

## Connectivity

`localhost` is permitted only as a development adapter. Production Roche must reach DevSpace without depending on the original development computer. The transport must authenticate the user/workspace and scope every action to the authorized project/task/worker.

## Security invariants

- Do not copy ChatGPT cookies or browser profiles between devices/accounts.
- Do not expose unrestricted shell/filesystem capability directly to the browser extension.
- Do not infer task success from DOM text.
- Do not silently replay a command or model turn after ambiguous disconnect.
- Fail closed when browser conversation identity cannot be proven.
- Keep event/result payloads bounded.
- Preserve an auditable mapping from browser action to DevSpace mutation.

## Chat On Steroids adaptation boundary

Roche may adopt or port browser-side patterns from `totec448-spec/chat-on-steroids`, subject to MIT attribution when code is copied.

**Keep/adapt:** conversation attribution, turn-settle evidence, worker-chat spawn/revival UX, Compact & Resume mechanics, fail-closed browser identity, command deadlines.

**Replace:** local Electron executor, local files/shell authority, local durable swarm broker, local session store as source of truth, PC-bound lifecycle.

The replacement for all backend authority is DevSpace.
