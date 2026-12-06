import { sceneAsset } from "./mobile-world.js?v=2";
import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
const STRIDE=.48*1.73/1.65;
export async function loadEthanFigure(){
 const loader=new GLTFLoader();
 const [asset,staffAsset,ropeAsset,pouchAsset]=await Promise.all(['ethan-rigged-v1-lite','ethan-staff','ethan-rope-lite','ethan-pouch'].map(n=>loader.loadAsync(sceneAsset('assets/'+n+'.glb?v=1'))));
 const model=asset.scene,mixer=new T.AnimationMixer(model),clips=Object.fromEntries(['Walk','Idle','CheckRope'].map(n=>[n,T.AnimationClip.findByName(asset.animations,n)]));
 if(Object.values(clips).some(c=>!c))throw new Error('Ethan clips missing');
 const walk=mixer.clipAction(clips.Walk),idle=mixer.clipAction(clips.Idle),check=mixer.clipAction(clips.CheckRope);walk.play();walk.timeScale=0;walk.setEffectiveWeight(0);idle.play();check.play();check.setEffectiveWeight(0);
 const staff=staffAsset.scene,rope=ropeAsset.scene,pouch=pouchAsset.scene;model.add(staff,rope,pouch);pouch.position.set(.12,.97,.18);
 const grip=model.getObjectByName('Staff_Grip'),ropeGrip=model.getObjectByName('Rope_Grip');if(!grip||!ropeGrip)throw new Error('Ethan prop contact anchors missing');
 model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;for(const m of(Array.isArray(o.material)?o.material:[o.material]))if(m)m.envMapIntensity=.45;}});
 let lastDistance=0,phaseDistance=0,walkWeight=0,checkWeight=0;const point=new T.Vector3();
 return {model,frame(dt,{moving=false,checking=false,distance=lastDistance}={}){
  const delta=Math.max(0,Math.min(dt,.1)),travel=Math.max(0,distance-lastDistance);lastDistance=distance;if(moving&&travel<.5)phaseDistance+=travel;
  const alpha=1-Math.exp(-delta*8);walkWeight=T.MathUtils.lerp(walkWeight,moving?1:0,alpha);checkWeight=T.MathUtils.lerp(checkWeight,!moving&&checking?1:0,alpha);
  const total=Math.max(1,walkWeight+checkWeight),ww=walkWeight/total,cw=checkWeight/total;walk.setEffectiveWeight(ww);check.setEffectiveWeight(cw);idle.setEffectiveWeight(Math.max(0,1-ww-cw));walk.time=(phaseDistance/STRIDE%1)*clips.Walk.duration;mixer.update(delta);
  model.updateMatrixWorld(true);grip.getWorldPosition(point);model.worldToLocal(point);staff.position.set(point.x,Math.max(.003,point.y-.97),point.z);staff.rotation.y=.25;
  if(checking&&cw>.96){ropeGrip.getWorldPosition(point);model.worldToLocal(point);rope.position.copy(point);rope.position.y-=.03;}else rope.position.set(.22,.87,.15);
 },dispose(){mixer.stopAllAction();mixer.uncacheRoot(model);}};
}
