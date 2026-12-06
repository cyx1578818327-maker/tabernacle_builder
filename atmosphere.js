import * as T from './vendor/three.module.js';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function mistTexture(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(224,211,185,.6)');g.addColorStop(.4,'rgba(206,200,186,.22)');g.addColorStop(1,'rgba(206,200,186,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c);}

export function createDesertAtmosphere(scene,renderer,camera,sun){
 const group=new T.Group();group.name='Distant Sinai ridges and encampment / scenic reconstruction';scene.add(group);
 let seed=961;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const rock=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,side:T.DoubleSide});
 // Periodic smooth noise produces broad shoulders and valleys instead of isolated spikes.
 const ridgeNoise=(angle,frequency,salt)=>{
  const value=n=>{let h=Math.imul((n%frequency+frequency)%frequency+salt*101,374761393);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;};
  const q=angle/(Math.PI*2)*frequency,n=Math.floor(q),t=q-n,blend=t*t*(3-2*t);
  return value(n)*(1-blend)+value(n+1)*blend;
 };
 const ridgeSegments=256,rowWeights=[0,.22,.67,1,.74];
 const ridgePalettes=[0x9a866d,0xa79985,0xb4ad9e];
 for(let layer=2;layer>=0;layer--){
  const vertices=[],indices=[],colors=[],baseRadius=[113,160,214][layer],tone=new T.Color(ridgePalettes[layer]);
  for(let row=0;row<rowWeights.length;row++)for(let i=0;i<=ridgeSegments;i++){
   const a=i/ridgeSegments*Math.PI*2;
   const broad=ridgeNoise(a,7,17+layer*7),shoulder=ridgeNoise(a,15,29+layer*5),detail=ridgeNoise(a,31,53+layer);
   const height=([4,7,10][layer]+Math.pow(broad,1.24)*[14,20,28][layer]+shoulder*[3,4,5][layer]);
   const radius=baseRadius+row*9+ridgeNoise(a,9,71+layer)*7;
   const y=-1.6+height*rowWeights[row]+(row?(.34*Math.sin(a*23+row*.9)+detail*.42)*Math.sin(row/4*Math.PI):0);
   vertices.push(Math.cos(a)*radius,y,Math.sin(a)*radius);
   const light=.90+.08*row/4+.035*shoulder+.018*detail;
   colors.push(tone.r*light,tone.g*light,tone.b*light);
   if(row<4&&i<ridgeSegments){const n=row*(ridgeSegments+1)+i,m=n+ridgeSegments+1;indices.push(n,m,n+1,n+1,m,m+1);}
  }
  const ridgeGeo=new T.BufferGeometry();ridgeGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));ridgeGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));ridgeGeo.setIndex(indices);ridgeGeo.computeVertexNormals();
  const ridge=new T.Mesh(ridgeGeo,rock);ridge.name='Layered Sinai rock ridge '+(layer+1);group.add(ridge);
 }
 // Retain the original placement sequence for tents and dust while changing geometry only.
 for(let i=0;i<=160;i++){rand();rand();}
 const tentPositions=[],tentColors=[],tentIndices=[];
 const clothTone=new T.Color(0x91816a),woodTone=new T.Color(0x594632),ropeTone=new T.Color(0x9a8765),insideTone=new T.Color(0x383128);
 const addTentVertex=(p,color,shade=1)=>{tentPositions.push(...p);tentColors.push(color.r*shade,color.g*shade,color.b*shade);return tentPositions.length/3-1;};
 const addTentTriangle=(a,b,c,color)=>{const n=addTentVertex(a,color);addTentVertex(b,color);addTentVertex(c,color);tentIndices.push(n,n+1,n+2);};
 for(const side of[-1,1]){
  const first=tentPositions.length/3,across=8,along=10;
  for(let j=0;j<=along;j++)for(let i=0;i<=across;i++){
   const u=i/across,v=j/along,x=side*u*1.5,z=-2+v*4;
   const y=2.16-u*1.75-.11*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)+.024*Math.sin(v*Math.PI*8+.6)*u*u;
   addTentVertex([x,y,z],clothTone,.95+.035*Math.cos(v*19+u*9));
   if(i<across&&j<along){const n=first+j*(across+1)+i;tentIndices.push(n,n+1,n+across+1,n+1,n+across+2,n+across+1);}
  }
 }
 // Curved lower edges and loosely folded entrance flaps leave a genuine dark opening.
 const frontFlaps=[
  [[-1.5,.025,-2],[-.41,.035,-2.025],[-.33,.91,-1.955],[0,2.16,-2],[-1.5,.41,-2]],
  [[.43,.035,-1.985],[1.5,.025,-2],[1.5,.41,-2],[0,2.16,-2],[.37,.92,-1.94]],
 ];
 for(let f=0;f<frontFlaps.length;f++){const points=frontFlaps[f],center=[f? .72:-.72,.68,-2.035];for(let i=0;i<points.length;i++)addTentTriangle(center,points[i],points[(i+1)%points.length],clothTone);}
 const back=[[-1.5,.025,2],[1.5,.025,2],[1.5,.41,2],[0,2.16,2],[-1.5,.41,2]];
 for(let i=0;i<back.length;i++)addTentTriangle([0,.69,2.055],back[i],back[(i+1)%back.length],clothTone);
 addTentTriangle([-.42,.025,-1.78],[.43,.025,-1.78],[0,1.84,-1.78],insideTone);
 addTentTriangle([-1.48,.018,-1.98],[1.48,.018,-1.98],[1.48,.018,1.98],insideTone);
 addTentTriangle([-1.48,.018,-1.98],[1.48,.018,1.98],[-1.48,.018,1.98],insideTone);
 const appendTentPrimitive=(geometry,color)=>{
  const first=tentPositions.length/3,p=geometry.attributes.position;
  for(let i=0;i<p.count;i++)addTentVertex([p.getX(i),p.getY(i),p.getZ(i)],color);
  if(geometry.index)for(const index of geometry.index.array)tentIndices.push(first+index);else for(let i=0;i<p.count;i++)tentIndices.push(first+i);
  geometry.dispose();
 };
 const tentPole=(a,b,radius,color,segments=6)=>{
  const from=new T.Vector3(...a),to=new T.Vector3(...b),delta=to.clone().sub(from),g=new T.CylinderGeometry(radius*.85,radius,delta.length(),segments);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));g.translate(...from.add(to).multiplyScalar(.5).toArray());appendTentPrimitive(g,color);
 };
 for(const z of[-1.97,1.97])tentPole([0,0,z],[0,2.23,z],.033,woodTone,8);
 tentPole([0,2.18,-2.06],[0,2.18,2.06],.024,woodTone,8);
 for(const x of[-1.5,1.5])for(const z of[-2,2]){
  const ax=x*1.34,az=z*1.15;tentPole([x,.40,z],[ax,.065,az],.009,ropeTone,5);tentPole([ax,0,az],[ax+.035,.18,az],.015,woodTone,5);
 }
 const tentGeo=new T.BufferGeometry();tentGeo.setAttribute('position',new T.Float32BufferAttribute(tentPositions,3));tentGeo.setAttribute('color',new T.Float32BufferAttribute(tentColors,3));tentGeo.setIndex(tentIndices);tentGeo.computeVertexNormals();tentGeo.computeBoundingSphere();
 const tentMat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,side:T.DoubleSide});
 const tents=new T.InstancedMesh(tentGeo,tentMat,24),dummy=new T.Object3D();tents.name='Draped camp tents with openings and timber supports';
 for(let i=0;i<24;i++){
  const a=i/24*Math.PI*2+.03*rand(),r=43+rand()*30;
  dummy.position.set(Math.cos(a)*r,-.12,Math.sin(a)*r);dummy.rotation.y=a+.4;dummy.scale.setScalar(.8+rand()*.35);dummy.updateMatrix();tents.setMatrixAt(i,dummy.matrix);
  const tint=new T.Color().setRGB(.91+(i%4)*.025,.91+(i%3)*.022,.90+(i%5)*.018);tents.setColorAt(i,tint);
 }
 tents.castShadow=tents.receiveShadow=true;group.add(tents);
 const dustGeo=new T.BufferGeometry(),dustPositions=new Float32Array(160*3),home=[];
 for(let i=0;i<160;i++)home.push([(rand()-.5)*58,.3+rand()*4.8,(rand()-.5)*64,rand()]);
 dustGeo.setAttribute('position',new T.BufferAttribute(dustPositions,3));
 const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xf1dab0,size:.018,map:mistTexture(),transparent:true,opacity:.30,depthWrite:false}));dust.frustumCulled=false;scene.add(dust);
 // Render only distant scenery through the heat distortion; UI and near objects remain sharp.
 const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:true,samples:4});target.depthTexture=new T.DepthTexture(1,1);
 const uniforms={image:{value:target.texture},depth:{value:target.depthTexture},time:{value:0},near:{value:camera.near},far:{value:camera.far},strength:{value:1}};
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D image;uniform sampler2D depth;uniform float time,near,far,strength;varying vec2 vUv;
 void main(){float d=texture2D(depth,vUv).r;float distance=near*far/(far-d*(far-near));float band=smoothstep(.12,.37,vUv.y)*(1.-smoothstep(.62,.82,vUv.y));float haze=smoothstep(32.,80.,distance)*band*strength;vec2 q=vUv+vec2(sin(vUv.y*211.+time*2.2)*.00065,sin(vUv.x*137.-time*1.7)*.00023)*haze;gl_FragColor=texture2D(image,q);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 vec3 c=gl_FragColor.rgb;float l=dot(c,vec3(.2126,.7152,.0722));
 c=mix(c,c*vec3(.93,.98,1.07),(1.-smoothstep(.05,.5,l))*.45);
 c=mix(c,c*vec3(1.05,1.,.92),smoothstep(.55,1.,l)*.3);
 c=mix(vec3(l),c,1.08);
 c=c+(c-.5)*.08*(1.-abs(c-.5)*2.);
 vec2 vq=(vUv-.5)*vec2(1.25,1.);c*=1.-.30*smoothstep(.12,.55,dot(vq,vq));
 c+=(fract(sin(dot(vUv*vec2(1733.,971.)+fract(time),vec2(12.9898,78.233)))*43758.5453)-.5)*.012;
 gl_FragColor.rgb=clamp(c,0.,1.);
 }`});
 const postScene=new T.Scene(),postCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),material));const size=new T.Vector2();
 return {
  setTerrain(terrain){
   const ray=new T.Raycaster(),matrix=new T.Matrix4(),pos=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3();
   for(let i=0;i<24;i++){tents.getMatrixAt(i,matrix);matrix.decompose(pos,rotation,scale);ray.set(new T.Vector3(pos.x,60,pos.z),new T.Vector3(0,-1,0));const hit=ray.intersectObjects(terrain,false)[0];pos.y=(hit?.point.y??0)-.015;matrix.compose(pos,rotation,scale);tents.setMatrixAt(i,matrix);}tents.instanceMatrix.needsUpdate=true;tents.computeBoundingSphere();
  },
  frame(dt,time){
   const motion=reduced.matches?0:1;uniforms.time.value=time;uniforms.strength.value=motion*Math.min(1,sun.intensity/3);
   for(let i=0;i<home.length;i++){const [x,y,z,phase]=home[i];dustPositions[i*3]=((x+29+time*.12*motion)%58)-29;dustPositions[i*3+1]=y+Math.sin(time*.17*motion+phase*6)*.1;dustPositions[i*3+2]=z+Math.sin(time*.08*motion+phase*9)*.16;}
   dustGeo.attributes.position.needsUpdate=true;
  },
  render(){renderer.getDrawingBufferSize(size);if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y);renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(postScene,postCamera);}
 };
}

export function createSanctuaryAtmosphere(scene,renderer,ambient,entranceTexture){
 scene.fog=new T.FogExp2(0x17110b,.018);
 const holyEnvironment=scene.environment;
 const cloudReflectionRoom=new T.Scene();cloudReflectionRoom.background=new T.Color(0x51442e);
 const cloudFilter=new T.PMREMGenerator(renderer),cloudEnvironment=cloudFilter.fromScene(cloudReflectionRoom,.25).texture;cloudFilter.dispose();

 const smoke=[],map=mistTexture();
 for(let i=0;i<16;i++){
  const puff=new T.Sprite(new T.SpriteMaterial({map,color:0xaca79e,transparent:true,opacity:0,depthWrite:false,blending:T.NormalBlending}));
  puff.name='Incense smoke in oil-lamp light';scene.add(puff);smoke.push(puff);
 }
 // Restrained view-dependent scattering, never a bright theatrical spotlight cone.
 const glowGeo=new T.SphereGeometry(1,12,8);
 const glow=new T.Mesh(glowGeo,new T.MeshBasicMaterial({color:0xe8c38b,transparent:true,opacity:.012,depthWrite:false,side:T.BackSide}));glow.position.set(-1.49,1.60,-3.45);glow.scale.set(1.0,.65,1.5);scene.add(glow);
 // Short ray march through a bounded haze volume, lit only from the lamp side.
 const scatterUniforms={time:{value:0}};
 const scatterMat=new T.ShaderMaterial({uniforms:scatterUniforms,transparent:true,depthWrite:false,side:T.BackSide,
 vertexShader:'varying vec3 vMistWorld;void main(){vec4 w=modelMatrix*vec4(position,1.);vMistWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`varying vec3 vMistWorld;uniform float time;
 void main(){vec3 ro=cameraPosition,rd=normalize(vMistWorld-ro),b0=vec3(-2.38,.15,-9.6),b1=vec3(2.38,3.6,-.4);vec3 t0=(b0-ro)/rd,t1=(b1-ro)/rd;vec3 mn=min(t0,t1),mx=max(t0,t1);float start=max(0.,max(mn.x,max(mn.y,mn.z))),finish=min(mx.x,min(mx.y,mx.z));if(finish<=start)discard;float stepSize=(finish-start)/12.,sum=0.;for(int i=0;i<12;i++){vec3 p=ro+rd*(start+(float(i)+.5)*stepSize);vec3 toLamp=vec3(-1.49,1.72,-3.45)-p;float d=length(toLamp);float phase=.28+.72*pow(max(0.,dot(rd,normalize(toLamp))),4.);float density=.7+.3*sin(p.x*11.+p.z*8.+p.y*9.-time*.13);sum+=density*phase*stepSize/(.9+d*d);}float alpha=1.-exp(-sum*.055);gl_FragColor=vec4(vec3(.63,.39,.18),alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const scatter=new T.Mesh(new T.BoxGeometry(4.76,3.45,9.2),scatterMat);scatter.position.set(0,1.875,-5);scatter.name='Oil-lamp light scattered through fine incense haze';scene.add(scatter);
 const presence=new T.PointLight(0xe5d8ba,1.65,4.3,2);presence.position.set(0,1.34,-12.46);presence.name='Mercy-seat ambient glow / artistic interpretation';scene.add(presence);
 const cloud=new T.Sprite(new T.SpriteMaterial({map,color:0xe5d8c2,transparent:true,opacity:.035,depthWrite:false}));cloud.position.copy(presence.position);cloud.position.y+=.08;cloud.scale.set(.42,.16,1);scene.add(cloud);
 let elapsed=0,lastInner=false,adapt=0;
 const transition=document.createElement('div');transition.className='sanctuary-transition';transition.setAttribute('aria-hidden','true');document.getElementById('viewport').append(transition);
 const curtain=document.createElement('div');curtain.className='entry-curtain waiting';curtain.setAttribute('aria-hidden','true');
 if(entranceTexture?.image?.toDataURL)curtain.style.setProperty('--curtain-textile',`url("${entranceTexture.image.toDataURL()}")`);
 curtain.innerHTML='<i></i><i></i>';document.getElementById('viewport').append(curtain);
 const caption=document.createElement('p');caption.className='atmosphere-caption';caption.textContent='七盏油灯 · 暗处渐渐显明';document.getElementById('world').append(caption);
 return {
  reveal(texture,inner){
   adapt=0;transition.classList.remove('entering');void transition.offsetWidth;transition.classList.add('entering');
   if(texture?.image){const image=texture.image,c=document.createElement('canvas');c.width=image.width;c.height=image.height;const ctx=c.getContext('2d');ctx.drawImage(image,0,0);curtain.style.setProperty('--curtain-textile',`url("${c.toDataURL()}")`);}
   curtain.classList.toggle('inner',Boolean(inner));curtain.classList.remove('waiting');
  },
  frame(dt,time,inner,{evening=false,smoke:smokeLevel=1}={}){
   if(inner!==lastInner){lastInner=inner;adapt=0;renderer.shadowMap.needsUpdate=true;transition.classList.remove('entering');void transition.offsetWidth;transition.classList.add('entering');}
   elapsed+=dt;adapt+=dt;
   const exposure=inner?1.03:evening?.87:1.12;
   renderer.toneMappingExposure=T.MathUtils.lerp(exposure*.40,exposure,1-Math.exp(-adapt/1.7));
   glow.visible=scatter.visible=!inner;scatterUniforms.time.value=reduced.matches?0:time;presence.visible=cloud.visible=inner;
   scene.environment=inner?cloudEnvironment:holyEnvironment;
   scene.environmentIntensity=inner?.27:.13;
   ambient.intensity=inner?.009:.055;
   caption.textContent=inner?'幔后静观 · 微光为美术氛围表达':'七盏油灯 · 暗处渐渐显明';
   const movement=reduced.matches?0:time;
   for(let i=0;i<smoke.length;i++){
    const t=(movement*.095+i/smoke.length)%1,p=smoke[i];
    p.visible=!inner;p.position.set(Math.sin(t*8+i*.4)*(.025+t*.12)-t*.11,1.12+t*2.1,-8.22+Math.cos(t*7+i)*(.025+t*.08));
    p.scale.set(.045+t*.30,.12+t*.36,1);p.material.rotation=.14*Math.sin(movement*.18+i);
    p.material.opacity=Math.sin(t*Math.PI)*.07*smokeLevel;
   }
  }
 };
}
