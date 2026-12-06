import * as T from "./vendor/three.module.js";

const makePath = (pairs) => new T.CatmullRomCurve3(pairs.map(([x, z]) => new T.Vector3(x, 0, z)));
const altarSide = [2.43, 15.55];
const toAltar = makePath([[.63, 23.65], [1.07, 21.58], [2.08, 18.94], [2.42, 17.31], altarSide]);
const toTent = makePath([altarSide, [2.38, 12.55], [1.98, 8.10], [1.68, 5.75], [1.62, 3.02],
  [1.12, 1.12], [.60, -.34], [.56, -1.97]]);
const firstDistance = toAltar.getLength();
const secondDistance = toTent.getLength();
export const offeringStop = 10;
export const courtyardDuration = 29;
const point = new T.Vector3();
const direction = new T.Vector3();

export function courtyardPose(time) {
  const firstLeg = time < offeringStop;
  const path = firstLeg ? toAltar : toTent;
  const localTime = firstLeg ? time : time - offeringStop;
  const motion = firstLeg ? 8.8 : 17.4;
  const leadIn = firstLeg ? .83 : .9;
  const ramp = .75;
  const elapsed = T.MathUtils.clamp(localTime - leadIn, 0, motion);
  const progress = elapsed < ramp ? elapsed ** 2 / (2 * ramp)
    : elapsed > motion - ramp ? motion - ramp - (motion - elapsed) ** 2 / (2 * ramp)
      : elapsed - ramp / 2;
  const fraction = progress / (motion - ramp);
  path.getPointAt(fraction, point);
  path.getTangentAt(fraction, direction);
  const heading = Math.atan2(direction.x, direction.z);
  const turn = T.MathUtils.smoothstep(localTime, .10, leadIn);
  const startFacing = firstLeg ? 2.10 : -Math.PI / 2;
  const angle = heading - startFacing;
  const nearBasin = Math.max(0, 1 - Math.abs(point.z - 4.3) / 2.3);
  return {
    x: point.x, z: point.z,
    facing: startFacing + turn * Math.atan2(Math.sin(angle), Math.cos(angle)),
    gaze: .38 * nearBasin,
    distance: firstLeg ? firstDistance * fraction : firstDistance + secondDistance * fraction,
    strength: Math.min(1, elapsed / ramp, (motion - elapsed) / ramp),
    label: point.z > 21 ? "外院东门" : point.z > 16 ? "走向铜祭坛" : point.z > 10.1 ? "铜祭坛旁"
      : point.z > 1.9 ? "绕过铜盆" : point.z > -1.45 ? "走向主帐" : "到达主帐门口",
  };
}
