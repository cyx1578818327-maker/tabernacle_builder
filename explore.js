import './ambience.js?v=2';
import './ui-tidy.js?v=3';
import './loading-screen.js?v=2';
import { bindSceneGestures, bindWalkPad, phoneScreen, sceneAsset } from "./mobile-world.js?v=2";
import {createFamilyChapter} from './family-chapter.js?v=38';
import {createFamilyCamp} from './family-camp.js?v=1';
import {FAMILY_KEY,restoreFamily} from './family-state.js?v=1';
import {createEthanCamp} from './ethan-camp.js?v=3';
import {createEthanChapter} from './ethan-chapter.js?v=18';
import {ETHAN_KEY,restoreEthan} from './ethan-state.js?v=1';
import {WEAVER_KEY,restoreWeaver} from './weaver-state.js?v=2';
import {createWeaverWorkshop} from './weaver-workshop.js?v=2';
import {createWeaverChapter} from './weaver-chapter.js?v=17';
import {refineWovenTextiles} from './woven-textiles.js?v=2';
import { createNayaCamp } from './naya-camp.js?v=2';
import { createNayaChapter } from './naya-chapter.js?v=46';
import { NAYA_CHAPTER_KEY, restoreChapter } from './naya-chapter-state.js?v=1';
import { navigationStep } from './player-navigation.js?v=1';
import { walkBounds, isWalkable } from './camp-layout.js?v=1';
import { createDesertAtmosphere } from './atmosphere.js?v=5';
import { crafted, craftFrame, setClothSun, refineCoverMaterials, addAltarAsh } from './material-craft.js?v=2';
import * as T from "./vendor/three.module.js";
import { GLTFLoader } from "./vendor/GLTFLoader.js";
import { RGBELoader } from './sky-loader.js';
import { contactShadow } from "./ground-shadow.js";
import { groundMaterial, screenMaterial } from './ground-art.js?v=5';
import { addBlenderAltar, upgradeCampTents, addFlora, characterLook, addCampLife } from './art-props.js?v=3';
import { entranceTextile } from "./entrance-textile.js?v=3";
import { hammeredCopper } from "./offering-materials.js";
import { refineCourtyardFabric } from "./courtyard-fabric.js?v=4";
import { postMetal, postUV, courtyardPostDetails, refineAltarHorns, addGravel } from "./scene-craft.js?v=3";
import { createDaylight } from "./daylight.js?v=3";
import { addScaleStudy } from "./scale-study.js?v=1";
import { sceneSound, unlockSound } from "./offering-audio.js";

import { refineBasin, basinWater, smallerNearbyRocks } from './courtyard-refinement.js?v=4';
import { setupNpcEncounters } from './npc-encounters.js?v=57';
import { addSkyDome, addDistantCamp } from './scene-polish.js?v=2';

const el = (id) => document.getElementById(id);
const V = (...xyz) => new T.Vector3(...xyz);
const places = {
  guide: { title: "利未少年 · 以连", note: "与以连交谈，听听他在院门接待来访者的见闻，领取观察会幕的任务。", target: [-2.3,.86,21.3], angle: .22, rise: .06, radius: 3.1 },
  overview: { title: "外院全景", note: "从院门沿中轴看向铜坛、铜盆和主帐。", target: [0, .8, 0], angle: -.61, rise: .54, radius: 79 },
  gate: { title: "外院入口", note: "沿院门近看帷幕的卷边、挂绳与银钩。", target: [0, 1.2, 24.8], angle: -.69, rise: .26, radius: 15 },
  altar: { title: "铜祭坛", note: "从上方查看四角、铜网与两侧的抬杠。", target: [0, .8, 15], angle: -.8, rise: .42, radius: 6.7 },
  basin: { title: "铜盆", note: "近看厚实盆沿、锤打铜面与承托盆身的铜底座。底座的具体造型为美术复原。", target: [0, .75, 4], angle: -.62, rise: .37, radius: 5.5 },
  fence: { title: "外院柱子与细麻幔子", note: "转动近看锻打铜柱、银柱帽、铜座和细麻织纹，再查看收边、挂钩与绳结。柱径和连接工艺采用美术复原。", target: [12.5, 1.27, 17.35], angle: -1.21, rise: .035, radius: 4.15 },
  posts: { title: "包金柱与铜柱座", note: "近看包金接缝、细锤痕、铜柱座的压边和落地处的暗部。柱径与包金工艺按视觉复原处理。", target: [-1.30, 1.02, -2.08], angle: -.59, rise: .16, radius: 2.8 },
  tent: { title: "主帐覆盖", note: "沿帐口看深棕皮盖、染红皮层、毛织层和细麻内衬的错层边缘。", target: [-.50, 2.62, -6.75], angle: -.61, rise: .17, radius: 15.8 },
};
const layerNotes = [
  places.tent.note,
  "移开深棕外皮，查看染红皮层厚实的折边和两道缝线。",
  "再移开染红皮层，沿边缘查看毛织层的粗纱、短纤维和垂坠。",
  "移开三层外覆后，查看最内侧细麻的细织纹和轻薄收边。",
];
const coverDetail = { target: [-1.42, 3.45, -2.68], angle: -.64, rise: .19, radius: 6.35 };
const guideStops = [
  {
    place: "gate", title: "从院门看向主帐",
    note: "沿着外院中轴往里看，找出铜坛、铜盆和主帐依次在哪里。",
    view: { target: [0, 1.3, 6.5], angle: -.19, rise: .28, radius: 25 },
  },
  {
    place: "altar", title: "绕看铜坛",
    note: "拖动画面转到铜坛侧上方，找一找四角、坛内的铜网和两侧的抬杠。",
  },
  {
    place: "basin", title: "铜盆在两者之间",
    note: "以铜盆为中心，朝院门方向找铜坛，再朝另一侧找主帐。",
    view: { target: [0, 1.1, 5.0], angle: -1.26, rise: .29, radius: 26 },
  },
  {
    place: "tent", title: "站在主帐入口",
    note: "先数一数门前的柱子，再用下方按钮逐层查看覆盖，比较各层的颜色和边缘。",
  },
];
const placeButtons = [...document.querySelectorAll("[data-place]")];
const layerButtons = [...document.querySelectorAll("[data-layer]")];
const routeItems = [...document.querySelectorAll(".guide-track li")];
const welcome = el("guide-welcome");
const introKey = "tabernacle-explore-intro-v1";

