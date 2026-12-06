export const AARON_SERVICE_KEY = 'tabernacle-aaron-service-v1';

export const schedule = [
  { id: 'trim', answer: 'morning', label: ['收拾灯并烧香', 'Tend the lamps and burn incense'], ref: 'Exodus 30:7' },
  { id: 'light', answer: 'twilight', label: ['点灯并烧香', 'Light the lamps and burn incense'], ref: 'Exodus 30:8' },
  { id: 'watch', answer: 'overnight', label: ['在幔外照管灯火', 'Keep the lamps burning outside the veil'], ref: 'Leviticus 24:2–4' },
  { id: 'bread', answer: 'sabbath', label: ['在精金桌上摆陈设饼', 'Arrange the bread on the gold table'], ref: 'Leviticus 24:5–9' },
];
export const times = {
  morning: ['清晨', 'Morning'],
  twilight: ['黄昏', 'Twilight'],
  overnight: ['从晚上到早晨', 'Evening to morning'],
  sabbath: ['每安息日', 'Every Sabbath'],
};
const stations = ['lamp', 'altar', 'table'];

export function restoreService(raw) {
  const started = raw?.started === true;
  const seen = stations.filter(id => started && Array.isArray(raw.seen) && raw.seen.includes(id));
  const read = ['incense', 'lamps', 'bread'].filter(id =>
    seen.length === stations.length && Array.isArray(raw.read) && raw.read.includes(id));
  const plan = {};
  if (read.length === 3) {
    for (const {id} of schedule) {
      const value = raw.plan?.[id];
      if (Object.hasOwn(times, value)) plan[id] = value;
    }
  }
  const confirmed = raw?.confirmed === true && schedule.every(({id, answer}) => plan[id] === answer);
  const watched = confirmed && raw.watched === true;
  return {started, seen, read, plan, confirmed, watched, done: watched && raw.done === true};
}

export function serviceStage(state) {
  if (!state.started) return 'intro';
  if (state.seen.length !== 3) return 'observe';
  if (state.read.length !== 3) return 'read';
  if (!state.confirmed) return 'arrange';
  if (!state.watched) return 'watch';
  return state.done ? 'done' : 'reflect';
}

export function loadService(storage) {
  try { return restoreService(JSON.parse(storage.getItem(AARON_SERVICE_KEY))); }
  catch { return restoreService(null); }
}

const heading = (x, z) => Math.atan2(x, z);
const clamp = (x, lower, upper) => Math.max(lower, Math.min(upper, x));
const turnDifference = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export function createServiceScene(origin) {
  const lamp = {x: -.65, z: -3.45}, altar = {x: 0, z: -7.12};
  const segments = [];
  let p = origin, facing = origin.facing, time = 0, distance = origin.distance;
  function push(duration, next, rotation, phase, kind) {
    segments.push({time, duration, p, next, facing, rotation, phase, kind, distance});
    if (kind === 'walk') distance += Math.hypot(next.x-p.x, next.z-p.z);
    p = next;
    facing = rotation;
    time += duration;
  }
  function turn(rotation, phase) {
    const delta = turnDifference(facing, rotation);
    if (Math.abs(delta) > .01) push(Math.abs(delta)/2.6, p, facing + delta, phase, 'turn');
  }
  function walk(next, phase) {
    const dx = next.x-p.x, dz = next.z-p.z, length = Math.hypot(dx,dz);
    if (length < .02) return;
    turn(heading(dx,dz), phase);
    push(length/.68, next, facing, phase, 'walk');
  }
  walk(lamp, 'lamps');
  turn(-Math.PI/2, 'lamps');
  push(3.2, p, facing, 'lamps', 'gesture');
  const incenseStart = time;
  walk({x: -.4,z: -4.2}, 'incense');
  walk(altar, 'incense');
  turn(Math.PI, 'incense');
  push(3.6, p, facing, 'incense', 'gesture');
  const closeStart = time;
  walk(origin, 'close');
  turn(origin.facing, 'close');
  push(1, p, facing, 'close', 'rest');
  return {
    duration: time,
    chapterMarks: [0, incenseStart, closeStart, time],
    at(seconds) {
      const s = segments.find(segment => seconds < segment.time + segment.duration) ?? segments.at(-1);
      const t = clamp((seconds-s.time)/s.duration,0,1), moving = s.kind === 'walk' && seconds < time;
      const dx = (s.next.x-s.p.x)*t, dz = (s.next.z-s.p.z)*t;
      return {
        x:s.p.x+dx, z:s.p.z+dz, facing:s.facing+(s.rotation-s.facing)*t,
        distance:s.distance+Math.hypot(dx,dz), moving, strength:moving ? 1 : 0,
        turning:s.kind==='turn', gaze:0, label:s.phase, gesture:s.kind==='gesture' ? Math.sin(Math.PI*t) : 0,
        lamps:s.phase==='lamps' ? .82+.18*(s.kind==='gesture'?t:0) : 1,
        smoke:s.phase==='lamps' ? .33 : s.phase==='incense' ? .33+.97*(s.kind==='gesture'?t:0) : 1.3,
      };
    },
  };
}
