// Dark mode functionality for GreenTrack popup
let isDarkMode = false;

function toggleDarkMode() {
  const body = document.body;
  const modeIcon = document.getElementById('modeIcon');
  
  if (isDarkMode) {
    body.className = 'light-mode';
    modeIcon.textContent = '🌙';
    isDarkMode = false;
  } else {
    body.className = 'dark-mode';
    modeIcon.textContent = '☀️';
    isDarkMode = true;
  }
}

// Eco tips rotation
const ecoTips = [
  "Use dark mode to reduce screen energy consumption by up to 60% on OLED displays.",
  "Close unused tabs to reduce CPU usage and save energy.",
  "Enable ad blockers to reduce data transfer and energy consumption.",
  "Use reader mode when available to minimize page loading energy.",
  "Bookmark frequently visited sites instead of searching repeatedly."
];

function rotateTips() {
  const tipElement = document.getElementById('ecoTip');
  let currentTip = 0;
  
  setInterval(() => {
    currentTip = (currentTip + 1) % ecoTips.length;
    tipElement.style.opacity = '0.5';
    setTimeout(() => {
      tipElement.textContent = ecoTips[currentTip];
      tipElement.style.opacity = '1';
    }, 300);
  }, 5000);
}

// Initialize when DOM loads
document.addEventListener('DOMContentLoaded', function() {
  // Set up dark mode button
  const darkModeBtn = document.getElementById('darkModeButton');
  if (darkModeBtn) {
    darkModeBtn.addEventListener('click', toggleDarkMode);
  }
  
  // Start rotating tips
  rotateTips();
});