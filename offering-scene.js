import * as T from "./vendor/three.module.js";
import { contactShadow } from "./ground-shadow.js";
import { surfacePattern } from "./offering-materials.js";
import { loadBull } from "./offering-bull.js?v=3";
import { sceneSound } from "./offering-audio.js";

const v = (x, y, z) => new T.Vector3(x, y, z);
const matte = (color, roughness = .84, metalness = 0) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });
const earth = matte(0x62442c);
const bronze = matte(0xa87246, .43, .64);
const pottery = matte(0x9e593e);
const flour = matte(0xe6d0a8);
const dryFlour = new T.Color(0xe6d0a8);
const oiledFlour = new T.Color(0xc89b59);
const oil = matte(0xc49233, .28);
const resin = matte(0xa8682d);
const linen = matte(0xb69b75);
const red = matte(0x68222b, .53);
const bronzeBowl = [
  matte(0x88552e,.52,.68),
  matte(0xbf8951,.34,.72),
  matte(0x9f6939,.43,.67),
];
const clayBowl = [
  matte(0x9a5439,.82),
  matte(0xac6d4d,.67),
  matte(0x8d4932,.72),
];

function mesh(parent, geometry, material, position) {
  const item = new T.Mesh(geometry, material);
  item.position.copy(position);
  item.receiveShadow = true;
  parent.add(item);
  return item;
}
function ball(parent, color, position, [x, y, z]) {
  const item = mesh(parent, new T.SphereGeometry(1, 16, 12), color, position);
  item.scale.set(x, y, z);
  return item;
}
function tube(parent, color, points, radius) {
  return mesh(parent, new T.TubeGeometry(new T.CatmullRomCurve3(points), 14, radius, 6, false), color, v(0, 0, 0));
}
function pot(parent, color, profile, position) {
  const shape = new T.LatheGeometry(profile.map(([x, y]) => new T.Vector2(x, y)), 28);
  return mesh(parent, shape, color, position);
}
function bowl(parent, position, contents, radius = .115, ceramic = false) {
  const group = new T.Group();
  group.position.copy(position);
  parent.add(group);

  const profile = [[0,.028],[.35,.028],[.40,.018],[.405,.003],[.43,0],[.49,.006],
    [.50,.066],[.54,.087],[.63,.131],[.73,.197],[.81,.28],[.885,.39],[.938,.507],
    [.96,.549],[.99,.56],[1,.585],[.983,.61],[.951,.617],[.926,.599],[.916,.566],
    [.888,.48],[.84,.38],[.77,.285],[.67,.209],[.55,.157],[.43,.136],[.25,.13],[0,.13]];
  const shape = new T.LatheGeometry(profile.map(([r,h]) => new T.Vector2(r*radius,h*radius)), 64);
  const points = shape.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const angle = Math.atan2(points.getX(i), points.getZ(i));
    const wobble = Math.sin(angle*3)*.008 + Math.cos(angle*7)*.004;
    points.setXYZ(i, points.getX(i)*(1+wobble), points.getY(i)*(1+2*wobble), points.getZ(i)*(1+wobble));
  }
  shape.computeVertexNormals();
  const index = shape.index.array;
  const ordered = [];
  for (const [material, from, to] of [[0,0,14],[1,14,19],[2,19,profile.length-1]]) {
    const offset = ordered.length;
    for (let segment = 0; segment < 64; segment++) {
      const start = segment * (profile.length-1) * 6;
      ordered.push(...index.subarray(start+from*6,start+to*6));
    }
    shape.addGroup(offset,ordered.length-offset,material);
  }
  shape.setIndex(ordered);
  mesh(group, shape, ceramic ? clayBowl : bronzeBowl, v(0,0,0));
  const filling = ball(group, contents, v(0, radius * .40, 0), [radius * .77, radius * .15, radius * .77]);
  return { group, filling };
}

