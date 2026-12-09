import {bsbReader} from './verse-card.js?v=4';
import {createDialogueVoice, createStoryDialogue} from './story-dialogue.js?v=5';
import {veilConversations} from './veil-conversations.js?v=3';
import {chapters, places, rhythms, veilSteps, fulfillmentSteps} from './veil-journey-data.js?v=2';
import {scriptures} from './veil-journey-scripture.js?v=1';
import {stampCeremony} from './handson.js?v=10';
import {mountVestment,mountCenser,mountSprinkle,mountScapegoat,VEIL_STAMP_SVG,FINALE_STAMP_SVG} from './veil-handson.js?v=9';

export const STORAGE_KEY = 'tabernacle-veil-journey-v1';
const stepsByChapter = {veil:veilSteps, fulfillment:fulfillmentSteps};
const empty = () => ({index:0, solved:[], review:false, selections:[], match:{}});

export function restoreJourney(raw) {
  const result = {chapters:{}, reflection:'', rhythmViews:[], conversations:[]};
  for (const [id, steps] of Object.entries(stepsByChapter)) {
    const saved = raw?.chapters?.[id];
    const step = empty();
    for (const item of steps) {
      if (!Array.isArray(saved?.solved) || !saved.solved.includes(item.id)) break;
      step.solved.push(item.id);
    }
    step.done = step.solved.length === steps.length && saved?.done === true;
    step.index = Number.isInteger(saved?.index) ? Math.min(step.solved.length, Math.max(0,saved.index),steps.length-1) : 0;
    step.review = step.done && saved?.review === true;
    const question = steps[step.index];
    if (!step.solved.includes(question.id)) {
      if (Array.isArray(saved?.selections) && question.nodes && question.answer.length > 1) {
        step.selections = question.nodes.filter(node => saved.selections.includes(node));
      }
      for (const item of question.match ?? []) {
        const value = saved?.match?.[item.id];
        if (question.choices.some(([key])=>key===value)) step.match[item.id]=value;
      }
    }
    result.chapters[id] = step;
  }
  if (typeof raw?.reflection === 'string') result.reflection = raw.reflection.slice(0,560);
  if (Array.isArray(raw?.rhythmViews)) result.rhythmViews = Object.keys(rhythms).filter(id=>raw.rhythmViews.includes(id));
  result.currentRhythm = Object.hasOwn(rhythms,raw?.currentRhythm) ? raw.currentRhythm : 'daily';
  if (Array.isArray(raw?.conversations)) result.conversations=Object.keys(veilConversations).filter(id=>raw.conversations.includes(id));
  return result;
}

const sceneCards = {
  linen:{image:'assets/courtyard-overview2.jpg', caption:['营地观察区 · 从七月初十开始','Camp observation area · The tenth day of the seventh month'], shot:'linen'},
  goats:{image:'assets/courtyard-overview2.jpg', caption:['会幕入口与外院 · 见下方分签','Entrance and court · See the two lots below']},
  cloud:{image:'assets/mercy-seat-study.jpg', caption:['教学镜头 · 亚伦带香越过内幔，留意烟云的去向','Teaching view · Aaron brings incense inside. Watch where the cloud goes.'], shot:'cloud'},
  mercy:{image:'assets/mercy-seat-study.jpg', caption:['教学镜头 · 施恩座与约柜','Teaching view · Mercy seat and ark'], shot:'mercy'},
  map:{image:'assets/holy-place-preview-current.jpg', caption:['教学复原 · 圣所与内幔的位置','Teaching reconstruction · Holy Place and inner veil']},
  wilderness:{image:'assets/courtyard-overview2.jpg', caption:['旷野路线见下方剖面图','See the wilderness route on the diagram below']},
  outside:{image:'assets/courtyard-overview2.jpg', caption:['营外处理路线见下方剖面图','See the separate disposal route on the diagram below']},
  calendar:{image:'assets/courtyard-overview2.jpg', caption:['七月初十 · 次年同日再举行','Tenth day of the seventh month · Observed again next year']},
  rhythm:{image:'assets/holy-place-preview-current.jpg',caption:['回顾 · 从圣所的灯火开始','Recall the lamplight of the Holy Place']},
  near:{image:'assets/mercy-seat-study.jpg',caption:['回顾所见的内幔 · 对照希伯来书的意象','Recall the veil and compare the imagery in Hebrews']},
};

