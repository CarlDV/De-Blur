(function() {
  const isEnabled = () => document.documentElement && document.documentElement.getAttribute('data-noblur-active') === 'true';
  const isPerfEnabled = () => document.documentElement && document.documentElement.getAttribute('data-perf-active') === 'true';

  const originalAttachShadow = Element.prototype.attachShadow;
  Element.prototype.attachShadow = function(options) {
    const shadowRoot = originalAttachShadow.call(this, options);
    try {
      const style = document.createElement('style');
      style.textContent = `
        :host-context(html[data-noblur-active="true"]) * {
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
        }
        :host-context(html[data-perf-active="true"]) *,
        :host-context(html[data-perf-active="true"]) *::before,
        :host-context(html[data-perf-active="true"]) *::after {
          animation: none !important;
          transition: none !important;
          box-shadow: none !important;
          text-shadow: none !important;
        }
      `;
      shadowRoot.appendChild(style);
      const observer = new MutationObserver(() => {
        if (!style.parentNode) {
          shadowRoot.appendChild(style);
        }
      });
      observer.observe(shadowRoot, { childList: true });
    } catch (e) {}
    return shadowRoot;
  };

  const originalSetAttribute = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function(name, value) {
    if (name.toLowerCase() === 'style' && isEnabled() && typeof value === 'string') {
      value = value.replace(/backdrop-filter\s*:[^;]+(;|$)/gi, '');
      value = value.replace(/-webkit-backdrop-filter\s*:[^;]+(;|$)/gi, '');
    }
    originalSetAttribute.call(this, name, value);
  };

  const originalSetProperty = CSSStyleDeclaration.prototype.setProperty;
  CSSStyleDeclaration.prototype.setProperty = function(property, value, priority) {
    if ((property === 'backdrop-filter' || property === '-webkit-backdrop-filter') && isEnabled()) {
      value = 'none';
    }
    originalSetProperty.call(this, property, value, priority);
  };

  const descriptor = Object.getOwnPropertyDescriptor(CSSStyleDeclaration.prototype, 'backdropFilter');
  if (descriptor && descriptor.set) {
    Object.defineProperty(CSSStyleDeclaration.prototype, 'backdropFilter', {
      set(value) {
        if (isEnabled()) value = 'none';
        descriptor.set.call(this, value);
      },
      get() {
        return descriptor.get.call(this);
      },
      configurable: true,
      enumerable: true
    });
  }

  const webkitDescriptor = Object.getOwnPropertyDescriptor(CSSStyleDeclaration.prototype, 'webkitBackdropFilter');
  if (webkitDescriptor && webkitDescriptor.set) {
    Object.defineProperty(CSSStyleDeclaration.prototype, 'webkitBackdropFilter', {
      set(value) {
        if (isEnabled()) value = 'none';
        webkitDescriptor.set.call(this, value);
      },
      get() {
        return webkitDescriptor.get.call(this);
      },
      configurable: true,
      enumerable: true
    });
  }

  const originalCanPlayType = HTMLMediaElement.prototype.canPlayType;
  HTMLMediaElement.prototype.canPlayType = function(type) {
    if (isPerfEnabled() && type && (type.includes('vp9') || type.includes('vp09') || type.includes('av01') || type.includes('av1'))) {
      return '';
    }
    return originalCanPlayType.call(this, type);
  };

  if (window.MediaSource && MediaSource.isTypeSupported) {
    const originalIsTypeSupported = MediaSource.isTypeSupported;
    MediaSource.isTypeSupported = function(type) {
      if (isPerfEnabled() && type && (type.includes('vp9') || type.includes('vp09') || type.includes('av01') || type.includes('av1'))) {
        return false;
      }
      return originalIsTypeSupported.call(this, type);
    };
  }

  if (navigator.mediaCapabilities && navigator.mediaCapabilities.decodingInfo) {
    const originalDecodingInfo = navigator.mediaCapabilities.decodingInfo;
    navigator.mediaCapabilities.decodingInfo = function(configuration) {
      if (isPerfEnabled() && configuration && configuration.video) {
        const ct = configuration.video.contentType;
        if (ct && (ct.includes('vp9') || ct.includes('vp09') || ct.includes('av01') || ct.includes('av1'))) {
          return Promise.resolve({ supported: false, smooth: false, powerEfficient: false });
        }
        const h = configuration.video.height || 0;
        if (h > 720) {
          return originalDecodingInfo.call(this, configuration).then(result => ({
            ...result,
            smooth: false,
            powerEfficient: false
          }));
        }
      }
      return originalDecodingInfo.call(this, configuration);
    };
  }

  const capYouTubeQuality = () => {
    if (!isPerfEnabled()) return;
    if (!location.hostname.includes('youtube.com')) return;

    const vid = document.querySelector('video');
    if (!vid) return;

    const player = document.getElementById('movie_player');
    if (!player || !player.setPlaybackQualityRange) return;

    const current = player.getPlaybackQuality ? player.getPlaybackQuality() : '';
    const dominated = ['hd2160', 'hd1440', 'hd1080', 'hd1080p60', 'hd1440p60', 'hd2160p60'];
    if (dominated.includes(current)) {
      try {
        player.setPlaybackQualityRange('small', 'hd720');
      } catch (e) {}
    }
  };

  if (location.hostname.includes('youtube.com')) {
    let attempts = 0;
    const poller = setInterval(() => {
      attempts++;
      capYouTubeQuality();
      if (attempts > 30) clearInterval(poller);
    }, 1000);

    const navObserver = new MutationObserver(() => {
      setTimeout(capYouTubeQuality, 2000);
    });
    navObserver.observe(document.documentElement, { childList: true, subtree: true });
  }
})();

