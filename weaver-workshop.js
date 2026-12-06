import * as T from './vendor/three.module.js';
import { makeWovenMaterial } from './woven-textiles.js?v=2';

// The sample rack stands west of the original bench, outside Adi's walking line.
const RACK={x:-16.8,z:32.4};
const ORDER=['coloured','goat','linen'];
const DESTINATIONS=new Set(['court','screen','cover']);

function joinMeshes(parent,material,name){
 const parts=parent.children.filter(o=>o.isMesh&&o.material===material);
 if(parts.length<2)return;
 parent.updateMatrixWorld(true);
 const channels={position:[],normal:[],uv:[]};
 for(const o of parts){
  let g=o.geometry.clone().applyMatrix4(o.matrix);
  if(g.index){const original=g;g=g.toNonIndexed();original.dispose();}
  for(const channel of Object.keys(channels))channels[channel].push(g.attributes[channel].array.slice());
  g.dispose();o.geometry.dispose();parent.remove(o);
 }
 const g=new T.BufferGeometry();
 for(const [channel,arrays]of Object.entries(channels)){
  const data=new Float32Array(arrays.reduce((n,a)=>n+a.length,0));let offset=0;
  for(const a of arrays){data.set(a,offset);offset+=a.length;}
  g.setAttribute(channel,new T.BufferAttribute(data,channel==='uv'?2:3));
 }
 g.computeBoundingBox();g.computeBoundingSphere();
 const mesh=new T.Mesh(g,material);mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
}

function sampleGeometry(width,height){
 const g=new T.PlaneGeometry(width,height,24,24),a=g.attributes.position;
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i),down=(height/2-y)/height;
  a.setY(i,y-.012*(1-(x/(width/2))**2));
  a.setZ(i,.010*Math.sin(x*28)+.025*Math.sin(x*12+y*5)*down+.008*Math.sin(y*19+x*6)*down);
 }
 g.computeVertexNormals();return g;
}

function shadowMesh(ground){
 const size=48,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const edge=Math.max(0,1-((x-23.5)/23.5)**2-((y-23.5)/23.5)**2);
  data.set([32,25,18,Math.round(edge*edge*85)],4*(y*size+x));
 }
 const texture=new T.DataTexture(data,size,size);texture.needsUpdate=true;
 const g=new T.PlaneGeometry(.94,3.04,4,12);g.rotateX(-Math.PI/2);
 const a=g.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,ground(a.getX(i),a.getZ(i))+.009);g.computeVertexNormals();
 const shadow=new T.Mesh(g,new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}));
 shadow.name='Soft contact shadow beneath the textile sample rack';return shadow;
}

