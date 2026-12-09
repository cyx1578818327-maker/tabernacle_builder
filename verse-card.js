// Embeds the key verses for a step directly in the task panel, so reading happens inside the hands-on step.
// Chinese: Chinese Union Version shipped with the site. English: Berean Standard Bible (public domain).
import {bsbVerses} from './bsb.js?v=3';

function citeFor(label,shown){
 const m=String(label||'').match(/^(.+?)\s*(\d+):/);
 if(!m||!shown.length)return label;
 const nums=shown.map(v=>Number(v[0]));
 // Collapse runs: 29,30,31,32 -> 29–32
 const parts=[];for(let i=0;i<nums.length;i++){let j=i;while(j+1<nums.length&&nums[j+1]===nums[j]+1)j++;parts.push(j>i?nums[i]+'–'+nums[j]:String(nums[i]));i=j;}
 return m[1]+' '+m[2]+':'+parts.join(', ');
}

export function verseCard(panel,p,t,nums){
 if(!p)return;
 const en=document.documentElement.dataset.language==='en';
 const box=document.createElement('blockquote');box.className='hs-verse step-verse';
 const pick=en?bsbVerses(p.ref,nums):(nums?p.verses.filter(v=>nums.includes(String(v[0]))):p.verses);
 for(const [n,line] of pick){const row=document.createElement('p');const sup=document.createElement('sup');sup.textContent=n;row.append(sup,document.createTextNode(line));box.append(row);}
 const cite=document.createElement('cite');
 cite.textContent=en?citeFor(p.en||p.ref,pick)+' · BSB':citeFor(p.zh,pick)+' · 和合本';
 box.append(cite);panel.append(box);
}

// Plain-text English reader used in place of the external ESV frame.
export function bsbReader(ref,label){
 const box=document.createElement('div');box.className='pilot-verses bsb-reader';
 for(const [n,line] of bsbVerses(ref)){const row=document.createElement('p');const sup=document.createElement('sup');sup.textContent=n;row.append(sup,document.createTextNode(' '+line));box.append(row);}
 const cite=document.createElement('p');cite.className='pilot-ref';cite.textContent=(label||ref)+' · Berean Standard Bible (public domain)';box.append(cite);
 return box;
}
