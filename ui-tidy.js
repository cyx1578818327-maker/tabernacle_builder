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
