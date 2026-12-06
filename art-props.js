// Props modelled and texture-baked in Blender (see CREDITS): bronze altar with grating, horns, rings, poles and a live fire bed.
import * as T from './vendor/three.module.js';
const tl = new T.TextureLoader();
function tex(url, srgb, renderer) {
  const t = tl.load(url); t.flipY = false; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t;
}
export async function addBlenderAltar({ scene, loader, renderer, position = new T.Vector3(0, 0, 15), hide = [] }) {
  const gltf = await loader.loadAsync('assets/art/altar.glb');
  const bronze = (n) => new T.MeshStandardMaterial({
    name: 'Blender hammered bronze', map: tex(`assets/art/${n}_diff.jpg`, true, renderer), normalMap: tex(`assets/art/${n}_normal.jpg`, false, renderer),
    roughnessMap: tex(`assets/art/${n}_rough.jpg`, false, renderer), metalness: .82, roughness: 1, envMapIntensity: .9,
  });
  const fireMap = tex('assets/art/altar_fire_diff.jpg', true, renderer);
  const fire = new T.MeshStandardMaterial({ name: 'Altar embers', map: fireMap, roughness: 1, emissive: 0xff4a12, emissiveIntensity: 1 });
  const flicker = { value: 1 };
  fire.onBeforeCompile = (sh) => {
    sh.uniforms.flicker = flicker;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float flicker;')
      .replace('#include <emissivemap_fragment>', `
        float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));
        float glow=smoothstep(.05,.0,lum)*(.55+.45*sin(vMapUv.x*90.+vMapUv.y*70.+flicker*3.));
        totalEmissiveRadiance*=glow*flicker*2.4;`);
  };
  const root = gltf.scene; root.name = 'Blender bronze altar';
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    if (/fire/.test(o.name)) { o.material = fire; o.castShadow = false; }
    else o.material = bronze(/pole/.test(o.name) ? 'altar_poles' : 'altar_bronze');
  });
  root.position.copy(position);
  scene.add(root);
  hide.forEach((o) => { o.visible = false; });
  const light = new T.PointLight(0xff7a2e, 2.5, 4.5, 1.8); light.position.copy(position).add(new T.Vector3(0, 1.45, 0)); scene.add(light);
  // Thin smoke column made from soft sprites rising from the fire.
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(200,196,188,.55)'); g.addColorStop(1, 'rgba(200,196,188,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const smokeTex = new T.CanvasTexture(c); smokeTex.colorSpace = T.SRGBColorSpace;
  const puffs = Array.from({ length: 14 }, (_, i) => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0 }));
    s.userData.phase = i / 14; scene.add(s); return s;
  });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    root,
    update(time) {
      const t = time / 1000;
      flicker.value = .85 + .15 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1.7);
      light.intensity = 2.1 + .7 * flicker.value;
      puffs.forEach((p) => {
        const k = ((reduced ? 0 : t * .07) + p.userData.phase) % 1;
        p.position.set(position.x + Math.sin(k * 9 + p.userData.phase * 20) * .25 + k * .9, position.y + 1.5 + k * 6.5, position.z + Math.cos(k * 7) * .2 - k * .4);
        const sc = .5 + k * 2.6; p.scale.set(sc, sc, 1);
        p.material.opacity = Math.sin(Math.PI * k) * .32;
      });
    },
  };
}

