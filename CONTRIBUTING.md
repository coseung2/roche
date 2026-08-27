# Contributing to Roche

Roche is a browser-extension development workstation backed by DevSpace.

## Architecture rule

Keep the authority split intact:

- Browser extension: presentation, browser-local attribution, user controls.
- DevSpace: workspace, tasks, workers, processes, execution, persistence, orchestration, recovery.

Do not add a native Roche execution runtime or duplicate durable DevSpace state in the extension.

## Development

The extension currently has no build step.

```bash
node browser-extension/check.mjs
```

For browser changes, verify the MV3 manifest, side-panel startup, minimal permissions, explicit DevSpace actions, fail-closed identity-sensitive actions, and no silent replay on reconnect.

## Pull requests

Describe which layer owns the new behavior, protocol/state additions, reconnect/idempotency behavior, security/permission changes, and verification.

If code is copied from an MIT-licensed upstream such as `totec448-spec/chat-on-steroids`, preserve required copyright/license notice and record the source.
