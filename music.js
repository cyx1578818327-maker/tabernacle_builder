const buttons = [...document.querySelectorAll("[data-tabernacle-music]")];

if (buttons.length) {
  const key = "tabernacle-before-the-veil";
  let preference = { enabled: false, time: 0 };
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (saved && Number.isFinite(saved.time)) preference = saved;
  } catch { /* Audio can still be controlled without session storage. */ }

  const audio = new Audio("assets/before-the-veil.mp3");
  audio.loop = true;
  audio.preload = "none";
  audio.volume = .42;
  audio.addEventListener("loadedmetadata", () => {
    if (preference.time > 0 && Number.isFinite(audio.duration)) audio.currentTime = preference.time % audio.duration;
  }, { once: true });

  function show() {
    for (const button of buttons) {
      button.textContent = audio.paused ? (preference.enabled ? "继续配乐" : "播放配乐") : "暂停配乐";
      button.setAttribute("aria-pressed", String(!audio.paused));
    }
  }
  function store() {
    preference.time = audio.currentTime || preference.time;
    try { sessionStorage.setItem(key, JSON.stringify(preference)); } catch { /* Optional persistence. */ }
  }
  function play() {
    return audio.play().then(() => {
      preference.enabled = true;
      store();
    }).catch(() => {
      show();
    });
  }
  for (const button of buttons) {
    button.addEventListener("click", () => {
      if (audio.paused) {
        play();
      } else {
        preference.enabled = false;
        audio.pause();
        store();
      }
    });
  }
  audio.addEventListener("playing", show);
  audio.addEventListener("pause", show);
  window.addEventListener("pagehide", store);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) show();
  });
  show();
  if (preference.enabled) play();
}
