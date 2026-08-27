# Security

Roche is a browser extension that controls development work executed by DevSpace. The primary security boundary is the **browser ↔ DevSpace authorization and project scope**, not a local desktop process.

## Security invariants

- DevSpace execution must be authenticated and scoped to an authorized workspace/project.
- The browser extension must not receive unrestricted host shell/filesystem authority.
- Never copy ChatGPT cookies, browser profiles, session storage, workspace grants, or account credentials between machines/accounts.
- Browser conversation identity used for worker-sensitive actions must be proven or fail closed.
- Reconnect after network/browser loss must never silently replay work with an uncertain prior submission outcome.
- Snapshot/event/result payloads must be bounded.
- Mutation actions must be explicit, attributable, and preferably idempotent.
- Extension permissions and allowed origins should remain minimal.

## Local development

The current prototype allows loopback DevSpace-compatible endpoints. Treat this strictly as a development adapter. Production connectivity must use authenticated remote DevSpace transport so the original development PC is not part of the trust or availability path.

## Reporting

Do not open public issues containing credentials, browser session material, private source code, or exploitable authorization details. Report sensitive security defects privately to the repository owner.
