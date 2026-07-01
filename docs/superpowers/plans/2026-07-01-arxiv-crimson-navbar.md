# arXiv Crimson Navbar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Manifest V3 Chrome extension that restores arXiv's crimson header/nav styling on HTML pages and exposes a toolbar on/off toggle.

**Architecture:** A content script toggles a root class based on `chrome.storage.sync`, while a static CSS file applies crimson styles only behind that class. A small popup reads/writes the same storage key so open arXiv tabs can update through the content script storage listener.

**Tech Stack:** Chrome Extension Manifest V3, JavaScript, CSS, HTML.

---

## File Structure

- `manifest.json`: Extension metadata, arXiv content script registration, storage permission, popup declaration.
- `content.js`: Reads `enabled`, defaults to true, toggles `arxiv-crimson-enabled`, listens for storage changes.
- `styles.css`: Scoped crimson overrides for arXiv header/nav elements on HTML pages.
- `popup.html`: Toolbar popup markup with one checkbox toggle.
- `popup.css`: Compact popup styling.
- `popup.js`: Reads/writes enabled preference.
- `README.md`: Installation and usage instructions.

### Task 1: Extension Manifest

**Files:**
- Create: `manifest.json`

- [ ] **Step 1: Create the manifest**

```json
{
  "manifest_version": 3,
  "name": "arXiv Crimson Navbar",
  "version": "0.1.0",
  "description": "Restore arXiv's classic crimson navbar on HTML pages.",
  "permissions": ["storage"],
  "host_permissions": ["https://arxiv.org/*"],
  "action": {
    "default_title": "arXiv Crimson Navbar",
    "default_popup": "popup.html"
  },
  "content_scripts": [
    {
      "matches": ["https://arxiv.org/*"],
      "exclude_matches": ["https://arxiv.org/pdf/*"],
      "js": ["content.js"],
      "css": ["styles.css"],
      "run_at": "document_start"
    }
  ]
}
```

- [ ] **Step 2: Verify JSON**

Run: `node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8')); console.log('manifest ok')"`

Expected: `manifest ok`

### Task 2: Content Script Toggle

**Files:**
- Create: `content.js`

- [ ] **Step 1: Create content script**

```javascript
const ROOT_CLASS = "arxiv-crimson-enabled";
const STORAGE_KEY = "enabled";

function applyEnabledState(enabled) {
  document.documentElement.classList.toggle(ROOT_CLASS, enabled);
}

function readEnabledState() {
  chrome.storage.sync.get({ [STORAGE_KEY]: true }, (items) => {
    applyEnabledState(Boolean(items[STORAGE_KEY]));
  });
}

readEnabledState();

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "sync" || !changes[STORAGE_KEY]) {
    return;
  }

  applyEnabledState(Boolean(changes[STORAGE_KEY].newValue));
});
```

- [ ] **Step 2: Verify expected class and storage key**

Run: `Select-String -Path content.js -Pattern 'arxiv-crimson-enabled|enabled|chrome.storage.onChanged'`

Expected: Output includes all three patterns.

### Task 3: Crimson Styles

**Files:**
- Create: `styles.css`

- [ ] **Step 1: Create scoped CSS**

```css
:root.arxiv-crimson-enabled {
  --arxiv-crimson: #b31b1b;
  --arxiv-crimson-dark: #8f1515;
  --arxiv-crimson-link: #ffffff;
}

:root.arxiv-crimson-enabled body > header,
:root.arxiv-crimson-enabled .header-breadcrumbs,
:root.arxiv-crimson-enabled .mobile-header,
:root.arxiv-crimson-enabled .desktop-header,
:root.arxiv-crimson-enabled .navbar,
:root.arxiv-crimson-enabled .navigation,
:root.arxiv-crimson-enabled nav[role="navigation"],
:root.arxiv-crimson-enabled header nav,
:root.arxiv-crimson-enabled .tabs,
:root.arxiv-crimson-enabled .is-dark,
:root.arxiv-crimson-enabled .is-black,
:root.arxiv-crimson-enabled .has-background-black,
:root.arxiv-crimson-enabled .has-background-grey,
:root.arxiv-crimson-enabled .has-background-grey-dark {
  background-color: var(--arxiv-crimson) !important;
  border-color: var(--arxiv-crimson-dark) !important;
}

:root.arxiv-crimson-enabled body > header a,
:root.arxiv-crimson-enabled .header-breadcrumbs a,
:root.arxiv-crimson-enabled .mobile-header a,
:root.arxiv-crimson-enabled .desktop-header a,
:root.arxiv-crimson-enabled .navbar a,
:root.arxiv-crimson-enabled .navigation a,
:root.arxiv-crimson-enabled nav[role="navigation"] a,
:root.arxiv-crimson-enabled header nav a,
:root.arxiv-crimson-enabled .tabs a {
  color: var(--arxiv-crimson-link) !important;
}

:root.arxiv-crimson-enabled body > header a:hover,
:root.arxiv-crimson-enabled .navbar a:hover,
:root.arxiv-crimson-enabled nav[role="navigation"] a:hover,
:root.arxiv-crimson-enabled header nav a:hover {
  background-color: var(--arxiv-crimson-dark) !important;
  color: var(--arxiv-crimson-link) !important;
}

:root.arxiv-crimson-enabled body > header input,
:root.arxiv-crimson-enabled header nav input,
:root.arxiv-crimson-enabled .navbar input {
  border-color: var(--arxiv-crimson-dark) !important;
}
```

