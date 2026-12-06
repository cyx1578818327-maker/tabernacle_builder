import * as T from "./vendor/three.module.js";

export function scaleRuler() {
  const group = new T.Group();
  const points = [new T.Vector3(0, 0, 0), new T.Vector3(0, 1.76, 0)];
  for (const y of [0, .5, 1, 1.5, 1.76]) {
    points.push(new T.Vector3(-.065, y, 0), new T.Vector3(.065, y, 0));
    const canvas = document.createElement("canvas");
    canvas.width = 256; canvas.height = 80;
    const context = canvas.getContext("2d");
    context.fillStyle = "#251e15e8";
    context.fillRect(0, 0, 256, 80);
    context.font = "36px system-ui";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#f5ddb1";
    context.fillText(y.toFixed(2) + " m", 128, 40);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const sprite = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthTest: false }));
    sprite.position.set(.27, y, 0);
    sprite.scale.set(.40, .125, 1);
    group.add(sprite);
  }
  const material = new T.LineBasicMaterial({ color: 0xf2d4a0, transparent: true, opacity: .85, depthTest: false });
  group.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(points), material));
  group.visible = false;
  return group;
}

export function addScaleStudy(parent, compare) {
  const study = document.createElement("details");
  study.className = "scale-study";
  study.innerHTML = `
    <summary>人物与器具的比例</summary>
    <dl>
      <div><dt>亚伦全高</dt><dd>约 1.76 米，含头巾</dd></div>
      <div><dt>铜坛</dt><dd>坛身 2.50 × 2.50 × 1.50 米<br>修整后的坛角尖约离地 1.64 米</dd></div>
      <div><dt>陈设饼桌</dt><dd>桌面 1.00 × 0.50 米，高约 0.75 米</dd></div>
      <div><dt>金香坛</dt><dd>坛身 0.50 × 0.50 米，坛面高约 1.00 米</dd></div>
      <div><dt>约柜</dt><dd>柜身约 1.25 × 0.75 × 0.75 米</dd></div>
      <div><dt>金灯台</dt><dd>本体高约 1.60 米，展开约 1.65 米</dd></div>
      <div><dt>铜盆</dt><dd>口径约 1.62 米，高约 1.30 米</dd></div>
    </dl>
    <p>沿用本项目的 1 肘约 0.50 米。亚伦身高、灯台及铜盆大小、坛角造型和柱径属于三维复原设定。</p>
    <p>尺寸依据
      <a href="https://www.biblegateway.com/passage/?search=Exodus+25%3A10%2C23%3B27%3A1%3B30%3A2&version=NIV" target="_blank" rel="noopener">出 25、27、30 章 ↗</a>
    </p>`;
  if (compare) {
    const button = document.createElement("button");
    button.type = "button";
    button.disabled = true;
    button.textContent = "让亚伦站在铜坛旁比较";
    button.onclick = () => compare(button);
    study.append(button);
  }
  parent.append(study);
  return study;
}
