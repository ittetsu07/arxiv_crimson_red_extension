# Classic arXiv Logo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Display the supplied classic white arXiv logo whenever the crimson theme is enabled and restore the site's original logo when disabled.

**Architecture:** Bundle the supplied SVG under `assets/` so the extension has no runtime network dependency. The content script will preserve the original logo URL, replace it with a `chrome.runtime.getURL()` asset while enabled, and restore it while disabled.

**Tech Stack:** Chrome Manifest V3, JavaScript, CSS, SVG, PowerShell verification scripts

---

### Task 1: Bundle and expose the classic logo

**Files:**
- Create: `assets/arxiv-logo-classic.svg`
- Modify: `manifest.json`

- [x] **Step 1: Add a failing manifest-and-asset check**

Run:

```powershell
$manifest = Get-Content -Raw manifest.json | ConvertFrom-Json
if (-not (Test-Path assets/arxiv-logo-classic.svg)) { throw 'Classic logo asset missing' }
if ('assets/arxiv-logo-classic.svg' -notin $manifest.web_accessible_resources.resources) { throw 'Classic logo is not web accessible' }
```

Expected: FAIL because the asset and manifest declaration do not exist.

- [x] **Step 2: Download the supplied SVG into the extension**

Download `https://db7dyvz0nk1xy7.archive.ph/R5xhC/70284867703bbf1c09b589ae75265f8cf9704c90.svg` to `assets/arxiv-logo-classic.svg`, preserving the SVG bytes.

- [x] **Step 3: Expose the asset to arXiv pages**

Add this top-level manifest entry:

```json
"web_accessible_resources": [
  {
    "resources": ["assets/arxiv-logo-classic.svg"],
    "matches": ["https://arxiv.org/*"]
  }
]
```

- [x] **Step 4: Run the manifest-and-asset check**

Run the PowerShell command from Step 1.

Expected: PASS with exit code 0.

### Task 2: Swap and restore the logo with theme state

**Files:**
- Modify: `content.js`
- Modify: `styles.css`
- Test: `tests/content.test.js`

- [x] **Step 1: Add a failing source-level behavior check**

Run:

```powershell
$script = Get-Content -Raw content.js
if ($script -notmatch 'assets/arxiv-logo-classic\.svg') { throw 'Classic logo URL missing' }
if ($script -notmatch 'dataset\.arxivCrimsonOriginalSrc') { throw 'Original logo preservation missing' }
if ($script -notmatch 'MutationObserver') { throw 'Late header handling missing' }
```

Expected: FAIL because logo swapping is not implemented.

- [x] **Step 2: Implement reversible logo swapping**

Add a logo selector, preserve the original `src` in `data-arxiv-crimson-original-src`, set the bundled URL when enabled, and restore then remove the data attribute when disabled. Use a `MutationObserver` because the script starts at `document_start` before the header may exist.

- [x] **Step 3: Remove the obsolete CSS image filter**

Delete the `.ds-site-header-logo img` and `.ds-site-header-logo svg` filter rule because the bundled asset is already the requested white logo.

- [x] **Step 4: Run the source-level behavior check**

Run the PowerShell command from Step 1.

Expected: PASS with exit code 0.

- [x] **Step 5: Run the DOM behavior test**

Run:

```powershell
node --test tests/content.test.js
```

Expected: 1 test passes, confirming logo swap, observation, and restoration.

### Task 3: Verify and commit

**Files:**
- Verify: `manifest.json`
- Verify: `content.js`
- Verify: `styles.css`
- Verify: `assets/arxiv-logo-classic.svg`

- [x] **Step 1: Validate all extension files**

Run:

```powershell
$manifest = Get-Content -Raw manifest.json | ConvertFrom-Json
@($manifest.content_scripts.js) + @($manifest.content_scripts.css) | ForEach-Object { if (-not (Test-Path $_)) { throw "Missing manifest file: $_" } }
if (-not (Test-Path assets/arxiv-logo-classic.svg)) { throw 'Missing classic logo' }
git diff --check
```

Expected: PASS with exit code 0 and no diff errors.

- [x] **Step 2: Commit the implementation**

```powershell
git add manifest.json content.js styles.css assets/arxiv-logo-classic.svg
git commit -m "Use classic white arXiv logo"
```
