// Maquete interpretativa das duas vistas fornecidas. Unidades internas, sem escala executiva.
// X percorre a fachada e Z cresce em direção ao estacionamento.
import * as T from "three";
import {
  box,
  cylinder,
  rod,
  mesh,
  group,
  batch,
  save,
  paint,
} from "./parts.mjs";
const site = group(null, "Soli3");
const roof = paint("Coberturas", 0x00595a, 0.31, 0.44),
  rib = paint("Juntas", 0x177b78, 0.4, 0.39);
const wall = paint("Paineis", 0xded9bf),
  dark = paint("Vãos", 0x173637),
  steel = paint("Zinco", 0xb1bdb8, 0.45, 0.42);
const gold = paint("Corrimaos", 0xe0af50),
  grass = paint("Gramado", 0x798143),
  asphalt = paint("Vias", 0x535859);
const trees = [0x294f37, 0x40663e, 0x657c3b].map((c, i) =>
  paint("Mata" + i, c, 0, 0.98),
);
const slab = (m, x, z, w, d, y = 0.04) => box(site, m, x, y / 2, z, w, y, d);
box(site, dark, 0, -1.15, 0, 122, 2, 91, 0.85);
box(site, grass, 0, -0.16, 0, 121.8, 0.32, 90.8, 0.14);
for (const z of [-38, -13, 10, 39]) slab(asphalt, 0, z, 114, 3);
for (const x of [-56, -21, 21, 56]) slab(asphalt, x, 0.5, 3, 79, 0.052);
// Sinalização das vias visíveis nas perspectivas de referência.
for (const z of [-38, -13, 10, 39])
  for (let x = -54; x < 54; x += 3.1) slab(gold, x, z, 1.82, 0.061, 0.058);
for (const x of [-56, -21, 21, 56])
  for (let z = -36; z < 39; z += 3.1) slab(gold, x, z, 0.061, 1.82, 0.061);
slab(asphalt, 1, 31, 41, 2.7);
slab(asphalt, 39, 24, 30, 23);
for (let i = 0; i < 16; i++)
  for (const z of [15, 24, 33]) {
    const x = 26 + i * 1.7;
    slab(wall, x, z, 0.065, 4.3, 0.065);
    if ((i * 17 + z) % 7 < 3) {
      box(
        site,
        [steel, dark, wall][i % 3],
        x + 0.83,
        0.52,
        z,
        1.14,
        0.9,
        2.7,
        0.28,
      );
      box(site, dark, x + 0.83, 0.98, z, 0.96, 0.44, 1.45);
    }
  }
