import {bsbReader} from './verse-card.js?v=4';
import {bsbVerses} from './bsb.js?v=3';
import * as T from './vendor/three.module.js';
import {createDialogueFraming} from './dialogue-framing.js?v=1';
import {AARON_SERVICE_KEY, createServiceScene, loadService, schedule, serviceStage, times} from './aaron-service.js?v=1';
import {passages} from './aaron-scripture.js?v=1';
import {awardAaronStamp} from './journey-collection.js?v=5';
import {mountSorter,mountLampstand,mountIncense,reaction,stampCeremony,reflection,AARON_STAMP_SVG} from './handson.js?v=10';
const TENDED_KEY='tabernacle-aaron-tended-v1';
const timeArt={morning:'linear-gradient(180deg,#f7d9a8,#f2b880 60%,#c98a5a)',twilight:'linear-gradient(180deg,#5b4a8a,#d9774a 70%,#3a2416)',overnight:'radial-gradient(circle at 70% 30%,#f4ecd0 0 6%,transparent 7%),linear-gradient(180deg,#141a33,#2b2246)',sabbath:'repeating-linear-gradient(90deg,#d9b45a 0 10px,#c9a24e 10px 20px)'};

const name = ['亚伦的灯火与馨香', 'Aaron: Lamplight and incense'];
const stations = {
  lamp: {
    name:['金灯台','Lampstand'], position:[-1.49,1.52,-3.45], stand:[-.05,-3.45],
    detail:['看火光在七盏灯口摇曳。留意灯盏如何承油，以及亮处与暗处的交界。点灯用清橄榄油。','Watch the flames at the seven lamp cups. Notice how the cups hold oil and how the light falls. The lamps use pure olive oil.'],
  },
  altar: {
    name:['金香坛','Incense altar'], position:[0,1.1,-8.22], stand:[-.72,-6.7],
    detail:['看青烟从坛面升起，再看坛和内幔的位置。亚伦在这里烧馨香料；外院的铜祭坛用于献燔祭等供职。','Watch the smoke rise and notice where the altar stands before the veil. Aaron burns fragrant incense here. Burnt offerings are made on the bronze altar outside.'],
  },
  table: {
    name:['陈设饼桌','Table of the Bread of the Presence'], position:[1.5,.77,-3.43], stand:[.35,-3.43],
    detail:['看看桌上十二个饼是怎样排列的。经文给陈设饼另外规定了摆设的日子。','Notice the arrangement of the twelve loaves. Scripture gives the bread its own schedule.'],
  },
};
const prompts = {
  incense:['留意早晨和黄昏各有哪些动作，再找出第十节提到的另一个时间。','Notice what happens in the morning and at twilight, then find the other time mentioned in verse 10.'],
  lamps:['找出点灯用的材料、灯的位置，以及经文规定照管灯火的时间。','Find the lamp fuel, the location of the lamps, and when Aaron tends them.'],
  bread:['数一数经文中的饼，再找出亚伦多久摆设一次。','Count the loaves in the text, then find how often Aaron arranges them.'],
};
const headings = {
  intro:name, observe:['沿着灯光走','Follow the lamplight'], read:['从经文找节奏','Find the rhythm in Scripture'],
  arrange:['安排供职时间','Arrange the times of service'], watch:['观看黄昏供职','Watch the evening service'],
  reflect:['为什么还要再来？','Why return again?'], done:['灯火与馨香','Lamplight and incense'],
  reader:['阅读经文','Read Scripture'], night:['圣所夜观','Holy Place at night'],
};
const captions = {
  lamps:['黄昏 · 亚伦到金灯台旁，照管灯火。','Twilight · Aaron approaches the lampstand to tend the lights.'],
  incense:['黄昏 · 亚伦走到幔前的金香坛，香烟缓缓升起。','Twilight · Aaron approaches the incense altar before the veil as smoke rises.'],
  close:['灯火留在幔外。清晨，日常供职还会继续。','The lamps remain outside the veil. The daily service continues in the morning.'],
};
const feedback = {
  trim:['出30:7把收拾灯与清晨烧香放在一起。','Exodus 30:7 pairs tending the lamps with morning incense.'],
  light:['出30:8提到黄昏点灯，同时烧香。','Exodus 30:8 pairs lighting the lamps at twilight with burning incense.'],
  watch:['利24:3说，从晚上到早晨照管灯火。','Leviticus 24:3 describes tending the lamps from evening to morning.'],
  bread:['利24:8给出陈设饼的节奏：每安息日。','Leviticus 24:8 gives the schedule for the bread: every Sabbath.'],
};
const tr = pair => pair[document.documentElement.dataset.language === 'en' ? 1 : 0];
function node(tag, text, className) {
  const result = document.createElement(tag);
  if (text) result.textContent = text;
  if (className) result.className = className;
  return result;
}
const button = (label, action, primary = false) => {
  const result = node('button',tr(label),primary ? 'pilot-primary' : '');
  result.type = 'button';
  result.onclick = action;
  return result;
};

