import * as T from "./vendor/three.module.js";

let texture;

export function contactShadow(width, depth, opacity = 1) {
  if (!texture) {
    const bitmap = document.createElement("canvas");
    bitmap.width = bitmap.height = 64;
    const context = bitmap.getContext("2d");
    const gradient = context.createRadialGradient(32, 32, 3, 32, 32, 32);
    gradient.addColorStop(0, "rgba(20, 12, 8, .63)");
    gradient.addColorStop(.45, "rgba(20, 12, 8, .31)");
    gradient.addColorStop(1, "rgba(20, 12, 8, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
    texture = new T.CanvasTexture(bitmap);
    texture.colorSpace = T.SRGBColorSpace;
  }
  const mesh = new T.Mesh(new T.PlaneGeometry(width, depth), new T.MeshBasicMaterial({
    map: texture, opacity, transparent: true, depthWrite: false, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: -2,
  }));
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}