let renderer;
try {
  renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
} catch (error) {
  unavailable("此浏览器暂时无法开启三维视图。");
  throw error;
}

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.09;
el("viewport").append(renderer.domElement);
const canvas = renderer.domElement;
canvas.style.visibility = "hidden";
canvas.setAttribute("aria-label", "拖动转向的三维会幕场景");

const scene = new T.Scene();
scene.background = new T.Color("#b4c2c7");
scene.fog = new T.FogExp2("#c4b8a3", .0040);
const camera = new T.PerspectiveCamera(43, 1, .08, 420);
const ambient = new T.HemisphereLight(0xd8e5ef, 0x9a7250, .82);
scene.add(ambient);
const sun = new T.DirectionalLight(0xffe1bc, 2.75);
sun.position.set(-30, 27, 21);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(phoneScreen.matches ? 1536 : 3072);
Object.assign(sun.shadow.camera, { left: -33, right: 33, top: 36, bottom: -36, near: 1, far: 100 });
sun.shadow.normalBias = .035;
sun.shadow.bias = -.00025;
sun.shadow.autoUpdate = false;
scene.add(sun, sun.target);
scene.environmentIntensity = .48;
const daylight = createDaylight({ scene, renderer, sun, ambient });
const atmosphere = createDesertAtmosphere(scene, renderer, camera, sun);
const skyDome = addSkyDome(scene, camera);
new RGBELoader().load("assets/sky.hdr", (sky) => {
  sky.mapping = T.EquirectangularReflectionMapping;
  scene.environment = sky;
}, undefined, () => {});

function unavailable(message) {
  const status = el("loading");
  status.hidden = false;
  status.replaceChildren(document.createTextNode(message));
  const link = document.createElement("a");
  link.href = "main-tent.html?v=59";
  link.textContent = "查看会幕全图 →";
  status.append(link);
}

const assets = "assets/explore/";
const textureLoader = new T.TextureLoader();
async function texture(name, color) {
  const result = await textureLoader.loadAsync(assets + name + ".jpg");
  result.flipY = false;
  result.wrapS = result.wrapT = T.RepeatWrapping;
  result.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace;
  result.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return result;
}
function materials(maps) {
  const [linenNormal, gravel, gravelNormal] = maps;
  linenNormal.repeat.set(1.3, 3);
  const weave = entranceTextile();
  const palettes = [
    ["T02", { color: 0xe1d4b9, normalMap: linenNormal, roughness: .95 }],
    ["T05", { map: weave, normalMap: linenNormal, roughness: .89 }],
    ["T03", { color: 0xbfa17b, roughness: .89 }],
    ["T04", { color: 0xbe9665, roughness: .89 }],
    ["M01", { color: 0xc99c50, metalness: .83, roughness: .42 }],
    ["M02", { color: 0xaf6c3c, metalness: .80, roughness: .35 }],
    ["M03", { color: 0xc6c8c8, metalness: .86, roughness: .35 }],
    ["W02", { color: 0x815839, roughness: .81 }],
    ["E03", { color: 0x507588, metalness: .43, roughness: .24 }],
    ["E04", { color: 0xd1b390, map: gravel, normalMap: gravelNormal, normalScale: new T.Vector2(.40, .40), roughness: .97 }],
    ["E05", { color: 0x8d7b66, roughness: 1 }],
    ["Burnished", { color: 0x775338, roughness: .82 }],
    ["Red_hide", { color: 0x934530, roughness: .86 }],
    ["Dark_woven", { color: 0x6d5d45, roughness: .94 }],
    ["Linen_binding", { color: 0xc8b894, roughness: .93 }],
    ["Courtyard_linen", { color: 0xb9a685, roughness: .94 }],
    ["Gate_woven", { color: 0x70534a, roughness: .94 }],
    ["Spun_linen", { color: 0xc2a579, roughness: .94 }],
    ["Chalk", { color: 0xb6a18b, roughness: .97 }],
    ["Dark_desert", { color: 0x82705e, roughness: .96 }],
    ["Muted_ironstone", { color: 0x9d745a, roughness: .96 }],
  ];
  return palettes.map(([prefix, params]) => [prefix, new T.MeshStandardMaterial({ side: T.DoubleSide, ...params })]);
}

