// background.js - Aegis Web Protection (Manifest V3)
// AI-style blocking via declarativeNetRequest



function setBlockingRules(enabled) {
  chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [1, 2, 3, 4, 5],
    addRules: enabled ? [
      { id: 1, priority: 1, action: { type: 'block' }, condition: { urlFilter: 'phishing', resourceTypes: ['main_frame'] } },
      { id: 2, priority: 1, action: { type: 'block' }, condition: { urlFilter: 'malware', resourceTypes: ['main_frame'] } },
      { id: 3, priority: 1, action: { type: 'block' }, condition: { urlFilter: 'cryptominer', resourceTypes: ['script'] } },
      { id: 4, priority: 1, action: { type: 'block' }, condition: { urlFilter: 'coinhive', resourceTypes: ['script'] } },
      { id: 5, priority: 1, action: { type: 'block' }, condition: { urlFilter: 'minergate', resourceTypes: ['script'] } }
    ] : []
  });
}

chrome.runtime.onInstalled.addListener(() => {
  setBlockingRules(true);
  // Reset counter on install
  chrome.storage.local.set({ threatsBlocked: 0 });
});

// Listen for blocked requests and increment counter, only if enabled
let protectionEnabled = true;
chrome.storage.local.get(['protectionEnabled'], (data) => {
  protectionEnabled = data.protectionEnabled !== false;
});


chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === 'TOGGLE_PROTECTION') {
    protectionEnabled = msg.enabled;
    chrome.storage.local.set({ protectionEnabled: protectionEnabled });
    setBlockingRules(protectionEnabled);
    sendResponse({ ok: true });
  }
});

if (chrome.declarativeNetRequest.onRuleMatchedDebug) {
  chrome.declarativeNetRequest.onRuleMatchedDebug.addListener((info) => {
    if (!protectionEnabled) return;
    if (info && info.rule && info.rule.action && info.rule.action.type === 'block') {
      // Increment total blocked count
      chrome.storage.local.get(['threatsBlocked', 'uniqueBlockedSites'], (data) => {
        let count = data.threatsBlocked || 0;
        let uniqueSites = data.uniqueBlockedSites || [];
        let url = info.request && info.request.url;
        let hostname = '';
        try {
          if (url) hostname = new URL(url).hostname;
        } catch (e) {}
        if (hostname && !uniqueSites.includes(hostname)) {
          uniqueSites.push(hostname);
        }
        chrome.storage.local.set({
          threatsBlocked: count + 1,
          uniqueBlockedSites: uniqueSites
        });
      });
    }
  });
}
