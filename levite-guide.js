import * as T from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { contactShadow } from './ground-shadow.js';

const tasks=[
 {place:'gate',title:'从院门望进去',prompt:'从院门寻找铜坛、铜盆和主帐，想一想：会幕为什么设在百姓中间？',question:'会幕最先向百姓表达什么？',choices:['神愿意住在祂的百姓中间','这是一座展示财宝的宫殿','每个人都可以随意进入至圣所'],answer:0,explain:'对。会幕首先与神住在百姓中间有关。亲近神的路也有祂所设立的秩序。',ref:'出埃及记 25:8',source:'Exodus 25:8'},
 {place:'altar',title:'观察铜祭坛',prompt:'转动视角，找出祭坛的四角和抬杠。这里位于主帐外面。',question:'按利未记第一章，燔祭与什么有关？',choices:['装饰外院','蒙悦纳和赎罪','用财物换取更高地位'],answer:1,explain:'是的。利未记把燔祭与蒙悦纳、赎罪相连。不同祭物有各自的规定；献祭由献祭者与祭司按规定配合完成。',ref:'利未记 1:3–9',source:'Leviticus 1:3-9'},
 {place:'basin',title:'寻找洗濯盆',prompt:'观察盆身和铜底座，再看它与铜坛、主帐的位置关系。',question:'经文说，谁在供职前从盆中取水洗手洗脚？',choices:['任何参观者，洗了就能进入至圣所','只有少年向导','亚伦和他的儿子们'],answer:2,explain:'对，是亚伦和他的儿子们。洗濯盆设在会幕与坛之间；祭司进入会幕或近坛供职前要洗濯。参观与祭司供职需要区分。',ref:'出埃及记 30:17–21',source:'Exodus 30:17-21'},
 {place:'tent',title:'停在主帐入口',prompt:'看看入口的柱子和彩色织物。里面还有一道内幔，将圣所与至圣所隔开。',question:'内幔将哪两个空间分开？',choices:['圣所与至圣所','外院与营地','铜坛与铜盆'],answer:0,explain:'答对了。内幔把圣所与至圣所分开，帮助我们认识神同在中的圣洁和亲近的秩序。接下来可以进入网页的圣所观察模式。',ref:'出埃及记 26:31–35',source:'Exodus 26:31-35'},
];
const key='tabernacle-levite-quests-v1';
export function setupLeviteGuide({scene,canvas,camera,navigate,floor,player}) {
 let state={index:0,accepted:false,visited:false},model=null,elapsed=0,open=false,notice='',returnFocus=null,request=null;
 try {const saved=JSON.parse(localStorage.getItem(key));if(saved&&Number.isInteger(saved.index)&&saved.index>=0&&saved.index<=tasks.length)state={index:saved.index,accepted:!!saved.accepted,visited:!!saved.visited};}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
 const pill=document.createElement('button');pill.className='levite-launch';pill.innerHTML='<span aria-hidden="true">◇</span> 与利未少年交谈';document.querySelector('main').append(pill);
 const tracker=document.createElement('button');tracker.className='levite-task';tracker.hidden=true;document.querySelector('main').append(tracker);
 const card=document.createElement('section');card.className='levite-dialog';card.hidden=true;card.setAttribute('role','dialog');card.setAttribute('aria-labelledby','levite-title');document.querySelector('main').append(card);
 const explorer=document.getElementById('explorer');let explorerHidden=false;
 const updateTracker=()=>{tracker.hidden=!state.accepted||state.index>=tasks.length;tracker.textContent=state.index<tasks.length?`${state.visited?'✓ 观察完成 · 与以连交流':'当前任务 · '+tasks[state.index].title} →`:'';};
 const button=(text,action,primary=false)=>{const b=document.createElement('button');b.textContent=text;b.className=primary?'levite-primary':'';b.onclick=action;return b;};
 function close(){open=false;card.hidden=true;explorer.hidden=explorerHidden;returnFocus?.focus();}
 function header(){card.replaceChildren();const top=document.createElement('div');top.className='levite-heading';const label=document.createElement('div');label.innerHTML='<small>利未少年 · 会幕向导</small><h2 id="levite-title">以连</h2>';top.append(label,button('收起',close));card.append(top);}
 function paragraph(text){const p=document.createElement('p');p.textContent=text;card.append(p);}
 function sources(task){const a=document.createElement('a');a.href='https://www.biblegateway.com/passage/?search='+encodeURIComponent(task.source)+'&version=CUVS';a.target='_blank';a.rel='noopener';a.className='levite-source';a.textContent='查阅经文 · '+task.ref+' ↗';card.append(a);}
 function actions(...buttons){const row=document.createElement('div');row.className='levite-actions';row.append(...buttons);card.append(row);}
 function showTopic(topic){header();
  if(topic==='meaning') {paragraph('会幕让我们学习神愿意住在百姓中间，也学习怎样按祂所定的秩序亲近祂。我们会先看空间和器具，再读经文，避免只凭外观猜它的意义。');sources(tasks[0]);}
  else {paragraph('我是利未支派的少年，正在跟长辈学习。我可以陪你观察、提问和读经。祭司的供职由亚伦和他的儿子们承担，我不代替他们献祭。');paragraph('以连是为这段学习旅程设计的虚构角色；人物外貌和服装采用美术复原。');}
  actions(button('返回任务',render,true));
 }
 function render(){header();
  if(state.index>=tasks.length){paragraph('你已完成外院的四站观察。记住这条路：院门 → 铜坛 → 洗濯盆 → 主帐。神住在百姓中间，亲近祂有祂所设立的秩序。');actions(button('继续参观圣所',()=>{location.href='holy-place?v=21#entry';},true),button('重新观察四站',()=>{state={index:0,accepted:false,visited:false};save();updateTracker();render();}));return;}
  const t=tasks[state.index];const progress=document.createElement('div');progress.className='levite-progress';progress.textContent=`观察任务 ${state.index+1} / ${tasks.length} · ${t.title}`;card.append(progress);
  if(!state.accepted){paragraph(state.index===0?'你好，我是以连。我们先从院门开始，用四个小任务认识会幕。你可以随时离开对话，自由走动。':'我们继续下一站。');paragraph(t.prompt);actions(button('领取任务',()=>{state.accepted=true;save();updateTracker();render();},true));}
  else if(!state.visited){paragraph(t.prompt);paragraph('先亲自看一看。选择相应的参观点，或步行到附近，再打开对话。');actions(button('带我去观察',()=>{close();navigate(t.place);},true));}
  else {paragraph(t.question);if(notice)paragraph(notice);const row=document.createElement('div');row.className='levite-answers';t.choices.forEach((choice,i)=>row.append(button(choice,()=>{
   if(i!==t.answer){notice='再想一想，可以点下方经文找线索。';render();return;}
   header();paragraph(t.explain);sources(t);actions(button(state.index===tasks.length-1?'完成外院观察':'领取下一站任务',()=>{state={index:state.index+1,accepted:false,visited:false};notice='';save();updateTracker();render();},true));
  })));card.append(row);}
  sources(t);actions(button('会幕有什么意义？',()=>showTopic('meaning')),button('你是谁？',()=>showTopic('who')));
 }
 function talk(){if(!open){returnFocus=document.activeElement;explorerHidden=explorer.hidden;explorer.hidden=true;}open=true;card.hidden=false;notice='';render();card.querySelector('button')?.focus();}
 async function load(){if(model)return model;if(request)return request;request=new GLTFLoader().loadAsync('assets/levite-youth.glb?v=1').then(({scene:figure})=>{model=figure;model.name='Elian · Levite youth guide';model.position.set(-2.3,floor(-2.3,21.3)-.012,21.3);model.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});scene.add(model);const shadow=contactShadow(.66,.55,.79);shadow.position.set(-2.3,floor(-2.3,21.3)+.008,21.3);scene.add(shadow);return model;}).catch(error=>{request=null;console.error('Levite guide model',error);pill.textContent='少年向导 · 点此重试形象';throw error;});return request;}
 pill.onclick=()=>{navigate('guide');talk();load().catch(()=>{});};tracker.onclick=talk;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open)close();});
 let down;const ray=new T.Raycaster();canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});canvas.addEventListener('pointerup',e=>{
  if(!model||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);if(ray.intersectObject(model,true).length)talk();
 });
 load().catch(()=>{});updateTracker();
 return {visit(place){if(state.accepted&&tasks[state.index]?.place===place){state.visited=true;notice='';save();updateTracker();if(open)render();}},frame(dt){elapsed+=dt;if(model){model.position.y=floor(-2.3,21.3)-.012;model.rotation.y=Math.sin(elapsed*.45)*.025;}
  const p=player();const t=tasks[state.index];if(p&&state.accepted&&!state.visited&&t){const positions={gate:[0,23],altar:[0,15],basin:[0,4],tent:[0,-1]};const [x,z]=positions[t.place];if(Math.hypot(p.x-x,p.z-z)<3.8)this.visit(t.place);}
 }};
}