const orbit = { target: V(0, .8, 0), angle: -.61, rise: .54, radius: 79 };
const walker = { position: V(0, 1.67, 22.8), yaw: 0, pitch: .035 };
const covers = Array.from({ length: 4 }, () => []);
let mode = "orbit";
let place = "overview";
let ready = false;
let npcEncounters;
let guideStep = null;
let inspectingCover = false;
let inspectingFence = false;
const clamp = T.MathUtils.clamp;
let terrainHeight;
let blenderAltar, campLife, campLifeClock;
let nayaCamp,nayaChapter,weaverWorkshop,weaverChapter,ethanCamp,ethanChapter,familyCamp,familyChapter;
addScaleStudy(el("explorer"));
function setLayers(index) {
  covers.forEach((meshes, i) => meshes.forEach((mesh) => { mesh.visible = i >= index; }));
  layerButtons.forEach((button) => button.setAttribute("aria-pressed", Number(button.dataset.layer) === index));
  if (place === "tent") el("place-note").textContent = layerNotes[index];
  sun.shadow.needsUpdate = true;
}
function updateControls() {
  const guided = guideStep !== null;
  const watching = false;
  el("explorer").dataset.guided = guided;
  el("explorer").dataset.actor = watching;
  el("guide-route").hidden = !guided;
  el("guide-actions").hidden = !guided;
  el("open-guide").hidden = guided || watching;
  el("courtyard-walk").hidden = true;
  el("holy-link").hidden = guided || mode !== "orbit" || place !== "tent";
  el("orbit").setAttribute("aria-pressed", mode === "orbit");
  el("walk").setAttribute("aria-pressed", mode === "walk");
  el("walk-pad").hidden = mode !== "walk";
  el("zoom").hidden = mode === "walk";
  el("layers").hidden = place !== "tent" || mode !== "orbit";
  el("fence-detail").hidden = place !== "fence" || mode !== "orbit";
  const hints = mode === "walk"
    ? ["↑↓ / W S 前后走 · ←→ / A D 转身 · 拖动看四周","按住方向键移动 · 拖动场景转向"]
    : ["拖动旋转 · 滚轮或双指缩放","拖动旋转 · 双指缩放"];
  el("hint").textContent = hints[phoneScreen.matches ? 1 : 0];
  placeButtons.forEach((button) => button.setAttribute("aria-pressed", mode === "orbit" && button.dataset.place === place));
}
function setPlace(name, view) {
  const preset = { ...places[name], ...view };
  place = name;
  npcEncounters?.close();
  mode = "orbit";
  resetInput();
  inspectingFence = false;
  el("fence-detail").setAttribute("aria-pressed", "false");
  el("fence-detail").textContent = "近看织纹与挂钩";
  inspectingCover = false;
  el("cover-detail").setAttribute("aria-pressed","false");
  el("cover-detail").textContent = "近看帐口厚边";
  orbit.target.set(...preset.target);
  orbit.angle = preset.angle;
  orbit.rise = preset.rise;
  orbit.radius = preset.radius;
  el("place-title").textContent = preset.title;
  el("place-note").textContent = preset.note;
  setLayers(0);
  updateControls();
}
function walk() {
  npcEncounters?.close();
  mode = "walk";
  resetInput();
  setLayers(0);
  el("place-title").textContent = "玩家探索 · 外院与营地";
  el("place-note").textContent = "从院门走向营地，与以连、织工和来访的家庭交谈。打开“人物与日常”即可追踪位置；亚伦在圣所内等候。";
  updateControls();
}
el("orbit").onclick = () => setPlace(place);
el("walk").onclick = walk;
el('camp-walk').onclick=()=>{walker.position.set(0,1.67,29);walker.yaw=Math.PI;walker.pitch=-.10;walk();};
window.addEventListener("hashchange", () => {
  if (!ready) return;
  const name = location.hash.slice(1);
  if (name === "scale") setPlace("altar");
  else if (Object.hasOwn(places, name)) setPlace(name);
});
for (const button of placeButtons) button.onclick = () => setPlace(button.dataset.place);
for (const button of layerButtons) button.onclick = () => setLayers(Number(button.dataset.layer));
el("fence-detail").onclick = () => {
  inspectingFence = !inspectingFence;
  const preset = inspectingFence
    ? { target: [12.5, 2.10, 17.48], angle: -1.18, rise: .02, radius: 1.38 }
    : places.fence;
  orbit.target.set(...preset.target);
  orbit.angle = preset.angle;
  orbit.rise = preset.rise;
  orbit.radius = preset.radius;
  el("fence-detail").setAttribute("aria-pressed", String(inspectingFence));
  el("fence-detail").textContent = inspectingFence ? "返回院柱全貌" : "近看织纹与挂钩";
};
el("cover-detail").onclick = () => {
  inspectingCover = !inspectingCover;
  const preset = inspectingCover ? coverDetail : places.tent;
  orbit.target.set(...preset.target);
  orbit.angle = preset.angle;
  orbit.rise = preset.rise;
  orbit.radius = preset.radius;
  el("cover-detail").setAttribute("aria-pressed",String(inspectingCover));
  el("cover-detail").textContent = inspectingCover ? "返回主帐全貌" : "近看帐口厚边";
};

