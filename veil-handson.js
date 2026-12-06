// Hands-on scenes for the finale "Waiting before the veil" (Leviticus 16) and its closing seals.
import { playTone as tone } from './handson.js?v=7';
const NS = 'http://www.w3.org/2000/svg';
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); parent?.append(e); return e; };
const html = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const press = (node, fn) => { node.addEventListener('click', fn); node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } }); };
function frame(parent, tr, cls, aria) {
  const wrap = html('div', 'hs-stage vh-stage ' + cls);
  const svg = el('svg', { viewBox: '0 0 640 320', role: 'group', 'aria-label': aria }, wrap);
  const meter = html('div', 'hs-steps'), hint = html('p', 'hs-hint'); hint.setAttribute('aria-live', 'polite');
  wrap.append(meter, hint); parent.append(wrap);
  return { wrap, svg, meter, hint };
}
function steps(meter, list, at) { meter.replaceChildren(...list.map((_, i) => html('span', i < at ? 'is-done' : i === at ? 'is-now' : '', String(i + 1)))); }
function button(svg, attrs, label) { const g = el('g', { class: 'hs-item', tabindex: 0, role: 'button', 'aria-label': label, ...attrs }, svg); return g; }

// 1 · Wash, then put on the four linen garments (Lev 16:4). The garments of glory wait for another day.
export function mountVestment(parent, { tr, onDone }) {
  const { svg, meter, hint } = frame(parent, tr, 'vh-vest', tr('亚伦更衣', 'Aaron prepares'));
  el('rect', { x: 0, y: 0, width: 640, height: 320, fill: '#2a2119' }, svg);
  // basin
  const basin = button(svg, { transform: 'translate(110 236)' }, tr('洗濯盆：先用水洗身', 'The basin: bathe first'));
  el('ellipse', { cx: 0, cy: 0, rx: 62, ry: 16, fill: '#a8743d', stroke: '#6e4521', 'stroke-width': 3 }, basin);
  const water = el('ellipse', { cx: 0, cy: -2, rx: 52, ry: 10, fill: '#6f9fb8' }, basin);
  el('path', { d: 'M-40 8 L-30 52 H30 L40 8', fill: '#8d5f31' }, basin);
  el('text', { x: 0, y: 74, 'text-anchor': 'middle', class: 'hs-label' }, basin).textContent = tr('用水洗身', 'Bathe');
  // figure
  const fig = el('g', { transform: 'translate(320 40)' }, svg);
  el('circle', { cx: 0, cy: 34, r: 22, fill: '#b98a62' }, fig);
  const body = el('path', { d: 'M-34 66 Q0 54 34 66 L44 250 H-44 Z', fill: '#6b5644', opacity: .55 }, fig);
  const layers = {
    under: el('path', { d: 'M-30 150 H30 L32 200 H-32 Z', fill: '#efe7d6', opacity: 0 }, fig),
    coat: el('path', { d: 'M-34 66 Q0 56 34 66 L44 252 H-44 Z', fill: '#f4ecdc', stroke: '#cfc3a6', 'stroke-width': 2, opacity: 0 }, fig),
    sash: el('path', { d: 'M-38 132 H38 V146 H-38 Z M8 146 L16 210 H4 Z', fill: '#e9dfc8', stroke: '#c9bb98', 'stroke-width': 1.5, opacity: 0 }, fig),
    turban: el('path', { d: 'M-24 22 Q0 -4 24 22 Q22 34 0 32 Q-22 34 -24 22 Z', fill: '#f6efe0', stroke: '#cfc3a6', 'stroke-width': 2, opacity: 0 }, fig),
  };
  const items = [
    { id: 'coat', zh: '细麻圣内袍', en: 'Linen coat', ok: true },
    { id: 'under', zh: '细麻裤子', en: 'Linen undergarments', ok: true },
    { id: 'sash', zh: '细麻带子', en: 'Linen sash', ok: true },
    { id: 'turban', zh: '细麻冠冕', en: 'Linen turban', ok: true },
    { id: 'ephod', zh: '以弗得', en: 'Ephod', ok: false },
    { id: 'breast', zh: '胸牌', en: 'Breastpiece', ok: false },
    { id: 'robe', zh: '带金铃的外袍', en: 'Robe with golden bells', ok: false },
  ];
  const tray = html('div', 'vh-tray');
  parent.lastElementChild.insertBefore(tray, hint);
  let washed = false; const worn = new Set();
  const list = [tr('洗身', 'Bathe'), tr('穿四件细麻衣', 'Four linen garments')];
  function sync() {
    steps(meter, list, washed ? (worn.size === 4 ? 2 : 1) : 0);
    water.setAttribute('fill', washed ? '#9cc3d6' : '#6f9fb8');
    body.setAttribute('opacity', washed ? .35 : .55);
    for (const [k, node] of Object.entries(layers)) node.setAttribute('opacity', worn.has(k) ? 1 : 0);
    hint.textContent = !washed ? tr('进圣所之前，先到洗濯盆用水洗身（利16:4）。', 'Before going in, bathe at the basin (Lev 16:4).')
      : worn.size < 4 ? tr(`从下面选出这一天要穿的衣服 · ${worn.size}/4`, `Choose what he wears on this day · ${worn.size}/4`)
      : tr('四件都是细麻布：今天大祭司穿着简朴的白衣进入幔内。', 'All four are linen: today the high priest enters in plain white.');
    tray.querySelectorAll('button').forEach((b) => { b.disabled = !washed || worn.has(b.dataset.id); });
  }
  for (const it of items) {
    const b = html('button', 'vh-card', tr(it.zh, it.en)); b.type = 'button'; b.dataset.id = it.id;
    b.onclick = () => {
      if (!it.ok) { tone('soft'); hint.textContent = tr(`${it.zh}属于平日“荣耀华美”的圣衣（出28）。赎罪日进入幔内时先放在一边。`, `The ${it.en.toLowerCase()} belongs to the garments of glory (Ex 28). It is set aside for this entry.`); b.classList.add('is-no'); setTimeout(() => b.classList.remove('is-no'), 600); return; }
      worn.add(it.id); tone('good'); sync();
      if (worn.size === 4) setTimeout(onDone, reduce() ? 300 : 1400);
    };
    tray.append(b);
  }
  press(basin, () => { if (washed) return; washed = true; tone('pour'); sync(); });
  sync();
}