const label = (zh,en) => [zh,en];
const scopeLabel = ['赎罪日与成全','Atonement and fulfillment'];
const languageKey = 'tabernacle-language-v1';
const routeDetails = {
  cloud: {tone:'incense', title:['香炉与香料的路线','Route of the censer and incense']},
  bull: {tone:'blood', title:['公牛的血 · 为亚伦和本家','Bull’s blood · For Aaron and his household']},
  blood: {tone:'blood', title:['公山羊的血 · 为百姓','Goat’s blood · For the people']},
  cleanse: {tone:'cleansing', title:['洁净范围 · 从幔内到坛','Areas cleansed · From inside the veil to the altar']},
  release: {tone:'release', title:['活羊 · 放在旷野','Live goat · Released in the wilderness']},
  outside: {tone:'outside', title:['祭牲残余 · 营外焚烧','Remains of the offerings · Burned outside camp']},
};
const routeRecap = [
  {
    id:'release', route:['court','camp','wilderness'], ref:'利未记 16:21–22 · 16:26', refEn:'Leviticus 16:21–22 · 16:26',
    summary:['亚伦承认百姓的罪，由所派的人把活羊带入旷野释放。','Aaron confesses the people’s sins. A designated person releases the live goat in the wilderness.'],
  },
  {
    id:'outside', route:['court','camp','outside'], ref:'利未记 16:27–28', refEn:'Leviticus 16:27–28',
    summary:['祭牲是为亚伦和本家献的公牛，以及为百姓献的公山羊。两只祭牲的残余在营外焚烧。','The two animals are the bull offered for Aaron’s household and the goat offered for the people. Their remains are burned outside camp.'],
  },
];