// Blender goat-hair tents: swap the geometry of the existing instanced camp tents, keeping their placement.
export async function upgradeCampTents({ scene, loader, renderer }) {
  const gltf = await loader.loadAsync('assets/art/tent.glb');
  let cloth, wood;
  gltf.scene.traverse((o) => { if (o.isMesh) { if (/cloth/.test(o.name)) cloth = o.geometry; else wood = o.geometry; } });
  const clothMat = new T.MeshStandardMaterial({ name: 'Blender goat-hair cloth', map: tex('assets/art/tent_cloth_diff.jpg', true, renderer), normalMap: tex('assets/art/tent_cloth_normal.jpg', false, renderer), roughness: .96, side: T.DoubleSide });
  const woodMat = new T.MeshStandardMaterial({ name: 'Blender tent poles', map: tex('assets/art/tent_wood_diff.jpg', true, renderer), roughness: .9 });
  const m = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(), c = new T.Color();
  const tones = [0xffffff, 0xe8dccb, 0xcfc0ab, 0xf3e6d2, 0xbfae98];
  const swap = (old, scaleFn, shadows) => {
    if (!old) return;
    const count = old.count;
    const a = new T.InstancedMesh(cloth, clothMat, count), b = new T.InstancedMesh(wood, woodMat, count);
    for (let i = 0; i < count; i++) {
      old.getMatrixAt(i, m); m.decompose(p, q, s); scaleFn(s, i); m.compose(p, q, s);
      a.setMatrixAt(i, m); b.setMatrixAt(i, m); a.setColorAt(i, c.setHex(tones[i % tones.length]));
    }
    a.castShadow = b.castShadow = shadows; a.receiveShadow = true;
    a.name = 'Blender goat-hair tents'; b.name = 'Blender tent poles and ropes';
    old.parent.add(a, b); old.visible = false;
  };
  const distant = scene.getObjectByName('Distant camp tents');
  swap(distant, (sc, i) => { const k = .55 + (sc.x - 2.4) / 2.2 * .4; sc.set(k, k * (.9 + (i % 3) * .08), k); }, false);
  const near = scene.getObjectByName('Draped camp tents with openings and timber supports');
  swap(near, (sc) => { sc.set(.62, .7, .7); }, true);
}

// Blender acacias (shittim trees), white-broom bushes and dry grass tufts scattered around the camp.
export async function addFlora({ scene, loader, renderer, floor }) {
  const gltf = await loader.loadAsync('assets/art/flora.glb');
  const geo = {};
  gltf.scene.traverse((o) => { if (o.isMesh) geo[o.name.replace(/\.\d+$/, '')] = o.geometry; });
  const leafMap = tl.load('assets/art/acacia_leaves.png'); leafMap.flipY = false; leafMap.colorSpace = T.SRGBColorSpace;
  leafMap.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const mats = {
    acacia_leaves: new T.MeshStandardMaterial({ map: leafMap, alphaTest: .45, vertexColors: true, side: T.DoubleSide, roughness: .85 }),
    acacia_wood: new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 }),
    bush_stems: new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }),
    grass_tuft: new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 }),
  };
  let seed = 4421; const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const inCourt = (x, z) => Math.abs(x) < 14 && Math.abs(z) < 26.5;
  const onPath = (x, z) => (Math.abs(x) < 4.5 && z > 22 && z < 85) || (z > 26 && z < 35 && x > -19 && x < 15);
  const walkArea = (x, z) => x > -23 && x < 23 && z > -25.5 && z < 40;
  const scatter = (n, rMin, rMax, ok) => {
    const out = []; let tries = 0;
    while (out.length < n && tries++ < n * 40) {
      const a = rand() * Math.PI * 2, r = rMin + Math.sqrt(rand()) * (rMax - rMin);
      const x = Math.cos(a) * r, z = Math.sin(a) * r + 6;
      if (ok(x, z)) out.push([x, z]);
    }
    return out;
  };
  const place = (names, spots, sMin, sMax, tiltY = 1) => {
    const d = new T.Object3D();
    names.forEach((name) => {
      const mesh = new T.InstancedMesh(geo[name], mats[name], spots.length);
      let s2 = seed;
      spots.forEach(([x, z], i) => {
        const r = ((s2 = (Math.imul(s2, 1664525) + 1013904223) >>> 0) / 4294967296);
        const sc = sMin + r * (sMax - sMin);
        d.position.set(x, (floor?.(x, z) ?? 0) - .03, z); d.rotation.set(0, r * 40, 0); d.scale.set(sc, sc * (tiltY === 1 ? 1 : .8 + r * .4), sc); d.updateMatrix();
        mesh.setMatrixAt(i, d.matrix);
      });
      mesh.receiveShadow = true; mesh.castShadow = false; mesh.name = 'Blender ' + name;
      scene.add(mesh);
    });
    seed = (seed * 7 + 13) >>> 0;
  };
  place(['acacia_wood', 'acacia_leaves'], scatter(16, 40, 120, (x, z) => !(Math.abs(x) < 34 && z > -36 && z < 50)), .8, 1.25);
  place(['bush_stems'], scatter(140, 16, 105, (x, z) => !inCourt(x, z) && !onPath(x, z) && (!walkArea(x, z) || Math.abs(x) > 17)), .6, 1.3, 0);
  place(['grass_tuft'], scatter(420, 13, 90, (x, z) => !inCourt(x, z) && !onPath(x, z)), .7, 1.6, 0);
}

