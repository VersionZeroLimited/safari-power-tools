export const categories = {
  A: "Preferences and functionality",
  B: "Performance and analytics",
  D: "Device storage and access",
  E: "Personalised content",
  F: "Advertising",
  X: "Other purposes",
};

const defaults = Object.fromEntries(Object.keys(categories).map((key) => [key, false]));

export async function readPreferences() {
  const { consent } = await browser.storage.local.get("consent");
  return { ...defaults, ...consent };
}

export async function savePreferences(consent) {
  await browser.storage.local.set({ consent });
}
