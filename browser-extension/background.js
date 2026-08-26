async function enableActionOpen() {
  await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
}

chrome.runtime.onInstalled.addListener(() => {
  enableActionOpen().catch(() => undefined);
});

chrome.runtime.onStartup.addListener(() => {
  enableActionOpen().catch(() => undefined);
});

enableActionOpen().catch(() => undefined);
