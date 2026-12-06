import * as T from "./vendor/three.module.js";
import { createOfferingStage } from "./offering-scene.js?v=9";
import { setSoundEnabled, soundEnabled, unlockSound } from "./offering-audio.js";

const action = (label, prompt, effect, result) => ({ label, prompt, effect, result });
const choice = (prompt, correct, other, effect, result, hint) =>
  ({ label: correct, prompt, effect, result, other, hint });

const hands = action("按手在牛头上", "献祭者把手按在祭牲头上。", "hand", "按手完成。");
const preparation = action("确认献祭者已宰牲", "接下来由献祭者在会幕门口宰牲。画面用器皿表示这一步。", "preparation",
  "祭牲已经预备好。坛旁的红色器皿表示接取的血。");
const priestBlood = "亚伦示范祭司的职责，把血洒在铜祭坛四周。";
const offerings = {
  burnt: {
    name: "燔祭", reference: "利未记 1:3–9", passage: "Leviticus 1:3-9",
    intro: "牛群中的燔祭用无残疾的公牛。你准备祭物，亚伦示范祭司的步骤。",
    steps: [
      action("牵公牛到坛旁", "把无残疾的公牛带到会幕门口的外院。", "bring", "祭牲已带到坛旁。"),
      hands,
      preparation,
      choice("祭司把血洒在哪里？", "铜祭坛四周", "带进圣所，洒在金香坛", "blood",
        priestBlood, "请看外院的铜祭坛。燔祭的血处理在这里完成。"),
      action("预备祭物", "献祭者剥皮、切块，并用水洗净内脏和腿。", "pieces", "祭坛旁的托盘代表预备好的祭物。"),
      action("交给亚伦焚烧", "祭司把祭物摆在坛上的柴火上。", "burn", "亚伦把预备好的祭物放在铜坛上焚烧。"),
    ],
    summary: "燔祭的祭物按规定在坛上焚烧。这一例的血洒在铜祭坛四周。",
  },
  grain: {
    name: "素祭", reference: "利未记 2:1–3", passage: "Leviticus 2:1-3",
    intro: "这一例用细面、油和乳香。你准备素祭，再交给祭司。",
    steps: [
      action("摆好细面", "点细面碗，把它移到桌面中央。", "flour", ""),
      action("倒上油", "点油壶，看细面沾上油后的颜色。", "oil", ""),
      action("加上乳香", "点乳香碟，把乳香加在细面上。", "incense", ""),
      choice("亚伦取哪一份放在坛上焚烧？", "一把调油的细面和全部乳香", "把整份细面都烧掉", "answer",
        "", "祭司取一把调油的细面，连同全部乳香焚烧。"),
      action("交给亚伦", "点面碗，把预备好的素祭交给亚伦。", "memorial", ""),
    ],
    summary: "素祭的纪念部分在坛上焚烧，剩余归祭司。细面素祭的过程没有牲血。",
  },
  peace: {
    name: "平安祭", reference: "利未记 3:1–5、7:11–36", passage: "Leviticus 3:1-5; Leviticus 7:11-36",
    intro: "这一例用牛群中的无残疾祭牲，公牛或母牛都可以。",
    steps: [
      action("牵牛到坛旁", "把无残疾的祭牲带到会幕门口的外院。", "bring", "祭牲已带到坛旁。"),
      hands,
      preparation,
      action("请亚伦处理血", "祭司负责把血洒在铜祭坛四周。", "blood", priestBlood),
      choice("哪些部分要放在坛上焚烧？", "规定的脂油等部分", "把整头牛的祭肉都烧掉", "fat",
        "亚伦把规定的脂油等部分放在坛上。两只器皿提示其余祭肉有不同归属。",
        "平安祭的祭肉有不同归属。放在坛上的是经文规定的脂油等部分。"),
    ],
    summary: "规定的脂油等部分归坛，胸和右腿归祭司，其余祭肉按规定用于祭宴。",
  },
};

const durations = {
  bring: 2.05, hand: .9, preparation: .75, pieces: .42, flour: .43,
  oil: 1.55, incense: 1.23, answer: .10, blood: 1.38, memorial: 5.25, burn: 1.70, fat: 1.70,
};
const propNames = { flour:"细面碗", oil:"油壶", incense:"乳香碟", memorial:"交给亚伦" };

