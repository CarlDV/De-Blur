(async () => {
  const getStates = async () => {
    try {
      const res = await chrome.storage.local.get(['active', 'perf']);
      return {
        active: res.active !== false,
        perf: res.perf === true
      };
    } catch (e) {
      return { active: true, perf: false };
    }
  };

  const updateAttributes = (states) => {
    if (states.active) {
      document.documentElement.setAttribute('data-noblur-active', 'true');
    } else {
      document.documentElement.removeAttribute('data-noblur-active');
    }
    if (states.perf) {
      document.documentElement.setAttribute('data-perf-active', 'true');
    } else {
      document.documentElement.removeAttribute('data-perf-active');
    }
  };

  try {
    const states = await getStates();
    updateAttributes(states);

    const observer = new MutationObserver(async () => {
      const currentStates = await getStates();
      const hasBlur = document.documentElement.hasAttribute('data-noblur-active');
      const hasPerf = document.documentElement.hasAttribute('data-perf-active');
      
      if (currentStates.active !== hasBlur || currentStates.perf !== hasPerf) {
        updateAttributes(currentStates);
      }
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-noblur-active', 'data-perf-active'] });

    chrome.storage.onChanged.addListener((changes) => {
      const updated = {};
      if (changes.active) {
        updated.active = changes.active.newValue !== false;
      } else {
        updated.active = document.documentElement.hasAttribute('data-noblur-active');
      }
      if (changes.perf) {
        updated.perf = changes.perf.newValue === true;
      } else {
        updated.perf = document.documentElement.hasAttribute('data-perf-active');
      }
      updateAttributes(updated);
    });
  } catch (e) {}
})();
