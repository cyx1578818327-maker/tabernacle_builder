import { pilotTranslations } from './pilot-locale.js?v=11';
import { lifeTranslations } from './camp-conversations.js?v=1';
import { journeyTranslations } from './journey-locale.js?v=7';
import { dictionary } from './locale-data.js?v=14';
Object.assign(dictionary,journeyTranslations,lifeTranslations,pilotTranslations);
const storageKey='tabernacle-language-v1';
const normalize=s=>s.replace(/\s+/g,' ').replace(/\s+'s\b/g,"'s").trim();
const texts=new WeakMap(),attrs=new WeakMap(),cache=new Map();
let language='zh';
try{language=localStorage.getItem(storageKey)==='en'?'en':'zh';}catch{}
const requested=new URL(location.href).searchParams.get('lang');if(requested==='en'||requested==='zh')language=requested;
const escaped=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const keys=Object.keys(dictionary).filter(Boolean).sort((a,b)=>b.length-a.length);
const fragments=new RegExp(keys.map(escaped).join('|'),'g');
const books={'出埃及记':'Exodus','利未记':'Leviticus','希伯来书':'Hebrews','民数记':'Numbers','申命记':'Deuteronomy','出':'Exodus ','利':'Leviticus ','来':'Hebrews ','民':'Numbers ','申':'Deuteronomy '};
export function translate(source){
 const key=normalize(source);if(!key)return source;if(key==='。')return '.';if(key==='，')return ',';if(!/[\u3400-\u9fff]/.test(key))return source;
 if(cache.has(key))return cache.get(key);
 let result;
 if(Object.hasOwn(dictionary,key))result=dictionary[key];
 else{
  result=key.replace(fragments,match=>{const value=dictionary[match];return match.length<9?' '+value+' ':value;});
  result=result.replace(/(出埃及记|利未记|希伯来书|民数记|申命记)/g,m=>books[m]).replace(/([出利来民申])(?=\s*\d)/g,m=>books[m]);
  result=result.replace(/第\s*(\d+)\s*章/g,'Chapter $1').replace(/(\d+)\s*章/g,'$1').replace(/(\d+(?:\.\d+)?)\s*肘/g,'$1 cubits').replace(/(\d+(?:\.\d+)?)\s*米/g,'$1 m').replace(/([0-9])\s*件/g,'$1 pieces');
  result=result.replace(/，/g,', ').replace(/。/g,'. ').replace(/：/g,': ').replace(/；/g,'; ').replace(/、/g,', ').replace(/？/g,'?').replace(/！/g,'!').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/\s+/g,' ').replace(/\s+'s\b/g,"'s").trim();
 }
 cache.set(key,result);return result;
}
function ignored(node){return node.parentElement?.closest('script,style,textarea,code,pre,[contenteditable=true],[data-locale-ignore]');}
function textNode(node){
 if(ignored(node))return;
 const current=node.nodeValue;let record=texts.get(node);
 if(!record||current!==record.rendered)record={source:current,rendered:current};
 const next=language==='en'?translate(record.source):record.source;
 if(current!==next)node.nodeValue=next;record.rendered=next;texts.set(node,record);
}
function attribute(element,name){
 const current=element.getAttribute(name);if(current===null)return;
 let records=attrs.get(element);if(!records){records=new Map();attrs.set(element,records);}let record=records.get(name);
 if(!record||record.rendered!==current)record={source:current,rendered:current};
 let next=record.source;
 if(name==='href'){
  try{const url=new URL(next,location.href);if(url.hostname.endsWith('biblegateway.com')){url.searchParams.set('version',language==='en'?'BSB':'CUVS');next=url.href;}}catch{}
 }else if(language==='en')next=translate(next);
 if(next!==current)element.setAttribute(name,next);record.rendered=next;records.set(name,record);
}
function element(node){
 if(node.closest?.('[data-locale-ignore]'))return;
 for(const name of ['aria-label','title','alt','placeholder'])attribute(node,name);
 if(node.tagName==='A')attribute(node,'href');
 if(node.tagName==='META'&&node.name==='description')attribute(node,'content');
}
function scan(root){
 if(root.nodeType===Node.TEXT_NODE){textNode(root);return;}
 if(root.nodeType===Node.ELEMENT_NODE){if(root.matches('script,style,[data-locale-ignore]'))return;element(root);}
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let node;
 while((node=walker.nextNode())){if(node.nodeType===Node.TEXT_NODE)textNode(node);else element(node);}
}
const controls=document.createElement('div');controls.className='locale-control';controls.dataset.localeIgnore='';controls.setAttribute('role','group');controls.setAttribute('aria-label','Language / 语言');
controls.innerHTML='<button type="button" lang="zh-CN" data-language="zh">中文</button><button type="button" lang="en" data-language="en">English</button>';
const host=document.querySelector('.top-actions,.museum-header nav,header nav')||document.querySelector('header>div:last-child')||document.querySelector('header');if(host)host.append(controls);else{controls.classList.add('locale-floating');document.body.append(controls);}
function apply(){
 document.documentElement.lang=language==='en'?'en':'zh-CN';
 try{const url=new URL(location.href);url.searchParams.set('lang',language);history.replaceState(null,'',url);}catch{}document.documentElement.dataset.language=language;
 controls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===language)));
 scan(document.documentElement);
 try{localStorage.setItem(storageKey,language);}catch{}
 document.dispatchEvent(new CustomEvent('tabernacle-language-change',{detail:{language}}));
}
controls.addEventListener('click',e=>{const button=e.target.closest('[data-language]');if(!button)return;language=button.dataset.language;apply();});
const observer=new MutationObserver(records=>{
 for(const record of records){if(record.type==='characterData')textNode(record.target);else if(record.type==='attributes')element(record.target);else for(const node of record.addedNodes)scan(node);}
});
observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','alt','placeholder','href','content']});
window.addEventListener('storage',event=>{if(event.key===storageKey){language=event.newValue==='en'?'en':'zh';apply();}});
apply();