// Galpões em arco. O perfil de cada cobertura é extrudado ao longo do eixo Z.
function shed(x, z, w, d) {
  box(site, wall, x, 1.25, z, w, 2.5, d);
  const shape = new T.Shape();
  shape.moveTo(-w * 0.54, 0);
  shape.quadraticCurveTo(0, w * 0.52, w * 0.54, 0);
  const geo = new T.ExtrudeGeometry(shape, {
    depth: d + 0.48,
    bevelEnabled: false,
    curveSegments: 28,
  });
  mesh(site, geo, roof, x, 2.5, z - d / 2 - 0.24);
  for (let i = -16; i <= 16; i++)
    box(
      site,
      rib,
      x + i * w * 0.032,
      2.5 + w * 0.26 * (1 - (i / 16.875) ** 2),
      z,
      0.046,
      0.062,
      d + 0.48,
    );
  for (const s of [-1, 1]) {
    box(site, dark, x, 1.13, z + (s * d) / 2, w * 0.54, 2.26, 0.08);
    for (let y = 0.17; y < 2.21; y += 0.22)
      box(site, rib, x, y, z + s * (d / 2 + 0.05), w * 0.535, 0.023, 0.04);
    for (let j = -3; j <= 3; j++)
      box(site, steel, x + (s * w) / 2, 1.25, z + (j * d) / 7, 0.1, 2.5, 0.14);
  }
}
for (const x of [-12, 0, 12]) shed(x, 20.3, 10, 15.9);
shed(-40, -26, 20, 15);
function tower(x, z, w, d, n) {
  slab(wall, x, z, w + 3, d + 3, 0.12);
  box(site, dark, x, 1.4 * n, z, w, 2.8 * n, d);
  for (let j = 0; j < n; j++) {
    box(site, roof, x, 1.64 + j * 2.8, z, w + 0.34, 2.32, d + 0.34);
    for (let k = 0; k < 5; k++)
      box(site, rib, x, 0.6 + j * 2.8 + k * 0.46, z, w + 0.38, 0.055, d + 0.38);
  }
  for (const sign of [-1, 1]) {
    for (let floor = 1; floor < n; floor++) {
      box(
        site,
        steel,
        x,
        2.8 * floor + 0.02,
        z + sign * (d * 0.5 + 0.26),
        w + 0.5,
        0.06,
        0.25,
      );
      for (let i = 0; i <= 8; i++)
        box(
          site,
          steel,
          x + w * (i / 8 - 0.5),
          2.8 * floor + 0.24,
          z + sign * (d * 0.5 + 0.01),
          0.054,
          0.47,
          0.06,
        );
    }
  }
  for (const s of [-1, 1])
    rod(
      site,
      steel,
      [x + w * 0.42 + s * 0.39, 0, z + d / 2 + 0.34],
      [x + w * 0.42 + s * 0.39, n * 2.8, z + d / 2 + 0.34],
      0.055,
    );
  for (let j = 0; j < n * 6; j++)
    box(
      site,
      steel,
      x + w * 0.42,
      0.35 + j * 0.46,
      z + d / 2 + 0.34,
      0.84,
      0.068,
      0.07,
    );
}
tower(-10, -1, 12, 11, 3);
tower(6, -3, 11, 9, 5);
tower(35, -23, 18, 10, 4);
tower(-4, -28, 8, 7, 6);
function tank(x, z, r, h) {
  cylinder(site, steel, x, h / 2, z, r, h, r, 48);
  cylinder(site, wall, x, h + 0.25, z, r + 0.03, 0.5, r * 0.32, 48);
  for (const y of [0.22, h * 0.48, h - 0.31])
    cylinder(site, wall, x, y, z, r + 0.05, 0.11, r + 0.05, 48);
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6;
    box(
      site,
      steel,
      x + r * Math.cos(a),
      h / 2,
      z + r * Math.sin(a),
      0.058,
      h,
      0.058,
    );
  }
}
slab(wall, -38, -1, 27, 19, 0.09);
for (const z of [-5.6, 3.7]) {
  for (const x of [-46, -37]) tank(x, z, 3.84, 7.7);
  for (const dz of [-2, 2]) tank(-29, z + dz, 1.68, 5.8);
}
for (const x of [27, 37, 42]) {
  tank(x, -1, 2.1, 9.4);
  for (let y = 0.2; y < 9.4; y += 0.37)
    cylinder(site, steel, x, y, -1, 2.134, 0.048, 2.134, 40);
}
// Corte didático. A cobertura fica fora do lote fixo para poder recuar.
const silo = group(site, "SiloAberto", 32, 0, -1);
const casing = paint("Chapa", 0xaab7b7, 0.56, 0.44);
casing.side = T.DoubleSide;
mesh(
  silo,
  new T.CylinderGeometry(2.1, 2.1, 9.4, 80, 1, true),
  casing,
  0,
  4.7,
  0,
);
for (let y = 0.2; y < 9.4; y += 0.37) {
  mesh(
    silo,
    new T.TorusGeometry(2.1, 0.039, 6, 72),
    steel,
    0,
    y,
    0,
  ).rotation.x = Math.PI / 2;
}
for (let i = 0; i < 12; i++) {
  const angle = (i * Math.PI) / 6;
  box(
    silo,
    steel,
    2.11 * Math.cos(angle),
    4.7,
    2.11 * Math.sin(angle),
    0.066,
    9.4,
    0.066,
  );
}
batch(silo);
const lid = group(site, "TampaSilo", 32, 9.4, -1);
cylinder(lid, wall, 0, 0.25, 0, 2.16, 0.5, 0.71, 72);
cylinder(lid, steel, 0, 0.54, 0, 0.74, 0.1, 0.74, 48);
batch(lid);
for (let i = 0; i < 6; i++) tank(-16 + i * 4.7, -18, 1.52, 6.8);
// Suportes do corredor elevado e guarda-corpos vistos na referência.
function bridge(a, b) {
  const p = new T.Vector3(...a),
    q = new T.Vector3(...b);
  const intervals = Math.ceil(p.distanceTo(q) / 2.1);
  for (let i = 0; i <= intervals; i++) {
    const node = p.clone().lerp(q, i / intervals);
    for (const side of [-1, 1]) {
      const z = node.z + side * 0.61;
      rod(site, gold, [node.x, node.y, z], [node.x, node.y + 0.72, z], 0.04, 5);
      if (i % 5 === 2 && !(a[0] === 6 && node.x > 24)) {
        rod(site, dark, [node.x, 0, z], [node.x, node.y, z], 0.096, 6);
        rod(
          site,
          steel,
          [node.x, 1, z],
          [node.x, node.y, z - side * 1.22],
          0.06,
          5,
        );
      }
    }
  }
  for (const s of [-1, 1]) {
    const p = [a[0], a[1], a[2] + s * 0.61],
      q = [b[0], b[1], b[2] + s * 0.61];
    rod(site, steel, p, q, 0.16);
    rod(
      site,
      gold,
      [p[0], p[1] + 0.72, p[2]],
      [q[0], q[1] + 0.72, q[2]],
      0.045,
    );
  }
  rod(site, wall, a, b, 0.33);
}
bridge([-40, 5, -26], [-4, 15, -28]);
bridge([-4, 15, -28], [35, 10, -23]);
bridge([6, 12, -3], [43, 11, -1]);
// Apoios entre silos, fora do corte e do curso da cobertura.
for (const x of [24.5, 29.5, 34.5, 39.5]) {
  const z = -3 + (2 * (x - 6)) / 37,
    y = 12 - (x - 6) / 37;
  for (const sign of [-1, 1])
    rod(site, dark, [x, 0, z + 0.61 * sign], [x, y, z + 0.61 * sign], 0.084);
  box(site, steel, x, y - 0.22, z, 0.19, 0.19, 1.56);
}
bridge([-39, 8, 4], [-10, 7, 1]);
// Travessas nas estruturas expostas ao lado dos silos.
for (const [x, z, h] of [
  [-8, -26, 12],
  [44, -1, 11],
  [0, -24, 9],
]) {
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      box(site, dark, x + 1.45 * a, h / 2, z + 1.45 * b, 0.13, h, 0.13);
      for (let floor = 0; floor < h - 2; floor += 2.5)
        rod(
          site,
          steel,
          [x + 1.45 * a, floor, z + 1.45 * b],
          [x - 1.45 * a, floor + 2.5, z + 1.45 * b],
          0.047,
          5,
        );
    }
  for (let floor = 2.5; floor < h; floor += 2.5)
    box(site, steel, x, floor, z, 3.24, 0.095, 3.24);
}
for (let i = 0; i < 105; i++) {
  const x = i < 65 ? -51 + i * 1.49 : -54 + (i % 8) * 2.3,
    z = i < 65 ? -43 + Math.sin(i * 22) : 14 + (i % 5) * 4.1;
  const size = 1.55 + 0.58 * Math.cos(i * 16.1);
  const crown = new T.SphereGeometry(size, 12, 8);
  const pos = crown.attributes.position;
  for (let v = 0; v < pos.count; v++) {
    const point = new T.Vector3().fromBufferAttribute(pos, v);
    point.multiplyScalar(1 + 0.135 * Math.sin(11 * point.x + 7 * point.z + i));
    pos.setXYZ(v, ...point);
  }
  crown.computeVertexNormals();
  cylinder(site, dark, x, 0.53, z, 0.16, 1.06, 0.09, 6);
  mesh(site, crown, trees[i % 3], x, size * 1.18, z).scale.y =
    1.15 + 0.31 * Math.cos(i);
}
batch(site);
await save(site, "maquete");
