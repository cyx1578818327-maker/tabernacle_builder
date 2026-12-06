import * as T from './vendor/three.module.js';

const ORIGIN={x:-8.8,z:29.3};
let maps,shadowMap;
const clamp=T.MathUtils.clamp;
function surfaceMaps(){
 if(maps)return maps;
 const size=128,wood=new Uint8Array(size*size*4),linen=new Uint8Array(wood.length),weave=new Uint8Array(wood.length),clay=new Uint8Array(wood.length),reed=new Uint8Array(wood.length),reedHeight=new Uint8Array(wood.length);
 let seed=73591;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const k=4*(y*size+x),noise=random()-.5;
  const grain=Math.sin(x*.31+Math.sin(y*.041)*1.7)+.33*Math.sin(x*1.17+Math.sin(y*.09));
  const knot=Math.exp(-((x-81)**2/75+(y-47)**2/290));
  wood.set([104+grain*10+noise*7-knot*18,78+grain*8+noise*6-knot*12,49+grain*5+noise*5-knot*8,255],k);
  const warp=Math.cos(x*Math.PI/2),weft=Math.cos(y*Math.PI/2),slub=.04*Math.sin(x*.26+y*.09)+.035*Math.sin(y*.17);
  const light=1+.035*warp+.045*weft+slub+noise*.04;
  linen.set([clamp(204*light,0,255),clamp(186*light,0,255),clamp(153*light,0,255),255],k);
  const height=132+warp*20+weft*16+noise*8;weave.set([height,height,height,255],k);
  const rings=Math.sin(y*1.5+Math.sin(x*.055)*.4)*3,mottle=Math.sin(x*.14+y*.11)*5+noise*9;
  clay.set([141+rings+mottle,91+rings*.7+mottle*.6,61+rings*.5+mottle*.4,255],k);
  const row=Math.floor(y/8),column=Math.floor(x/8),over=(row+column)%2;
  const rounded=Math.sin((over?x%8:y%8)/8*Math.PI),fiber=Math.sin((over?y:x)*Math.PI)*2;
  const straw=rounded*17+fiber+noise*7+(over?4:-6);
  reed.set([149+straw,121+straw*.85,77+straw*.6,255],k);
  const reedDepth=80+rounded*90+(over?9:0)+noise*4;reedHeight.set([reedDepth,reedDepth,reedDepth,255],k);
 }
 const texture=(data,color=true)=>{const t=new T.DataTexture(data,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;if(color)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;};
 maps={wood:texture(wood),linen:texture(linen),weave:texture(weave,false),clay:texture(clay),reed:texture(reed),reedHeight:texture(reedHeight,false)};return maps;
}
function contact(width,depth,opacity){
 if(!shadowMap){const size=64,data=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const r=Math.hypot((x-31.5)/31.5,(y-31.5)/31.5),a=Math.max(0,1-r);data.set([37,28,18,Math.round(a*a*150)],4*(y*size+x));}shadowMap=new T.DataTexture(data,size,size);shadowMap.needsUpdate=true;}
 const mesh=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}));mesh.rotation.x=-Math.PI/2;return mesh;
}
function rope(parent,points,material,radius=.005){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 const mesh=new T.Mesh(new T.TubeGeometry(curve,Math.max(12,points.length*5),radius,5,false),material);mesh.castShadow=true;parent.add(mesh);return mesh;
}
function cylinderBetween(parent,a,b,radius,material){
 const from=new T.Vector3(...a),to=new T.Vector3(...b),direction=to.clone().sub(from);
 const mesh=new T.Mesh(new T.CylinderGeometry(radius*.86,radius,direction.length(),10),material);mesh.position.copy(from).add(to).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function clothGeometry(width,depth,segmentsX,segmentsZ,height){
 const g=new T.PlaneGeometry(width,depth,segmentsX,segmentsZ);g.rotateX(-Math.PI/2);
 const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);a.setY(i,height(x,z));}g.computeVertexNormals();return g;
}
function pot(parent,material,x,y,z,scale,name){
 const profile=[[0,0],[.066,0],[.087,.015],[.100,.07],[.108,.125],[.095,.18],[.061,.216],[.048,.239],[.049,.263],[.061,.269],[.061,.281],[.045,.282],[.040,.268],[.041,.246],[.052,.221],[.077,.178],[.089,.124],[.082,.071],[.064,.026],[0,.026]];
 const mesh=new T.Mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),28),material);mesh.name=name;mesh.position.set(x,y,z);mesh.scale.setScalar(scale);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={nayaCamp:true,role:'comparison-only',name};parent.add(mesh);return mesh;
}

