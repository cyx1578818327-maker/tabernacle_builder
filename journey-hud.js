// The main line: six chapters, six seals. A small strip on screen and a journey map panel.
import { readCollection, NAYA_STAMP_ID, WEAVER_STAMP_ID, ETHAN_STAMP_ID, FAMILY_STAMP_ID, AARON_STAMP_ID } from './journey-collection.js?v=5';

const en = () => document.documentElement.dataset.language === 'en';
const t = (zh, eng) => en() ? eng : zh;
export const chapters = [
  { id: 'naya', seal: NAYA_STAMP_ID, mark: ['拿', 'N'], name: ['第一章 · 拿娅的一包细面', 'Chapter 1 · Naya’s bundle of flour'], where: ['院门外营地', 'Camp outside the gate'], start: { camp: 'naya', href: 'explore.html?v=97#story' } },
  { id: 'weaver', seal: WEAVER_STAMP_ID, mark: ['笛', 'A'], name: ['第二章 · 织工的一梭一线', 'Chapter 2 · The weaver’s thread'], where: ['营地西侧工作区', 'West work area of the camp'], start: { camp: 'weaver', href: 'explore.html?v=97#weaver' } },
  { id: 'shepherd', seal: ETHAN_STAMP_ID, mark: ['坦', 'E'], name: ['第三章 · 以坦的牵绳', 'Chapter 3 · Ethan’s lead rope'], where: ['营地东侧', 'East side of the camp'], start: { camp: 'shepherd', href: 'explore.html?v=97#shepherd' } },
  { id: 'family', seal: FAMILY_STAMP_ID, mark: ['莎', 'T'], name: ['第四章 · 提尔莎的感恩之席', 'Chapter 4 · Tirzah’s table of thanks'], where: ['营地帐篷前', 'Before the camp tents'], start: { camp: 'family', href: 'explore.html?v=97#family' } },
  { id: 'aaron', seal: AARON_STAMP_ID, mark: ['伦', 'Aa'], name: ['第五章 · 亚伦的灯火与馨香', 'Chapter 5 · Aaron’s lamplight and incense'], where: ['圣所之内', 'Inside the Holy Place'], start: { href: 'holy-place.html?v=98#service' } },
  { id: 'veil', seal: null, mark: ['幔', 'V'], name: ['终章 · 幔子前的等候', 'Final chapter · Waiting before the veil'], where: ['赎罪日', 'The Day of Atonement'], start: { href: 'veil-journey.html?v=90#veil' } },
];

export function journeyProgress(storage = localStorage) {
  const items = readCollection(storage).items;
  let veil = false;
  try { veil = JSON.parse(storage.getItem('tabernacle-veil-journey-v1') || '{}')?.chapters?.veil?.done === true; } catch {}
  const done = chapters.map(c => c.seal ? !!items[c.seal] : veil);
  const next = done.findIndex(d => !d);
  return { done, count: done.filter(Boolean).length, next, firstFive: done.slice(0, 5).every(Boolean) };
}

export function mountJourneyHud({ main = document.querySelector('main'), startCamp } = {}) {
  const strip = document.createElement('button');
  strip.type = 'button'; strip.className = 'journey-strip'; strip.dataset.localeIgnore = '';
  const panel = document.createElement('section');
  panel.className = 'journey-map'; panel.hidden = true; panel.dataset.localeIgnore = '';
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'false'); panel.setAttribute('aria-labelledby', 'journey-map-title');
  main.append(strip, panel);

  function renderStrip() {
    const p = journeyProgress();
    strip.replaceChildren();
    const label = document.createElement('span'); label.className = 'journey-strip-label';
    label.textContent = t(`旅程 ${p.count}/6`, `Journey ${p.count}/6`);
    strip.append(label);
    chapters.forEach((c, i) => {
      const dot = document.createElement('i');
      dot.className = 'journey-dot' + (p.done[i] ? ' is-done' : i === p.next ? ' is-next' : '');
      dot.textContent = t(...c.mark);
      dot.title = t(...c.name);
      strip.append(dot);
    });
    const nx = chapters[p.next];
    if (nx) { const tag = document.createElement('span'); tag.className = 'journey-nexttag'; tag.textContent = t('下一站：', 'Next: ') + t(...nx.name).split('·').pop().trim(); strip.append(tag); }
    strip.setAttribute('aria-label', t(`旅程地图：已完成 ${p.count} 章，共 6 章`, `Journey map: ${p.count} of 6 chapters complete`));
  }
  function go(c) {
    close();
    if (c.start.camp && startCamp?.[c.start.camp]) startCamp[c.start.camp]();
    else location.assign(c.start.href);
  }
  function render() {
    const p = journeyProgress();
    panel.replaceChildren();
    const head = document.createElement('header');
    const h = document.createElement('h2'); h.id = 'journey-map-title'; h.textContent = t('旷野旅程', 'The wilderness journey');
    const x = document.createElement('button'); x.type = 'button'; x.className = 'journey-close'; x.textContent = t('关闭', 'Close'); x.onclick = close;
    head.append(h, x);
    const intro = document.createElement('p');
    intro.textContent = p.count === 6 ? t('六枚印章都已集齐。愿你带着这段旅程的所见，回到每天的生活。', 'All six seals are gathered. Carry what you have seen back into everyday life.')
      : t('从院门外的营地出发，一路走进圣所，最后来到幔子前。每完成一章，就在手记里盖下一枚印章。', 'Set out from the camp outside the gate, enter the Holy Place, and finally come before the veil. Each chapter adds a seal to your journal.');
    const list = document.createElement('ol'); list.className = 'journey-list';
    chapters.forEach((c, i) => {
      const li = document.createElement('li');
      li.className = p.done[i] ? 'is-done' : i === p.next ? 'is-next' : '';
      const mark = document.createElement('span'); mark.className = 'journey-mark'; mark.textContent = p.done[i] ? '✓' : t(...c.mark);
      const info = document.createElement('div');
      const name = document.createElement('strong'); name.textContent = t(...c.name);
      const where = document.createElement('small');
      const locked = c.id === 'veil' && !p.firstFive;
      where.textContent = t(...c.where) + ' · ' + (p.done[i] ? t('已盖印', 'Sealed') : i === p.next ? t('下一站', 'Next stop') : locked ? t('建议集齐前五枚印章后再来', 'Best after the first five seals') : t('尚未开始', 'Not started'));
      info.append(name, where);
      const b = document.createElement('button'); b.type = 'button';
      b.textContent = p.done[i] ? t('再走一次', 'Revisit') : locked ? t('仍然前往', 'Go anyway') : t('出发', 'Set out');
      if (i === p.next) b.className = 'pilot-primary';
      b.onclick = () => go(c);
      li.append(mark, info, b); list.append(li);
    });
    panel.append(head, intro, list);
  }
  function open() { render(); panel.hidden = false; panel.querySelector('.journey-close')?.focus(); }
  function close() { panel.hidden = true; }
  strip.onclick = () => (panel.hidden ? open() : close());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); close(); strip.focus(); } });
  document.addEventListener('tabernacle-language-change', () => { renderStrip(); if (!panel.hidden) render(); });
  addEventListener('storage', renderStrip);
  setInterval(renderStrip, 4000);
  renderStrip();
  return { refresh: renderStrip, open, close };
}
