import { sceneAsset } from "./mobile-world.js?v=2";
import * as T from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

// The exported Walk clip covers 2/3 metre per cycle at 0.5 m/s.
// Drive its phase from distance travelled so contact feet stay with the ground.
export const ELIAN_STRIDE=2/3;
export async function loadElianFigure(){
 const asset=await new GLTFLoader().loadAsync(sceneAsset('assets/elian-walk-v2-lite.glb?v=3'));
 const model=asset.scene;
 const mixer=new T.AnimationMixer(model);
 const walkClip=T.AnimationClip.findByName(asset.animations,'Walk');
 const idleClip=T.AnimationClip.findByName(asset.animations,'Idle');
 if(!walkClip||!idleClip)throw new Error('Elian requires Walk and Idle clips');
 const walk=mixer.clipAction(walkClip),idle=mixer.clipAction(idleClip);
 walk.play();walk.timeScale=0;walk.setEffectiveWeight(0);idle.play();
 model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;if(o.material)o.material.envMapIntensity=.45;}});
 let weight=0,lastDistance=0,phaseDistance=0;
 return {model,clips:asset.animations,frame(dt,{moving=false,distance=lastDistance,paused=false}={}){
  if(paused)return;
  const travel=Math.max(0,distance-lastDistance);lastDistance=distance;
  // Resetting a route or teleporting must not jump the animation through many strides.
  if(moving&&travel<.5)phaseDistance+=travel;
  weight=T.MathUtils.lerp(weight,moving?1:0,1-Math.exp(-Math.max(0,dt)*9));
  walk.setEffectiveWeight(weight);idle.setEffectiveWeight(1-weight);
  walk.time=(phaseDistance/ELIAN_STRIDE%1)*walkClip.duration;
  mixer.update(dt);
 },dispose(){mixer.stopAllAction();mixer.uncacheRoot(model);}};
}
