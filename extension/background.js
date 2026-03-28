// WriteZen AI — Background Service Worker

chrome.runtime.onInstalled.addListener(() => {
  console.log("WriteZen AI Extension installed");

  // Set default API endpoint
  chrome.storage.local.set({
    apiEndpoint: "http://localhost:3000",
    enabled: true,
  });
});

// Listen for messages from content scripts or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "REPHRASE") {
    chrome.storage.local.get(["apiEndpoint"], async (result) => {
      const endpoint = result.apiEndpoint || "http://localhost:3000";
      try {
        const res = await fetch(`${endpoint}/api/rephrase`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: message.text,
            mode: message.mode || "standard",
          }),
        });
        const data = await res.json();
        sendResponse({ success: true, data });
      } catch (error) {
        sendResponse({ success: false, error: error.message });
      }
    });
    return true; // Keep message channel open for async response
  }

  if (message.type === "GRAMMAR_CHECK") {
    chrome.storage.local.get(["apiEndpoint"], async (result) => {
      const endpoint = result.apiEndpoint || "http://localhost:3000";
      try {
        const res = await fetch(`${endpoint}/api/grammar`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: message.text }),
        });
        const data = await res.json();
        sendResponse({ success: true, data });
      } catch (error) {
        sendResponse({ success: false, error: error.message });
      }
    });
    return true;
  }

  if (message.type === "EMAIL_REPLY") {
    chrome.storage.local.get(["apiEndpoint"], async (result) => {
      const endpoint = result.apiEndpoint || "http://localhost:3000";
      try {
        const res = await fetch(`${endpoint}/api/rewrite`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: message.text,
            mode: message.mode || "professional",
          }),
        });
        const data = await res.json();
        sendResponse({ success: true, data });
      } catch (error) {
        sendResponse({ success: false, error: error.message });
      }
    });
    return true;
  }
});
