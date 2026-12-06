import { crafted, windDepth } from './material-craft.js?v=2';
import * as T from "./vendor/three.module.js";
import { postMetal, courtyardPostPositions } from "./scene-craft.js?v=2";

function wovenMaps() {
  const size = 512, threads = 32;
  const height = new Float32Array(size * size);
  const color = new Uint8Array(size * size * 4);
  const normal = new Uint8Array(color.length);
  let seed = 71083;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const warp = Array.from({ length: threads }, () => random() - .5);
  const weft = Array.from({ length: threads }, () => random() - .5);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size;
    const a = u * threads + .035 * Math.sin(v * Math.PI * 8);
    const b = v * threads + .031 * Math.sin(u * Math.PI * 12);
    const column = Math.floor(a), row = Math.floor(b);
    const ax = a - column, by = b - row;
    const over = (column + row) % 2;
    const vertical = Math.sin(ax * Math.PI) ** .68;
    const horizontal = Math.sin(by * Math.PI) ** .68;
    const relief = over ? vertical * .78 + horizontal * .22 : horizontal * .78 + vertical * .22;
    const fibre = (random() - .5) * .052;
    const slub = warp[(column + threads) % threads] * .043 + weft[(row + threads) % threads] * .033;
    height[y * size + x] = relief * .32 + fibre + slub;
    const tone = 229 + relief * 16 + fibre * 65 + slub * 65;
    color.set([tone, tone * .986, tone * .955, 255], (y * size + x) * 4);
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (height[y * size + (x + size - 1) % size] - height[y * size + (x + 1) % size]) * 2.8;
    const dy = (height[((y + size - 1) % size) * size + x] - height[((y + 1) % size) * size + x]) * 2.8;
    const length = Math.hypot(dx, dy, 1);
    normal.set([(dx / length + 1) * 127.5, (dy / length + 1) * 127.5, (1 / length + 1) * 127.5, 255],
      (y * size + x) * 4);
  }
  function texture(data, isColor) {
    const map = new T.DataTexture(data, size, size);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.magFilter = T.LinearFilter;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.generateMipmaps = true;
    map.anisotropy = 4;
    if (isColor) map.colorSpace = T.SRGBColorSpace;
    map.needsUpdate = true;
    return map;
  }
  return { map: texture(color, true), normalMap: texture(normal, false) };
}

function woodMaterial() {
  const size = 256;
  const pigment = new Uint8Array(size * size * 4);
  const roughness = new Uint8Array(pigment.length);
  const normal = new Uint8Array(pigment.length);
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size;
    const flow = u * 91 + .30 * Math.sin(v * Math.PI * 2 + u * Math.PI * 2) + .12 * Math.sin(v * Math.PI * 8);
    const grain = Math.sin(flow * Math.PI * 2) * .045 + Math.sin(flow * Math.PI * 6) * .014;
    const tone = .91 + grain + .043 * Math.sin(u * Math.PI * 10 + v * Math.PI * 2);
    const at = (y * size + x) * 4;
    pigment.set([195 * tone, 174 * tone, 145 * tone, 255], at);
    const r = 203 + grain * 190;
    roughness.set([r, r, r, 255], at);
    height[y * size + x] = grain;
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (height[y * size + (x + size - 1) % size] - height[y * size + (x + 1) % size]) * .7;
    normal.set([127.5 + dx * 127.5, 127.5, 254, 255], (y * size + x) * 4);
  }
  function map(data, color = false) {
    const texture = new T.DataTexture(data, size, size);
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.magFilter = T.LinearFilter;
    texture.minFilter = T.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    if (color) texture.colorSpace = T.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }
  return new T.MeshStandardMaterial({
    color: 0xb5936d, roughness: .88, map: map(pigment, true), roughnessMap: map(roughness),
    normalMap: map(normal), normalScale: new T.Vector2(.42, .42),
  });
}