/** A small, local-only camp vignette. The flour parcel alone is the offering task. */
export function createNayaCamp(scene,floor=()=>0){
 const group=new T.Group();group.name='Naya · quiet preparation shelter';
 const base=floor(ORIGIN.x,ORIGIN.z);group.position.set(ORIGIN.x,base,ORIGIN.z);scene.add(group);
 const ground=(x,z)=>floor(ORIGIN.x+x,ORIGIN.z+z)-base;
 const m=surfaceMaps(),wood=new T.MeshStandardMaterial({map:m.wood,color:0xb9a386,roughness:.93,envMapIntensity:.24}),ropeMat=new T.MeshStandardMaterial({color:0x9a8560,roughness:1});
 const cloth=new T.MeshStandardMaterial({map:m.linen,bumpMap:m.weave,bumpScale:.0015,color:0xddd4bf,roughness:.99,side:T.DoubleSide,envMapIntensity:.2});
 const canopyMat=cloth.clone();canopyMat.color.set(0xbdb09a);canopyMat.bumpScale=.0011;
 const pottery=new T.MeshStandardMaterial({map:m.clay,color:0xc39d7e,roughness:.95,bumpMap:m.weave,bumpScale:.0004,envMapIntensity:.22});
 const flourMat=new T.MeshStandardMaterial({color:0xe5dcc0,roughness:1,bumpMap:m.weave,bumpScale:.00055,envMapIntensity:.12});
 const wicker=new T.MeshStandardMaterial({map:m.reed,bumpMap:m.reedHeight,bumpScale:.0025,color:0xd1bc91,roughness:1,envMapIntensity:.16});
 const matMaterial=wicker.clone();matMaterial.color.set(0xb8a179);matMaterial.side=T.DoubleSide;
 const mesh=(name,geometry,material,position,parent=group)=>{const o=new T.Mesh(geometry,material);o.name=name;o.position.set(...position);o.castShadow=o.receiveShadow=true;parent.add(o);return o;};
 const box=(name,size,position,material=wood,parent=group)=>mesh(name,new T.BoxGeometry(...size),material,position,parent);

 // Low furniture, with an unobstructed approach from the east.
 const table={x:-.4,z:.08,y:ground(-.4,.08)+.64};
 for(let i=0;i<4;i++)box('Uneven hand-worked tabletop plank',[1.06,.055,.177],[table.x,table.y,table.z-.275+i*.183]);
 for(const x of[-.80,0])for(const z of[-.18,.34]){
  const bottom=ground(x,z);box('Trestle leg',[.064,table.y-bottom,.064],[x,(table.y+bottom)/2,z]);
  const shadow=contact(.22,.22,.58);shadow.position.set(x,bottom+.005,z);group.add(shadow);
 }
 box('Low table stretcher',[.83,.058,.055],[-.4,ground(-.4,.08)+.23,.08]);
 const tableShadow=contact(1.55,1.12,.42);tableShadow.position.set(table.x,ground(table.x,table.z)+.006,table.z);group.add(tableShadow);
 const stoolY=ground(-1.35,.28);box('Worn low seat',[.38,.052,.34],[-1.35,stoolY+.35,.28]);
 for(const x of[-1.49,-1.21])for(const z of[.17,.39])box('Short seat leg',[.042,.33,.042],[x,stoolY+.165,z]);
 const seatShadow=contact(.62,.56,.42);seatShadow.position.set(-1.35,stoolY+.005,.28);group.add(seatShadow);

 // Household objects stay within the existing furniture footprint. The route and
 // the flour inspection approach remain clear; these are not offering ingredients.
 const mat=mesh('Hand-plaited ground mat with a worn uneven edge',clothGeometry(1.85,1.27,24,18,(x,z)=>ground(x-.7,z+.1)+.010+.003*Math.sin(x*23+z*17)),matMaterial,[-.7,0,.1]);
 mat.castShadow=false;mat.userData={role:'household-ground-mat'};
 const fringe=new T.InstancedMesh(new T.BoxGeometry(.004,.002,.045),wicker,44),fringeTransform=new T.Object3D();
 for(let i=0;i<44;i++){const x=-1.57+(i%22)*.081,z=i<22?-.55:.75;fringeTransform.position.set(x,ground(x,z)+.012,z);fringeTransform.rotation.y=.12*Math.sin(i*1.7);fringeTransform.scale.set(1,1,.55+.4*Math.sin(i*.8)**2);fringeTransform.updateMatrix();fringe.setMatrixAt(i,fringeTransform.matrix);}
 fringe.instanceMatrix.needsUpdate=true;fringe.name='Short irregular reed fringe';fringe.receiveShadow=true;group.add(fringe);
 for(const z of[-.522,.722])rope(group,[[-1.60,ground(-1.60,z)+.012,z],[-.7,ground(-.7,z)+.012,z],[.20,ground(.20,z)+.012,z]],wicker,.004);

 const basketOrigin={x:-.48,z:.12,y:ground(-.48,.12)+.018};
 const basketProfile=[[0,0],[.14,0],[.18,.021],[.204,.08],[.222,.21],[.222,.239],[.207,.242],[.205,.217],[.187,.083],[.163,.043],[.13,.027],[0,.027]];
 const basket=mesh('Open woven household basket beneath the preparation table',new T.LatheGeometry(basketProfile.map(p=>new T.Vector2(...p)),28),wicker,[basketOrigin.x,basketOrigin.y,basketOrigin.z]);
 basket.userData={role:'household-storage'};
 const basketRim=mesh('Bound wicker basket rim',new T.TorusGeometry(.216,.009,5,40),wicker,[basketOrigin.x,basketOrigin.y+.24,basketOrigin.z]);basketRim.rotation.x=Math.PI/2;
 for(const sign of[-1,1])rope(group,[[basketOrigin.x+sign*.205,basketOrigin.y+.14,basketOrigin.z-.055],[basketOrigin.x+sign*.25,basketOrigin.y+.20,basketOrigin.z-.04],[basketOrigin.x+sign*.25,basketOrigin.y+.23,basketOrigin.z+.04],[basketOrigin.x+sign*.205,basketOrigin.y+.18,basketOrigin.z+.065]],wicker,.007);
 const basketShadow=contact(.57,.54,.47);basketShadow.position.set(basketOrigin.x,basketOrigin.y-.01,basketOrigin.z);group.add(basketShadow);

 const householdCloth=cloth.clone();householdCloth.color.set(0xaaa190);
 for(let layer=0;layer<3;layer++){
  const folded=mesh('Folded household linen · visible layered hems',clothGeometry(.31,.24,12,10,(x,z)=>.009*Math.sin(x*20+z*11)+.004*Math.cos(z*35)+layer*.011),householdCloth,[-1.35,stoolY+.383,.28]);
  folded.rotation.y=-.1+layer*.025;folded.userData={role:'household-cloth'};
 }
 // The flask is ordinary drinking water beneath the seat, separate from both
 // the comparison jars and the cloth parcel on the preparation table.
 const water=pot(group,pottery,-1.35,stoolY+.015,.28,.90,'Household drinking-water flask · not offering material');
 water.userData={nayaCamp:true,role:'household-water',contents:'drinking-water'};
 const stopper=mesh('Worn wooden stopper in household flask',new T.CylinderGeometry(.046,.034,.035,12),wood,[-1.35,stoolY+.015+.90*.28,.28]);
 rope(group,[[-1.395,stoolY+.20,.28],[-1.35,stoolY+.275,.30],[-1.305,stoolY+.20,.28]],ropeMat,.004);
 const cupProfile=[[0,0],[.039,0],[.047,.016],[.055,.074],[.049,.078],[.041,.021],[0,.014]];
 const cup=mesh('Small drinking cup beside the low seat',new T.LatheGeometry(cupProfile.map(p=>new T.Vector2(...p)),20),pottery,[-1.09,ground(-1.09,.32)+.012,.32]);cup.userData={role:'household-water'};

 // A separate comparison shelf: these jars never enter the flour parcel.
 const shelf={x:-1.27,z:-.68,y:ground(-1.27,-.68)+.24};
 box('Separate comparison shelf',[.56,.055,.38],[shelf.x,shelf.y,shelf.z]);
 for(const x of[-1.47,-1.07])box('Comparison shelf supports',[.065,.23,.23],[x,ground(x,-.68)+.115,-.68]);
 const oil=pot(group,pottery,-1.42,shelf.y+.03,-.68,.60,'Comparison only · oil jar');
 const incense=pot(group,pottery,-1.13,shelf.y+.03,-.68,.48,'Comparison only · incense jar');
 const oilTop=mesh('Oil stays in its comparison jar',new T.CircleGeometry(.023,20),new T.MeshStandardMaterial({color:0x8a7132,roughness:.24}),[-1.42,shelf.y+.03+.258*.60,-.68]);oilTop.rotation.x=-Math.PI/2;oilTop.userData={role:'comparison-only',contents:'oil'};
 const resinMaterial=new T.MeshStandardMaterial({color:0xb78a4b,roughness:.87}),resinGeometry=new T.IcosahedronGeometry(.008,0);
 for(let i=0;i<5;i++){const a=i*2.4;const bit=mesh('Incense resin in separate jar',resinGeometry,resinMaterial,[-1.13+Math.cos(a)*.010,shelf.y+.03+.248*.48,-.68+Math.sin(a)*.010]);bit.userData={role:'comparison-only',contents:'incense'};}
 const shelfShadow=contact(.83,.63,.4);shelfShadow.position.set(shelf.x,ground(shelf.x,shelf.z)+.005,shelf.z);group.add(shelfShadow);

 const parcelGroup=new T.Group();parcelGroup.name='Naya · flour parcel only';parcelGroup.position.set(table.x,table.y+.029,table.z);group.add(parcelGroup);
 const parcel=mesh('Inspect · tied linen flour parcel',new T.SphereGeometry(1,32,20),cloth,[0,.094,0],parcelGroup);parcel.scale.set(.285,.105,.245);
 const closed=parcel.geometry.attributes.position;for(let i=0;i<closed.count;i++){const x=closed.getX(i),y=closed.getY(i),z=closed.getZ(i);closed.setXYZ(i,x*(1+.035*Math.sin(z*17)),y*(1+.035*Math.cos(x*19+z*7)),z*(1+.035*Math.cos(x*15)));}parcel.geometry.computeVertexNormals();
 const closedSeam=new T.Group();parcelGroup.add(closedSeam);
 rope(closedSeam,[[-.27,.091,0],[-.12,.193,.014],[0,.207,.009],[.14,.183,-.011],[.278,.092,0]],ropeMat,.0035);
 rope(closedSeam,[[0,.103,-.24],[-.007,.19,-.12],[.008,.209,0],[.008,.19,.12],[0,.1,.238]],ropeMat,.0035);
 const looseTie=new T.Group();looseTie.name='Loose cord awaiting a careful knot';parcelGroup.add(looseTie);
 rope(looseTie,[[.016,.216,.016],[.12,.22,.05],[.16,.21,-.022],[.10,.20,-.06],[.045,.21,-.015],[-.05,.195,.06],[-.08,.12,.27]],ropeMat,.004);
 const tidyTie=new T.Group();tidyTie.name='Prepared parcel · tightened cord and neat bow';parcelGroup.add(tidyTie);
 rope(tidyTie,[[-.007,.214,-.008],[-.058,.229,-.040],[-.089,.227,-.006],[-.046,.219,.027],[.003,.217,.002],[.061,.229,-.033],[.090,.226,.007],[.045,.219,.03],[.001,.217,.001]],ropeMat,.004);
 rope(tidyTie,[[.0,.216,.0],[.016,.20,.10],[.014,.157,.18]],ropeMat,.004);

 const openedGroup=new T.Group();openedGroup.name='Opened cloth · fine flour is visible';parcelGroup.add(openedGroup);
 const baseCloth=mesh('Inspect · opened linen wrapping',clothGeometry(.79,.68,24,20,(x,z)=>.014+.010*Math.sin(x*30+z*13)+.012*Math.sin(z*29)*(Math.abs(z)/.34)),cloth,[0,0,0],openedGroup);
 const flour=mesh('Inspect · fine flour without oil or incense',new T.SphereGeometry(1,32,16,0,Math.PI*2,0,Math.PI/2),flourMat,[0,.029,0],openedGroup);flour.scale.set(.194,.043,.172);
 const f=flour.geometry.attributes.position;for(let i=0;i<f.count;i++){const x=f.getX(i),y=f.getY(i),z=f.getZ(i);f.setY(i,Math.max(0,y*(1+.025*Math.sin(x*27+z*18))));}flour.geometry.computeVertexNormals();
 const flourDust=new T.InstancedMesh(new T.SphereGeometry(.0019,4,3),flourMat,34),dummy=new T.Object3D();
 for(let i=0;i<34;i++){const angle=i*2.39996,r=.18+(i%5)*.009;dummy.position.set(Math.cos(angle)*r,.033,Math.sin(angle)*r*.84);dummy.scale.setScalar(.4+(i%4)*.22);dummy.updateMatrix();flourDust.setMatrixAt(i,dummy.matrix);}flourDust.instanceMatrix.needsUpdate=true;openedGroup.add(flourDust);
 const openCord=rope(openedGroup,[[.22,.028,-.12],[.31,.025,-.16],[.34,.024,-.05],[.30,.026,.08],[.35,.018,.25]],ropeMat,.0038);
 for(const o of[parcel,baseCloth,flour])o.userData={nayaCamp:true,role:'flour-parcel',interaction:'inspect-flour'};

 // Four slender supports frame the shelter without entering the widow's route.
 const postPoints=[[-1.55,-1.15],[-1.55,.78],[.72,-1.15],[.72,.78]];
 for(const [x,z]of postPoints){const bottom=ground(x,z),height=x<0?2.14:2.29;cylinderBetween(group,[x,bottom,z],[x,height,z],.034,wood);const shadow=contact(.27,.27,.36);shadow.position.set(x,bottom+.005,z);group.add(shadow);}
 cylinderBetween(group,[-1.55,2.14,-1.15],[-1.55,2.14,.78],.026,wood);
 cylinderBetween(group,[.72,2.29,-1.15],[.72,2.29,.78],.026,wood);
 cylinderBetween(group,[-1.55,2.14,-1.15],[.72,2.29,-1.15],.023,wood);
 cylinderBetween(group,[-1.55,2.14,.78],[.72,2.29,.78],.023,wood);
 const canopy=mesh('Heavy woven shade with tension folds',clothGeometry(2.36,2.02,32,24,(x,z)=>2.22+x*.066-.115*(1-(x/1.18)**2)*(1-(z/1.01)**2)+.013*Math.sin(x*15+z*7)),canopyMat,[-.415,0,-.185]);
 for(const z of[-1.15,.78]){
  rope(group,[[-1.55,2.15,z],[-1.82,1.10,z-.12],[-2.0,ground(-2,z-.24)+.05,z-.24]],ropeMat,.006);
  cylinderBetween(group,[-2,ground(-2,z-.24),z-.24],[-2.03,ground(-2,z-.24)+.19,z-.24],.013,wood);
  rope(group,[[.72,2.29,z],[.70,2.32,z+.018],[.68,2.28,z+.03],[.72,2.27,z],[.75,2.30,z-.018]],ropeMat,.005);
 }
 canopy.userData={role:'shelter-cloth'};
 rope(group,[[.72,2.265,.78],[.684,2.28,.80],[.72,2.296,.82],[.756,2.28,.80],[.72,2.265,.78],[.69,2.20,.83],[.70,2.12,.84]],ropeMat,.005);
 rope(group,[[.735,2.28,.79],[.78,2.22,.83],[.765,2.16,.85]],ropeMat,.004);

 // A faint worn strip follows the actual terrain; its soft edges do not read as paving.
 const pathCurve=new T.CatmullRomCurve3([new T.Vector3(2.55,0,-1.6),new T.Vector3(1.85,0,-.9),new T.Vector3(1.15,0,-.28),new T.Vector3(.77,0,-.14)]);
 const pathPositions=[],pathUvs=[],pathIndices=[],steps=26;
 for(let i=0;i<=steps;i++){const t=i/steps,p=pathCurve.getPoint(t),tangent=pathCurve.getTangent(t),width=.31+.025*Math.sin(i*1.7);for(const side of[-1,1]){const x=p.x+tangent.z*width*side,z=p.z-tangent.x*width*side;pathPositions.push(x,ground(x,z)+.006,z);pathUvs.push((side+1)/2,t);}if(i<steps){const n=i*2;pathIndices.push(n,n+2,n+1,n+1,n+2,n+3);}}
 const pathGeo=new T.BufferGeometry();pathGeo.setAttribute('position',new T.Float32BufferAttribute(pathPositions,3));pathGeo.setAttribute('uv',new T.Float32BufferAttribute(pathUvs,2));pathGeo.setIndex(pathIndices);pathGeo.computeVertexNormals();
 const pathTexData=new Uint8Array(32*32*4);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const edge=Math.sin(x/31*Math.PI),disturbance=.68+.32*Math.cos(y*1.2+x*.7);pathTexData.set([164,137,100,Math.round(edge*edge*disturbance*45)],4*(y*32+x));}
 const pathTex=new T.DataTexture(pathTexData,32,32);pathTex.needsUpdate=true;pathTex.colorSpace=T.SRGBColorSpace;
 mesh('Soft foot-worn approach through the sand',pathGeo,new T.MeshBasicMaterial({map:pathTex,transparent:true,opacity:.75,depthWrite:false,side:T.DoubleSide,toneMapped:false}),[0,0,0]);

 // Batch static parts by surface. Animated parcel pieces and instanced fringe
 // keep their own geometry; added household detail costs only a few draw calls.
 group.updateMatrixWorld(true);
 for(const [material,label]of[[wood,'Weathered wooden furniture and shelter frame'],[wicker,'Bound basket reeds and mat edging'],[householdCloth,'Layered folded household linen'],[ropeMat,'Shelter cords and knots']]){
  const parts=group.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.material===material);
  if(!parts.length)continue;
  const buffers={position:[],normal:[],uv:[]};
  for(const o of parts){let g=o.geometry.clone().applyMatrix4(o.matrix);if(g.index){const indexed=g;g=g.toNonIndexed();indexed.dispose();}for(const name of Object.keys(buffers))buffers[name].push(g.attributes[name].array.slice());g.dispose();group.remove(o);o.geometry.dispose();}
  const joined=new T.BufferGeometry();
  for(const [name,arrays]of Object.entries(buffers)){const values=new Float32Array(arrays.reduce((n,a)=>n+a.length,0));let offset=0;for(const a of arrays){values.set(a,offset);offset+=a.length;}joined.setAttribute(name,new T.BufferAttribute(values,name==='uv'?2:3));}
  joined.computeBoundingBox();joined.computeBoundingSphere();mesh(label,joined,material,[0,0,0]);
 }

 const objects=[];
 let opened=false,prepared=false;
 function refresh(){parcel.visible=closedSeam.visible=!opened;looseTie.visible=!opened&&!prepared;tidyTie.visible=!opened&&prepared;openedGroup.visible=opened;baseCloth.visible=flour.visible=opened;group.userData.opened=opened;group.userData.prepared=prepared;objects.splice(0,objects.length,...(opened?[baseCloth,flour]:[parcel]));}
 refresh();group.updateMatrixWorld(true);
 const hotspots=[
  {id:'woven-basket',position:{x:ORIGIN.x+basketOrigin.x,y:base+basketOrigin.y+.20,z:ORIGIN.z+basketOrigin.z},labelZh:'查看编织篮',labelEn:'Look at the woven basket',titleZh:'桌下的收纳篮',titleEn:'A basket beneath the table',bodyZh:'篮身由粗细略有不同的纤条交错编起，口沿用较厚的束条收边。它放在低桌下面，让桌面留给摊开包布、查看细面的工作。',bodyEn:'Uneven plant-fiber strands cross around the basket, with a thicker binding at the rim. Keeping it beneath the low table leaves room above to unfold the wrapping and examine the flour.'},
  {id:'household-cloth-water',position:{x:ORIGIN.x-1.28,y:base+stoolY+.42,z:ORIGIN.z+.28},labelZh:'查看布料与水罐',labelEn:'Look at the cloth and water',titleZh:'遮阴处的日常物件',titleEn:'Everyday things in the shade',bodyZh:'凳上的布折成几层，边缘留着不齐的纤维；下面收着一只塞好口的饮水罐，旁边还有小杯。这些是日常用品，与预备台上的祭物包裹分开放置。',bodyEn:'Folded cloth on the seat shows layered hems and uneven fibers. A stoppered drinking-water flask rests below, with a small cup beside it. These household things are kept apart from the offering parcel on the preparation table.'},
  {id:'shade-cord-mat',position:{x:ORIGIN.x+.72,y:base+2.22,z:ORIGIN.z+.78},labelZh:'查看绳结与地席',labelEn:'Look at the cord and mat',titleZh:'从纤维到遮阴的小棚',titleEn:'Fiber, shade, and a small shelter',bodyZh:'绳子在棚柱上绕紧，垂下短短的绳尾；脚边的地席有交错的编纹和参差的短穗。布、绳和席都能近看出纤维的方向，也能看见日常使用留下的磨损。',bodyEn:'Cord wraps tightly around the shelter post, ending in short loose tails. At your feet, the mat has interlaced strands and an uneven fringe. Look closely at the cloth, cord, and mat for fiber direction and the wear of everyday use.'}
 ];
 return {group,inspectPoint:{x:ORIGIN.x+1.12,z:ORIGIN.z-.20},objects,hotspots,
  setPrepared(value){prepared=Boolean(value);if(prepared)opened=false;refresh();},
  setOpened(value){opened=Boolean(value);if(opened)prepared=false;refresh();},
  blocks(x,z){const lx=x-ORIGIN.x,lz=z-ORIGIN.z;
   if(lx> -1.05&&lx<.25&&lz>-.46&&lz<.61)return true;
   if(lx> -1.68&&lx< -1.02&&lz>-.03&&lz<.59)return true;
   if(lx> -1.67&&lx< -.87&&lz>-.99&&lz<-.37)return true;
   return postPoints.some(([px,pz])=>Math.hypot(lx-px,lz-pz)<.20);
  }
 };
}
