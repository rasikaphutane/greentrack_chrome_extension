// Load Chart.js dynamically (no external dependency needed)
const script = document.createElement("script");
script.src = "https://cdn.jsdelivr.net/npm/chart.js";
document.head.appendChild(script);

script.onload = () => {
  chrome.storage.local.get(["visits"], (data) => {
    const ctx = document.getElementById("carbonChart").getContext("2d");
    new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: ["Eco Visits", "Other"],
        datasets: [{
          data: [data.visits || 0, 100 - (data.visits || 0)],
          backgroundColor: ["#4caf50", "#e0e0e0"]
        }]
      }
    });
  });
};
