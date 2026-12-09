import './ambience.js?v=2';
import './ui-tidy.js?v=3';
import './loading-screen.js?v=2';
import { bindSceneGestures, bindWalkPad, phoneScreen, sceneAsset } from "./mobile-world.js?v=2";
import { createAaronService } from './aaron-service-chapter.js?v=47';
import { navigationStep } from './player-navigation.js?v=1';
import { createVeilStudy } from './veil-study.js?v=4';
import { createSanctuaryAtmosphere } from './atmosphere.js?v=6';
import { refineInteriorMaterials } from './material-craft.js?v=2';
import * as T from "./vendor/three.module.js";
import { GLTFLoader } from "./vendor/GLTFLoader.js";
import { loadAaron } from "./aaron-walk.js?v=16";
import { contactShadow } from "./ground-shadow.js";
import { postMetal, refineInteriorPosts } from "./scene-craft.js?v=2";

import { addScaleStudy } from "./scale-study.js?v=1";
import { entranceTextile } from "./entrance-textile.js?v=3";
import { goldLeafMaterial, veilMaterial, warmRoomEnvironment } from "./ground-art.js?v=5";
import { characterLook } from "./art-props.js?v=3";
import { lifeLookTarget } from "./character-life.js?v=3";

import { setupNpcEncounters } from './npc-encounters.js?v=60';
import { createRoutine, holyAaronRoute } from './npc-routines.js?v=15';

const el = (id) => document.getElementById(id);
const clamp = T.MathUtils.clamp;
const locations = {
  entry: {
    target: [0, 1.40, -6.15], angle: .018, rise: .075, radius: 6.70, min: 2.8,
    label: "左南 · 右北", title: "从入口望向内幔",
    note: "面向内幔时，左边是南侧金灯台，右边是北侧陈设饼桌。金香坛在内幔前。",
    passage: ["出埃及记 26:31–35", "Exodus 26:31-35"],
  },
  lamp: {
    target: [-1.49, .89, -3.45], angle: 1.43, rise: .17, radius: 3.22, min: 1.85,
    label: "南侧", title: "七盏灯的金灯台",
    note: "从中央通道朝南看，七盏油灯沿帐幕长边排列。放大可见灯盏的卷边、花萼与分枝上的杏花瓣。",
    passage: ["出埃及记 25:31–40", "Exodus 25:31-40"],
  },
  table: {
    target: [1.50, .64, -3.43], angle: -.94, rise: .36, radius: 2.10, min: 1.0,
    label: "北侧", title: "陈设饼桌",
    note: "十二个饼分两行，每行六个。转动视角可以比较桌身的锤痕与桌沿、抬杠受磨后较亮的金面。",
    passage: ["出埃及记 25:23–30 · 利未记 24:5–9", "Exodus 25:23-30; Leviticus 24:5-9"],
  },
  altar: {
    target: [0, .63, -8.22], angle: -.45, rise: .34, radius: 2.48, min: 1.1,
    label: "内幔前", title: "金香坛",
    note: "从侧上方看四个弯曲的坛角和连拱纹。再沿坛身近看包金折角、细锤痕与抬杠。",
    passage: ["出埃及记 30:1–6", "Exodus 30:1-6"],
  },
  veil: {
    target: [0, 2.43, -9.82], angle: .012, rise: .028, radius: 4.95, min: 2.2,
    label: "圣所与至圣所分界", title: "内幔与四柱",
    note: "放大看蓝、紫、朱红纱线如何交织。幔上的基路伯沿用施恩座上相向、低首、展翼的形象。",
    passage: ["出埃及记 26:31–35", "Exodus 26:31-35"],
  },
  inner: {
    inner: true, target: [0, .72, -12.46], angle: -.67, rise: .35, radius: 2.82, min: 2.0,
    label: "内幔后方", title: "约柜与施恩座",
    note: "看约柜在幔后的位置。柜顶是施恩座，两尊基路伯在它两端相向而立，翅膀向上展开。",
    passage: ["出埃及记 25:10–22", "Exodus 25:10-22"],
  },
  ark: {
    inner: true, target: [0, .48, -12.46], angle: -.27, rise: .24, radius: 2.15, min: 1.55,
    label: "柜身", title: "包金柜身与抬杠",
    note: "拖动看柜身包金的接缝、四角的金环和两侧的抬杠。柜内存放法版。",
    passage: ["出埃及记 25:10–16", "Exodus 25:10-16"],
  },
  mercy: {
    inner: true, target: [0, 1.04, -12.46], angle: .24, rise: .22, radius: 1.81, min: 1.15,
    label: "柜顶", title: "施恩座与两尊基路伯",
    note: "拖动查看两尊基路伯的相向姿态、衣褶和层叠羽翼。跪姿及羽翼细节为美术复原。",
    passage: ["出埃及记 25:17–22", "Exodus 25:17-22"],
  },

};
const route = Object.keys(locations).filter((name) => !locations[name].actor);
const routeNames = ["室内全景", "金灯台", "陈设饼桌", "金香坛", "内幔", "至圣所", "柜身与杠", "施恩座"];

