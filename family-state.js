export const FAMILY_KEY='tabernacle-family-chapter-v1';
export const familyShares={fat:'altar',breast:'priests',thigh:'priest',meal:'clean'};
export function restoreFamily(raw={}){
 const r=raw&&typeof raw==='object'?raw:{};const s={version:1,started:!!r.started,heard:false,basket:false,altar:false,read:{},shares:{},arranged:false,timing:false,care:false,explained:false,done:false};
 s.heard=s.started&&r.heard===true;s.basket=s.heard&&r.basket===true;s.altar=s.basket&&r.altar===true;
 for(const id of ['thanks','time','shares'])s.read[id]=s.altar&&r.read?.[id]===true;
 const read=Object.values(s.read).every(Boolean);for(const id of Object.keys(familyShares))s.shares[id]=read&&typeof r.shares?.[id]==='string'?r.shares[id]:null;
 s.arranged=read&&r.arranged===true&&Object.entries(familyShares).every(([id,v])=>s.shares[id]===v);s.timing=s.arranged&&r.timing===true;s.care=s.timing&&r.care===true;s.explained=s.care&&r.explained===true;s.done=s.explained&&r.done===true;return s;
}
export const familyStage=s=>!s.started?'intro':!s.heard?'listen':!s.basket?'basket':!s.altar?'altar':!Object.values(s.read).every(Boolean)?'read':!s.arranged?'shares':!s.timing||!s.care?'plan':!s.done?'return':'done';
export function reduceFamily(input,e={}){const s=restoreFamily(input);let error=null;if(s.done)return{state:s,error};
 if(e.type==='START')s.started=true;
 else if(e.type==='HEAR'){if(!s.started||!e.near)error='mother';else s.heard=true;}
 else if(e.type==='BASKET'){if(!s.heard)error='listen';else if(!e.near)error='basket';else s.basket=true;}
 else if(e.type==='ALTAR'){if(!s.basket)error='basketFirst';else if(!e.near)error='altar';else s.altar=true;}
 else if(e.type==='READ'){if(!s.altar)error='observe';else if(['thanks','time','shares'].includes(e.id))s.read[e.id]=true;}
 else if(e.type==='SHARE'){if(!Object.values(s.read).every(Boolean))error='read';else if(e.id in familyShares){s.shares[e.id]=e.value;s.arranged=s.timing=s.care=s.explained=false;}}
 else if(e.type==='ARRANGE'){if(!Object.values(s.read).every(Boolean))error='read';else{const wrong=Object.keys(familyShares).find(id=>s.shares[id]!==familyShares[id]);if(wrong)error='share-'+wrong;else s.arranged=true;}}
 else if(e.type==='TIMING'){if(!s.arranged)error='arrange';else if(e.answer!=='thanks-today-vow-tomorrow')error='timing';else s.timing=true;}
 else if(e.type==='CARE'){if(!s.timing)error='timingFirst';else if(e.answer!=='do-not-serve')error='care';else s.care=true;}
 else if(e.type==='EXPLAIN'){if(!s.care)error='plan';else if(!e.near)error='mother';else if(e.answer!=='gratitude-with-order')error='explain';else s.explained=true;}
 else if(e.type==='FINISH'){if(!s.explained)error='explainFirst';else if(!e.near)error='mother';else s.done=true;}
 return{state:restoreFamily(s),error};}
