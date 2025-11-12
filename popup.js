document.getElementById("summarize")?.addEventListener("click", async () => {
  const resultDiv = document.getElementById("result");
  const summaryType = (document.getElementById("summary-type"))?.value;

  resultDiv.innerHTML = `<div class="loader"></div>`;

  // get api key from storage (existing behavior)
  chrome.storage.sync.get(["geminiApiKey"], ({ geminiApiKey }) => {
    if (!geminiApiKey) {
      resultDiv.innerText = "Error: No Gemini API Key set. Please set it in options.";
      return;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      if (!tab?.id) {
        resultDiv.innerText = "No active tab found.";
        return;
      }

      // Ensure content.js is injected so it can respond
      chrome.scripting.executeScript(
        { target: { tabId: tab.id }, files: ["content.js"] },
        () => {
          chrome.tabs.sendMessage(tab.id, { type: "GET_ARTICLE_TEXT" }, async (response) => {
            if (chrome.runtime.lastError) {
              console.error(chrome.runtime.lastError);
              resultDiv.innerText = "Error: could not get text. Try reloading the page.";
              return;
            }

            const text = response?.text;
            if (!text) {
              resultDiv.innerText = "No article text found.";
              return;
            }

            try {
              const summary = await getGeminiSummary(text, summaryType, geminiApiKey);
              resultDiv.innerText = summary || "No summary returned.";
              // enable copy button if present
              const copyBtn = document.getElementById("copy-btn");
              if (copyBtn) {
                copyBtn.disabled = !summary;
                // assign single click handler that copies and shows a toast
                copyBtn.onclick = async () => {
                  try {
                    await navigator.clipboard.writeText(resultDiv.dataset.fulltext || "");
                    showToast("Copied to clipboard");
                  } catch (e) {
                    showToast("Failed to copy");
                  }
                };
              }

              resultDiv.dataset.fulltext = summary || "";
            } catch (error) {
              console.error("Summarization failed:", error);
              resultDiv.innerText = "Error generating summary: " + (error?.message || error);
            }
          });
        }
      );
    });
  });
});


async function getGeminiSummary(text, summaryType, apiKey) {
  const promptTemplates = {
    brief:
      "Summarize the text below in 3-4 concise sentences, focusing only on the main takeaways and core facts. Do not add opinions or extra commentary.\n\n{TEXT}",
    detailed:
      "Provide a clear, well-structured summary of the text below preserving the logical flow and main arguments. Include key details and context; target length ~200-300 words.\n\n{TEXT}",
    bullets:
      "Extract the most important points from the text below as short, actionable bullet points (6-12 items). Each bullet should be one sentence and prioritize clarity.\n\n{TEXT}",
  };

  const template = promptTemplates[summaryType] || promptTemplates.brief;
  const prompt = template.replace("{TEXT}", text);

  const endpoint =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" +
    encodeURIComponent(apiKey);

  // ✅ Correct JSON payload
  const body = {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 512,
    },
  };

  const resp = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => "");
    throw new Error("API request failed: " + resp.status + " " + errText);
  }

  const data = await resp.json().catch(() => null);
  if (!data) throw new Error("Empty JSON response from API");

  // ✅ New Gemini response format
  let summary =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    data?.candidates?.[0]?.output ||
    data?.output ||
    null;

  return summary ? summary.trim() : null;
}


function showToast(message, duration = 1800) {
  // remove any existing toast first
  const existing = document.getElementById("__toast__");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.id = "__toast__";
  toast.textContent = message;

  // inline styles to avoid touching CSS files
  Object.assign(toast.style, {
    position: "fixed",
    bottom: "18px",
    left: "50%",
    transform: "translateX(-50%) translateY(8px)",
    background: "rgba(0,0,0,0.85)",
    color: "#fff",
    padding: "8px 14px",
    borderRadius: "6px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
    zIndex: "9999",
    fontSize: "13px",
    opacity: "0",
    transition: "opacity 200ms ease, transform 200ms ease",
    pointerEvents: "none",
  });

  document.body.appendChild(toast);

  // trigger enter animation
  requestAnimationFrame(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateX(-50%) translateY(0)";
  });

  // remove after duration
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(-50%) translateY(8px)";
    setTimeout(() => {
      toast.remove();
    }, 200);
  }, duration);
}

