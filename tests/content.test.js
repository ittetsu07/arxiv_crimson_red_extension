const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

test("swaps and restores the arXiv logo with enabled state", () => {
  const logo = {
    dataset: {},
    attributes: { src: "/static/arxiv-logo.svg" },
    getAttribute(name) {
      return this.attributes[name];
    },
    setAttribute(name, value) {
      this.attributes[name] = value;
    }
  };
  let storageListener;
  let observed = false;

  const context = {
    chrome: {
      runtime: {
        getURL: (path) => `chrome-extension://test/${path}`
      },
      storage: {
        sync: {
          get: (_defaults, callback) => callback({ enabled: true })
        },
        onChanged: {
          addListener: (listener) => {
            storageListener = listener;
          }
        }
      }
    },
    document: {
      documentElement: {
        classList: { toggle() {} }
      },
      querySelector: () => logo
    },
    MutationObserver: class {
      observe() {
        observed = true;
      }
    }
  };

  vm.runInNewContext(fs.readFileSync("content.js", "utf8"), context);

  assert.equal(
    logo.attributes.src,
    "chrome-extension://test/assets/arxiv-logo-classic.svg"
  );
  assert.equal(
    logo.dataset.arxivCrimsonOriginalSrc,
    "/static/arxiv-logo.svg"
  );
  assert.equal(observed, true);

  storageListener({ enabled: { newValue: false } }, "sync");

  assert.equal(logo.attributes.src, "/static/arxiv-logo.svg");
  assert.equal("arxivCrimsonOriginalSrc" in logo.dataset, false);
});
