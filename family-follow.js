// Deterministic companion steering; no teleports or shared adult step phase.
export function createFamilyFollower(){
 let position=null,goal=null,speed=0,distance=0,facing=0,time=0;
 const state={x:0,z:0,distance:0,facing:0,time:0,moving:false,strength:0,activity:'陪在母亲身边'};
 return {state,frame(dt,{mother,motherFacing=mother?.facing??0,paused=false,player}={}){
  const delta=Math.max(0,Math.min(dt,.05));time+=delta;
  if(!mother)return state;
  const forward={x:Math.sin(motherFacing),z:Math.cos(motherFacing)},right={x:Math.cos(motherFacing),z:-Math.sin(motherFacing)};
  const desired={x:mother.x-.70*forward.x+.55*right.x,z:mother.z-.70*forward.z+.55*right.z};
  position??={...desired};goal??={...desired};
  const smoothing=1-Math.exp(-delta*4);goal.x+=(desired.x-goal.x)*smoothing;goal.z+=(desired.z-goal.z)*smoothing;
  const dx=goal.x-position.x,dz=goal.z-position.z,length=Math.hypot(dx,dz),targetSpeed=paused||length<.15?0:Math.min(.67,Math.max(0,(length-.10)*1.5));
  speed+=(targetSpeed-speed)*(1-Math.exp(-delta*6));
  let vx=length?dx/length:0,vz=length?dz/length:0;
  const mx=position.x-mother.x,mz=position.z-mother.z,md=Math.hypot(mx,mz),nx=mx/Math.max(.001,md),nz=mz/Math.max(.001,md),inward=vx*nx+vz*nz;
  if(md<.96&&inward<0){vx-=nx*inward;vz-=nz*inward;const tangent=Math.hypot(vx,vz);if(tangent>.001){vx/=tangent;vz/=tangent;}}
  const step=paused?0:Math.min(length,speed*delta);let x=position.x+vx*step,z=position.z+vz*step;
  if(!paused){const d=Math.hypot(x-mother.x,z-mother.z);if(d<.75){x=mother.x+(x-mother.x)/Math.max(.001,d)*.75;z=mother.z+(z-mother.z)/Math.max(.001,d)*.75;}}
  const blocked=player&&Math.hypot(x-player.x,z-player.z)<.70;
  if(paused||blocked){x=position.x;z=position.z;speed=0;}
  const travel=Math.hypot(x-position.x,z-position.z),moving=travel>.0001;
  if(moving){facing=Math.atan2(x-position.x,z-position.z);distance+=travel;}
  position.x=x;position.z=z;
  Object.assign(state,{x,z,facing,distance,time,moving,strength:moving?1:0,travel,activity:'陪在母亲身边'});return state;
 }};
}
