import { loadEthanFigure } from './ethan-motion.js?v=3';
import { loadFamilyFigure } from './family-motion.js?v=3';
import { loadAdiFigure, loadAdiWorkspace } from './adi-motion.js?v=4';
import * as T from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { loadNayaFigure } from './naya-motion.js?v=3';
import { loadElianFigure } from './elian-motion.js?v=4';
import { contactShadow } from './ground-shadow.js';
import { addLife } from './character-life.js?v=3';

import { courtyardRoutes, blocksWorkbench } from './camp-layout.js?v=1';
export { courtyardRoutes };
export const holyAaronRoute=[[.65,-5.65,6,'在圣所中等候'],[.18,-4.9,3,'查看通道'],[-.35,-3.45,6,'查看金灯台'],[.45,-3.45,5,'查看陈设饼桌'],[.65,-6.5,6,'在金香坛前停留']];
export function createRoutine(points,speed=.48){
 let index=0,dwell=points[0][2],distance=0,time=0,facing=0,x=points[0][0],z=points[0][1],walking=false;
 const state={x,z,facing,distance,time,gaze:0,strength:0,label:points[0][3],activity:points[0][3],moving:false};
 return {state,goTo(nextIndex){index=(nextIndex-1+points.length)%points.length;dwell=0;},frame(dt,{paused=false,player,heading}={}){
  const previousX=x,previousZ=z;walking=false;
  const delta=Math.max(0,Math.min(dt,.1));
  if(Number.isFinite(heading))facing=heading;
  state.turning=false;
  if(!paused){
   if(dwell>0)dwell=Math.max(0,dwell-dt);
   else {
    const next=points[(index+1)%points.length],dx=next[0]-x,dz=next[1]-z,length=Math.hypot(dx,dz);
    const goal=Math.atan2(dx,dz),turn=Math.atan2(Math.sin(goal-facing),Math.cos(goal-facing));
    const maxTurn=2.4*delta;
    if(length>.015&&Math.abs(turn)>.025){facing+=Math.max(-maxTurn,Math.min(maxTurn,turn));state.turning=true;}
    const aligned=Math.abs(Math.atan2(Math.sin(goal-facing),Math.cos(goal-facing)))<=.025;
    const step=aligned?Math.min(length,speed*delta):0,nx=x+(length?dx/length*step:0),nz=z+(length?dz/length*step:0);
    if(!player||Math.hypot(nx-player.x,nz-player.z)>1.15){
     if(length>.015&&aligned){facing=goal;x=nx;z=nz;distance+=step;walking=step>0;state.turning=false;}
     if(length<=step+.015){index=(index+1)%points.length;dwell=points[index][2];}
    }
   }
  }
  time+=dt;Object.assign(state,{x,z,facing,distance,time,gaze:paused?0:.04*Math.sin(time*.6),strength:walking?1:0,label:walking?'在自己的活动区域中行走':points[index][3],activity:points[index][3],moving:walking,travel:Math.hypot(x-previousX,z-previousZ)});return state;
 }};
}
export async function loadEverydayNpc(scene,kind,floor){
 const npc=await loadEverydayNpcBase(scene,kind,floor);
 try{
  const life=addLife(npc.model,{seed:{youth:.3,widow:1.5,artisan:2.8,shepherd:3.7,family:4.3,child:5.7}[kind]||0,relax:kind==='artisan'?.6:1});
  const base=npc.frame.bind(npc);
  npc.frame=(dt,state,opts={})=>{life.restore();base(dt,state,opts);const near=!opts.player||Math.hypot(opts.player.x-state.x,opts.player.z-state.z)<4.5;life.update(dt,{talking:opts.talking&&near,moving:state.moving&&!opts.talking,lookAt:opts.player?new T.Vector3(opts.player.x,(opts.player.y??1.67),opts.player.z):null});};
 }catch(error){console.warn('Character life layer unavailable',error);}
 return npc;
}
async function loadEverydayNpcBase(scene,kind,floor){
 if(kind==='youth'){
  const figure=await loadElianFigure(),model=figure.model,group=new T.Group();
  group.name='NPC · Elian · Rigged';group.add(model);scene.add(group);
  const shadow=contactShadow(.56,.43,.74);shadow.position.y=.009;group.add(shadow);
  let facing=0;
  return {group,model,frame(dt,state,{talking=false,player}={}){
   group.position.set(state.x,floor(state.x,state.z),state.z);
   const goal=talking&&player?Math.atan2(player.x-state.x,player.z-state.z):state.facing;
   if(!talking)facing=goal;else facing+=Math.atan2(Math.sin(goal-facing),Math.cos(goal-facing))*(1-Math.exp(-dt*7));group.rotation.y=facing;
   figure.frame(dt,{moving:state.moving&&!talking,distance:state.distance});
  }};
 }

 if(kind==='widow'){
  const figure=await loadNayaFigure(),model=figure.model,group=new T.Group();
  group.name='NPC · Naya · Rigged';group.add(model);scene.add(group);
  const shadow=contactShadow(.55,.43,.74);shadow.position.y=.009;group.add(shadow);
  let facing=0,initialized=false;
  return {group,model,frame(dt,state,{talking=false,player}={}){
   group.position.set(state.x,floor(state.x,state.z),state.z);
   const goal=talking&&player?Math.atan2(player.x-state.x,player.z-state.z):state.facing;
   if(!initialized){facing=goal;initialized=true;}
   if(!talking)facing=goal;else facing+=Math.atan2(Math.sin(goal-facing),Math.cos(goal-facing))*(1-Math.exp(-Math.max(0,dt)*5));group.rotation.y=facing;
   figure.frame(dt,{moving:state.moving&&!talking,distance:state.distance});
  }};
 }

 if(kind==='artisan'){
  const figure=await loadAdiFigure(),model=figure.model,group=new T.Group();
  group.name='NPC · Adi · Rigged';group.add(model);scene.add(group);
  const shadow=contactShadow(.54,.43,.74);shadow.position.y=.009;group.add(shadow);
  loadAdiWorkspace(scene,floor).catch(error=>console.warn('Adi workbench props unavailable',error));
  let facing=0,initialized=false;
  return {group,model,blocks:blocksWorkbench,frame(dt,state,{talking=false,player}={}){
   group.position.set(state.x,floor(state.x,state.z),state.z);
   const goal=talking&&player?Math.atan2(player.x-state.x,player.z-state.z):state.facing;
   if(!initialized){facing=goal;initialized=true;}
   if(!talking)facing=goal;else facing+=Math.atan2(Math.sin(goal-facing),Math.cos(goal-facing))*(1-Math.exp(-Math.max(0,dt)*5));group.rotation.y=facing;
   const atWorkSpot=courtyardRoutes.artisan.slice(0,3).some(([x,z])=>Math.hypot(state.x-x,state.z-z)<.08);
   figure.frame(dt,{moving:state.moving&&!talking,working:!state.moving&&!talking&&atWorkSpot,distance:state.distance});
  }};
 }

 if(kind==='shepherd'){
  const figure=await loadEthanFigure(),model=figure.model,group=new T.Group();group.name='NPC · Ethan · Rigged';group.add(model);scene.add(group);
  const shadow=contactShadow(.56,.43,.74);shadow.position.y=.009;group.add(shadow);let facing=0,initialized=false;
  return {group,model,frame(dt,state,{talking=false,player}={}){
   group.position.set(state.x,floor(state.x,state.z),state.z);
   const goal=talking&&player?Math.atan2(player.x-state.x,player.z-state.z):state.facing;
   if(!initialized){facing=goal;initialized=true;}
   if(!talking)facing=goal;else facing+=Math.atan2(Math.sin(goal-facing),Math.cos(goal-facing))*(1-Math.exp(-Math.max(0,dt)*5));group.rotation.y=facing;
   const atRopeSpot=courtyardRoutes.shepherd.slice(0,2).some(([x,z])=>Math.hypot(state.x-x,state.z-z)<.08);
   figure.frame(dt,{moving:state.moving&&!talking,checking:!state.moving&&!talking&&atRopeSpot,distance:state.distance});
  }};
 }

 if(kind==='family'||kind==='child'){
  const figure=await loadFamilyFigure(kind),model=figure.model,group=new T.Group();
  group.name='NPC · '+(kind==='family'?'Tirzah':'Johan')+' · Rigged';group.add(model);scene.add(group);
  const shadow=contactShadow(kind==='child'?.38:.55,kind==='child'?.30:.43,.74);shadow.position.y=.009;group.add(shadow);
  let facing=0,initialized=false;
  return {group,model,frame(dt,state,{talking=false,player}={}){
   group.position.set(state.x,floor(state.x,state.z),state.z);
   const goal=talking&&player?Math.atan2(player.x-state.x,player.z-state.z):state.facing;
   if(!initialized){facing=goal;initialized=true;}
   if(!talking)facing=goal;else facing+=Math.atan2(Math.sin(goal-facing),Math.cos(goal-facing))*(1-Math.exp(-Math.max(0,dt)*5));group.rotation.y=facing;
   figure.frame(dt,{moving:state.moving&&!talking,distance:state.distance});
  }};
 }

 const file=kind==='youth'?'levite-youth':'npc-'+kind;
 const {scene:model}=await new GLTFLoader().loadAsync('assets/'+file+'.glb?v=3');
 const group=new T.Group();group.name='NPC · '+kind;group.add(model);scene.add(group);
 model.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});
 const shadow=contactShadow(kind==='child'?.43:.67,kind==='child'?.35:.56,.77);shadow.position.y=.014;group.add(shadow);
 const joints={};for(const name of ['Body','Head','L_Arm','R_Arm','L_Foot','R_Foot']){const o=model.getObjectByName('NPC_'+name);if(o)joints[name]={o,p:o.position.clone(),r:o.rotation.clone(),anchor:null,stance:true};}
 // A bound linen neckline conceals the open reconstruction seam at the neck.
 let collarMaterial;model.traverse(o=>{if(o.isMesh&&o.material?.name==='Undyed woven linen')collarMaterial??=o.material;});
 if(joints.Body&&collarMaterial){const base=joints.Body.p.y;const collar=new T.Mesh(new T.LatheGeometry([[.074,1.321],[.074,1.340],[.066,1.354],[.060,1.350],[.065,1.332]].map(([r,y])=>new T.Vector2(r,y-base)),48),collarMaterial);collar.name='Bound linen neckline';collar.scale.z=.65;collar.receiveShadow=true;joints.Body.o.add(collar);}
 const eyeSurfaces=[];model.traverse(o=>{if(o.isMesh&&o.material?.name==='Damp brown eyes'){o.geometry=o.geometry.clone();o.geometry.computeBoundingBox();const center=o.geometry.boundingBox.getCenter(new T.Vector3());o.geometry.translate(0,-center.y,0);o.position.y+=center.y*o.scale.y;eyeSurfaces.push({o,scale:o.scale.y});}});
 const expressions=[];model.traverse(o=>{if(o.morphTargetDictionary)expressions.push(o);});
 const seed={youth:.3,widow:1.5,artisan:2.8,shepherd:3.7,family:4.3,child:5.7}[kind];let elapsed=0,talkTime=0,wasTalking=false,lastFacing=0;
 const foot=(joint,phase,moving,dt)=>{
  if(!joint)return;const {o,p,r}=joint;const stance=phase<.60,u=T.MathUtils.clamp((phase-.60)/.40,0,1);
  o.rotation.x=r.x;
  if(!moving){o.position.lerp(p,1-Math.exp(-dt*7));joint.anchor=null;joint.stance=true;return;}
  o.position.copy(p);
  o.position.z+=stance?.20-.40*phase/.60:-.20+.40*T.MathUtils.smoothstep(u,0,1);
  o.position.y+=stance?0:.030*Math.sin(Math.PI*u);
  o.parent.updateWorldMatrix(true,false);
  const world=()=>o.parent.localToWorld(o.position.clone());
  if(!joint.anchor)joint.anchor=world();
  if(stance){if(!joint.stance)joint.anchor=world();const local=o.parent.worldToLocal(joint.anchor.clone());o.position.x=local.x;o.position.z=local.z;}
  else{if(joint.stance){joint.takeoff=joint.anchor.clone();joint.start=u;}joint.takeoff??=world();const landing=o.parent.localToWorld(p.clone().add(new T.Vector3(0,0,.20)));const travel=T.MathUtils.smoothstep((u-(joint.start??0))/Math.max(.01,1-(joint.start??0)),0,1);const local=o.parent.worldToLocal(joint.takeoff.clone().lerp(landing,travel));o.position.x=local.x;o.position.z=local.z;}
  joint.stance=stance;
 };
 return {group,model,frame(dt,state,{talking=false,player}={}){
  elapsed+=dt;if(talking&&!wasTalking)talkTime=0;talkTime+=dt;wasTalking=talking;
  group.position.set(state.x,floor(state.x,state.z)-.012,state.z);
  const facing=talking&&player?Math.atan2(player.x-state.x,player.z-state.z):state.facing;
  const difference=Math.atan2(Math.sin(facing-lastFacing),Math.cos(facing-lastFacing));lastFacing+=difference*(1-Math.exp(-dt*7));group.rotation.y=lastFacing;
  const phase=(state.distance/(kind==='child'?.46:.66)+.30)%1,swing=state.moving?Math.cos(phase*Math.PI*2):0;
  const working=!state.moving&&!talking&&/整理|检查|织线|饼/.test(state.activity);
  const body=joints.Body,head=joints.Head;
  const headHeight=kind==='child'?1.07:1.46;const lookUp=talking&&player?-T.MathUtils.clamp(Math.atan2(player.y-(group.position.y+headHeight),Math.max(.6,Math.hypot(player.x-state.x,player.z-state.z))),-.16,.16):0;
  if(body){body.o.position.y=body.p.y+.004*Math.abs(swing);body.o.rotation.z=body.r.z+.009*swing;}
  if(head){head.o.rotation.y=head.r.y+(talking?.025*Math.sin(elapsed*1.4):.065*Math.sin(elapsed*.48+seed));head.o.rotation.x=head.r.x+lookUp+(talking?.012*Math.sin(elapsed*2):(working?.08+.012*Math.sin(elapsed):.012*Math.sin(elapsed*.8+seed)));}
  for(const [name,sign]of [['L_Arm',1],['R_Arm',-1]]){const arm=joints[name];if(arm){arm.o.rotation.x=arm.r.x+.075*swing*sign+(working?-.055-.025*Math.sin(elapsed*2.2):0);arm.o.rotation.z=arm.r.z+(talking&&name==='R_Arm'?-.035*Math.sin(Math.min(talkTime,3)*Math.PI/3):0);}}
  foot(joints.L_Foot,phase,state.moving,dt);foot(joints.R_Foot,(phase+.5)%1,state.moving,dt);
  const cycle=(elapsed+seed)%(4.2+seed*.21),blink=cycle<.15?Math.sin(cycle/.15*Math.PI):0;
  for(const eye of eyeSurfaces)eye.o.scale.y=eye.scale*(1-.96*blink);
  for(const object of expressions){const dict=object.morphTargetDictionary,weights=object.morphTargetInfluences;
   if(dict.WarmSmile!==undefined)weights[dict.WarmSmile]=talking?.68:.24;
   if(dict.Blink!==undefined)weights[dict.Blink]=blink;
   if(dict.Speech!==undefined)weights[dict.Speech]=talking&&talkTime<3?.20+.18*Math.sin(talkTime*8):0;
  }
 }};
}
