const STORAGE_KEY = "enabled";
const toggle = document.getElementById("enabled-toggle");

chrome.storage.sync.get({ [STORAGE_KEY]: true }, (items) => {
  toggle.checked = Boolean(items[STORAGE_KEY]);
});

toggle.addEventListener("change", () => {
  chrome.storage.sync.set({ [STORAGE_KEY]: toggle.checked });
});
