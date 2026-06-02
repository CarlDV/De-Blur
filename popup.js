(async () => {
  const activeToggle = document.getElementById('activeToggle');
  const activeIndicator = document.getElementById('statusIndicator');
  
  const perfToggle = document.getElementById('perfToggle');
  const perfIndicator = document.getElementById('perfIndicator');

  const updateActiveUI = (active) => {
    activeToggle.checked = active;
    if (active) {
      activeIndicator.className = 'status-indicator active';
    } else {
      activeIndicator.className = 'status-indicator inactive';
    }
  };

  const updatePerfUI = (perf) => {
    perfToggle.checked = perf;
    if (perf) {
      perfIndicator.className = 'status-indicator active';
    } else {
      perfIndicator.className = 'status-indicator inactive';
    }
  };

  try {
    const res = await chrome.storage.local.get(['active', 'perf']);
    updateActiveUI(res.active !== false);
    updatePerfUI(res.perf === true);
  } catch (e) {
    updateActiveUI(true);
    updatePerfUI(false);
  }

  activeToggle.addEventListener('change', async () => {
    const active = activeToggle.checked;
    try {
      await chrome.storage.local.set({ active });
      updateActiveUI(active);
    } catch (e) {}
  });

  perfToggle.addEventListener('change', async () => {
    const perf = perfToggle.checked;
    try {
      await chrome.storage.local.set({ perf });
      updatePerfUI(perf);
    } catch (e) {}
  });
})();
