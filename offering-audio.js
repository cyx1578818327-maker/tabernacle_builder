let context;
let noise;
let enabled = true;
try { enabled = sessionStorage.getItem("tabernacle-scene-audio") !== "off"; } catch { /* optional */ }
export const soundEnabled = () => enabled;

export function setSoundEnabled(value) {
  enabled = value;
  try { sessionStorage.setItem("tabernacle-scene-audio", value ? "on" : "off"); } catch { /* optional */ }
  if (enabled) unlockSound();
}

export function unlockSound() {
  if (!enabled) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    if (!context) {
      context = new Audio();
      noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
      const data = noise.getChannelData(0);
      for (let i=0;i<data.length;i++) data[i] = Math.random()*2-1;
    }
    if (context.state === "suspended") context.resume().catch(() => {});
  } catch { /* The activity works when audio is unavailable. */ }
}

function filteredNoise(time, duration, volume, frequency, type) {
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const envelope = context.createGain();
  source.buffer = noise;
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = .62;
  envelope.gain.setValueAtTime(.0001,time);
  envelope.gain.exponentialRampToValueAtTime(volume,time + duration*.18);
  envelope.gain.exponentialRampToValueAtTime(.0001,time + duration);
  source.connect(filter).connect(envelope).connect(context.destination);
  source.start(time, Math.random()*.29, duration+.01);
}

export function sceneSound(kind) {
  if (!enabled || context?.state !== "running") return;
  const time = context.currentTime;
  if (kind === "step") {
    filteredNoise(time,.15,.048,630,"lowpass");
  } else if (kind === "oil") {
    filteredNoise(time,.53,.073,1150,"bandpass");
  } else if (kind === "incense") {
    for (const delay of [0,.085,.15]) filteredNoise(time+delay,.075,.038,2250,"bandpass");
  } else if (kind === "cloth") {
    filteredNoise(time,.32,.045,820,"lowpass");
  } else {
    filteredNoise(time,.10,.054,1580,"bandpass");
    for (const [frequency, volume, duration] of [[548,.033,.18],[923,.022,.11]]) {
      const tone = context.createOscillator();
      const envelope = context.createGain();
      tone.type = "sine";
      tone.frequency.setValueAtTime(frequency,time);
      envelope.gain.setValueAtTime(volume,time);
      envelope.gain.exponentialRampToValueAtTime(.0001,time+duration);
      tone.connect(envelope).connect(context.destination);
      tone.start(time);
      tone.stop(time+duration);
    }
  }
}
