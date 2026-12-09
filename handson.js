// Hands-on mini-games shared by the story chapters: untie a bundle, measure and prepare at a table,
// character reactions, a stamp ceremony and a short reflection kept in the journal.
const NS = 'http://www.w3.org/2000/svg';
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); parent?.append(e); return e; };
const html = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

let audio = null;
function tone(kind) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime, g = audio.createGain(); g.connect(audio.destination);
    if (kind === 'stamp') {
      const o = audio.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + .18);
      g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); o.connect(g); o.start(t); o.stop(t + .4);
      const b = audio.createOscillator(), g2 = audio.createGain(); b.type = 'triangle'; b.frequency.value = 784; g2.gain.setValueAtTime(0, t + .25); g2.gain.linearRampToValueAtTime(.12, t + .3); g2.gain.exponentialRampToValueAtTime(.001, t + 1.6); b.connect(g2); g2.connect(audio.destination); b.start(t + .25); b.stop(t + 1.7);
    } else if (kind === 'pour') {
      const n = audio.createBufferSource(), buf = audio.createBuffer(1, audio.sampleRate * .25, audio.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) * .35;
      const f = audio.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; n.buffer = buf; n.connect(f); f.connect(g); g.gain.value = .5; n.start(t);
    } else {
      const o = audio.createOscillator(); o.type = 'triangle'; o.frequency.value = kind === 'good' ? 660 : 330;
      g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); o.connect(g); o.start(t); o.stop(t + .4);
    }
  } catch {}
}
export const playTone = tone;

