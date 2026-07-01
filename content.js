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
