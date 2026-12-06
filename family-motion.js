import { sceneAsset } from "./mobile-world.js?v=2";
import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
// Each character has its own skin, proportions, stride and animation mixer.
export async function loadFamilyFigure(kind){
 const mother=kind==='family',name=mother?'tirzah':'joann',stride=mother?.48:.36;
 const loader=new GLTFLoader(),asset=await loader.loadAsync(sceneAsset('assets/'+name+'-rigged-v1-lite.glb?v=1'));
 const model=asset.scene,mixer=new T.AnimationMixer(model);
 const walkClip=T.AnimationClip.findByName(asset.animations,'Walk'),idleClip=T.AnimationClip.findByName(asset.animations,'Idle');
 if(!walkClip||!idleClip)throw new Error(name+' requires Walk and Idle');
 const walk=mixer.clipAction(walkClip),idle=mixer.clipAction(idleClip);walk.play();walk.timeScale=0;walk.setEffectiveWeight(0);idle.play();
 if(mother){const anchor=model.getObjectByName('Basket_Anchor');if(!anchor)throw new Error('Tirzah basket support missing');const basket=await loader.loadAsync('assets/tirzah-bread-basket-lite.glb?v=1');anchor.add(basket.scene);}
 model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;for(const material of(Array.isArray(o.material)?o.material:[o.material]))if(material)material.envMapIntensity=.45;}});
 let lastDistance=0,phaseDistance=0,weight=0;
 return {model,frame(dt,{moving=false,distance=lastDistance}={}){
  const delta=Math.max(0,Math.min(dt,.1)),travel=Math.max(0,distance-lastDistance);lastDistance=distance;
  if(moving&&travel<.5)phaseDistance+=travel;
  weight=T.MathUtils.lerp(weight,moving?1:0,1-Math.exp(-delta*9));walk.setEffectiveWeight(weight);idle.setEffectiveWeight(1-weight);
  walk.time=(phaseDistance/stride%1)*walkClip.duration;mixer.update(delta);
 },dispose(){mixer.stopAllAction();mixer.uncacheRoot(model);}};
}
