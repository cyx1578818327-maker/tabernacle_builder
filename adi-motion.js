import { sceneAsset } from "./mobile-world.js?v=2";
import { weavingBench } from './camp-layout.js?v=1';
import * as T from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { contactShadow } from './ground-shadow.js';
const STRIDE=.48;

function heldYarn(){
 const group=new T.Group();group.name='Adi · yarn in supporting palm';
 const material=new T.MeshStandardMaterial({color:0x314c71,roughness:.97});
 const core=new T.Mesh(new T.SphereGeometry(.040,28,20),material);core.scale.set(1,.96,1);group.add(core);
 // Crosswound strands sit on the ball, rather than floating near the fingers.
 const strandMaterial=new T.MeshStandardMaterial({color:0x3b5578,roughness:.98});
 for(let band=0;band<3;band++){
  const points=[];
  for(let k=0;k<=280;k++){const u=k/280,a=u*Math.PI*24,v=-.96+1.92*u,r=.041*Math.sqrt(Math.max(0,1-v*v));const p=new T.Vector3(r*Math.cos(a),.041*v,r*Math.sin(a));p.applyAxisAngle(new T.Vector3(1,0,0),band*.75);points.push(p);}
  group.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),280,.0006,3,false),strandMaterial));
 }
 return group;
}
export async function loadAdiFigure(){
 const asset=await new GLTFLoader().loadAsync(sceneAsset('assets/adi-rigged-v1-lite.glb?v=1'));
 const model=asset.scene,mixer=new T.AnimationMixer(model);
 const clips=Object.fromEntries(['Walk','Idle','Work'].map(name=>{const clip=T.AnimationClip.findByName(asset.animations,name);if(!clip)throw new Error('Adi requires '+name+' clip');return[name,clip];}));
 const walk=mixer.clipAction(clips.Walk),idle=mixer.clipAction(clips.Idle),work=mixer.clipAction(clips.Work);
 walk.play();walk.timeScale=0;walk.setEffectiveWeight(0);idle.play();work.play();work.setEffectiveWeight(0);
 const palm=model.getObjectByName('Yarn_Anchor'),fingers=model.getObjectByName('Thread_Anchor');
 if(!palm||!fingers)throw new Error('Adi yarn contact anchors are missing');
 const yarn=heldYarn();palm.add(yarn);
 const threadGeometry=new T.BufferGeometry();threadGeometry.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));
 const thread=new T.Line(threadGeometry,new T.LineBasicMaterial({color:0x7386a1}));thread.frustumCulled=false;model.add(thread);
 model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;for(const m of(Array.isArray(o.material)?o.material:[o.material]))if(m)m.envMapIntensity=.45;}});
 let walkWeight=0,workWeight=0,lastDistance=0,phaseDistance=0;
 const from=new T.Vector3(),to=new T.Vector3();
 return {model,frame(dt,{moving=false,working=false,distance=lastDistance}={}){
  const delta=Math.max(0,Math.min(dt,.1)),travel=Math.max(0,distance-lastDistance);lastDistance=distance;
  if(moving&&travel<.5)phaseDistance+=travel;
  const alpha=1-Math.exp(-delta*9);
  walkWeight=T.MathUtils.lerp(walkWeight,moving?1:0,alpha);workWeight=T.MathUtils.lerp(workWeight,!moving&&working?1:0,alpha);
  // Normalize concurrent fade tails so the body never overweights two poses.
  const total=Math.max(1,walkWeight+workWeight),ww=walkWeight/total,tw=workWeight/total;
  walk.setEffectiveWeight(ww);work.setEffectiveWeight(tw);idle.setEffectiveWeight(Math.max(0,1-ww-tw));
  walk.time=(phaseDistance/STRIDE%1)*clips.Walk.duration;mixer.update(delta);
  yarn.visible=thread.visible=working&&tw>.96;
  if(thread.visible){model.updateMatrixWorld(true);palm.getWorldPosition(from);fingers.getWorldPosition(to);model.worldToLocal(from);model.worldToLocal(to);from.y+=.035;const a=threadGeometry.attributes.position;a.setXYZ(0,from.x,from.y,from.z);a.setXYZ(1,(from.x+to.x)/2,(from.y+to.y)/2-.008,(from.z+to.z)/2);a.setXYZ(2,to.x,to.y,to.z);a.needsUpdate=true;}
 },dispose(){mixer.stopAllAction();mixer.uncacheRoot(model);threadGeometry.dispose();}};
}

export async function loadAdiWorkspace(scene,floor){
 const group=new T.Group();group.name='Adi · weaving workbench';scene.add(group);
 group.position.set(weavingBench.x,floor(weavingBench.x,weavingBench.z),weavingBench.z);
 const grain=new T.TextureLoader().load('assets/wood.jpg');grain.colorSpace=T.SRGBColorSpace;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(2,1);grain.anisotropy=4;
 const wood=new T.MeshStandardMaterial({color:0x89745a,roughness:.94,map:grain,envMapIntensity:.3});
 const shadow=contactShadow(1.15,.70,.64);shadow.position.y=.008;group.add(shadow);
 const box=(name,size,position)=>{const m=new T.Mesh(new T.BoxGeometry(...size),wood);m.name=name;m.position.set(...position);m.castShadow=m.receiveShadow=true;group.add(m);return m;};
 box('Weathered work surface',[1.0,.055,.52],[0,.76,0]);
 for(const x of[-.39,.39])for(const z of[-.17,.17])box('Wooden trestle leg',[.055,.75,.055],[x,.375,z]);
 box('Low stretcher',[.8,.055,.045],[0,.25,0]);
 const loader=new GLTFLoader();
 const [basket,spindle]=await Promise.all([loader.loadAsync('assets/adi-yarn-basket-lite.glb?v=1'),loader.loadAsync('assets/adi-spindle-lite.glb?v=1')]);
 basket.scene.position.set(-.17,.79,0);group.add(basket.scene);
 spindle.scene.rotation.z=Math.PI/2;spindle.scene.position.set(.18,.824,-.12);group.add(spindle.scene);
 group.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});return group;
}
