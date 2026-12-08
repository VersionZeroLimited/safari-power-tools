let overlay;

function visibleArea(video) {
  if (getComputedStyle(video).visibility !== "visible") return 0;
  const rect = video.getBoundingClientRect();
  const width = Math.min(rect.right, innerWidth) - Math.max(rect.left, 0);
  const height = Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0);
  return Math.max(0, width) * Math.max(0, height);
}

function chooseVideo() {
  return [...document.querySelectorAll("video")]
    .map((video) => ({ video, area: visibleArea(video) }))
    .filter(({ area }) => area > 0)
    .sort((a, b) => Number(a.video.paused) - Number(b.video.paused) || b.area - a.area)[0]?.video;
}

export function showVideoControls() {
  const video = chooseVideo();
  if (!video) return { error: "No visible video on this page. Scroll to the player and try again." };
  overlay?.remove();
  overlay = document.createElement("safari-power-video");
  const panel = overlay.attachShadow({ mode: "closed" });
  const container = document.createElement("section");
  container.setAttribute("aria-label", "Video controls");
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  const style = document.createElement("style");
  style.textContent = `
    :host { all: initial; position: fixed; inset-inline: 12px; bottom: max(16px, env(safe-area-inset-bottom)); z-index: 2147483647; pointer-events: none; }
    section { box-sizing: border-box; max-width: 500px; margin-inline: auto; padding: 10px; background: #13221f; color: #fff; border-radius: 14px; display: flex; flex-wrap: wrap; gap: 6px; box-shadow: 0 4px 24px #0006; font: 15px system-ui; pointer-events: auto; }
    button, select { min-height: 44px; padding: 0 10px; border: 0; border-radius: 8px; color: #fff; background: #344842; font: inherit; }
    button:disabled { opacity: .5; }
    span:not(:empty) { flex-basis: 100%; padding: 3px 6px; }
  `;

  function button(label, action) {
    const control = document.createElement("button");
    control.textContent = label;
    control.addEventListener("click", async () => {
      status.textContent = "";
      try {
        await action();
      } catch {
        status.textContent = "That action is unavailable for this video.";
      }
    });
    return control;
  }

  function skip(seconds) {
    if (!video.seekable.length) throw new Error("Video is not seekable");
    const start = video.seekable.start(0);
    const end = video.seekable.end(video.seekable.length - 1);
    video.currentTime = Math.max(start, Math.min(end, video.currentTime + seconds));
  }

  const speed = document.createElement("select");
  speed.setAttribute("aria-label", "Playback speed");
  for (const rate of [...new Set([0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, video.playbackRate])].sort((a, b) => a - b)) {
    speed.add(new Option(`${rate}×`, rate));
  }
  speed.value = String(video.playbackRate);
  speed.addEventListener("change", () => {
    try {
      video.playbackRate = Number(speed.value);
      status.textContent = "";
    } catch {
      status.textContent = "This player does not support that speed.";
      speed.value = String(video.playbackRate);
    }
  });

  const pip = button("PiP", async () => {
    if (video.webkitSupportsPresentationMode?.("picture-in-picture") && video.webkitSetPresentationMode) {
      video.webkitSetPresentationMode(video.webkitPresentationMode === "picture-in-picture" ? "inline" : "picture-in-picture");
    } else if (document.pictureInPictureElement === video) {
      await document.exitPictureInPicture();
    } else {
      await video.requestPictureInPicture();
    }
  });
  pip.setAttribute("aria-label", "Picture in Picture");
  pip.disabled = !video.webkitSupportsPresentationMode?.("picture-in-picture")
    && !(document.pictureInPictureEnabled && video.requestPictureInPicture && !video.disablePictureInPicture);
  const close = button("Close", () => overlay.remove());

  container.append(button("−10 s", () => skip(-10)), speed, button("+10 s", () => skip(10)), pip, close, status);
  panel.append(style, container);
  document.documentElement.append(overlay);
  return { shown: true };
}