function hasNayaProgress(){try{const s=restoreChapter(JSON.parse(localStorage.getItem(NAYA_CHAPTER_KEY)||'{}'));return s.started&&!s.done;}catch{return false;}}
function hasWeaverProgress(){try{const s=restoreWeaver(JSON.parse(localStorage.getItem(WEAVER_KEY)||'{}'));return s.started&&!s.done;}catch{return false;}}
function hasExistingJourney(){try{return hasFamilyProgress()||hasEthanProgress()||hasWeaverProgress()||hasNayaProgress()||['tabernacle-levite-quests-v1','tabernacle-story-widow-v1','tabernacle-story-family-v1','tabernacle-story-artisan-v1','tabernacle-story-shepherd-v1','tabernacle-aaron-interior-v1'].some(key=>{const v=JSON.parse(localStorage.getItem(key)||'{}');return v.accepted||v.done||v.index>0;});}catch{return false;}}
let enteringHoly=false;
function enterHolyPlace(){if(enteringHoly)return;enteringHoly=true;const en=/[?&]lang=en\b/.test(location.search);document.body.dataset.leaving=en?'Entering the Holy Place':'进入圣所';document.body.classList.add('page-leaving');setTimeout(()=>{location.href='holy-place.html?v=83'+(en?'&lang=en':'')+'#entry';},450);}
function goToHolyPlace(){const lang=/[?&]lang=en\b/.test(location.search)?'&lang=en':'';document.body.dataset.leaving=lang?'Next: Aaron’s lamplight and incense':'下一章：亚伦的灯火与馨香';document.body.classList.add('page-leaving');setTimeout(()=>{location.href='holy-place.html?v=83'+lang+'#service';},450);}
function startNayaStory(placePlayer=true){familyChapter?.exit();if(!nayaChapter)return;weaverChapter?.exit();ethanChapter?.exit();welcome.close();walk();if(placePlayer){walker.position.set(-4.95,1.67,26.65);walker.yaw=-2.54;walker.pitch=-.12;}nayaChapter.start();markIntroSeen();}
function startWeaverStory(placePlayer=true){familyChapter?.exit();if(!weaverChapter)return;nayaChapter?.exit();ethanChapter?.exit();welcome.close();walk();if(placePlayer){walker.position.set(-15.2,1.67,32.4);walker.yaw=-1.57;walker.pitch=-.12;}weaverChapter.start();markIntroSeen();}
function hasFamilyProgress(){try{const s=restoreFamily(JSON.parse(localStorage.getItem(FAMILY_KEY)||'{}'));return s.started&&!s.done;}catch{return false;}}
function startFamilyStory(placePlayer=true){if(!familyChapter)return;nayaChapter?.exit();weaverChapter?.exit();ethanChapter?.exit();welcome.close();walk();if(placePlayer){walker.position.set(4.8,1.67,29);walker.yaw=-2.15;walker.pitch=-.12;}familyChapter.start();markIntroSeen();}
function hasEthanProgress(){try{const s=restoreEthan(JSON.parse(localStorage.getItem(ETHAN_KEY)||'{}'));return s.started&&!s.done;}catch{return false;}}
function startEthanStory(placePlayer=true){familyChapter?.exit();if(!ethanChapter)return;nayaChapter?.exit();weaverChapter?.exit();welcome.close();walk();if(placePlayer){walker.position.set(16.0,1.67,36.5);walker.yaw=1.25;walker.pitch=-.12;}ethanChapter.start();markIntroSeen();}
function markIntroSeen() {
  try { sessionStorage.setItem(introKey, "seen"); } catch { /* Storage can be unavailable. */ }
}
function showWelcomeIfNew() {
  let seen = false;
  try { seen = sessionStorage.getItem(introKey) === "seen"; } catch { /* Still offer the intro. */ }
  if (!seen) welcome.showModal();
}
function showGuideStep(step) {
  guideStep = step;
  const stop = guideStops[step];
  setPlace(stop.place, stop.view);
  el("guide-counter").textContent = `外院 ${step + 1} / ${guideStops.length}`;
  routeItems.forEach((item, i) => {
    item.dataset.visited = String(i < step);
    if (i === step) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });
  el("place-title").textContent = stop.title;
  el("place-note").textContent = stop.note;
  el("guide-prev").disabled = step === 0;
  el("guide-next").textContent = step === guideStops.length - 1 ? "进入圣所 →"
      : `下一站 · ${routeItems[step + 1].textContent} →`;
  el("place-title").focus({ preventScroll: true });
}
function leaveGuide() {
  guideStep = null;
  setPlace(place);
  el("open-guide").focus({ preventScroll: true });
}
el("open-guide").onclick = () => welcome.showModal();
el("guide-start").onclick = () => {
  markIntroSeen();
  welcome.close();
  startNayaStory();
};
el("guide-free").onclick = () => {
  markIntroSeen();
  welcome.close();
  walk();
  el("walk").focus({ preventScroll: true });
};
el("guide-space").onclick=()=>{nayaChapter?.exit();markIntroSeen();welcome.close();showGuideStep(0);};
welcome.addEventListener("cancel", () => { markIntroSeen(); if (mode !== "walk") walk(); });
el("guide-prev").onclick = () => {
  if (guideStep > 0) showGuideStep(guideStep - 1);
};
el("guide-next").onclick = () => {
  if (guideStep === guideStops.length - 1) location.href = "holy-place.html?v=55#entry";
  else if (guideStep !== null) showGuideStep(guideStep + 1);
};
el("guide-exit").onclick = leaveGuide;