export function mountJourney({root, header, reader, storage, location, history, media, dialogueDialog}) {
  let state;
  try { state=restoreJourney(JSON.parse(storage.getItem(STORAGE_KEY))); }
  catch {state=restoreJourney(null);}
  const params = new URLSearchParams(location.search);
  let language = params.get('lang');
  if (!['zh','en'].includes(language)) {
    try { language=storage.getItem(languageKey)==='en'?'en':'zh'; } catch {language='zh';}
  }
  let chapter = location.hash==='#fulfillment'?'fulfillment':'veil';
  let currentRhythm = state.currentRhythm;
  let showingReader = false, passage, readerReturn;
  let showingEnd = state.chapters[chapter].done && !state.chapters[chapter].review;
  let justDone = false;
  let selected = [...state.chapters[chapter].selections], draft = {...state.chapters[chapter].match};
  let feedback = null;
  const tr = pair => pair[language==='en'?1:0];
  const dialogueVoice=createDialogueVoice({storage});
  const dialogueHost=dialogueDialog ? document.createElement('div') : null;
  let conversation, conversationTrigger, talk;
  if(dialogueHost){
    dialogueHost.className='story-dialogue';
    talk=createStoryDialogue({host:dialogueHost,getLanguage:()=>language,voice:dialogueVoice});
  }

  const progress = () => state.chapters[chapter];
  const sequence = () => stepsByChapter[chapter];
  const step = () => sequence()[progress().index];
  const isSolved = () => progress().solved.includes(step().id);
  const usesStageControls = () => !!step().nodes || step().id==='rhythms';
  const focusStep = () => root.querySelector('#task-title')?.focus();
  const focusFeedback = () => root.querySelector('#answer-feedback')?.focus();
  const refIds = () => [step().ref,...(step().extra??[])];
  const n = (tag,value,cls) => {
    const element = document.createElement(tag);
    if (value) element.textContent=value;
    if (cls) element.className=cls;
    return element;
  };
  const b = (value, action, cls) => {
    const button = n('button',tr(value),cls);
    button.type='button';
    button.onclick=action;
    return button;
  };
  const p = (value,cls) => n('p',tr(value),cls);
  const link = (value, href, cls) => {
    const anchor=n('a',tr(value),cls);
    anchor.href=href;
    return anchor;
  };
  const row = (...children) => {
    const div=n('div',null,'actions');
    div.append(...children);
    return div;
  };
  function openConversation(id,trigger) {
    if(!talk||dialogueDialog.open)return;
    conversation=id;
    conversationTrigger=trigger;
    const scene=veilConversations[id];
    const title=n('h2',tr(scene.title));
    title.id='veil-dialogue-title';
    const heading=n('header');
    heading.append(title,b(label('收起对话','Close dialogue'),()=>dialogueDialog.close()));
    dialogueDialog.replaceChildren(heading,dialogueHost);
    function show(key,echo) {
      const content=scene[key];
      talk.show({lines:content.lines,echo,actions:content.choices.map((choice,index)=>({
        label:choice.label,primary:index===0,
        select:()=>choice.to ? show(choice.to,choice.label) : dialogueDialog.close(),
      }))},{speak:true,focus:true});
    }
    media?.hold(true);
    dialogueDialog.showModal();
    show('greeting',null);
  }
  function conversationAction(id) {
    const scene=veilConversations[id], name=scene.speaker;
    return b(scene.action?label(scene.action[0],scene.action[1]):label('与'+name[0]+'交谈','Talk with '+name[1]),
      event=>openConversation(id,event.currentTarget));
  }
  dialogueDialog?.addEventListener('close',()=>{
    talk.stop();media?.hold(false);
    if(!state.conversations.includes(conversation)){state.conversations.push(conversation);save();}
    if(conversationTrigger){conversationTrigger.focus();}
    else if (typeof window.requestAnimationFrame==='function') window.requestAnimationFrame(focusStep);
    conversationTrigger=null;
  });
  function save() {
    try {storage.setItem(STORAGE_KEY,JSON.stringify(state));} catch {}
  }
  function updateUrl() {
    const url = new URL(location.href);
    url.searchParams.set('lang',language);
    url.hash=chapter;
    history.replaceState(null,'',url);
  }
  function navigate(id) {
    chapter=id;
    showingEnd=progress().done&&!progress().review;
    changeStep();updateUrl();
  }
  function changeStep() {
    selected=[...progress().selections];draft={...progress().match};feedback=null;
    save();render();focusStep();
  }
  function go(index) {
    if(index>progress().solved.length || index<0 || index>=sequence().length)return;
    const current=progress();
    if (current.index!==index) {
      current.selections=[];
      current.match={};
    }
    showingEnd=false;current.review=current.done;current.index=index;changeStep();
  }
  function setLanguage(code) {
    language=code;
    try {storage.setItem(languageKey,code);} catch {}
    updateUrl();render();
    header.querySelector('[data-lang="'+code+'"]')?.focus();
  }
  function renderHeader() {
    document.documentElement.lang=language==='en'?'en':'zh-CN';
    document.title=tr(chapters[chapter].title)+' · '+tr(label('走进会幕','The Tabernacle'));
    const skip=document.getElementById('skip-to-task');
    if(skip){skip.textContent=tr(label('跳到本幕任务','Skip to the task'));skip.onclick=e=>{e.preventDefault();focusStep();};}
    const mark=link(label('走进会幕','THE TABERNACLE'),'main-tent.html?v=89','mark');
    const nav=n('nav');
    nav.setAttribute('aria-label',tr(label('旅程与语言','Journey and language')));
    nav.append(link(label('回圣所','Holy Place'),'holy-place.html?v=83#service','button'));
    const languages=n('div',null,'languages');
    languages.setAttribute('role','group');languages.setAttribute('aria-label','Language / 语言');
    for(const [id,title] of [['zh','中文'],['en','English']]){
      const control=b(label(title,title),()=>setLanguage(id));
      control.lang=id==='zh'?'zh-CN':'en';control.dataset.lang=id;
      control.setAttribute('aria-pressed',String(id===language));
      languages.append(control);
    }
    nav.append(languages);
    header.replaceChildren(mark,nav);
  }
  function renderProgress() {
    const index=n('nav',null,'progress');
    index.setAttribute('aria-label',tr(label('场次与进度','Scenes and progress')));
    index.append(n('span',tr(label('已看完','Completed'))+' '+progress().solved.length+' / '+sequence().length));
    sequence().forEach((item, i)=>{
      const control=b(label(String(i+1),String(i+1)),()=>go(i));
      control.setAttribute('aria-label',String(i+1)+' · '+tr(item.title));
      control.title=tr(item.title);
      control.disabled=i>progress().solved.length;
      control.dataset.solved=String(progress().solved.includes(item.id));
      if(i===progress().index)control.setAttribute('aria-current','step');
      index.append(control);
    });
    return index;
  }
  function renderPicture() {
    const card=sceneCards[step().visual], scene=n('div',null,'scene');
    const image=n('img');image.src=card.image;image.alt='';
    const copy=n('div',null,'scene-copy'), caption=p(card.caption);
    copy.append(caption);
    scene.append(image,copy);
    media?.attach(scene,copy,card.shot,tr);
    return scene;
  }
  function choosePlace(id, element) {
    if(isSolved())return;
    if(step().answer.length===1) {
      selected=[id];
      judge();
      return;
    }
    if(selected.includes(id))selected=selected.filter(value=>value!==id);
    else selected.push(id);
    element.setAttribute('aria-pressed',String(selected.includes(id)));
    progress().selections=[...selected];save();
    feedback=null;
    const alert=root.querySelector('#answer-feedback');
    if(alert)alert.hidden=true;
    const status=root.querySelector('#map-selection-count');
    if(status)status.textContent=selectedCount();
  }
  const selectedCount = () => tr(label('已选地点','Places selected'))+' '+selected.length+' / '+step().answer.length;
  function renderAnswer(target) {
    if (isSolved()) {
      const result=p(step().result,'result');result.id='answer-feedback';result.tabIndex=-1;
      target.append(result);
      const controls=row(b(label('继续','Continue'),forward,'primary'));
      if (progress().done) controls.append(b(label('回到完成页','Back to completion'),()=>{
        progress().review=false;showingEnd=true;save();render();focusStep();
      }));
      target.append(controls);
    } else if (feedback) {
      const alert=p(feedback,'feedback');alert.id='answer-feedback';alert.tabIndex=-1;
      alert.setAttribute('role','status');target.append(alert);
    }
  }
  function renderRoute(path, details) {
    const summary=n('section',null,'path-note');
    summary.dataset.routeTone=details.tone;
    const title=n('h3',tr(details.title));
    const list=n('ol',null,'route-stops');
    for (const [index,id] of path.entries()) {
      const stop=n('li',null,'route-stop');
      stop.style.setProperty('--route-step',String(index));
      const badge=n('span',String(index+1),'route-index');
      badge.setAttribute('aria-hidden','true');
      stop.append(badge,n('span',tr(places[id])));
      list.append(stop);
    }
    summary.append(title,list);
    return summary;
  }
  function renderMap(stage) {
    const area=n('section',null,'map-area');
    const name=n('h2',tr(label('会幕教学剖面','Tabernacle teaching diagram')));
    name.id='journey-map-title';
    area.setAttribute('aria-labelledby',name.id);
    const solved=isSolved();
    const caption=step().nodes&&!solved
      ?label('虚线边框是可选位置。地图不按比例。','Dashed outlines mark selectable places. Diagram not to scale.')
      :label('由东侧入口朝西侧内幔。地图不按比例。','From the east entrance toward the veil in the west. Diagram not to scale.');
    area.append(name,p(step().nodes&&!solved?step().prompt:caption,'map-meta'));
    const path=solved ? (step().route??[]) : [];
    const details=routeDetails[step().id];
    if(details&&path.length)area.dataset.routeTone=details.tone;
    const interior=n('div',null,'map-rooms'), beyond=n('div',null,'outside-rooms');
    function renderPlace(id) {
      const actionable=step().nodes?.includes(id)&&!solved;
      const part=actionable ? b(places[id],()=>choosePlace(id,part),'place') : n('span',tr(places[id]),'place');
      const index=path.indexOf(id);
      part.dataset.place=id;
      part.dataset.routed=String(index>=0);
      if(index>=0) {
        part.style.setProperty('--route-step',String(index));
        const badge=n('span',String(index+1),'route-index');
        badge.setAttribute('aria-hidden','true');
        part.append(badge);
      }
      if(actionable&&step().answer.length>1)part.setAttribute('aria-pressed',String(selected.includes(id)));
      return part;
    }
    for(const id of ['camp','court','holy','veil','mercy'])interior.append(renderPlace(id));
    for(const id of ['wilderness','outside'])beyond.append(renderPlace(id));
    const altarBand=n('div',null,'altar-band');
    altarBand.append(renderPlace('altar'));
    const axis=n('div',null,'map-axis');
    axis.append(n('span',tr(label('东 · 入口方向','East · Entrance side'))),
      n('span',tr(label('西 · 幔内方向','West · Beyond the veil'))));
    area.append(axis,interior,altarBand,beyond);
    if(path.length&&details)area.append(renderRoute(path,details));
    if (step().nodes) {
      if (!solved && step().answer.length>1) {
        const count=n('p',selectedCount(),'map-meta selection-count');
        count.id='map-selection-count';
        count.setAttribute('role','status');
        area.append(count,row(b(label('核对所选范围','Check selected areas'),judge,'primary')));
      }
      renderAnswer(area);
    }
    stage.append(area);
  }
  function renderComparison(stage) {
    const comparison=n('section',null,'comparison');
    const title=n('h2',tr(label('供职与献祭的时间','The timing of service and sacrifice')));
    comparison.append(title);
    const cards=n('div',null,'rhythms');
    const note=p(rhythms[currentRhythm].note,'rhythm-note');
    const status=n('p',null,'map-meta');
    const controls=[];
    function statusText() {
      status.textContent=tr(label('已查看时间卡','Time cards viewed'))+' '+state.rhythmViews.length+' / 3';
    }
    for(const [id,item] of Object.entries(rhythms)) {
      const control=b(item.title,()=>{
        currentRhythm=id;state.currentRhythm=id;
        if(!state.rhythmViews.includes(id))state.rhythmViews.push(id);
        note.textContent=tr(item.note);statusText();
        controls.forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.rhythm===id)));
        save();
        const confirm=root.querySelector('#confirm-rhythm');
        if(confirm) confirm.disabled=state.rhythmViews.length<3;
      });
      control.dataset.rhythm=id;
      control.setAttribute('aria-pressed',String(currentRhythm===id));
      controls.push(control);cards.append(control);
    }
    note.setAttribute('aria-live','polite');statusText();
    comparison.append(cards,note);
    if(step().id==='rhythms') {
      if (!isSolved()) {
        const confirm=b(label('确认当前时间卡','Confirm the selected time card'),judge,'primary');
        confirm.id='confirm-rhythm';
        confirm.disabled=state.rhythmViews.length<3;
        comparison.append(status,row(confirm));
      }
      renderAnswer(comparison);
    }
    stage.append(comparison);
  }
  function renderStage() {
    const stage=n('article',null,'stage');
    const picture=renderPicture();
    const interactionFirst=usesStageControls() && typeof matchMedia==='function' && matchMedia('(max-width: 740px)').matches;
    if(!interactionFirst)stage.append(picture);
    if(chapter==='veil') {
      if(step().id==='linen'&&isSolved()) {
        const cloth=n('ul',null,'cloth-pieces');
        for(const item of [label('圣内袍','Holy coat'),label('细麻裤','Undergarments'),label('腰带','Sash'),label('冠冕','Turban')])cloth.append(n('li',tr(item)));
        stage.append(cloth);
      }
      renderMap(stage);
    } else renderComparison(stage);
    if(interactionFirst)stage.append(picture);
    return stage;
  }
  function judge() {
    if(isSolved())return;
    const question=step();
    let correct;
    if(question.match)correct=question.match.every(({id,correct})=>draft[id]===correct);
    else if(question.id==='rhythms')correct=state.rhythmViews.length===3&&currentRhythm==='once';
    else correct=selected.length===question.answer.length&&question.answer.every(id=>selected.includes(id));
    if(correct) {
      progress().solved.push(question.id);progress().selections=[];progress().match={};feedback=null;save();
    } else feedback=question.hint;
    render();
    focusFeedback();
  }
  function forward() {
    if(!isSolved())return;
    if(progress().index<sequence().length-1)go(progress().index+1);
    else {
      progress().done=true;progress().review=false;showingEnd=true;justDone=true;save();render();focusStep();
    }
  }
  let cloudPhase=0;
  function renderLesson() {
    const lesson=n('section',null,'lesson');
    lesson.id='task';lesson.setAttribute('aria-labelledby','task-title');
    const title=n('h2',tr(step().title));title.id='task-title';title.tabIndex=-1;
    lesson.append(title,p(step().lead,'lead'));
    const actions=row(b(label('阅读经文','Read Scripture'),event=>openReader(step().ref,event.currentTarget)));
    const sceneId=step().id==='linen'?'arrival':step().id;
    if(talk&&['arrival','cloud','rhythms'].includes(sceneId)) actions.append(conversationAction(sceneId));
    lesson.append(actions);
    const cloudSeq=[
      [label('① 香的烟云遮掩施恩座','① The incense cloud covers the mercy seat'),mountCenser,'bull'],
      [label('② 公牛的血：为亚伦自己和本家（利16:14）','② The bull’s blood: for Aaron and his household (Lev 16:14)'),mountSprinkle,'bull'],
      [label('③ 公山羊的血：为百姓（利16:15）','③ The goat’s blood: for the people (Lev 16:15)'),mountSprinkle,'goat'],
    ];
    if(step().id!=='cloud')cloudPhase=0;
    const hands={linen:mountVestment,cloud:cloudSeq[cloudPhase]?.[1],release:mountScapegoat}[step().id];
    if(chapter==='veil'&&hands&&!isSolved()) {
      const tr2=(zh,en)=>tr([zh,en]);
      const id=step().id;
      lesson.append(p(id==='cloud'?cloudSeq[cloudPhase][0]:label('亲手做一做','Try it with your own hands'),'prompt'));
      if(id==='cloud'){const dots=n('p',cloudSeq.map((_,i)=>i<cloudPhase?'●':i===cloudPhase?'◉':'○').join(' '),'map-meta');lesson.append(dots);}
      const box=n('div',null,'vh-host');lesson.append(box);
      hands(box,{tr:tr2,kind:id==='cloud'?cloudSeq[cloudPhase][2]:'bull',onDone:()=>{
        if(isSolved())return;
        if(id==='cloud'&&cloudPhase<cloudSeq.length-1){cloudPhase++;render();focusStep();return;}
        cloudPhase=0;
        progress().solved.push(id);progress().selections=[];progress().match={};feedback=null;justDone=true;save();render();focusFeedback();
      }});
      return lesson;
    }
    if(usesStageControls()) {
      if(!isSolved()) {
        const rhythm=step().id==='rhythms';
        const action=rhythm?label('到时间卡','Go to the time cards'):label('到图上选择','Choose on the map');
        const selector=rhythm?'[data-rhythm]':'button.place';
        lesson.append(p(step().prompt,'prompt'),row(b(action,()=>root.querySelector(selector)?.focus(),'primary')));
      }
      return lesson;
    }
    if(isSolved()) {renderAnswer(lesson);return lesson;}
    const prompt=p(step().prompt,'prompt');
    lesson.append(prompt);
    if(step().match) {
      for(const {id,label:lot} of step().match) {
        const field=n('div',null,'match-row');field.setAttribute('role','group');
        const head=n('p',tr(lot),'match-lot');field.append(head);field.setAttribute('aria-label',tr(lot));
        const opts=n('div',null,'choices');
        for(const [value,zh,en] of step().choices) {
          const btn=b(label(zh,en),()=>{draft[id]=value;progress().match={...draft};save();opts.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));});
          btn.setAttribute('aria-pressed',String(draft[id]===value));opts.append(btn);
        }
        field.append(opts);lesson.append(field);
      }
      lesson.append(row(b(label('核对两张签','Check both lots'),judge,'primary')));
    } else if(step().choices) {
      const choices=n('div',null,'choices');
      for(const [id,zh,en] of step().choices) choices.append(b(label(zh,en),()=>{selected=[id];judge();}));
      lesson.append(choices);
    }
    renderAnswer(lesson);
    return lesson;
  }
  function renderRouteRecap() {
    const section=n('section',null,'route-recap');
    const title=n('h3',tr(label('两条出营路线','Two routes out of camp')));
    title.id='exit-routes-title';
    section.setAttribute('aria-labelledby',title.id);
    const cards=n('div',null,'route-recap-grid');
    for (const item of routeRecap) {
      const index=Math.max(0,veilSteps.findIndex(s=>s.id==='release'));
      const route=renderRoute(item.route,routeDetails[item.id]);
      route.append(p(item.summary,'route-explanation'),
        n('p',tr([item.ref,item.refEn]),'route-ref'),
        row(b(label('回看这一幕','Review this scene'),()=>go(index))));
      cards.append(route);
    }
    section.append(title,cards);
    return section;
  }
  function renderEnding() {
    media?.hide();
    const end=n('section',null,'ending');end.id='task';
    const title=n('h2',tr(chapter==='veil'?label('赎罪日路径已收录','Day of Atonement route recorded'):label('全程见闻已收录','Journey journal complete')));
    title.id='task-title';title.tabIndex=-1;end.append(title);
    const tr2=(zh,en)=>tr([zh,en]);
    if(chapter==='veil') stampCeremony(end,{svg:VEIL_STAMP_SVG,title:tr2('赎罪日 · 幔子前的等候','Day of Atonement · Before the veil'),verse:tr2('因在这日要为你们赎罪，使你们洁净。你们要在耶和华面前得以洁净，脱尽一切的罪愆。','because on this day atonement will be made for you to cleanse you, and you will be clean from all your sins before the LORD.'),cite:tr2('利未记 16:30（和合本）','Leviticus 16:30 (BSB)'),fresh:justDone});
    else stampCeremony(end,{svg:FINALE_STAMP_SVG,title:tr2('旅程完成 · 又新又活的路','Journey complete · A new and living way'),verse:tr2('弟兄们，我们既因耶稣的血得以坦然进入至圣所，是藉着他给我们开了一条又新又活的路，从幔子经过，这幔子就是他的身体。','Therefore, brothers, since we have confidence to enter the Most Holy Place by the blood of Jesus, by the new and living way opened for us through the curtain of His body,'),cite:tr2('希伯来书 10:19–20（和合本）','Hebrews 10:19–20 (BSB)'),fresh:justDone});
    justDone=false;
    if(chapter==='veil') {
      end.append(p(label('你已经把施恩座、洁净范围和两条出营路线连了起来。希伯来书接着问：反复献的祭，能使礼拜的人在良心上完全吗？','You have traced the mercy seat, the areas cleansed and the two routes out of camp. Hebrews now asks whether repeated sacrifices could perfect the worshipper’s conscience.')));
      end.append(renderRouteRecap());
      end.append(row(b(label('进入终章 · 从重复到成全','Continue to the finale'),()=>navigate('fulfillment'),'primary'),b(label('回顾赎罪日','Review the Day of Atonement'),()=>go(0))));
    } else {
      end.append(p(label('回想刚才的时间卡。再从今天的角度想一想，把你的发现写下来。','Think back to the time cards. Then think from where we stand today, and write down your findings.')));
      if(talk)end.append(row(conversationAction('reflection')));
      const field=n('label',tr(label('我的见闻 · 选填，保存在此浏览器','My reflection · Optional, saved in this browser')));
      const note=n('textarea');note.maxLength=560;note.value=state.reflection;
      note.oninput=()=>{state.reflection=note.value;save();};
      field.append(note);end.append(field);
      const recap=n('details');recap.append(n('summary',tr(label('对照经文想一想','Compare with the passages'))),p(label('来10:1–4说反复献祭年年提醒人想起罪。来9:11–14与10:10–14说基督一次献上自己，得永远救赎，洁净良心。来10:19–22邀请人凭信心亲近神。','Hebrews 10:1–4 describes repeated offerings as a yearly reminder of sins. Hebrews 9:11–14 and 10:10–14 describe Christ offering himself once, securing eternal redemption and cleansing the conscience. Hebrews 10:19–22 invites us to draw near in faith.')));
      end.append(recap,row(b(label('回顾终章','Review the finale'),()=>go(0)),link(label('回到会幕','Return to the Tabernacle'),'explore.html?v=83#continue','button primary')));
    }
    return end;
  }
  function renderReader() {
    const oldScroll=reader.scrollTop;
    const title=n('h2',tr(label('阅读经文','Read Scripture')));title.id='reader-title';
    const top=n('header');top.append(title,b(label('返回本幕','Back to the scene'),()=>reader.close()));
    const tabs=n('div',null,'read-tabs');
    for(const id of refIds()) {
      const control=b(scriptures[id].title,()=>{
        passage=id;renderReader();reader.scrollTop=0;
        reader.querySelector('[aria-pressed=true]')?.focus();
      });
      control.setAttribute('aria-pressed',String(passage===id));tabs.append(control);
    }
    const data=scriptures[passage];
    const subtitle=n('h3',tr(data.title)+(language==='en'?' · BSB':' · 和合本'));
    reader.replaceChildren(top,tabs,subtitle);
    if(language==='en') {
      reader.append(bsbReader(data.ref));
    } else {
      const verses=n('div',null,'verses');
      for(const [number,content] of data.verses) {
        const verse=n('p');verse.append(n('sup',String(number)),n('span',content));verses.append(verse);
      }
      reader.append(verses);
    }
    const source=link(label('打开经文来源','Open passage source'),language==='en'?'https://www.biblegateway.com/passage/?version=BSB&search='+encodeURIComponent(data.ref):data.source,'source');
    source.target='_blank';source.rel='noopener';
    reader.append(source);reader.scrollTop=oldScroll;
  }
  function openReader(id, trigger) {
    passage=id;readerReturn=trigger;showingReader=true;
    media?.hold(true);
    renderReader();reader.showModal();reader.scrollTop=0;
    reader.querySelector('button')?.focus();
  }
  reader.addEventListener('close',()=>{
    showingReader=false;media?.hold(false);readerReturn?.focus();
  });
  function render() {
    renderHeader();
    const title=n('h1',tr(chapters[chapter].title));
    const eyebrow=p(chapters[chapter].subtitle,'eyebrow');
    const switcher=n('nav',null,'chapter-switch');
    switcher.setAttribute('aria-label',tr(scopeLabel));
    for(const [id,entry] of Object.entries(chapters)) {
      const anchor=link(entry.title,'#'+id,id===chapter?'current':'');
      if(id===chapter)anchor.setAttribute('aria-current','page');
      anchor.onclick=event=>{event.preventDefault();navigate(id);};
      switcher.append(anchor);
    }
    if(showingEnd)root.replaceChildren(eyebrow,title,switcher,renderEnding());
    else {
      const spread=n('div',null,'spread');
      const stage=renderStage(), lesson=renderLesson();
      if(typeof matchMedia==='function' && matchMedia('(max-width: 740px)').matches) {
        spread.append(lesson,stage);
      } else spread.append(stage,lesson);
      root.replaceChildren(eyebrow,title,switcher,renderProgress(),spread);
    }
    if(showingReader)renderReader();
  }
  window.addEventListener('hashchange',()=>{
    const id=location.hash.slice(1);if(Object.hasOwn(chapters,id) && id!==chapter)navigate(id);
  });
  updateUrl();render();
  if(talk && chapter==='veil' && step().id==='linen' && !isSolved() && !state.conversations.includes('arrival')) {
    openConversation('arrival',null);
  }
  return { snapshot:()=>restoreJourney(state) };
}