function unavailable(message) {
  const status = el("loading");
  status.hidden = false;
  status.replaceChildren(document.createTextNode(message));
  const back = document.createElement("a");
  back.href = "explore.html?v=57#tent";
  back.textContent = "返回主帐入口";
  status.append(back);
}

let renderer;
try {
  renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
} catch (error) {
  unavailable("此浏览器暂时无法开启圣所三维视图。");
  throw error;
}

renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = .99;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const canvas = renderer.domElement;
canvas.style.visibility = "hidden";
canvas.setAttribute("aria-label", "可旋转观察的三维圣所");
el("viewport").append(canvas);

const scene = new T.Scene();
scene.background = new T.Color(0x090704);
const reflectionRoom = new T.Scene();
reflectionRoom.background = new T.Color(0x0b0704);
const reflector = new T.PlaneGeometry(1, 1);
function reflectionPanel(position, size, color, intensity) {
  const material = new T.MeshBasicMaterial({
    color: new T.Color(color).multiplyScalar(intensity),
    side: T.DoubleSide,
    toneMapped: false,
  });
  const panel = new T.Mesh(reflector, material);
  panel.position.set(...position);
  panel.scale.set(...size, 1);
  panel.lookAt(0, 0, 0);
  reflectionRoom.add(panel);
}
for(let i=0;i<7;i++)reflectionPanel([-2.2,1.75,-.8+i*.27],[.06,.14],0xffb463,.9);
const reflectionFilter = new T.PMREMGenerator(renderer);
scene.environment = reflectionFilter.fromScene(reflectionRoom, .075).texture;
scene.environmentIntensity = .37;
reflectionFilter.dispose();
reflectionRoom.children.forEach((panel) => panel.material.dispose());
reflector.dispose();
const ambient = new T.HemisphereLight(0xffdfac, 0x1b1007, .055);
scene.add(ambient);
const coolFill = new T.HemisphereLight(0x8193b4, 0x2a1d12, .16); coolFill.name = 'Cool night fill so dyed colours read'; scene.add(coolFill);
const atmosphere = createSanctuaryAtmosphere(scene, renderer, ambient, entranceTextile());
el("scale-panel").remove();
const scaleStudy = addScaleStudy(el("study-actions"));
scaleStudy.id = "scale-panel";
const lampLightIntensity = 3.7;
const lampLights = Array.from({length:7},(_,i)=>-4.18+i*.245).map((z,i) => {
  const light = new T.PointLight(0xffaa64, lampLightIntensity, 10.5, 2);
  light.position.set(-1.42, 1.76, z);
  if(i===3){light.castShadow=true;light.shadow.mapSize.set(512,512);light.shadow.bias=-.0002;light.shadow.normalBias=.006;}
  scene.add(light);
  return light;
});

