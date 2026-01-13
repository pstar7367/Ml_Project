// ================================
// Store last 10 messages
// ================================
let analysisHistory = [];

function renderHistory() {
  const historyDiv = document.getElementById("history");
  if (analysisHistory.length === 0) {
    historyDiv.innerHTML = "No messages yet";
    return;
  }

  historyDiv.innerHTML = analysisHistory
    .map(entry => {
      return `<div class="history-entry">
                <strong>${entry.timestamp}</strong> — ${entry.preview} 
                (<em>${entry.badge}</em>)
              </div>`;
    })
    .join("<hr>");
}

// ================================
// Analyze Message
// ================================
function analyze(event) {
  if (event) event.preventDefault();

  const textInput = document.getElementById("text");
  const text = textInput.value.trim();

  const result = document.getElementById("result");
  const bar = document.getElementById("riskBar");

  if (!text) return;

  result.innerText = "Analyzing...";
  bar.style.width = "0%";

  fetch("http://127.0.0.1:5000/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  })
    .then(res => res.json())
    .then(data => {
      // Show risk and badge
      result.innerHTML = `
        <strong>Risk:</strong> ${data.risk}% — ${data.label}
        <br>
        <small>
          <strong>Risk factors:</strong>
          ${data.factors && data.factors.length > 0
            ? data.factors.join(", ")
            : "None detected"}
        </small>
      `;

      // Animate risk bar
      bar.style.width = data.risk + "%";
      if (data.risk < 20) bar.style.backgroundColor = "#2ecc71";
      else if (data.risk < 50) bar.style.backgroundColor = "#f39c12";
      else bar.style.backgroundColor = "#e74c3c";

      // --- Update history panel ---
      const timestamp = new Date().toLocaleTimeString();
      const preview = text.length > 50 ? text.slice(0, 50) + "..." : text;

      analysisHistory.unshift({
        timestamp,
        preview,
        badge: data.label
      });

      if (analysisHistory.length > 10) analysisHistory.pop();

      renderHistory();
    })
    .catch(() => {
      result.innerText = "Server error. Is backend running?";
      bar.style.width = "0%";
      bar.style.backgroundColor = "#ccc";
    });
}

// ================================
// Clear Message
// ================================
function clearMessage() {
  document.getElementById("text").value = "";
  const result = document.getElementById("result");
  const bar = document.getElementById("riskBar");
  result.innerText = "Risk: --%";
  bar.style.width = "0%";
  bar.style.backgroundColor = "#ccc";
}

// ================================
// Feedback
// ================================
function sendFeedback(type) {
  const text = document.getElementById("text").value.trim();
  const admin = document.getElementById("admin");

  if (!text) {
    alert("Analyze a message before giving feedback.");
    return;
  }

  admin.innerText = "Saving feedback...";

  fetch("http://127.0.0.1:5000/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, label: type })
  })
    .then(res => res.json())
    .then(data => {
      admin.innerText = data.message;
    })
    .catch(() => {
      admin.innerText = "Feedback failed.";
    });
}

// ================================
// Retrain Model
// ================================
function retrain() {
  const admin = document.getElementById("admin");
  admin.innerText = "Retraining model...";

  fetch("http://127.0.0.1:5000/retrain", { method: "POST" })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      admin.innerText = "";
    })
    .catch(() => {
      admin.innerText = "Retraining failed.";
    });
}

// ================================
// Attach Event Listeners
// ================================
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("analyzeBtn").addEventListener("click", analyze);
  document.getElementById("phishBtn").addEventListener("click", () => sendFeedback("phishing"));
  document.getElementById("legitBtn").addEventListener("click", () => sendFeedback("legitimate"));
  document.getElementById("retrainBtn").addEventListener("click", retrain);
});

// ================================
// Dark Mode Toggle
// ================================
const darkModeSwitch = document.getElementById("darkModeSwitch");

document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("darkMode") === "enabled") {
    document.body.classList.add("dark-mode");
    darkModeSwitch.checked = true;
  }

  darkModeSwitch.addEventListener("change", () => {
    if (darkModeSwitch.checked) {
      document.body.classList.add("dark-mode");
      localStorage.setItem("darkMode", "enabled");
    } else {
      document.body.classList.remove("dark-mode");
      localStorage.setItem("darkMode", "disabled");
    }
  });
});

// ================================
// URL Preview Scanner
// ================================
function extractUrls(text) {
  const urlPattern = /https?:\/\/[^\s]+/gi;
  return text.match(urlPattern) || [];
}

function updateUrlPreview(text) {
  const previewDiv = document.getElementById("urlPreview");
  previewDiv.innerHTML = ""; // reset

  const urls = extractUrls(text);
  if (urls.length === 0) return;

  urls.forEach(url => {
    const urlObj = new URL(url);
    const domain = urlObj.hostname;

    // Check for suspicious keywords
    const suspiciousKeywords = ["login", "verify", "secure", "account"];
    const isSuspicious = suspiciousKeywords.some(word => url.toLowerCase().includes(word));

    const span = document.createElement("div");
    span.innerText = `${domain} ${isSuspicious ? "⚠️ Suspicious" : "✅ Safe"}`;
    span.style.marginTop = "3px";
    span.style.fontSize = "14px";
    span.style.color = isSuspicious ? "#e74c3c" : "#2ecc71";

    previewDiv.appendChild(span);
  });
}

document.getElementById("text").addEventListener("input", (e) => {
  updateUrlPreview(e.target.value);
});