// Character lighting: a soft fill that travels with the camera (like a film bounce card) and
// tamer metal/roughness on the generated character materials so cloth reads as cloth.
export function characterLook({ scene, camera }) {
  const fill = new T.PointLight(0xffe2c4, 9, 8, 2); fill.name = 'Camera bounce fill';
  fill.position.set(.4, .3, 0); camera.add(fill); if (!camera.parent) scene.add(camera);
  const seen = new WeakSet();
  const pass = () => scene.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
      if (seen.has(m)) return; seen.add(m);
      if (/^tripo_material/.test(m.name || '')) {
        m.metalness = 0; m.metalnessMap = null; m.roughness = 1; m.envMapIntensity = .65; m.needsUpdate = true;
      } else if (/skin|complexion/i.test(m.name || '')) { m.envMapIntensity = .5; }
    });
  });
  let n = 0; const id = setInterval(() => { pass(); if (++n > 30) clearInterval(id); }, 2000);
  pass();
}

// Camp life: grazing flocks, people walking between tents, cooking fires with smoke, water jars.
export async function addCampLife({ scene, loader, floor }) {
  const gltf = await loader.loadAsync('assets/art/camp.glb');
  const geo = {}; gltf.scene.traverse((o) => { if (o.isMesh) geo[o.name.replace(/\.\d+$/, '')] = o.geometry; });
  const vmat = (opts = {}) => new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, ...opts });
  const h = (x, z) => floor?.(x, z) ?? 0;
  let seed = 9173; const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const d = new T.Object3D();
  const tentsMesh = scene.getObjectByName('Distant camp tents');
  const tents = [];
  if (tentsMesh) { const m = new T.Matrix4(), p = new T.Vector3(); for (let i = 0; i < tentsMesh.count; i++) { tentsMesh.getMatrixAt(i, m); p.setFromMatrixPosition(m); tents.push(p.clone()); } }
  const near = tents.filter((p) => Math.hypot(p.x, p.z - 6) < 95);
  // Flocks
  const flockCenters = [[-34, 50], [36, 53], [-60, 4], [58, -18]];
  const sheep = [];
  flockCenters.forEach(([cx, cz]) => { for (let i = 0; i < 13; i++) sheep.push({ x: cx + (rand() - .5) * 12, z: cz + (rand() - .5) * 9, yaw: rand() * 6.28, phase: rand() * 10, s: .8 + rand() * .35 }); });
  const wool = new T.InstancedMesh(geo.sheep_wool, vmat(), sheep.length), head = new T.InstancedMesh(geo.sheep_head, vmat(), sheep.length);
  wool.castShadow = head.castShadow = false; wool.receiveShadow = true;
  scene.add(wool, head);
  // Walkers
  const robes = [0x9b8a72, 0x6e5a46, 0xb7a68a, 0x7b4b3a, 0x5a6470, 0xc4b59a, 0x84705a];
  const walkers = [];
  if (near.length > 3) for (let i = 0; i < 22; i++) { const a = near[Math.floor(rand() * near.length)], b = near[Math.floor(rand() * near.length)]; walkers.push({ a: a.clone(), b: b.clone(), t: rand(), speed: .9 + rand() * .5, s: .92 + rand() * .14 }); }
  const people = new T.InstancedMesh(geo.person_robe, vmat(), Math.max(1, walkers.length));
  walkers.forEach((w, i) => people.setColorAt(i, new T.Color(robes[i % robes.length])));
  people.castShadow = false; scene.add(people);
  // Fires and jars beside a few tents
  const fireSpots = near.filter((_, i) => i % 6 === 0).slice(0, 12).map((p) => new T.Vector3(p.x + 2.6, 0, p.z + 2.2));
  const stones = new T.InstancedMesh(geo.fire_stones, vmat(), fireSpots.length), logs = new T.InstancedMesh(geo.fire_logs, vmat({ emissive: 0xff5a1a, emissiveIntensity: .25 }), fireSpots.length);
  fireSpots.forEach((p, i) => { d.position.set(p.x, h(p.x, p.z), p.z); d.rotation.set(0, rand() * 6, 0); d.scale.setScalar(1); d.updateMatrix(); stones.setMatrixAt(i, d.matrix); logs.setMatrixAt(i, d.matrix); });
  scene.add(stones, logs);
  const jarSpots = near.filter((_, i) => i % 3 === 1).slice(0, 36);
  const jars = new T.InstancedMesh(geo.jar_clay, vmat({ roughness: .8 }), jarSpots.length);
  jarSpots.forEach((p, i) => { const x = p.x - 2.2 + rand(), z = p.z + 1.8 + rand(); d.position.set(x, h(x, z), z); d.rotation.set(0, rand() * 6, 0); d.scale.setScalar(.9 + rand() * .4); d.updateMatrix(); jars.setMatrixAt(i, d.matrix); });
  jars.receiveShadow = true; scene.add(jars);
  // Smoke puffs (shared soft texture)
  const c = document.createElement('canvas'); c.width = c.height = 64; const x2 = c.getContext('2d');
  const g = x2.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(214,208,198,.5)'); g.addColorStop(1, 'rgba(214,208,198,0)'); x2.fillStyle = g; x2.fillRect(0, 0, 64, 64);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const puffs = [];
  fireSpots.forEach((p, k) => { for (let i = 0; i < 6; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, fog: true })); s.userData = { p, phase: i / 6 + k * .13 }; scene.add(s); puffs.push(s); } });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t = 0;
  return {
    update(dt) {
      dt = Math.min(dt, .1); t += reduced ? 0 : dt;
      sheep.forEach((s, i) => {
        s.x += Math.sin(t * .05 + s.phase) * .02 * dt; s.z += Math.cos(t * .043 + s.phase) * .02 * dt;
        const graze = Math.sin(t * .6 + s.phase) > .2 ? -.18 : 0;
        d.position.set(s.x, h(s.x, s.z), s.z); d.rotation.set(0, s.yaw + Math.sin(t * .1 + s.phase) * .4, 0); d.scale.setScalar(s.s); d.updateMatrix(); wool.setMatrixAt(i, d.matrix);
        d.position.y += graze * s.s; d.updateMatrix(); head.setMatrixAt(i, d.matrix);
      });
      wool.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true;
      walkers.forEach((w, i) => {
        const len = Math.max(1, w.a.distanceTo(w.b)); w.t += dt * w.speed / len;
        if (w.t >= 1) { w.t = 0; w.a.copy(w.b); w.b.copy(near[Math.floor(rand() * near.length)]); }
        const x = w.a.x + (w.b.x - w.a.x) * w.t + 1.6, z = w.a.z + (w.b.z - w.a.z) * w.t + 1.6;
        d.position.set(x, h(x, z) + Math.abs(Math.sin(t * 6 * w.speed + i)) * .03, z);
        d.rotation.set(0, Math.atan2(w.b.x - w.a.x, w.b.z - w.a.z) - Math.PI / 2, 0); d.scale.setScalar(w.s); d.updateMatrix(); people.setMatrixAt(i, d.matrix);
      });
      people.instanceMatrix.needsUpdate = true;
      logs.material.emissiveIntensity = .22 + .08 * Math.sin(t * 9) * Math.sin(t * 3.7);
      puffs.forEach((s) => { const k = (t * .06 + s.userData.phase) % 1, p = s.userData.p; s.position.set(p.x + k * 1.6 + Math.sin(k * 8) * .2, h(p.x, p.z) + .4 + k * 5.5, p.z - k * .6); const sc = .6 + k * 2.4; s.scale.set(sc, sc, 1); s.material.opacity = Math.sin(Math.PI * k) * .28; });
    },
  };
}
