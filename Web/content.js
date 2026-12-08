import ConsentEngine from "./vendor/ConsentEngine.js";
import { readPreferences } from "./preferences.js";

async function applyConsent() {
  if (document.contentType !== "text/html") return;

  const preferences = await readPreferences();
  ConsentEngine.topFrameUrl = location.host;
  ConsentEngine.debugValues = { skipHideMethod: true };
  ConsentEngine.generalSettings = {};
  ConsentEngine.singleton = new ConsentEngine(BUNDLED_RULES, preferences, () => {});
}

applyConsent().catch((error) => console.error("Consent Choice could not start:", error));
