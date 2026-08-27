## Summary

Describe the change and which layer owns it: Roche browser extension or DevSpace.

## Architecture

- [ ] DevSpace remains the source of truth for execution and durable state.
- [ ] The extension does not duplicate orchestration or process ownership.
- [ ] Browser identity-sensitive behavior fails closed rather than guessing.
- [ ] Reconnect cannot silently replay uncertain work.

## Verification

- [ ] `node browser-extension/check.mjs`
- [ ] Relevant browser/manual checks completed
- [ ] Permission or protocol changes documented
