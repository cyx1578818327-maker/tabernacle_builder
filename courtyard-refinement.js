import { crafted } from './material-craft.js?v=2';
import * as T from './vendor/three.module.js';
import { surfacePattern } from './offering-materials.js';

// Work on disconnected pieces of the exported, material-merged meshes.
function pieces(mesh) {
  const g=mesh.geometry, p=g.attributes.position, n=p.count;
  const parent=Int32Array.from({length:n},(_,i)=>i);
  const find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
  const join=(a,b)=>{parent[find(a)]=find(b);};
  const seen=new Map();
  for(let i=0;i<n;i++){
    const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*100000)).join(',');
    if(seen.has(key))join(i,seen.get(key));else seen.set(key,i);
  }
  const idx=g.index?.array??Uint32Array.from({length:n},(_,i)=>i);
  for(let i=0;i<idx.length;i+=3){join(idx[i],idx[i+1]);join(idx[i],idx[i+2]);}
  const groups=new Map(), point=new T.Vector3();
  for(let i=0;i<n;i++){
    const root=find(i);if(!groups.has(root))groups.set(root,{vertices:[],box:new T.Box3()});
    const part=groups.get(root);part.vertices.push(i);
    point.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);part.box.expandByPoint(point);
  }
  return {groups,find,idx};
}
export function smallerNearbyRocks(mesh) {
  const p=mesh.geometry.attributes.position, inv=mesh.matrixWorld.clone().invert(),v=new T.Vector3();
  for(const part of pieces(mesh).groups.values()){
    const c=part.box.getCenter(new T.Vector3()), size=part.box.getSize(new T.Vector3());
    if(Math.abs(c.x)>90||Math.abs(c.z)>90||Math.max(size.x,size.y,size.z)>4)continue;
    const near=Math.abs(c.x)<32&&Math.abs(c.z)<38;
    const anchor=new T.Vector3(c.x,part.box.min.y+size.y*.12,c.z);
    const k=near?.30:.55;
    for(const i of part.vertices){v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld).sub(anchor);v.x*=k;v.z*=k;v.y*=k*.7;v.add(anchor).applyMatrix4(inv);p.setXYZ(i,v.x,v.y,v.z);}
  }
  p.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();
}
export function refineBasin(mesh,scene) {
  const {groups,find,idx}=pieces(mesh), remove=new Set();
  for(const [root,{box}] of groups){
    const height=box.max.y-box.min.y;
    if(box.max.y<.61 || (box.min.y<.12&&box.max.y<1.05&&height>.4))remove.add(root);
  }
  const keep=[];
  for(let i=0;i<idx.length;i+=3)if(!remove.has(find(idx[i])))keep.push(idx[i],idx[i+1],idx[i+2]);
  mesh.geometry.setIndex(keep);
  const copper=new T.MeshStandardMaterial({color:0xd2a16b,metalness:.82,roughness:.43,envMapIntensity:1.65,...surfacePattern('copper'),bumpScale:.0045,side:T.DoubleSide});
  mesh.material=crafted(copper,"wet-copper");
  const pos=mesh.geometry.attributes.position,uv=new Float32Array(pos.count*2),point=new T.Vector3();
  for(let i=0;i<pos.count;i++) {point.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);uv[i*2]=Math.atan2(point.z-4,point.x)/Math.PI*2;uv[i*2+1]=point.y*3;}
  mesh.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
  const pedestal=new T.Mesh(new T.LatheGeometry([
    [.001,-.025],[.40,-.025],[.455,.008],[.455,.065],[.43,.095],[.35,.13],
    [.30,.19],[.245,.39],[.235,.52],[.28,.635],[.32,.67]
  ].map(([r,y])=>new T.Vector2(r,y)),96),copper.clone());
  pedestal.material.color.setHex(0x996236);pedestal.material.roughness=.44;
  pedestal.position.z=4;pedestal.castShadow=pedestal.receiveShadow=true;pedestal.name='Heavy bronze pedestal · artistic reconstruction';scene.add(pedestal);
  const rim=new T.Mesh(new T.TorusGeometry(.777,.017,12,128),copper.clone());
  rim.material=crafted(rim.material,"wet-copper");
  rim.material.color.setHex(0xcf985a);rim.material.roughness=.27;
  rim.rotation.x=Math.PI/2;rim.position.set(0,1.284,4);rim.castShadow=true;scene.add(rim);
  // Dark seams and rolled shoulders establish the mass of the bronze foot.
  for(const [radius,y] of [[.442,.073],[.34,.145],[.262,.565]]){
    const seam=new T.Mesh(new T.TorusGeometry(radius,.009,8,96),copper.clone());
    seam.material.color.setHex(0x6e4529);seam.rotation.x=Math.PI/2;seam.position.set(0,y,4);scene.add(seam);
  }
}
export function basinWater(mesh) {
  const pattern=surfacePattern('copper');
  mesh.material=crafted(new T.MeshPhysicalMaterial({color:0x72746b,metalness:.55,roughness:.17,clearcoat:1,clearcoatRoughness:.12,side:T.DoubleSide}),'water');
}
