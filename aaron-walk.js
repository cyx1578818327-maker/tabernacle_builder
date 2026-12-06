import { addLife, lifeLookTarget } from './character-life.js?v=3';
import { sceneAsset } from "./mobile-world.js?v=2";
import * as T from "./vendor/three.module.js";
import { GLTFLoader } from "./vendor/GLTFLoader.js";
import { loadAaronFigure } from "./aaron-motion.js?v=3";
import { contactShadow } from "./ground-shadow.js";

const stops = [
  { time: 0,    x: .10, z: -.62, facing: 2.44, gaze: .03, label: "主帐入口" },
  { time: 1.2,  x: .10, z: -.62, facing: Math.PI, gaze: .03, label: "主帐入口" },
  { time: 3.7,  x: .05, z: -3.15, facing: Math.PI, gaze: .40, label: "金灯台旁" },
  { time: 5.0,  x: .05, z: -3.15, facing: Math.PI, gaze: -.36, label: "陈设饼桌旁" },
  { time: 7.5,  x: .13, z: -5.28, facing: Math.PI - .07, gaze: -.08, label: "圣所中央" },
  { time: 9.9,  x: .46, z: -7.19, facing: Math.PI - .16, gaze: .14, label: "金香坛前" },
  { time: 11.0, x: .46, z: -7.19, facing: 2.52, gaze: .03, label: "金香坛前" },
];
for (let i = 0, distance = 0; i < stops.length; i++) {
  const s = stops[i];
  const p = stops[i - 1];
  if (p) distance += Math.hypot(s.x - p.x, s.z - p.z);
  s.distance = distance;
}
export const walkDuration = stops.at(-1).time;

function eased(u) {
  // Ease into a step without slowing down visibly in the middle of a long section.
  const ramp = .15;
  if (u < ramp) return u * u / (2 * ramp * (1 - ramp));
  if (u > 1 - ramp) return 1 - eased(1 - u);
  return (u - ramp * .5) / (1 - ramp);
}

function indoorPose(time) {
  const nextIndex = stops.findIndex((stop) => stop.time > time);
  const end = nextIndex < 0 ? stops.at(-1) : stops[nextIndex];
  const start = nextIndex < 0 ? end : stops[Math.max(0, nextIndex - 1)];
  const u = end === start ? 1 : (time - start.time) / (end.time - start.time);
  const travel = eased(u);
  return {
    x: T.MathUtils.lerp(start.x, end.x, travel),
    z: T.MathUtils.lerp(start.z, end.z, travel),
    facing: T.MathUtils.lerp(start.facing, end.facing, travel),
    gaze: T.MathUtils.lerp(start.gaze, end.gaze, u),
    distance: T.MathUtils.lerp(start.distance, end.distance, travel),
    strength: end.distance > start.distance ? Math.min(1, u / .16, (1 - u) / .16) : 0,
    label: u >= .60 ? end.label : start.label,
  };
}

