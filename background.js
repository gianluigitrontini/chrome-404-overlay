chrome.runtime.onInstalled.addListener(() => {
    // chrome.contextMenus.create({
    //     id: "toggle-overlay",
    //     title: "Toggle 404 Overlay",
    //     contexts: ["all"]
    // });
});

chrome.contextMenus.onClicked.addListener(async (info) => {
    if (info.menuItemId === "toggle-overlay") {
        const data = await chrome.storage.sync.get("extensionConfig");
        const config = data.extensionConfig || { globalEnabled: true, features: {} }; // fallback

        config.globalEnabled = !config.globalEnabled;

        await chrome.storage.sync.set({ extensionConfig: config });

        // Notify all tabs
        chrome.tabs.query({}, tabs => {
            tabs.forEach(tab => {
                chrome.tabs.sendMessage(tab.id, {
                    type: "configUpdate",
                    config: config
                }).catch(() => { });
            });
        });
    }
});

// Helper for content scripts to know their tab ID and window ID
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === 'getTabId') {
        sendResponse({
            id: sender.tab.id,
            windowId: sender.tab.windowId
        });
    } else if (msg.type === 'updateBadge') {
        const text = msg.active ? 'ON' : '';
        const color = msg.active ? '#4ade80' : '#888888';

        // tabId is optional if from sender, but explicit is cleaner
        if (sender.tab) {
            chrome.action.setBadgeText({ text: text, tabId: sender.tab.id });
            chrome.action.setBadgeBackgroundColor({ color: color, tabId: sender.tab.id });
        }
    }
});
