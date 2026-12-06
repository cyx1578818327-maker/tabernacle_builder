import * as T from './vendor/three.module.js';

// A shared visual vocabulary for study swatches and the actual curtains. The
// weave is an artistic reconstruction; neither the repeat nor dyes assert an
// exact surviving ancient pattern. Sixteen uneven yarns form each 4cm tile.
const SIZE=256,THREADS=16,TILE=.04,cache=new Map();
const palettes={linen:[[218,205,179],[231,220,198],[209,196,166]],coloured:[[41,61,96],[74,45,85],[126,45,48],[173,158,132]],goat:[[73,63,49],[92,79,60],[59,53,43]]};
const clampByte=v=>Math.max(0,Math.min(255,Math.round(v)));
function tile(kind){
 if(cache.has(kind))return cache.get(kind);
 if(!palettes[kind])throw new Error('Unknown woven textile kind: '+kind);
 const color=new Uint8Array(SIZE*SIZE*4),normal=new Uint8Array(color.length),roughness=new Uint8Array(color.length),height=new Float32Array(SIZE*SIZE);
 let seed=kind==='linen'?10371:kind==='coloured'?74173:99217;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const warp=Array.from({length:THREADS},()=>random()),weft=Array.from({length:THREADS},()=>random());
 const dye=palettes[kind];
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
  const u=x/SIZE*THREADS,v=y/SIZE*THREADS,ix=Math.floor(u),iy=Math.floor(v),fx=u-ix,fy=v-iy;
  const vertical=Math.sin(fx*Math.PI)**.65,horizontal=Math.sin(fy*Math.PI)**.65,warpOver=(ix+iy)%2===0;
  const relief=warpOver?.78*vertical+.22*horizontal:.22*vertical+.78*horizontal;
  const fibre=(random()-.5)*(kind==='goat'?.13:.055);
  const slub=(warp[ix]-.5)*.10+(weft[iy]-.5)*.08;
  height[y*SIZE+x]=relief*(kind==='goat'?.43:.31)+slub+fibre;
  // Every crossing alternates its visible yarn. All three dyed colours occur
  // in both directions; there are no broad solid-colour zones or stripe bands.
  const index=warpOver?(ix*5+iy%3)%dye.length:(iy*7+ix%3+1)%dye.length;
  const ink=dye[index],light=.82+relief*.21+slub*.25+fibre*.25;
  const at=(y*SIZE+x)*4;
  color.set([clampByte(ink[0]*light),clampByte(ink[1]*light),clampByte(ink[2]*light),255],at);
  const r=clampByte((kind==='goat'?247:kind==='linen'?239:228)+(1-relief)*6+fibre*15);roughness.set([r,r,r,255],at);
 }
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
  const dx=(height[y*SIZE+(x+SIZE-1)%SIZE]-height[y*SIZE+(x+1)%SIZE])*2.4;
  const dy=(height[((y+SIZE-1)%SIZE)*SIZE+x]-height[((y+1)%SIZE)*SIZE+x])*2.4;
  const length=Math.hypot(dx,dy,1);normal.set([clampByte(127.5+127.5*dx/length),clampByte(127.5+127.5*dy/length),clampByte(127.5+127.5/length),255],(y*SIZE+x)*4);
 }
 const texture=(data,isColour=false)=>{const map=new T.DataTexture(data,SIZE,SIZE);map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.colorSpace=isColour?T.SRGBColorSpace:T.NoColorSpace;map.needsUpdate=true;return map;};
 const maps={map:texture(color,true),normalMap:texture(normal),roughnessMap:texture(roughness)};cache.set(kind,maps);return maps;
}
export function wovenMaps(kind,{repeatX=1,repeatY=1}={}){
 const safe=n=>Number.isFinite(n)&&n>0?n:1;
 return Object.fromEntries(Object.entries(tile(kind)).map(([key,base])=>{const texture=base.clone();texture.repeat.set(safe(repeatX),safe(repeatY));texture.needsUpdate=true;return [key,texture];}));
}
export function makeWovenMaterial(kind,{repeatX=1,repeatY=1}={}){
 const material=new T.MeshPhysicalMaterial({name:'Shared woven '+kind,...wovenMaps(kind,{repeatX,repeatY}),color:0xffffff,normalScale:new T.Vector2(kind==='goat'?.58:.40,kind==='goat'?.58:.40),roughness:1,metalness:0,sheen:kind==='goat'?.28:.38,sheenColor:new T.Color(kind==='coloured'?0xc8b8b0:0xd8c9a9),sheenRoughness:.88,side:T.DoubleSide,envMapIntensity:.32});
 material.userData.wovenKind=kind;return material;
}

