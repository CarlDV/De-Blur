(async () => {
  const fetchState = async () => {
    try {
      const values = await chrome.storage.local.get(['active', 'perf', 'boost']);
      return {
        deblur: values.active !== false,
        speedup: values.perf === true,
        extreme: values.boost === true
      };
    } catch (e) {
      return { deblur: true, speedup: false, extreme: false };
    }
  };

  const applyState = (configuration) => {
    const root = document.documentElement;
    if (configuration.deblur) {
      root.setAttribute('data-noblur-active', 'true');
    } else {
      root.removeAttribute('data-noblur-active');
    }
    if (configuration.speedup) {
      root.setAttribute('data-perf-active', 'true');
    } else {
      root.removeAttribute('data-perf-active');
    }
    if (configuration.extreme) {
      root.setAttribute('data-boost-active', 'true');
    } else {
      root.removeAttribute('data-boost-active');
    }
  };

  try {
    const config = await fetchState();
    applyState(config);

    const targetNodes = new MutationObserver(async () => {
      const fresh = await fetchState();
      const root = document.documentElement;
      const deblurSet = root.hasAttribute('data-noblur-active');
      const speedupSet = root.hasAttribute('data-perf-active');
      const extremeSet = root.hasAttribute('data-boost-active');
      
      if (fresh.deblur !== deblurSet || fresh.speedup !== speedupSet || fresh.extreme !== extremeSet) {
        applyState(fresh);
      }
    });
    targetNodes.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-noblur-active', 'data-perf-active', 'data-boost-active']
    });

    chrome.storage.onChanged.addListener((mutations) => {
      const nextConfig = {};
      const root = document.documentElement;
      
      if (mutations.active) {
        nextConfig.deblur = mutations.active.newValue !== false;
      } else {
        nextConfig.deblur = root.hasAttribute('data-noblur-active');
      }
      
      if (mutations.perf) {
        nextConfig.speedup = mutations.perf.newValue === true;
      } else {
        nextConfig.speedup = root.hasAttribute('data-perf-active');
      }
      
      if (mutations.boost) {
        nextConfig.extreme = mutations.boost.newValue === true;
      } else {
        nextConfig.extreme = root.hasAttribute('data-boost-active');
      }
      
      applyState(nextConfig);
    });
  } catch (e) {}
})();