// A character speaks back: a portrait with a mood, instead of a red error line.
export function reaction(parent, { name, initial, mood = 'calm', line, hue = '#8e5f4a' }) {
  const box = html('div', 'hs-reaction is-' + mood); box.setAttribute('role', 'status');
  const face = html('span', 'hs-face', initial); face.style.setProperty('--hue', hue);
  const brow = html('i', 'hs-mood'); brow.textContent = mood === 'happy' ? '☺' : mood === 'worried' ? '…' : '';
  face.append(brow);
  const words = html('div', 'hs-words'); words.append(html('strong', '', name), html('p', '', line));
  box.append(face, words); parent.append(box);
  requestAnimationFrame(() => box.scrollIntoView?.({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' }));
  if (mood === 'worried') tone('soft'); else if (mood === 'happy') tone('good');
  return box;
}

// Untie the cord of a cloth bundle by pulling it three times, then the cloth opens.
export function mountUntie(parent, { tr, onDone }) {
  const wrap = html('div', 'hs-stage hs-untie');
  const svg = el('svg', { viewBox: '0 0 360 220', role: 'img', 'aria-label': tr('一个用麻绳系住的布包', 'A cloth bundle tied with cord') }, wrap);
  el('ellipse', { cx: 180, cy: 192, rx: 130, ry: 14, fill: '#0004' }, svg);
  el('rect', { x: 20, y: 170, width: 320, height: 26, rx: 6, fill: '#6b4a2e' }, svg);
  const flour = el('ellipse', { cx: 180, cy: 160, rx: 0, ry: 0, fill: '#f3ead6' }, svg);
  const cloth = el('path', { d: 'M95 168 Q100 95 180 80 Q260 95 265 168 Z', fill: '#c9b48e', stroke: '#8d7653', 'stroke-width': 2 }, svg);
  const flapL = el('path', { d: 'M150 82 L180 60 L210 82 Z', fill: '#bda57c' }, svg);
  const cord = el('path', { d: 'M150 92 Q180 104 210 92', fill: 'none', stroke: '#7a4d27', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
  const knot = el('g', { class: 'hs-knot', tabindex: 0, role: 'button', 'aria-label': tr('拉开绳结', 'Pull the knot') }, svg);
  el('circle', { cx: 180, cy: 98, r: 11, fill: '#8a5a2f', stroke: '#5a3519', 'stroke-width': 2 }, knot);
  const end = el('path', { d: 'M184 104 Q196 128 214 136', fill: 'none', stroke: '#7a4d27', 'stroke-width': 4, 'stroke-linecap': 'round' }, knot);
  el('circle', { cx: 180, cy: 98, r: 26, fill: 'transparent' }, knot);
  const hint = html('p', 'hs-hint', tr('拖动或连续点按绳头，把绳结拉开（0/3）', 'Drag or tap the cord end to loosen the knot (0/3)'));
  wrap.append(hint); parent.append(wrap);
  let pulls = 0, startX = null;
  const pull = () => {
    if (pulls >= 3) return; pulls++; tone('soft');
    end.setAttribute('d', `M184 104 Q${196 + pulls * 10} ${128 + pulls * 6} ${214 + pulls * 22} ${136 + pulls * 10}`);
    cord.setAttribute('stroke-width', String(5 - pulls)); hint.textContent = tr(`再拉一下……（${pulls}/3）`, `Keep pulling… (${pulls}/3)`);
    if (pulls === 3) {
      knot.blur(); knot.style.opacity = '0'; knot.style.pointerEvents = 'none'; cord.style.opacity = '0'; flapL.style.opacity = '0';
      setTimeout(() => { knot.style.display = 'none'; }, 500);
      cloth.setAttribute('d', 'M40 170 Q90 150 180 152 Q270 150 320 170 Z');
      flour.setAttribute('rx', '72'); flour.setAttribute('ry', '22');
      hint.textContent = tr('包布打开了：里面是细面。', 'The cloth falls open: fine flour inside.');
      setTimeout(onDone, reduceMotion() ? 200 : 1100);
    }
  };
  knot.addEventListener('pointerdown', e => { startX = e.clientX; knot.setPointerCapture?.(e.pointerId); });
  knot.addEventListener('pointerup', e => { if (startX !== null) { pull(); startX = null; } });
  knot.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pull(); } });
  return wrap;
}

// The preparation table: choose a measure, hold to pour flour, drag gifts into the bowl or keep them out.
export function mountWorkbench(parent, { tr, state: getState, setAmount, toggle, onConfirm }) {
  const S = typeof getState === 'function' ? getState : () => getState;
  const wrap = html('div', 'hs-stage hs-bench');
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'group', 'aria-label': tr('预备台', 'Preparation table') }, wrap);
  const defs = el('defs', {}, svg);
  const lg = el('linearGradient', { id: 'hsWood', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#7d5636' }, lg); el('stop', { offset: 1, 'stop-color': '#4e3220' }, lg);
  el('rect', { x: 0, y: 230, width: 640, height: 100, fill: 'url(#hsWood)', rx: 10 }, svg);
  el('rect', { x: 0, y: 226, width: 640, height: 8, fill: '#9a724c', rx: 4 }, svg);

  // flour sack
  const sack = el('g', { class: 'hs-item hs-sack', tabindex: 0, role: 'button' }, svg);
  el('path', { d: 'M40 228 Q30 150 62 120 L120 120 Q152 150 142 228 Z', fill: '#d8c7a2', stroke: '#9b845d', 'stroke-width': 2 }, sack);
  el('path', { d: 'M62 120 Q90 104 120 120', fill: '#efe5cf' }, sack);
  el('text', { x: 91, y: 186, 'text-anchor': 'middle', class: 'hs-label' }, sack).textContent = tr('细面', 'Flour');
  el('text', { x: 91, y: 206, 'text-anchor': 'middle', class: 'hs-sub' }, sack).textContent = tr('按住倒出', 'Hold to pour');

  // measures
  const measures = [
    { id: 'whole', x: 190, w: 92, h: 76, zh: '一伊法', en: 'An ephah', shape: 'basket' },
    { id: 'tenth', x: 292, w: 46, h: 44, zh: '十分之一伊法', en: 'Tenth of an ephah', shape: 'jar' },
    { id: 'unmeasured', x: 376, w: 52, h: 22, zh: '随手一撮', en: 'A pinch', shape: 'dish' },
  ];
  let chosen = S().selection.flour ? S().amount : null, fill = chosen ? 1 : 0;
  const mEls = {};
  for (const m of measures) {
    const g = el('g', { class: 'hs-item hs-measure', tabindex: 0, role: 'button', 'data-id': m.id }, svg);
    const top = 228 - m.h;
    if (m.shape === 'basket') el('path', { d: `M${m.x} ${top} L${m.x + m.w} ${top} L${m.x + m.w - 10} 228 L${m.x + 10} 228 Z`, fill: '#a07a46', stroke: '#6c4f2a', 'stroke-width': 2 }, g);
    else if (m.shape === 'jar') el('path', { d: `M${m.x + 6} ${top} L${m.x + m.w - 6} ${top} Q${m.x + m.w + 4} ${top + 20} ${m.x + m.w - 4} 228 L${m.x + 4} 228 Q${m.x - 4} ${top + 20} ${m.x + 6} ${top} Z`, fill: '#b5774a', stroke: '#7a4a28', 'stroke-width': 2 }, g);
    else el('path', { d: `M${m.x} ${top} Q${m.x + m.w / 2} 236 ${m.x + m.w} ${top} Z`, fill: '#8c6a48', stroke: '#5e4429', 'stroke-width': 2 }, g);
    const level = el('rect', { x: m.x + 8, y: 226, width: m.w - 16, height: 0, fill: '#f4ecda', rx: 3 }, g);
    el('text', { x: m.x + m.w / 2, y: 252, 'text-anchor': 'middle', class: 'hs-label hs-small' }, g).textContent = tr(m.zh, m.en);
    mEls[m.id] = { g, level, m };
  }

  // bowl (drop zone)
  const bowl = el('g', { class: 'hs-bowl' }, svg);
  el('ellipse', { cx: 520, cy: 214, rx: 78, ry: 14, fill: '#0003' }, bowl);
  el('path', { d: 'M446 176 Q450 226 520 228 Q590 226 594 176 Z', fill: '#a8613b', stroke: '#6e3a1f', 'stroke-width': 2 }, bowl);
  el('ellipse', { cx: 520, cy: 176, rx: 74, ry: 13, fill: '#7a3f22' }, bowl);
  const heap = el('ellipse', { cx: 520, cy: 176, rx: 0, ry: 0, fill: '#f4ecda' }, bowl);
  const oilPool = el('ellipse', { cx: 505, cy: 178, rx: 0, ry: 0, fill: '#d6a93a', opacity: .85 }, bowl);
  const grains = el('g', { opacity: 0 }, bowl);
  for (let i = 0; i < 9; i++) el('circle', { cx: 520 + (i % 3 - 1) * 14 + 8, cy: 172 + Math.floor(i / 3) * 3, r: 3.2, fill: '#e9d8a6', stroke: '#b89a55' }, grains);
  el('text', { x: 520, y: 252, 'text-anchor': 'middle', class: 'hs-label hs-small' }, bowl).textContent = tr('陶盆', 'Bowl');

  // gifts: oil and frankincense, draggable
  const gifts = [
    { id: 'oil', x: 445, y: 70, zh: '邻舍送的油', en: 'Oil (a gift)' },
    { id: 'incense', x: 545, y: 70, zh: '乳香', en: 'Frankincense' },
  ];
  const gEls = {};
  for (const gift of gifts) {
    const g = el('g', { class: 'hs-item hs-gift', tabindex: 0, role: 'button', 'data-id': gift.id }, svg);
    if (gift.id === 'oil') {
      el('path', { d: 'M-14 30 Q-18 0 -6 -8 L-6 -20 L6 -20 L6 -8 Q18 0 14 30 Z', fill: '#c98b3a', stroke: '#7c4e16', 'stroke-width': 2 }, g);
      el('rect', { x: -8, y: -26, width: 16, height: 7, rx: 2, fill: '#6b4421' }, g);
    } else {
      el('path', { d: 'M-20 18 Q0 34 20 18 Z', fill: '#8c6a48', stroke: '#5e4429', 'stroke-width': 2 }, g);
      for (let i = 0; i < 6; i++) el('circle', { cx: -10 + (i % 3) * 10, cy: 12 - Math.floor(i / 3) * 6, r: 4, fill: '#ecdcac', stroke: '#b89a55' }, g);
    }
    el('text', { x: 0, y: 52, 'text-anchor': 'middle', class: 'hs-label hs-small' }, g).textContent = tr(gift.zh, gift.en);
    gEls[gift.id] = { g, gift };
  }

  const status = html('p', 'hs-hint'); status.setAttribute('aria-live', 'polite');
  const controls = html('div', 'hs-controls');
  const pourBtn = html('button', '', tr('倒一勺细面', 'Pour a scoop')); pourBtn.type = 'button';
  const resetBtn = html('button', '', tr('清空重来', 'Start over')); resetBtn.type = 'button';
  const done = html('button', 'pilot-primary', tr('把这份预备拿给拿娅看', 'Show Naya this preparation')); done.type = 'button';
  // Plain buttons mirror the table, so it works with large fingers, keyboards and screen readers.
  const picks = html('div', 'hs-picks');
  const mBtns = measures.map(m => { const b = html('button', 'hs-pick', tr(m.zh, m.en)); b.type = 'button'; b.onclick = () => choose(m.id); picks.append(b); return [m.id, b]; });
  const gBtns = gifts.map(gf => { const b = html('button', 'hs-pick'); b.type = 'button'; b.onclick = () => { toggle(gf.id); tone('soft'); sync(); }; picks.append(b); return [gf, b]; });
  controls.append(pourBtn, resetBtn, done);
  wrap.append(status, picks, controls); parent.append(wrap);

  function sync() {
    for (const { g, level, m } of Object.values(mEls)) {
      const on = chosen === m.id; g.classList.toggle('is-chosen', on);
      const hgt = (on ? fill : 0) * (m.h - 8); level.setAttribute('y', String(226 - hgt)); level.setAttribute('height', String(hgt));
    }
    const amountIn = S().selection.flour && chosen;
    const size = !amountIn ? 0 : chosen === 'whole' ? 1 : chosen === 'tenth' ? .55 : .2;
    heap.setAttribute('rx', String(64 * size)); heap.setAttribute('ry', String(16 * size)); heap.setAttribute('cy', String(176 - 8 * size));
    oilPool.setAttribute('rx', S().selection.oil ? '30' : '0'); oilPool.setAttribute('ry', S().selection.oil ? '6' : '0');
    grains.setAttribute('opacity', S().selection.incense ? '1' : '0');
    for (const { g, gift } of Object.values(gEls)) {
      const inBowl = S().selection[gift.id];
      const [x, y] = inBowl ? [gift.id === 'oil' ? 470 : 570, 128] : [gift.x, gift.y];
      g.setAttribute('transform', `translate(${x} ${y})`); g.classList.toggle('is-in', inBowl);
      g.setAttribute('aria-label', tr(inBowl ? `${gift.zh}：已放进陶盆，点一下拿出来` : `${gift.zh}：点一下放进陶盆`, inBowl ? `${gift.en}: in the bowl, tap to take out` : `${gift.en}: tap to put in the bowl`));
    }
    for (const [id, b] of mBtns) { b.classList.toggle('is-on', chosen === id); b.setAttribute('aria-pressed', String(chosen === id)); }
    for (const [gf, b] of gBtns) { const inB = S().selection[gf.id]; b.textContent = tr((inB ? '拿出：' : '放进陶盆：') + gf.zh, (inB ? 'Take out: ' : 'Put in bowl: ') + gf.en); b.classList.toggle('is-on', !!inB); }
    sack.setAttribute('aria-label', tr('细面口袋：按住把细面倒进选好的量器', 'Flour sack: hold to pour into the chosen measure'));
    for (const { g, m } of Object.values(mEls)) g.setAttribute('aria-label', tr(`量器：${m.zh}${chosen === m.id ? '（已选）' : ''}`, `Measure: ${m.en}${chosen === m.id ? ' (chosen)' : ''}`));
    status.textContent = !chosen ? tr('① 先点一个量器。② 按住细面口袋倒面，把量器装满。③ 决定油和乳香要不要放进陶盆。', '① Pick a measure. ② Hold the flour sack to fill it. ③ Decide whether the oil and frankincense go into the bowl.')
      : fill < 1 ? tr(`正在装：${Math.round(fill * 100)}%`, `Filling: ${Math.round(fill * 100)}%`)
        : tr('量好了，已倒进陶盆。再看看旁边的油和乳香。', 'Measured and poured into the bowl. Now consider the oil and frankincense.');
  }
  function choose(id) { if (chosen !== id) { chosen = id; fill = 0; if (S().selection.flour) toggle('flour'); } tone('soft'); sync(); }
  function pour(step) {
    if (!chosen) { status.textContent = tr('先选一个量器。', 'Choose a measure first.'); return; }
    if (fill >= 1) return;
    fill = Math.min(1, fill + step);
    if (fill >= 1) { tone('pour'); setAmount(chosen); if (!S().selection.flour) toggle('flour'); }
    sync();
  }
  let timer = null;
  const startPour = e => { e.preventDefault(); clearInterval(timer); timer = setInterval(() => pour(.06), 60); };
  const stopPour = () => { clearInterval(timer); timer = null; };
  sack.addEventListener('pointerdown', startPour); addEventListener('pointerup', stopPour); sack.addEventListener('pointerleave', stopPour);
  sack.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pour(.34); } });
  pourBtn.onclick = () => pour(.34);
  for (const { g, m } of Object.values(mEls)) { g.addEventListener('click', () => choose(m.id)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(m.id); } }); }

  // drag gifts into or out of the bowl; a tap toggles too
  const pt = svg.createSVGPoint();
  const toSvg = e => { pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };
  for (const { g, gift } of Object.values(gEls)) {
    let drag = null;
    g.addEventListener('pointerdown', e => { drag = { start: toSvg(e), moved: false }; g.setPointerCapture?.(e.pointerId); g.classList.add('is-dragging'); });
    g.addEventListener('pointermove', e => { if (!drag) return; const p = toSvg(e); if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 6) drag.moved = true; if (drag.moved) g.setAttribute('transform', `translate(${p.x} ${p.y})`); });
    g.addEventListener('pointerup', e => {
      if (!drag) return; const p = toSvg(e); g.classList.remove('is-dragging');
      const overBowl = Math.hypot(p.x - 520, p.y - 180) < 85;
      if (!drag.moved || overBowl !== S().selection[gift.id]) { toggle(gift.id); tone(drag.moved ? 'pour' : 'soft'); }
      drag = null; sync();
    });
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(gift.id); sync(); } });
  }
  resetBtn.onclick = () => { for (const id of ['flour', 'oil', 'incense']) if (S().selection[id]) toggle(id); chosen = null; fill = 0; sync(); };
  done.onclick = () => onConfirm();
  sync();
  return { sync, el: wrap };
}