export function createAaronService({scene, camera, canvas, player, actor, routine, enterPlayer, face}) {
  let state = loadService(localStorage);
  let justDone = false;
  let view = null, active = false, useNight = false, focusBefore, previous, detail, passage = 'incense';
  let guideTarget = null;
  let film = null, clock = 0, paused = false, chapter = -1, clipStatus, clipToggle, clipNext, clipFinish;
  const main = document.querySelector('main');
  const framing = createDialogueFraming(camera);
  const panel = node('section', null, 'pilot-panel aaron-panel');
  panel.hidden = true;
  panel.dataset.localeIgnore = '';
  panel.setAttribute('role','dialog');
  panel.setAttribute('aria-modal','true');
  panel.setAttribute('aria-labelledby','aaron-task-title');
  const hud = node('aside',null,'pilot-hud aaron-hud');
  hud.hidden = true;
  hud.dataset.localeIgnore = '';
  const cue = button(['观察','Observe'], () => {});
  cue.className = 'pilot-trigger aaron-cue';
  cue.hidden = true;
  cue.dataset.localeIgnore = '';
  const cinematic = node('aside',null,'aaron-film');
  cinematic.hidden = true;
  cinematic.dataset.localeIgnore = '';
  main.append(panel,hud,cue,cinematic);
  const landmark = new T.Mesh(new T.RingGeometry(.14,.19,36),new T.MeshBasicMaterial({
    color:0xd3ab6d, transparent:true, opacity:.7, side:T.DoubleSide, depthWrite:false,
  }));
  landmark.rotation.x = -Math.PI/2;
  landmark.visible = false;
  scene.add(landmark);
  const look = new T.Vector3();
  const near = key => {
    const [x,z] = stations[key].stand;
    return Math.hypot(player().x-x, player().z-z) < 1.18;
  };
  const text = pair => panel.append(node('p',tr(pair)));
  const actions = (...items) => {
    const row = node('div',null,'pilot-actions');
    row.append(...items);
    panel.append(row);
  };
  const next = () => open(serviceStage(state));
  function save() {
    try { localStorage.setItem(AARON_SERVICE_KEY,JSON.stringify(state)); } catch {}
  }
  function dismiss() {
    view = null;
    framing.reset();
    panel.hidden = true;
    document.body.classList.remove('pilot-modal');
    updateHud();
    if (focusBefore && !focusBefore.closest('[hidden]')) focusBefore.focus();
  }
  function open(nextView) {
    if (panel.hidden) focusBefore = document.activeElement;
    view = nextView;
    panel.hidden = false;
    cue.hidden = true;
    document.body.classList.add('pilot-modal');
    render();
    panel.scrollTop = 0;
    panel.querySelector('h2').focus();
  }
  function start() {
    if (active) return;
    enterPlayer();
    active = true;
    document.body.classList.add('pilot-active','aaron-active');
    next();
  }
  function exit() {
    if (!active) return;
    film = null;
    useNight = false;
    active = false;
    cinematic.hidden = true;
    landmark.visible = false;
    cue.hidden = true;
    document.body.classList.remove('pilot-active','aaron-active','aaron-night');
    dismiss();
  }
  function inspect(key) {
    if (serviceStage(state) !== 'observe') return;
    if (!state.seen.includes(key)) state.seen.push(key);
    // Scripture is embedded in each station: seeing all three counts as reading them.
    if (state.seen.length === 3) for (const id of Object.keys(passages)) if (!state.read.includes(id)) state.read.push(id);
    save();
    detail = key;
    open('detail');
  }
  function read(id) {
    previous = view;
    if (id) passage = id;
    open('reader');
  }
  function backFromReader(mark = false) {
    if (mark && state.seen.length === 3 && !state.read.includes(passage)) {
      state.read.push(passage);
      save();
    }
    if (previous === 'read' && state.read.length === 3) next();
    else if (previous) open(previous);
    else dismiss();
  }
  function renderReader() {
    text(prompts[passage]);
    const tabs = node('div',null,'pilot-scripture-tabs');
    for (const [id, item] of Object.entries(passages)) {
      const tab = button(item.title,()=>{passage=id;render();panel.scrollTop=0;});
      tab.setAttribute('aria-pressed', String(id===passage));
      tabs.append(tab);
    }
    panel.append(tabs);
    const data = passages[passage], english = document.documentElement.dataset.language === 'en';
    panel.append(node('h3',tr(data.title)+(english?' · BSB':' · 和合本')));
    const esv = 'https://www.esv.org/';
    if (english) {
      panel.append(bsbReader(data.ref));
    } else {
      const verses = node('div',null,'pilot-verses');
      for (const [number, line] of data.verses) {
        const row = node('p');
        row.append(node('sup',String(number)),node('span',line));
        verses.append(row);
      }
      panel.append(verses);
    }
    const link = node('a',tr(['打开经文来源','Open passage source']),'pilot-source');
    link.href = english ? 'https://www.biblegateway.com/passage/?version=BSB&search='+encodeURIComponent(data.ref) : data.source;
    link.target = '_blank';
    link.rel = 'noopener';
    panel.append(link);
    if (state.seen.length === 3 && !state.read.includes(passage)) {
      actions(button(['已读这一段','I have read this passage'],()=>backFromReader(true),true));
    }
  }
  function renderSchedule() {
    text(['每一项供职都有经文定下的时间。把卡片放到对应的时间里，可以随时改动。','Each service has a time set in Scripture. Place each card in its time; you can change your mind.']);
    const slot=node('div',null,'pilot-react-slot');
    mountSorter(panel,{tr:(zh,en)=>tr([zh,en]),items:schedule.map(({id,label,ref})=>({id,label:tr(label)+' · '+tr([ref.replace('Exodus ','出').replace('Leviticus ','利'),ref.replace('Exodus','Ex').replace('Leviticus','Lev')]),swatch:'linear-gradient(160deg,#f3e6c8,#e2cfa6)'})),targets:Object.entries(times).map(([id,time])=>({id,label:tr(time),art:timeArt[id]})),get:()=>state.plan,assign:(id,value)=>{if(value)state.plan[id]=value;else delete state.plan[id];save();slot.replaceChildren();},confirmLabel:tr(['请亚伦核对','Ask Aaron to check']),onConfirm:()=>{slot.replaceChildren();const index=schedule.findIndex(({id,answer})=>state.plan[id]!==answer);if(index>=0){reaction(slot,{name:tr(['亚伦','Aaron']),initial:tr(['伦','A']),mood:'worried',line:tr(feedback[schedule[index].id]),hue:'#2f4f8f'});return;}reaction(slot,{name:tr(['亚伦','Aaron']),initial:tr(['伦','A']),mood:'happy',line:tr(['清晨、黄昏、整夜、每安息日——你都分清了。来，和我一起照管灯火吧。','Morning, twilight, through the night, every Sabbath — you have them all. Come, tend the lamps with me.']),hue:'#2f4f8f'});state.confirmed=true;save();slot.append(button(['一起照管灯火','Tend the lamps together'],next,true));}});
    panel.append(slot);
  }
  function finish() {
    justDone = true;
    state.done = true;
    save();
    awardAaronStamp(localStorage, true);
    next();
  }
  function render() {
    panel.replaceChildren();
    panel.classList.toggle('pilot-reader',view==='reader');
    panel.classList.toggle('pilot-wide',view==='arrange');
    const header = node('header');
    header.append(node('small',tr(name)),view==='reader'
      ?button(['返回任务','Back to task'],()=>backFromReader())
      :button(['收起','Close'],dismiss));
    const title = node('h2',tr(view==='detail'?stations[detail].name:headings[view]));
    title.id = 'aaron-task-title';
    title.tabIndex = -1;
    panel.append(header,title);
    if (view==='reader') {renderReader();return;}
    if (view!=='intro' && view!=='night') {
      const tools = node('div',null,'pilot-reading-tools');
      tools.append(button(['阅读经文','Read Scripture'],()=>read()));
      panel.append(tools);
    }
    switch (view) {
      case 'intro':
        text(['亚伦：「黄昏到了。你愿意看看灯芯、香坛和桌上的饼，说说它们各在什么时候预备吗？」','Aaron: “Twilight is here. Will you look at the lamps, the altar, and the bread, and tell me what you notice about their times?”']);
        for (const [summary,body] of [
          [['为什么照管灯火？','Why tend the lights?'],['亚伦：「经上说，要使灯常常点着，在耶和华面前，从晚上到早晨（利24:2–3）。油是百姓带来的清橄榄油。」','Aaron: “Scripture says the lamps are to burn continually before the LORD, from evening to morning (Lev 24:2–3). The pure olive oil is brought by the people.”']],
          [['两个坛有什么分别？','How do the two altars differ?'],['亚伦：「铜祭坛在外院。这里的金香坛就在幔前。等你近看，就会看见香烟从哪里升起来。」','Aaron: “The bronze altar is outside. The gold incense altar stands before the veil. Look closely and see where the smoke rises.”']],
        ]) {
          const item=node('details');item.append(node('summary',tr(summary)),node('p',tr(body)));panel.append(item);
        }
        actions(button(['开始观察','Start observing'],()=>{state.started=true;save();next();},true),button(['自由探索','Explore freely'],exit));
        break;
      case 'observe':
        text(['点一处看看，三处的顺序随你。也可以沿地上的光环走近，按 E 观察。','Pick a station to look at, in any order. You can also walk to the rings on the floor and press E.']);
        for (const [id, station] of Object.entries(stations)) {
          const line = node('p',tr(station.name), 'aaron-station');
          line.append(node('small',state.seen.includes(id)?tr(['已观察','Observed']):tr(['待观察','To observe'])));
          panel.append(line);
          if (!state.seen.includes(id)) actions(button(['看看：'+station.name[0],'Look: '+station.name[1]],()=>inspect(id),true));
        }
        break;
      case 'detail':
        text(stations[detail].detail);
        {const pid={lamp:'lamps',altar:'incense',table:'bread'}[detail],data=passages[pid];if(data){const english=document.documentElement.dataset.language==='en';const box=node('div',null,'pilot-verses');const keep={lamps:['2','3'],incense:['7','8'],bread:['5','8']}[pid];for(const [n,line] of (english?bsbVerses(data.ref,keep):data.verses.filter(v=>!keep||keep.includes(String(v[0]))))){const row=node('p');row.append(node('sup',String(n)),node('span',line));box.append(row);}panel.append(box);panel.append(node('p',tr(data.title)+(english?' · BSB':' · 和合本'),'pilot-ref'));}}
        actions(button(state.seen.length===3?['排一排供职的时间','Arrange the times of service']:['看下一处','Look at the next'],state.seen.length===3?next:()=>open('observe'),true));
        break;
      case 'read':
        text(['读三段原文，比较灯、香与饼各自遵循的节奏。','Read the three passages and compare the rhythms of lamps, incense, and bread.']);
        for (const [id, data] of Object.entries(passages)) actions(button(
          state.read.includes(id)?['已读 · '+data.title[0],'Read · '+data.title[1]]:data.title,()=>read(id),!state.read.includes(id)));
        break;
      case 'arrange':
        renderSchedule();
        break;
      case 'watch': {
        let tended=0;try{tended=Number(localStorage.getItem(TENDED_KEY))||0;}catch{}
        const mark=n=>{try{localStorage.setItem(TENDED_KEY,String(n));}catch{}};
        panel.classList.add('pilot-wide');
        if(tended<1){text(['黄昏了。灯芯早上已经修剪好（出30:7）。你站在一旁看：亚伦先添油，再把七盏灯点上。','Twilight has come. The wicks were trimmed this morning (Ex 30:7). You watch from the side as Aaron adds oil and lights the seven lamps.']);mountLampstand(panel,{tr:(zh,en)=>tr([zh,en]),onDone:()=>{mark(1);render();}});break;}
        if(tended<2){text(['灯点亮了。亚伦说：「点灯的时候也要烧香。」他走到幔子前的金香坛。','The lamps are lit. Aaron says, “When the lamps are lit, incense is burned too.” He steps to the golden altar before the veil.']);mountIncense(panel,{tr:(zh,en)=>tr([zh,en]),onDone:()=>{mark(2);render();}});break;}
        text(['灯火照亮了圣所，香烟在幔前上升。','Lamplight fills the Holy Place and incense rises before the veil.']);
        const q=node('blockquote',tr(['愿我的祷告如香陈列在你面前！愿我举手祷告，如献晚祭！','May my prayer be set before You like incense, my uplifted hands like the evening offering.']),'hs-verse hs-verse-dark');q.append(node('cite',tr(['诗篇 141:2 · 和合本','Psalm 141:2 · BSB'])));panel.append(q);
        text(['现在用观察镜头，陪亚伦把黄昏的供职完整走一遍。','Now watch Aaron’s full evening rounds from a visitor’s viewpoint.']);
        actions(button(['观看黄昏供职','Watch the evening service'],play,true),button(['再看一次点灯','Watch the lighting again'],()=>{mark(0);render();}));
        break;
      }
      case 'reflect':
        text(['亚伦：「灯火天天照管，香天天烧。可是出埃及记 30:10 还说，一年一次，要用赎罪祭牲的血在这坛的角上行赎罪礼——那就是赎罪日。」','Aaron: “The lamps are tended and incense burned every day. But Exodus 30:10 adds that once a year atonement is made on the horns of this altar with the blood of the sin offering — that is the Day of Atonement.”']);
        actions(button(['读出埃及记 30:10','Read Exodus 30:10'],()=>read('incense')),button(['收下灯火与馨香印章','Receive the lamplight and incense stamp'],finish,true));
        break;
      case 'done':
        {const v8=passages.incense?.verses?.find(v=>String(v[0])==='8');stampCeremony(panel,{svg:AARON_STAMP_SVG,title:tr(['获得旅程印章：灯火与馨香','Journey stamp earned: Lamplight and incense']),verse:tr([v8?.[1]||'黄昏点灯的时候，他要在耶和华面前烧这香，作为世世代代常烧的香。','“When Aaron sets up the lamps at twilight, he must burn the incense perpetually before the LORD for the generations to come.”']),cite:tr(['出埃及记 30:8 · 和合本','Exodus 30:8 · BSB']),fresh:justDone});justDone=false;
        reflection(panel,{tr:(zh,en)=>tr([zh,en]),key:'tabernacle-reflect-aaron',prompt:tr(['灯要从晚上到早晨常常点着，香要早晚烧。你的日常里，可以有哪一段固定的时间，常常回到神面前？','The lamps burned from evening to morning, and incense rose morning and evening. What regular time in your day could become a return to God?'])});}
        text(['日常供职一再进行。日后到了赎罪日，亚伦才会在那一天按规定进入内幔；这就是《幔子前的等候》的起点。','Daily service returns again and again. The Day of Atonement brings a different service behind the veil. That is where Waiting before the Veil begins.']);
        text(['走出圣所时，利未人以连在院中叫住你：「七月初十快到了。那一天营中都要停下工作，到时候我带你从营地这边看。」','As you leave the Holy Place, the Levite Elian calls to you in the court: “The tenth day of the seventh month is near. The whole camp will stop work that day — I’ll show you from the camp side.”']);
        const annual=node('a',tr(['下一章：赎罪日 · 幔子前的等候','Next: Waiting before the veil (Day of Atonement)']),'pilot-primary');
        annual.href='veil-journey.html?v=90#veil';
        panel.append(annual);
        actions(button(['进入圣所夜观','View the Holy Place at night'],()=>{useNight=true;document.body.classList.add('aaron-night');open('night');},true),button(['重看黄昏供职','Replay the evening service'],play),button(['离开任务','Leave task'],exit));
        break;
      case 'night':
        text(['留意七盏灯的光怎样落在幔子和器具上。按“安静观看”收起面板。','Notice how the seven lamps illuminate the veil and the furnishings. Close the panel to watch quietly.']);
        actions(button(['安静观看','Watch quietly'],dismiss,true),button(['离开任务','Leave task'],exit));
        break;
    }
  }
  function updateHud() {
    hud.hidden = !active || !!film;
    if (hud.hidden) return;
    hud.replaceChildren();
    if (!useNight) hud.append(node('strong',tr(name)));
    hud.append(button(useNight?['结束夜观','End night viewing']:['继续任务','Continue task'],useNight?exit:next,true));
    if (!useNight) hud.append(button(['离开任务','Leave task'],exit));
    if (!useNight && serviceStage(state)==='observe') {
      hud.append(button(['面向目标','Face target'],()=>{if(guideTarget) face(...guideTarget);}));
      const hint=node('span',null,'weaver-direction');
      hint.dataset.aaronDirection='';
      hud.append(hint);
    }
  }
  function syncFilm() {
    clipStatus.textContent = tr(captions[film.at(clock).label]);
    clipToggle.textContent = tr(paused?['继续播放','Resume']:['暂停','Pause']);
    const ended = clock >= film.duration;
    clipToggle.hidden = clipNext.hidden = ended;
    clipFinish.hidden = !ended;
  }
  function buildFilmControls() {
    cinematic.replaceChildren();
    clipStatus = node('p');
    clipStatus.setAttribute('role','status');
    const bar = node('div',null,'pilot-actions');
    clipToggle = button(['暂停','Pause'],()=>{paused=!paused;syncFilm();});
    clipNext = button(['下一幕','Next scene'],()=>{
      clock = film.chapterMarks.find(t=>t>clock+.01) ?? film.duration;
      chapter = -1;
      syncFilm();
    });
    clipFinish = button(['结束观察','Finish watching'],()=>{
      film=null;
      cinematic.hidden = true;
      if (!state.watched) {state.watched=true;save();}
      next();
    },true);
    bar.append(clipToggle,clipNext,clipFinish,button(['返回任务','Back to task'],()=>{
      film=null;cinematic.hidden=true;next();
    }));
    cinematic.append(clipStatus,bar);
    syncFilm();
  }
  function play() {
    if (!actor()) return;
    useNight = false;
    document.body.classList.remove('aaron-night');
    film = createServiceScene({...routine(), facing:actor().group.rotation.y});
    clock = 0;
    paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    chapter = -1;
    dismiss();
    cinematic.hidden = false;
    buildFilmControls();
    (paused?clipNext:clipToggle).focus();
  }
  function guide() {
    landmark.visible = false;
    cue.hidden = true;
    guideTarget = null;
    if (!active || !panel.hidden || film || serviceStage(state)!=='observe') return;
    const unvisited = Object.keys(stations).filter(id=>!state.seen.includes(id));
    const chosen = unvisited.find(near) ?? unvisited[0];
    if (!chosen) return;
    const station = stations[chosen], [x,z] = station.stand;
    landmark.visible = true;
    landmark.position.set(x,.005,z);
    guideTarget = [x,z];
    const direction = hud.querySelector('[data-aaron-direction]');
    if (direction) {
      const dx=x-player().x, dz=z-player().z, distance=Math.hypot(dx,dz);
      camera.getWorldDirection(look);
      const dot=(look.x*dx+look.z*dz)/Math.max(distance,.001);
      const arrow = dot>.68?'↑ ':dot<-.65?'↶ ':look.z*dx-look.x*dz>0?'← ':'→ ';
      direction.textContent=arrow+tr(station.name)+' · '+distance.toFixed(1)+tr([' 米',' m']);
    }
    if (near(chosen)) {
      cue.hidden = false;
      cue.textContent = tr(['观察 · '+station.name[0],'Observe · '+station.name[1]]);
      cue.onclick = ()=>inspect(chosen);
    }
  }
  document.addEventListener('keydown',event=>{
    if (!active) return;
    if (event.code==='KeyE' && !cue.hidden && !event.repeat) {
      event.preventDefault();
      event.stopImmediatePropagation();
      cue.click();
    } else if (event.key==='Escape' && (!panel.hidden || film)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (film) {film=null;cinematic.hidden=true;next();}
      else if (view==='reader') backFromReader();
      else dismiss();
    } else if (event.key==='Tab' && !panel.hidden) {
      const controls=[...panel.querySelectorAll('button,summary,select,a[href],iframe')];
      const first=controls[0], last=controls.at(-1);
      if (event.shiftKey && document.activeElement===first) {last?.focus();event.preventDefault();}
      else if (!event.shiftKey && document.activeElement===last) {first?.focus();event.preventDefault();}
    }
  },true);
  document.addEventListener('tabernacle-language-change',()=>{
    if (!active) return;
    if (film) buildFilmControls();
    else if (!panel.hidden) render();
    updateHud();
  });
  return {
    start, exit,
    active:()=>active,
    blocksInput:()=>!panel.hidden || !!film || useNight,
    night:()=>useNight,
    frame(dt) {
      if (!film) return null;
      if (!paused) clock = Math.min(film.duration,clock+dt);
      const pose = film.at(clock);
      const frame = film.chapterMarks.findLastIndex(time=>time<=clock);
      if (frame!==chapter) {
        chapter=frame;syncFilm();
        if (clock>=film.duration) clipFinish.focus();
      }
      return pose;
    },
    frameCamera(pose) {
      guide();
      if (pose) {
        const room = pose.label==='lamps' ? [1.05,1.62,-1.98] : [-1.37,1.64,-5.15];
        camera.position.set(...room);
        const object = pose.label==='lamps'?stations.lamp:stations.altar;
        const target = pose.moving ? [pose.x,1.21,pose.z] : object.position;
        camera.lookAt(...target);
        return;
      }
      if (useNight) {camera.position.set(.25,1.58,-1.8);camera.lookAt(-.54,1.46,-5.9);return;}
      if (panel.hidden) return;
      const height = detail==='lamp' ? 1.25 : .7;
      const subject = view==='detail'
        ? {position:new T.Vector3(...stations[detail].position).add(new T.Vector3(0,-.54*height,0))}
        : ['intro','reflect'].includes(view) ? actor()?.group : null;
      if (!subject) {framing.reset();return;}
      framing.frame(subject,view==='detail'?height:1.75,canvas.clientWidth,canvas.clientHeight,panel.getBoundingClientRect());
    },
  };
}
