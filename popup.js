// popup.js
function niceBytes(bytes) {
  if (bytes >= 1<<30) return (bytes / (1<<30)).toFixed(2) + ' GB';
  if (bytes >= 1<<20) return (bytes / (1<<20)).toFixed(2) + ' MB';
  if (bytes >= 1<<10) return (bytes / (1<<10)).toFixed(0) + ' KB';
  return bytes + ' B';
}

function round(v, p=3) {
  return Math.round(v * (10**p)) / (10**p);
}

function bytesToKgCO2(bytes) {
  const ENERGY_INTENSITY = 0.81, CARBON_INTENSITY = 0.442, BYTES_PER_GB = 1024**3;
  return (bytes / BYTES_PER_GB) * ENERGY_INTENSITY * CARBON_INTENSITY;
}

function render() {
  chrome.storage.local.get(['domainStats'], (res) => {
    const stats = res.domainStats || {};
    const domains = Object.keys(stats);
    document.getElementById('domainCount').textContent = domains.length;

    let totalKg = 0;
    const list = document.getElementById('domainList');
    list.innerHTML = '';

    domains.forEach(domain => {
      const s = stats[domain];
      totalKg += s.kgCO2 || 0;

      const bytes = s.bytes || 0;
      const kg = s.kgCO2 || 0;
      const secs = s.visibleSeconds || 0;
      const row = document.createElement('div');
      row.className = 'domainRow';

      const title = document.createElement('div');
      title.innerHTML = `<strong>${domain}</strong>`;
      row.appendChild(title);

      const details = document.createElement('div');
      details.className = 'small';
      details.innerHTML = `
        Data: ${niceBytes(bytes)} • CO₂: ${round(kg,4)} kg
        ${secs > 0 ? ' • Observed rate: ' + niceBytes((bytes/secs)*60) + '/min' : ''}
      `;
      row.appendChild(details);

      // estimate button: estimate CO2 for N hours at observed rate
      const estimateDiv = document.createElement('div');
      estimateDiv.style.marginTop = '6px';
      const input = document.createElement('input');
      input.type = 'number';
      input.min = '0';
      input.placeholder = 'hours';
      input.style.width = '60px';
      const btn = document.createElement('button');
      btn.textContent = 'Estimate CO₂';
      btn.style.marginLeft = '8px';
      btn.onclick = () => {
        const hours = parseFloat(input.value);
        if (!hours || hours <= 0) { alert('Enter hours'); return; }
        if (secs <= 0) { alert('No observed time for this domain yet. Keep tab visible for some time.'); return; }
        const bytesPerSec = bytes / secs;
        const bytesForHours = bytesPerSec * (hours * 3600);
        const kg = bytesToKgCO2(bytesForHours);
        alert(`${domain} — estimated CO₂ for ${hours} hour(s): ${round(kg,4)} kg`);
      };
      estimateDiv.appendChild(input);
      estimateDiv.appendChild(btn);
      row.appendChild(estimateDiv);

      list.appendChild(row);
    });

    document.getElementById('totalCO2').textContent = round(totalKg,4);
  });
}

document.addEventListener('DOMContentLoaded', render);