// Stamp lands on the journal page with a thump.
export function stampCeremony(parent, { svg, title, verse, cite, fresh }) {
  const page = html('div', 'hs-ceremony' + (fresh ? ' is-fresh' : ''));
  const seal = html('div', 'hs-seal'); seal.innerHTML = svg; seal.setAttribute('role', 'img'); seal.setAttribute('aria-label', title);
  const ink = html('span', 'hs-ink');
  page.append(ink, seal, html('h3', 'hs-seal-title', title));
  if (verse) { const v = html('blockquote', 'hs-verse', verse); if (cite) v.append(html('cite', '', cite)); page.append(v); }
  parent.append(page);
  if (fresh) setTimeout(() => tone('stamp'), reduceMotion() ? 0 : 420);
  return page;
}

// A quiet question for adults; the answer stays in this browser's journal.
export function reflection(parent, { tr, key, prompt }) {
  const box = html('div', 'hs-reflect');
  box.append(html('h3', '', tr('默想片刻', 'A moment to reflect')), html('p', '', prompt));
  const area = html('textarea'); area.rows = 3; area.placeholder = tr('写下一两句，只保存在这台设备的手记里。', 'Write a line or two; it stays in this device’s journal.');
  try { area.value = localStorage.getItem(key) || ''; } catch {}
  const saved = html('small', 'hs-saved');
  area.addEventListener('input', () => { try { localStorage.setItem(key, area.value); saved.textContent = tr('已收进手记', 'Saved to your journal'); } catch {} });
  box.append(area, saved); parent.append(box);
  return box;
}

