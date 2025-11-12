// content.js
(function() {
    // CRITICAL: Don't run on restricted pages
    const blockedProtocols = ['about:', 'chrome:', 'chrome-extension:', 'file:', 'data:'];
    const currentProtocol = window.location.protocol;
    
    if (blockedProtocols.some(proto => currentProtocol.startsWith(proto))) {
        return;
    }
    
    // Also don't run if we don't have a valid hostname
    if (!window.location.hostname || window.location.hostname === '' || window.location.hostname === 'newtab') {
        return;
    }

    // Wait for page to be fully loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        setTimeout(init, 1000);
    }

    function init() {
        const INTERVAL_MS = 5000;
        let lastProcessedIndex = 0;
        let navigationTracked = false;
        let intervalId = null;

        function collectResources() {
            try {
                // Check if performance API is available
                if (typeof performance === 'undefined' || typeof performance.getEntriesByType !== 'function') {
                    return;
                }

                let totalBytes = 0;
                
                // Get resource entries
                const resources = performance.getEntriesByType('resource');
                
                // Process only NEW resources since last check
                for (let i = lastProcessedIndex; i < resources.length; i++) {
                    const entry = resources[i];
                    const size = entry.transferSize || entry.encodedBodySize || 0;
                    if (size > 0) {
                        totalBytes += size;
                    }
                }
                lastProcessedIndex = resources.length;

                // Track navigation (main document) - ONCE
                if (!navigationTracked) {
                    const navEntries = performance.getEntriesByType('navigation');
                    if (navEntries.length > 0) {
                        const nav = navEntries[0];
                        const navSize = nav.transferSize || nav.encodedBodySize || 0;
                        if (navSize > 0) {
                            totalBytes += navSize;
                        }
                        navigationTracked = true;
                    }
                }

                // Calculate active time
                const activeSeconds = document.visibilityState === 'visible' ? INTERVAL_MS / 1000 : 0;

                // Send data if we have anything to report
                if (totalBytes > 0 || activeSeconds > 0) {
                    chrome.runtime.sendMessage({
                        type: 'RESOURCE_USAGE',
                        domain: window.location.hostname,
                        bytesDelta: totalBytes,
                        visibleSecondsDelta: activeSeconds,
                        timestamp: Date.now()
                    }).catch(() => {
                        // Ignore errors (extension context invalid)
                    });
                }
            } catch (error) {
                // Silent fail - don't log to avoid console pollution
            }
        }

        // Start collection
        collectResources(); // Initial collection
        intervalId = setInterval(collectResources, INTERVAL_MS);

        // Clean up when page unloads
        window.addEventListener('pagehide', () => {
            if (intervalId) clearInterval(intervalId);
            collectResources(); // Final send
        });

        window.addEventListener('beforeunload', () => {
            if (intervalId) clearInterval(intervalId);
        });
    }
})();