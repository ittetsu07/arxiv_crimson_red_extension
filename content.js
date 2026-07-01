const ROOT_CLASS = "arxiv-crimson-enabled";
const STORAGE_KEY = "enabled";
const LOGO_SELECTOR = ".ds-site-header-logo img";
const CLASSIC_LOGO_PATH = "assets/arxiv-logo-classic.svg";

let isEnabled = true;

function updateLogo(enabled) {
  const logo = document.querySelector(LOGO_SELECTOR);

  if (!logo) {
    return;
  }

  if (enabled) {
    if (!logo.dataset.arxivCrimsonOriginalSrc) {
      logo.dataset.arxivCrimsonOriginalSrc = logo.getAttribute("src");
    }

    logo.setAttribute("src", chrome.runtime.getURL(CLASSIC_LOGO_PATH));
    return;
  }

  if (logo.dataset.arxivCrimsonOriginalSrc) {
    logo.setAttribute("src", logo.dataset.arxivCrimsonOriginalSrc);
    delete logo.dataset.arxivCrimsonOriginalSrc;
  }
}

function applyEnabledState(enabled) {
  isEnabled = enabled;
  document.documentElement.classList.toggle(ROOT_CLASS, enabled);
  updateLogo(enabled);
}

function readEnabledState() {
  chrome.storage.sync.get({ [STORAGE_KEY]: true }, (items) => {
    applyEnabledState(Boolean(items[STORAGE_KEY]));
  });
}

readEnabledState();

const logoObserver = new MutationObserver(() => {
  updateLogo(isEnabled);
});

logoObserver.observe(document.documentElement, {
  childList: true,
  subtree: true
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "sync" || !changes[STORAGE_KEY]) {
    return;
  }

  applyEnabledState(Boolean(changes[STORAGE_KEY].newValue));
});
