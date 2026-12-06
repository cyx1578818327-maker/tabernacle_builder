// A procedural "acting" layer applied after each rig's own clip:
// relaxed arms (no A-pose), breathing, small weight shifts, eyes/head that follow the visitor,
// and speaking gestures while a conversation is open. Works on every rig that uses the shared bone names.
import * as T from './vendor/three.module.js';
const _q = new T.Quaternion(), _p = new T.Quaternion(), _v = new T.Vector3(), _w = new T.Vector3(), _a = new T.Vector3(), _m = new T.Matrix4();
const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
export const lifeDebug = { forceTalk: false };
// Pages that know where the visitor stands can update this shared point (eye height).
export const lifeLookTarget = new T.Vector3(0, -999, 0);
// Rotate a bone about an axis given in the model's own space (model = character root).
function turn(bone, root, axisModel, angle) {
  if (!bone || !angle) return;
  root.getWorldQuaternion(_q); _a.copy(axisModel).applyQuaternion(_q); // axis in world
  bone.parent.getWorldQuaternion(_p);
  const qw = new T.Quaternion().setFromAxisAngle(_a, angle);
  const x = _p.clone().invert().multiply(qw).multiply(_p);
  bone.quaternion.premultiply(x);
  bone.updateMatrixWorld(true);
}
function dirModel(a, b, root, out) { // direction a->b in model space
  a.getWorldPosition(_v); b.getWorldPosition(_w); out.subVectors(_w, _v);
  root.getWorldQuaternion(_q); return out.applyQuaternion(_q.invert()).normalize();
}
export function addLife(model, { seed = 0, relax = 1, height = 1.6 } = {}) {
  const bone = (n) => model.getObjectByName(n);
  const b = {
    pelvis: bone('Pelvis'), chest: bone('Chest') || bone('Spine'), neck: bone('Neck'), head: bone('Head'),
    lu: bone('L_UpperArm'), lf: bone('L_Forearm'), lh: bone('L_Hand'), ru: bone('R_UpperArm'), rf: bone('R_Forearm'), rh: bone('R_Hand'),
  };
  if (!b.lu || !b.ru || !b.head) return { update() {} };
  let t = seed * 7.3, talk = 0, look = new T.Vector2(), gestureSide = 1, gestureClock = 0, moveW = 0;
  const target = new T.Vector3(), headPos = new T.Vector3(), dir = new T.Vector3();
  const list = Object.values(b).filter(Boolean), saved = list.map((o) => o.quaternion.clone());
  // Face shape keys added in the art pass (blink / jawOpen / smile).
  let face = null; model.traverse((o) => { if (!face && o.morphTargetDictionary && 'blink' in o.morphTargetDictionary) face = o; });
  const fi = face ? face.morphTargetDictionary : {}, fw = face ? face.morphTargetInfluences : [];
  let nextBlink = 1.5 + (seed % 1) * 3, blinkT = -1, phrase = 0, phraseOn = true, smile = .2, jaw = 0;
  return {
    // Put back the clip's own pose so offsets never accumulate on bones the clip does not drive.
    restore() { list.forEach((o, i) => o.quaternion.copy(saved[i])); },
    update(dt, { talking = false, moving = false, lookAt = null } = {}) {
      list.forEach((o, i) => saved[i].copy(o.quaternion));
      dt = Math.min(Math.max(dt, 0), .1); t += dt;
      talking = talking || lifeDebug.forceTalk;
      talk = T.MathUtils.lerp(talk, talking ? 1 : 0, 1 - Math.exp(-dt * 4));
      moveW = T.MathUtils.lerp(moveW, moving ? 1 : 0, 1 - Math.exp(-dt * 6));
      model.updateMatrixWorld(true);
      // 1) relaxed arms: reduce sideways abduction toward ~6°, keep the clip's forward/back swing.
      for (const [u, f, s] of [[b.lu, b.lf, 1], [b.ru, b.rf, -1]]) {
        dirModel(u, f, model, dir);
        const lateral = Math.atan2(dir.x, -dir.y); // + = arm out to model +x
        const goal = Math.sign(lateral) * .10;
        const reduce = (lateral - goal) * .85 * relax * (1 - talk * .3);
        if (Math.abs(lateral) > .12 && dir.y < -.3) turn(u, model, Z, -reduce);
        // soft elbow so hands do not hang like a mannequin
        turn(f, model, X, -(.16 + .05 * Math.sin(t * .7 + s)) * (1 - moveW * .6));
      }
      // 2) breathing and weight shift (very small)
      const breath = Math.sin(t * 1.55);
      turn(b.chest, model, X, -.012 * breath);
      if (b.pelvis && !moving) turn(b.pelvis, model, Z, .018 * Math.sin(t * .31 + seed));
      // 3) speaking gestures: one hand at a time comes up and opens, with small beats.
      if (talk > .01) {
        gestureClock += dt;
        if (gestureClock > 3.4 + (seed % 1) * 1.5) { gestureClock = 0; gestureSide *= -1; }
        const lift = talk * Math.sin(Math.min(1, gestureClock / .6) * Math.PI / 2) * (1 - Math.max(0, (gestureClock - 2.6) / .8));
        const beat = .08 * Math.sin(t * 5.2) * lift;
        const [u, f, h] = gestureSide > 0 ? [b.lu, b.lf, b.lh] : [b.ru, b.rf, b.rh];
        turn(u, model, X, -(.5 * lift + beat * .5));
        turn(u, model, Z, gestureSide * .16 * lift);
        turn(f, model, X, -(1.25 * lift + beat));
        turn(h, model, X, .25 * lift);
        const other = gestureSide > 0 ? b.rf : b.lf; turn(other, model, X, -.25 * talk);
        turn(b.head, model, X, .035 * Math.sin(t * 3.1) * talk); // small nods
      }
      // 4) face: blinking, speaking mouth, soft smile when someone comes close.
      if (face) {
        nextBlink -= dt;
        if (nextBlink <= 0 && blinkT < 0) { blinkT = 0; nextBlink = 2.4 + Math.random() * 3.4; if (Math.random() < .15) nextBlink = .35; }
        let bl = 0;
        if (blinkT >= 0) { blinkT += dt; bl = blinkT < .07 ? blinkT / .07 : blinkT < .11 ? 1 : Math.max(0, 1 - (blinkT - .11) / .11); if (blinkT > .23) blinkT = -1; }
        fw[fi.blink] = bl;
        phrase -= dt; if (phrase <= 0) { phraseOn = !phraseOn; phrase = phraseOn ? 1.4 + Math.random() * 1.8 : .35 + Math.random() * .5; }
        const syll = Math.abs(Math.sin(t * 9.3 + Math.sin(t * 2.1) * 2.2)) * (.55 + .45 * Math.sin(t * 3.7 + 1));
        const want = talk > .2 && phraseOn ? .18 + .7 * syll : 0;
        jaw = T.MathUtils.lerp(jaw, want * talk, 1 - Math.exp(-dt * 18));
        if (fi.jawOpen !== undefined) fw[fi.jawOpen] = jaw;
        const near = lookAt ? 1 - T.MathUtils.smoothstep(model.getWorldPosition(_v).distanceTo(lookAt), 3, 6) : 0;
        smile = T.MathUtils.lerp(smile, .18 + .32 * near + .1 * talk, 1 - Math.exp(-dt * 2));
        if (fi.smile !== undefined) fw[fi.smile] = smile;
      }
      // 5) head and neck turn toward the visitor when near.
      let yaw = .10 * Math.sin(t * .23 + seed), pitch = 0;
      if (lookAt) {
        b.head.getWorldPosition(headPos); target.copy(lookAt);
        const dist = headPos.distanceTo(target);
        if (dist < 6.5) {
          _m.copy(model.matrixWorld).invert(); const local = target.clone().applyMatrix4(_m), hp = headPos.clone().applyMatrix4(_m);
          local.sub(hp);
          const wantYaw = Math.atan2(local.x, local.z), wantPitch = Math.atan2(local.y, Math.hypot(local.x, local.z));
          const w = (1 - T.MathUtils.smoothstep(dist, 4.5, 6.5)) * (1 - moveW * .7);
          yaw = T.MathUtils.lerp(yaw, T.MathUtils.clamp(wantYaw, -.9, .9), w);
          pitch = T.MathUtils.lerp(pitch, T.MathUtils.clamp(wantPitch, -.35, .3), w);
        }
      }
      look.x = T.MathUtils.lerp(look.x, yaw, 1 - Math.exp(-dt * 3.5));
      look.y = T.MathUtils.lerp(look.y, pitch, 1 - Math.exp(-dt * 3.5));
      turn(b.neck, model, Y, look.x * .4); turn(b.head, model, Y, look.x * .6);
      turn(b.neck, model, X, -look.y * .35); turn(b.head, model, X, -look.y * .55);
    },
  };
}
