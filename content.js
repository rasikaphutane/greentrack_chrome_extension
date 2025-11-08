// content.js
// Runs in each page. Sends only *new* resource bytes and active seconds to background.

(function () {
  const INTERVAL_MS = 5000; // every 5s
  let lastIndex = 0;        // index into performance entries we've processed
  let navSent = false;

  function collectAndSend() {
    try {
      const entries = performance.getEntriesByType('resource') || [];
      let bytes = 0;
      for (let i = lastIndex; i < entries.length; i++) {
        const e = entries[i];
        const size = e.transferSize || e.encodedBodySize || 0;
        if (size > 0) bytes += size;
      }
      lastIndex = entries.length;

      // Include navigation (document) once if available
      if (!navSent) {
        const nav = performance.getEntriesByType('navigation')[0];
        if (nav) {
          const navSize = nav.transferSize || nav.encodedBodySize || 0;
          if (navSize) bytes += navSize;
        }
        navSent = true;
      }

      // Track visible (active) seconds in this interval
      // only count if page is visible to user
      const visibleSeconds = (document.visibilityState === 'visible') ? (INTERVAL_MS / 1000) : 0;

      if (bytes > 0 || visibleSeconds > 0) {
        chrome.runtime.sendMessage({
          type: 'RESOURCE_USAGE',
          domain: location.hostname,
          bytesDelta: bytes,
          visibleSecondsDelta: visibleSeconds,
          timestamp: Date.now()
        });
      }
    } catch (err) {
      // silent
    }
  }

  // Periodic send
  const timer = setInterval(collectAndSend, INTERVAL_MS);

  // send a final batch if possible when page hides/unloads
  window.addEventListener('pagehide', () => {
    collectAndSend();
    clearInterval(timer);
  });
})();