const spoutGold = new T.MeshStandardMaterial({ color: 0xd9b25c, metalness: 1, roughness: .32, name: 'Lamp spout gold' });
function animateLampFlames(model) {
  const shells = [];
  const cores = [];
  const center = new T.Vector3();
  const box = new T.Box3();
  model.traverse((object) => {
    if (!object.isMesh) return;
    if (/^Flame_\d+$/.test(object.name)) shells.push(object);
    if (object.name.startsWith("Flame_warm_core")) {
      cores.push({ mesh: object, center: object.getWorldPosition(new T.Vector3()) });
    }
  });

  const flames = shells.map((shell, index) => {
    box.setFromObject(shell).getCenter(center);
    // Anchor both layers at the wick. The exported shell's origin is elsewhere.
    const pivot = new T.Group();
    pivot.position.copy(center);
    pivot.position.y = box.min.y;
    model.worldToLocal(pivot.position);
    model.add(pivot);
    pivot.attach(shell);
    const core = cores.find((candidate) => candidate.center.distanceToSquared(center) < .004);
    if (core) pivot.attach(core.mesh);
    // Ancient oil lamps burn at a pinched spout on the rim, not in the middle like a candle.
    // Add a small spout facing into the room (+x) and move the flame onto it.
    const spout = new T.Mesh(new T.ConeGeometry(.016, .075, 10, 1, true), spoutGold);
    spout.rotation.z = -Math.PI / 2; spout.scale.set(1, 1, .55);
    spout.position.copy(pivot.position).add(new T.Vector3(.052, -.012, 0));
    model.add(spout);
    pivot.position.x += .085; pivot.position.y -= .004;
    return { pivot, phase: index * 2.39, pace: .90 + index * .055, glow: 0, base: .62 };
  });
  const ordered=[...flames].sort((a,b)=>a.pivot.position.z-b.pivot.position.z);
  lampLights.forEach((light,i)=>{if(ordered[i])light.position.copy(ordered[i].pivot.position).add(new T.Vector3(0,.055,0));});
  const lightFlames = lampLights.map((light) => flames.reduce((closest, flame) =>
    !closest || Math.abs(flame.pivot.position.z - light.position.z) <
      Math.abs(closest.pivot.position.z - light.position.z) ? flame : closest, null));

  return (seconds, motion) => {
    for (const flame of flames) {
      const { pivot, phase, pace } = flame;
      const t = seconds * pace;
      const swell = Math.sin(t * 4.1 + phase);
      const flutter = Math.sin(t * 11.7 - phase * .73);
      const height = (.20 * swell + .09 * flutter) * motion;
      const width = (-.13 * swell + .065 * flutter) * motion;
      const k = flame.base ?? 1;
      pivot.scale.set(k * (1 + width), k * (1 + height), k * (1 + width));
      pivot.rotation.x = (.19 * Math.sin(t * 4.7 + phase) + .075 * flutter) * motion;
      pivot.rotation.z = (.12 * Math.sin(t * 3.3 - phase) - .048 * flutter) * motion;
      flame.glow = (.065 * swell + .031 * flutter) * motion;
    }
    lampLights.forEach((light, index) => {
      light.intensity = lampLightIntensity * (1 + (lightFlames[index]?.glow ?? 0));
    });
  };
}

function entranceBackdrop() {
  const backdrop = new T.Group();
  const cloth = new T.PlaneGeometry(4.93, 4.76, 110, 32);
  const positions = cloth.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const t = (positions.getY(i) + 2.38) / 4.76;
    positions.setZ(i, (.047 + .019 * t) * Math.sin(x * 16.3 + t * .21) + .018 * Math.sin(x * 27.6));
  }
  cloth.computeVertexNormals();
  const fabric = new T.Mesh(cloth, new T.MeshStandardMaterial({
    map: entranceTextile(), color: 0xb49b82, side: T.DoubleSide, roughness: .91,
  }));
  fabric.position.set(0, 2.43, .055);
  fabric.receiveShadow = true;
  backdrop.add(fabric);
  const pillarMaterial = postMetal();
  const baseMaterial = postMetal("bronze");
  const pillar = new T.CylinderGeometry(.120, .120, 4.74, 40);
  const socket = new T.CylinderGeometry(.222, .23, .20, 40);
  for (const x of [-2.42, -1.21, 0, 1.21, 2.42]) {
    const post = new T.Mesh(pillar, pillarMaterial);
    const foot = new T.Mesh(socket, baseMaterial);
    post.position.set(x, 2.38, -.045);
    foot.position.set(x, .085, -.045);
    backdrop.add(post, foot);
  }
  backdrop.visible = false;
  return backdrop;
}
const entryScreen = entranceBackdrop();
scene.add(entryScreen);

