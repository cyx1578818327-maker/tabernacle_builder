// Quiet the interface once the visitor knows how to move: control hints fade after use,
// and stay hidden on later visits. Everything returns on the "?" help or a new browser.
const KEY = 'tabernacle-hints-learned-v1';
const body = document.body;
let learned = false;
try { learned = localStorage.getItem(KEY) === '1'; } catch {}
const learn = () => { if (learned) return; learned = true; body.classList.add('hints-learned'); try { localStorage.setItem(KEY, '1'); } catch {} };
if (learned) body.classList.add('hints-learned');
else {
  let moved = 0;
  const onKey = (e) => { if (/^(Arrow|Key[WASD])/.test(e.code)) { moved++; if (moved > 25) learn(); } };
  addEventListener('keydown', onKey);
  addEventListener('pointerdown', () => { moved += 3; if (moved > 25) learn(); });
  setTimeout(learn, 45000);
}

// Keep the "next chapter" action in the same place in every chapter: the last item in the panel.
function pinNextChapter(panel){
  const el=[...panel.querySelectorAll('button,a')].find(b=>/^(下一章|Next:)/.test(b.textContent.trim()));
  if(!el)return;
  let box=panel.querySelector(':scope > .pilot-next-row');
  if(!box){box=document.createElement('div');box.className='pilot-actions pilot-next-row';}
  if(el.parentElement!==box){box.append(el);el.classList.add('pilot-primary');}
  if(panel.lastElementChild!==box)panel.append(box);
}
const nextObserver=new MutationObserver(()=>{for(const p of document.querySelectorAll('.pilot-panel'))pinNextChapter(p);});
nextObserver.observe(document.body,{childList:true,subtree:true});