// Analytic fibre relief stays in real-world units even on authored objects with
// irregular UVs. fwidth fades it before it can shimmer at a distance. This is
// layered after existing craft/wind shaders and never replaces an embroidered map.
function reliefMaterial(base,kind){
 if(base.userData?.wovenWorldRelief)return base;
 const material=base.clone(),previous=base.onBeforeCompile.bind(base),oldKey=base.customProgramCacheKey.bind(base);
 material.userData={...base.userData,wovenWorldRelief:true,wovenKind:kind};
 material.roughness=Math.max(.88,base.roughness||0);material.metalness=0;
 material.onBeforeCompile=shader=>{
  previous(shader);
  shader.vertexShader='varying vec3 vWovenPosition;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWovenPosition=(modelMatrix*vec4(transformed,1.0)).xyz;');
  shader.fragmentShader='varying vec3 vWovenPosition;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 wovenFace=abs(cross(dFdx(vWovenPosition),dFdy(vWovenPosition)));
   vec2 wovenUV=wovenFace.y>max(wovenFace.x,wovenFace.z)?vWovenPosition.xz:vec2(vWovenPosition.x+vWovenPosition.z,vWovenPosition.y);
   vec2 wovenThread=wovenUV*${kind==='goat'?'180.0':'400.0'};
   float wovenLOD=1.0-smoothstep(.12,.55,max(fwidth(wovenThread.x),fwidth(wovenThread.y)));
   float wovenOver=mod(floor(wovenThread.x)+floor(wovenThread.y),2.0);
   float wovenHeight=mix(sin(fract(wovenThread.x)*3.14159265),sin(fract(wovenThread.y)*3.14159265),wovenOver)*${kind==='goat'?'.00024':'.00011'}*wovenLOD;
   vec3 wovenDx=dFdx(-vViewPosition),wovenDy=dFdy(-vViewPosition),wovenR1=cross(wovenDy,normal),wovenR2=cross(normal,wovenDx);
   float wovenDet=dot(wovenDx,wovenR1);
   normal=normalize(abs(wovenDet)*normal-sign(wovenDet)*(dFdx(wovenHeight)*wovenR1+dFdy(wovenHeight)*wovenR2));`);
 };
 material.customProgramCacheKey=()=>oldKey()+'-real-scale-weave-v1-'+kind;return material;
}
export function refineWovenTextiles(root){
 root.updateMatrixWorld(true);const worldBox=new T.Box3();let count=0;
 root.traverse(object=>{
  if(!object.isMesh)return;
  const name=object.name||'',family=name.split('|')[2]||'';
  const refine=base=>{
   if(!base)return base;const materialName=base.name||'';
   if(/thread|stitch|cord|rope/i.test(materialName)||/seam|cord/i.test(family))return base;
   const isScreen=family==='T05'||/Courtyard_gate_screen|Entrance.*screen/i.test(name);
   const kind=isScreen||/^Woven veil/.test(materialName)?'coloured':/hair|wool/i.test(materialName)?'goat':/linen|flax/i.test(materialName)||family==='T02'?'linen':null;
   if(!kind||/hide|skin|gold|silver|bronze/i.test(materialName)||/^Blender /.test(materialName))return base;
   const material=reliefMaterial(base,kind);
   if(isScreen&&!base.userData?.wovenWorldRelief){
    worldBox.setFromObject(object);const extent=new T.Vector3();worldBox.getSize(extent);
    material.map=wovenMaps('coloured',{repeatX:Math.max(extent.x,extent.z)/TILE,repeatY:Math.max(extent.y,TILE)/TILE}).map;material.color.set(0xffffff);
   }
   count++;return material;
  };
  object.material=Array.isArray(object.material)?object.material.map(refine):refine(object.material);
 });return count;
}