export function setupOffering(scene, floorAt, resume) {
  const stage = createOfferingStage(scene, floorAt);
  const el = (name) => document.getElementById("offering-" + name);
  const root = el("stop");
  const choices = el("choices");
  const steps = el("steps");
  const next = el("next");
  const alternate = el("alternate");
  const other = el("other");
  const skip = el("continue");
  const hotspot = el("hotspot");
  const leftLabel = el("left-label");
  const altarLabel = el("altar-label");
  const sound = el("sound");
  const projection = new T.Vector3();
  const position = new T.Vector3();
  const panel = document.getElementById("explorer");
  let current;
  let stepIndex = 0;
  let pending = false;
  let complete = false;

  function showSound() {
    sound.setAttribute("aria-pressed", String(soundEnabled()));
    sound.textContent = soundEnabled() ? "音效开" : "音效关";
  }
  sound.onclick = () => {
    setSoundEnabled(!soundEnabled());
    showSound();
  };
  showSound();

  function project(node, camera, width, height, margin = 30) {
    projection.copy(position).project(camera);
    const x = (projection.x*.5 + .5)*width;
    const y = (.5 - projection.y*.5)*height;
    const panelRect = panel.getBoundingClientRect();
    const covered = x + margin > panelRect.left && x - margin < panelRect.right
      && y + margin > panelRect.top && y - margin < panelRect.bottom;
    node.hidden = projection.z < -1 || projection.z > 1 || x < margin || x > width-margin
      || y < 62 || y > height-margin || covered;
    if (!node.hidden) node.style.transform = "translate3d(" + Math.round(x) + "px," + Math.round(y) + "px,0) translate(-50%,-50%)";
  }

  function chooseOffering(key) {
    unlockSound();
    current = offerings[key];
    stepIndex = 0;
    pending = complete = false;
    choices.hidden = true;
    steps.hidden = false;
    stage.open(key === "grain");
    if (key !== "grain") stage.prepareAnimal();
    root.dataset.grain = String(key === "grain");
    panel.dataset.grain = root.dataset.grain;
    const reference = el("reference");
    reference.textContent = current.reference + " ↗";
    reference.href = "https://www.biblegateway.com/passage/?version=NIV&search=" + encodeURIComponent(current.passage);
    el("intro").textContent = current.intro;
    el("feedback").textContent = "";
    skip.textContent = "结束这站，继续参观";
    renderStep();
    next.focus({ preventScroll: true });
  }

  function renderStep() {
    const { name, steps: plan } = current;
    const step = plan[stepIndex];
    complete = !step;
    el("progress").textContent = complete ? name + " · 已完成" : name + " · " + (stepIndex + 1) + " / " + plan.length;
    el("prompt").textContent = step?.prompt ?? current.summary;
    next.hidden = complete;
    next.disabled = false;
    next.textContent = step?.label ?? "";
    next.classList.toggle("offering-fallback", current === offerings.grain && Boolean(propNames[step?.effect]));
    alternate.hidden = !step?.other;
    alternate.textContent = step?.other ?? "";
    const buttons = next.parentElement;
    buttons.dataset.question = String(Boolean(step?.other));
    if (step?.other && name !== "平安祭") buttons.append(next);
    else buttons.prepend(next);
    other.disabled = false;
    skip.disabled = false;
    if (complete) skip.textContent = "继续跟随亚伦 →";
  }

  function selectMenu(focus = false) {
    current = undefined;
    root.dataset.grain = panel.dataset.grain = "false";
    hotspot.hidden = leftLabel.hidden = altarLabel.hidden = true;
    stepIndex = 0;
    pending = complete = false;
    choices.hidden = false;
    steps.hidden = true;
    skip.textContent = "跳过这站，继续参观";
    skip.disabled = false;
    stage.open();
    if (focus) choices.querySelector("button").focus({ preventScroll: true });
  }

  choices.querySelectorAll("[data-offering]").forEach((button) => {
    button.onclick = () => chooseOffering(button.dataset.offering);
  });
  alternate.onclick = () => {
    if (!pending && !complete && current) el("feedback").textContent = current.steps[stepIndex].hint;
  };
  async function perform() {
    if (pending || complete || !current) return;
    unlockSound();
    const step = current.steps[stepIndex];
    pending = true;
    next.disabled = alternate.disabled = other.disabled = skip.disabled = true;
    el("feedback").textContent = "";
    if (step.effect === "memorial") el("prompt").textContent = "看亚伦取出一份，再转身放到铜坛上。";
    hotspot.hidden = true;
    if (step.effect === "bring") {
      const selection = current;
      el("feedback").textContent = "正在准备公牛…";
      const ready = await stage.prepareAnimal();
      if (root.hidden || current !== selection || !pending) return;
      el("feedback").textContent = "";
      if (!ready) {
        pending = false;
        alternate.disabled = false;
        renderStep();
        el("feedback").textContent = "公牛暂时没载入，可以再试一次。";
        return;
      }
    }
    stage.play(step.effect, durations[step.effect], () => {
      pending = false;
      alternate.disabled = false;
      stepIndex++;
      renderStep();
      el("feedback").textContent = step.result;
      (complete ? skip : next).focus({ preventScroll: true });
    });
  }
  next.onclick = hotspot.onclick = perform;
  other.onclick = () => selectMenu(true);
  skip.onclick = resume;

  return {
    open() {
      root.hidden = false;
      selectMenu(true);
    },
    close() {
      pending = false;
      current = undefined;
      stage.hide();
      root.hidden = true;
      panel.dataset.grain = "false";
      hotspot.hidden = leftLabel.hidden = altarLabel.hidden = true;
    },
    shot() {
      if (current !== offerings.grain) {
        const effect = current?.steps[stepIndex]?.effect;
        return (pending && effect === "bring") || effect === "hand" ? "animal" : "wide";
      }
      return complete || (pending && current.steps[stepIndex].effect === "memorial") ? "grain-result" : "grain-table";
    },
    frame(dt, actor) { stage.frame(dt,actor); },
    overlay(camera, width, height) {
      const grain = current === offerings.grain;
      const effect = current?.steps[stepIndex]?.effect;
      if (grain && !pending && propNames[effect] && stage.locate(effect,position)) {
        const label = propNames[effect];
        if (hotspot.textContent !== label) {
          hotspot.textContent = label;
          hotspot.setAttribute("aria-label", "场景中点击" + label);
        }
        project(hotspot,camera,width,height,32);
      } else hotspot.hidden = true;
      if (grain && complete && stage.locate("flour",position)) {
        position.y += .23;
        project(leftLabel,camera,width,height,56);
        position.set(.28,1.85,15.17);
        project(altarLabel,camera,width,height,56);
      } else leftLabel.hidden = altarLabel.hidden = true;
    },
  };
}
