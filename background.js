chrome.runtime.onInstalled.addListener(async () => {
  try {
    const res = await chrome.storage.local.get(['active', 'perf']);
    if (res.active === undefined) {
      await chrome.storage.local.set({ active: true });
    }
    if (res.perf === undefined) {
      await chrome.storage.local.set({ perf: false });
    }
  } catch (e) {}
});