// A small loom: pick a heddle rod to lift alternate warps, then throw the shuttle through the shed.
export function mountLoom(parent, { tr, woven, onPass, rows = 4, flip = () => false }) {
  const wrap = html('div', 'hs-stage hs-loom');
  const svg = el('svg', { viewBox: '0 0 640 320', role: 'group', 'aria-label': tr('织布机', 'A small loom') }, wrap);
  const W = [170, 230, 290, 350, 410, 470], rowY = i => 262 - i * 24, colours = ['#2f4f8f', '#5b2f6e', '#a3262a', '#efe9dc'];
  el('rect', { x: 130, y: 26, width: 380, height: 12, rx: 5, fill: '#7d5636' }, svg);
  el('rect', { x: 130, y: 278, width: 380, height: 14, rx: 5, fill: '#7d5636' }, svg);
  el('rect', { x: 118, y: 20, width: 12, height: 280, rx: 5, fill: '#5e3f27' }, svg);
  el('rect', { x: 510, y: 20, width: 12, height: 280, rx: 5, fill: '#5e3f27' }, svg);
  const cloth = el('g', {}, svg);
  const warps = W.map((x, i) => { const g = el('g', {}, svg); const line = el('line', { x1: x, y1: 38, x2: x, y2: 278, stroke: '#efe7d4', 'stroke-width': 5, 'stroke-linecap': 'round' }, g); el('text', { x, y: 312, 'text-anchor': 'middle', class: 'hs-label hs-small' }, svg).textContent = String(i + 1); return { g, line, x }; });
  const rods = [
    { id: 'odd', lift: [0, 2, 4], y: 60, zh: '综杆甲 · 提起 1、3、5', en: 'Rod A · lifts 1, 3, 5' },
    { id: 'even', lift: [1, 3, 5], y: 92, zh: '综杆乙 · 提起 2、4、6', en: 'Rod B · lifts 2, 4, 6' },
  ];
  const rodEls = rods.map(r => {
    const g = el('g', { class: 'hs-item hs-rod', tabindex: 0, role: 'button', 'data-id': r.id }, svg);
    el('rect', { x: 16, y: r.y - 16, width: 494, height: 32, fill: 'transparent', class: 'hs-hit' }, g);
    el('rect', { x: 20, y: r.y - 14, width: 96, height: 28, rx: 8, fill: '#3b2f22', stroke: '#c6a776', 'stroke-width': 1.5 }, g);
    el('text', { x: 68, y: r.y + 5, 'text-anchor': 'middle', class: 'hs-label hs-small' }, g).textContent = r.id === 'odd' ? tr('综杆甲', 'Rod A') : tr('综杆乙', 'Rod B');
    for (const i of r.lift) el('circle', { cx: W[i], cy: r.y, r: 5, fill: '#c6a776' }, g);
    el('line', { x1: 116, y1: r.y, x2: 500, y2: r.y, stroke: '#c6a77666', 'stroke-width': 2, 'stroke-dasharray': '4 6' }, g);
    g.setAttribute('aria-label', tr(r.zh, r.en)); return { g, r };
  });
  const shuttle = el('g', { class: 'hs-item hs-shuttle', tabindex: 0, role: 'button', 'aria-label': tr('梭子：拖过经线或点“投梭”', 'Shuttle: drag across or press Throw') }, svg);
  el('path', { d: 'M-30 0 Q-18 -10 0 -10 L18 -10 Q30 -10 40 0 Q30 10 18 10 L0 10 Q-18 10 -30 0 Z', fill: '#b5874f', stroke: '#6b4a24', 'stroke-width': 2 }, shuttle);
  el('rect', { x: -6, y: -4, width: 16, height: 8, rx: 3, fill: '#3b2a17' }, shuttle);
  const hint = html('p', 'hs-hint'); hint.setAttribute('aria-live', 'polite');
  const controls = html('div', 'hs-controls');
  const throwBtn = html('button', 'pilot-primary', tr('投梭', 'Throw the shuttle')); throwBtn.type = 'button';
  controls.append(throwBtn); wrap.append(hint, controls); parent.append(wrap);
  let rod = null, busy = false;
  function drawCloth() {
    cloth.replaceChildren();
    for (let i = 0; i < woven(); i++) {
      const y = rowY(i), c = colours[i % colours.length], over = (i % 2 === 0) !== flip();
      el('line', { x1: 140, y1: y, x2: 500, y2: y, stroke: c, 'stroke-width': 12, 'stroke-linecap': 'round' }, cloth);
      W.forEach((x, k) => { if ((k % 2 === 0) !== over) el('rect', { x: x - 3.5, y: y - 8, width: 7, height: 16, rx: 2, fill: '#efe7d4' }, cloth); });
    }
  }
  function sync() {
    const n = woven();
    rodEls.forEach(({ g, r }) => g.classList.toggle('is-chosen', rod === r.id));
    warps.forEach((w, i) => { const lifted = rod && rods.find(r => r.id === rod).lift.includes(i); w.line.setAttribute('x2', String(w.x)); w.g.setAttribute('transform', lifted ? 'translate(0 -6)' : ''); w.line.setAttribute('stroke', lifted ? '#fff7dc' : '#d9cfb8'); });
    shuttle.setAttribute('transform', `translate(70 ${n < rows ? rowY(n) : rowY(rows - 1)})`);
    drawCloth();
    hint.textContent = n >= rows ? tr('四纬都织好了。', 'All four rows are woven.') : !rod ? tr(`第 ${n + 1} 纬：先点一根综杆，提起一半经线。`, `Row ${n + 1}: choose a heddle rod to lift half the warps.`) : tr(`第 ${n + 1} 纬：把梭子拖过经线，或按“投梭”。`, `Row ${n + 1}: drag the shuttle across, or press Throw.`);
    throwBtn.disabled = n >= rows;
  }
  function pass() {
    if (busy || woven() >= rows) return;
    if (!rod) { hint.textContent = tr('先点一根综杆。', 'Choose a heddle rod first.'); tone('soft'); return; }
    const pattern = rod === 'even' ? 'over' : 'under';
    busy = true; const y = rowY(woven()), t0 = performance.now(), dur = reduceMotion() ? 0 : 420;
    const finish = () => { busy = false; const ok = onPass(pattern); if (ok) { tone('pour'); rod = null; } sync(); };
    const step = now => { const k = dur ? Math.min(1, (now - t0) / dur) : 1; shuttle.setAttribute('transform', `translate(${70 + k * 490} ${y})`); if (k < 1) requestAnimationFrame(step); else finish(); };
    if (dur) requestAnimationFrame(step); else finish();
  }
  rodEls.forEach(({ g, r }) => { g.addEventListener('click', () => { rod = r.id; tone('soft'); sync(); }); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rod = r.id; sync(); } }); });
  let dragX = null;
  shuttle.addEventListener('pointerdown', e => { dragX = e.clientX; shuttle.setPointerCapture?.(e.pointerId); });
  shuttle.addEventListener('pointerup', e => { if (dragX !== null && e.clientX - dragX > 30) pass(); else if (dragX !== null) pass(); dragX = null; });
  shuttle.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pass(); } });
  throwBtn.onclick = pass;
  sync();
  return { sync };
}

