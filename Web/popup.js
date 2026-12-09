import { cleanLink, googleMapsPage, mapsLink, searchLink, webURL } from "./links.js";
import { categories, readPreferences, savePreferences } from "./preferences.js";

const get = (id) => document.getElementById(id);
const report = (id, message) => { get(id).textContent = message; };

async function activeTab() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (tab?.id == null) throw new Error("Safari did not provide a current tab.");
  return tab;
}

function onAction(id, event, status, handler) {
  get(id)?.addEventListener(event, async (e) => {
    e.preventDefault();
    const button = e.submitter || (e.currentTarget.matches("button") ? e.currentTarget : null);
    if (button) button.disabled = true;
    report(status, "");
    try {
      await handler(e);
    } catch (error) {
      console.error(error);
      report(status, "Safari couldn’t complete that action. Check your website access and try again.");
    } finally {
      if (button) button.disabled = false;
    }
  });
}

const consentFields = get("preferences").querySelector("fieldset");
async function loadConsent() {
  const saved = await readPreferences();
  for (const [key, name] of Object.entries(categories)) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = key;
    input.checked = saved[key];
    label.append(name, input);
    consentFields.append(label);
  }
  consentFields.disabled = false;
  get("preferences").querySelector("button").disabled = false;
}

onAction("preferences", "submit", "consent-status", async () => {
  const choices = Object.fromEntries([...consentFields.elements].map(({ name, checked }) => [name, checked]));
  await savePreferences(choices);
  report("consent-status", "Saved. New pages use these choices.");
});

const darkMode = get("dark-mode");
async function loadDarkMode() {
  const { darkMode: saved } = await browser.storage.local.get("darkMode");
  if (["off", "enabled", "system"].includes(saved)) darkMode.value = saved;
  darkMode.disabled = false;
}
darkMode.addEventListener("change", async () => {
  darkMode.disabled = true;
  try {
    await browser.storage.local.set({ darkMode: darkMode.value });
    report("dark-status", "");
  } catch (error) {
    console.error(error);
    await loadDarkMode().catch(console.error);
    report("dark-status", "Couldn’t save appearance settings.");
  } finally {
    darkMode.disabled = false;
  }
});

const blocking = get("blocking");
const blocklist = "ads_trackers";
const blocker = browser.declarativeNetRequest;
async function loadBlocking() {
  blocking.checked = (await blocker.getEnabledRulesets()).includes(blocklist);
  blocking.disabled = false;
}
blocking.addEventListener("change", async () => {
  const enabled = blocking.checked;
  blocking.disabled = true;
  try {
    await blocker.updateEnabledRulesets(enabled ? { enableRulesetIds: [blocklist] } : { disableRulesetIds: [blocklist] });
    report("blocking-status", "Reload the page to see the change.");
  } catch (error) {
    console.error(error);
    blocking.checked = !enabled;
    report("blocking-status", "Couldn’t update blocking.");
  } finally {
    blocking.disabled = false;
  }
});

async function messagePage(action) {
  try {
    return await browser.tabs.sendMessage((await activeTab()).id, { action });
  } catch (error) {
    console.error(error);
    report("page-status", "Allow website access for this tab, then reload the page and try again.");
    return null;
  }
}

onAction("video", "click", "page-status", async () => {
  const result = await messagePage("video");
  if (result?.shown) window.close();
  if (result?.error) report("page-status", result.error);
});

onAction("inspect", "click", "page-status", async () => {
  const panel = get("page-info");
  panel.replaceChildren();
  panel.hidden = true;
  const result = await messagePage("inspect");
  if (!result) return;

  for (const [key, value] of Object.entries(result)) {
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = key;
    description.textContent = value === "" ? "—" : value;
    panel.append(term, description);
  }
  panel.hidden = false;
});

onAction("reload", "click", "page-status", async () => {
  await browser.tabs.reload((await activeTab()).id);
  window.close();
});

onAction("reload-all", "click", "tabs-status", async () => {
  const tabs = (await browser.tabs.query({ currentWindow: true })).filter(({ id }) => id != null);
  const results = await Promise.allSettled(tabs.map(({ id }) => browser.tabs.reload(id)));
  const completed = results.filter(({ status }) => status === "fulfilled").length;
  report("tabs-status", `Reloaded ${completed} of ${tabs.length} tabs.`);
});

async function loadPageLinks() {
  const tab = await activeTab();
  const cleaned = cleanLink(tab.url);
  const field = get("clean-link");
  get("copy-link").addEventListener("click", async () => {
    if (!cleaned) {
      report("page-status", "Safari hasn’t shared a web address for this tab.");
      return;
    }

    field.value = cleaned;
    field.hidden = false;
    try {
      await navigator.clipboard.writeText(cleaned);
      report("page-status", "Copied clean link.");
    } catch {
      field.select();
      report("page-status", "Select and copy the clean link above.");
    }
  });

  if (googleMapsPage(tab.url)) get("place").value = tab.url;
}

onAction("search", "submit", "navigation-status", async () => {
  const url = searchLink(get("engine").value, get("query").value);
  if (!url) {
    report("navigation-status", "Enter a search term.");
    return;
  }
  await browser.tabs.create({ url });
  window.close();
});

onAction("maps", "submit", "navigation-status", async () => {
  const url = mapsLink(get("place").value);
  if (!url) {
    report("navigation-status", "Enter a place or a supported Google Maps URL.");
    return;
  }
  await browser.tabs.create({ url });
  window.close();
});

const savedPrefix = "savedPage:";
const savedPages = get("saved-pages");

async function renderSavedPages() {
  const storage = await browser.storage.local.get(null);
  const entries = Object.entries(storage)
    .filter(([key, page]) => key.startsWith(savedPrefix) && webURL(page?.url))
    .sort(([, a], [, b]) => b.savedAt - a.savedAt);
  const items = entries.map(([key, page]) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    const remove = document.createElement("button");
    link.href = page.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = page.title;
    remove.textContent = "Remove";
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove ${page.title}`);
    remove.addEventListener("click", async () => {
      remove.disabled = true;
      try {
        await browser.storage.local.remove(key);
        await renderSavedPages();
        report("reading-status", "Removed.");
      } catch (error) {
        console.error(error);
        remove.disabled = false;
        report("reading-status", "Couldn’t remove that page.");
      }
    });
    item.append(link, remove);
    return item;
  });

  savedPages.replaceChildren(...items);
}

onAction("save-page", "click", "reading-status", async () => {
  const tab = await activeTab();
  const url = cleanLink(tab.url);
  if (!url || tab.incognito) {
    report("reading-status", "Open a website in a regular tab to save it.");
    return;
  }

  const key = savedPrefix + url;
  await browser.storage.local.set({ [key]: { url, title: tab.title || url, savedAt: Date.now() } });
  await renderSavedPages();
  report("reading-status", "Saved for later.");
});

loadConsent().catch(() => report("consent-status", "Couldn’t load cookie preferences."));
loadDarkMode().catch(() => report("dark-status", "Couldn’t load appearance settings."));
loadBlocking().catch(() => report("blocking-status", "Content blocking is unavailable."));
if (savedPages) {
  loadPageLinks().catch(() => { get("copy-link").disabled = true; });
  renderSavedPages().catch(() => report("reading-status", "Couldn’t load saved pages."));
}
