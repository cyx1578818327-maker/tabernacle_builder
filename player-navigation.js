// Left/right controls turn the player; forward always follows the viewing heading.
export function navigationStep(yaw,active,dt,speed){
 const seconds=Math.max(0,Math.min(dt,.065));
 const turn=Number(active.has('right'))-Number(active.has('left'));
 const forward=Number(active.has('forward'))-Number(active.has('back'));
 const nextYaw=yaw+turn*1.4*seconds;
 return {yaw:nextYaw,dx:Math.sin(nextYaw)*forward*speed*seconds,dz:-Math.cos(nextYaw)*forward*speed*seconds};
}
