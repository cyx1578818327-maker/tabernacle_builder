import { phoneScreen } from "./mobile-world.js?v=2";
import { createDialogueVoice, createStoryDialogue } from './story-dialogue.js?v=5';
import { NAYA_CHAPTER_KEY, restoreChapter } from './naya-chapter-state.js?v=1';
import { campConversations } from './camp-conversations.js?v=2';
import { createDialogueFraming } from './dialogue-framing.js?v=1';
import { npcHome, navigationWaypoint } from './camp-layout.js?v=1';
import { createFamilyFollower } from './family-follow.js?v=1';
import { journeyEntries, renderJourney, appendKeepsake } from './journey.js?v=3';
import * as T from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { createRoutine, courtyardRoutes, loadEverydayNpc } from './npc-routines.js?v=15';
import { npcStories } from './npc-stories.js?v=4';
const tasks=[
 {place:'gate',title:'从院门望进去',prompt:'从院门寻找铜坛、铜盆和主帐，想一想：会幕为什么设在百姓中间？',question:'会幕最先向百姓表达什么？',choices:['神愿意住在祂的百姓中间','这是一座展示财宝的宫殿','每个人都可以随意进入至圣所'],answer:0,explain:'对。会幕首先与神住在百姓中间有关。亲近神的路也有祂所设立的秩序。',ref:'出埃及记 25:8',source:'Exodus 25:8'},
 {place:'altar',title:'观察铜祭坛',prompt:'转动视角，找出祭坛的四角和抬杠。这里位于主帐外面。',question:'按利未记第一章，燔祭与什么有关？',choices:['装饰外院','蒙悦纳和赎罪','用财物换取更高地位'],answer:1,explain:'是的。利未记把燔祭与蒙悦纳、赎罪相连。不同祭物有各自的规定；献祭由献祭者与祭司按规定配合完成。',ref:'利未记 1:3–9',source:'Leviticus 1:3-9'},
 {place:'basin',title:'寻找洗濯盆',prompt:'观察盆身和铜底座，再看它与铜坛、主帐的位置关系。',question:'经文说，谁在供职前从盆中取水洗手洗脚？',choices:['任何参观者，洗了就能进入至圣所','只有少年向导','亚伦和他的儿子们'],answer:2,explain:'对，是亚伦和他的儿子们。洗濯盆设在会幕与坛之间；祭司进入会幕或近坛供职前要洗濯。参观与祭司供职需要区分。',ref:'出埃及记 30:17–21',source:'Exodus 30:17-21'},
 {place:'tent',title:'停在主帐入口',prompt:'看看入口的柱子和彩色织物。里面还有一道内幔，将圣所与至圣所隔开。',question:'内幔将哪两个空间分开？',choices:['圣所与至圣所','外院与营地','铜坛与铜盆'],answer:0,explain:'答对了。内幔把圣所与至圣所分开，帮助我们认识神同在中的圣洁和亲近的秩序。接下来可以进入网页的圣所观察模式。',ref:'出埃及记 26:31–35',source:'Exodus 26:31-35'},
];
const read=(key,fallback)=>{try{return {...fallback,...JSON.parse(localStorage.getItem(key))};}catch{return {...fallback};}};
const write=(key,state)=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
const positions={gate:[0,23],altar:[0,15],basin:[0,4],tent:[0,-.5],lamp:[-1.49,-3.45],table:[1.50,-3.43],incense:[0,-8.22]};
export function setupNpcEncounters({scene,canvas,camera,area='courtyard',floor=()=>-.018,player,isPlaying=()=>true,getAaron=()=>null,getAaronActivity=()=>'',enterInterior,startNayaChapter=null,startWeaverChapter=null,startEthanChapter=null,startFamilyChapter=null,startAaronService=null,preferredNpc=null,isStoryActive=()=>false,pauseNpc=()=>false}) {
 const framing=createDialogueFraming(camera);
 const outside=area==='courtyard', npcs=[],actors=new Map();let youth=null,current=null,nearest=null,elapsed=0,target=null,toastClock=0,focusBefore;
 const stories=Object.fromEntries(Object.keys(npcStories).map(id=>[id,read('tabernacle-story-'+id+'-v1',{accepted:false,visited:false,done:false})]));
 const saveStory=id=>write('tabernacle-story-'+id+'-v1',stories[id]);
 const conversations=read('tabernacle-conversations-v1',{heard:{}});
 if(!conversations.heard||typeof conversations.heard!=='object'||Array.isArray(conversations.heard))conversations.heard={};
 let taskView=false;
 let finder=null;
 const learning=read('tabernacle-levite-quests-v1',{index:0,accepted:false,visited:false});
 if(!Number.isInteger(learning.index)||learning.index<0||learning.index>tasks.length)Object.assign(learning,{index:0,accepted:false,visited:false});
 const priestKey=outside?'tabernacle-aaron-courtyard-v1':'tabernacle-aaron-interior-v1';
 let tracked=read('tabernacle-tracked-'+area,{id:outside?'youth':'aaron'}).id;
 const track=id=>{finder=null;tracked=id;write('tabernacle-tracked-'+area,{id});};
 const priest=outside?{accepted:false,visited:false,done:false,found:[]}:read(priestKey,{accepted:false,visited:false,done:false,found:[]});if(!Array.isArray(priest.found))priest.found=[];
 const saveLearning=()=>write('tabernacle-levite-quests-v1',learning),savePriest=()=>write(priestKey,priest);
 const main=document.querySelector('main'),explorer=document.querySelector('.explorer');let panelWasHidden=false, lastTip;
 const dock=document.createElement('button');dock.className='npc-interact';dock.hidden=true;main.append(dock);
 const tip=document.createElement('div');tip.className='npc-tip';tip.textContent=outside?'↑↓ 前后走 · ←→ 转身 · 走近人物，按 E 交谈':'玩家探索 · 自己走近器具和人物 · 按 E 交谈';main.append(tip);
 const tracker=document.createElement('button');tracker.className='npc-objective';tracker.hidden=true;main.append(tracker);
 const card=document.createElement('section');card.className='levite-dialog';card.hidden=true;card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-labelledby','npc-dialogue-title');main.append(card);
 const storyVoice=createDialogueVoice({storage:localStorage});
 const storyBody=document.createElement('div');
 storyBody.className='story-dialogue';
 storyBody.dataset.localeIgnore='';
 const storyTalk=createStoryDialogue({
  host:storyBody,voice:storyVoice,getLanguage:()=>document.documentElement.dataset.language==='en'?'en':'zh'
 });
 document.addEventListener('tabernacle-language-change',()=>{
  if(storyBody.parentElement===card)storyTalk.rerender();
 });
 const roster=document.createElement('button');roster.className='npc-roster';roster.textContent='人物';main.append(roster);
 const journal=document.createElement('button');journal.className='npc-journal';journal.textContent='任务';main.append(journal);
 const objective=document.createElement('div');objective.className='npc-waypoint';objective.hidden=true;main.append(objective);
 const beacon=new T.Mesh(new T.RingGeometry(.42,.54,48),new T.MeshBasicMaterial({color:0xffd58f,transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false}));beacon.rotation.x=-Math.PI/2;beacon.visible=false;scene.add(beacon);{const pillar=new T.Mesh(new T.CylinderGeometry(.06,.22,3.2,16,1,true),new T.MeshBasicMaterial({color:0xffd58f,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));pillar.rotation.x=Math.PI/2;pillar.position.z=1.6;pillar.name='beacon-pillar';beacon.add(pillar);}
 const distance=(position)=>Math.hypot(player().x-position.x,player().z-position.z);
 function btn(label,action,primary=false){const b=document.createElement('button');b.textContent=label;b.className=primary?'levite-primary':'';b.onclick=action;return b;}
 function text(value){const p=document.createElement('p');p.textContent=value;card.append(p);}
 function row(...buttons){const div=document.createElement('div');div.className='levite-actions';div.append(...buttons);card.append(div);}
 function source(label,passage){const a=document.createElement('a');a.href='https://www.biblegateway.com/passage/?search='+encodeURIComponent(passage)+'&version=CUVS';a.textContent='查阅经文 · '+label+' ↗';a.className='levite-source';a.target='_blank';a.rel='noopener';card.append(a);}
 function notify(message){tip.textContent=message;lastTip=undefined;toastClock=4;}
 function close(){if(!current)return;storyTalk.stop();framing.reset();document.body.classList.remove('npc-talking');current=null;card.classList.remove('journey-dialog','npc-conversation','story-active');card.hidden=true;explorer.hidden=panelWasHidden;focusBefore?.focus();}
 function heading(npc){storyTalk.stop();card.classList.remove('story-active');document.body.classList.toggle('npc-talking',!['journal','roster'].includes(npc.id));card.classList.toggle('npc-conversation',!['journal','roster'].includes(npc.id));card.classList.toggle('journey-dialog',npc.id==='journal');card.replaceChildren();card.scrollTop=0;const h=document.createElement('div');h.className='levite-heading';const div=document.createElement('div');const small=document.createElement('small');small.textContent=npc.role;const title=document.createElement('h2');title.id='npc-dialogue-title';title.textContent=npc.name;div.append(small,title);h.append(div,btn(npc.id==='journal'?'收起手记':npc.id==='roster'?'关闭名单':'结束交谈',close));card.append(h);}
 function show(npc){if(isStoryActive())return;if(!isPlaying()){notify('先切换到玩家步行，再走近人物交谈。');return;}const group=npc.group();if(!group||distance(group.position)>3.6){notify('再走近一些，就可以和'+npc.name+'交谈。');return;}
  if(!current){focusBefore=document.activeElement;panelWasHidden=explorer.hidden;explorer.hidden=true;}current=npc;taskView=false;card.hidden=false;render();if(storyBody.parentElement!==card)card.querySelector('button')?.focus();
 }
 function setTarget(name,label,returning=false){const [x,z]=name==='fence'?[-11.6,17.35]:positions[name]||[0,23];target={x,z,label,returning};}
 function chooseTarget(){
  if(finder){const npc=npcs.find(n=>n.id===finder),g=npc?.group();target=g?{x:g.position.x,z:g.position.z,label:'寻找'+npc.name,npc:finder}:null;return;}
  const extra=stories[tracked];
  if(outside&&extra?.accepted&&!extra.done){const story=npcStories[tracked];if(extra.visited)target={...npcHome(tracked),label:'回到'+story.name+'身边',npc:tracked};else if(story.targetNpc)target={...npcHome(story.targetNpc),label:story.task,npc:story.targetNpc};else setTarget(story.place,story.task);return;}
  const youthActive=outside&&learning.accepted&&learning.index<tasks.length,priestActive=priest.accepted&&!priest.done;
  if(youthActive&&(!priestActive||tracked==='youth')){const task=tasks[learning.index];if(learning.visited)target={...npcHome('youth'),label:'回到以连身边',returning:true,npc:'youth'};else setTarget(task.place,task.title);}
  else if(priest.accepted&&!priest.done){if(priest.visited){const g=getAaron()?.group;target={x:g?.position.x??.1,z:g?.position.z??-4.8,label:'回到亚伦身边',returning:true,npc:'aaron'};}else if(outside)setTarget('basin','观察洗濯盆');else {const next=['lamp','table','incense'].find(p=>!priest.found.includes(p));setTarget(next,'观察'+({lamp:'金灯台',table:'陈设饼桌',incense:'金香坛'}[next]));}}
  else {const next=Object.keys(stories).find(id=>stories[id].accepted&&!stories[id].done);if(outside&&next&&tracked!==next){tracked=next;chooseTarget();}else if(outside){const meet=['widow','artisan','shepherd','family'].find(id=>!stories[id]?.done);const home=meet&&npcHome(meet);let aaronDone=false;try{aaronDone=!!JSON.parse(localStorage.getItem('tabernacle-journey-collection-v1')||'{}')?.items?.['aaron-lamplight-and-incense'];}catch{}target=home?{...home,label:'去见'+npcStories[meet].name+' · '+npcStories[meet].role.split(' · ')[0],npc:meet}:!aaronDone?{x:0,y:0,z:1.2,label:'第五章 · 进入圣所，见亚伦'}:null;}else target=null;}
 }
 function answers(choices,correct,success){const div=document.createElement('div');div.className='levite-answers';choices.forEach((choice,i)=>div.append(btn(choice,()=>{if(i===correct){success();return;}const feedback=card.querySelector('.npc-feedback')||document.createElement('p');feedback.className='npc-feedback';feedback.setAttribute('role','status');feedback.textContent='再想一想，可以从经文和刚才的观察中找线索。';if(!feedback.parentNode)card.append(feedback);})));card.append(div);}
 function youthDialogue(){
  if(stories.widow.accepted&&!stories.widow.done)row(btn('陪拿娅查阅经文',()=>{heading(current);text('我们一起读利未记 5:11：为连两只鸟也负担不起的人，这一例规定带细面一伊法十分之一，不加油，不加乳香。请把读到的告诉拿娅；具体供职由祭司承担。');source('利未记 5:7–13','Leviticus 5:7-13');stories.widow.visited=true;saveStory('widow');track('widow');chooseTarget();row(btn('回到拿娅身边',close,true));}));
  if(learning.index>=tasks.length){text('四站观察完成了！你已获得“初识会幕”纪念徽记。可以听外院来访者的故事，再到圣所与亚伦交流。');row(btn('查看任务与手记',openJournal,true),btn('请问会幕有什么意义？',meaning));return;}
  const t=tasks[learning.index];text(`观察任务 ${learning.index+1} / ${tasks.length} · ${t.title}`);
  if(!learning.accepted){text(learning.index===0?'你好，我是以连。我正在跟长辈学习会幕。我会给你观察任务，你自己去寻找，回来后我们再交流。':'准备好去下一站了吗？');text(t.prompt);row(btn('领取任务',()=>{learning.accepted=true;learning.visited=false;track('youth');saveLearning();chooseTarget();render();},true));}
  else if(!learning.visited){text(t.prompt);text('从你自己的视角走过去观察。左下角会显示方向和距离，观察后请回到我身边。');row(btn('开始观察',()=>{chooseTarget();close();notify('按目标提示自己行走，完成后回到以连身边。');},true));}
  else {text('你已经去过那里了。我们聊聊你的发现。');text(t.question);answers(t.choices,t.answer,()=>{const finished=learning.index;learning.index++;learning.accepted=false;learning.visited=false;saveLearning();chooseTarget();heading(current);text(t.explain);appendKeepsake(card,journeyEntries[finished].id);if(learning.index===tasks.length)text('自由探索 · 已获得“初识会幕”徽记。');source(t.ref,t.source);row(btn(learning.index===tasks.length?'查看旅程手记':'了解下一站',learning.index===tasks.length?openJournal:render,true));});}
  source(t.ref,t.source);row(btn('会幕有什么意义？',meaning),btn('你是谁？',()=>{heading(current);text('我是以连，正在跟长辈学习会幕的事。平日我在院门附近接待来访的人，也陪他们查阅经文。祭司的供职由亚伦和他的儿子们承担。');row(btn('返回任务',render));}));
 }
 function meaning(){heading(current);text('会幕首先让我们认识：神愿意住在百姓中间。空间的次序、祭司和礼仪也让我们学习祂的圣洁，以及祂所设立的亲近之路。');source('出埃及记 25:8','Exodus 25:8');row(btn('返回交谈',render));}
 function priestDialogue(){


  if(!priest.accepted&&!priest.done){text('你是来学习会幕的吗？请自己走近金灯台、陈设饼桌和金香坛，留意它们各自的位置，再回来交流。');row(btn('领取亚伦的任务',()=>{priest.accepted=true;track('aaron');savePriest();chooseTarget();render();},true));}
  else if(!priest.done&&!priest.visited){text('请依次走近三件器具，再回来告诉我金灯台和陈设饼桌的位置。');text('你保持自己的视角，可以自由停下来观察。');row(btn('开始观察',()=>{chooseTarget();close();},true));}
  else if(!priest.done){text('你观察到金灯台与陈设饼桌分别在哪一侧？');answers(['金灯台在南侧，桌子在北侧','金灯台和桌子都在至圣所','两者都摆在外院'],0,()=>{priest.done=true;priest.accepted=false;savePriest();chooseTarget();heading(current);text('你观察得很仔细。我们按经文区分空间和职责，才能更好理解会幕。');appendKeepsake(card,'holy');text('自由探索 · 已获得“细心观察者”徽记。');source('出埃及记 26:35','Exodus 26:35');row(btn('继续交谈',render,true));});}
  else {text('我记得你上次认真观察器具的样子。欢迎回来，你仍可以向我提问。');appendKeepsake(card,'holy');}
  source('出埃及记 26:35','Exodus 26:35');
  row(btn('你在这里做什么？',()=>{heading(current);text('这是学习用的圣所场景。你可以观察灯台、陈设饼桌、金香坛和内幔。玩家的参观视角用于教学，并不代表任何人都能按礼仪进入这些空间。');row(btn('返回交谈',render));}));
 }
 function storyDialogue(id){
  const story=npcStories[id],state=stories[id];text(story.intro);
  if(id==='widow'&&startNayaChapter){row(btn('开始或继续细面故事',()=>{close();startNayaChapter();},true));source(story.ref,story.source);return;}
  if(id==='family'&&startFamilyChapter){row(btn('开始或继续母子故事',()=>{close();startFamilyChapter();},true));source(story.ref,story.source);return;}
  if(id==='shepherd'&&startEthanChapter){row(btn('开始或继续牧人故事',()=>{close();startEthanChapter();},true));source(story.ref,story.source);return;}
  if(id==='artisan'&&startWeaverChapter){row(btn('开始或继续织工故事',()=>{close();startWeaverChapter();},true));source(story.ref,story.source);return;}
  if(!state.accepted&&!state.done){text('任务 · '+story.task);text(story.prompt);row(btn('领取'+story.name+'的任务',()=>{state.accepted=true;finder=null;track(id);saveStory(id);chooseTarget();render();},true));}
  else if(!state.done&&!state.visited){text(story.prompt);row(btn('开始观察',()=>{finder=null;track(id);chooseTarget();close();},true));}
  else if(!state.done){text(story.question);answers(story.choices,story.answer,()=>{state.done=true;state.accepted=false;saveStory(id);finder=null;chooseTarget();heading(current);text(story.explain);appendKeepsake(card,id);if(Object.values(stories).every(state=>state.done))text('自由探索 · 已获得“耐心倾听者”徽记。');source(story.ref,story.source);row(btn('继续交谈',render,true));});}
  else {appendKeepsake(card,id);text('我记得我们的那次交谈。欢迎回来，也可以再听听我的日常故事。');}
  source(story.ref,story.source);row(btn('谈谈你的日常',()=>{heading(current);text(story.about);row(btn('返回交谈',render));}));
 }
 function childDialogue(){if(startFamilyChapter)row(btn('提尔莎的感恩之席',()=>{close();startFamilyChapter();},true));text('我是约安，今天和母亲一起来。她会告诉我家里值得感谢的事，也提醒我安静等候、认真听。');row(btn('你在找什么？',()=>{heading(current);text('我在找母亲整理好的篮子，也在学着分清铜坛、铜盆和主帐。你可以去和提尔莎交谈，听听我们来这里的缘由。');row(btn('返回交谈',render));}));}
 function conversationStage(id){
  const v=id==='youth'?{done:learning.index>=tasks.length,accepted:learning.accepted,visited:learning.visited}:id==='aaron'?priest:id==='child'?stories.family:stories[id];
  return v?.done?'done':v?.visited?'ready':v?.accepted?'active':'before';
 }
 function taskConversation(){if(!current)return;taskView=true;render();}
 function heardTopics(id){const raw=conversations.heard[id];return Array.isArray(raw)?raw.filter(k=>campConversations[id]?.topics.some(t=>t.id===k)):[];}
 function remember(id,key){const heard=heardTopics(id);if(!heard.includes(key)){conversations.heard[id]=[...heard,key];write('tabernacle-conversations-v1',conversations);}}
 const englishNames={youth:'Elian',widow:'Naya',artisan:'Adi',shepherd:'Ethan',family:'Tirzah',child:'Johan',aaron:'Aaron'};
 const paired=value=>[value.zh,value.en];
 const option=(label,select,primary=false)=>({label,select,primary});
 function speakWithNpc(id,words,actions,echo) {
  if(current?.id!==id)return;
  heading(current);
  card.classList.add('story-active');
  card.append(storyBody);
  storyTalk.show({
    lines:[{id,name:[current.name,englishNames[id]],text:words}],actions,echo,
  },{speak:true,focus:true});
 }
 function storyLaunch(id) {
  const starts={widow:startNayaChapter,artisan:startWeaverChapter,shepherd:startEthanChapter,
    family:startFamilyChapter,child:startFamilyChapter,aaron:startAaronService};
  return starts[id];
 }
 function askTask(id){
  const launch=storyLaunch(id);
  if(!launch) {taskConversation();return;}
  const offers={
   widow:[['你愿意陪我看看这包细面，再一起查经文吗？','Would you look at this flour bundle with me and check the passage together?'],['陪你看细面','Help with the bundle']],
   artisan:[['这两块布的走线不一样。你愿意到织架旁看看吗？','These two pieces of cloth are woven differently. Will you look at them by the loom?'],['到织架旁','Go to the loom']],
   shepherd:[['公牛已经在营地等候。能和我一起慢慢核对牵绳和预备吗？','The bull is waiting in camp. Will you take time to check the rope and the preparations with me?'],['和你一起预备','Help you prepare']],
   family:[['约安刚问我为什么不能把祭肉留到明天。你愿意陪我们查清楚吗？','Johan has just asked why the offering meat cannot be saved until tomorrow. Will you check with us?'],['陪你们查经','Read with the family']],
   child:[['母亲就在这里。她带来了饼，我有问题想问她，你可以和我们一起吗？','My mother is here with the bread. I have a question for her. Will you join us?'],['去找提尔莎','Talk with Tirzah']],
   aaron:[['黄昏到了。走近灯台与香坛，你会发现每件事都有自己的时候。','Twilight is here. Approach the lamps and the altar, and you will see that each task has its time.'],['开始灯火与馨香','Begin Lamplight and Incense']],
  };
  const [line,start]=offers[id];
  const choices=[option(start,()=>{close();launch();},true)];
  if(id==='aaron')choices.push(option(['先观察三件器具','Observe the three furnishings first'],taskConversation));
  choices.push(option(['先聊别的','Talk about something else'],()=>lifeRoot(id)));
  speakWithNpc(id,line,choices);
 }
 function lifeRoot(id){
  const catalog=campConversations[id],stage=conversationStage(id);
  const task=stage==='ready'
   ?['我想说说我的发现。','I would like to share what I found.']
   :['有什么我可以帮忙的？','Is there anything I can help with?'];
  speakWithNpc(id,paired(catalog.opening[stage]||catalog.opening.before),[
   option(task,()=>askTask(id),true),
   option(['我想听听你的日常。','I would like to hear about your day.'],()=>lifeChoices(id)),
   option(['我先去看看。','I will look around first.'],close),
  ]);
 }
 function lifeChoices(id){
  const catalog=campConversations[id];
  const choices=catalog.topics.map(topic=>option(paired(topic.label),()=>lifeTopic(id,topic.id)));
  choices.push(option(['回到刚才的交谈','Back to our conversation'],()=>lifeRoot(id)));
  speakWithNpc(id,['你想先听哪一件事？','What would you like to talk about first?'],choices);
 }
 function lifeTopic(id,key,branch=null){
  if(current?.id!==id)return;
  const topic=campConversations[id].topics.find(item=>item.id===key);
  if(!topic)return;
  remember(id,key);
  const part=branch?topic[branch]:topic;
  const choices=branch
   ?[option(['我还想问一件事。','I would like to ask something else.'],()=>lifeTopic(id,key))]
   :['followup','response'].map(next=>option(paired(topic[next].label),()=>lifeTopic(id,key,next)));
  choices.push(option(['换个话题','Choose another topic'],()=>lifeChoices(id)));
  speakWithNpc(id,paired(part.say),choices,paired(part.label));
 }
 function nayaJournal(){
  const s=restoreChapter(read(NAYA_CHAPTER_KEY,{})),box=document.createElement('section');box.className='journey-keepsake';const h=document.createElement('h3');h.textContent='拿娅的一包细面';box.append(h);const p=document.createElement('p');p.textContent=s.done?'已收藏：同样是细面，预备的规定不同。':s.started?'故事进行中：观察包裹、比较规定、解释理由。':'新的互动故事：帮拿娅查清预备要求。';box.append(p);box.append(btn(s.done?'回顾细面故事':s.started?'继续细面故事':'开始细面故事',()=>{if(startNayaChapter){close();startNayaChapter();}else location.assign('explore.html?v=77#story');},true));card.append(box);
 }
 function campNotes(){
  const section=document.createElement('details');section.className='life-notes';const summary=document.createElement('summary');summary.textContent='营地见闻';section.append(summary);let count=0;
  for(const [id,v]of Object.entries(campConversations)){const heard=heardTopics(id);if(!heard.length)continue;const line=document.createElement('p');line.textContent=nameFor(id==='aaron'?'aaron':id)+' · '+heard.map(k=>v.topics.find(t=>t.id===k).label.zh).join(' / ');if(id==='aaron')line.textContent='亚伦 · '+heard.map(k=>v.topics.find(t=>t.id===k).label.zh).join(' / ');section.append(line);count+=heard.length;}
  if(!count){const empty=document.createElement('p');empty.textContent='先认识他们，再记录你听见的故事。';section.append(empty);}card.append(section);
 }
 function render(){
  if(!current)return;heading(current);
  if(campConversations[current.id]&&!taskView){lifeRoot(current.id);return;}
  if(current.id==='youth')youthDialogue();else if(current.id==='aaron')priestDialogue();else if(current.id==='journal'){row(btn('亚伦的灯火与馨香',()=>{close();if(startAaronService)startAaronService();else location.assign('holy-place.html?v=82#service');},true));renderJourney(card,{snapshot:journeySnapshot,follow:followJourney,outside});nayaJournal();const weaveBox=document.createElement('section');weaveBox.className='journey-keepsake';weaveBox.append(btn('织工的一梭一线',()=>{close();if(startWeaverChapter)startWeaverChapter();else location.assign('explore.html?v=79#weaver');},true));card.append(weaveBox);const familyBox=document.createElement('section');familyBox.className='journey-keepsake';familyBox.append(btn('提尔莎的感恩之席',()=>{close();if(startFamilyChapter)startFamilyChapter();else location.assign('explore.html?v=81#family');},true));card.append(familyBox);const herdBox=document.createElement('section');herdBox.className='journey-keepsake';herdBox.append(btn('以坦的牵绳',()=>{close();if(startEthanChapter)startEthanChapter();else location.assign('explore.html?v=80#shepherd');},true));card.append(herdBox);campNotes();}else if(current.id==='child')childDialogue();else storyDialogue(current.id);
  if(campConversations[current.id])row(btn('换个话题',()=>{taskView=false;render();}));
 }


 function register(id,name,role,getGroup,activity=()=>'',height=1.87){const label=document.createElement('button');label.className='npc-nameplate';label.textContent=name+' · 交谈';label.hidden=true;main.append(label);const npc={id,name,role,group:getGroup,label,activity,height};npcs.push(npc);label.onpointerenter=()=>{npc.hover=true;};label.onpointerleave=()=>{npc.hover=false;};label.onclick=()=>show(npc);return npc;}
 if(outside){
  const cast=[['widow',npcStories.widow.name,npcStories.widow.role],['youth','以连','利未少年 · 学习向导'],...Object.entries(npcStories).filter(([id])=>id!=='widow').map(([id,v])=>[id,v.name,v.role]),['child','约安','跟随家人前来的孩子']];
  if(preferredNpc){const index=cast.findIndex(row=>row[0]===preferredNpc);if(index>0)cast.unshift(...cast.splice(index,1));}
  if(preferredNpc==='family'){const ci=cast.findIndex(row=>row[0]==='child');if(ci>1)cast.splice(1,0,...cast.splice(ci,1));}
  for(const [id,name,role]of cast){
   const routine=id==='child'?null:createRoutine(courtyardRoutes[id],id==='widow'?.34:id==='youth'?.50:.42);
   const entry={actor:null,routine,activity:''};actors.set(id,entry);
   register(id,name,role,()=>entry.actor?.group,()=>entry.activity,id==='child'?1.40:1.74);
  }
  // Stagger downloads without delaying the courtyard itself.
  let queue=Promise.resolve();
  for(const [id,entry]of actors)queue=queue.then(()=>loadEverydayNpc(scene,id,floor)).then(actor=>{
   entry.actor=actor;const state=entry.routine?.state??{...npcHome('child'),facing:0,distance:0,time:0,strength:0,moving:false,activity:'留在母亲身边'};
   actor.frame(0,state,{player:player()});chooseTarget();if(id==='youth')youth=actor.group;
  }).catch(error=>{console.warn('NPC asset',id,error);notify(nameFor(id)+'的形象暂未载入，刷新可以重试。');});
 }
 function rosterStatus(npc,d){const g=npc.group();if(d===undefined)d=g?distance(g.position):null;const doing=npc.activity()||'在等候';if(d===null)return '正在赶来营地…';return doing+(d<5?'，就在你身边':d<14?'，离你不远':'，在营地另一头');}
 function nameFor(id){return id==='youth'?'以连':id==='child'?'约安':npcStories[id]?.name??id;}
 if(!outside)register('aaron','亚伦','祭司 · 会幕供职',()=>getAaron()?.group,getAaronActivity);
 function journeySnapshot(){
  const state={};for(let i=0;i<4;i++)state[journeyEntries[i].id]=learning.index>i?'done':learning.index===i&&learning.accepted?(learning.visited?'ready':'active'):'available';
  for(const id of Object.keys(stories)){const v=stories[id];state[id]=v.done?'done':v.accepted?(v.visited?'ready':'active'):'available';}
  const holy=outside?read('tabernacle-aaron-interior-v1',{accepted:false,visited:false,done:false}):priest;
  state.holy=holy.done?'done':holy.accepted?(holy.visited?'ready':'active'):'available';return state;
 }
 function openJournal(){if(current)close();focusBefore=document.activeElement;panelWasHidden=explorer.hidden;explorer.hidden=true;current={id:'journal',name:'任务与手记',role:'会幕旅程 · 我的见闻',group:()=>({position:player()})};card.hidden=false;render();card.querySelector('button')?.focus();}
 function followJourney(entry){
  if(entry.chapter===2&&outside){location.assign('holy-place.html?v=74#entry');return;}
  if(entry.chapter!==2&&!outside){location.assign('explore.html?v=74#gate');return;}
  const state=journeySnapshot()[entry.id];
  if(entry.chapter===0&&entry.id!==journeyEntries[Math.min(3,learning.index)].id&&state==='available'){notify('外院四站按院门、铜坛、铜盆、主帐的顺序进行，先去找以连。');}
  if(state==='active'||state==='ready'){track(entry.npc);chooseTarget();}else{finder=entry.npc;chooseTarget();}
  close();if(!isPlaying())notify('切换到玩家步行，再按目标提示走近人物。');
 }
 journal.onclick=openJournal;
 document.addEventListener('tabernacle-language-change',()=>{if(current?.id==='journal'){render();card.querySelector('button')?.focus();}});
 dock.onclick=()=>nearest&&show(nearest);
 tracker.onclick=()=>{if(!target)return;close();finder=null;const active=[];if(outside&&learning.accepted&&learning.index<tasks.length)active.push('youth');if(priest.accepted&&!priest.done)active.push('aaron');if(outside)active.push(...Object.keys(stories).filter(id=>stories[id].accepted&&!stories[id].done));if(active.length>1){track(active[(active.indexOf(tracked)+1)%active.length]);chooseTarget();}notify('目标：'+target.label+'。按屏幕方向与距离行走。');};
 roster.onclick=()=>{
  if(current)close();panelWasHidden=explorer.hidden;explorer.hidden=true;current={id:'roster',name:'人物与日常',role:outside?'外院与营地中的人们':'圣所中的祭司',group:()=>({position:player()})};card.hidden=false;heading(current);
  text(outside?'营地里的人各有各的事。点“带我去”，地上会亮起引路光柱；走近后按 E 或点击人物交谈。':'亚伦在圣所中供职。点“带我去”，地上会亮起引路光柱。');
  const list=document.createElement('div');list.className='roster-list';card.append(list);
  for(const npc of npcs){const item=document.createElement('div');item.className='roster-card';item.dataset.npc=npc.id;const face=document.createElement('span');face.className='roster-avatar';face.textContent=npc.name.slice(0,1);const info=document.createElement('div');const name=document.createElement('strong');name.textContent=npc.name;const role=document.createElement('small');role.textContent=npc.role;const status=document.createElement('p');status.className='roster-status';npc.rosterLine=status;status.textContent=rosterStatus(npc);const done=stories[npc.id]?.done;if(done){const badge=document.createElement('em');badge.textContent='✓ 已完成';name.append(' ',badge);}info.append(name,role,status);const go=btn('带我去',()=>{finder=npc.id;chooseTarget();close();},!done);item.append(face,info,go);list.append(item);}
 };
 const keyboard=e=>{if(current&&e.key==='Tab'){const buttons=[...card.querySelectorAll('button,a[href],summary')].filter(n=>!n.disabled);const first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){last?.focus();e.preventDefault();}else if(!e.shiftKey&&document.activeElement===last){first?.focus();e.preventDefault();}return;}if(e.code==='KeyE'&&!e.repeat&&!e.metaKey&&!e.ctrlKey){if(current)close();else if(nearest)show(nearest);e.preventDefault();}else if(e.key==='Escape')close();};document.addEventListener('keydown',keyboard);
 let press;
 const ray=new T.Raycaster();
 canvas.addEventListener('pointerdown',event=>{
  if(!event.isPrimary || !isPlaying() || current || event.button!==0){press=null;return;}
  press={id:event.pointerId,x:event.clientX,y:event.clientY};
 });
 canvas.addEventListener('pointercancel',()=>{press=null;});
 canvas.addEventListener('pointerup',event=>{
  const start=press;
  press=null;
  const slop=event.pointerType==='touch'?10:6;
  if(!start||start.id!==event.pointerId||Math.hypot(event.clientX-start.x,event.clientY-start.y)>slop)return;
  const rect=canvas.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1),camera);
  for(const npc of npcs){
   const model=npc.group();
   if(model?.visible&&ray.intersectObject(model,true).length){show(npc);break;}
  }
 });
 const occupied=[];
 const projected=new T.Vector3(),direction=new T.Vector3(),forward=new T.Vector3();
 function project(node,x,y,z,separate=false){
  projected.set(x,y,z).project(camera);const shown=projected.z>-1&&projected.z<1&&Math.abs(projected.x)<.92&&Math.abs(projected.y)<.86;node.hidden=!shown;
  if(shown){const px=(projected.x*.5+.5)*canvas.clientWidth;let py=(-projected.y*.5+.5)*canvas.clientHeight;
   if(separate){for(let i=0;i<5&&occupied.some(([x,y])=>Math.abs(x-px)<130&&Math.abs(y-py)<34);i++)py-=35;occupied.push([px,py]);}
   node.style.transform=`translate(${px}px,${py}px) translate(-50%,-100%)`;
  }
 }
 chooseTarget();
 return {completeFamilyStory(){if(!stories.family.done){Object.assign(stories.family,{done:true,accepted:false,visited:true});saveStory('family');}chooseTarget();},completeEthanStory(){if(!stories.shepherd.done){Object.assign(stories.shepherd,{done:true,accepted:false,visited:true});saveStory('shepherd');}chooseTarget();},completeWeaverStory(){if(!stories.artisan.done){Object.assign(stories.artisan,{done:true,accepted:false,visited:true});saveStory('artisan');}chooseTarget();},getGroup:id=>npcs.find(n=>n.id===id)?.group(),completeNayaStory(){if(!stories.widow.done){Object.assign(stories.widow,{done:true,accepted:false,visited:true});saveStory('widow');}chooseTarget();},busy:()=>!!current,speaker:()=>current?.id,holding:id=>current?.id===id||!!npcs.find(n=>n.id===id)?.hover,blocks(x,z){return [...actors.values()].some(entry=>entry.actor?.blocks?.(x,z))||npcs.some(n=>{const g=n.group();return g?.visible&&Math.hypot(x-g.position.x,z-g.position.z)<(n.id==='child'?.48:.80);});},frameCamera(){const group=current&&!['journal','roster'].includes(current.id)?current.group():null;if(group&&!card.hidden)framing.frame(group,current.height,canvas.clientWidth,canvas.clientHeight,card.getBoundingClientRect());else framing.reset();},close,talkTo(id){const npc=npcs.find(n=>n.id===id);if(npc)show(npc);},frame(dt){elapsed+=dt;nearest=null;occupied.length=0;let best=3.6;const playing=isPlaying();
  for(const [id,entry]of actors){if(!entry.actor)continue;let state;
   if(id==='child'){
    const mother=actors.get('family');
    entry.follower??=createFamilyFollower();
    const paused=pauseNpc('family')||pauseNpc('child')||['family','child'].includes(current?.id)||npcs.some(n=>['family','child'].includes(n.id)&&n.hover);
    state=entry.follower.frame(dt,{mother:mother?.routine?.state,motherFacing:paused?mother?.routine?.state?.facing:mother?.actor?.group.rotation.y,paused,player:player()});
   }
   else state=entry.routine.frame(dt,{paused:pauseNpc(id)||current?.id===id||npcs.find(n=>n.id===id)?.hover||(id==='family'&&(current?.id==='child'||npcs.find(n=>n.id==='child')?.hover)),player:player(),heading:entry.actor.group.rotation.y});
   entry.activity=current?.id===id?'正在交谈':state.moving?'在活动区中行走':state.activity;
   entry.actor.frame(dt,state,{talking:current?.id===id||pauseNpc(id),player:player()});
  }
  if(isStoryActive()){for(const n of npcs)n.label.hidden=true;dock.hidden=tracker.hidden=objective.hidden=true;beacon.visible=false;return;}
  if(target?.npc){const g=npcs.find(n=>n.id===target.npc)?.group();if(g){target.x=g.position.x;target.z=g.position.z;}}

  for(const npc of npcs){const group=npc.group();if(!group?.visible){npc.label.hidden=true;continue;}const d=distance(group.position);if(current?.id==='roster'&&npc.rosterLine?.isConnected)npc.rosterLine.textContent=rosterStatus(npc,d);if(playing&&d<best){nearest=npc;best=d;}npc.label.textContent=npc.name+' · '+(npc.activity()||'交谈');if(!current&&playing&&d<9)project(npc.label,group.position.x,group.position.y+npc.height,group.position.z,true);else npc.label.hidden=true;}
  dock.hidden=!!current||!nearest||!playing;if(nearest)dock.textContent='与'+nearest.name+'交谈 · E';
  if(toastClock>0)toastClock-=dt;
  else {
    const message=phoneScreen.matches
      ? (playing ? (nearest?'点人物名字交谈':'走近人物，点名字交谈') : '')
      : (playing ? (nearest?'走近的角色是 NPC · 点击人物或按 E 交谈':'↑↓ 前后走 · ←→ 转身 · 拖动看四周 · 走近人物交谈') : '正在观察或操作 · 返回玩家步行后可与人物交谈');
    if(message!==lastTip){tip.textContent=message;lastTip=message;}
  }
  if(current&&!['roster','journal'].includes(current.id)){const g=current.group();if(!playing||!g||distance(g.position)>4.3)close();}
  if(current?.id==='aaron'){const group=getAaron()?.group;if(group)group.rotation.y=Math.atan2(player().x-group.position.x,player().z-group.position.z);}
  if(playing&&!current){const p=player();
   if(outside)for(const [id,story]of Object.entries(npcStories)){const state=stories[id];if(state.accepted&&!state.done&&!state.visited&&story.place){const spot=story.place==='fence'?[-11.6,17.35]:positions[story.place];if(Math.hypot(p.x-spot[0],p.z-spot[1])<3.4){state.visited=true;saveStory(id);chooseTarget();notify('观察完成，可以回到'+story.name+'身边交流。');}}}
if(outside&&learning.accepted&&learning.index<tasks.length&&!learning.visited){const [x,z]=positions[tasks[learning.index].place];if(Math.hypot(p.x-x,p.z-z)<3.6){learning.visited=true;saveLearning();chooseTarget();notify('观察完成，回到以连身边交流。');}}
   if(priest.accepted&&!priest.done&&!priest.visited){if(outside){if(Math.hypot(p.x,p.z-4)<3.4){priest.visited=true;savePriest();chooseTarget();notify('观察完成，回到亚伦身边交谈。');}}else{const before=priest.found.length;for(const name of ['lamp','table','incense']){const [x,z]=positions[name];if(!priest.found.includes(name)&&Math.hypot(p.x-x,p.z-z)<.95)priest.found.push(name);}if(priest.found.length!==before){priest.visited=priest.found.length===3;savePriest();chooseTarget();}}}
  }
  tracker.hidden=!target||!playing;objective.hidden=true;beacon.visible=false;
  if(target&&playing){const nav=outside?navigationWaypoint(player(),target):target;const d=Math.hypot(player().x-nav.x,player().z-nav.z);camera.getWorldDirection(forward);direction.set(nav.x-player().x,0,nav.z-player().z).normalize();const cross=forward.z*direction.x-forward.x*direction.z,dot=forward.x*direction.x+forward.z*direction.z;const arrow=dot>.8?'↑':dot<-.6?'↶':cross>0?'←':'→';tracker.textContent=`当前目标 · ${arrow} ${nav.viaGate?nav.label+' · ':''}${target.label} · ${d.toFixed(0)} 米${((outside&&learning.accepted&&learning.index<tasks.length?1:0)+(priest.accepted&&!priest.done?1:0)+(outside?Object.values(stories).filter(s=>s.accepted&&!s.done).length:0)>1)?' · 点此切换任务':''}`;
   beacon.position.set(nav.x,floor(nav.x,nav.z)+.015,nav.z);beacon.visible=true;{const pp=player(),pl=beacon.getObjectByName('beacon-pillar');if(pl&&pp)pl.visible=Math.hypot(pp.x-nav.x,pp.z-nav.z)>7;}beacon.material.opacity=.44+.14*Math.sin(elapsed*2);objective.textContent=nav.viaGate?nav.label:target.label;project(objective,nav.x,floor(nav.x,nav.z)+.62,nav.z);
  }
  if(outside&&enterInterior&&playing&&player().z<2.8&&player().z>-2&&Math.abs(player().x)<3.4&&(!current||player().z<1.4)){dock.hidden=false;dock.textContent='进入圣所 · 继续往前走，或点这里 →';dock.onclick=enterInterior;}else dock.onclick=()=>nearest&&show(nearest);
 }};
}
