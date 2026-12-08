// Blender-baked desert ground: a 200 m macro albedo (paths, courtyard, ash) times a 2.4 m sand detail tile.
import * as T from './vendor/three.module.js';
const loader = new T.TextureLoader();
function tex(url, srgb, repeat = true) {
  const t = loader.load(url);
  t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  else t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
  t.anisotropy = 8;
  return t;
}
export function groundMaterial(renderer, { size = 200, detail = 2.4 } = {}) {
  const macro = tex('assets/art/ground_macro.jpg', true, false);
  const diff = tex('assets/art/sand_diff.jpg', true);
  const normal = tex('assets/art/sand_normal.jpg', false);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  [macro, diff, normal].forEach((t) => { t.anisotropy = aniso; });
  const mat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .95, metalness: 0, map: diff, normalMap: normal, normalScale: new T.Vector2(.9, .9) });
  mat.name = 'Blender baked desert ground';
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.macroMap = { value: macro };
    sh.uniforms.macroSize = { value: size };
    sh.uniforms.detailSize = { value: detail };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvGW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGW;uniform sampler2D macroMap;uniform float macroSize,detailSize;')
      .replace('#include <map_fragment>', `
        vec2 dUV=vGW.xz/detailSize;
        vec3 det=texture2D(map,dUV).rgb/vec3(.61,.48,.34);
        vec3 det2=texture2D(map,dUV*.173+.31).rgb/vec3(.61,.48,.34);
        vec2 mUV=vGW.xz/macroSize+.5;
        vec3 mac=texture2D(macroMap,mUV).rgb;
        float edge=smoothstep(.40,.5,max(abs(mUV.x-.5),abs(mUV.y-.5)));
        mac=mix(mac,vec3(.40,.25,.13),edge);
        float dist=length(vGW.xz-cameraPosition.xz);
        vec3 d=mix(det*mix(vec3(1.),det2,.45),det2,smoothstep(18.,60.,dist));
        diffuseColor.rgb*=mac*mix(vec3(1.),d,.85);
      `)
      .replace('#include <normal_fragment_maps>', `
        {
          vec3 tn=texture2D(normalMap,vGW.xz/detailSize).xyz*2.-1.;
          tn.xy*=normalScale*(1.-smoothstep(10.,40.,length(vGW.xz-cameraPosition.xz)));
          vec3 gn=inverseTransformDirection(normal,viewMatrix);
          vec3 wn=normalize(gn*tn.z+vec3(tn.x,0.,tn.y));
          normal=normalize((viewMatrix*vec4(wn,0.)).xyz);
        }
      `);
  };
  return mat;
}

// Blender-baked embroidered screen: fine twined linen with blue, purple and scarlet bands.
export function screenMaterial(renderer, repeatX = 3) {
  const map = tex('assets/art/screen_diff.jpg', true), normalMap = tex('assets/art/screen_normal.jpg', false);
  [map, normalMap].forEach((t) => { t.repeat.set(repeatX, 1); t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); });
  return new T.MeshPhysicalMaterial({ map, normalMap, normalScale: new T.Vector2(.8, .8), roughness: .9, sheen: .45, sheenColor: new T.Color(0xe9dcc4), sheenRoughness: .85, side: T.DoubleSide, name: 'Blender embroidered screen' });
}

// Blender-baked beaten gold leaf over acacia, mapped in world space so every board shares one scale.
export function goldLeafMaterial(renderer, { scale = [.7, 1.225], rough = 1, env = 1.25, name = 'Blender beaten leaf' } = {}) {
  const map = tex('assets/art/gold_diff.jpg', true), roughnessMap = tex('assets/art/gold_rough.jpg', false), normalMap = tex('assets/art/gold_normal.jpg', false);
  [map, roughnessMap, normalMap].forEach((t) => { t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); });
  const m = new T.MeshPhysicalMaterial({ name: 'Blender beaten leaf', map, roughnessMap, normalMap, normalScale: new T.Vector2(.6, .6), metalness: 1, roughness: rough, envMapIntensity: env, clearcoat: .15, clearcoatRoughness: .4 });
  m.name = name; m.customProgramCacheKey = () => 'worldgold' + scale.join(',');
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      {
        vec3 wp=(modelMatrix*vec4(position,1.)).xyz; vec3 wn=normalize(mat3(modelMatrix)*normal);
        vec2 wuv=abs(wn.x)>abs(wn.z)?vec2(wp.z,wp.y):vec2(wp.x,wp.y);
        if(abs(wn.y)>.7) wuv=wp.xz;
        wuv/=vec2(${scale[0].toFixed(3)},${scale[1].toFixed(3)});
        #ifdef USE_MAP
        vMapUv=wuv;
        #endif
        #ifdef USE_NORMALMAP
        vNormalMapUv=wuv;
        #endif
        #ifdef USE_ROUGHNESSMAP
        vRoughnessMapUv=wuv;
        #endif
      }`);
  };
  return m;
}
export function veilMaterial(renderer, base) {
  const map = tex('assets/art/veil_diff2.jpg', true, false), normalMap = tex('assets/art/veil_normal2.jpg', false, false);
  map.flipY = normalMap.flipY = false;
  [map, normalMap].forEach((t) => { t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); });
  const m = base.clone(); m.map = map; m.normalMap = normalMap; m.color?.set(0xffffff);
  if (m.normalScale) m.normalScale.set(.7, .7);
  m.userData.wovenWorldRelief = true;
  return m;
}

// A small warm "room" for gold to reflect: dim gilded walls and the glow of seven lamps.
let warmEnv = null;
export function warmRoomEnvironment(renderer) {
  if (warmEnv) return warmEnv;
  const s = new T.Scene();
  const room = new T.Mesh(new T.BoxGeometry(6, 5, 12), new T.MeshBasicMaterial({ color: 0x8a5e24, side: T.BackSide }));
  s.add(room);
  const glow = (x, y, z, sx, sy, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(sx, sy), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 1.5, 0); s.add(m); };
  for (let i = 0; i < 7; i++) glow(-2.2, 1.6, -1.2 + i * .4, .18, .26, 0xffc27a, 9);
  glow(0, 2.6, -5.8, 4, 1.4, 0xffd9a0, 1.6);
  glow(0, 2.8, 5.8, 3, 1.2, 0x8fa0c0, .9);
  glow(2.9, 2, 0, 3, 1, 0xffb060, 1.2);
  glow(0, 4.9, 0, 3, 6, 0x7a5a30, 1);
  const pm = new T.PMREMGenerator(renderer); warmEnv = pm.fromScene(s, .02).texture; pm.dispose();
  return warmEnv;
}
