import * as T from "./vendor/three.module.js";

let metalMaps;
function workedMetalMaps() {
  if (metalMaps) return metalMaps;
  const size = 384;
  const height = new Float32Array(size * size);
  const color = new Uint8Array(size * size * 4);
  const normal = new Uint8Array(color.length);
  const rough = new Uint8Array(color.length);
  let seed = 63729;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const centers = Array.from({ length: 260 }, () => [random(), random(), .006 + random() * .012]);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size;
    let dent = 0;
    for (const [cx, cy, radius] of centers) {
      const dx = Math.min(Math.abs(u - cx), 1 - Math.abs(u - cx));
      const dy = Math.min(Math.abs(v - cy), 1 - Math.abs(v - cy));
      if (dx < radius * 2 && dy < radius * 2) dent += Math.exp(-(dx * dx + dy * dy) / (radius * radius)) * .075;
    }
    const grain = random() - .5;
    const scratches = Math.sin(x * 1.77 + Math.sin(v * 17) * .5) ** 24;
    const tool = Math.sin(u * 24 + v * 12) * .014 + Math.sin(v * 68 - u * 14) * .008;
    height[y * size + x] = .5 - dent + tool + grain * .025 - scratches * .012;
    const tone = 223 - dent * 60 + tool * 140 + grain * 13;
    const r = 153 + dent * 80 + grain * 20 + scratches * 11;
    const offset = 4 * (y * size + x);
    color.set([tone, tone, tone, 255], offset);
    rough.set([r, r, r, 255], offset);
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (height[y * size + (x + size - 1) % size] - height[y * size + (x + 1) % size]) * 1.25;
    const dy = (height[((y + size - 1) % size) * size + x] - height[((y + 1) % size) * size + x]) * 1.25;
    const length = Math.hypot(dx, dy, 1);
    normal.set([(dx / length + 1) * 127.5, (dy / length + 1) * 127.5, (1 / length + 1) * 127.5, 255],
      4 * (y * size + x));
  }
  function texture(data, isColor = false) {
    const map = new T.DataTexture(data, size, size);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.magFilter = T.LinearFilter;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.generateMipmaps = true;
    if (isColor) map.colorSpace = T.SRGBColorSpace;
    map.needsUpdate = true;
    return map;
  }
  metalMaps = { map: texture(color, true), normalMap: texture(normal), roughnessMap: texture(rough) };
  return metalMaps;
}

export function postMetal(kind = "gold") {
  const palettes = {
    gold: [0xc08c3d, .82, .64], bronze: [0x946039, .77, .72], silver: [0xb4b2a6, .88, .66],
  };
  const [color, metalness, roughness] = palettes[kind];
  return new T.MeshStandardMaterial({
    color, metalness, roughness, ...workedMetalMaps(),
    normalScale: new T.Vector2(.29, .29),
  });
}

function addMesh(parent, geometry, material, position) {
  const item = new T.Mesh(geometry, material);
  item.position.set(...position);
  item.castShadow = item.receiveShadow = true;
  parent.add(item);
  return item;
}

export function courtyardPostPositions() {
  const posts = [];
  for (const side of [-1, 1]) for (let i = 0; i < 20; i++) posts.push([side * 12.5, 22.5 - i * 2.5]);
  for (let i = 0; i < 10; i++) posts.push([-11.25 + i * 2.5, -25]);
  for (const x of [-12.5, -10, -7.5, -5, -5 / 3, 5 / 3, 5, 7.5, 10, 12.5]) posts.push([x, 25]);
  return posts;
}

export function courtyardPostDetails(scene, floorAt, contactShadow) {
  const details = new T.Group();
  details.name = "Worked cladding, socket seams and settled post bases";
  const gold = postMetal();
  const bronze = postMetal("bronze");
  const silver = postMetal("silver");
  const seam = new T.MeshStandardMaterial({ color: 0x68451f, metalness: .61, roughness: .72 });
  const ring = new T.TorusGeometry(.124, .0048, 6, 40);
  const smallRing = new T.TorusGeometry(.086, .004, 6, 24);
  for (let i = 0; i < 5; i++) {
    const x = -2.48 + i * 1.24;
    for (const y of [.35, .378, 4.84]) {
      const band = addMesh(details, ring, gold, [x, y, -2.08]);
      band.rotation.x = Math.PI / 2;
    }
    // A thin overlap catches light without making the cladding look deeply scored.
    addMesh(details, new T.BoxGeometry(.0028, 4.44, .0037), seam, [x - .023, 2.60, -1.960]);
    addMesh(details, new T.BoxGeometry(.0038, 4.44, .0023), gold, [x - .019, 2.60, -1.958]);
    addMesh(details, new T.CylinderGeometry(.220, .232, .052, 40), bronze, [x, .001, -2.08]);
    const footBand = addMesh(details, new T.TorusGeometry(.226, .006, 6, 40), bronze, [x, .153, -2.08]);
    footBand.rotation.x = Math.PI / 2;
    const shadow = contactShadow(.76, .76, .86);
    shadow.position.set(x, floorAt(x, -2.08) + .012, -2.08);
    details.add(shadow);
  }
  const posts = courtyardPostPositions();
  for (const [x, z] of posts) {
    const band = addMesh(details, smallRing, silver, [x, 2.36, z]);
    band.rotation.x = Math.PI / 2;
    addMesh(details, new T.CylinderGeometry(.104, .109, .052, 20), bronze, [x, .001, z]);
    const base = addMesh(details, new T.TorusGeometry(.103, .0044, 5, 20), bronze, [x, .11, z]);
    base.rotation.x = Math.PI / 2;
    const shadow = contactShadow(.39, .39, .83);
    shadow.position.set(x, floorAt(x, z) + .009, z);
    details.add(shadow);
  }
  scene.add(details);
}

