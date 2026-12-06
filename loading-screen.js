// Full-screen loading curtain with real progress from three.js's loading manager.
import { DefaultLoadingManager } from './vendor/three.module.js';
const box = document.getElementById('loading');
if (box) {
  const en = /[?&]lang=en\b/.test(location.search) || document.documentElement.lang === 'en';
  const t = (zh, e) => (en ? e : zh);
  const title = box.textContent.trim();
  box.classList.add('loading-curtain');
  box.innerHTML = '';
  const inner = document.createElement('div'); inner.className = 'loading-inner';
  const h = document.createElement('p'); h.className = 'loading-title'; h.textContent = en ? (/圣所/.test(title) ? 'Opening the Holy Place…' : 'Opening the Tabernacle…') : title;
  const bar = document.createElement('div'); bar.className = 'loading-bar'; const fill = document.createElement('i'); bar.append(fill);
  const note = document.createElement('p'); note.className = 'loading-note'; note.textContent = t('正在准备营地、会幕和人物', 'Preparing the camp, the tent and the people');
  const verse = document.createElement('blockquote'); verse.className = 'loading-verse';
  verse.textContent = t('“又当为我造圣所，使我可以住在他们中间。” 出埃及记 25:8', '“Let them make me a sanctuary, that I may dwell among them.” Exodus 25:8');
  inner.append(h, bar, note, verse); box.append(inner);
  let shown = 0, target = 0;
  const prev = DefaultLoadingManager.onProgress;
  DefaultLoadingManager.onProgress = (url, loaded, total) => {
    prev?.(url, loaded, total);
    target = Math.max(target, Math.min(.97, loaded / Math.max(total, 8)));
  };
  const tick = () => {
    if (box.hidden) { fill.style.width = '100%'; return; }
    shown += (target - shown) * .12 + .0008;
    shown = Math.min(shown, Math.max(target, .06), .985);
    fill.style.width = (shown * 100).toFixed(1) + '%';
    note.textContent = (shown < .35 ? t('正在准备营地与会幕', 'Preparing the camp and the tent') : shown < .75 ? t('正在铺设地面与帐幕', 'Laying out the ground and the curtains') : t('马上就好', 'Almost there')) + ` · ${Math.round(shown * 100)}%`;
    requestAnimationFrame(tick);
  };
  tick();
}
