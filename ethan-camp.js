import * as T from './vendor/three.module.js';
import {loadBull} from './offering-bull.js?v=4';

// The trial walk stays outside the court and passes north of the family shelter.
export const ethanEscortRoute=[
 {x:18.4,z:35.8},{x:15.2,z:37},{x:10.8,z:36.2},
 {x:4,z:35.7},{x:0,z:31.8},{x:0,z:27.8},
];
const START=ethanEscortRoute[0],END=ethanEscortRoute.at(-1);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

/** Ground-plane motion, independent of model loading and animation. */
export function createEthanEscort(floor=()=>0){
 const position=new T.Vector3(START.x,floor(START.x,START.z),START.z);
 let started=false,finished=false,routeIndex=1,travelled=0,heading=0,weight=0,waiting='not-started',distanceToBull=Infinity,pausedByState=false,spacingHold=false;
 function snapshot(){return {ready:true,started,finished,waiting,routeIndex,next:{...(ethanEscortRoute[routeIndex]||END)},position:position.clone(),travelled,heading,weight,distanceToBull};}
 function setEscort(change={}){
  if(typeof change.paused==='boolean')pausedByState=change.paused;
  if(change.completed===true){started=true;finished=true;routeIndex=ethanEscortRoute.length-1;position.set(END.x,floor(END.x,END.z),END.z);travelled=ethanEscortRoute.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p.x-ethanEscortRoute[i].x,p.z-ethanEscortRoute[i].z),0);heading=0;weight=0;waiting='finished';spacingHold=false;}
  else if(change.started===false&&started){started=false;finished=false;routeIndex=1;travelled=0;position.set(START.x,floor(START.x,START.z),START.z);heading=0;weight=0;waiting='not-started';spacingHold=false;}
  else if(change.started===true)started=true;
  return snapshot();
 }
 function frame(dt,{player,escortEnabled=false,paused=false}={}){
  const delta=Math.max(0,Math.min(Number.isFinite(dt)?dt:0,.1));
  distanceToBull=player?Math.hypot(player.x-position.x,player.z-position.z):Infinity;
  // Once close spacing stops the walk, allow a little extra room before resuming.
  if(distanceToBull<=1.45)spacingHold=true;
  else if(distanceToBull>=1.85)spacingHold=false;
  let moving=false;
  if(finished)waiting='finished';
  else if(!started||!escortEnabled)waiting='not-started';
  else if(paused||pausedByState)waiting='paused';
  else if(!player||distanceToBull>4.5)waiting='too-far';
  else {
   const next=ethanEscortRoute[routeIndex],dx=next.x-position.x,dz=next.z-position.z,length=Math.hypot(dx,dz);
   const ux=length?dx/length:0,uz=length?dz/length:0;
   const ahead=(player.x-position.x)*ux+(player.z-position.z)*uz;
   if(ahead<.45)waiting='walk-ahead';
   else if(spacingHold)waiting='give-space';
   else {
    // The source bull faces -Z. Turn on the spot before taking a forward step.
    const goal=Math.atan2(-dx,-dz),turn=wrap(goal-heading),maxTurn=1.6*delta;
    heading+=T.MathUtils.clamp(turn,-maxTurn,maxTurn);
    if(Math.abs(wrap(goal-heading))>.035)waiting='turning';
    else {
     const step=Math.min(length,.75*delta),nx=position.x+ux*step,nz=position.z+uz*step;
     if(Math.hypot(player.x-nx,player.z-nz)<1.35)waiting='give-space';
     else {
      position.set(nx,floor(nx,nz),nz);travelled+=step;moving=step>0;waiting='walking';
      if(length<=step+1e-6){
       position.set(next.x,floor(next.x,next.z),next.z);
       if(routeIndex===ethanEscortRoute.length-1){finished=true;waiting='finished';moving=false;}
       else routeIndex++;
      }
     }
    }
   }
  }
  weight=T.MathUtils.lerp(weight,moving?1:0,1-Math.exp(-delta*9));
  if(weight<.001)weight=0;
  distanceToBull=player?Math.hypot(player.x-position.x,player.z-position.z):Infinity;
  return snapshot();
 }
 return {frame,setEscort,status:snapshot};
}