export function postUV(object, courtyard = false) {
  const geometry = object.geometry.clone();
  object.geometry = geometry;
  const positions = geometry.attributes.position;
  const uv = new Float32Array(positions.count * 2);
  const point = new T.Vector3();
  object.updateWorldMatrix(true, false);
  for (let i = 0; i < positions.count; i++) {
    point.fromBufferAttribute(positions, i).applyMatrix4(object.matrixWorld);
    let cx, cz;
    if (!courtyard) {
      cx = Math.round((point.x + 2.48) / 1.24) * 1.24 - 2.48;
      cz = -2.08;
    } else if (Math.abs(point.x) > 12.2 && Math.abs(point.z) < 24.7) {
      cx = Math.sign(point.x) * 12.5;
      cz = Math.round((point.z - 22.5) / 2.5) * 2.5 + 22.5;
    } else {
      cx = point.x;
      cz = Math.sign(point.z) * 25;
    }
    uv[2 * i] = Math.atan2(point.x - cx, point.z - cz) / (Math.PI * 2) + .5;
    uv[2 * i + 1] = point.y * 1.4;
  }
  geometry.setAttribute("uv", new T.BufferAttribute(uv, 2));
}

export function refineAltarHorns(object) {
  const geometry = object.geometry.clone();
  const positions = geometry.attributes.position;
  const point = new T.Vector3();
  object.updateWorldMatrix(true, false);
  const inverse = object.matrixWorld.clone().invert();
  for (let i = 0; i < positions.count; i++) {
    point.fromBufferAttribute(positions, i).applyMatrix4(object.matrixWorld);
    if (point.y > 1.54) {
      point.y = 1.54 + (point.y - 1.54) * .43;
    }
    // The original wall thickness extended beyond the five-cubit square.
    point.x *= 2.50 / 2.575;
    point.z = 15 + (point.z - 15) * (2.50 / 2.575);
    point.y -= .065;
    point.applyMatrix4(inverse);
    positions.setXYZ(i, point.x, point.y, point.z);
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  object.geometry = geometry;
}

export function addGravel(scene) {
  let seed = 61257;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const geometry = new T.IcosahedronGeometry(1, 1);
  const vertices = geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i);
    const shape = 1 + .13 * Math.sin(x * 4.7 + z * 3.9) + .08 * Math.cos(y * 7.7 - z * 5.5);
    vertices.setXYZ(i, x * shape, y * shape * .64, z * shape * .86);
  }
  geometry.computeVertexNormals();
  const material = new T.MeshStandardMaterial({ color: 0xb3a087, roughness: .96 });
  const count = 2600;
  const gravel = new T.InstancedMesh(geometry, material, count);
  const dummy = new T.Object3D();
  const color = new T.Color();
  let placed = 0;
  while (placed < count) {
    const x = (random() - .5) * 32, z = (random() - .5) * 56;
    if (Math.abs(x) < 3.1 && z < -.9 && z > -18.5) continue;
    if (Math.abs(x) < 1.53 && z > 13.4 && z < 16.6) continue;
    if (Math.hypot(x, z - 4) < 1.03) continue;
    const path = Math.abs(x) < 2.5 && z > -1;
    const radius = path ? .003 + random() ** 3 * .010 : .004 + random() ** 3 * .032;
    dummy.position.set(x, -.025 + radius * .25, z);
    dummy.scale.set(radius * (1 + random() * .5), radius, radius);
    dummy.rotation.set((random() - .5) * .35, random() * Math.PI * 2, (random() - .5) * .32);
    dummy.updateMatrix();
    gravel.setMatrixAt(placed, dummy.matrix);
    color.setHSL(.075 + random() * .032, .10 + random() * .16, .28 + random() * .28);
    gravel.setColorAt(placed, color);
    placed++;
  }
  gravel.castShadow = gravel.receiveShadow = true;
  gravel.instanceMatrix.needsUpdate = true;
  gravel.instanceColor.needsUpdate = true;
  gravel.computeBoundingSphere();
  gravel.name = "Scattered flint and rounded desert gravel";
  scene.add(gravel);
}

export function refineInteriorPosts(model) {
  const gold = postMetal(), silver = postMetal("silver");
  const point = new T.Vector3();
  model.updateMatrixWorld(true);
  model.traverse((object) => {
    if (!object.isMesh) return;
    const pillar = object.name.startsWith("Veil_gold-clad_pillar");
    const socket = object.name.startsWith("Veil_pillar_silver_socket");
    if (object.name.startsWith("Veil_pillar_hook")) object.position.z -= .033;
    if (!pillar && !socket) return;
    object.material = pillar ? gold : silver;
    object.scale.x *= pillar ? 1.55 : 1.30;
    object.scale.z *= pillar ? 1.50 : 1.30;
    object.updateWorldMatrix(true, false);
    const geometry = object.geometry.clone();
    const vertices = geometry.attributes.position;
    const uv = new Float32Array(vertices.count * 2);
    for (let i = 0; i < vertices.count; i++) {
      point.fromBufferAttribute(vertices, i).applyMatrix4(object.matrixWorld);
      uv[2 * i] = (point.x + point.z) * 4;
      uv[2 * i + 1] = point.y * 1.4;
    }
    geometry.setAttribute("uv", new T.BufferAttribute(uv, 2));
    object.geometry = geometry;
  });
}
