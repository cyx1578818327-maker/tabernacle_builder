import * as T from './vendor/three.module.js';
export const familyTable={x:10.1,z:35.4};
export function createFamilyCamp(scene,floor=()=>0){
 const group=new T.Group();group.name='Tirzah · preparation mat';group.position.set(familyTable.x,floor(familyTable.x,familyTable.z)+.02,familyTable.z);scene.add(group);
 const linen=new T.MeshStandardMaterial({color:0x998365,roughness:1}),wood=new T.MeshStandardMaterial({color:0x795435,roughness:.97}),bread=new T.MeshStandardMaterial({color:0xb98b50,roughness:1});
 function add(geometry,material,x,y,z){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;group.add(m);return m;}
 add(new T.BoxGeometry(1.35,.06,.95),linen,0,.03,0);
 for(let i=0;i<25;i++)add(new T.BoxGeometry(.014,.005,.94),wood,-.62+i*.052,.063,0);
 const basket=add(new T.CylinderGeometry(.38,.29,.28,24,1,true),wood,-.25,.21,0);
 for(let j=0;j<7;j++){const ring=add(new T.TorusGeometry(.30+j*.011,.012,5,32),linen,-.25,.09+j*.039,0);ring.rotation.x=Math.PI/2;}
 for(let i=0;i<4;i++){const b=add(new T.SphereGeometry(.15,16,8),bread,-.35+(i%2)*.20,.27+Math.floor(i/2)*.09,-.10+(i%2)*.12);b.scale.y=.30;}
 const cover=add(new T.BoxGeometry(.58,.014,.52),linen,.35,.09,0);cover.rotation.y=.14;
 return{group,position:group.position,open(){cover.visible=false;},blocks(x,z){return Math.abs(x-familyTable.x)<.86&&Math.abs(z-familyTable.z)<.65;},targets:()=>[basket]};
}