function zoom(factor) {
  orbit.radius = clamp(orbit.radius * factor, 3.5, 124);
}
el("closer").onclick = () => zoom(.84);
el("farther").onclick = () => zoom(1.19);

const resetGestures = bindSceneGestures(canvas, {
  accept: () => ready && !npcEncounters?.busy() && !isChapterPanelOpen(),
  canZoom: () => mode === "orbit",
  drag(dx,dy) {
    if (mode === "orbit") {
      orbit.angle -= dx * .006;
      orbit.rise = clamp(orbit.rise + dy * .005,.035,1.42);
    } else {
      walker.yaw += dx * .004;
      walker.pitch = clamp(walker.pitch - dy * .0035,-1.15,1.15);
    }
  },
  zoom,
});
canvas.addEventListener("wheel", (event) => {
  if (!ready || mode === "walk") return;
  event.preventDefault();
  zoom(Math.exp(clamp(event.deltaY, -150, 150) * .0018));
}, { passive: false });

const keys = new Set();
function isChapterPanelOpen() {
  return nayaChapter?.isBusy() || weaverChapter?.isBusy() || ethanChapter?.isBusy() || familyChapter?.isBusy();
}
const walkPad = bindWalkPad(el("walk-pad"),() => ready && mode === "walk" && !npcEncounters?.busy() && !isChapterPanelOpen());
function resetInput() {
  keys.clear();
  walkPad.reset();
  resetGestures();
}
const mapping = { KeyW: "forward", ArrowUp: "forward", KeyS: "back", ArrowDown: "back",
  KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right" };
window.addEventListener("keydown", (event) => {
  if (ready && mode === "walk" && mapping[event.code]) {
    keys.add(event.code);
    event.preventDefault();
  }
});
window.addEventListener("keyup", (event) => keys.delete(event.code));
window.addEventListener("blur",resetInput);
document.addEventListener("visibilitychange",() => {
  if (document.hidden) resetInput();
});
const inDoorway=(x,z)=>Math.abs(x)<2.6&&z<1.6&&z>-1.65;
function clear(x,z){return isWalkable(x,z)&&(inDoorway(x,z)||!npcEncounters?.blocks(x,z))&&!nayaCamp?.blocks(x,z)&&!weaverWorkshop?.blocks(x,z)&&!ethanCamp?.blocks(x,z)&&!familyCamp?.blocks(x,z);}
function move(dt) {
  if(npcEncounters?.busy()||isChapterPanelOpen())return;
  const active = new Set([...keys].map((key) => mapping[key]).concat([...walkPad.directions()]));
  const step=navigationStep(walker.yaw,active,dt,ethanChapter?.walkSpeed()??3.15);
  walker.yaw=step.yaw;
  const {position}=walker;
  const x=clamp(position.x+step.dx,walkBounds.left,walkBounds.right);
  const z=clamp(position.z+step.dz,walkBounds.back,walkBounds.front);
  // The tent door: walking forward into the entrance screen takes you inside.
  if (z < .55 && position.z > -1.65 && Math.abs(position.x) < 2.6 && step.dz < 0) { enterHolyPlace(); return; }
  if (clear(x, position.z)) position.x = x;
  if (clear(position.x, z)) position.z = z;
}

const look = V();
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
function updateCamera(dt) {
  if (mode === "walk") {
    move(dt);
    if(terrainHeight)walker.position.y=terrainHeight(walker.position.x,walker.position.z)+1.688;
    camera.position.copy(walker.position);
    const flat = Math.cos(walker.pitch);
    look.set(Math.sin(walker.yaw) * flat, Math.sin(walker.pitch), -Math.cos(walker.yaw) * flat);
    camera.lookAt(look.add(walker.position));
  } else {
    const radius = orbit.radius * Math.max(1, 1.10 / camera.aspect);
    const flat = radius * Math.cos(orbit.rise);
    camera.position.set(orbit.target.x + flat * Math.sin(orbit.angle),
      orbit.target.y + radius * Math.sin(orbit.rise),
      orbit.target.z + flat * Math.cos(orbit.angle));
    camera.lookAt(orbit.target);
  }
}
function resize() {
  const { clientWidth, clientHeight } = el("viewport");
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,phoneScreen.matches ? 1.22 : 1.6));
  renderer.setSize(clientWidth, clientHeight, false);
  camera.aspect = clientWidth / Math.max(1, clientHeight);
  camera.fov = phoneScreen.matches && camera.aspect < .9 ? 58 : 43;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
