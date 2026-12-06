import * as T from "./vendor/three.module.js";

const size = 192;
function texture(pixels, color) {
  const map = new T.DataTexture(pixels, size, size);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  if (color) map.colorSpace = T.SRGBColorSpace;
  map.needsUpdate = true;
  return map;
}

const patternCache = new Map();
export function surfacePattern(kind) {
  if (patternCache.has(kind)) return patternCache.get(kind);
  let state = 24119;
  function random() {
    state = (Math.imul(1664525,state) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const cells = Array.from({length: 16 * 16}, () => [.20+random()*.60,.20+random()*.60]);
  const detail = new Uint8Array(size*size*4);
  const dye = new Uint8Array(detail.length);
  for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
    const u=x/size, v=y/size;
    const grain=random()-.5;
    const mottle=.55*Math.sin((3*u+5*v)*Math.PI*2)+.26*Math.sin((13*u-7*v)*Math.PI*2);
    let relief, color;
    if (kind === "copper") {
      const a=u*16, b=v*16, i=Math.floor(a), j=Math.floor(b);
      let closest=3;
      for (let dy=-1;dy<=1;dy++) for (let dx=-1;dx<=1;dx++) {
        const ix=(i+dx+16)%16, iy=(j+dy+16)%16;
        const [px,py]=cells[iy*16+ix];
        closest=Math.min(closest, (i+dx+px-a)**2+(j+dy+py-b)**2);
      }
      relief=142-74*Math.exp(-closest*5.6)+grain*16;
      color=205 + mottle*26 + grain*15 + (relief-100)*.16;
    } else if (kind === "cloth") {
      const a=x%4/4, b=y%4/4;
      const over=(Math.floor(x/4)+Math.floor(y/4))%2;
      relief=108+91*Math.sin(Math.PI*(over ? a : b)) + grain*23;
      color=197+(relief-139)*.31+grain*19+mottle*12;
    } else {
      relief=137+grain*48+mottle*19;
      color=204+grain*28+mottle*26;
    }
    const index=4*(y*size+x);
    detail.set([relief,relief,relief,255],index);
    dye.set([color,color,color,255],index);
  }
  const pattern={ map:texture(dye,true), bumpMap:texture(detail,false) };
  patternCache.set(kind,pattern);
  return pattern;
}

export function hammeredCopper(base) {
  const material=base.clone();
  Object.assign(material,surfacePattern("copper"),{ bumpScale:.028, roughness:.44 });
  return material;
}
