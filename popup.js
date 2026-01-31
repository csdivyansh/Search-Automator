// DOM Elements
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const searchCountInput = document.getElementById("searchCount");
const statusElement = document.getElementById("status");
const progressContainer = document.getElementById("progressContainer");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const logContainer = document.getElementById("logContainer");
const logContent = document.getElementById("logContent");

// State
let isRunning = false;

// --- INITIALIZATION ---

// On Popup Open: Check if background script is already running
document.addEventListener("DOMContentLoaded", restoreState);

function restoreState() {
  chrome.runtime.sendMessage({ action: "getStatus" }, (response) => {
    // Check for error in case background script isn't ready
    if (chrome.runtime.lastError) {
      console.log("Background script not ready yet.");
      return;
    }

    if (response) {
      isRunning = response.isRunning;
      const current = response.current || 0;
      const total = response.total || 0;

      if (isRunning) {
        toggleUI(true);
        updateProgress(current, total);
        updateStatus("Resumed tracking...", "#fff");
      }
    }
  });
}

// --- UI FUNCTIONS ---

function toggleUI(running) {
  if (running) {
    startBtn.style.display = "none";
    stopBtn.disabled = false;
    searchCountInput.disabled = true;
    progressContainer.style.display = "flex";
    logContainer.style.display = "block";
  } else {
    startBtn.style.display = "flex";
    stopBtn.disabled = true;
    searchCountInput.disabled = false;
    // We optionally keep log/progress visible or hide them:
    // progressContainer.style.display = "none";
  }
}

function updateStatus(message, color = "#fff") {
  if (statusElement) {
    statusElement.textContent = message;
    statusElement.style.color = color;
  }
}

function updateProgress(current, total) {
  if (total === 0) return;
  const percentage = (current / total) * 100;
  progressFill.style.width = `${percentage}%`;
  progressText.textContent = `${current} / ${total} searches completed`;
}

function addLog(word) {
  const logItem = document.createElement("div");
  logItem.className = "log-item";
  logItem.innerHTML = `<span class="emoji">🔍</span><span>${word}</span>`;

  if (logContent.firstChild) {
    logContent.insertBefore(logItem, logContent.firstChild);
  } else {
    logContent.appendChild(logItem);
  }

  if (logContent.children.length > 10) {
    logContent.removeChild(logContent.lastChild);
  }
}

// --- LOGIC ---

function startSearchAutomation() {
  const count = parseInt(searchCountInput.value) || 25;

  if (count < 1 || count > 60) {
    // Slight bump to 60 for edge cases
    updateStatus("Enter value 1-60", "#ff6b6b");
    return;
  }

  isRunning = true;
  toggleUI(true);
  updateStatus("Initializing...", "#fff");

  chrome.storage.local.set({ searchCount: count });

  // Send ONE message to background to handle everything.
  // We do NOT open tabs here. This keeps logic centralized.
  chrome.runtime.sendMessage(
    {
      action: "startSearch",
      count: count,
    },
    (response) => {
      if (chrome.runtime.lastError) {
        console.error(chrome.runtime.lastError);
        updateStatus("Connection Error", "#ff6b6b");
        isRunning = false;
        toggleUI(false);
        return;
      }

      updateStatus("Running...", "#4caf50");

      // OPTIONAL: Close popup.
      // NOTE: If you close the popup, you will NOT see the logs/progress bars updating
      // because this script will terminate.
      // setTimeout(() => window.close(), 1000);
    },
  );
}

function stopAutomation() {
  updateStatus("Stopping...", "#ff9f00");

  chrome.runtime.sendMessage({ action: "stopSearch" }, (response) => {
    isRunning = false;
    toggleUI(false);
    updateStatus("Stopped by user", "#ff9f00");
  });
}

// --- EVENT LISTENERS ---

// Message Listener (Updates from Background Script)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // Always return true if you plan to reply asynchronously (though not used here)

  if (request.action === "progressUpdate") {
    // Sync state in case we missed the start event
    if (!isRunning) {
      isRunning = true;
      toggleUI(true);
    }
    updateProgress(request.current, request.total);
    if (request.word) {
      addLog(request.word);
    }
  } else if (request.action === "automationCompleted") {
    isRunning = false;
    updateStatus("All searches completed!", "#4caf50");
    toggleUI(false);
    // Optionally clear progress bar or leave it full
  } else if (request.action === "automationStopped") {
    isRunning = false;
    updateStatus("Stopped", "#ff9f00");
    toggleUI(false);
  }
});

// UI Interactions
startBtn.addEventListener("click", () => {
  if (!isRunning) startSearchAutomation();
});

stopBtn.addEventListener("click", () => {
  if (isRunning) stopAutomation();
});

searchCountInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter" && !isRunning) {
    startSearchAutomation();
  }
});
