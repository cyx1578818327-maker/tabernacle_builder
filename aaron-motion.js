import { sceneAsset } from "./mobile-world.js?v=2";
import * as T from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

// The exported Walk clip covers .6 metre per cycle at 0.45 m/s.
// Drive its phase from distance travelled so contact feet stay with the ground.
export const AARON_STRIDE=.6;
export async function loadAaronFigure(){
 const asset=await new GLTFLoader().loadAsync(sceneAsset('assets/aaron-weave-rigged-v2-lite.glb'));
 const model=asset.scene;
 const mixer=new T.AnimationMixer(model);
 const walkClip=T.AnimationClip.findByName(asset.animations,'Walk');
 const idleClip=T.AnimationClip.findByName(asset.animations,'Idle');
 if(!walkClip||!idleClip)throw new Error('Aaron requires Walk and Idle clips');
 const walk=mixer.clipAction(walkClip),idle=mixer.clipAction(idleClip);
 walk.play();walk.timeScale=0;walk.setEffectiveWeight(0);idle.play();
 model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;if(o.material)o.material.envMapIntensity=.45;}});
 const joints={};model.traverse(o=>{if(o.isBone)joints[o.name]={bone:o,rest:o.quaternion.clone()};});
 const q=new T.Quaternion(),axis=new T.Vector3(1,0,0);
 function bend(name,angle){const j=joints[name];if(j)j.bone.quaternion.copy(j.rest).multiply(q.setFromAxisAngle(axis,angle));}
 function arms(rightPitch,rightBend,leftPitch,leftBend){bend('R_UpperArm',-rightPitch);bend('R_Forearm',-rightBend);bend('L_UpperArm',-leftPitch);bend('L_Forearm',-leftBend);}
 let weight=0,lastDistance=0,phaseDistance=0;
 return {model,clips:asset.animations,frame(dt,{moving=false,distance=lastDistance,paused=false}={}){
  if(paused)return;
  const travel=Math.max(0,distance-lastDistance);lastDistance=distance;
  // Resetting a route or teleporting must not jump the animation through many strides.
  if(moving&&travel<.5)phaseDistance+=travel;
  weight=T.MathUtils.lerp(weight,moving?1:0,1-Math.exp(-Math.max(0,dt)*9));
  walk.setEffectiveWeight(weight);idle.setEffectiveWeight(1-weight);
  walk.time=(phaseDistance/AARON_STRIDE%1)*walkClip.duration;
  mixer.update(dt);
 },gesture({kind,amount=0,arm=0,lean=0,weight:load=0}={}){
  if(kind==='daily'){arms(.08*amount,.12+.16*amount,.025*amount,.08);bend('Head',.045*amount);}
  if(kind==='present'){arms(.34*amount,.12+.46*amount,.16*amount,.09+.28*amount);bend('Head',.08*amount);}
  if(kind==='offering'){arms(Math.min(.76,.38*arm),.12+.48*load,.08+.17*load,.09+.27*load);bend('Spine',.12*lean);bend('Head',.10*lean);}
 },rightHand(){model.updateMatrixWorld(true);const hand=joints.R_Hand?.bone;if(!hand)throw new Error('Aaron right hand is missing');return hand.localToWorld(new T.Vector3(0,.075,.005));},dispose(){mixer.stopAllAction();mixer.uncacheRoot(model);}};
}