function contact(width,depth,opacity=.5){
 const size=32,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const r=((x-15.5)/15.5)**2+((y-15.5)/15.5)**2,a=Math.max(0,1-r);
  data.set([29,24,17,Math.round(a*a*opacity*220)],4*(y*size+x));
 }
 const map=new T.DataTexture(data,size,size);map.needsUpdate=true;
 const mesh=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}));
 mesh.rotation.x=-Math.PI/2;return mesh;
}
function cylinderBetween(a,b,radius,material){
 const start=new T.Vector3(...a),end=new T.Vector3(...b),direction=end.clone().sub(start);
 const mesh=new T.Mesh(new T.CylinderGeometry(radius*.92,radius,direction.length(),8),material);
 mesh.position.copy(start).add(end).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());return mesh;
}

/** Reuses the existing bull; the loose rope remains on its post, away from necks. */
export function createEthanCamp(scene,floor=()=>0,{loadFigure=loadBull}={}){
 const group=new T.Group();group.name='Ethan · livestock resting place';scene.add(group);
 const base=floor(20.1,36.3);group.position.set(20.1,base,36.3);
 const wood=new T.MeshStandardMaterial({color:0x7b6448,roughness:.96,envMapIntensity:.2});
 const rope=new T.MeshStandardMaterial({color:0x9f8a65,roughness:1,envMapIntensity:.12});
 const straw=new T.MeshStandardMaterial({color:0xa28d5c,roughness:1,envMapIntensity:.12});
 const water=new T.MeshPhysicalMaterial({color:0x615b44,roughness:.25,metalness:0,transparent:true,opacity:.75,clearcoat:.4,envMapIntensity:.6});
 const add=(name,geometry,material,x,y,z)=>{const m=new T.Mesh(geometry,material);m.name=name;m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;group.add(m);return m;};
 // An open trough, rather than a solid box with a painted-on water surface.
 for(const x of[-.43,.43])add('Stout runner supporting the watering trough',new T.BoxGeometry(.13,.065,.59),wood,x,.0325,0);
 add('Low hand-worked watering trough base',new T.BoxGeometry(1.12,.10,.56),wood,0,.11,0);
 for(const z of[-.285,.285])add('Trough long wooden rim',new T.BoxGeometry(1.20,.26,.065),wood,0,.255,z);
 for(const x of[-.59,.59])add('Trough short wooden rim',new T.BoxGeometry(.065,.26,.58),wood,x,.255,0);
 add('Still water below the worn trough rim',new T.PlaneGeometry(1.105,.505),water,0,.28,0).rotation.x=-Math.PI/2;
 const troughShadow=contact(1.6,.9,.7);troughShadow.position.y=.009;group.add(troughShadow);
 const post=cylinderBetween([.80,0,-.77],[.80,.87,-.77],.045,wood);post.name='Tether post with its spare rope';post.castShadow=post.receiveShadow=true;group.add(post);
 for(let i=0;i<3;i++){
  const loop=add('Loose rope coil on the post',new T.TorusGeometry(.067,.010,6,18),rope,.80,.71-i*.044,-.77);loop.rotation.x=Math.PI/2;
 }
 const tailCurve=new T.CatmullRomCurve3([new T.Vector3(.86,.68,-.77),new T.Vector3(.94,.45,-.73),new T.Vector3(.92,.12,-.64),new T.Vector3(.79,.02,-.48)]);
 add('Short loose rope end, clear of the animal',new T.TubeGeometry(tailCurve,18,.008,5,false),rope,0,0,0);
 const hayGeometry=new T.BufferGeometry(),positions=[];
 let seed=28193;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<62;i++){
  const x=(random()-.5)*.77,z=1.03+(random()-.5)*.52,y=.012+random()*.045,angle=random()*Math.PI,length=.10+random()*.17;
  positions.push(x,y,z,x+Math.cos(angle)*length,y+.006,z+Math.sin(angle)*length);
 }
 hayGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 const hay=new T.LineSegments(hayGeometry,new T.LineBasicMaterial({color:0xa28d5c}));hay.name='A small scatter of dry fodder';group.add(hay);
 // A shallow hollow beneath the hay hints at repeated use without giant stones.
 const hayShadow=contact(.93,.65,.3);hayShadow.position.set(.05,.008,1.05);group.add(hayShadow);

 const escort=createEthanEscort(floor);let figure=null,loading=null,error=null,age=0;
 const scratch=new T.Vector3();let head=null,body=null,foreleg=null;
 const targetSets={head:[],legs:[],body:[]};
 const meshes=node=>{const list=[];node?.traverse(o=>{if(o.isMesh)list.push(o);});return list;};
 function applyPose(state){if(!figure)return;figure.group.position.copy(state.position);figure.group.rotation.y=state.heading;figure.group.updateMatrixWorld(true);figure.frame(state.travelled,state.weight,age);figure.group.updateMatrixWorld(true);}
 function requestFigure(){
  if(loading)return loading;error=null;
  loading=Promise.resolve().then(loadFigure).then(loaded=>{
   figure=loaded;figure.group.name='Ethan · bull for observation';scene.add(figure.group);
   head=figure.group.getObjectByName('Bull_Head');body=figure.group.getObjectByName('Bull_Body');foreleg=figure.group.getObjectByName('Bull_FL_Toe');
   targetSets.head.push(...meshes(head));
   for(const side of ['FL','FR','HL','HR'])targetSets.legs.push(...meshes(figure.group.getObjectByName('Bull_'+side+'_Upper')));
   // Exclude articulated limbs and head from the body picking target.
   for(const child of body?.children||[])if(child.isMesh)targetSets.body.push(child);
   if(!targetSets.body.length)targetSets.body.push(...meshes(body).filter(o=>!targetSets.head.includes(o)&&!targetSets.legs.includes(o)));
   applyPose(escort.status());return figure.group;
  }).catch(cause=>{error=String(cause?.message||cause);loading=null;return null;});
  return loading;
 }
 const ready=requestFigure();
 function escortStatus(){return {...escort.status(),ready:!!figure,error};}
 function getHotspot(id){
  if(!figure){const p=escort.status().position;p.y+=id==='legs'?.22:id==='head'?1.18:.95;return p;}
  figure.group.updateMatrixWorld(true);
  if(id==='head'&&head){head.getWorldPosition(scratch);scratch.y+=.015;}
  else if(id==='legs'&&foreleg){foreleg.getWorldPosition(scratch);scratch.y+=.13;}
  else if(body){body.getWorldPosition(scratch);scratch.y+=.02;}
  else scratch.copy(figure.group.position).add(new T.Vector3(0,1,0));
  return scratch.clone();
 }
 return {
  group,ready,retry:requestFigure,bullGroup:()=>figure?.group||null,getHotspot,
  inspectTargets:id=>targetSets[id]||[],escortStatus,
  setEscort(change){const s=escort.setEscort(change);applyPose(s);return escortStatus();},
  frame(dt,options={}){const delta=Math.max(0,Math.min(Number.isFinite(dt)?dt:0,.1));age+=delta;const s=escort.frame(delta,{...options,escortEnabled:!!figure&&options.escortEnabled});applyPose(s);return escortStatus();},
  blocks(x,z){
   const trough=Math.abs(x-20.1)<.77&&Math.abs(z-36.3)<.49;
   const post=Math.hypot(x-20.90,z-35.53)<.29;
   const b=figure?.group;
   if(!b)return trough||post;
   // Keep the player's body clear of the torso; reaching the face/hooves remains possible.
   const dx=x-b.position.x,dz=z-b.position.z,c=Math.cos(b.rotation.y),s=Math.sin(b.rotation.y),localX=c*dx-s*dz,localZ=s*dx+c*dz;
   return trough||post||(Math.abs(localX)<.56&&localZ>-.95&&localZ<.91);
  },
 };
}
