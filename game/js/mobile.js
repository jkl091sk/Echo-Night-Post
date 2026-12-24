// Android/mobile experience for Echo: Night Post.
(() => {
  const ua = navigator.userAgent || "";
  const mobile = /Android|iPhone|iPad|iPod/i.test(ua) ||
    (matchMedia("(pointer: coarse)").matches && Math.min(innerWidth, innerHeight) < 900);
  if (!mobile) return;

  document.body.classList.add("mobile");
  document.documentElement.classList.add("mobile-root");

  // Keep the game landscape and prevent accidental browser zoom/scroll.
  const viewport = document.querySelector('meta[name="viewport"]');
  if (viewport) viewport.setAttribute("content", "width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover");
  const prevent = e => { if (e.cancelable) e.preventDefault(); };
  document.addEventListener("gesturestart", prevent, { passive: false });
  document.addEventListener("dblclick", e => { if (!e.target.closest("button,input")) prevent(e); }, { passive: false });

  // A compact touch toolbar reuses the original game actions, so desktop logic stays untouched.
  const toolbar = document.createElement("div");
  toolbar.className = "mobile-toolbar";
  toolbar.setAttribute("aria-label", "Игровые действия");
  const actions = [
    ["bEcho", "Эхо", "Record echo"],
    ["bUndo", "Назад", "Undo echo"],
    ["bReset", "Заново", "Restart level"],
    ["bMenu", "Меню", "Open menu"]
  ];
  for (const [id, ru, en] of actions) {
    const source = document.getElementById(id);
    if (!source) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mobile-action";
    button.textContent = (document.documentElement.lang === "en" ? en : ru);
    button.setAttribute("aria-label", en);
    button.addEventListener("click", () => source.click());
    toolbar.append(button);
  }
  document.body.append(toolbar);

  // Use the original movement buttons, but improve pointer capture for simultaneous touch.
  const pad = document.querySelector(".pad");
  if (pad) {
    pad.classList.add("mobile-pad");
    pad.querySelectorAll("button[data-k]").forEach(button => {
      button.type = "button";
      button.setAttribute("aria-label", ({l:"Влево",r:"Вправо",j:"Прыжок"})[button.dataset.k] || button.dataset.k);
      button.addEventListener("pointerdown", e => {
        e.preventDefault();
        try { button.setPointerCapture(e.pointerId); } catch (_) {}
        if (navigator.vibrate) navigator.vibrate(8);
      });
      button.addEventListener("contextmenu", prevent);
    });
  }

  // Unlock/resume WebAudio on the first real user gesture (required by Android WebView).
  let audioUnlocked = false;
  const unlockAudio = () => {
    if (audioUnlocked) return;
    audioUnlocked = true;
    try {
      if (typeof ac !== "undefined" && ac && ac.state === "suspended") ac.resume();
    } catch (_) {}
    if (localStorage.getItem("echo-sound") === "1") {
      const soundButton = document.getElementById("bSound");
      if (soundButton && /выкл|вимк|off/i.test(soundButton.textContent)) soundButton.click();
    }
    document.removeEventListener("pointerdown", unlockAudio, true);
    document.removeEventListener("keydown", unlockAudio, true);
  };
  document.addEventListener("pointerdown", unlockAudio, true);
  document.addEventListener("keydown", unlockAudio, true);

  // Ask Android/browser for landscape and keep the display awake while playing.
  const requestLandscape = () => {
    try {
      if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(() => {});
    } catch (_) {}
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement &&
          localStorage.getItem("echo-full") === "1") {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch (_) {}
  };
  document.addEventListener("pointerdown", requestLandscape, { once: true, passive: true });

  let wakeLock = null;
  const updateWakeLock = async () => {
    if (!("wakeLock" in navigator) || document.visibilityState !== "visible") return;
    try { wakeLock = await navigator.wakeLock.request("screen"); } catch (_) {}
  };
  updateWakeLock();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      updateWakeLock();
      try { if (typeof ac !== "undefined" && ac && ac.state === "suspended") ac.resume(); } catch (_) {}
    } else if (wakeLock) {
      wakeLock.release().catch(() => {});
      wakeLock = null;
    }
  });

  // Rebuild toolbar labels when the in-game language is changed.
  const labels = () => {
    const en = document.documentElement.lang === "en";
    toolbar.querySelectorAll("button").forEach((b, i) => {
      const pair = actions[i];
      if (pair) b.textContent = en ? pair[2] : pair[1];
    });
  };
  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  labels();
})();
