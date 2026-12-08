import { rejectOptionalCookies } from "./reject-banner.js";
import ConsentEngine from "./vendor/ConsentEngine.js";
import { readPreferences } from "./preferences.js";
import { showVideoControls } from "./video.js";

function setDarkMode(value) {
  if (["enabled", "system"].includes(value)) {
    document.documentElement.dataset.sptDark = value;
  } else {
    delete document.documentElement.dataset.sptDark;
  }
}

async function applyConsent() {
  const preferences = await readPreferences();
  rejectOptionalCookies(preferences);
  ConsentEngine.topFrameUrl = location.host;
  ConsentEngine.debugValues = { skipHideMethod: true };
  ConsentEngine.generalSettings = {};
  ConsentEngine.singleton = new ConsentEngine(BUNDLED_RULES, preferences, () => {});
}

function inspectPage() {
  return {
    Title: document.title || "Untitled",
    URL: location.href,
    Canonical: document.querySelector('link[rel="canonical"]')?.href || "",
    Description: document.querySelector('meta[name="description"]')?.content || "",
    Language: document.documentElement.lang || "",
    Headings: document.querySelectorAll("h1, h2, h3, h4, h5, h6").length,
    Links: document.links.length,
    Images: document.images.length,
    Videos: document.querySelectorAll("video").length,
  };
}

if (document.contentType === "text/html") {
  browser.runtime?.onMessage.addListener((message, sender, respond) => {
    if (sender.id !== browser.runtime.id) return;
    if (message.action === "video") respond(showVideoControls());
    if (message.action === "inspect") respond(inspectPage());
  });
  browser.storage.onChanged?.addListener((changes, area) => {
    if (area === "local" && changes.darkMode) setDarkMode(changes.darkMode.newValue);
  });
  browser.storage.local.get("darkMode").then(({ darkMode }) => setDarkMode(darkMode)).catch(console.error);
  applyConsent().catch((error) => console.error("Safari Power Tools could not apply consent:", error));
}
