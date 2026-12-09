import { phoneScreen, sceneAsset } from "./mobile-world.js?v=2";
import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {loadAaronFigure} from './aaron-motion.js?v=3';
import {goldLeafMaterial,warmRoomEnvironment,veilMaterial} from './ground-art.js?v=5';

const clamp01 = value => Math.max(0,Math.min(1,value));
const ease = value => value*value*(3-2*value);

function linenMaterial(model) {
  model.traverse(mesh=>{
    if(!mesh.isMesh) return;
    const material=mesh.material.clone();
    material.roughness=.96;
    material.metalness=0;
    material.roughnessMap=material.metalnessMap=material.normalMap=null;
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 vLinenRest;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nvLinenRest=position;');
      shader.fragmentShader='varying vec3 vLinenRest;\n'+shader.fragmentShader.replace(
        '#include <map_fragment>',`#include <map_fragment>
        float y=vLinenRest.y;
        float x=abs(vLinenRest.x);
        float neck=1.-smoothstep(1.43,1.48,y);
        float hem=smoothstep(.10,.17,y);
        float cuff=smoothstep(.27,.33,x)*smoothstep(.94,1.02,y)*(1.-smoothstep(1.13,1.17,y));
        float turban=smoothstep(1.614,1.642,y);
        float cloth=max(turban,neck*hem*(1.-cuff));
        float weave=sin(vLinenRest.y*800.)*cos(vLinenRest.x*825.)*.019;
        float tone=dot(diffuseColor.rgb,vec3(.30,.56,.14));
        float chest=smoothstep(1.07,1.14,y)*(1.-smoothstep(1.31,1.41,y))*
          (1.-smoothstep(.13,.21,x))*smoothstep(.095,.143,vLinenRest.z);
        // Keep the sculpted folds from the original texture so the robe reads as cloth, not plaster.
        float folds=smoothstep(.04,.80,tone);
        float threads=.035*sin(vLinenRest.y*1400.+sin(vLinenRest.x*90.)*2.)+.02*sin(vLinenRest.x*1300.);
        float shade=.66+.42*folds*(1.-.55*chest)+.03*sin(vLinenRest.z*70.)+weave+threads;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.80,.69)*shade,cloth);`);
    };
    material.customProgramCacheKey=()=>'day-of-atonement-linen-v2';
    mesh.material=material;
  });
}

function cloudTexture() {
  const size=64,pixels=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=(x+.5)/size*2-1,v=(y+.5)/size*2-1;
    const noise=.78+.22*Math.sin(18*u+6*v)*Math.cos(v*19);
    const alpha=255*Math.pow(Math.max(0,1-Math.hypot(u,v)),1.8)*noise;
    const i=(y*size+x)*4;pixels.set([234,215,183,alpha],i);
  }
  const texture=new T.DataTexture(pixels,size,size,T.RGBAFormat);
  texture.minFilter=texture.magFilter=T.LinearFilter;texture.needsUpdate=true;return texture;
}

