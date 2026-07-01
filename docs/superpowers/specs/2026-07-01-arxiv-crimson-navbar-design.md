# arXiv Crimson Navbar Extension Design

Date: 2026-07-01

## Goal

Build a Chrome extension that restores arXiv's old crimson navigation/header color on arXiv HTML pages. The extension should apply automatically by default and provide a toolbar popup toggle so users can turn the styling off without disabling the extension.

## Scope

Included:

- Chrome Manifest V3 extension.
- Styling for `https://arxiv.org/*` HTML pages, including home, search, listing, and abstract pages.
- Automatic crimson styling when enabled.
- The classic white arXiv logo supplied by the user, bundled with the extension.
- Toolbar popup with an enabled/disabled toggle.
- Persistent preference using Chrome extension storage.

Excluded:

- PDF viewer styling.
- Custom color selection.
- Browser support outside Chromium-based extension APIs.
- Analytics, telemetry, or external network calls.

## Recommended Approach

Use a small content script plus CSS stylesheet:

- `content.js` reads the user's stored enabled state, defaults to enabled, and toggles a class on the document root.
- `styles.css` applies crimson overrides only when that root class is present.
- The popup writes the enabled state to `chrome.storage.sync`.
- The content script listens for storage changes so open arXiv tabs update without a page reload.

This keeps the implementation simple while making the toggle reliable and easy to maintain.

## Architecture

Files:

- `manifest.json`: Manifest V3 metadata, arXiv host match pattern, content scripts, stylesheet, storage permission, and popup action.
- `content.js`: Enables or disables the root class based on `chrome.storage.sync`.
- `assets/arxiv-logo-classic.svg`: Local copy of the supplied classic white arXiv logo.
- `styles.css`: Crimson navbar/header overrides scoped behind the root class.
- `popup.html`: Compact toolbar UI.
- `popup.css`: Popup layout and toggle styling.
- `popup.js`: Reads and writes the enabled state.
- `README.md`: Local install and usage instructions.

## Behavior

Default behavior:

- On arXiv HTML pages, the extension starts enabled unless the user has explicitly turned it off.
- When enabled, the page root receives `arxiv-crimson-enabled`.
- When enabled, the current header logo is replaced with the bundled classic logo.
- When disabled, that class is removed, the original logo source is restored, and arXiv's current styling remains visible.

Popup behavior:

- The popup shows one toggle labeled for restoring the crimson navbar.
- Changing the toggle persists the preference in `chrome.storage.sync`.
- Existing arXiv tabs receive the preference update through the content script's storage listener.

CSS behavior:

- Selectors should target arXiv's top navigation and header surfaces conservatively.
- Overrides should be scoped to `.arxiv-crimson-enabled` to avoid leaking into disabled state.
- CSS should use `!important` only where needed to beat arXiv's own site styles.
- The logo swap should target only the image within `.ds-site-header-logo` and preserve its original source for restoration.

## Error Handling

- If storage reads fail or no preference exists, the extension treats the feature as enabled.
- If a selector no longer matches due to future arXiv markup changes, the page remains usable; only the visual restoration may be incomplete.
- If no matching logo image exists, the extension skips the logo swap without affecting the rest of the theme.
- The extension does not modify page content or interfere with arXiv forms, search, submission links, or login flows.

## Testing

Manual verification:

- Load the unpacked extension in Chrome.
- Visit `https://arxiv.org/`.
- Confirm the top navigation/header uses crimson when enabled.
- Toggle the popup off and confirm the current arXiv styling returns.
- Toggle back on and confirm crimson styling returns without reload.
- Confirm the bundled classic white logo appears only while crimson mode is enabled.
- Visit an abstract page such as `https://arxiv.org/abs/2401.00001` and confirm the same behavior.
- Visit a PDF URL and confirm it is not targeted by the extension's intended HTML styling.

Automated/lightweight checks:

- Validate `manifest.json` is valid JSON.
- Check that all manifest-referenced files exist.
- Optionally run a small script to parse the popup and CSS files for expected class and storage keys.