export function createOfferingStage(scene, floorAt) {
  const root = new T.Group();
  root.visible = false;
  scene.add(root);
  const key = new T.PointLight(0xffe1ba,7.0,6.5,2);
  key.position.set(3.56,2.63,16.10);
  root.add(key);
  const plate = mesh(root, new T.BoxGeometry(.94,.09,.48), earth, v(2.44,.627,16.62));
  for (const x of [2.05,2.83]) for (const z of [16.45,16.79]) {
    mesh(root, new T.BoxGeometry(.074,.59,.075), earth, v(x,.28,z));
  }
  const stageShadow = contactShadow(1.14, .75, .82);
  stageShadow.position.set(plate.position.x, -.009, plate.position.z);
  root.add(stageShadow);
  const textile = new T.MeshStandardMaterial({
    color: 0xb6a07b, roughness: .95, side: T.DoubleSide,
    ...surfacePattern("cloth"), bumpScale: .014,
  });
  Object.assign(pottery, surfacePattern("pottery"), { bumpScale: .018 });
  const drape = new T.PlaneGeometry(.60, .56, 38, 32);
  const drapePosition = drape.attributes.position;
  for (let i = 0; i < drapePosition.count; i++) {
    const x = drapePosition.getX(i);
    const d = drapePosition.getY(i) + .28;
    const fall = Math.max(0, d-.42);
    const bend = .008 * Math.sin(65*x) + .003 * Math.sin(d*48+x*32);
    drapePosition.setXYZ(i,x,.677-fall+bend*(fall*5+.19),Math.min(d,.425)+fall*.14);
  }
  drape.computeVertexNormals();
  mesh(root,drape,textile,v(2.43,0,16.44));

  for (const material of bronzeBowl) Object.assign(material, surfacePattern("copper"), { bumpScale: .0035 });
  for (const material of clayBowl) Object.assign(material, surfacePattern("pottery"), { bumpScale: .005 });
  const ox = new T.Group();
  root.add(ox);
  const oxStart = v(3.45, floorAt(3.45,18.62), 18.62);
  const oxFloor = floorAt(3.45,17.22);
  let bull, bullRequest;
  function prepareAnimal() {
    bullRequest ??= loadBull().then((model) => {
      bull = model;
      ox.add(model.group);
      return true;
    }).catch((error) => {
      console.warn("The offering animal could not load.",error);
      bullRequest = undefined;
      return false;
    });
    return bullRequest;
  }
  const handMark = mesh(root, new T.TorusGeometry(.105,.009,8,24),
    new T.MeshBasicMaterial({ color: 0xffd492 }), v(0,0,0));
  handMark.rotation.x = Math.PI / 2;
  const flourBowl = bowl(root, v(2.37,.680,16.65), flour, .131);
  const bloodBowl = bowl(root, v(2.22,.674,16.60), red, .087).group;
  const resinDish = bowl(root, v(2.11,.679,16.65), resin, .078, true);
  const incense = resinDish.group;
  resinDish.filling.visible = false;
  const resinPieces = new T.Group();
  incense.add(resinPieces);
  const chunk = new T.IcosahedronGeometry(1,0);
  const resinColors = [resin, matte(0xba813e), matte(0xd1a166), matte(0x936134)];
  for (let i = 0; i < 18; i++) {
    const angle = i * 2.39996;
    const distance = .051 * Math.sqrt(i / 18);
    const stone = mesh(resinPieces,chunk,resinColors[i % resinColors.length],
      v(Math.cos(angle)*distance,.018+distance*.18+Math.sin(i*4)*.004,Math.sin(angle)*distance));
    const size = .008 + .004*Math.sin(i*3);
    stone.scale.set(size*1.35,size*.78,size*1.18);
    stone.rotation.set(i*.77,i*.52,i*.9);
  }
  const resinGrains = new T.Group();
  flourBowl.group.add(resinGrains);
  for (const [x,z] of [[-.041,-.027],[.023,-.029],[.038,.018],[-.015,.034],[.006,.004]]) {
    ball(resinGrains,resin,v(x,.061,z),[.012,.008,.009]);
  }
  const jug = new T.Group();
  root.add(jug);
  const oilHome = v(2.69,.680,16.65);
  pot(jug, pottery, [[0,0],[.063,0],[.09,.067],[.074,.147],[.041,.185],[.035,.24],
    [.052,.25],[.051,.267],[.036,.264],[.03,.233]], v(0,0,0));
  tube(jug,pottery,[v(.039,.223,0),v(.102,.211,0),v(.114,.16,0),v(.076,.122,0)],.014);
  const grainDrops = mesh(root, new T.CylinderGeometry(.008,.003,1,8), oil, v(0,0,0));
  const pourTop = v(0,0,0);
  const pourBottom = v(0,0,0);
  const pourDirection = v(0,0,0);
  const vertical = v(0,1,0);
  const pinch = bowl(root,v(0,0,0),flour,.069,true).group;
  for (const [x,z] of [[-.02,.017],[.021,.011],[.002,-.021]]) {
    ball(pinch,resin,v(x,.040,z),[.009,.006,.008]);
  }
  const tray = new T.Group();
  root.add(tray);
  const trayHome = v(2.60,.674,16.62);
  pot(tray, bronze, [[0,0],[.137,.014],[.171,.046],[.162,.053],[.14,.032],[0,.023]], v(0,0,0));
  const portions = new T.Group();
  tray.add(portions);
  for (const [x,z,w,h] of [[-.054,.033,.065,.044],[.061,.015,.063,.043],[0,-.066,.079,.032]]) {
    ball(portions, linen, v(x,.043,z), [w,h,w*.72]);
  }
  const share1 = bowl(root, v(2.18,.674,16.64), linen, .107).group;
  const share2 = bowl(root, v(2.66,.674,16.62), pottery, .117).group;

  const bloodMarks = new T.Group();
  root.add(bloodMarks);
  for (const sign of [-1, 1]) {
    const redLine = matte(0x7d252b, .64);
    tube(bloodMarks, redLine, [v(sign*1.254,1.20,13.80), v(sign*1.256,1.212,14.45),
      v(sign*1.254,1.20,15.56),v(sign*1.253,1.184,16.18)], .009);
    tube(bloodMarks, redLine, [v(-1.17,1.188,15+sign*1.254),v(0,1.205,15+sign*1.256),
      v(1.18,1.196,15+sign*1.254)], .009);
  }

  const fire = new T.Group();
  root.add(fire);
  const flames = [];
  const sparkPositions=new Float32Array(18*3);
  const sparkGeometry=new T.BufferGeometry();sparkGeometry.setAttribute('position',new T.BufferAttribute(sparkPositions,3));
  const sparks=new T.Points(sparkGeometry,new T.PointsMaterial({color:0xffb352,size:.012,transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending}));
  sparks.name='Rising embers during burning offering';fire.add(sparks);
  const flameGeometry = new T.LatheGeometry(
    [[0,0],[.10,.065],[.105,.15],[.081,.25],[.064,.35],[.035,.44],[.013,.52],[0,.57]]
      .map(([x,y]) => new T.Vector2(x,y)), 12);
  const flamePositions = flameGeometry.attributes.position;
  const colors = new Float32Array(flamePositions.count * 3);
  const amber = new T.Color(0xffe0a4);
  const ember = new T.Color(0xd35024);
  for (let i = 0; i < flamePositions.count; i++) {
    const height = flamePositions.getY(i) / .57;
    flamePositions.setX(i, flamePositions.getX(i) + .083 * height ** 2);
    const color = amber.clone().lerp(ember, height ** 1.45);
    colors.set([color.r,color.g,color.b], i*3);
  }
  flameGeometry.setAttribute("color", new T.BufferAttribute(colors, 3));
  const flameMat = new T.MeshBasicMaterial({
    vertexColors: true, transparent: true, opacity: .86, depthWrite: false, side: T.DoubleSide,
  });
  for (let i = 0; i < 8; i++) {
    const a = i * 2.399;
    const flame = mesh(fire, flameGeometry, flameMat, v(Math.cos(a)*.36, 1.08 + (i % 4)*.035, 15+Math.sin(a)*.32));
    flame.scale.x = flame.scale.z = .74 + (i % 4)*.11;
    flame.rotation.y = a;
    flames.push(flame);
  }
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const brush = canvas.getContext("2d");
  const mist = brush.createRadialGradient(29, 31, 1, 31, 31, 31);
  mist.addColorStop(0,"rgba(179,166,147,.79)");
  mist.addColorStop(.45,"rgba(151,136,122,.36)");
  mist.addColorStop(1,"rgba(151,136,122,0)");
  brush.fillStyle = mist;
  brush.fillRect(0,0,64,64);
  const smokeMap = new T.CanvasTexture(canvas);
  smokeMap.colorSpace = T.SRGBColorSpace;
  const haze = [];
  for (let i = 0; i < 7; i++) {
    const smoke = new T.Sprite(new T.SpriteMaterial({
      map: smokeMap, transparent: true, opacity: 0, depthWrite: false,
    }));
    fire.add(smoke);
    haze.push(smoke);
  }
  const halo = new T.PointLight(0xffa03b, 2.6, 4, 2);
  halo.position.set(0,1.63,15);
  fire.add(halo);

  const props = [ox, handMark, flourBowl.group, bloodBowl, incense, jug, grainDrops, tray,
    share1, share2, bloodMarks, fire, pinch, resinGrains];
  const bloodHome = bloodBowl.position.clone();
  const incenseHome = incense.position.clone();
  const flourHome = flourBowl.group.position.clone();
  const flourStart = v(2.37,.682,16.79);
  const altarDelivery = v(.93,1.50,15.50);
  const handPosition = v(0,0,0);
  const delivery = new T.Vector3();
  let active;
  let seconds = 0;
  let age = 0;
  let flameAge = 0;
  let oxDistance = 0, oxStrength = 0;

  function reset() {
    props.forEach((object) => { object.visible = false; });
    ox.position.copy(oxStart);
    ox.rotation.y = -.06;
    oxDistance = oxStrength = 0;
    jug.position.copy(oilHome);
    jug.rotation.set(0,0,0);
    bloodBowl.position.copy(bloodHome);
    incense.position.copy(incenseHome);
    resinPieces.visible = true;
    flourBowl.group.position.copy(flourHome);
    flourBowl.filling.scale.y = .026;
    flourBowl.filling.position.y = .042;
    flour.color.copy(dryFlour);
    tray.position.copy(trayHome);
    tray.rotation.set(0,0,0);
    active = null;
    seconds = age = flameAge = 0;
  }

  function takePortion(t, actor) {
    const ease = (start, end) => T.MathUtils.smoothstep(t,start,end);
    const reach = ease(.05,.25);
    const take = ease(.25,.41);
    const turn = ease(.42,.67);
    const place = ease(.70,.86);
    const release = ease(.87,1);
    const lift = .12 + .42 * reach + .63 * take + .72 * place;
    const hand = actor.handleOffering({
      x: 2.43 - .51*turn*(1-release),
      z: 15.55 + .36*reach*(1-turn),
      facing: -.5*Math.PI * (1-reach+turn),
      arm: lift*(1-release),
      lean: .61*reach*(1-take)+.34*place*(1-release),
      weight: Math.min(1,reach+turn)*(1-release),
      gait: reach*.64 + turn*.80 + release*.54,
    });
    handPosition.copy(hand);
    handPosition.y += .035;
    if (t < .41) {
      transfer(pinch,flourHome,handPosition,take);
      pinch.visible = t >= .25;
    } else {
      pinch.visible = t < .87;
      pinch.position.copy(handPosition).lerp(altarDelivery,place);
    }
    if (t >= .29) {
      flourBowl.filling.scale.y = .026 - .011*take;
      flourBowl.filling.position.y = .042 - .011*take;
      resinGrains.visible = false;
    }
    if (t >= .83) fire.visible = true;
  }

  function transfer(object, origin, destination, t) {
    const smooth = T.MathUtils.smoothstep(t, 0, 1);
    delivery.lerpVectors(origin, destination, smooth);
    delivery.y += Math.sin(Math.PI * smooth) * .43;
    object.position.copy(delivery);
  }

  function draw(action, t) {
    switch (action) {
      case "bring":
        ox.visible = true;
        oxDistance = 1.40 * T.MathUtils.smoothstep(t,0,1);
        oxStrength = T.MathUtils.smoothstep(t,0,.18) * (1-T.MathUtils.smoothstep(t,.82,1));
        ox.position.z = oxStart.z - oxDistance;
        ox.position.y = T.MathUtils.lerp(oxStart.y,oxFloor,oxDistance/1.4);
        break;
      case "hand":
        handMark.visible = t < .98;
        ox.localToWorld(handMark.position.set(0,1.42 + Math.sin(Math.PI*t)*.07,-1.03));
        break;
      case "preparation":
        if (t >= .55) {
          ox.visible = false;
          bloodBowl.visible = true;
        }
        break;
      case "pieces":
        tray.visible = true;
        break;
      case "flour":
        flourBowl.group.visible = true;
        flourBowl.group.position.copy(flourStart).lerp(flourHome,T.MathUtils.smoothstep(t,0,1));
        flourBowl.group.position.y += .075 * Math.sin(t*Math.PI);
        break;
      case "oil": {
        const lift = Math.sin(Math.PI * t);
        jug.visible = true;
        jug.position.copy(oilHome);
        jug.position.x -= lift * .14;
        jug.position.y += lift * .17;
        jug.rotation.z = .94 * lift;
        grainDrops.visible = t > .34 && t < .70;
        if (grainDrops.visible) {
          jug.localToWorld(pourTop.set(0,.249,0));
          pourBottom.set(flourHome.x,.738,flourHome.z);
          pourDirection.subVectors(pourTop,pourBottom);
          grainDrops.position.copy(pourBottom).addScaledVector(pourDirection,.5);
          grainDrops.scale.y = pourDirection.length();
          grainDrops.quaternion.setFromUnitVectors(vertical,pourDirection.normalize());
        }
        flour.color.copy(dryFlour).lerp(oiledFlour,T.MathUtils.smoothstep(t,.36,.70));
        break;
      }
      case "incense":
        incense.visible = true;
        transfer(incense, incenseHome, v(2.30,.827,16.61), Math.sin(Math.PI * t));
        incense.rotation.z = -.83*Math.sin(Math.PI*t);
        resinGrains.visible = t >= .55;
        resinPieces.visible = t < .55;
        break;
      case "blood":
        bloodBowl.visible = t < .86;
        transfer(bloodBowl, bloodHome, v(1.24,1.24,15.55), Math.min(1,t*1.15));
        if (t > .61) bloodMarks.visible = true;
        break;
      case "burn":
      case "fat": {
        tray.visible = t < .88;
        transfer(tray, trayHome, v(.27,1.40,15.29), t);
        if (t > .70) fire.visible = true;
        if (action === "fat" && t > .83) share1.visible = share2.visible = true;
        break;
      }
      default:
        break;
    }
  }

  return {
    prepareAnimal,
    open(grain = false) {
      root.visible = true;
      reset();
      incense.rotation.set(0,0,0);
      if (grain) {
        flourBowl.group.visible = jug.visible = incense.visible = true;
        flourBowl.group.position.copy(flourStart);
      }
    },
    hide() { root.visible = false; reset(); },
    locate(action, target) {
      const item = { flour: flourBowl.group, oil: jug, incense, memorial: flourBowl.group }[action];
      if (!item?.visible) return false;
      target.copy(item.position);
      target.y += item === jug ? .15 : .048;
      return true;
    },
    play(action, duration, done) {
      active = { action, duration, done, sound: false, turning: false };
      seconds = 0;
      draw(action,0);
    },
    frame(dt, actor) {
      if (!root.visible) return;
      age += dt;
      if (active) {
        seconds += dt;
        const t = Math.min(1, seconds / active.duration);
        const action = active.action;
        if (action === "memorial") takePortion(t,actor);
        else draw(action,t);
        if (["blood","burn","fat"].includes(action)) actor.present(Math.sin(Math.PI * t));
        if (action === "memorial" && !active.turning && t >= .43) {
          sceneSound("cloth");
          sceneSound("step");
          active.turning = true;
        }
        const soundAt = { flour:.94, oil:.35, incense:.50, memorial:.81 }[action];
        if (!active.sound && soundAt !== undefined && t >= soundAt) {
          sceneSound(action === "oil" || action === "incense" ? action : "clink");
          active.sound = true;
        }
        if (t === 1) {
          const { done } = active;
          active = null;
          done();
        }
      }
      if (ox.visible) bull?.frame(oxDistance,oxStrength,age);
      if (fire.visible) {
        flameAge += dt;
        for(let i=0;i<18;i++){
          const t=(flameAge*.34+i/18)%1,a=i*2.399;
          sparkPositions[i*3]=Math.cos(a)*(.12+t*.45)+t*.17;
          sparkPositions[i*3+1]=1.30+t*.92;
          sparkPositions[i*3+2]=15+Math.sin(a)*(.12+t*.39);
        }
        sparkGeometry.attributes.position.needsUpdate=true;
        for (const [i, flame] of flames.entries()) {
          flame.scale.y = .93 + .16 * Math.sin(age * 8 + i * 1.7);
          flame.rotation.z = .15 * Math.sin(age * 7 + i * .93);
        }
        for (const [i, smoke] of haze.entries()) {
          const t = ((flameAge * .42 + i / haze.length) % 1);
          smoke.position.set(.24 * t + .07 * Math.sin(i+age), 1.62 + t * 1.33, 15.11 + .26 * t);
          smoke.scale.setScalar(.28 + t * .42);
          smoke.material.opacity = Math.sin(t*Math.PI) * .38;
        }
        halo.intensity = 2.3 + .31 * Math.sin(age * 7);
      }
    },
  };
}