// 2 · Coals from the altar, a handful of fine incense, then the cloud covers the mercy seat (Lev 16:12–13).
export function mountCenser(parent, { tr, onDone }) {
  const { svg, meter, hint } = frame(parent, tr, 'vh-censer', tr('香炉与香云', 'Censer and cloud'));
  el('rect', { x: 0, y: 0, width: 640, height: 320, fill: '#1f1914' }, svg);
  el('rect', { x: 400, y: 0, width: 16, height: 320, fill: '#3b2a5c' }, svg);
  el('rect', { x: 416, y: 0, width: 224, height: 320, fill: '#120e0b' }, svg);
  el('text', { x: 408, y: 312, 'text-anchor': 'middle', class: 'hs-label hs-small' }, svg).textContent = tr('幔子', 'Veil');
  // altar (outside) at left
  const altar = button(svg, { transform: 'translate(80 200)' }, tr('坛上的火炭', 'Coals from the altar'));
  el('rect', { x: -46, y: 0, width: 92, height: 70, fill: '#8a5a2b', stroke: '#5e3a17', 'stroke-width': 3 }, altar);
  el('ellipse', { cx: 0, cy: 0, rx: 40, ry: 8, fill: '#d9612e' }, altar);
  el('text', { x: 0, y: 96, 'text-anchor': 'middle', class: 'hs-label' }, altar).textContent = tr('取火炭', 'Take coals');
  const jar = button(svg, { transform: 'translate(220 236)' }, tr('捣细的香', 'Finely beaten incense'));
  el('path', { d: 'M-20 0 Q-26 30 -16 44 H16 Q26 30 20 0 Z', fill: '#b9935a', stroke: '#7a5a2a', 'stroke-width': 2 }, jar);
  el('ellipse', { cx: 0, cy: 0, rx: 20, ry: 5, fill: '#efe1b8' }, jar);
  el('text', { x: 0, y: 66, 'text-anchor': 'middle', class: 'hs-label' }, jar).textContent = tr('取一捧香', 'A handful');
  // censer
  const censer = el('g', { transform: 'translate(220 120)' }, svg);
  el('path', { d: 'M-26 0 Q0 30 26 0 Z', fill: '#d9b45a', stroke: '#8a6a24', 'stroke-width': 2 }, censer);
  el('path', { d: 'M26 -2 h44', stroke: '#c9a24e', 'stroke-width': 5, 'stroke-linecap': 'round' }, censer);
  const glow = el('ellipse', { cx: 0, cy: 2, rx: 22, ry: 5, fill: '#ff7a33', opacity: 0 }, censer);
  // ark & mercy seat behind veil
  el('rect', { x: 470, y: 230, width: 120, height: 50, fill: '#c9a24e', stroke: '#8a6a24', 'stroke-width': 2 }, svg);
  el('rect', { x: 462, y: 222, width: 136, height: 10, fill: '#e2c06c' }, svg);
  for (const x of [488, 572]) el('path', { d: `M${x} 222 q${x < 530 ? 20 : -20} -40 ${x < 530 ? 40 : -40} -46`, fill: 'none', stroke: '#e2c06c', 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
  const cloud = el('g', { opacity: 0, class: 'vh-cloud' }, svg);
  for (let i = 0; i < 9; i++) el('circle', { cx: 450 + (i % 5) * 40, cy: 190 + Math.floor(i / 5) * 40 + (i % 2) * 8, r: 34, fill: '#e8e2ef', opacity: .55 }, cloud);
  const go = button(svg, { transform: 'translate(408 150)' }, tr('带入幔内', 'Carry inside the veil'));
  el('rect', { x: -38, y: -20, width: 76, height: 40, rx: 20, fill: '#5b4a2e', stroke: '#d9b45a', 'stroke-width': 2 }, go);
  el('text', { x: 0, y: 6, 'text-anchor': 'middle', class: 'hs-label' }, go).textContent = tr('进幔内', 'Go in');
  let at = 0; const list = [tr('火炭', 'Coals'), tr('香', 'Incense'), tr('进幔内', 'Inside')];
  function sync() {
    steps(meter, list, at);
    glow.setAttribute('opacity', at >= 1 ? 1 : 0);
    go.style.opacity = at === 2 ? 1 : .35;
    hint.textContent = [tr('从耶和华面前的坛上，取满香炉的火炭。', 'Fill the censer with coals from the altar before the LORD.'),
      tr('再取一捧捣细的香。', 'Now take a handful of finely beaten incense.'),
      tr('带入幔子内，在耶和华面前把香放在火上。', 'Carry it inside the veil and put the incense on the fire before the LORD.'),
      tr('香的烟云遮掩了施恩座（利16:13）。', 'The cloud of incense covers the mercy seat (Lev 16:13).')][at];
  }
  press(altar, () => { if (at !== 0) return; at = 1; tone('soft'); sync(); });
  press(jar, () => { if (at !== 1) return; at = 2; tone('pour'); sync(); });
  press(go, () => {
    if (at !== 2) return; at = 3; tone('good');
    censer.style.transition = reduce() ? 'none' : 'transform 1.4s ease'; censer.setAttribute('transform', 'translate(530 200)');
    setTimeout(() => { cloud.setAttribute('opacity', 1); cloud.classList.add('is-rising'); sync(); }, reduce() ? 0 : 1300);
    setTimeout(onDone, reduce() ? 400 : 3200);
  });
  sync();
}

// 3 · Sprinkle with the finger: once on the mercy seat, seven times before it (Lev 16:14–15).
export function mountSprinkle(parent, { tr, onDone, kind = 'bull' }) {
  const { svg, meter, hint } = frame(parent, tr, 'vh-sprinkle', tr('弹血', 'Sprinkling the blood'));
  el('rect', { x: 0, y: 0, width: 640, height: 320, fill: '#14100c' }, svg);
  for (let i = 0; i < 7; i++) el('circle', { cx: 160 + i * 52, cy: 90 + (i % 2) * 12, r: 46, fill: '#d9d2df', opacity: .08 }, svg);
  const seat = button(svg, { transform: 'translate(320 150)' }, tr('施恩座的东面', 'The east side of the mercy seat'));
  el('rect', { x: -90, y: 10, width: 180, height: 70, fill: '#c9a24e', stroke: '#8a6a24', 'stroke-width': 3 }, seat);
  el('rect', { x: -100, y: 0, width: 200, height: 14, fill: '#e2c06c', stroke: '#8a6a24', 'stroke-width': 2 }, seat);
  for (const s of [-1, 1]) el('path', { d: `M${s * 70} 0 q${-s * 25} -50 ${-s * 60} -56`, fill: 'none', stroke: '#e2c06c', 'stroke-width': 7, 'stroke-linecap': 'round' }, seat);
  const mark = el('circle', { cx: 40, cy: 7, r: 0, fill: '#8f1d18' }, seat);
  const ground = button(svg, { transform: 'translate(320 268)' }, tr('施恩座的前面', 'In front of the mercy seat'));
  el('rect', { x: -220, y: -24, width: 440, height: 48, rx: 10, fill: '#2a2018', stroke: '#6b5233', 'stroke-dasharray': '6 6' }, ground);
  const drops = el('g', {}, ground);
  const count = el('text', { x: 0, y: 8, 'text-anchor': 'middle', class: 'hs-label' }, ground);
  let first = false, n = 0; const nums = ['一', '二', '三', '四', '五', '六', '七'];
  const list = [tr('东面', 'East side'), tr('前面七次', 'Seven times')];
  function sync() {
    steps(meter, list, first ? (n >= 7 ? 2 : 1) : 0);
    mark.setAttribute('r', first ? 6 : 0);
    count.textContent = first ? (n ? tr(`${nums[n - 1]}`, `${n}`) : tr('点这里弹血', 'Tap here')) : '';
    const who = kind === 'bull' ? tr('公牛', 'the bull') : tr('为百姓献的公山羊', 'the people’s goat');
    hint.textContent = !first ? tr(`用指头蘸${who}的血，弹在施恩座的东面。`, `With a finger, sprinkle the blood of ${who} on the east side of the mercy seat.`)
      : n < 7 ? tr(`又在施恩座的前面弹血七次 · ${n}/7`, `Then sprinkle it seven times in front of the mercy seat · ${n}/7`)
      : tr('七次都弹完了。', 'Seven times, complete.');
  }
  press(seat, () => { if (first) return; first = true; tone('soft'); sync(); });
  press(ground, () => {
    if (!first || n >= 7) return; n++;
    el('circle', { cx: -180 + n * 45, cy: (n % 2 ? -6 : 6), r: 5, fill: '#8f1d18' }, drops);
    tone(n === 7 ? 'good' : 'soft'); sync();
    if (n === 7) setTimeout(onDone, reduce() ? 300 : 1300);
  });
  sync();
}

// 4 · Lay both hands on the live goat, confess, and send it away into the wilderness (Lev 16:21–22).
export function mountScapegoat(parent, { tr, onDone }) {
  const { svg, meter, hint } = frame(parent, tr, 'vh-goat', tr('送走活羊', 'Sending the live goat'));
  const sky = el('defs', {}, svg); const lg = el('linearGradient', { id: 'vhDesert', x1: 0, x2: 1 }, sky);
  el('stop', { offset: 0, 'stop-color': '#3a2c1f' }, lg); el('stop', { offset: 1, 'stop-color': '#a3784a' }, lg);
  el('rect', { x: 0, y: 0, width: 640, height: 320, fill: 'url(#vhDesert)' }, svg);
  el('path', { d: 'M400 230 Q470 200 540 222 T640 214 V320 H400 Z', fill: '#8a6542', opacity: .6 }, svg);
  el('text', { x: 560, y: 300, 'text-anchor': 'middle', class: 'hs-label' }, svg).textContent = tr('旷野', 'Wilderness');
  const goat = el('g', { transform: 'translate(180 210)', class: 'hs-item', tabindex: 0, role: 'button', 'aria-label': tr('活羊：按住它的头', 'The live goat: press and hold its head') }, svg);
  el('ellipse', { cx: 0, cy: 0, rx: 48, ry: 24, fill: '#5d4a3b' }, goat);
  for (const x of [-30, -14, 18, 32]) el('rect', { x, y: 16, width: 6, height: 34, fill: '#3e3027' }, goat);
  el('path', { d: 'M40 -10 q22 -6 30 10 q-6 16 -22 12 z', fill: '#5d4a3b' }, goat);
  el('path', { d: 'M56 -12 q-4 -22 -16 -26 M62 -10 q4 -22 -6 -30', fill: 'none', stroke: '#c8b48a', 'stroke-width': 4, 'stroke-linecap': 'round' }, goat);
  const ring = el('circle', { cx: 56, cy: 4, r: 30, fill: 'none', stroke: '#f1d58a', 'stroke-width': 5, 'stroke-dasharray': '188', 'stroke-dashoffset': '188', transform: 'rotate(-90 56 4)' }, goat);
  const hands = el('g', { opacity: 0 }, goat);
  for (const dx of [-8, 12]) el('path', { d: `M${50 + dx} -26 q6 -10 14 0 v10 h-14 z`, fill: '#c69a72' }, hands);
  const send = html('button', 'pilot-primary vh-send', tr('交给预备好的人，送往旷野', 'Hand it to the appointed man and send it out')); send.type = 'button'; send.hidden = true;
  parent.lastElementChild.insertBefore(send, hint);
  let stage = 0, hold = 0, timer = null;
  const list = [tr('按手认罪', 'Hands and confession'), tr('送往旷野', 'Into the wilderness')];
  function sync() {
    steps(meter, list, stage);
    ring.setAttribute('stroke-dashoffset', String(188 * (1 - hold)));
    hands.setAttribute('opacity', hold > 0 || stage > 0 ? 1 : 0);
    hint.textContent = stage === 0 ? tr('亚伦两手按在活羊的头上，承认以色列人一切的罪孽过犯。按住羊头不放。', 'Aaron lays both hands on the live goat’s head and confesses all the iniquities of Israel. Press and hold the head.')
      : stage === 1 ? tr('羊要担当他们一切的罪孽，带到无人之地。', 'The goat will bear all their iniquities to a solitary land.')
      : tr('人把羊放在旷野里（利16:22）。', 'The man lets the goat go in the wilderness (Lev 16:22).');
  }
  const start = (e) => { if (stage) return; e.preventDefault?.(); clearInterval(timer); timer = setInterval(() => { hold = Math.min(1, hold + .05); sync(); if (hold >= 1) { clearInterval(timer); stage = 1; send.hidden = false; tone('good'); sync(); send.focus(); } }, 90); };
  const stop = () => { if (stage) return; clearInterval(timer); timer = setInterval(() => { hold = Math.max(0, hold - .08); sync(); if (!hold) clearInterval(timer); }, 60); };
  goat.addEventListener('pointerdown', start); goat.addEventListener('pointerup', stop); goat.addEventListener('pointerleave', stop);
  goat.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !stage) { e.preventDefault(); hold = 1; stage = 1; send.hidden = false; tone('good'); sync(); } });
  send.onclick = () => {
    stage = 2; send.hidden = true; tone('soft');
    goat.style.transition = reduce() ? 'none' : 'transform 3s ease-in, opacity 3s ease-in';
    goat.setAttribute('transform', 'translate(600 196) scale(.35)'); goat.style.opacity = '.15';
    sync(); setTimeout(onDone, reduce() ? 300 : 3200);
  };
  sync();
}

