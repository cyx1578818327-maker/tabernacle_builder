import * as T from './vendor/three.module.js';
import {refineWovenTextiles} from './woven-textiles.js?v=2';
export function createVeilStudy({scene,controlsHost,onCloseup}){
 let inspecting=false,atVeil=false;
 const button=document.createElement('button');button.type='button';button.className='veil-inspection';button.textContent='近看刺绣 · 开启细节照明';button.setAttribute('aria-pressed','false');button.hidden=true;
 const note=document.createElement('p');note.className='veil-inspection-note';note.textContent='细节照明仅供观察，不是圣所中的另一盏灯。';note.hidden=true;
 controlsHost.prepend(button,note);
 const light=new T.SpotLight(0xffd4a0,0,4.8,.96,.82,2);light.position.set(-1.45,2.55,-7.45);light.target.position.set(0,2.3,-9.82);scene.add(light,light.target);
 function toggle(value){inspecting=value;button.setAttribute('aria-pressed',String(value));button.textContent=value?'恢复油灯氛围':'近看刺绣 · 开启细节照明';note.hidden=!value;light.intensity=value?12:0;if(value)onCloseup();}
 button.onclick=()=>toggle(!inspecting);
 return {
  setView(name){atVeil=name==='veil';button.hidden=!atVeil;if(!atVeil)toggle(false);},
  refine(root){refineWovenTextiles(root);root.traverse(o=>{
   if(!o.isMesh||!o.material?.name?.startsWith('Woven veil'))return;
   const base=o.material,material=base.clone();o.material=material;material.envMapIntensity=.75;
   // A low-resolution irradiance field approximates warm bounce from the seven oil lamps.
   // It reveals the stitch silhouette without flattening the whole sanctuary with a fill light.
   const size=32,pixels=new Uint8Array(size*size*4);
   for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const wx=x/(size-1)*4.9-2.45,wy=y/(size-1)*4.8;
    const attenuation=42/(42+(wx+1.49)**2+(wy-1.7)**2);
    const at=(y*size+x)*4;pixels.set([48*attenuation,24*attenuation,9*attenuation,255],at);
   }
   const bounce=new T.DataTexture(pixels,size,size);bounce.needsUpdate=true;
   material.lightMap=bounce;material.lightMapIntensity=.9;
   if(o.geometry.attributes.uv&&!o.geometry.attributes.uv1)o.geometry.setAttribute('uv1',o.geometry.attributes.uv.clone());
   const previous=base.onBeforeCompile.bind(base),oldKey=base.customProgramCacheKey.bind(base);
   material.onBeforeCompile=shader=>{
    previous(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     float stitchMask=smoothstep(.055,.13,diffuseColor.g)*smoothstep(.035,.12,diffuseColor.r-diffuseColor.b);`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     roughnessFactor=mix(roughnessFactor,.73,stitchMask);`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
     metalnessFactor=0.0;
     diffuseColor.rgb*=1.0+stitchMask*.07;`);
   };
   material.customProgramCacheKey=()=> oldKey()+'-veil-stitch-reflectance-v2';
  });}
 };
}
