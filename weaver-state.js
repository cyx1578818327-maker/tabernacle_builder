export const WEAVER_KEY='tabernacle-weaver-chapter-v1';
export const sampleIds=['linen','coloured','goat'];
export const destinationIds=['court','screen','cover'];
export const correctAssignments={linen:'court',coloured:'screen',goat:'cover'};
export const fieldStops={court:{x:-7.2,z:26.4},screen:{x:0,z:26.7},cover:{x:3.4,z:.7}};
export function restoreWeaver(raw={}){
 const r=raw&&typeof raw==='object'?raw:{};
 const s={version:1,started:!!r.started,inspected:{},read:{},woven:0,flip:false,assignments:{},confirmed:false,observed:{},explained:false,done:false};
 for(const id of sampleIds){s.inspected[id]=s.started&&r.inspected?.[id]===true;s.assignments[id]=null;}
 for(const id of ['court','cover','people'])s.read[id]=s.started&&r.read?.[id]===true;
 const ready=Object.values(s.inspected).every(Boolean)&&Object.values(s.read).every(Boolean);
 s.woven=ready&&Number.isInteger(r.woven)?Math.max(0,Math.min(4,r.woven)):0;s.flip=s.woven>0&&r.flip===true;
 if(s.woven===4)for(const id of sampleIds)s.assignments[id]=destinationIds.includes(r.assignments?.[id])?r.assignments[id]:null;
 s.confirmed=!!r.confirmed&&sampleIds.every(id=>s.assignments[id]===correctAssignments[id]);
 for(const id of destinationIds)s.observed[id]=s.confirmed&&r.observed?.[id]===true;
 s.explained=Object.values(s.observed).every(Boolean)&&r.explained===true;
 s.done=s.explained&&r.done===true;return s;
}
export function weaverStage(s){return !s.started?'intro':!Object.values(s.inspected).every(Boolean)?'samples':!Object.values(s.read).every(Boolean)?'read':s.woven<4?'weave':!s.confirmed?'sort':!Object.values(s.observed).every(Boolean)?'field':!s.done?'return':'done';}
export function reduceWeaver(input,e={}){
 const s=restoreWeaver(input);let error=null;if(s.done)return {state:s,error};
 if(e.type==='START')s.started=true;
 else if(e.type==='INSPECT'){if(!s.started||!e.near)error='nearSample';else if(sampleIds.includes(e.id))s.inspected[e.id]=true;}
 else if(e.type==='READ'){if(s.started&&['court','cover','people'].includes(e.id))s.read[e.id]=true;}
 else if(e.type==='PASS'){
  if(!Object.values(s.inspected).every(Boolean)||!Object.values(s.read).every(Boolean))error='readFirst';
  else if(s.woven<4){if(s.woven===0){s.flip=e.pattern==='under';s.woven=1;}else if(e.pattern===(((s.woven%2===0)!==s.flip)?'over':'under'))s.woven++;else error='alternate';}
 }else if(e.type==='ASSIGN'){
  if(s.woven<4)error='weaveFirst';else if(sampleIds.includes(e.id)&&(destinationIds.includes(e.destination)||e.destination==='')){s.assignments[e.id]=e.destination||null;s.confirmed=false;s.observed={court:false,screen:false,cover:false};s.explained=false;}
 }else if(e.type==='CONFIRM'){
  if(s.woven<4)error='weaveFirst';else if(sampleIds.some(id=>!s.assignments[id]))error='incomplete';
  else if(s.assignments.linen!=='court')error='linen';else if(s.assignments.coloured!=='screen')error='coloured';else if(s.assignments.goat!=='cover')error='goat';else s.confirmed=true;
 }else if(e.type==='OBSERVE'){
  if(!s.confirmed)error='sortFirst';else if(!e.near)error='nearObject';else if(destinationIds.includes(e.id))s.observed[e.id]=true;
 }else if(e.type==='EXPLAIN'){
  if(!Object.values(s.observed).every(Boolean))error='observeFirst';else if(!e.near)error='nearAdi';else if(e.answer!=='offered-skill')error='people';else s.explained=true;
 }else if(e.type==='FINISH'){if(s.explained&&e.near)s.done=true;else error='explainFirst';}
 return {state:restoreWeaver(s),error};
}
