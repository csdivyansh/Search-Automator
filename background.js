let cachedWords = null;

async function loadWords() {
  if (cachedWords && cachedWords.length) {
    return cachedWords;
  }

  try {
    const response = await fetch(chrome.runtime.getURL("words.json"));
    const data = await response.json();
    if (Array.isArray(data) && data.length) {
      cachedWords = data;
      return cachedWords;
    }
  } catch (error) {
    console.error("Failed to load words.json", error);
  }

  cachedWords = ["technology", "news", "finance", "health", "travel"];
  return cachedWords;
}

let searchTabId = null;
let isAutomating = false;
let currentSearch = 0;
let totalSearches = 0;
let stopRequested = false;

async function getRandomWord() {
  const words = await loadWords();
  return words[Math.floor(Math.random() * words.length)];
}

function getRandomDelay() {
  return Math.floor(Math.random() * (20000 - 15000 + 1)) + 15000;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function smartDelay(ms) {
  const step = 1000;
  let elapsed = 0;
  while (elapsed < ms && isAutomating) {
    await sleep(step);
    elapsed += step;
  }
}

async function performSearchInTab(word) {
  const searchUrl = `https://www.bing.com/search?q=${encodeURIComponent(word)}`;

  if (searchTabId) {
    try {
      await chrome.tabs.update(searchTabId, { url: searchUrl });
      return true;
    } catch (error) {
      searchTabId = null;
    }
  }

  try {
    const tab = await chrome.tabs.create({ url: searchUrl, active: false });
    searchTabId = tab.id;
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

async function startAutomation(count) {
  if (isAutomating) return;

  isAutomating = true;
  stopRequested = false;
  currentSearch = 0;
  totalSearches = count;

  chrome.runtime
    .sendMessage({ action: "automationStarted", total: totalSearches })
    .catch(() => {});

  for (let i = 0; i < totalSearches; i++) {
    if (!isAutomating) break;

    const word = await getRandomWord();
    const success = await performSearchInTab(word);

    if (success) {
      currentSearch++;
      chrome.runtime
        .sendMessage({
          action: "progressUpdate",
          current: currentSearch,
          total: totalSearches,
          word: word,
        })
        .catch(() => {});
    }

    if (i < totalSearches - 1 && isAutomating) {
      await smartDelay(getRandomDelay());
    }
  }

  if (stopRequested) {
    isAutomating = false;
    stopRequested = false;
    chrome.runtime.sendMessage({ action: "automationStopped" }).catch(() => {});
    return;
  }

  isAutomating = false;
  chrome.runtime.sendMessage({ action: "automationCompleted" }).catch(() => {});
}

chrome.runtime.onInstalled.addListener(() => {
  console.log("Installed");
});

chrome.commands.onCommand.addListener((command) => {
  if (command === "start-search") {
    chrome.storage.local.get(["searchCount"], (result) => {
      const count = parseInt(result.searchCount, 10) || 25;
      startAutomation(count);
    });
  }

  if (command === "stop-search") {
    stopRequested = true;
    isAutomating = false;
    searchTabId = null;
    chrome.runtime.sendMessage({ action: "automationStopped" }).catch(() => {});
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "startSearch") {
    startAutomation(request.count || 25);
    sendResponse({ success: true });
    return true;
  }

  if (request.action === "stopSearch") {
    stopRequested = true;
    isAutomating = false;
    searchTabId = null;
    chrome.runtime.sendMessage({ action: "automationStopped" }).catch(() => {});
    sendResponse({ success: true });
    return true;
  }

  if (request.action === "getStatus") {
    sendResponse({
      isRunning: isAutomating,
      current: currentSearch,
      total: totalSearches,
    });
    return true;
  }
});
