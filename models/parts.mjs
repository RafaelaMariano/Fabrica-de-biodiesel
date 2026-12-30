// Fontes dos modelos Soli3. Metros, Y para cima, frente do veículo em +X.
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import {
  mergeGeometries,
  mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";
import { writeFileSync, mkdirSync } from "node:fs";

// O exportador também funciona no Node com um leitor de Blob.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const pi = Math.PI,
  V = T.Vector3;
function paint(name, color, metalness = 0.2, roughness = 0.48, emissive = 0) {
  return new T.MeshStandardMaterial({
    name,
    color,
    metalness,
    roughness,
    emissive,
  });
}
const tint = paint("Para-brisa", 0x16272c, 0, 0.11);
const pearl = paint("Marfim", 0xe6e3d9, 0.38, 0.28),
  metal = paint("Alumínio", 0xb2b7b6, 0.76, 0.31),
  chrome = paint("Cromado", 0xe2e1de, 0.9, 0.18),
  rubber = paint("Pneu", 0x202124, 0, 0.92),
  dark = paint("Chassi", 0x24282b, 0.47, 0.46),
  black = paint("Grade", 0x0d1013, 0.1, 0.63),
  glass = paint("Vidro", 0x17303a, 0.62, 0.105),
  enamel = paint("Petróleo", 0x045659, 0.48, 0.32),
  rail = paint("Nervuras", 0x187075, 0.53, 0.27),
  amber = paint("Sinal", 0xe59832, 0.1, 0.35, 0xdf6405),
  lamp = paint("Farol", 0xffefd6, 0.1, 0.2, 0xffe4ab),
  red = paint("Refletor", 0xb71e0e, 0.3, 0.25, 0x781302),
  yellow = paint("Segurança", 0xd69b39),
  zinc = paint("Zinco", 0x99a1a3, 0.62, 0.48);
function group(parent, name, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.name = name;
  g.position.set(x, y, z);
  parent?.add(g);
  return g;
}
function mesh(g, geo, m, x, y, z) {
  const obj = new T.Mesh(geo, m);
  obj.position.set(x, y, z);
  g.add(obj);
  return obj;
}
function box(g, m, x, y, z, w, h, d, r = 0) {
  return mesh(
    g,
    r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
    m,
    x,
    y,
    z,
  );
}
function cylinder(g, m, x, y, z, r, h, top = r, n = 32) {
  return mesh(g, new T.CylinderGeometry(top, r, h, n), m, x, y, z);
}
function rod(g, m, a, b, r, n = 10) {
  const p = new V(...a),
    q = new V(...b),
    center = p.clone().lerp(q, 0.5);
  const obj = cylinder(g, m, ...center, r, p.distanceTo(q), r, n);
  obj.quaternion.setFromUnitVectors(new V(0, 1, 0), q.sub(p).normalize());
}
function tube(g, m, points, r) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new V(...p)));
  mesh(g, new T.TubeGeometry(curve, points.length * 4, r, 12), m, 0, 0, 0);
}
// Consolida apenas as peças rígidas de cada material. Os pivôs ficam independentes.
function batch(g) {
  const groups = new Map();
  for (const obj of [...g.children]) {
    if (!obj.isMesh) continue;
    obj.updateMatrix();
    const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry;
    geo.applyMatrix4(obj.matrix);
    // Projeção por face, em metros no espaço da peça articulada.
    const { position: p, normal, uv } = geo.attributes;
    for (let i = 0; i < p.count; i += 3) {
      const n = new V().fromBufferAttribute(normal, i);
      const horizontal = Math.abs(n.y) > Math.max(Math.abs(n.z), Math.abs(n.x));
      const lateral = Math.abs(n.x) > Math.abs(n.z);
      for (let j = i; j < i + 3; j++) {
        const u = horizontal || !lateral ? p.getX(j) : p.getZ(j);
        const v = horizontal ? p.getZ(j) : p.getY(j);
        uv.setXY(j, u * 0.68, v * 0.68);
      }
    }
    if (!groups.has(obj.material)) groups.set(obj.material, []);
    groups.get(obj.material).push(geo);
    g.remove(obj);
  }
  for (const [m, geos] of groups)
    mesh(g, mergeVertices(mergeGeometries(geos)), m, 0, 0, 0);
}
async function save(g, name) {
  const data = await new GLTFExporter().parseAsync(g, {
    binary: true,
    trs: true,
  });
  mkdirSync("media/3d", { recursive: true });
  writeFileSync("media/3d/" + name + ".glb", Buffer.from(data));
  console.log(name, data.byteLength);
}

export {
  pi,
  V,
  paint,
  tint,
  pearl,
  metal,
  chrome,
  rubber,
  dark,
  black,
  glass,
  enamel,
  rail,
  amber,
  lamp,
  red,
  yellow,
  zinc,
  group,
  mesh,
  box,
  cylinder,
  rod,
  tube,
  batch,
  save,
  RoundedBoxGeometry,
};
