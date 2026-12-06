import {phoneScreen} from './mobile-world.js?v=2';

const panel = document.querySelector('.explorer');
if (panel) {
  const world = document.querySelector('#world');
  const topbar = world.querySelector('.topbar');
  const actions = topbar.querySelector('.top-actions');
  const modes = panel.querySelector('.switch');
  const preferenceKey = 'tabernacle-controls-collapsed';
  const content = document.createElement('div');
  content.className = 'explorer-content';
  content.id = 'explorer-content';
  content.append(...panel.childNodes);
  const modePlace = document.createComment('mode controls');
  modes.before(modePlace);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'panel-toggle';
  toggle.setAttribute('aria-controls',content.id);
  panel.append(toggle,content);

  const dock = document.createElement('nav');
  dock.className = 'mobile-dock';
  dock.hidden = true;
  world.append(dock);
  const menu = document.createElement('details');
  menu.className = 'mobile-menu';
  menu.hidden = true;
  const summary = document.createElement('summary');
  summary.dataset.localeIgnore = '';
  menu.append(summary);
  actions.before(menu);

  let compact = false, collapsed = false;
  function desktopPreference() {
    try { return sessionStorage.getItem(preferenceKey) !== 'false'; }
    catch { return true; }
  }
  function label() {
    const english = document.documentElement.dataset.language === 'en';
    summary.textContent = english ? 'Menu' : '菜单';
    dock.setAttribute('aria-label',english ? 'Explore the scene' : '场景探索');
    toggle.textContent = compact
      ? (english ? (collapsed ? 'Places' : 'Close') : (collapsed ? '地点' : '收起'))
      : (collapsed ? '展开操作 ＋' : '收起操作 －');
  }
  function setCollapsed(value, remember = false) {
    collapsed = value;
    content.hidden = value;
    panel.classList.toggle('is-collapsed',value);
    toggle.setAttribute('aria-expanded',String(!value));
    label();
    if (remember && !compact) {
      try { sessionStorage.setItem(preferenceKey,String(value)); } catch {}
    }
  }
  function layout() {
    compact = phoneScreen.matches;
    dock.hidden = !compact;
    menu.hidden = false;
    if (compact) {
      toggle.dataset.localeIgnore = '';
      dock.append(modes,toggle);
      menu.append(actions);
      const lc=topbar.querySelector(':scope > .locale-control'); if (lc) actions.append(lc);
    } else {
      menu.open = false;
      delete toggle.dataset.localeIgnore;
      modePlace.after(modes);
      panel.prepend(toggle);
      menu.append(actions);
      const lc=actions.querySelector('.locale-control'); if (lc) menu.before(lc);
    }
    setCollapsed(compact ? panel.dataset.guided !== 'true' : desktopPreference());
  }
  layout();
  phoneScreen.addEventListener('change',layout);
  toggle.onclick = () => {
    menu.open = false;
    setCollapsed(!collapsed,true);
  };
  document.addEventListener('tabernacle-language-change',() => { label(); });
  document.addEventListener('click',event => {
    const target = event.target;
    if (target.closest('#open-guide, #guide-space, #watch-aaron') && (!compact || !target.closest('#open-guide'))) {
      setCollapsed(false);
    }
    if (actions.contains(target) && target.closest('a,button') && !target.closest('.locale-control')) {
      menu.open = false;
    }
    if (!compact) return;
    if (actions.contains(target) && target.closest('a,button')) {
      menu.open = false;
      summary.focus({preventScroll:true});
    }
    if (target.closest('.switch button, [data-view], [data-place], #camp-walk, #guide-exit')) {
      setCollapsed(true);
      if (panel.contains(target)) toggle.focus({preventScroll:true});
    }
  });
  document.addEventListener('pointerdown',event => {
    if (!menu.contains(event.target)) menu.open = false;
    if (!compact) return;
    if ((menu.contains(event.target) || event.target.closest('#viewport')) && panel.dataset.guided !== 'true' && !collapsed) {
      setCollapsed(true);
    }
  });
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      summary.focus({preventScroll:true});
    }
  });
}
