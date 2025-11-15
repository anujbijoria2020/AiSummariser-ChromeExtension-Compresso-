🚀 Compresso – AI Article Summarizer Chrome Extension

Compresso is a lightweight, fast, AI-powered Chrome Extension that extracts article text from any webpage and summarizes it using Gemini 2.0 Flash.
It supports brief, detailed, and bullet-point summaries with a clean UI and built-in toast & copy-to-clipboard system.

✨ Features
🔹 AI Summaries (Gemini-powered)

Brief Summary – 3–4 lines

Detailed Summary – ~200–300 words

Bullet Summary – 6–12 action points

🔹 Auto-detect Article Text

Automatically extracts main content using:

<article> tag

All <p> tags fallback

🔹 Modern Chrome Extension (v3)

Uses service workers

Uses chrome.scripting for reliable injection

Works on ALL websites (<all_urls>)

🔹 Clean UI + Toast Notifications

Loader animation

One-click copy to clipboard

Toast feedback for user actions

🔹 Secure Key Storage

Stores Gemini API key safely using:

chrome.storage.sync

🧩 Tech Stack

Chrome Extension Manifest V3

JavaScript (Vanilla)

Gemini 2.0 Flash API

Chrome APIs:

tabs

scripting

storage

activeTab

HTML/CSS frontend for popup

📁 Project Structure
compresso/
│── manifest.json        # Extension config (MV3)
│── popup.html           # UI
│── popup.js             # Main logic + API call
│── background.js        # On install logic
│── content.js           # Extracts article text
│── option.html          # For setting Gemini API Key
│── icon.png

🛠️ How It Works
1. User clicks “Summarize”

popup.js:

Gets active tab

Injects content.js

Sends message: GET_ARTICLE_TEXT

2. Content script extracts text
function getArticleText() {
  const article = document.querySelector("article");
  if (article) return article.innerText;
  return Array.from(document.getElementsByTagName("p"))
    .map(p => p.innerText).join("\n");
}

3. Popup sends text to Gemini
const endpoint =
 "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

4. Gemini returns summary

Displayed cleanly with:

Loader

Copy button

Toast notification

🔑 Setup (How to Run)
1. Clone this repo
git clone https://github.com/YOUR_USERNAME/compresso

2. Go to Chrome → Extensions

Enable Developer Mode

Click Load Unpacked

Select the project folder

3. Set Gemini API Key

Go to extension options

Paste your Gemini API key

📸 Screenshots

(Add screenshots here later — popup UI, options page, summary output)

🚀 Future Improvements

Dark mode

Auto-detect summary type

Multi-language support

Export summary as PDF

Side-panel mode

❤️ Author

Anuj Patel
Full Stack Developer (MERN + AI)
GitHub: https://github.com/anujbijoria2020

Portfolio: https://anujpatel.tech
