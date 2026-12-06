import { sceneAsset } from "./mobile-world.js?v=2";
import * as T from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

// 0.48 m per 1.4 s cycle. Advance by actual travel, never elapsed time,
// so route pauses and blocked movement cannot make Naya walk on the spot.
export const NAYA_STRIDE = .48;
export async function loadNayaFigure(){
 const asset=await new GLTFLoader().loadAsync(sceneAsset('assets/naya-rigged-v1-lite.glb?v=1'));
 const model=asset.scene,mixer=new T.AnimationMixer(model);
 const walkClip=T.AnimationClip.findByName(asset.animations,'Walk');
 const idleClip=T.AnimationClip.findByName(asset.animations,'Idle');
 if(!walkClip||!idleClip)throw new Error('Naya requires Walk and Idle clips');
 const walk=mixer.clipAction(walkClip),idle=mixer.clipAction(idleClip);
 walk.play();walk.timeScale=0;walk.setEffectiveWeight(0);idle.play();
 model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;const materials=Array.isArray(o.material)?o.material:[o.material];for(const material of materials)if(material)material.envMapIntensity=.45;}});
 let weight=0,lastDistance=0,phaseDistance=0;
 return {model,clips:asset.animations,frame(dt,{moving=false,distance=lastDistance}={}){
  const travel=Math.max(0,distance-lastDistance);lastDistance=distance;
  if(moving&&travel<.5)phaseDistance+=travel;
  const delta=Math.max(0,Math.min(dt,.1));
  weight=T.MathUtils.lerp(weight,moving?1:0,1-Math.exp(-delta*10));
  walk.setEffectiveWeight(weight);idle.setEffectiveWeight(1-weight);
  walk.time=(phaseDistance/NAYA_STRIDE%1)*walkClip.duration;
  mixer.update(delta);
 },dispose(){mixer.stopAllAction();mixer.uncacheRoot(model);}};
}
