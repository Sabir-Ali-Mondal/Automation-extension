// Background service worker for JSON Automation Runner
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "executeSteps") {
    // Get the active tab and inject the content script
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          function: executeStepsInPage,
          args: [request.steps]
        }).then(() => {
          sendResponse({ success: true });
        }).catch((error) => {
          sendResponse({ success: false, error: error.message });
        });
      } else {
        sendResponse({ success: false, error: "No active tab found" });
      }
    });
    return true; // Keep the message channel open for async response
  }
});

// Function to be injected into the page
function executeStepsInPage(steps) {
  // This function will be injected into the content script context
  // The actual execution logic is in content.js
  if (window.executeAutomationSteps) {
    window.executeAutomationSteps(steps);
  }
}
