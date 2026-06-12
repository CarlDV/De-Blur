chrome.runtime.onInstalled.addListener(async () => {
  try {
    const res = await chrome.storage.local.get(['active', 'perf', 'boost']);
    if (res.active === undefined) {
      await chrome.storage.local.set({ active: true });
    }
    if (res.perf === undefined) {
      await chrome.storage.local.set({ perf: false });
    }
    if (res.boost === undefined) {
      await chrome.storage.local.set({ boost: false });
    }
  } catch (e) {}
});
