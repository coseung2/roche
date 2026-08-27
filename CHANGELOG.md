# Changelog

## 2026-08-28 — DevSpace browser-workstation reset

- Reframed Roche as a ChatGPT browser-extension workstation backed by DevSpace.
- Made DevSpace the sole source of truth for workspace/task/worker/process execution, orchestration, persistence, and recovery.
- Removed the Rust/egui/WebView2 desktop application and its native runtime, browser-host, persistence, tunnel, performance, and account-pool code from the active repository tree.
- Kept the MV3 side-panel extension as the product UI foundation.
- Documented Chat On Steroids as an MIT-licensed browser-layer reference, while replacing its PC-bound local executor/broker role with DevSpace.
- Defined cross-device continuation as a core acceptance requirement.
