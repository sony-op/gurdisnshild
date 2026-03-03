// AI-powered popup for Aegis Web Protection


// Handle protection toggle
const toggle = document.getElementById('toggleProtection');
chrome.storage.local.get(['protectionEnabled'], (data) => {
  toggle.checked = data.protectionEnabled !== false; // default ON
});
toggle.addEventListener('change', () => {
  chrome.storage.local.set({ protectionEnabled: toggle.checked });
  chrome.runtime.sendMessage({ type: 'TOGGLE_PROTECTION', enabled: toggle.checked });
});
