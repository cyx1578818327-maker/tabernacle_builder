export const NAYA_CHAPTER_KEY='tabernacle-naya-chapter-v1';
export function restoreChapter(raw={}){
 const v=raw&&typeof raw==='object'?raw:{};
 const s={version:1,started:!!v.started,inspected:!!v.inspected,clues:{naya:!!v.clues?.naya,grain:!!v.clues?.grain},caseId:v.caseId==='naya'?'naya':null,selection:{flour:!!v.selection?.flour,oil:!!v.selection?.oil,incense:!!v.selection?.incense},amount:['tenth','whole','unmeasured'].includes(v.amount)?v.amount:null,confirmed:false,answers:[false,false],done:false};
 if(!s.started){s.inspected=false;s.clues={naya:false,grain:false};s.caseId=null;}
 if(!s.inspected){s.clues={naya:false,grain:false};s.caseId=null;}
 if(!s.clues.naya||!s.clues.grain)s.caseId=null;
 const valid=s.inspected&&s.clues.naya&&s.clues.grain&&s.caseId==='naya'&&s.selection.flour&&!s.selection.oil&&!s.selection.incense&&s.amount==='tenth';
 s.confirmed=!!v.confirmed&&valid;
 s.answers=[s.confirmed&&v.answers?.[0]===true,s.confirmed&&v.answers?.[0]===true&&v.answers?.[1]===true];
 s.done=!!v.done&&s.answers.every(Boolean);return s;
}
export function chapterStage(s){return !s.started?'intro':!s.inspected?'inspect':!s.clues.naya||!s.clues.grain||s.caseId!=='naya'?'compare':!s.confirmed?'plan':!s.done?'return':'done';}
export function reduceChapter(input,event){
 const s=restoreChapter(input),e=event||{};let error=null;
 if(s.done)return {state:s,error};
 if(e.type==='START')s.started=true;
 else if(e.type==='INSPECT'){if(!s.started||!e.near)error='approach';else s.inspected=true;}
 else if(e.type==='READ'){if(!s.inspected)error='inspectFirst';else if(['naya','grain'].includes(e.id))s.clues[e.id]=true;}
 else if(e.type==='CASE'){if(!s.clues.naya||!s.clues.grain)error='readBoth';else if(e.id!=='naya')error='wrongCase';else s.caseId='naya';}
 else if(e.type==='SELECT'){if(!s.caseId)error='compareFirst';else if(['flour','oil','incense'].includes(e.id)){s.selection[e.id]=!s.selection[e.id];s.confirmed=false;s.answers=[false,false];}}
 else if(e.type==='AMOUNT'){if(!s.caseId)error='compareFirst';else if(['tenth','whole','unmeasured'].includes(e.id)){s.amount=e.id;s.confirmed=false;s.answers=[false,false];}}
 else if(e.type==='CONFIRM'){
  if(!s.caseId)error='compareFirst';else if(!s.selection.flour)error='needFlour';else if(s.selection.oil&&s.selection.incense)error='bothAdded';else if(s.selection.oil)error='oilAdded';else if(s.selection.incense)error='incenseAdded';else if(s.amount!=='tenth')error='amount';else s.confirmed=true;
 }
 else if(e.type==='ANSWER'){
  if(!s.confirmed)error='planFirst';else if(!e.near)error='returnToNaya';else if(e.index===0){if(e.answer==='no-extra')s.answers[0]=true;else error=e.answer==='poverty'?'poverty':'extraOil';}
  else if(e.index===1){if(!s.answers[0])error='firstQuestion';else if(e.answer==='different-offering')s.answers[1]=true;else error='copying';}
 }
 else if(e.type==='FINISH'){if(s.answers.every(Boolean)&&e.near)s.done=true;else error='explainFirst';}
 return {state:restoreChapter(s),error};
}