// Drag cloth swatches (or tap one, then tap a place) to match them with where they belong.
export function mountSorter(parent, { tr, items, targets, get, assign, onConfirm, confirmLabel }) {
  const wrap = html('div', 'hs-stage hs-sorter');
  const tray = html('div', 'hs-tray'), board = html('div', 'hs-targets');
  const hint = html('p', 'hs-hint', tr('把上方的卡片拖到它该去的位置；也可以先点卡片，再点位置。', 'Drag each card to where it belongs, or tap a card and then a place.')); hint.setAttribute('aria-live', 'polite');
  let picked = null;
  const chip = it => { const c = html('button', 'hs-swatch'); c.type = 'button'; c.dataset.id = it.id; c.style.background = it.swatch; c.append(html('span', '', it.label)); return c; };
  function sync() {
    tray.replaceChildren(); board.replaceChildren();
    const a = get();
    for (const it of items) if (!a[it.id]) tray.append(chip(it));
    if (!tray.children.length) tray.append(html('small', 'hs-empty', tr('都已放好', 'All placed')));
    for (const tg of targets) {
      const box = html('div', 'hs-target'); box.dataset.id = tg.id; box.tabIndex = 0; box.setAttribute('role', 'button'); box.setAttribute('aria-label', tr('放到：', 'Place in: ') + tg.label);
      const art = html('div', 'hs-target-art'); art.style.background = tg.art; box.append(art, html('strong', '', tg.label));
      const slot = html('div', 'hs-slot');
      for (const it of items) if (a[it.id] === tg.id) slot.append(chip(it));
      if (!slot.children.length) slot.append(html('small', 'hs-empty', tr('放到这里', 'Drop here')));
      box.append(slot); board.append(box);
    }
    wrap.querySelectorAll('.hs-swatch').forEach(c => { c.classList.toggle('is-picked', c.dataset.id === picked); c.setAttribute('aria-pressed', String(c.dataset.id === picked)); });
    if (refocus) { const el = wrap.querySelector(refocus); el?.focus({ preventScroll: true }); refocus = null; }
  }
  let refocus = null;
  const say = msg => { hint.textContent = msg; };
  function place(id, dest) { assign(id, dest); picked = null; tone('pour'); sync(); }
  let drag = null;
  wrap.addEventListener('pointerdown', e => {
    const c = e.target.closest('.hs-swatch'); if (!c) return;
    drag = { id: c.dataset.id, x: e.clientX, y: e.clientY, ghost: null, src: c };
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) { drag.ghost = drag.src.cloneNode(true); drag.ghost.classList.add('hs-ghost'); document.body.append(drag.ghost); drag.src.style.opacity = '.35'; }
    if (drag.ghost) { drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px'; }
  });
  addEventListener('pointerup', e => {
    if (!drag) return; const d = drag; drag = null;
    if (d.ghost) {
      d.ghost.remove(); d.src.style.opacity = '';
      const under = document.elementFromPoint(e.clientX, e.clientY);
      const tg = under?.closest?.('.hs-target'), back = under?.closest?.('.hs-tray');
      if (tg) place(d.id, tg.dataset.id); else if (back) place(d.id, ''); else sync();
    } else { picked = picked === d.id ? null : d.id; tone('soft'); sync(); }
  });
  // Keyboard: Enter/Space on a card picks it; Enter/Space on a place puts the picked card there.
  wrap.addEventListener('click', e => { if (e.detail !== 0) return; const c = e.target.closest('.hs-swatch'); if (!c) return; picked = picked === c.dataset.id ? null : c.dataset.id; tone('soft'); refocus = '.hs-swatch[data-id="' + c.dataset.id + '"]'; sync(); if (picked) say(tr('已选：', 'Selected: ') + c.textContent + tr('。再选一个位置。', '. Now choose a place.')); });
  board.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const tg = e.target.closest('.hs-target'); if (!tg || e.target !== tg) return; e.preventDefault(); if (!picked) { say(tr('先选一张卡片。', 'Pick a card first.')); return; } const label = tg.querySelector('strong')?.textContent || ''; refocus = '.hs-target[data-id="' + tg.dataset.id + '"]'; place(picked, tg.dataset.id); say(tr('已放到：', 'Placed in: ') + label); });
  board.addEventListener('click', e => { const tg = e.target.closest('.hs-target'); if (tg && picked && !e.target.closest('.hs-swatch')) place(picked, tg.dataset.id); });
  const controls = html('div', 'hs-controls');
  const ok = html('button', 'pilot-primary', confirmLabel); ok.type = 'button'; ok.onclick = onConfirm; controls.append(ok);
  wrap.append(hint, tray, board, controls); parent.append(wrap);
  sync();
  return { sync };
}

