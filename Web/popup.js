import { categories, readPreferences, savePreferences } from "./preferences.js";

const form = document.querySelector("form");
const fields = form.querySelector("fieldset");
const button = form.querySelector("button");
const status = document.querySelector("#status");
const controls = {};

async function initialise() {
  const saved = await readPreferences();
  for (const [key, name] of Object.entries(categories)) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = saved[key];
    label.append(name, input);
    fields.append(label);
    controls[key] = input;
  }

  fields.disabled = false;
  button.disabled = false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  button.disabled = true;
  try {
    const consent = Object.fromEntries(
      Object.entries(controls).map(([key, input]) => [key, input.checked]),
    );
    await savePreferences(consent);
    status.textContent = "Saved. Reload the page to apply your choices.";
  } catch {
    status.textContent = "Couldn’t save your preferences. Try again.";
  } finally {
    button.disabled = false;
  }
});

initialise().catch(() => {
  status.textContent = "Couldn’t load your preferences. Reopen this panel to try again.";
});
