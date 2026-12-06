// Embeds the key verses for a step directly in the task panel, so reading happens inside the hands-on step.
// Chinese: CUV text shipped with the site. English: reference + link to Crossway's ESV reader (not reproduced locally).
export function verseCard(panel,p,t,nums,url){
 if(!p)return;
 const en=document.documentElement.dataset.language==='en';
 const box=document.createElement('blockquote');box.className='hs-verse step-verse';
 if(!en){const pick=nums?p.verses.filter(v=>nums.includes(String(v[0]))):p.verses;
  for(const [n,line] of pick){const row=document.createElement('p');const sup=document.createElement('sup');sup.textContent=n;row.append(sup,document.createTextNode(line));box.append(row);}}
 const cite=document.createElement('cite');
 if(en&&url){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent=p.en+' · ESV ↗';cite.append(a);}else cite.textContent=t(p.zh+' · 和合本',p.en);
 box.append(cite);panel.append(box);
}
