export const phoneQuery = '(max-width: 700px), (pointer: coarse) and (max-height: 500px)';
export const phoneScreen = typeof matchMedia === 'function' ? matchMedia(phoneQuery) : {matches:false};

const compactAssets = new Set([
  'explore/courtyard-coverings-v7.glb', 'holy-place.glb', 'aaron.glb',
  'elian-walk-v2-lite.glb', 'aaron-weave-rigged-v2-lite.glb', 'naya-rigged-v1-lite.glb',
  'adi-rigged-v1-lite.glb', 'ethan-rigged-v1-lite.glb', 'ethan-staff.glb',
  'tirzah-rigged-v1-lite.glb', 'joann-rigged-v1-lite.glb', 'bull-lite.glb',
]);

export function sceneAsset(url) {
  const [path] = url.split('?');
  const key = path.slice('assets/'.length);
  return url; // all devices use the compact models in this build
}

export function bindSceneGestures(canvas, {accept, canZoom, drag, zoom}) {
  const pointers = new Map();
  canvas.addEventListener('pointerdown', event => {
    if (!accept() || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const singlePointer = !canZoom();
    if ((singlePointer && pointers.size) || pointers.size >= 2) return;
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, [event.clientX,event.clientY]);
  });
  canvas.addEventListener('pointermove', event => {
    const previous = pointers.get(event.pointerId);
    if (!previous || !accept()) return;
    const next = [event.clientX,event.clientY];
    if (pointers.size === 2 && canZoom()) {
      const [other] = [...pointers.values()].filter(value => value !== previous);
      const before = Math.hypot(previous[0]-other[0],previous[1]-other[1]);
      const after = Math.hypot(next[0]-other[0],next[1]-other[1]);
      if (before > 6 && after > 6) zoom(before / after);
    } else if (pointers.size === 1) {
      drag(next[0]-previous[0],next[1]-previous[1]);
    }
    pointers.set(event.pointerId,next);
  });
  const release = event => pointers.delete(event.pointerId);
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(type,release);
  }
  return () => pointers.clear();
}

export function bindWalkPad(pad, acceptsInput) {
  const pointers = new Map();
  for (const button of pad.querySelectorAll('[data-direction]')) {
    button.addEventListener('pointerdown', event => {
      if (!acceptsInput() || (event.pointerType === 'mouse' && event.button !== 0)) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId,button.dataset.direction);
    });
    const release = event => pointers.delete(event.pointerId);
    for (const type of ['pointerup','pointercancel','lostpointercapture']) {
      button.addEventListener(type,release);
    }
  }
  return {directions:()=>pointers.values(),reset:()=>pointers.clear()};
}