const camera = new T.PerspectiveCamera(50, 1, .045, 60);
const controls = [...document.querySelectorAll("[data-view]")];
const target = new T.Vector3();
const renderedTarget = new T.Vector3();
const nextPosition = new T.Vector3();
const nextTarget = new T.Vector3();
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let active = locations.entry;
const veilStudy=createVeilStudy({scene,controlsHost:el('study-actions'),onCloseup:()=>{radius=2.65;rise=.025;angle=.04;}});

let angle = active.angle, rise = active.rise, radius = active.radius;
let ready = false;
function setHint(){
  const hints = playerMode
    ? ['↑↓ 前后走 · ←→ 转身 · 拖动看四周 · E 交谈','按住方向键移动 · 拖动场景转向']
    : ['拖动观察器具 · 返回玩家步行可交谈','拖动旋转 · 双指缩放'];
  el('hint').textContent=hints[phoneScreen.matches ? 1 : 0];
}
let jumpCamera = true;
let actor;
const aaronRoutine=createRoutine(holyAaronRoute,.38);
let actorPromise;
let npcEncounters, aaronService, servicePose;
let playerMode=true;
const walker={position:new T.Vector3(0,1.62,-.55),yaw:0,pitch:-.015};
const keys=new Set();
const movement={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
function enterPlayer(){
 if(active.inner)view('entry');
 npcEncounters?.close();playerMode=true;resetInput();entryScreen.visible=true;
 el('player-walk').setAttribute('aria-pressed','true');el('object-study').setAttribute('aria-pressed','false');
 el('interior-pad').hidden=false;document.querySelector('.zoom').hidden=true;
 el('place-title').textContent='玩家探索 · 圣所';el('place-note').textContent='你保持自己的视角。走近亚伦，点击人物或按 E 交谈和领取任务。';
 setHint();
 el('study-actions').hidden=false;
 el('room-title').textContent='走进圣所';
}
function enterStudy(){playerMode=false;resetInput();npcEncounters?.close();el('player-walk').setAttribute('aria-pressed','false');el('object-study').setAttribute('aria-pressed','true');el('interior-pad').hidden=true;document.querySelector('.zoom').hidden=false;setHint();}
async function startService(placePlayer=false){
 if (!aaronService || aaronService.active()) return;
 const launch = el('aaron-service-launch');
 launch.disabled = true;
 const loaded = await prepareActor();
 launch.disabled = false;
 if (!loaded) {
   const error = el('aaron-service-status');
   error.textContent = document.documentElement.dataset.language==='en'
     ? 'Aaron could not load. Select the task again to retry.'
     : '亚伦暂时无法载入。再次点击任务即可重试。';
   error.hidden = false;
   return;
 }
 el('aaron-service-status').hidden = true;
 if(placePlayer){walker.position.set(-.24,1.62,-3.12);walker.yaw=0;walker.pitch=-.015;}
 aaronService.start();
}
el('aaron-service-launch').onclick=()=>startService(true);
async function prepareActor(){
 if(actor)return actor;
 if(!actorPromise)actorPromise=loadAaron(scene,()=>servicePose ?? aaronRoutine.state).then(loaded=>{actor=loaded;actor.pose(0);actor.group.visible=true;return actor;}).catch(error=>{console.warn('Aaron NPC could not load',error);return null;}).finally(()=>{actorPromise=null;});
 return actorPromise;
}
el('player-walk').onclick=enterPlayer;
el('object-study').onclick=()=>view('entry');
window.addEventListener('keydown',event=>{if(playerMode&&movement[event.code]){keys.add(event.code);event.preventDefault();}});
window.addEventListener('keyup',event=>keys.delete(event.code));
const walkPad=bindWalkPad(el('interior-pad'),()=>ready&&playerMode&&!npcEncounters?.busy()&&!aaronService?.blocksInput());
function resetInput(){
  keys.clear();
  walkPad.reset();
  resetGestures();
}
window.addEventListener('blur',resetInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInput();});
function clearPlayer(x,z){
 if(x< -2.12||x>2.12||z< -9.22||z>-.20)return false;
 if(npcEncounters?.blocks(x,z))return false;
 return ![[1.1,1.95,-4.12,-2.72],[-1.98,-1.05,-4.35,-2.52],[-.43,.43,-8.67,-7.72]].some(([left,right,back,front])=>x>left&&x<right&&z>back&&z<front);
}
function movePlayer(dt){
 if(npcEncounters?.busy()||aaronService?.blocksInput())return;
 const activeKeys=new Set([...keys].map(key=>movement[key]).concat([...walkPad.directions()]));
 const step=navigationStep(walker.yaw,activeKeys,dt,1.8);walker.yaw=step.yaw;
 const p=walker.position,x=p.x+step.dx,z=p.z+step.dz;
 if(clearPlayer(x,p.z))p.x=x;if(clearPlayer(p.x,z))p.z=z;
}
function view(name, remember = true) {
  if(name==='aaron'){name='entry';}
  enterStudy();
  jumpCamera = !ready || Boolean(active.inner) !== Boolean(locations[name].inner)
    || Boolean(active.actor) !== Boolean(locations[name].actor);
  active = locations[name];
  veilStudy.setView(name);

  target.set(...active.target);
  ({ angle, rise, radius } = active);
  el("orientation").textContent = active.label;
  el("place-title").textContent = active.title;
  el("place-note").textContent = active.note;
  el("passage").textContent = active.passage[0] + " ↗";
  el("passage").href = "https://www.biblegateway.com/passage/?version=NIV&search=" + encodeURIComponent(active.passage[1]);
  const behind = Boolean(active.inner);
  el("room-label").textContent = behind ? "THE TABERNACLE · MOST HOLY PLACE" : "THE TABERNACLE · HOLY PLACE";
  el("room-title").textContent = behind ? "观察至圣所" : "观察圣所";
  el("holy-views").hidden = behind || Boolean(active.actor);
  el("inner-views").hidden = !behind;
  el("study-actions").hidden = Boolean(active.actor);
  el("scale-panel").hidden = behind;
  entryScreen.visible = Boolean(active.actor);
  if (actor) actor.group.visible = !active.inner;
  controls.forEach((button) => button.setAttribute("aria-pressed", button.dataset.view === name));
  const index = route.indexOf(name);
  el("route-count").textContent = active.actor ? "角色观察" : `室内参观 ${index + 1} / ${route.length}`;
  const prev = el("interior-prev");
  const next = el("interior-next");
  if (active.actor) {
    prev.href = "#entry";
    prev.textContent = "← 返回室内全景";
    next.href = "main-tent.html?v=63#priest";
    next.textContent = "查看亚伦圣服 →";
  } else {
    prev.href = index === 0 ? "explore.html?v=57#tent" : "#" + route[index - 1];
    prev.textContent = index === 0 ? "← 主帐入口" : "← " + routeNames[index - 1];
    next.href = index === route.length - 1 ? "main-tent.html?v=63#priest" : "#" + route[index + 1];
    next.textContent = index === route.length - 1 ? "查看大祭司 →" : routeNames[index + 1] + " →";
  }
  if (remember && location.hash !== "#" + name) history.replaceState(null, "", "#" + name);
}
for (const button of controls) button.onclick = () => view(button.dataset.view);
for (const id of ["interior-prev", "interior-next"]) {
  el(id).onclick = (event) => {
    const href = event.currentTarget.getAttribute("href");
    if (!href.startsWith("#") || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    view(href.slice(1));
  };
}
window.addEventListener("hashchange", () => {
  const name = location.hash.slice(1);
  if (!ready) return;
  if (name==='service') startService(true);
  else if (Object.hasOwn(locations, name)) {aaronService?.exit();view(name, false);}
});
function zoom(factor) { radius = clamp(radius * factor, active.min, active.radius * 1.22); }
el("closer").onclick = () => zoom(.85);
el("farther").onclick = () => zoom(1.18);
const resetGestures=bindSceneGestures(canvas,{
  accept:()=>ready&&!npcEncounters?.busy()&&!aaronService?.blocksInput(),
  canZoom:()=>!playerMode,
  drag(dx,dy){
    if(playerMode){
      walker.yaw+=dx*.004;
      walker.pitch=clamp(walker.pitch-dy*.0035,-1.05,1.05);
    }else{
      angle=clamp(angle-dx*.005,active.angle-.86,active.angle+.86);
      rise=clamp(rise+dy*.005,-.10,.92);
    }
  },
  zoom,
});
canvas.addEventListener("wheel", (event) => {
  event.preventDefault();
  if (ready && !playerMode) zoom(Math.exp(clamp(event.deltaY, -150, 150) * .0018));
}, { passive: false });

function resize() {
  const { clientWidth, clientHeight } = el("viewport");
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,phoneScreen.matches ? 1.22 : 1.65));
  renderer.setSize(clientWidth, clientHeight, false);
  camera.aspect = clientWidth / Math.max(1, clientHeight);
  camera.fov = clamp(T.MathUtils.radToDeg(2 * Math.atan(Math.tan(T.MathUtils.degToRad(25)) * 1.42 / camera.aspect)), 45, 82);
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
phoneScreen.addEventListener("change",()=>{resetInput();setHint();});
resize();