export const AARON_STAMP_SVG = `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg"><circle cx="80" cy="80" r="74" fill="#f6ead0" stroke="#8d3a24" stroke-width="5"/><circle cx="80" cy="80" r="64" fill="none" stroke="#8d3a24" stroke-width="1.5" stroke-dasharray="3 4"/><g fill="none" stroke="#8d3a24" stroke-width="4" stroke-linecap="round"><path d="M80 52 V118"/><path d="M80 112 Q58 108 52 70"/><path d="M80 112 Q102 108 108 70"/><path d="M80 100 Q66 96 64 74"/><path d="M80 100 Q94 96 96 74"/><path d="M62 124 H98"/></g><g fill="#c2552e">${[52,64,80,96,108].map((x,i)=>`<path d="M${x} ${i===2?44:62} q-4 -7 0 -12 q4 5 0 12z"/>`).join('')}</g><path d="M64 136 q16 -10 32 0" fill="none" stroke="#8d3a24" stroke-width="2"/><text x="80" y="30" text-anchor="middle" font-size="11" fill="#8d3a24" font-family="serif">${(typeof document!=="undefined"&&document.documentElement.dataset.language==="en")?"LAMP · INCENSE":"灯火与馨香"}</text></svg>`;

// Tend the lampstand: trim the seven wicks, pour pure olive oil, then light them.
export function mountLampstand(parent, { tr, onDone }) {
  const wrap = html('div', 'hs-stage hs-lamp');
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'group', 'aria-label': tr('金灯台', 'The golden lampstand') }, wrap);
  const xs = [140, 200, 260, 320, 380, 440, 500];
  const gold = { fill: 'none', stroke: '#d9b45a', 'stroke-width': 7, 'stroke-linecap': 'round' };
  el('path', { d: 'M320 92 V268', ...gold }, svg);
  for (const [a, b] of [[140, 500], [200, 440], [260, 380]]) el('path', { d: `M${a} 92 Q${a} ${200 - (a - 140) / 3} 320 ${210 - (a - 140) / 4} Q${b} ${200 - (a - 140) / 3} ${b} 92`, ...gold }, svg);
  el('path', { d: 'M270 272 H370', stroke: '#b8923f', 'stroke-width': 10, 'stroke-linecap': 'round' }, svg);
  const lamps = xs.map((x, i) => {
    const g = el('g', { class: 'hs-item hs-lampcup', tabindex: 0, role: 'button' }, svg);
    el('ellipse', { cx: x, cy: 88, rx: 22, ry: 9, fill: '#c9a24e', stroke: '#8a6a24', 'stroke-width': 2 }, g);
    const oil = el('ellipse', { cx: x, cy: 86, rx: 0, ry: 0, fill: '#e3b94a' }, g);
    const wick = el('line', { x1: x + 12, y1: 84, x2: x + 18, y2: 74, stroke: '#2a1b10', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
    const flame = el('path', { d: `M${x + 18} 74 q-8 -14 0 -26 q8 12 0 26z`, fill: '#ffcf6b', class: 'hs-flame', opacity: 0 }, g);
    el('circle', { cx: x, cy: 82, r: 30, fill: 'transparent' }, g);
    return { g, oil, wick, flame, x, trimmed: true, filled: false, lit: false, i };
  });
  const glow = el('rect', { x: 0, y: 0, width: 640, height: 300, fill: 'url(#hsGlow)', opacity: 0 }, svg);
  const defs = el('defs', {}, svg); const rg = el('radialGradient', { id: 'hsGlow', cx: '50%', cy: '25%', r: '60%' }, defs);
  el('stop', { offset: 0, 'stop-color': '#ffd27a', 'stop-opacity': .45 }, rg); el('stop', { offset: 1, 'stop-color': '#ffd27a', 'stop-opacity': 0 }, rg);
  svg.insertBefore(glow, svg.firstChild);
  const phases = [
    { key: 'filled', zh: '① 亚伦添油：点一下灯台，看亚伦把七盏灯都添上捣成的清橄榄油（出27:20）', en: '① Aaron adds oil: tap the lampstand to watch him fill all seven lamps with pure beaten olive oil (Ex 27:20)' },
    { key: 'lit', zh: '② 黄昏点灯：再点一下，看亚伦把七盏灯一一点亮（出30:8）', en: '② At twilight: tap again to watch Aaron light the seven lamps one by one (Ex 30:8)' },
  ];
  const hint = html('p', 'hs-hint'); hint.setAttribute('aria-live', 'polite');
  const meter = html('div', 'hs-steps'); phases.forEach(p => meter.append(html('span', '', tr(p.zh.slice(0, 1), p.en.slice(0, 1)))));
  wrap.append(meter, hint); parent.append(wrap);
  let phase = 0;
  function sync() {
    const ph = phases[phase];
    lamps.forEach(l => {
      l.wick.setAttribute('stroke', l.trimmed ? '#f1e2bf' : '#2a1b10');
      l.oil.setAttribute('rx', l.filled ? '17' : '0'); l.oil.setAttribute('ry', l.filled ? '5' : '0');
      l.flame.setAttribute('opacity', l.lit ? '1' : '0');
      l.g.setAttribute('aria-label', tr(`第 ${l.i + 1} 盏灯`, `Lamp ${l.i + 1}`) + (ph ? (l[ph.key] ? tr('（完成）', ' (done)') : '') : ''));
    });
    glow.setAttribute('opacity', String(lamps.filter(l => l.lit).length / 7));
    [...meter.children].forEach((s, i) => s.className = i < phase ? 'is-done' : i === phase ? 'is-now' : '');
    if (ph) { const n = lamps.filter(l => l[ph.key]).length; hint.textContent = tr(ph.zh, ph.en) + ` · ${n}/7`; }
    else hint.textContent = tr('七盏灯都向灯台前面发光。', 'All seven lamps give light in front of the lampstand.');
  }
  // One tap per round: Aaron then tends all seven lamps in turn, starting from the one tapped.
  let busy = false;
  function act(l) {
    const ph = phases[phase]; if (!ph || busy || l[ph.key]) return;
    busy = true; tone(ph.key === 'filled' ? 'pour' : 'soft');
    const order = [...lamps].sort((a, b) => Math.abs(a.i - l.i) - Math.abs(b.i - l.i));
    const gap = reduceMotion() ? 0 : 140;
    order.forEach((x, k) => setTimeout(() => {
      x[ph.key] = true; sync();
      if (k === order.length - 1) {
        busy = false; phase++;
        if (phase >= phases.length) { tone('good'); setTimeout(onDone, reduceMotion() ? 200 : 1200); }
        sync();
      }
    }, k * gap));
  }
  // Anywhere on the lampstand counts, so it is easy to hit on a phone.
  svg.addEventListener('click', e => { if (e.target.closest('.hs-lampcup')) return; const r = svg.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 640; const near = lamps.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a); act(near); });
  svg.style.cursor = 'pointer';
  lamps.forEach(l => { l.g.addEventListener('click', () => act(l)); l.g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(l); } }); });
  sync();
  return wrap;
}

