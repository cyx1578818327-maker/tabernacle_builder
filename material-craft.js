import * as T from './vendor/three.module.js';
const clock={value:0}, cache=new Map(),clothSun={value:new T.Vector3(-.27,.95,0)},clothIntensity={value:4.4};
const wind=`vec3 clothWorld=(modelMatrix*vec4(transformed,1.0)).xyz;float pin=1.0-smoothstep(.06,2.36,clothWorld.y);float sway=sin(clothWorld.x*.94+clothWorld.z*.73+craftTime*.82)*.026+sin(clothWorld.z*2.3+craftTime*1.13)*.009;transformed.x+=sway*pin*.42;transformed.z+=sway*pin;`;
export function setClothSun(light){clothSun.value.copy(light.position).normalize();clothIntensity.value=light.intensity;}
let depth;
export function windDepth(mesh){if(!depth){depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});depth.onBeforeCompile=shader=>{shader.uniforms.craftTime=clock;shader.vertexShader='uniform float craftTime;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+wind);};depth.customProgramCacheKey=()=> 'flax-depth-wind-v1';}mesh.customDepthMaterial=depth;}
export function craftFrame(time){clock.value=matchMedia("(prefers-reduced-motion: reduce)").matches?0:time;}
const field=`varying vec3 vCraftPosition;
uniform float craftTime;
float craftHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float craftNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(craftHash(i),craftHash(i+vec3(1,0,0)),f.x),mix(craftHash(i+vec3(0,1,0)),craftHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(craftHash(i+vec3(0,0,1)),craftHash(i+vec3(1,0,1)),f.x),mix(craftHash(i+vec3(0,1,1)),craftHash(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// World-space weathering preserves the original authored weave and normal maps.
export function crafted(base,kind){
 const key=base.uuid+kind;if(cache.has(key))return cache.get(key);
 const m=base.clone();m.name=base.name+' / crafted '+kind;
 if(kind==='copper'){m.color.set(0xaa724a);m.metalness=.82;m.roughness=.62;}
 if(kind==='gold'){m.metalness=.92;m.roughness=.48;m.envMapIntensity=.9;}
 if(kind==='embroidery'){m.color.set(0x97733b);m.metalness=.72;m.roughness=.62;}
 if(kind==='water'){m.color.set(0x879c98);m.roughness=.09;m.metalness=.72;m.envMapIntensity=1.5;m.bumpMap=null;}
 m.onBeforeCompile=shader=>{
 shader.uniforms.craftTime=clock;shader.uniforms.clothSun=clothSun;shader.uniforms.clothIntensity=clothIntensity;
 shader.vertexShader='varying vec3 vCraftPosition; uniform float craftTime;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCraftPosition=(modelMatrix*vec4(transformed,1.0)).xyz;');
 if(kind==='courtyard-linen')shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+wind);
 shader.fragmentShader=field+'\nuniform vec3 clothSun; uniform float clothIntensity;\n'+shader.fragmentShader;
 let tint='',rough='',height='0.0';
 if(kind==='linen'||kind==='courtyard-linen'){
 tint='float dust=(1.0-smoothstep(.08,.72,vCraftPosition.y))*(.35+.65*craftNoise(vCraftPosition*vec3(3.,5.,3.)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.32,.15),dust*.42);diffuseColor.rgb*=.95+.05*craftNoise(vCraftPosition*17.);';rough='roughnessFactor=max(.91,roughnessFactor);';
 }else if(kind==='copper'){
 tint='float patina=smoothstep(.59,.78,craftNoise(vCraftPosition*13.))*(.35+.65*(1.0-smoothstep(.0,.42,vCraftPosition.y)));float rubbed=exp(-pow((vCraftPosition.y-2.27)/.045,2.0));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.17,.13),patina*.64);diffuseColor.rgb*=1.0+rubbed*.20;';
 rough='roughnessFactor=mix(max(.48,roughnessFactor),.28,exp(-pow((vCraftPosition.y-2.27)/.045,2.0)));';height='craftNoise(vCraftPosition*85.)*.00055+craftNoise(vCraftPosition*330.)*.00012';
 }else if(kind==='gold'){
 tint='diffuseColor.rgb*=.95+.05*craftNoise(vCraftPosition*26.);';rough='roughnessFactor=clamp(roughnessFactor+.08*craftNoise(vCraftPosition*140.),.33,.64);';height='sin(vCraftPosition.y*7.+craftNoise(vCraftPosition*vec3(70.,2.,70.))*2.)*.00010+craftNoise(vCraftPosition*180.)*.00012';
 }else if(kind==='hide'||kind==='red-hide'){
 tint='float cracks=1.0-smoothstep(.018,.067,abs(craftNoise(vCraftPosition*110.)-.49));diffuseColor.rgb*=.78+.24*craftNoise(vCraftPosition*5.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.43,cracks*.32);';rough='roughnessFactor=.80+.15*craftNoise(vCraftPosition*70.);';height='craftNoise(vCraftPosition*110.)*.0012+craftNoise(vCraftPosition*410.)*.00016';
 }else if(kind==='hair'){
 tint='diffuseColor.rgb*=.73+.29*craftNoise(vCraftPosition*9.);';rough='roughnessFactor=.98;';height='sin(vCraftPosition.x*1900.+sin(vCraftPosition.z*110.)*2.)*.00013+craftNoise(vCraftPosition*620.)*.00024';
 }else if(kind==='soot'){
 tint='float soot=smoothstep(.70,1.22,vCraftPosition.y)*(.58+.42*craftNoise(vCraftPosition*18.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.028,.023,.019),soot*.84);';rough='roughnessFactor=max(.78,roughnessFactor);';height='craftNoise(vCraftPosition*150.)*.0009';
 }else if(kind==='wet-copper'){
 tint='float wet=smoothstep(1.12,1.28,vCraftPosition.y)*(.3+.7*pow(craftNoise(vCraftPosition*vec3(35.,2.,35.)),2.0));diffuseColor.rgb*=1.0-wet*.29;';rough='roughnessFactor=mix(roughnessFactor,.24,smoothstep(1.17,1.29,vCraftPosition.y)*craftNoise(vCraftPosition*27.));';
 }else if(kind==='water')height='sin(vCraftPosition.x*41.+vCraftPosition.z*26.+craftTime*.8)*.0007+sin(vCraftPosition.z*67.-vCraftPosition.x*19.-craftTime*1.1)*.00035';
 else if(kind==='embroidery')height='sin((vCraftPosition.x+vCraftPosition.z)*1900.)*.00008';
 if(kind==='courtyard-linen')shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','float linenBack=pow(max(0.0,dot(-normal,normalize((viewMatrix*vec4(clothSun,0.0)).xyz))),1.7);outgoingLight+=diffuseColor.rgb*vec3(1.0,.83,.60)*linenBack*clothIntensity*.085;\n#include <opaque_fragment>');
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+tint);
 shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+rough);
 shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 float craftHeight=${height};vec3 craftDx=dFdx(-vViewPosition),craftDy=dFdy(-vViewPosition);vec3 craftR1=cross(craftDy,normal),craftR2=cross(normal,craftDx);float craftDet=dot(craftDx,craftR1);normal=normalize(abs(craftDet)*normal-sign(craftDet)*(dFdx(craftHeight)*craftR1+dFdy(craftHeight)*craftR2));`);
 };
 m.customProgramCacheKey=()=> 'craft-v2-'+kind;cache.set(key,m);return m;
}
export function refineCoverMaterials(root){root.traverse(o=>{if(!o.isMesh||!o.material)return;const name=o.material.name;if(/thread|stitch|binding|rope/i.test(name))return;const kind=/brown hide/i.test(name)?'hide':/red.*hide/i.test(name)?'red-hide':/hair|wool/i.test(name)?'hair':/linen|flax/i.test(name)?'linen':null;if(kind)o.material=crafted(o.material,kind);});}
export function refineInteriorMaterials(root){root.traverse(o=>{if(!o.isMesh||!o.material)return;const name=o.material.name;if(/gold|gilding/i.test(name))o.material=crafted(o.material,'gold');if(/embroidery thread/i.test(name))o.material=crafted(o.material,'embroidery');});}
export function addAltarAsh(scene){
 const count=180,ash=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0x82796b,roughness:1}),count),d=new T.Object3D();let seed=591;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 ash.name='Scattered wood ash near altar';for(let i=0;i<count;i++){const a=rand()*Math.PI*2,r=1.47+rand()*.65;d.position.set(Math.cos(a)*r,.008,15+Math.sin(a)*r);d.rotation.set(rand(),rand()*6,rand());const s=.004+rand()*.016;d.scale.set(s*1.7,s*.16,s);d.updateMatrix();ash.setMatrixAt(i,d.matrix);}ash.receiveShadow=true;scene.add(ash);
}
