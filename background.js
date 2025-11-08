// background.js
const ENERGY_INTENSITY = 0.81;   // kWh per GB
const CARBON_INTENSITY = 0.442;  // kg CO2 per kWh
const BYTES_PER_GB = 1024 ** 3;

function bytesToKgCO2(bytes) {
  const gb = bytes / BYTES_PER_GB;
  const kwh = gb * ENERGY_INTENSITY;
  return kwh * CARBON_INTENSITY; // kg CO2
}

function initStorageIfNeeded(callback) {
  chrome.storage.local.get(['domainStats'], (res) => {
    if (!res.domainStats) {
      chrome.storage.local.set({ domainStats: {} }, callback);
    } else {
      if (callback) callback();
    }
  });
}

// initialize on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ domainStats: {} });
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === 'RESOURCE_USAGE') {
    const domain = msg.domain || 'unknown';
    const bytes = Number(msg.bytesDelta) || 0;
    const secs = Number(msg.visibleSecondsDelta) || 0;
    initStorageIfNeeded(() => {
      chrome.storage.local.get(['domainStats'], (res) => {
        const stats = res.domainStats || {};
        const cur = stats[domain] || { bytes: 0, kgCO2: 0, visibleSeconds: 0, lastUpdated: 0 };

        cur.bytes += bytes;
        cur.visibleSeconds += secs;
        const addedKg = bytesToKgCO2(bytes);
        cur.kgCO2 += addedKg;
        cur.lastUpdated = msg.timestamp || Date.now();

        stats[domain] = cur;
        chrome.storage.local.set({ domainStats: stats });
      });
    });

    // no need to block; no response necessary
  }
  return false;
});
