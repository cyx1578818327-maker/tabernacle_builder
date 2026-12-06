// Learning keepsakes are derived from existing quest saves; no progress is reset.
const pair=(zh,en)=>({zh,en});
const t=v=>v[document.documentElement.dataset.language==='en'?'en':'zh'];
export const journeyEntries=[
 {id:'gate',chapter:0,npc:'youth',title:pair('从院门望进去','A view from the gate'),gift:pair('院门见闻','At the gate'),note:pair('以连：你愿意停下来想一想“神住在人中间”，我很高兴能陪你开始这段路。','Elian: You stopped to consider God dwelling among his people. I am glad to begin this journey with you.'),ref:'Exodus 25:8'},
 {id:'altar',chapter:0,npc:'youth',title:pair('观察铜祭坛','Observe the bronze altar'),gift:pair('铜坛速记','Notes from the altar'),note:pair('以连：你分清了铜坛所在的位置，也认真留意了燔祭的意义。下一次经过这里，你已经能认出它了。','Elian: You noticed where the altar stands and considered the burnt offering. You will recognize it when you pass this way again.'),ref:'Leviticus 1:3-9'},
 {id:'basin',chapter:0,npc:'youth',title:pair('寻找洗濯盆','Find the washing basin'),gift:pair('水与供职','Water and service'),note:pair('以连：谢谢你耐心分清参观与祭司供职。细小的规定，也值得认真读。','Elian: Thank you for distinguishing a visit from priestly service. Even small details deserve a careful reading.'),ref:'Exodus 30:17-21'},
 {id:'tent',chapter:0,npc:'youth',title:pair('停在主帐入口','Pause at the tent entrance'),gift:pair('幔前的一页','A page before the veil'),note:pair('以连：你从院门一路观察到这里。四站的发现已经留在手记里，随时可以回来慢慢看。','Elian: You have observed the way from the gate to the tent. Your four discoveries are now in your journal, ready to revisit.'),ref:'Exodus 26:31-35'},
 {id:'widow',chapter:1,npc:'widow',title:pair('陪拿娅查阅经文','Read with Naya'),gift:pair('拿娅的缝补故事','Naya’s story of mending'),note:pair('拿娅：谢谢你愿意陪我把规定读清楚。我也想告诉你：我擅长缝补，邻人的旧衣常常交给我。下次来，愿意听我讲讲吗？','Naya: Thank you for reading the instructions with me. I am good at mending; neighbors often bring their worn clothes to me. Come back and I will tell you more.'),ref:'Leviticus 5:1-13'},
 {id:'artisan',chapter:1,npc:'artisan',title:pair('与亚笛辨认织纹','Notice the weave with Adi'),gift:pair('织工的线结','The weaver’s knot'),note:pair('亚笛：你连收边和挂绳都留意到了！下次见面，我们可以继续聊纺线的手艺。','Adi: You even noticed the hems and hanging cords! When you return, we can talk more about the craft of spinning.'),ref:'Exodus 27:9,16;35:25-26'},
 {id:'shepherd',chapter:1,npc:'shepherd',title:pair('听以坦谈预备祭物','Hear Ethan on preparing an offering'),gift:pair('牧人的牵绳','The shepherd’s lead'),note:pair('以坦：你没有只问祭牲贵不贵，而是认真确认经文的要求。能一起把事情问清楚，我放心多了。','Ethan: You asked about the instructions, rather than only the animal’s price. I feel more at ease after reading them together.'),ref:'Leviticus 1:3-5'},
 {id:'family',chapter:1,npc:'family',title:pair('与提尔莎一家谈感恩','Talk about gratitude with Tirzah’s family'),gift:pair('一家人的感谢','A family’s gratitude'),note:pair('提尔莎：谢谢你听完我们的故事。约安也记住了你耐心等他把问题说完。欢迎再来和我们聊聊。','Tirzah: Thank you for hearing our story. Joann remembers how patiently you listened to his questions. You are welcome to visit us again.'),ref:'Leviticus 7:11-16'},
 {id:'holy',chapter:2,npc:'aaron',title:pair('与亚伦观察三件器具','Observe three furnishings with Aaron'),gift:pair('灯光下的观察','An observation by lamplight'),note:pair('亚伦：你亲自走近器具，又留意南北的位置。把看见的与经文相对照，这份细心值得保留。','Aaron: You approached the furnishings and noticed their positions. Keep comparing what you see with Scripture; that care is worth carrying with you.'),ref:'Exodus 26:35'},
];
const chapters=[pair('一 · 初入外院','I · Into the courtyard'),pair('二 · 听见人们的故事','II · Hear their stories'),pair('三 · 圣所中的光','III · Light in the Holy Place')];
const seals=[pair('初识会幕','A first acquaintance'),pair('耐心倾听者','A patient listener'),pair('细心观察者','A careful observer')];
const make=(tag,content,cls)=>{const n=document.createElement(tag);if(content)n.textContent=content;if(cls)n.className=cls;return n;};
function reference(parent,entry){const a=make('a',t(pair('查阅经文 ↗','Read Scripture ↗')),'levite-source');a.href='https://www.biblegateway.com/passage/?search='+encodeURIComponent(entry.ref)+'&version='+(document.documentElement.dataset.language==='en'?'ESV':'CUVS');a.target='_blank';a.rel='noopener';parent.append(a);}
export function appendKeepsake(parent,id){
 const e=journeyEntries.find(e=>e.id===id);if(!e)return;
 const box=make('aside',null,'journey-keepsake');box.dataset.localeIgnore='';box.append(make('small',t(pair('已收藏 · 见闻手记','Collected · Journey journal'))),make('h3',t(e.gift)),make('p',t(e.note)));parent.append(box);
}
export function renderJourney(parent,{snapshot,follow,outside}){
 const states=snapshot(),done=journeyEntries.filter(e=>states[e.id]==='done').length;
 const root=make('div',null,'journey-content');root.dataset.localeIgnore='';parent.append(root);
 root.append(make('p',t(pair('从院门出发，听人们的故事，再到圣所与亚伦交流。你可以按自己的节奏探索。','Begin at the gate, listen to people’s stories, then meet Aaron in the Holy Place. Explore at your own pace.'))));
 const meter=make('div',null,'journey-meter');const p=make('progress');p.max=9;p.value=done;p.setAttribute('aria-label',t(pair('旅程进度','Journey progress')));meter.append(p,make('span',`${done} / 9`));root.append(meter);
 const marks=make('div',null,'journey-seals');chapters.forEach((_,i)=>{const es=journeyEntries.filter(e=>e.chapter===i),earned=es.every(e=>states[e.id]==='done');const badge=make('span',(earned?'✦ ':'○ ')+t(seals[i]));badge.className=earned?'earned':'';marks.append(badge);});root.append(marks);
 root.append(make('p',t(pair('任务完成后收藏人物的回应与见闻页。答错可以重试；离开后进度保存在当前浏览器。','Complete tasks to collect personal responses and journal pages. You can retry answers; progress is saved in this browser.')),'journey-help'));
 chapters.forEach((title,i)=>{
  const section=make('section',null,'journey-chapter');const entries=journeyEntries.filter(e=>e.chapter===i);section.append(make('h3',t(title)));
  for(const entry of entries){const state=states[entry.id]||'available';const item=make('div',null,'journey-entry');const status=t(state==='done'?pair('已收藏','Collected'):state==='ready'?pair('回去交流','Return to talk'):state==='active'?pair('进行中','In progress'):pair('待探索','To explore'));
   item.append(make('span',status,'journey-status '+state),make('h4',t(entry.title)));
   if(state==='done'){
    const details=make('details');details.append(make('summary',t(entry.gift)),make('p',t(entry.note)));reference(details,entry);item.append(details);
   }else{
    const b=make('button',t(entry.chapter===2&&outside?pair('前往圣所找亚伦 →','Meet Aaron in the Holy Place →'):entry.chapter!==2&&!outside?pair('返回外院继续 →','Continue in the courtyard →'):pair('追踪人物与任务','Track person and task')));b.onclick=()=>follow(entry);item.append(b);
   }
   section.append(item);
  }root.append(section);
 });
 if(done===9){const closing=make('div',null,'journey-keepsake');closing.append(make('h3',t(pair('这段路，有你留下的足迹','Your footsteps are part of this journey'))),make('p',t(pair('九页手记已收齐。人物的日常故事仍可再次交谈，器具与经文也随时欢迎你回来细看。','All nine pages are collected. You can revisit everyday stories, furnishings, and Scripture whenever you wish.'))));root.append(closing);}
 root.append(make('p',t(pair('手记记着我们交谈过的故事，也留着你沿途观察的发现。','Your journal remembers the stories we shared and the discoveries you made along the way.')),'journey-help'));
}