async function load() {
  const model = await new GLTFLoader().loadAsync(sceneAsset("assets/holy-place.glb?v=7"));
  model.scene.traverse((object) => {
    if (!object.isMesh) return;
    if (/^(Earth_floor|Inner_earth_floor)/.test(object.name) && object.material.map) {
      const positions = object.geometry.attributes.position;
      const uv = new Float32Array(positions.count * 2);
      for (let i = 0; i < positions.count; i++) {
        uv[2 * i] = positions.getX(i) * .65;
        uv[2 * i + 1] = positions.getZ(i) * .65;
      }
      object.geometry.setAttribute("uv", new T.BufferAttribute(uv, 2));
      const map = object.material.map;
      map.wrapS = map.wrapT = T.RepeatWrapping;
      map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      map.needsUpdate = true;
    }
    object.castShadow = !object.name.startsWith("Flame") && !object.name.startsWith("Fine_linen");
    object.receiveShadow = true;
  });
  scene.add(model.scene);
  refineInteriorPosts(model.scene);
  refineInteriorMaterials(model.scene);
  veilStudy.refine(model.scene);
  characterLook({ scene, camera });
  {
    const leaf = goldLeafMaterial(renderer, { rough: .45, env: 1.55, name: 'Blender wall leaf' }); leaf.color.set(0xd9b06a); leaf.metalness = .9;
    const furnitureGold = goldLeafMaterial(renderer, { scale: [.5, .5], rough: .32, env: 1.2, name: 'Blender pure furnishing leaf' });
    furnitureGold.envMap = leaf.envMap = warmRoomEnvironment(renderer); leaf.envMapIntensity = 1.6;
    model.scene.traverse((o) => {
      if (!o.isMesh) return;
      if (/^(Gold-covered upright board|Veil gold-clad pillar|Longitudinal frame detail|Ceiling edge)/.test(o.name) || /^Board gilding/.test(o.material?.name || '')) o.material = leaf;
      else if (/gold|gilding|gilt/i.test((o.material?.name || '') + ' ' + o.name) && !/board|veil|ceiling/i.test(o.name)) o.material = furnitureGold;
      else if (o.material?.name?.startsWith('Woven veil')) { const v = o.material; const t = veilMaterial(renderer, v); v.map = t.map; v.normalMap = t.normalMap; if (v.normalScale) v.normalScale.set(.7, .7); v.color?.set(0xffffff); v.needsUpdate = true; }
    });
  }
  const updateLampFlames = animateLampFlames(model.scene);
  const footprints = [
    [-1.49, -3.45, .70, .70, .88],
    [0, -8.22, .80, .80, .86],
    [0, -12.46, 1.72, 1.00, .49],
  ];
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      footprints.push([1.50 + x * .199, -3.43 + z * .409, .25, .26, .95]);
      footprints.push([x * .524, -12.46 + z * .304, .34, .33, .81]);
    }
  }
  for (const [x, z, width, depth, opacity] of footprints) {
    const shadow = contactShadow(width, depth, opacity);
    shadow.position.set(x, -.003, z);
    scene.add(shadow);
  }
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  npcEncounters=setupNpcEncounters({
    scene,canvas,camera,area:'holy',player:()=>walker.position,isPlaying:()=>playerMode,
    getAaron:()=>actor,getAaronActivity:()=>aaronRoutine.state.label,floor:()=>-.018,
    startAaronService:()=>startService(),isStoryActive:()=>!!aaronService?.active(),
  });
  aaronService=createAaronService({
    scene,canvas,camera,player:()=>walker.position,actor:()=>actor,
    routine:()=>aaronRoutine.state,enterPlayer,
    face(x,z){walker.yaw=Math.atan2(x-walker.position.x,walker.position.z-z);walker.pitch=-.16;},
  });
  el('aaron-service-launch').disabled=false;
  prepareActor();
  const initialView=location.hash.slice(1);
  view(Object.hasOwn(locations,initialView)&&initialView!=='aaron'?initialView:'entry',false);
  ready=true;el('loading').hidden=true;canvas.style.visibility='visible';document.querySelector('.interior-route').hidden=false;
  [...controls,el('closer'),el('farther')].forEach(button=>{button.disabled=false;});
  if(!initialView||initialView==='entry'||initialView==='aaron'||initialView==='service')enterPlayer();
  if(initialView==='service')startService(true);
  let veilTexture;model.scene.traverse(o=>{if(o.isMesh&&o.material?.name?.startsWith('Woven veil'))veilTexture=o.material.map;});
  atmosphere.reveal(initialView==='entry'||!initialView?null:veilTexture,Boolean(active.inner));

  let previousTime;
  renderer.setAnimationLoop((time) => {
    lifeLookTarget.copy(camera.position);
    const elapsed = previousTime === undefined ? 0 : Math.min(65, time - previousTime);
    updateLampFlames(time / 1000, reducedMotion.matches ? 0 : 1);
    servicePose = aaronService.frame(elapsed/1000);
    const night = aaronService.night();
    atmosphere.frame(elapsed / 1000, time / 1000, Boolean(active.inner), {
      evening:!!servicePose || night, smoke:servicePose?.smoke ?? 1,
    });
    for(const light of lampLights) light.intensity *= servicePose?.lamps ?? (night?.91:1);
    lampLights.forEach(light=>{light.visible=!active.inner;});
    if(actor){
      aaronRoutine.frame(elapsed/1000,{
        paused:!!servicePose || aaronService.blocksInput() || npcEncounters?.holding('aaron'),
        player:walker.position,heading:servicePose ? undefined : actor.group.rotation.y,
      });
      actor.pose(aaronRoutine.state.time);
      if (servicePose) {
        if (servicePose.gesture > 0) actor.dailyTask(servicePose.gesture);
      } else if (!aaronRoutine.state.moving && !aaronService.blocksInput() && npcEncounters?.speaker()!=='aaron') {
        actor.dailyTask(.25+.10*Math.sin(aaronRoutine.state.time*1.4));
      }
      actor.group.visible=playerMode||!active.inner;
      if((servicePose||aaronRoutine.state.moving)&&Math.floor(time/250)!==Math.floor((previousTime??time)/250))renderer.shadowMap.needsUpdate=true;
    }
    npcEncounters?.frame(elapsed/1000);
    if(playerMode){
      movePlayer(elapsed/1000);camera.position.copy(walker.position);
      const flat=Math.cos(walker.pitch);
      camera.lookAt(walker.position.clone().add(new T.Vector3(Math.sin(walker.yaw)*flat,Math.sin(walker.pitch),-Math.cos(walker.yaw)*flat)));
      npcEncounters?.frameCamera();aaronService.frameCamera(servicePose);previousTime=time;renderer.render(scene,camera);return;
    }
    nextTarget.copy(target);
    let eyeAngle = angle;
    let eyeRadius = radius;
    let eyeRise = rise;
    const flat = eyeRadius * Math.cos(eyeRise);
    nextPosition.set(clamp(nextTarget.x + flat * Math.sin(eyeAngle), -2.38, 2.38),
      clamp(nextTarget.y + eyeRadius * Math.sin(eyeRise), .26, 4.58),
      clamp(nextTarget.z + flat * Math.cos(eyeAngle), active.inner ? -14.68 : -9.48,
        active.inner ? -10.14 : active.actor ? -.15 : 1.45));
    const blend = jumpCamera || reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed / 62);
    camera.position.lerp(nextPosition, blend);
    renderedTarget.lerp(nextTarget, blend);
    camera.lookAt(renderedTarget);
    jumpCamera = false;
    previousTime = time;
    renderer.render(scene, camera);
  });
}
load().catch((error) => {
  console.error(error);
  unavailable("圣所模型暂时无法加载。刷新页面可以重试。");
});

import { mountJourneyHud } from './journey-hud.js?v=37';
try { mountJourneyHud(); } catch (error) { console.warn('Journey map unavailable', error); }