const seal = (inner, ring) => `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg"><circle cx="80" cy="80" r="74" fill="#f6ead0" stroke="#8d3a24" stroke-width="5"/><circle cx="80" cy="80" r="64" fill="none" stroke="#8d3a24" stroke-width="1.5" stroke-dasharray="3 4"/>${inner}<path id="sr" d="M30 92 A50 50 0 0 0 130 92" fill="none"/><text font-size="13" fill="#8d3a24" font-family="serif" letter-spacing="3"><textPath href="#sr" startOffset="50%" text-anchor="middle">${ring}</textPath></text></svg>`;
export const VEIL_STAMP_SVG = seal('<rect x="52" y="40" width="56" height="52" fill="none" stroke="#8d3a24" stroke-width="4"/><path d="M80 40 V92" stroke="#8d3a24" stroke-width="2"/><circle cx="80" cy="66" r="6" fill="#8d3a24"/>', '赎罪日');
export const FINALE_STAMP_SVG = seal('<path d="M56 92 V44 H104 V92" fill="none" stroke="#8d3a24" stroke-width="4"/><path d="M80 44 V92" stroke="#8d3a24" stroke-width="3" stroke-dasharray="6 5"/><path d="M68 70 L80 58 L92 70" fill="none" stroke="#8d3a24" stroke-width="3"/>', '又新又活的路');