export function refineCourtyardFabric(model, scene) {
  const maps = wovenMaps();
  const linen = new T.MeshPhysicalMaterial({
    color: 0xf1e9d8, ...maps, normalScale: new T.Vector2(.66, .66), roughness: .95,
    sheen: .55, sheenColor: new T.Color(0xf6ebd6), sheenRoughness: .9, side: T.DoubleSide,
  });
  const binding = linen.clone();
  binding.color.set(0xd5c5a9);
  binding.normalScale.set(.48, .48);
  const wood = crafted(postMetal("bronze"), "copper");
  const silver = postMetal("silver");
  const bronze = crafted(postMetal("bronze"), "copper");
  const positions = courtyardPostPositions();
  const point = new T.Vector3();
  model.updateMatrixWorld(true);
  model.traverse((object) => {
    if (!object.isMesh) return;
    const [, group, family = ""] = object.name.split("|");
    if (group !== "08") return;
    const cloth = family === "T02";
    const hem = family.startsWith("Courtyard_linen_seam");
    const shaft = family === "W02";
    const cap = family === "M03";
    if (!cloth && !hem && !shaft && !cap) return;
    const geometry = object.geometry.clone();
    const vertex = geometry.attributes.position;
    const uv = new Float32Array(vertex.count * 2);
    const inverse = object.matrixWorld.clone().invert();
    for (let i = 0; i < vertex.count; i++) {
      point.fromBufferAttribute(vertex, i).applyMatrix4(object.matrixWorld);
      if (cloth || hem) {
        // Texture density follows real distances on all four sides of the courtyard.
        const along = Math.abs(point.x) > 12.15 ? point.z : point.x;
        uv[2 * i] = along / .14;
        uv[2 * i + 1] = point.y / .14;
      } else {
        let closest = positions[0], distance = Infinity;
        for (const position of positions) {
          const d = (point.x - position[0]) ** 2 + (point.z - position[1]) ** 2;
          if (d < distance) { distance = d; closest = position; }
        }
        const dx = point.x - closest[0], dz = point.z - closest[1];
        uv[2 * i] = Math.atan2(dx, dz) / (Math.PI * 2) + .5;
        uv[2 * i + 1] = point.y * 1.15;
        const width = shaft ? 1.5 : 1.25;
        point.x = closest[0] + dx * width;
        point.z = closest[1] + dz * width;
        point.applyMatrix4(inverse);
        vertex.setXYZ(i, point.x, point.y, point.z);
      }
    }
    geometry.setAttribute("uv", new T.BufferAttribute(uv, 2));
    if (shaft || cap) {
      geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
    }
    object.geometry = geometry;
    object.material = shaft ? wood : cap ? silver : crafted(hem ? binding : linen, "courtyard-linen");
    if(cloth||hem){windDepth(object);object.receiveShadow=false;}
  });

  // Cast socket bed and four raised lips leave a visible mortise around each shaft.
  const sockets=new T.InstancedMesh(new T.BoxGeometry(1,1,1),bronze,positions.length*5);
  const socketDummy=new T.Object3D();let socketIndex=0;
  for(const [x,z] of positions){
    for(const [dx,dz,w,h,depth,y] of [[0,0,.32,.085,.32,.018],[-.133,0,.054,.052,.32,.086],[.133,0,.054,.052,.32,.086],[0,-.133,.212,.052,.054,.086],[0,.133,.212,.052,.054,.086]]){
      socketDummy.position.set(x+dx,y,z+dz);socketDummy.scale.set(w,h,depth);socketDummy.updateMatrix();sockets.setMatrixAt(socketIndex++,socketDummy.matrix);
    }
  }
  sockets.name='Bronze socket beds with open mortise lips';sockets.castShadow=sockets.receiveShadow=true;scene.add(sockets);

  // Fine loose flax fibres stay sparse at the lower hem; they are not a thick fringe.
  const fibres=[];
  let fibreSeed=1472;
  const fibreRand=()=>((fibreSeed=Math.imul(fibreSeed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<1500;i++){
    const side=i%4,t=fibreRand(),y=.07+fibreRand()*.025;
    let x,z;
    if(side<2){x=(side?1:-1)*12.5;z=-25+t*50;}
    else{x=-12.5+t*25;z=side===2?-25:25;if(side===3&&Math.abs(x)<5)continue;}
    fibres.push(x,y,z,x+(fibreRand()-.5)*.009,y-.014-fibreRand()*.033,z+(fibreRand()-.5)*.009);
  }
  const fibreGeo=new T.BufferGeometry();fibreGeo.setAttribute('position',new T.Float32BufferAttribute(fibres,3));
  const fray=new T.LineSegments(fibreGeo,new T.LineBasicMaterial({color:0xb6a082,transparent:true,opacity:.72}));fray.name='Loose flax fibres at weathered hem';scene.add(fray);

  // Hardware sits outside the thicker post instead of intersecting the shaft.
  const mounts = new T.InstancedMesh(new T.TorusGeometry(.088, .0065, 8, 28), silver, positions.length);
  const collars = new T.InstancedMesh(new T.CylinderGeometry(.087, .099, .055, 28), bronze, positions.length);
  const hooks = new T.InstancedMesh(new T.TorusGeometry(.039, .006, 8, 24), silver, positions.length);
  const dummy = new T.Object3D();
  for (const [i, [x, z]] of positions.entries()) {
    dummy.position.set(x, 2.35, z);
    dummy.rotation.set(Math.PI / 2, 0, 0);
    dummy.updateMatrix(); mounts.setMatrixAt(i, dummy.matrix);
    dummy.position.y = .187;
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix(); collars.setMatrixAt(i, dummy.matrix);
    if (Math.abs(z) > 24.9) {
      dummy.position.set(x, 2.31, z - Math.sign(z) * .092);
      dummy.rotation.set(0, 0, 0);
    } else {
      dummy.position.set(x - Math.sign(x) * .092, 2.31, z);
      dummy.rotation.set(0, Math.PI / 2, 0);
    }
    dummy.updateMatrix(); hooks.setMatrixAt(i, dummy.matrix);
  }
  for (const object of [mounts, collars, hooks]) {
    object.castShadow = object.receiveShadow = true;
    object.instanceMatrix.needsUpdate = true;
    object.computeBoundingSphere();
    scene.add(object);
  }
}