export function createVeilScene() {
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,phoneScreen.matches ? 1.22 : 1.45));
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.18;
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  canvas.hidden=true;
  const scene=new T.Scene();
  scene.background=new T.Color(0x14100b);
  const camera=new T.PerspectiveCamera(48,1,.06,40);
  scene.add(new T.HemisphereLight(0xffe8c6,0x3d2d22,.63));
  function light(color,intensity,position,distance=8){
    const source=new T.PointLight(color,intensity,distance,2);
    source.position.set(...position);scene.add(source);return source;
  }
  const lamps=light(0xffb665,13,[-1.45,1.8,-4.0],10);
  const beforeVeil=light(0xf8d5a6,7,[1.28,2.21,-7.3],7);
  const archiveLight=light(0xffd6a8,8,[-.75,2.14,-11.65],6.5);
  const rim=light(0xbeb1a0,11,[1.68,2.18,-13.3],8);
  const atlas=cloudTexture();
  const puffs=Array.from({length:19},()=>{
    const sprite=new T.Sprite(new T.SpriteMaterial({map:atlas,transparent:true,opacity:0,depthWrite:false,color:0xe6dbcb}));
    scene.add(sprite);return sprite;
  });
  const censer = new T.Group();
  const bronze = new T.MeshStandardMaterial({color:0x86633c,metalness:.48,roughness:.64});
  const bowl = new T.Mesh(new T.SphereGeometry(.085,16,9,0,Math.PI*2,Math.PI/2,Math.PI/2),bronze);
  const lip = new T.Mesh(new T.TorusGeometry(.083,.009,7,24),bronze);lip.rotation.x=Math.PI/2;
  const coal = new T.Mesh(new T.SphereGeometry(.031,8,5),new T.MeshBasicMaterial({color:0xe49c52}));
  coal.scale.set(1,.4,.9);coal.position.y=-.025;
  censer.add(bowl,lip,coal);scene.add(censer);
  let shot=null, stage, toolbar, actor, roomAsset, figureAsset, roomReady=false, figureReady=false;
  let syncPlayback;
  let clock=0, lastFrame=0, raf=0, held=false, paused=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const readout = {
    linen:['三维示意 · 细麻圣衣','3D illustration · Linen garments'],
    cloud:['教学镜头 · 香炉、内幔与香云','Teaching view · Censer, veil and incense cloud'],
    mercy:['教学镜头 · 施恩座与约柜','Teaching view · Mercy seat and ark'],
  };
  function load(key) {
    roomAsset ??= new GLTFLoader().loadAsync(sceneAsset('assets/holy-place.glb?v=7')).then(({scene:room})=>{
      try{const leaf=goldLeafMaterial(renderer),furnitureGold=goldLeafMaterial(renderer,{scale:[.5,.5],rough:.32,env:1.2,name:'Blender pure furnishing leaf'});
        furnitureGold.envMap=leaf.envMap=warmRoomEnvironment(renderer);leaf.envMapIntensity=.8;leaf.color.set(0xa8844e);
        room.traverse(o=>{if(!o.isMesh)return;
          if(/^(Gold-covered upright board|Veil gold-clad pillar|Longitudinal frame detail|Ceiling edge)/.test(o.name)||/^Board gilding/.test(o.material?.name||''))o.material=leaf;
          else if(/gold|gilding|gilt/i.test((o.material?.name||'')+' '+o.name)&&!/board|veil|ceiling/i.test(o.name))o.material=furnitureGold;
          else if(o.material?.name?.startsWith('Woven veil')){const v=o.material,t=veilMaterial(renderer,v);v.map=t.map;v.normalMap=t.normalMap;if(v.normalScale)v.normalScale.set(.7,.7);v.color?.set(0xffffff);if(v.emissive){v.emissive.set(0x5a4a3a);v.emissiveMap=t.map;v.emissiveIntensity=.55;}v.needsUpdate=true;}});
      }catch(e){console.warn('gold',e);}
      scene.add(room);roomReady=true;wake();
    });
    if (key==='mercy') return Promise.allSettled([roomAsset]);
    figureAsset ??= loadAaronFigure().then(value=>{
      actor=value;scene.add(actor.model);linenMaterial(actor.model);actor.model.visible=false;figureReady=true;wake();
    });
    return Promise.allSettled([roomAsset,figureAsset]);
  }
  function ready(){
    return roomReady && (shot==='mercy'||figureReady);
  }
  function paint(dt) {
    const inner=shot==='mercy'||(shot==='cloud'&&clock>=4);
    lamps.visible=beforeVeil.visible=!inner;
    archiveLight.visible=rim.visible=inner;
    let distance=0, moving=false;
    if(shot==='linen'){
      camera.position.set(1.83,1.68,-6.38);
      camera.lookAt(.38,1.07,-8.65);
      actor.model.position.set(.25,0,-8.74);
      actor.model.rotation.y=-.21;
    } else if(shot==='cloud'&&!inner){
      const fraction=clamp01(clock/3.75);distance=1.28*fraction;moving=clock>0&&clock<3.75;
      camera.position.set(1.49,1.68,-6.30);
      camera.lookAt(.37,1.42,-9.35);
      actor.model.position.set(.47,0,-7.97-distance);
      actor.model.rotation.y=Math.PI;
    } else if(shot==='cloud') {
      const fraction=clamp01((clock-4)/2.4);distance=1.28+fraction*.94;moving=clock>=4&&clock<6.4;
      camera.position.set(1.85,1.78,-10.10);
      camera.lookAt(.03,1.28,-12.32);
      actor.model.position.set(.39,0,-10.21-fraction*.94);
      actor.model.rotation.y=Math.PI;
    } else {
      camera.position.set(1.83,1.3,-10.65);
      camera.lookAt(0,.95,-12.46);
    }
    if(actor){
      actor.model.visible=shot!=='mercy';
      if(actor.model.visible){
        actor.frame(paused||held?0:dt,{moving,distance});
        if(shot==='cloud'&&clock>6.4) actor.gesture({kind:'present',amount:.65*ease(clamp01((clock-6.4)/1.8))});
      }
    }
    censer.visible=shot==='cloud';
    if(censer.visible) {
      const lift=.10*ease(clamp01((clock-6.4)/1.9));
      censer.position.copy(actor.rightHand());
      censer.position.y -= .12-lift*.22;
    }
    const density=shot==='cloud'?ease(clamp01((clock-6.3)/3.0)):0;
    for(const [i,puff] of puffs.entries()){
      const offset=(i*.171+clock*.10)%1;
      puff.visible=density>.001;
      puff.position.set(.20*Math.sin(i*2)+.19*Math.sin(offset*6),.85+offset*.62,-12.35+.30*Math.sin(i*1.7));
      puff.scale.set(.47+offset*.72,.17+offset*.52,1);
      puff.material.opacity=density*Math.sin(offset*Math.PI)*.26;
    }
    renderer.render(scene,camera);
  }
  function render(time) {
    raf=0;
    if(!shot||!stage?.isConnected||document.hidden)return;
    if(ready()){
      if(canvas.hidden){
        canvas.hidden=false;toolbar.hidden=false;
      }
      const width=stage.clientWidth,height=stage.clientHeight;
      if(width&&height){
        if(width!==canvas.clientWidth||height!==canvas.clientHeight||Math.abs(camera.aspect-width/height)>.001){
          renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
        }
        const dt=lastFrame ? Math.min(.065,(time-lastFrame)/1000) : 0;
        if(!paused&&!held)clock=Math.min(11,clock+dt);
        paint(dt);
        if(clock>=11)syncPlayback?.();
      }
    }
    lastFrame=time;
    if(!paused&&!held&&shot==='cloud'&&ready()&&clock<11)wake();
  }
  function wake(){
    if(!raf&&shot&&!document.hidden)raf=requestAnimationFrame(render);
  }
  function hide(){
    shot=null;
    if(raf){cancelAnimationFrame(raf);raf=0;}
    stage=null;
  }
  document.addEventListener('visibilitychange',()=>{lastFrame=0;if(!document.hidden)wake();});
  window.addEventListener('resize',()=>{if(stage){renderer.setSize(stage.clientWidth,stage.clientHeight,false);wake();}});
  return {
    hide,
    hold(value){held=value;lastFrame=0;wake();},
    attach(nextStage,copy,key,tr){
      if(!key){hide();return;}
      if(shot!==key){
        clock=key==='cloud'&&reduced.matches?11:0;
        paused=reduced.matches;lastFrame=0;
      }
      stage=nextStage;shot=key;
      copy.querySelector('p').textContent=tr(readout[key]);
      stage.insertBefore(canvas,copy);
      toolbar=document.createElement('div');toolbar.className='scene-tools';toolbar.hidden=!ready();
      syncPlayback=null;
      if(key==='cloud'){
        const pause=document.createElement('button');pause.type='button';
        const replay=document.createElement('button');replay.type='button';
        function sync(){
          pause.hidden=clock>=11;
          pause.textContent=tr(paused?['播放','Play']:['暂停','Pause']);
          replay.textContent=tr(['重看','Replay']);
        }
        pause.onclick=()=>{paused=!paused;if(!paused&&clock>=11)clock=0;lastFrame=0;sync();wake();};
        replay.onclick=()=>{clock=0;paused=false;lastFrame=0;sync();wake();};
        syncPlayback=sync;sync();toolbar.append(pause,replay);
      }
      copy.append(toolbar);
      canvas.hidden=!ready();
      const caption=copy.querySelector('p');
      if(!ready())caption.textContent=tr(['三维画面正在载入。你可以继续读经和作答。','The 3D scene is loading. You can read and answer while it loads.']);
      load(key).then(()=>{
        if(stage!==nextStage)return;
        caption.textContent=tr(ready()?readout[key]:['三维画面未载入，可以继续看图和作答。','The 3D scene did not load. You can continue with the image and questions.']);
        if(ready())wake();
      });
      wake();
    },
  };
}