if (typeof document!=='undefined' && document.getElementById('journey-root')) {
  const media = {};
  let controller, loading, pending, held=false, unavailable=false;
  let requested=!(matchMedia('(max-width: 740px)').matches || navigator.connection?.saveData);
  function attachRequested() {
    if (controller && pending) {controller.attach(...pending);return;}
    if (loading || unavailable) return;
    loading=import('./veil-journey-scene.js?v=10').then(({createVeilScene})=>{
      controller=createVeilScene();
      if (pending) controller.attach(...pending);
      controller.hold(held);
    }).catch(()=>{
      unavailable=true;
      if (pending?.[2]) {
        const [,copy,,tr]=pending;
        copy.querySelector('p').textContent=tr(label('三维暂不可用，可以继续看图和作答。','3D is unavailable. You can continue with the image and questions.'));
      }
    });
  }
  media.attach=(scene,copy,key,tr)=>{
    pending=[scene,copy,key,tr];
    if (!key) {controller?.hide();return;}
    if (unavailable) {
      copy.querySelector('p').textContent=tr(label('三维暂不可用，可以继续看图和作答。','3D is unavailable. You can continue with the image and questions.'));
      return;
    }
    const note=copy.querySelector('p');
    const loadingNote=()=>{note.textContent=tr(label('三维画面正在载入。你可以继续读经和作答。','The 3D scene is loading. You can read and answer while it loads.'));};
    if (!requested) {
      const tools=document.createElement('div');
      tools.className='scene-tools';
      const load=document.createElement('button');load.type='button';
      load.textContent=tr(label('载入三维','Load 3D'));
      load.onclick=()=>{
        requested=true;
        tools.remove();loadingNote();attachRequested();
      };
      tools.append(load);copy.append(tools);
      return;
    }
    if (!controller)loadingNote();
    attachRequested();
  };
  media.hide=()=>{pending=null;controller?.hide();};
  media.hold=value=>{held=value;controller?.hold(value);};
  mountJourney({root:document.getElementById('journey-root'),header:document.getElementById('journey-header'),
    reader:document.getElementById('journey-reader'),dialogueDialog:document.getElementById('veil-dialogue'),storage:localStorage,location,history,media});
}
