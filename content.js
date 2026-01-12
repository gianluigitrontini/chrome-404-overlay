(() => {
    if (window.__chrome404OverlayInstalled) return;
    window.__chrome404OverlayInstalled = true;

    // State
    let config = null;
    let myTabId = null;
    let myWindowId = null;

    // Overlay Element
    const overlay = document.createElement("div");
    overlay.id = "__chrome404_overlay__";
    overlay.style.cssText = `
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: #202124;
    color: #bdc1c6;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    z-index: 2147483647;
    text-align: center;
    padding-top: 15vh;
  `;

    overlay.innerHTML = `
    <section style="max-width: 600px; margin: 0 auto; text-align: left; padding: 0 20px;">
    <div style="display: flex; align-items: center; gap: 1rem; font-size: 24px; margin-bottom: 16px;"><span style="font-size: 3rem;">🦖</span> This site can't be reached</div>
    <div style="font-size: 14px; line-height: 1.6;">
      <div style="margin-bottom: 12px; font-weight: 500;">${window.location.hostname}'s server IP address could not be found.</div>
      <div style="margin-bottom: 24px;">Try:
        <ul style="margin: 8px 0 0 24px; color: #9aa0a6;">
          <li>Checking the connection</li>
          <li>Checking the proxy, firewall, and DNS configuration</li>
          <li>Running Windows Network Diagnostics</li>
        </ul>
      </div>
      <div style="color: #9aa0a6; font-size: 12px;">ERR_NAME_NOT_RESOLVED</div>
    </div>
    </section>
  `;

    document.body.appendChild(overlay);

    // Helpers
    const isFeatureActive = (featureName) => {
        if (!config || !config.globalEnabled) return false;

        const feature = config.features[featureName];
        if (!feature) return false;

        // Check if explicitly enabled for this tab OR this window
        const inTabList = feature.targets.tabs && feature.targets.tabs.includes(myTabId);
        const inWindowList = feature.targets.windows && feature.targets.windows.includes(myWindowId);

        return inTabList || inWindowList;
    };

    const applyOpacity = () => {
        if (isFeatureActive('opacity')) {
            const val = config.features.opacity.value;
            document.documentElement.style.opacity = val !== undefined ? val / 100 : 1;
        } else {
            document.documentElement.style.opacity = "1";
        }
    };

    const activeOverlay = () => {
        // Overlay visibility is controlled by mouse events, but ENABLEMENT is checked here
        // If disabled, force hide
        if (!isFeatureActive('overlay')) {
            overlay.style.display = "none";
        }
    };

    // Favicon Logic
    let originalFavicon = null;
    let faviconLink = null;

    const getFaviconLink = () => {
        let link = document.querySelector("link[rel~='icon']");
        if (!link) {
            link = document.createElement("link");
            link.rel = "icon";
            document.head.appendChild(link);
        }
        return link;
    };

    const updateFaviconIndicator = () => {
        // Show indicator if ANY feature is active for this tab
        const active = isFeatureActive('overlay') || isFeatureActive('opacity');

        if (!originalFavicon) {
            faviconLink = getFaviconLink();
            originalFavicon = faviconLink.href;
        }

        if (active) {
            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.onload = () => {
                const canvas = document.createElement("canvas");
                canvas.width = 32;
                canvas.height = 32;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, 32, 32);
                ctx.beginPath();
                ctx.arc(24, 24, 6, 0, 2 * Math.PI);
                ctx.fillStyle = "#4ade80";
                ctx.fill();
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 1.5;
                ctx.stroke();
                faviconLink.href = canvas.toDataURL();
            };
            img.onerror = () => { };
            img.src = originalFavicon;
        } else {
            if (originalFavicon && faviconLink) {
                faviconLink.href = originalFavicon;
            }
        }
    };

    const updateState = () => {
        if (!config) return; // Not ready
        applyOpacity();
        activeOverlay();
        updateFaviconIndicator();

        const active = isFeatureActive('overlay') || isFeatureActive('opacity');
        chrome.runtime.sendMessage({ type: 'updateBadge', active: active }).catch(() => { });
    };

    // Event Listeners for Overlay
    document.addEventListener("mouseleave", () => {
        if (isFeatureActive('overlay')) {
            overlay.style.display = "block";
        }
    });

    document.addEventListener("mouseenter", () => {
        overlay.style.display = "none";
    });

    // Initialization
    const init = async () => {
        // 1. Get Context
        try {
            const response = await chrome.runtime.sendMessage({ type: 'getTabId' });
            if (response) {
                myTabId = response.id;
                myWindowId = response.windowId;
            }
        } catch (e) {
            // Context fetch failed
        }

        // 2. Get Config
        const data = await chrome.storage.sync.get('extensionConfig');
        config = data.extensionConfig;

        // 3. Apply
        updateState();
    };

    init();

    // Message Listener
    chrome.runtime.onMessage.addListener((msg) => {
        if (msg.type === 'configUpdate') {
            config = msg.config;
            updateState();
        }
    });

})();
