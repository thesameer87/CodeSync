# CodeSync

**Sync. Explain. Showcase.**

CodeSync is a Chrome Extension that syncs your accepted LeetCode solutions directly to your GitHub repository. It optionally uses AI (Gemini or OpenAI) to analyze your code and append a detailed approach, algorithm, and Time/Space complexity explanation to the generated `README.md`.

## Features
- **Manual Sync Control:** Adds a **Sync with CodeSync** button directly on LeetCode submission pages so you decide which accepted solutions get pushed.
- **AI Explanations:** Configurable AI (Gemini or OpenAI) explains the approach, key invariant, and runtime/memory complexity of your solution (with a clean structural fallback if AI is disabled or unavailable).
- **Offline Resiliency:** The extension queues your solutions locally. If the network drops or an API rate-limits you, CodeSync preserves pipeline state and recovers automatically.
- **Secure & Private:** Your GitHub Personal Access Token and AI API keys stay strictly inside Chrome's local storage sandbox (`chrome.storage.local`).

## Installation (For Friends / Manual Load)

### Option 1: Download the Pre-Built Extension ZIP (Easiest)
1. Download [`codesync-v1.0.2.zip`](./codesync-v1.0.2.zip) from this repository (click the file and press **Download raw file**).
2. Unzip `codesync-v1.0.2.zip` into a folder on your computer.
3. Open Chrome and navigate to `chrome://extensions/`.
4. Enable **Developer mode** (toggle in the top-right corner).
5. Click **Load unpacked** and select the unzipped folder (the folder containing `manifest.json`).

### Option 2: Build from Source
```bash
git clone https://github.com/thesameer87/CodeSync.git
cd CodeSync
npm install
npm run build
```
Then open `chrome://extensions/`, enable **Developer mode**, click **Load unpacked**, and select the generated `dist/` folder.

## Usage
1. Click the CodeSync extension icon in your Chrome toolbar and open **Settings** (⚙️).
2. Enter your **GitHub Personal Access Token** (with `repo` / Contents read+write permissions) and target repository (e.g., `username/leetcode`), then click **Verify & Save**.
3. *(Optional)* Enter your **Gemini** or **OpenAI** API key and enable AI Explanations.
4. Solve a problem on **LeetCode** and open your accepted submission page.
5. Click the **Sync with CodeSync** button and watch the progress in the CodeSync popup!

## Local Development
CodeSync is built using React, Vite, and TypeScript.

```bash
npm install
npm run build     # Compiles to dist/
npm run test      # Runs vitest suite
npm run lint      # Runs ESLint
npm run release   # Cleans, builds, tests, and packages codesync-v1.0.2.zip
```

## License
MIT License. See [LICENSE](LICENSE) for details.
