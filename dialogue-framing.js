import * as T from './vendor/three.module.js';
// Frame the speaker inside the part of the viewport left clear by the dialogue.
export function dialogueComposition(width,height,panel){
 const mobile=width<=640,pad=20,top=mobile?Math.min(190,height*.30):Math.min(110,height*.22);
 const free=mobile?{left:pad,right:width-pad,top,bottom:Math.max(top+80,panel.top-pad)}:{left:pad,right:Math.max(pad+100,panel.left-pad),top,bottom:height-pad};
 return {x:(free.left+free.right)/2,y:(free.top+free.bottom)/2,width:free.right-free.left,height:free.bottom-free.top};
}
export function createDialogueFraming(camera){
 let saved=null;const target=new T.Vector3();
 return {reset(){if(!saved)return;camera.fov=saved.fov;if(saved.view?.enabled){const v=saved.view;camera.setViewOffset(v.fullWidth,v.fullHeight,v.offsetX,v.offsetY,v.width,v.height);}else camera.clearViewOffset();camera.updateProjectionMatrix();saved=null;},
 frame(group,personHeight,width,height,panel){
  saved??={fov:camera.fov,view:camera.view?{...camera.view}:null};
  const space=dialogueComposition(width,height,panel);
  target.copy(group.position);target.y+=personHeight*.54;
  const distance=Math.max(.75,camera.position.distanceTo(target));
  const required=T.MathUtils.radToDeg(2*Math.atan(personHeight*.65/distance*height/Math.max(100,space.height)));
  camera.fov=Math.max(saved.fov,Math.min(105,required));
  camera.lookAt(target);camera.setViewOffset(width,height,width/2-space.x,height/2-space.y,width,height);camera.updateMatrixWorld();
 }};
}