phoneScreen.addEventListener("change", () => { resetInput(); updateControls(); });
resize();

async function load() {
  const loader = new GLTFLoader();
  const [model, shells, maps] = await Promise.all([
    loader.loadAsync(assets + "courtyard-frame-v7.glb"),
    loader.loadAsync(sceneAsset(assets + "courtyard-coverings-v7.glb")),
    Promise.all([
      texture("linen_normal", false), texture("gravel_diff", true), texture("gravel_normal", false),
    ]),
  ]);
  const palette = materials(maps);
  const fallback = new T.MeshStandardMaterial({ color: 0x9b866d, roughness: .92, side: T.DoubleSide });
  const terrain = [];
  let groundArt; const altarParts = [];
  let altarSurface;
  const goldPost = postMetal(), bronzePost = postMetal("bronze"), silverPost = postMetal("silver");
  model.scene.updateMatrixWorld(true);
  model.scene.traverse((object) => {
    if (!object.isMesh) return;
    const [, group, family = ""] = object.name.split("|");
    object.material = palette.find(([prefix]) => family.startsWith(prefix))?.[1] || fallback;
    if (group === "05" && family.startsWith("M01")) {
      object.material = goldPost;
      postUV(object);
    }
    if (group === "05" && family.startsWith("M02")) {
      object.material = bronzePost;
      postUV(object);
    }
    if (group === "08" && family.startsWith("M03")) {
      object.material = silverPost;
      postUV(object, true);
    }
    if (group === "09" && family.startsWith("M02")) {
      refineAltarHorns(object);
      altarSurface ??= hammeredCopper(object.material);
      object.material = crafted(altarSurface, "soot");
    }
    if(group === "10" && family.startsWith("M02")) refineBasin(object,scene);
    if(group === "10" && family.startsWith("E03")) basinWater(object);
    if(family.startsWith("E05") || family.startsWith("Ochre")) smallerNearbyRocks(object);
    if(family.startsWith("E04") && object.geometry.attributes.uv) {
      const uv=object.geometry.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.85,uv.getY(i)*1.85);
      uv.needsUpdate=true;
    }
    object.castShadow = !family.startsWith("E04");
    object.receiveShadow = true;
    if (group === "09") altarParts.push(object);
    if (family.startsWith("T05")) object.material = screenMaterial(renderer, group === "06" ? 1 : 2);
    if (family.startsWith("E04")) { terrain.push(object); object.material = groundArt ??= groundMaterial(renderer); }
  });
  shells.scene.traverse((object) => {
    if (!object.isMesh) return;
    const [kind, group] = object.name.split("|");
    const index = kind === "anchor" ? 0 : Number(group) - 1;
    if (index >= 0 && index < covers.length) covers[index].push(object);
    object.castShadow = true;
    object.receiveShadow = true;
  });
  if (covers.some((layer) => !layer.length)) throw new Error("Missing cover group");
  refineCoverMaterials(shells.scene);
  refineWovenTextiles(shells.scene);
  scene.add(model.scene,shells.scene);
  model.scene.updateMatrixWorld(true);
  const groundProbe = new T.Raycaster();
  terrainHeight = (x, z) => {
    groundProbe.set(V(x, 60, z), V(0, -1, 0));
    return groundProbe.intersectObjects(terrain, false)[0]?.point.y ?? -.018;
  };
  atmosphere.setTerrain(terrain);
  courtyardPostDetails(scene, terrainHeight, contactShadow);
  refineCourtyardFabric(model.scene, scene);
  refineWovenTextiles(model.scene);
  addGravel(scene);
  addAltarAsh(scene);
  addBlenderAltar({ scene, loader, renderer, position: V(0, terrainHeight(0, 15), 15), hide: altarParts }).then((a) => { blenderAltar = a; }).catch((e) => console.warn('Blender altar unavailable', e));
  for (const [z, width, depth] of [[15, 3.35, 3.35], [4, 1.68, 1.68]]) {
    const floor = terrainHeight(0, z);
    const shadow = contactShadow(width, depth, .64);
    shadow.position.set(0, floor + .009, z);
    scene.add(shadow);
  }
  addDistantCamp(scene,terrainHeight);
  characterLook({ scene, camera });
  addFlora({ scene, loader, renderer, floor: terrainHeight }).catch((e) => console.warn('Blender flora unavailable', e));
  addCampLife({ scene, loader, floor: terrainHeight }).then((life) => { campLife = life; }).catch((e) => console.warn('Camp life unavailable', e));
  upgradeCampTents({ scene, loader, renderer }).catch((e) => console.warn('Blender tents unavailable', e));
  nayaCamp=createNayaCamp(scene,terrainHeight);
  weaverWorkshop=createWeaverWorkshop(scene,terrainHeight);
  ethanCamp=createEthanCamp(scene,terrainHeight);
  familyCamp=createFamilyCamp(scene,terrainHeight);
  npcEncounters=setupNpcEncounters({scene,canvas,camera,floor:terrainHeight,player:()=>walker.position,isPlaying:()=>mode==='walk',getAaron:()=>null,enterInterior:()=>enterHolyPlace(),startNayaChapter:()=>startNayaStory(false),startWeaverChapter:()=>startWeaverStory(false),startEthanChapter:()=>startEthanStory(false),startFamilyChapter:()=>startFamilyStory(false),isStoryActive:()=>!!nayaChapter?.isActive()||!!weaverChapter?.isActive()||!!nayaChapter?.isBusy()||!!weaverChapter?.isBusy()||!!ethanChapter?.isActive()||!!ethanChapter?.isBusy()||!!familyChapter?.isActive()||!!familyChapter?.isBusy(),pauseNpc:id=>['family','child'].includes(id)&&!!familyChapter?.isActive()||id==='widow'&&!!nayaChapter?.isActive()||id==='artisan'&&!!weaverChapter?.isActive()||id==='shepherd'&&!!ethanChapter?.isActive(),preferredNpc:location.hash==='#camp'?'youth':location.hash==='#family'?'family':location.hash==='#shepherd'?'shepherd':location.hash==='#weaver'?'artisan':'widow'});
  nayaChapter=createNayaChapter({scene,canvas,camera,camp:nayaCamp,player:()=>walker.position,getNpc:()=>npcEncounters.getGroup('widow'),enterWalk:walk,closeNpc:()=>npcEncounters.close(),onComplete:()=>npcEncounters.completeNayaStory(),isWalking:()=>mode==='walk',isOtherActive:()=>!!weaverChapter?.isActive()||!!ethanChapter?.isActive()||!!familyChapter?.isActive(),onNextChapter:()=>startWeaverStory()});
  let coverBefore=null;
  weaverChapter=createWeaverChapter({scene,canvas,camera,workshop:weaverWorkshop,player:()=>walker.position,getNpc:()=>npcEncounters.getGroup('artisan'),enterWalk:walk,closeNpc:()=>npcEncounters.close(),onComplete:()=>npcEncounters.completeWeaverStory(),onCollection:()=>nayaChapter.openCollection(),onNextChapter:()=>startEthanStory(),floor:terrainHeight,isWalking:()=>mode==='walk',revealCover:show=>{if(show){coverBefore??=covers.map(layer=>layer.map(o=>o.visible));covers.forEach((layer,i)=>layer.forEach(o=>o.visible=i>=2));}else if(coverBefore){covers.forEach((layer,i)=>layer.forEach((o,j)=>o.visible=coverBefore[i][j]));coverBefore=null;}}});
  ethanChapter=createEthanChapter({scene,canvas,camera,camp:ethanCamp,player:()=>walker.position,getNpc:()=>npcEncounters.getGroup('shepherd'),enterWalk:walk,closeNpc:()=>npcEncounters.close(),onComplete:()=>npcEncounters.completeEthanStory(),onCollection:()=>nayaChapter.openCollection(),onNextChapter:()=>startFamilyStory(),floor:terrainHeight,isWalking:()=>mode==='walk'});
  familyChapter=createFamilyChapter({scene,canvas,camera,camp:familyCamp,player:()=>walker.position,getNpc:()=>npcEncounters.getGroup('family'),getChild:()=>npcEncounters.getGroup('child'),enterWalk:walk,closeNpc:()=>npcEncounters.close(),onComplete:()=>npcEncounters.completeFamilyStory(),onCollection:()=>nayaChapter.openCollection(),onNextChapter:()=>goToHolyPlace(),floor:terrainHeight,isWalking:()=>mode==='walk'});
  const directPlace=location.hash.slice(1);
  if(directPlace==='overview'||directPlace==='fence'||directPlace==='posts'||directPlace==='scale')setPlace(directPlace==='scale'?'altar':directPlace);
  else {
    if(directPlace==='tent'){walker.position.set(.65,1.67,1.1);walker.yaw=0;}
    if(directPlace==='ethan'){walker.position.set(14.4,1.67,27.2);walker.yaw=2.47;walker.pitch=-.18;}
    if(directPlace==='family'){walker.position.set(4.5,1.67,27.5);walker.yaw=2.40;walker.pitch=-.20;}
    if(directPlace==='adi'){walker.position.set(-11.9,1.67,28);walker.yaw=-2.47;walker.pitch=-.23;}
    if(directPlace==='naya'){walker.position.set(-4.3,1.67,26.5);walker.yaw=-2.44;walker.pitch=-.24;}
    if(directPlace==='camp'){walker.position.set(0,1.67,29);walker.yaw=Math.PI;walker.pitch=-.10;}
    if(directPlace==='start'){walker.position.set(-1.4,1.67,37.2);walker.yaw=-.9;walker.pitch=-.04;}
    if(directPlace==='start'&&!hasExistingJourney()){setPlace('overview');orbit.target.set(12,0,9);orbit.angle=Math.PI+.66;orbit.rise=.34;orbit.radius=78;}
    else walk();
  }
  ready=true;canvas.style.visibility='visible';el('loading').hidden=true;
  document.querySelectorAll('button:disabled').forEach(button=>{button.disabled=false;});
  if(directPlace==='tour'||(!directPlace&&!hasExistingJourney()))showWelcomeIfNew();
  if(directPlace==='start'&&!hasExistingJourney())welcome.showModal();
  if(directPlace==='family'||directPlace==='continue'&&hasFamilyProgress())startFamilyStory();
  if(directPlace==='shepherd'||directPlace==='continue'&&!hasFamilyProgress()&&hasEthanProgress())startEthanStory();
  if(directPlace==='weaver'||directPlace==='continue'&&!hasFamilyProgress()&&!hasEthanProgress()&&hasWeaverProgress())startWeaverStory();
  if(directPlace==='story'||directPlace==='continue'&&!hasFamilyProgress()&&!hasEthanProgress()&&!hasWeaverProgress()&&hasNayaProgress())startNayaStory();
  let previous;
  renderer.setAnimationLoop((time) => {
    blenderAltar?.update(time);
    { const now = time / 1000; campLife?.update(now - (campLifeClock ?? now)); campLifeClock = now; }
    craftFrame(time / 1000);
    const dt = previous === undefined ? 0 : Math.min(.05, (time - previous) / 1000);
    daylight.frame(dt, time / 1000);
    atmosphere.frame(dt, time / 1000);
    skyDome.frame(sun);
    setClothSun(sun);
    const shadowInterval = phoneScreen.matches ? 320 : 160;
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&Math.floor(time/shadowInterval)!==Math.floor((time-dt*1000)/shadowInterval)){sun.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;}
    updateCamera(dt);
    npcEncounters?.frame(dt);
    npcEncounters?.frameCamera();
    nayaChapter?.frame(dt);
    nayaChapter?.frameCamera();
    weaverChapter?.frame();
    weaverChapter?.frameCamera();
    ethanChapter?.frame(dt);
    ethanChapter?.frameCamera();
    familyChapter?.frame();
    familyChapter?.frameCamera();
    previous = time;
    if (phoneScreen.matches) renderer.render(scene,camera);
    else atmosphere.render();
  });
}
load().catch((error) => {
  console.error(error);
  unavailable("三维模型加载失败。刷新页面可以重试。");
});

import { lifeDebug } from './character-life.js?v=3';
import { mountJourneyHud } from './journey-hud.js?v=34';
try { mountJourneyHud({ startCamp: { naya: () => startNayaStory(), weaver: () => startWeaverStory(), shepherd: () => startEthanStory(), family: () => startFamilyStory() } }); } catch (error) { console.warn('Journey map unavailable', error); }
if (new URLSearchParams(location.search).has('dev')) window.__dbg = { lifeDebug, T, scene, camera, renderer, walker, orbit, sun, walk: () => walk(), setPlace: (n) => setPlace(n) };