- [ ] **Step 2: Verify CSS is scoped**

Run: `Select-String -Path styles.css -Pattern ':root.arxiv-crimson-enabled'`

Expected: Multiple matches; no unscoped arXiv color overrides.

### Task 4: Popup UI

**Files:**
- Create: `popup.html`
- Create: `popup.css`
- Create: `popup.js`

- [ ] **Step 1: Create popup HTML**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>arXiv Crimson Navbar</title>
    <link rel="stylesheet" href="popup.css">
  </head>
  <body>
    <main class="popup">
      <div>
        <h1>arXiv Crimson</h1>
        <p>Restore the classic crimson navbar on arXiv HTML pages.</p>
      </div>

      <label class="toggle-row">
        <span>Enabled</span>
        <input id="enabled-toggle" type="checkbox" role="switch">
      </label>
    </main>

    <script src="popup.js"></script>
  </body>
</html>
```

- [ ] **Step 2: Create popup CSS**

```css
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  width: 260px;
  color: #1f1f1f;
  background: #ffffff;
  font-family: Arial, Helvetica, sans-serif;
}

.popup {
  display: grid;
  gap: 16px;
  padding: 16px;
}

h1 {
  margin: 0 0 6px;
  color: #b31b1b;
  font-size: 18px;
  line-height: 1.2;
}

p {
  margin: 0;
  color: #525252;
  font-size: 13px;
  line-height: 1.4;
}

.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  min-height: 38px;
  font-size: 14px;
  font-weight: 700;
}

input[type="checkbox"] {
  width: 42px;
  height: 24px;
  margin: 0;
  accent-color: #b31b1b;
  cursor: pointer;
}
```

- [ ] **Step 3: Create popup JavaScript**

```javascript
const STORAGE_KEY = "enabled";
const toggle = document.getElementById("enabled-toggle");

chrome.storage.sync.get({ [STORAGE_KEY]: true }, (items) => {
  toggle.checked = Boolean(items[STORAGE_KEY]);
});

toggle.addEventListener("change", () => {
  chrome.storage.sync.set({ [STORAGE_KEY]: toggle.checked });
});
```

- [ ] **Step 4: Verify popup references**

Run: `Select-String -Path popup.html,popup.js -Pattern 'popup.css|popup.js|enabled-toggle|chrome.storage.sync'`

Expected: Output includes stylesheet, script, toggle id, and storage use.

### Task 5: README and Verification

**Files:**
- Create: `README.md`

- [ ] **Step 1: Create README**

```markdown
# arXiv Crimson Navbar

A small Chrome extension that restores arXiv's classic crimson navbar/header color on arXiv HTML pages.

## Install Locally

1. Open Chrome.
2. Go to `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select this folder: `D:\ravi\code_project\arxiv_extension`.
6. Open `https://arxiv.org/`.

## Usage

The extension is enabled by default on arXiv HTML pages. Use the toolbar popup to turn the crimson styling on or off.

PDF pages are not targeted.
```

- [ ] **Step 2: Verify manifest file references exist**

Run: `node -e "const fs=require('fs'); const m=JSON.parse(fs.readFileSync('manifest.json','utf8')); const files=[m.action.default_popup,...m.content_scripts.flatMap(s=>[...(s.js||[]),...(s.css||[])])]; for (const file of files) { if (!fs.existsSync(file)) throw new Error(file+' missing'); } console.log('references ok')"`

Expected: `references ok`

- [ ] **Step 3: Commit implementation**

Run:

```bash
git add manifest.json content.js styles.css popup.html popup.css popup.js README.md docs/superpowers/plans/2026-07-01-arxiv-crimson-navbar.md
git commit -m "Add arXiv crimson navbar extension"
```

Expected: Commit succeeds.
