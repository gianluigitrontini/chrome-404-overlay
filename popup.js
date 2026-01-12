// Elements
const globalToggle = document.getElementById('globalToggle');
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');
const opacitySlider = document.getElementById('opacitySlider');
const opacityValue = document.getElementById('opacityValue');
const overlayScopeGroup = document.getElementById('overlayScopeGroup');
const opacityScopeGroup = document.getElementById('opacityScopeGroup');

let currentTabId = null;
let currentWindowId = null;
let debounceTimer = null;

// Default Config Structure
const DEFAULT_CONFIG = {
    globalEnabled: true,
    features: {
        overlay: {
            scope: 'tab', // Default scope is 'tab' (whitelist)
            targets: { tabs: [], windows: [] }
        },
        opacity: {
            scope: 'tab',
            value: 100,
            targets: { tabs: [], windows: [] }
        }
    }
};

// Initialize
init();

async function init() {
    // Get current context
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab) {
            currentTabId = tab.id;
            currentWindowId = tab.windowId;
        }
    } catch (e) {
        console.error("Context error:", e);
    }

    // Load config
    const data = await chrome.storage.sync.get('extensionConfig');
    const config = data.extensionConfig || DEFAULT_CONFIG;

    // Integrity check / Migration
    if (!config.features) {
        Object.assign(config, DEFAULT_CONFIG);
    } else {
        // Enforce valid scope (remove 'all' if present from old config)
        ['overlay', 'opacity'].forEach(feat => {
            if (config.features[feat] && config.features[feat].scope === 'all') {
                config.features[feat].scope = 'tab'; // Migrate to tab (whitelist)
                // We don't populate targets, so this effectively disables it, which is safer than enabling everywhere unexpectedly.
            }
        });
    }

    renderUI(config);
    setupListeners(config);
}

function renderUI(config) {
    // Global Toggle
    globalToggle.checked = config.globalEnabled;

    // Overlay Scope
    setRadioGroupValue('overlayScope', config.features.overlay, currentTabId, currentWindowId);

    // Opacity Scope & Value
    setRadioGroupValue('opacityScope', config.features.opacity, currentTabId, currentWindowId);
    opacitySlider.value = config.features.opacity.value;
    opacityValue.textContent = `${config.features.opacity.value}%`;

    // Visual selection styles
    updateRadioStyles();
}

function setRadioGroupValue(name, feature, tabId, windowId) {
    const radios = document.getElementsByName(name);
    let matched = false;

    // Logic: check if current context is enabled in the feature's lists
    for (const radio of radios) {
        radio.checked = false;

        if (radio.value === 'tab') {
            if (feature.targets.tabs.includes(tabId)) {
                radio.checked = true;
                matched = true;
            }
        } else if (radio.value === 'window') {
            if (feature.targets.windows.includes(windowId)) {
                radio.checked = true;
                matched = true;
            }
        }
    }

    // Fallback: If no positive match, check "Disabled"
    if (!matched) {
        for (const radio of radios) {
            if (radio.value === 'disabled') {
                radio.checked = true;
            }
        }
    }
}

function updateRadioStyles() {
    document.querySelectorAll('.radio-option').forEach(opt => {
        const input = opt.querySelector('input');
        if (input.checked) {
            opt.classList.add('selected');
        } else {
            opt.classList.remove('selected');
        }
    });
}

function setupListeners(config) {
    // Global Toggle
    globalToggle.addEventListener('change', () => {
        config.globalEnabled = globalToggle.checked;
        saveConfig(config);
    });

    // Tab Switching
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            tab.classList.add('active');
            const target = document.getElementById(`${tab.dataset.tab}-content`);
            if (target) target.classList.add('active');
        });
    });

    // Overlay Logic
    document.getElementsByName('overlayScope').forEach(radio => {
        radio.addEventListener('change', () => {
            updateFeatureScope(config.features.overlay, radio.value);
            saveConfig(config);
            updateRadioStyles();
        });
    });

    // Opacity Logic
    document.getElementsByName('opacityScope').forEach(radio => {
        radio.addEventListener('change', () => {
            updateFeatureScope(config.features.opacity, radio.value);
            saveConfig(config);
            updateRadioStyles();
        });
    });

    opacitySlider.addEventListener('input', () => {
        const val = parseInt(opacitySlider.value);
        opacityValue.textContent = `${val}%`;
        config.features.opacity.value = val;

        // Immediate visual update to tabs
        notifyTabs(config);

        // Debounced save
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            saveConfig(config);
        }, 500);
    });
}

function updateFeatureScope(feature, newScope) {
    // Ensure arrays exist
    if (!feature.targets.tabs) feature.targets.tabs = [];
    if (!feature.targets.windows) feature.targets.windows = [];

    // Handling Disabled State
    if (newScope === 'disabled') {
        // Remove current context from any active lists
        feature.targets.tabs = feature.targets.tabs.filter(id => id !== currentTabId);
        feature.targets.windows = feature.targets.windows.filter(id => id !== currentWindowId);
        return;
    }

    // Enabling for specific scope
    if (newScope === 'tab') {
        if (!feature.targets.tabs.includes(currentTabId)) {
            feature.targets.tabs.push(currentTabId);
        }
    } else if (newScope === 'window') {
        if (!feature.targets.windows.includes(currentWindowId)) {
            feature.targets.windows.push(currentWindowId);
        }
    }

    // Note: we don't really use feature.scope as a global mode anymore, 
    // effectively everything is just checking lists.
    // However, keeping feature.scope updated can help with debugging or future features,
    // though strictly speaking the "mode" is now purely implied by "is this ID in the list?".
    // We'll update it to the last action for consistency.
    feature.scope = newScope;
}

async function saveConfig(config) {
    try {
        await chrome.storage.sync.set({ extensionConfig: config });
        notifyTabs(config);
    } catch (e) {
        console.warn('Storage save failed:', e);
    }
}

function notifyTabs(config) {
    chrome.tabs.query({}, (tabs) => {
        tabs.forEach(tab => {
            chrome.tabs.sendMessage(tab.id, {
                type: 'configUpdate',
                config: config
            }).catch(() => { });
        });
    });
}