// Put fragrant incense on the coals of the golden altar and watch the smoke rise.
export function mountIncense(parent, { tr, onDone }) {
  const wrap = html('div', 'hs-stage hs-incense');
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'group', 'aria-label': tr('金香坛', 'The golden incense altar') }, wrap);
  el('rect', { x: 0, y: 0, width: 640, height: 300, fill: '#3b2d6b22' }, svg);
  el('rect', { x: 470, y: 0, width: 170, height: 300, fill: 'repeating-linear-gradient(90deg,#2f4f8f,#5b2f6e)', opacity: 1 }, svg).setAttribute('fill', '#3a2a5a');
  el('text', { x: 555, y: 290, 'text-anchor': 'middle', class: 'hs-label hs-small' }, svg).textContent = tr('幔子', 'The veil');
  el('rect', { x: 270, y: 150, width: 100, height: 120, rx: 4, fill: '#c9a24e', stroke: '#8a6a24', 'stroke-width': 3 }, svg);
  for (const x of [266, 362]) el('rect', { x, y: 138, width: 12, height: 16, rx: 3, fill: '#d9b45a' }, svg);
  el('rect', { x: 262, y: 146, width: 116, height: 10, rx: 3, fill: '#e2c06c' }, svg);
  const coals = el('ellipse', { cx: 320, cy: 146, rx: 30, ry: 6, fill: '#c2552e', class: 'hs-coals' }, svg);
  const smoke = el('g', { class: 'hs-smoke', opacity: 0 }, svg);
  for (let i = 0; i < 3; i++) el('path', { d: `M${310 + i * 10} 140 q-20 -40 0 -70 q20 -30 -6 -66`, fill: 'none', stroke: '#e9e2f2', 'stroke-width': 9 - i * 2, 'stroke-linecap': 'round', opacity: .55 - i * .12 }, smoke);
  const spoon = el('g', { class: 'hs-item hs-spoon', tabindex: 0, role: 'button', 'aria-label': tr('一匙香料：点一下，看亚伦把它放在炭火上', 'A spoon of incense: tap to watch Aaron place it on the coals') }, svg);
  el('path', { d: 'M0 0 h70', stroke: '#c9a24e', 'stroke-width': 6, 'stroke-linecap': 'round' }, spoon);
  el('ellipse', { cx: 82, cy: 0, rx: 18, ry: 9, fill: '#d9b45a', stroke: '#8a6a24', 'stroke-width': 2 }, spoon);
  for (let i = 0; i < 5; i++) el('circle', { cx: 74 + i * 4, cy: -3 + (i % 2) * 3, r: 3, fill: '#efe1b8' }, spoon);
  el('text', { x: 50, y: 34, 'text-anchor': 'middle', class: 'hs-label hs-small' }, spoon).textContent = tr('馨香料', 'Fragrant incense');
  const home = [70, 220]; spoon.setAttribute('transform', `translate(${home[0]} ${home[1]})`);
  const hint = html('p', 'hs-hint', tr('点一下香匙（或把它拖到炭火上），看亚伦在金香坛上烧香（出30:7–8）。', 'Tap the incense spoon (or drag it to the coals) to watch Aaron burn incense on the golden altar (Ex 30:7–8).'));
  hint.setAttribute('aria-live', 'polite');
  wrap.append(hint); parent.append(wrap);
  let done = false;
  const burn = () => { if (done) return; done = true; spoon.setAttribute('transform', 'translate(240 136)'); spoon.style.opacity = '0'; smoke.setAttribute('opacity', '1'); smoke.classList.add('is-rising'); coals.setAttribute('fill', '#ff8a3c'); tone('good'); hint.textContent = tr('香烟在幔子前缓缓上升。', 'The smoke rises slowly before the veil.'); setTimeout(onDone, reduceMotion() ? 300 : 1800); };
  const pt = svg.createSVGPoint(); const toSvg = e => { pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };
  let drag = null;
  spoon.addEventListener('pointerdown', e => { drag = { s: toSvg(e), moved: false }; spoon.setPointerCapture?.(e.pointerId); });
  spoon.addEventListener('pointermove', e => { if (!drag || done) return; const p = toSvg(e); if (Math.hypot(p.x - drag.s.x, p.y - drag.s.y) > 6) drag.moved = true; if (drag.moved) spoon.setAttribute('transform', `translate(${p.x - 80} ${p.y})`); });
  spoon.addEventListener('pointerup', e => { if (!drag) return; const p = toSvg(e); const d = drag; drag = null; if (!d.moved || Math.hypot(p.x - 320, p.y - 146) < 70) burn(); else spoon.setAttribute('transform', `translate(${home[0]} ${home[1]})`); });
  spoon.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); burn(); } });
  return wrap;
}