async function loadLegacyAaron(scene, sample = indoorPose) {
  const { scene: model } = await new GLTFLoader().loadAsync(sceneAsset("assets/aaron.glb?v=5"));
  function joint(name) {
    const object = model.getObjectByName("Aaron_" + name);
    if (!object) throw new Error("Missing Aaron joint: " + name);
    return { object, position: object.position.clone(), rotation: object.rotation.clone() };
  }
  const body = joint("Body");
  const head = joint("Head");
  const apron = joint("Apron");
  function armRig(side, sign) {
    const sleeve = [];
    model.getObjectByName("Aaron_" + side + "_Sleeve").traverse((object) => {
      if (object.morphTargetInfluences) sleeve.push(object.morphTargetInfluences);
    });
    return { shoulder: joint(side + "_Arm"), elbow: joint(side + "_Elbow"),
      wrist: joint(side + "_Wrist"), sleeve, sign };
  }
  const leftArm = armRig("L", -1);
  const rightArm = armRig("R", 1);
  const leftFoot = joint("L_Foot");
  const rightFoot = joint("R_Foot");
  const rightGrip = new T.Vector3();
  model.traverse((object) => { if (object.isMesh) object.receiveShadow = true; });

  const group = new T.Group();
  group.name = "Aaron walking figure";
  const shadow = contactShadow(.83, .81, .93);
  shadow.position.y = .0055;
  group.add(model, shadow);
  const fill = new T.PointLight(0xffdfba, 1.8, 3, 2);
  fill.position.set(.52, 1.62, .78);
  group.add(fill);
  scene.add(group);
  group.visible = false;

  function poseArm({ shoulder, elbow, wrist, sleeve, sign }, bend, pitch, roll = 0, carrying = 0) {
    const flex = T.MathUtils.clamp(bend, 0, 1.37);
    const lifted = T.MathUtils.clamp((flex - .59) / .78, 0, 1);
    shoulder.object.rotation.x = shoulder.rotation.x - pitch;
    shoulder.object.rotation.z = shoulder.rotation.z + roll - .032 * sign;
    elbow.object.rotation.x = elbow.rotation.x - flex;
    wrist.object.rotation.y = wrist.rotation.y - sign * T.MathUtils.lerp(.91,.23,carrying);
    wrist.object.rotation.x = wrist.rotation.x - .08 * carrying;
    for (const weights of sleeve) {
      weights[0] = Math.min(1, flex / .59) - lifted;
      weights[1] = lifted;
    }
  }

  model.updateMatrixWorld(true);
  for (const joint of [leftFoot, rightFoot]) {
    const bounds = new T.Box3().setFromObject(joint.object);
    const inverse = joint.object.matrixWorld.clone().invert();
    joint.corners = [];
    for (const x of [bounds.min.x,bounds.max.x]) for (const y of [bounds.min.y,bounds.max.y]) for (const z of [bounds.min.z,bounds.max.z]) {
      joint.corners.push(new T.Vector3(x,y,z).applyMatrix4(inverse));
    }
    joint.sole = Math.min(...joint.corners.map(v=>v.y));
    joint.step = null;
  }
  let previousTime = -1;
  function foot(joint, phase, strength, planted = false, reset = false) {
    const stance = phase < .62;
    const u = T.MathUtils.clamp((phase-.62)/.38,0,1);
    const lift = stance ? 0 : .038 * Math.sin(Math.PI*u) * strength;
    // Heel first on landing; push off through the toes. Keep the sole above the floor.
    const pitch = stance ? (-.10*Math.max(0,1-phase/.12)+.12*Math.max(0,(phase-.48)/.14))*strength
      : -.10*Math.sin(Math.PI*u)*strength;
    joint.object.rotation.x = joint.rotation.x + pitch;
    const rotation = new T.Matrix4().makeRotationFromEuler(joint.object.rotation);
    const lowest = Math.min(...joint.corners.map(v=>v.clone().applyMatrix4(rotation).y));
    joint.object.position.y = joint.position.y + joint.sole-lowest + lift;
    const stride = stance ? .26-.52*phase/.62 : -.26+.52*T.MathUtils.smoothstep(u,0,1);
    joint.object.position.z = joint.position.z + stride*strength;
    joint.object.position.x = joint.position.x;
    if (!planted) { joint.step=null; return; }
    const parent=joint.object.parent;
    parent.updateWorldMatrix(true,false);
    const world=()=>parent.localToWorld(joint.object.position.clone());
    if (reset || !joint.step) joint.step={anchor:world(),stance,phase};
    const state=joint.step;
    if (stance) {
      if(!state.stance) state.anchor=world();
      if(strength>.15) {
        const local=parent.worldToLocal(state.anchor.clone());
        joint.object.position.x=local.x;
        joint.object.position.z=local.z;
      }
    } else {
      if(state.stance || reset) {state.takeoff=state.anchor.clone();state.start=u;}
      state.takeoff??=world();state.start??=0;
      const landing=parent.localToWorld(new T.Vector3(joint.position.x,joint.position.y,joint.position.z+.26*strength));
      const travel=T.MathUtils.smoothstep((u-state.start)/Math.max(.01,1-state.start),0,1);
      const local=parent.worldToLocal(state.takeoff.clone().lerp(landing,travel));
      joint.object.position.x=local.x;joint.object.position.z=local.z;
    }
    if(strength<.15) {
      const blend=1-strength/.15;
      joint.object.position.x=T.MathUtils.lerp(joint.object.position.x,joint.position.x,blend);
      joint.object.position.z=T.MathUtils.lerp(joint.object.position.z,joint.position.z,blend);
      if(strength===0)joint.step=null;
    }
    state.stance=stance;state.phase=phase;
  }

  return {
    group,
    dailyTask(amount) {
      poseArm(rightArm,.16+.48*amount,.12*amount,-.025*amount,.5*amount);
      poseArm(leftArm,.16+.15*amount,.05*amount,.018*amount);
      head.object.rotation.x=head.rotation.x+.09*amount;
    },
    present(amount) {
      group.rotation.y = -Math.PI / 2;
      poseArm(rightArm, .16 + .69 * amount, -.04 + .62 * amount, -.07 * amount, amount);
      poseArm(leftArm, .16 + .37 * amount, -.03 + .24 * amount, .04 * amount, amount);
      body.object.rotation.z = body.rotation.z - .032 * amount;
      head.object.rotation.x = head.rotation.x + .12 * amount;
    },
    handleOffering({ x, z, facing, arm, lean, gait, weight }) {
      group.position.x = x;
      group.position.z = z;
      group.rotation.y = facing;
      body.object.rotation.x = body.rotation.x + .21 * lean;
      body.object.rotation.z = body.rotation.z - .045 * weight;
      head.object.rotation.x = head.rotation.x + .19 * lean;
      const flex = .16 + .65 * weight - .19 * lean;
      poseArm(rightArm, flex, arm - .56 * flex, -.10 * weight, weight);
      poseArm(leftArm, .16 + .40 * weight, -.04 + .23 * weight, .06 * weight, weight);
      apron.object.rotation.x = apron.rotation.x - .033 * lean;
      apron.object.rotation.z = apron.rotation.z + .036 * weight;
      foot(leftFoot, gait % 1, .43 * weight);
      foot(rightFoot, (gait + .5) % 1, .43 * weight);
      return rightArm.wrist.object.localToWorld(rightGrip.set(.004, -.042, .015));
    },
    pose(time) {
      const { x, z, facing, gaze, distance, strength, label } = sample(time);
      const reset = time < previousTime || previousTime < 0 || Math.abs(time-previousTime) > .3;
      previousTime=time;
      const phase = (distance / .84 + .30) % 1;
      const swing = Math.cos(phase * Math.PI * 2) * strength;
      group.position.set(x, -.008, z);
      group.rotation.y = facing;

      body.object.position.y = body.position.y + .009 * Math.abs(swing);
      body.object.rotation.x = body.rotation.x;
      body.object.rotation.z = body.rotation.z + swing * .015;
      body.object.rotation.y = body.rotation.y + swing * .024;
      head.object.rotation.y = head.rotation.y + gaze;
      head.object.rotation.x = head.rotation.x;
      poseArm(leftArm, .16 + .13 * Math.max(0, swing), -.04 + .19 * swing);
      poseArm(rightArm, .16 + .13 * Math.max(0, -swing), -.04 - .19 * swing);
      apron.object.rotation.x = apron.rotation.x + .031 * swing;
      apron.object.rotation.z = apron.rotation.z - .016 * swing;
      foot(leftFoot, phase, strength, true, reset);
      foot(rightFoot, (phase + .5) % 1, strength, true, reset);
      return label;
    },
  };
}

