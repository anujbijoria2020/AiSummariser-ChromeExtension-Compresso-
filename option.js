document.addEventListener("DOMContentLoaded", () => {
    console.log("Options page loaded");
    chrome.storage.sync.get(["geminiApiKey"], (result) => {
        if (result.geminiApiKey) {
            document.getElementById("apikey").value = result.geminiApiKey;
        }
    });
});

document.getElementById("saveBtn").addEventListener("click", () => {
    const apiKey = document.getElementById("apikey").value.trim();
    if (!apiKey) {
        document.getElementById("status").innerText = "API Key cannot be empty.";
        return;
    }
    chrome.storage.sync.set({ geminiApiKey: apiKey }, () => {
        document.getElementById("status").innerText = "API Key saved successfully.";
    });
});



document.getElementById("clearBtn").addEventListener("click", () => {
    chrome.storage.sync.remove("geminiApiKey", () => {
        document.getElementById("apikey").value = "";
        document.getElementById("status").innerText = "API Key cleared.";
    });
});

document.getElementById("toggleBtn").addEventListener("click", () => {
    chrome.storage.sync.get(["geminiApiKey"], (result) => {
        if (result.geminiApiKey) {
            document.getElementById("status").innerText = "Current API Key: " + result.geminiApiKey;
        } else {
            document.getElementById("status").innerText = "No API Key set.";
        }
    });
});