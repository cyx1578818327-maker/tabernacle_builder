export const ETHAN_KEY='tabernacle-ethan-chapter-v1';
export const observationIds=['head','legs','body'];
export const roleIds=['bring','prepare','blood','altar'];
export const expectedRoles={bring:'offerer',prepare:'offerer',blood:'priests',altar:'priests'};
export function restoreEthan(raw={}){
 const r=raw&&typeof raw==='object'?raw:{};
 const s={version:1,started:!!r.started,observed:{},read:{},roles:{},confirmed:false,escortStarted:false,escortCompleted:false,explained:false,arrivalExplained:false,done:false};
 for(const id of observationIds)s.observed[id]=s.started&&r.observed?.[id]===true;
 for(const id of ['offering','service'])s.read[id]=s.started&&r.read?.[id]===true;
 const ready=Object.values(s.observed).every(Boolean)&&Object.values(s.read).every(Boolean);
 for(const id of roleIds)s.roles[id]=ready&&['offerer','priests'].includes(r.roles?.[id])?r.roles[id]:null;
 s.confirmed=!!r.confirmed&&ready&&roleIds.every(id=>s.roles[id]===expectedRoles[id]);
 s.escortStarted=s.confirmed&&r.escortStarted===true;
 s.escortCompleted=s.escortStarted&&r.escortCompleted===true;
 s.explained=s.escortCompleted&&r.explained===true;s.arrivalExplained=s.explained&&r.arrivalExplained===true;s.done=s.arrivalExplained&&r.done===true;return s;
}
export function ethanStage(s){return !s.started?'intro':!Object.values(s.observed).every(Boolean)?'observe':!Object.values(s.read).every(Boolean)?'read':!s.confirmed?'roles':!s.escortCompleted?'escort':!s.done?'return':'done';}
export function reduceEthan(input,e={}){
 const s=restoreEthan(input);let error=null;if(s.done)return {state:s,error};
 if(e.type==='START')s.started=true;
 else if(e.type==='OBSERVE'){if(!s.started||!e.near)error='nearBull';else if(observationIds.includes(e.id))s.observed[e.id]=true;}
 else if(e.type==='READ'){if(s.started&&['offering','service'].includes(e.id))s.read[e.id]=true;}
 else if(e.type==='ROLE'){
  if(!Object.values(s.observed).every(Boolean)||!Object.values(s.read).every(Boolean))error='readFirst';
  else if(roleIds.includes(e.id)&&['offerer','priests',''].includes(e.role)){s.roles[e.id]=e.role||null;s.confirmed=s.escortStarted=s.escortCompleted=s.explained=s.arrivalExplained=false;}
 }else if(e.type==='CONFIRM'){
  if(!Object.values(s.observed).every(Boolean)||!Object.values(s.read).every(Boolean))error='readFirst';
  else if(roleIds.some(id=>!s.roles[id]))error='incomplete';
  else {const wrong=roleIds.find(id=>s.roles[id]!==expectedRoles[id]);if(wrong)error='role-'+wrong;else s.confirmed=true;}
 }else if(e.type==='BEGIN_ESCORT'){
  if(!s.confirmed)error='rolesFirst';else if(!e.near)error='nearBull';else s.escortStarted=true;
 }else if(e.type==='ARRIVE'){
  if(!s.escortStarted||!e.bullArrived)error='bullFirst';else s.escortCompleted=true;
 }else if(e.type==='EXPLAIN'){
  if(!s.escortCompleted)error='escortFirst';else if(!e.near)error='nearEthan';else if(e.answer!=='given-instructions')error='price';else s.explained=true;
 }else if(e.type==='EXPLAIN_ARRIVAL'){if(!s.explained)error='explainFirst';else if(!e.near)error='nearEthan';else if(e.answer!=='preparation-only')error='arrival';else s.arrivalExplained=true;
 }else if(e.type==='FINISH'){if(s.arrivalExplained&&e.near)s.done=true;else error='explainFirst';}
 return {state:restoreEthan(s),error};
}
