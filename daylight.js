import * as T from "./vendor/three.module.js";

export function createDaylight({ scene, renderer, sun, ambient, entryLights = [] }) {
  const indoor = !sun;
  const defaults = { environment: scene.environmentIntensity, ambient: ambient.intensity };
  const lightLevels = entryLights.map((light) => light.intensity);
  const storageKey = "tabernacle-daylight-hour";
  let hour = indoor ? 12 : 16.4;
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (saved !== null && Number.isFinite(Number(saved))) hour = T.MathUtils.clamp(Number(saved), 6, 18);
  } catch { /* The time control also works without browser storage. */ }
  let playing = false, dirty = true, lastShadowTime = -Infinity, lastLabel = "";
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const panel = document.createElement("details");
  panel.className = "daylight-panel";
  panel.innerHTML = `
    <summary>日照 <span data-hour></span></summary>
    <div class="daylight-content">
      <label>日照时刻 <output data-hour></output>
        <input type="range" min="6" max="18" step=".05" aria-label="日照时刻">
      </label>
      <div class="daylight-presets">
        <button type="button" data-time="8">晨光</button>
        <button type="button" data-time="12">正午</button>
        <button type="button" data-time="17">暮光</button>
      </div>
      <button type="button" class="daylight-play" aria-pressed="false">播放日照流转</button>
      <p>${indoor ? "入口的间接光随时刻变化，油灯保持暖光。" : "拖动比较日光、金属反光与影子的变化。"}<br>播放时约四分钟走过一个白昼，日照为观感模拟。</p>
    </div>`;
  document.getElementById("world").append(panel);
  const slider = panel.querySelector("input");
  const play = panel.querySelector(".daylight-play");
  const labels = [...panel.querySelectorAll("[data-hour]")];
  function save() {
    try { sessionStorage.setItem(storageKey, String(hour)); } catch { /* Optional session preference. */ }
  }
  function toggle(value) {
    playing = value;
    play.setAttribute("aria-pressed", String(value));
    play.textContent = value ? "暂停日照流转" : "播放日照流转";
    if (!value) save();
  }
  slider.oninput = () => {
    toggle(false);
    hour = Number(slider.value);
    dirty = true;
    save();
  };
  panel.querySelectorAll("[data-time]").forEach((button) => {
    button.onclick = () => {
      toggle(false);
      hour = Number(button.dataset.time);
      dirty = true;
      save();
    };
  });
  play.onclick = () => toggle(!playing);
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) toggle(false);
  });

  const morning = new T.Color(0xd2b08d), noon = new T.Color(0xb7c9d6), evening = new T.Color(0xd8a47a);
  const fogMorning = new T.Color(0xc8b39a), fogNoon = new T.Color(0xc4b8a3), fogEvening = new T.Color(0xcfae8c);
  const warmSun = new T.Color(0xffbc79), clearSun = new T.Color(0xffedd4);
  function apply(clock) {
    const daylight = Math.max(0, Math.sin((hour - 6) / 12 * Math.PI));
    const softness = T.MathUtils.smoothstep(daylight, .04, .93);
    ambient.intensity = defaults.ambient * (.62 + .38 * softness);
    scene.environmentIntensity = defaults.environment * (.68 + .32 * softness);
    if (sun) {
      const arc = (hour - 6) / 12 * Math.PI;
      sun.position.set(-18, 5 + Math.sin(arc) * 65, Math.cos(arc) * 61);
      sun.intensity = 1.65 + 2.75 * Math.sqrt(daylight);
      sun.color.copy(warmSun).lerp(clearSun, softness);
      renderer.toneMappingExposure = 1.12 + .06 * softness;
      const horizon = hour < 12 ? morning : evening;
      scene.background.copy(horizon).lerp(noon, softness);
      if (scene.fog) scene.fog.color.copy(hour < 12 ? fogMorning : fogEvening).lerp(fogNoon, softness);
      // Refresh the large static shadow map at a lower rate while the sun moves.
      if (clock - lastShadowTime >= .16 || !playing) {
        sun.shadow.needsUpdate = true;
        renderer.shadowMap.needsUpdate = true;
        lastShadowTime = clock;
      }
    }
    entryLights.forEach((light, index) => {
      light.intensity = lightLevels[index] * (.45 + .55 * softness);
      light.color.copy(warmSun).lerp(clearSun, softness * .74);
    });
    const minute = Math.round(hour * 60);
    const label = String(Math.floor(minute / 60)).padStart(2, "0") + "∶" + String(minute % 60).padStart(2, "0");
    slider.value = String(hour);
    slider.setAttribute("aria-valuetext", label);
    if (label !== lastLabel) {
      labels.forEach((node) => { node.textContent = label; });
      lastLabel = label;
    }
    dirty = false;
  }
  apply(0);
  return {
    frame(dt, clock) {
      if (playing) {
        hour += dt * .05;
        if (hour > 18) hour = 6;
        dirty = true;
      }
      if (dirty) apply(clock);
    },
  };
}
