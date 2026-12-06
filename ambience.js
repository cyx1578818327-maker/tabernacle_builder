// Synthesized ambient sound (no audio files): desert wind, crackling fires, the odd distant bleat in camp;
// a hushed room tone with soft lamp crackle in the sanctuary. Off until the visitor turns it on.
const KEY = 'tabernacle-ambience-v1';
const mode = /holy-place/.test(location.pathname) ? 'sanctuary' : 'camp';
const en = /[?&]lang=en\b/.test(location.search);
let ctx = null, master = null, on = false, timers = [];
function noiseBuffer(seconds = 2, brown = false) {
  const b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate), d = b.getChannelData(0); let last = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
  return b;
}
function loopNoise(brown) { const s = ctx.createBufferSource(); s.buffer = noiseBuffer(3, brown); s.loop = true; s.start(); return s; }
function lfo(freq, depth, target, base) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = freq; g.gain.value = depth; o.connect(g); g.connect(target); target.value = base; o.start(); }
function wind(level) {
  const src = loopNoise(false), bp = ctx.createBiquadFilter(), g = ctx.createGain();
  bp.type = 'bandpass'; bp.Q.value = .7; lfo(.05, 260, bp.frequency, 520);
  lfo(.07, level * .55, g.gain, level); src.connect(bp); bp.connect(g); g.connect(master);
  const low = loopNoise(true), lp = ctx.createBiquadFilter(), g2 = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 160; g2.gain.value = level * 1.2;
  low.connect(lp); lp.connect(g2); g2.connect(master);
}
function crackle(level, rate) {
  const buf = noiseBuffer(.2);
  const pop = () => {
    if (!on) return;
    const s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    s.buffer = buf; hp.type = 'highpass'; hp.frequency.value = 1200 + Math.random() * 2500;
    const v = level * (.3 + Math.random()); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .02 + Math.random() * .05);
    s.connect(hp); hp.connect(g); g.connect(master); s.start(t, Math.random() * .15, .08);
    timers.push(setTimeout(pop, rate * (.2 + Math.random() * 1.8)));
  };
  pop();
}
function bleat() {
  if (!on) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), vib = ctx.createOscillator(), vg = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain(), pan = ctx.createStereoPanner?.();
  o.type = 'sawtooth'; const base = 300 + Math.random() * 120; o.frequency.setValueAtTime(base, t); o.frequency.linearRampToValueAtTime(base * .82, t + .7);
  vib.frequency.value = 7; vg.gain.value = 14; vib.connect(vg); vg.connect(o.frequency);
  f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 3;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.018, t + .08); g.gain.setValueAtTime(.018, t + .45); g.gain.exponentialRampToValueAtTime(.0001, t + .8);
  o.connect(f); f.connect(g); (pan ? (pan.pan.value = Math.random() * 1.6 - .8, g.connect(pan), pan) : g).connect(master);
  o.start(t); vib.start(t); o.stop(t + .85); vib.stop(t + .85);
  timers.push(setTimeout(bleat, 14000 + Math.random() * 26000));
}
function start() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (!master) {
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    if (mode === 'camp') { wind(.045); crackle(.05, 260); }
    else { const room = loopNoise(true), lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 110; g.gain.value = .07; room.connect(lp); lp.connect(g); g.connect(master); crackle(.022, 520); wind(.008); }
  }
  ctx.resume();
  on = true;
  if (mode === 'camp' && !timers.length) timers.push(setTimeout(bleat, 5000));
  if (mode === 'sanctuary') crackle(.022, 520);
  master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(1, ctx.currentTime + 2.5);
}
function stop() { on = false; timers.forEach(clearTimeout); timers = []; if (master) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + .8); } }
let pref = false; try { pref = localStorage.getItem(KEY) === '1'; } catch {}
const buttons = [];
function label() { buttons.forEach((b) => { b.textContent = on ? '环境音：开' : '环境音：关'; b.setAttribute('aria-pressed', String(on)); }); }
function toggle() { if (on) stop(); else start(); try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {} label(); }
for (const music of document.querySelectorAll('[data-tabernacle-music]')) {
  const b = document.createElement('button'); b.type = 'button'; b.className = music.className; b.addEventListener('click', toggle);
  music.after(b); buttons.push(b);
}
label();
if (pref) { const once = () => { removeEventListener('pointerdown', once); removeEventListener('keydown', once); if (!on) { start(); label(); } }; addEventListener('pointerdown', once); addEventListener('keydown', once); }
