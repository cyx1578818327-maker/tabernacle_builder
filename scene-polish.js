import * as T from './vendor/three.module.js';

// Gradient sky dome: horizon follows scene.background (set by daylight), zenith stays a soft desert blue.
export function addSkyDome(scene, camera) {
  const uniforms = {
    horizon: { value: new T.Color('#e6c9a2') },
    zenith: { value: new T.Color('#4d7cab') },
    glow: { value: new T.Color('#ffd9a0') },
    sunDir: { value: new T.Vector3(0, .3, 1).normalize() },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 horizon; uniform vec3 zenith; uniform vec3 glow; uniform vec3 sunDir; varying vec3 vDir;
      void main(){
        float h = clamp(vDir.y, -0.2, 1.0);
        float t = pow(smoothstep(-0.02, 0.45, h), 0.75);
        vec3 col = mix(horizon, zenith, t);
        float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
        col += glow * (pow(s, 6.0) * 0.35 + pow(s, 120.0) * 0.6) * (1.0 - t * 0.6);
        col = mix(horizon, col, smoothstep(-0.05, 0.08, h));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const dome = new T.Mesh(new T.SphereGeometry(390, 32, 16), material);
  dome.name = 'Gradient sky dome';
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  scene.add(dome);
  const warm = new T.Color('#f2c99a');
  return {
    frame(sun) {
      dome.position.copy(camera.position);
      if (scene.background?.isColor) uniforms.horizon.value.copy(scene.background).lerp(warm, .5);
      if (sun) uniforms.sunDir.value.copy(sun.position).normalize();
    },
  };
}

// A cheap ring of distant tents so the camp reads as a living encampment.
export function addDistantCamp(scene, floor) {
  let seed = 9137;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const tent = new T.CylinderGeometry(1, 1, 1, 3, 1, false);
  tent.rotateZ(Math.PI / 2);
  tent.rotateX(-Math.PI / 2);
  tent.translate(0, .5, 0);
  tent.computeVertexNormals();
  const material = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .95, flatShading: true });
  const spots = [];
  const tooClose = (x, z) => spots.some(([a, b]) => Math.hypot(a - x, b - z) < 7);
  let tries = 0;
  while (spots.length < 150 && tries++ < 6000) {
    const angle = rand() * Math.PI * 2;
    const r = 44 + rand() * 80;
    const x = Math.cos(angle) * r, z = Math.sin(angle) * r * .9 + 6;
    if (Math.abs(x) < 30 && z > -34 && z < 46) continue; // keep clear of courtyard and walkable camp
    if (tooClose(x, z)) continue;
    spots.push([x, z]);
  }
  const mesh = new T.InstancedMesh(tent, material, spots.length);
  const dummy = new T.Object3D();
  const color = new T.Color();
  const palette = [0x4a3a2e, 0x5b4636, 0x6e5643, 0x7d6650, 0x8c7a62, 0x63503f];
  spots.forEach(([x, z], i) => {
    const w = 1.6 + rand() * 1.4, len = 2.4 + rand() * 2.2, hgt = .95 + rand() * .45;
    dummy.position.set(x, (floor?.(x, z) ?? 0) - .05, z);
    dummy.rotation.set(0, rand() * Math.PI, 0);
    dummy.scale.set(len, hgt, w);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, color.setHex(palette[Math.floor(rand() * palette.length)]));
  });
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  mesh.name = 'Distant camp tents';
  scene.add(mesh);
  return mesh;
}