/** Three handling samples; their positions do not encode the assignment answer. */
export function createWeaverWorkshop(scene,floor=()=>0){
 const group=new T.Group();group.name='Adi · textile handling samples';
 const base=floor(RACK.x,RACK.z);group.position.set(RACK.x,base,RACK.z);scene.add(group);
 const ground=(x,z)=>floor(RACK.x+x,RACK.z+z)-base;
 const wood=new T.MeshStandardMaterial({color:0x786046,roughness:.96,envMapIntensity:.2});
 const cord=new T.MeshStandardMaterial({color:0x9c8965,roughness:1,envMapIntensity:.15});
 const tagMaterial=new T.MeshStandardMaterial({color:0xb99b61,roughness:.93,envMapIntensity:.2});
 const mesh=(name,geometry,material,position,parent=group)=>{
  const o=new T.Mesh(geometry,material);o.name=name;o.position.set(...position);o.castShadow=o.receiveShadow=true;parent.add(o);return o;
 };
 const box=(name,size,position)=>mesh(name,new T.BoxGeometry(...size),wood,position);
 const between=(name,from,to,radius,material=wood)=>{
  const a=new T.Vector3(...from),b=new T.Vector3(...to),delta=b.clone().sub(a);
  const o=mesh(name,new T.CylinderGeometry(radius*.88,radius,delta.length(),8),material,a.add(b).multiplyScalar(.5).toArray());
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return o;
 };
 const rope=(name,points,radius=.004)=>mesh(name,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.min(96,Math.max(12,points.length*5)),radius,4,false),cord,[0,0,0]);

 for(const z of[-1.28,1.28]){
  const bottom=ground(0,z);
  between('Weathered sample-rack upright',[0,bottom,z],[0,1.91,z],.032);
  box('Wide low rack foot',[.66,.065,.15],[0,bottom+.035,z]);
  between('Braced foot joint',[-.26,bottom+.065,z],[0,bottom+.46,z],.018);
  between('Braced foot joint',[.26,bottom+.065,z],[0,bottom+.46,z],.018);
 }
 between('Crossbar above the samples',[0,1.88,-1.36],[0,1.88,1.36],.029);
 between('Low rack stretcher',[0,.23,-1.28],[0,.23,1.28],.023);
 box('Narrow shelf for yarn and shuttle',[.20,.035,2.33],[.055,.36,0]);
 group.add(shadowMesh(ground));

 const samples={},sampleGroups={},homePositions={},markers={};
 for(let index=0;index<ORDER.length;index++){
  const kind=ORDER[index],z=(index-1)*.86;
  const holder=new T.Group();holder.name='Handling sample · '+kind;holder.position.set(.052,1.225,z);group.add(holder);
  const material=makeWovenMaterial(kind,kind==='goat'?{repeatX:10,repeatY:15}:{repeatX:16,repeatY:24});material.side=T.DoubleSide;
  const cloth=mesh('Inspect textile · '+kind,sampleGeometry(.66,.95),material,[0,0,0],holder);cloth.rotation.y=Math.PI/2;
  cloth.userData={weaverSample:kind,interaction:'inspect-textile'};
  between('Smooth dowel carrying a cloth sample',[.045,1.715,z-.355],[.045,1.715,z+.355],.013);
  for(const side of[-1,1]){
   rope('Sample hanging cord',[[0,1.88,z+side*.27],[.075,1.87,z+side*.27],[.079,1.71,z+side*.27],[.046,1.695,z+side*.27],[.021,1.72,z+side*.27]],.0035);
  }
  const marker=new T.Group();marker.name='Attached assignment token · '+kind;holder.add(marker);marker.visible=false;
  const tag=mesh('Unlettered assignment token · '+kind,new T.CylinderGeometry(.055,.055,.009,16),tagMaterial,[.06,-.575,0],marker);tag.rotation.z=Math.PI/2;
  mesh('Short cord attaching the token to its sample',new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.025,-.470,0),new T.Vector3(.058,-.495,.008),new T.Vector3(.06,-.525,0)]),10,.0015,4,false),cord,[0,0,0],marker);
  // The token has no destination wording or success colour. Its meaning is
  // supplied by the bilingual task UI, including when the choice is incorrect.
  marker.userData={weaverSample:kind,role:'assignment-marker',destination:null};
  markers[kind]=marker;sampleGroups[kind]=holder;homePositions[kind]=holder.position.clone();
  const position=new T.Vector3();cloth.getWorldPosition(position);
  samples[kind]={position,objects:[cloth]};

  const yarn=mesh('Small wound yarn ball · '+kind,new T.SphereGeometry(.074,16,10),material,[.075,.448,z]);yarn.scale.set(1,.94,1.08);
  const points=[];
  for(let k=0;k<=84;k++){
   const t=k/84,y=-.064+t*.128,r=.078*Math.sqrt(Math.max(.04,1-(y/.077)**2)),angle=t*Math.PI*15;
   points.push([.075+r*Math.cos(angle),.448+y,z+r*Math.sin(angle)]);
  }
  rope('Crosswound strand around yarn ball',points,.0015);
 }
 // A plain shuttle rests on the shelf, away from the original bench and basket.
 const shuttle=box('Wooden weaving shuttle',[.046,.022,.24],[.075,.397,.43]);shuttle.rotation.y=.22;
 rope('Short cord tied around the shuttle',[[.045,.412,.38],[.075,.424,.38],[.105,.412,.38],[.075,.389,.38],[.045,.412,.38]],.0025);

 joinMeshes(group,wood,'Joined wooden sample rack, dowels, and shuttle');
 joinMeshes(group,cord,'Joined sample cords and wound yarn strands');
 group.updateMatrixWorld(true);
 const updateSamplePositions=()=>{for(const kind of ORDER)samples[kind].objects[0].getWorldPosition(samples[kind].position);};
 updateSamplePositions();
 return {
  group,samples,
  setAssigned(map={}){
   for(const kind of ORDER){
    const destination=map&&DESTINATIONS.has(map[kind])?map[kind]:null;
    const holder=sampleGroups[kind];holder.position.copy(homePositions[kind]);
    if(destination){holder.position.x+=.045;holder.position.y+=.012;}
    holder.userData.assignment=destination;markers[kind].visible=Boolean(destination);markers[kind].userData.destination=destination;
   }
   group.updateMatrixWorld(true);updateSamplePositions();
  },
  blocks(x,z){
   const lx=x-RACK.x,lz=z-RACK.z;
   // A continuous narrow barrier prevents walking through the hanging cloth;
   // the wider feet have their own clearance. The east approach stays open.
   if(Math.abs(lx)<.23&&Math.abs(lz)<1.43)return true;
   return Math.abs(lx)<.43&&[-1.28,1.28].some(p=>Math.abs(lz-p)<.20);
  }
 };
}
