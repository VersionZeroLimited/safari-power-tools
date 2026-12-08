// CookieControl mounts its controls inside an open shadow root. The host can
// exist for several seconds before the buttons become available.
function rejectButton() {
  const cookieYes = document.querySelectorAll('.cky-consent-container [data-cky-tag="reject-button"], .cky-modal [data-cky-tag="detail-reject-button"]');
  const civic = document.querySelector('[id^="cc-v10."]')?.shadowRoot;
  const civicButtons = Array.from(civic?.querySelectorAll("button") ?? [])
    .filter((button) => /^reject all$/i.test(button.textContent.trim()));
  return [...cookieYes, ...civicButtons].find((button) =>
    !button.disabled && button.getClientRects().length && getComputedStyle(button).visibility === "visible");
}

export function rejectOptionalCookies(preferences) {
  if (Object.values(preferences).some(Boolean)) return;
  let attempts = 0;
  function check() {
    const button = rejectButton();
    if (button) {
      button.click();
    } else if (++attempts < 60) {
      setTimeout(check, 1000);
    }
  }
  check();
}