// Keep the existing interaction contract while using the new textured skeleton.
export async function loadAaron(scene,sample=indoorPose){
 let figure;try{figure=await loadAaronFigure();}catch(error){console.warn('New Aaron model unavailable; using previous figure',error);return loadLegacyAaron(scene,sample);}
 const group=new T.Group();group.name='Aaron · Weave rig';group.add(figure.model);group.visible=false;
 const shadow=contactShadow(.72,.63,.84);shadow.position.y=.0055;group.add(shadow);scene.add(group);let previousTime=null;
 const life=addLife(figure.model,{seed:2.2,relax:.8});
 return {group,
  pose(time){const state=sample(time);const dt=previousTime===null?0:Math.max(0,Math.min(.05,time-previousTime));const facing=state.facing??0;
   if(state.turning!==undefined||previousTime===null||time<previousTime)group.rotation.y=facing;else group.rotation.y+=Math.atan2(Math.sin(facing-group.rotation.y),Math.cos(facing-group.rotation.y))*(1-Math.exp(-dt*7));
   previousTime=time;group.position.set(state.x,-.008,state.z);life.restore();const moving=state.moving??state.strength>.02;figure.frame(dt,{moving,distance:state.distance??0});life.update(dt,{moving,lookAt:lifeLookTarget});return state.label;
  },dailyTask(amount){figure.gesture({kind:'daily',amount});},
  present(amount){group.rotation.y=-Math.PI/2;figure.gesture({kind:'present',amount});},
  handleOffering({x,z,facing,arm,lean,gait,weight}){group.position.x=x;group.position.z=z;group.rotation.y=facing;figure.gesture({kind:'offering',arm,lean,weight});group.updateMatrixWorld(true);return figure.rightHand();}
 };
}
