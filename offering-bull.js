import { sceneAsset } from "./mobile-world.js?v=2";
import * as T from "./vendor/three.module.js";
import { GLTFLoader } from "./vendor/GLTFLoader.js";
import { contactShadow } from "./ground-shadow.js";

export async function loadBull() {
  const { scene: model } = await new GLTFLoader().loadAsync(sceneAsset("assets/bull-lite.glb?v=2"));
  function joint(name) {
    const node = model.getObjectByName("Bull_" + name);
    return { node, pitch: node.rotation.x, yaw: node.rotation.y, roll: node.rotation.z };
  }
  const legs = [
    ["FL", 0, -1], ["FR", .5, -1], ["HL", .72, 1], ["HR", .22, 1],
  ].map(([side, offset, knee]) => {
    const upper = joint(side + "_Upper");
    const lower = joint(side + "_Lower");
    const hoof = joint(side + "_Toe");
    const shin = lower.node.position;
    const toe = hoof.node.position;
    return {
      upper, lower, hoof, offset, knee,
      thigh: Math.hypot(shin.y, shin.z), shank: Math.hypot(toe.y, toe.z),
      restY: shin.y + toe.y, restZ: shin.z + toe.z,
      restUpper: Math.atan2(shin.z, -shin.y), restLower: Math.atan2(toe.z, -toe.y),
    };
  });
  const body = joint("Body");
  const height = body.node.position.y;
  const head = joint("Head");
  const tail = joint("Tail");
  const ears = [joint("Ear_L"), joint("Ear_R")];
  const group = new T.Group();
  const shadow = contactShadow(1.05, 2.04, .88);
  shadow.position.set(0, .008, .08);
  group.add(model, shadow);
  const hoofPosition = new T.Vector3();
  for (const leg of legs) {
    leg.shadow = contactShadow(.31,.37,1);
    group.add(leg.shadow);
  }
  model.traverse((node) => { if (node.isMesh) node.receiveShadow = true; });

  function step(leg, phase, weight, bob) {
    const { upper, lower, hoof, knee, thigh, shank, restY, restZ, restUpper, restLower } = leg;
    const stance = phase < .61;
    const swing = (phase - .61) / .39;
    const lift = stance ? 0 : Math.sin(Math.PI * swing) * .087;
    const stride = stance ? -.22 + .44 * phase / .61 : .22 - .44 * T.MathUtils.smoothstep(swing, 0, 1);
    let y = restY + lift * weight - bob;
    let z = restZ + stride * weight;
    const reach = Math.hypot(y, z);
    const distance = Math.min(reach, thigh + shank - .0002);
    y *= distance / reach;
    z *= distance / reach;
    const cosKnee = (thigh ** 2 + distance ** 2 - shank ** 2) / (2 * thigh * distance);
    const upperAngle = Math.atan2(z, -y) + knee * Math.acos(T.MathUtils.clamp(cosKnee, -1, 1));
    const lowerAngle = Math.atan2(z - thigh * Math.sin(upperAngle), -y - thigh * Math.cos(upperAngle));
    const upperDelta = restUpper - upperAngle;
    const lowerDelta = restLower - lowerAngle;
    upper.node.rotation.x = upper.pitch + upperDelta;
    lower.node.rotation.x = lower.pitch + lowerDelta - upperDelta;
    hoof.node.rotation.x = hoof.pitch - lowerDelta - .17 * lift / .087 * weight;
  }

  return {
    group,
    frame(distance, weight, age) {
      const cycle = distance / .72;
      const bob = (.012 * Math.cos(cycle * Math.PI * 4) - .017) * weight;
      body.node.position.y = height + bob;
      for (const leg of legs) {
        if (weight > 0) step(leg, (cycle + leg.offset) % 1, weight, bob);
        else for (const part of [leg.upper, leg.lower, leg.hoof]) part.node.rotation.x = part.pitch;
        group.worldToLocal(leg.hoof.node.getWorldPosition(hoofPosition));
        leg.shadow.position.set(hoofPosition.x,.011,hoofPosition.z-.026);
        leg.shadow.material.opacity = 1 - T.MathUtils.smoothstep(hoofPosition.y,.075,.20);
      }
      head.node.rotation.x = head.pitch + .022 * Math.sin(age * 2.1) + .027 * weight * Math.sin(cycle * Math.PI * 4);
      head.node.rotation.y = head.yaw + .045 * Math.sin(age * 1.07);
      tail.node.rotation.z = tail.roll + .11 * Math.sin(age * 1.88);
      ears.forEach((ear, index) => {
        const flick = Math.max(0, Math.sin(age * 1.7 + index * 2.85)) ** 13;
        ear.node.rotation.y = ear.yaw + (index ? -.21 : .21) * flick;
      });
    },
  };
}
