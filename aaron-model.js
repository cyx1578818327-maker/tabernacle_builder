import * as T from './vendor/three.module.js';
import {loadAaronFigure} from './aaron-motion.js?v=2';
import {RGBELoader} from './sky-loader.js';
const host=document.getElementById('model-stage'),status=document.getElementById('model-loading');
let renderer;try{renderer=new T.WebGLRenderer({antialias:true});}catch(error){status.textContent='此浏览器暂时无法开启三维视图。';throw error;}renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;host.prepend(renderer.domElement);
const scene=new T.Scene();scene.background=new T.Color(0xe9e3d6);scene.fog=new T.Fog(0xe9e3d6,9,25);
const camera=new T.PerspectiveCamera(34,1,.03,35),target=new T.Vector3(0,.88,0),aim=target.clone();let angle=-.32,rise=.08,radius=4.4,auto=false,pointer;
scene.add(new T.HemisphereLight(0xfff4df,0x77664e,1.6));
function lamp(pos,power){const l=new T.DirectionalLight(0xffead0,power);l.position.set(...pos);scene.add(l);return l;}
const key=lamp([3,5,4],2.7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-2,right:2,top:2.5,bottom:-1,near:.1,far:15});key.shadow.normalBias=.008;lamp([-3,2,-2],1.3);
new RGBELoader().load('assets/sky.hdr',map=>{map.mapping=T.EquirectangularReflectionMapping;scene.environment=map;scene.environmentIntensity=.25;});
const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0xd8cebb,roughness:.93}));floor.rotation.x=-Math.PI/2;floor.position.y=-.008;floor.receiveShadow=true;scene.add(floor);
function resize(){renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();}window.addEventListener('resize',resize);resize();
const buttons=[...document.querySelectorAll('[data-view]')];buttons.forEach(b=>b.onclick=()=>{const view=b.dataset.view;auto=false;document.getElementById('auto-turn').setAttribute('aria-pressed','false');angle=view==='side'?Math.PI/2:view==='back'?Math.PI:0;radius=view==='face'?1.15:view==='breastplate'?1.45:4.2;rise=view==='face'?.03:.08;target.set(0,view==='face'?1.60:view==='breastplate'?1.23:.88,0);buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});
const requestedView=new URL(location.href).searchParams.get('view');if(['front','side','back','face','breastplate'].includes(requestedView))buttons.find(b=>b.dataset.view===requestedView)?.click();
document.getElementById('auto-turn').onclick=e=>{auto=!auto;e.currentTarget.setAttribute('aria-pressed',String(auto));};
const canvas=renderer.domElement,touches=new Map();let pinch=0;canvas.tabIndex=0;canvas.setAttribute('aria-label','亚伦可旋转三维模型');
function pinchDistance(){const points=[...touches.values()];return points.length>1?Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y):0;}
canvas.onpointerdown=e=>{touches.set(e.pointerId,{x:e.clientX,y:e.clientY});pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);pinch=pinchDistance();};
canvas.onpointermove=e=>{if(!touches.has(e.pointerId))return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size>1){const distance=pinchDistance();if(pinch>0&&distance>0)radius=T.MathUtils.clamp(radius*pinch/distance,.55,5.3);pinch=distance;return;}if(pointer?.id!==e.pointerId)return;angle-=(e.clientX-pointer.x)*.007;rise=T.MathUtils.clamp(rise+(e.clientY-pointer.y)*.004,-.35,.70);pointer.x=e.clientX;pointer.y=e.clientY;};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{touches.delete(e.pointerId);pinch=0;const first=[...touches.entries()][0];pointer=first?{id:first[0],...first[1]}:null;};
canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')angle-=.12;if(e.key==='ArrowRight')angle+=.12;if(e.key==='ArrowUp')rise=Math.min(.7,rise+.06);if(e.key==='ArrowDown')rise=Math.max(-.35,rise-.06);if(e.key==='+'||e.key==='=')radius=Math.max(.55,radius*.9);if(e.key==='-')radius=Math.min(5.3,radius*1.1);}};
canvas.addEventListener('wheel',e=>{e.preventDefault();radius=T.MathUtils.clamp(radius*Math.exp(e.deltaY*.001),.55,5.3);},{passive:false});
let actor,distance=0,walking=true,paused=false,speed=1;
const motionButtons=[...document.querySelectorAll('[data-motion]')],pauseButton=document.getElementById('pause-motion');
function selectMotion(mode){walking=mode==='walk';motionButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.motion===mode)));}
motionButtons.forEach(b=>b.onclick=()=>selectMotion(b.dataset.motion));
pauseButton.onclick=()=>{paused=!paused;pauseButton.setAttribute('aria-pressed',String(paused));pauseButton.textContent=paused?'继续播放':'暂停动画';};
document.getElementById('walk-speed').oninput=e=>{speed=Number(e.target.value);document.getElementById('speed-value').textContent=speed.toFixed(2)+'×';};
try{actor=await loadAaronFigure();scene.add(actor.model);status.hidden=true;document.querySelectorAll('.motion-controls button,.motion-controls input').forEach(e=>e.disabled=false);}catch(error){status.textContent='亚伦模型暂时无法加载，请刷新重试。';console.error(error);}
let previous;const reduced=matchMedia('(prefers-reduced-motion:reduce)');if(reduced.matches)selectMotion('idle');renderer.setAnimationLoop(time=>{const dt=previous===undefined||document.hidden?0:Math.min(.05,(time-previous)/1000);previous=time;if(actor){if(!paused&&walking)distance+=dt*.45*speed;actor.frame(dt*speed,{moving:walking,distance,paused});}if(auto&&!reduced.matches)angle+=dt*.20;aim.lerp(target,.12);camera.position.set(aim.x+Math.sin(angle)*radius*Math.cos(rise),aim.y+Math.sin(rise)*radius,aim.z+Math.cos(angle)*radius*Math.cos(rise));camera.lookAt(aim);renderer.render(scene,camera);});
