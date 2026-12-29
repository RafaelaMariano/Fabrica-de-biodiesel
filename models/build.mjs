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

// Perfil de revolução com frisos na banda de rodagem e aro côncavo.
const wheel = group(null, "Wheel");
function lathe(points, m) {
  const geo = new T.LatheGeometry(
    points.map((p) => new T.Vector2(...p)),
    48,
  );
  mesh(wheel, geo, m, 0, 0, 0).rotation.x = pi / 2;
}
lathe(
  [
    [0.282, -0.157],
    [0.38, -0.17],
    [0.48, -0.158],
    [0.512, -0.135],
    [0.525, -0.11],
    ...[-0.082, -0.03, 0.03, 0.082].flatMap((z) => [
      [0.525, z - 0.005],
      [0.512, z],
      [0.525, z + 0.005],
    ]),
    [0.525, 0.11],
    [0.512, 0.135],
    [0.48, 0.158],
    [0.418, 0.17],
    [0.405, 0.166],
    [0.4, 0.17],
    [0.31, 0.16],
    [0.282, 0.155],
    [0.282, -0.157],
  ],
  rubber,
);
lathe(
  [
    [0, -0.13],
    [0.28, -0.13],
    [0.302, 0.158],
    [0.282, 0.17],
    [0.273, 0.166],
    [0.275, 0.145],
    [0.251, 0.122],
    [0.244, 0.051],
    [0.221, 0.04],
    [0.198, 0.055],
    [0.181, 0.109],
    [0.17, 0.136],
    [0.117, 0.136],
    [0.108, 0.177],
    [0, 0.177],
  ],
  chrome,
);
for (let i = 0; i < 10; i++) {
  const a = (i * pi) / 5;
  for (const [r, d, z, m] of [
    [0.216, 0.035, 0.047, black],
    [0.142, 0.023, 0.136, dark],
    [0.142, 0.016, 0.155, chrome],
  ])
    cylinder(
      wheel,
      m,
      r * Math.cos(a),
      r * Math.sin(a),
      z,
      d,
      0.024,
      d,
      10,
    ).rotation.x = pi / 2;
}
// Ombros recortados e sulcos transversais nos pneus.
for (let i = 0; i < 56; i++) {
  const a = (i * pi) / 28;
  for (const z of [-0.108, 0.108]) {
    const tread = box(
      wheel,
      rubber,
      0.518 * Math.cos(a),
      0.518 * Math.sin(a),
      z,
      0.013,
      0.048,
      0.052,
    );
    tread.rotation.order = "ZYX";
    tread.rotation.z = a;
    tread.rotation.x = 0.32 * Math.sign(z);
  }
}
for (const r of [0.315, 0.385, 0.443])
  mesh(wheel, new T.TorusGeometry(r, 0.004, 4, 48), rubber, 0, 0, 0.164);
cylinder(wheel, metal, 0, 0, 0.181, 0.079, 0.036, 0.073, 24).rotation.x =
  pi / 2;
for (const [r, t, z, m] of [
  [0.297, 0.007, 0.158, metal],
  [0.255, 0.006, 0.125, chrome],
  [0.103, 0.006, 0.175, dark],
  [0.473, 0.004, 0.159, rubber],
]) {
  mesh(wheel, new T.TorusGeometry(r, t, 6, 48), m, 0, 0, z);
}
for (let i = 0; i < 10; i++) {
  const a = ((i + 0.5) * pi) / 5;
  const cx = Math.cos(a),
    cy = Math.sin(a);
  box(
    wheel,
    rubber,
    0.443 * cx,
    0.443 * cy,
    0.166,
    0.025,
    0.078,
    0.005,
  ).rotation.z = a;
}
batch(wheel);
const truck = group(null, "Graneleiro");
box(truck, dark, -0.35, 0.93, 0, 14.95, 0.34, 1.33);
box(truck, black, 4.26, 0.65, 0, 5.55, 0.32, 1.54);
for (const [id, x] of [-6.85, -5.5, -4.15, 1.9, 3.23, 6.12].entries()) {
  rod(truck, dark, [x, 0.525, -1], [x, 0.525, 1], 0.115);
  for (const side of [-1, 1]) {
    const w = wheel.clone();
    w.name = "Wheel_" + id + "_" + (side > 0 ? "L" : "R");
    w.position.set(x, 0.525, side * 1.005);
    w.scale.z = side;
    truck.add(w);
    if (id !== 5)
      rod(
        truck,
        rubber,
        [x, 0.525, 0.52 * side],
        [x, 0.525, 0.84 * side],
        0.51,
        36,
      );
    // Aba moldada sobre a banda e borda externa do para-lama.
    if (id !== 5) {
      const arch = new T.CylinderGeometry(
        0.569,
        0.569,
        0.664,
        36,
        1,
        true,
        -1.29,
        2.58,
      );
      arch.rotateX(-pi / 2);
      mesh(truck, arch, dark, x, 0.525, side * 0.875);
      mesh(
        truck,
        new T.TorusGeometry(0.57, 0.019, 6, 32, 2.58),
        rubber,
        x,
        0.525,
        side * 1.207,
      ).rotation.z = 0.28;
    }
    box(truck, dark, x, 1.12, side * 0.885, 1.2, 0.07, 0.72, 0.03);
    box(truck, rubber, x - 0.576, 0.67, side * 0.91, 0.044, 0.85, 0.6);
  }
}
// Cabine avançada, carenagem, para-brisa inclinado e entradas de ar.
box(truck, pearl, 5.83, 1.707, 0, 2.74, 1.108, 2.48, 0.129);
box(truck, pearl, 4.715, 2.77, 0, 0.52, 1.54, 2.46, 0.111);
box(truck, pearl, 5.72, 3.396, 0, 2.53, 0.277, 2.46, 0.104);
// Defletor de teto contínuo, com curvatura crescente junto à testeira.
const roof = new RoundedBoxGeometry(2.48, 0.58, 2.414, 5, 0.225);
const roofPos = roof.attributes.position;
for (let i = 0; i < roofPos.count; i++) {
  const u = (roofPos.getX(i) + 1.24) / 2.48;
  roofPos.setY(i, roofPos.getY(i) * (1 - 0.45 * u ** 3) - 0.19 * u ** 2);
}
for (let i = 0; i < roofPos.count; i++) {
  const height = (roofPos.getY(i) + 0.31) / 0.6;
  roofPos.setZ(i, roofPos.getZ(i) * (1 - 0.085 * height * height));
}
roof.computeVertexNormals();
mesh(truck, roof, pearl, 5.705, 3.62, 0);
box(truck, dark, 5.68, 3.28, 0, 2.39, 0.103, 2.24, 0.041);
box(truck, dark, 6.955, 3.32, 0, 0.43, 0.068, 2.52, 0.03);
// Para-brisa curvo e cabine vazada. O vidro compartilha o mesmo contorno da borracha.
const windshield = new T.PlaneGeometry(2.324, 1.045, 24, 4);
const pane = windshield.attributes.position;
for (let i = 0; i < pane.count; i++) {
  const z = -pane.getX(i),
    y = pane.getY(i);
  pane.setXYZ(i, 7.081 - 0.079 * z * z - 0.162 * y, 2.77 + y, z);
}
windshield.computeVertexNormals();
mesh(truck, windshield, tint, 0, 0, 0);
// Forro traseiro, encosto e cortina recolhida atrás da porta.
box(truck, dark, 4.991, 2.773, 0, 0.086, 1.037, 2.37, 0.04);
for (const side of [-1, 1]) {
  for (let i = 0; i < 5; i++)
    cylinder(
      truck,
      i % 2 ? dark : black,
      5.039 + i * 0.033,
      2.815,
      side * 1.122,
      0.036,
      0.854,
      0.043,
      8,
    );
  box(truck, black, 5.628, 2.245, side * 0.948, 0.371, 0.213, 0.123, 0.052);
}
box(truck, black, 6.63, 2.27, 0, 0.982, 0.105, 2.34, 0.047);
box(truck, dark, 6.458, 2.322, 0, 0.55, 0.102, 2.29, 0.048);
mesh(
  truck,
  new T.TorusGeometry(0.22, 0.021, 8, 24),
  black,
  6.367,
  2.48,
  -0.64,
).rotation.z = 0.41;
rod(truck, dark, [6.405, 2.245, -0.64], [6.367, 2.48, -0.64], 0.044);
box(truck, dark, 6.993, 3.335, 0, 0.28, 0.111, 2.48, 0.041).rotation.z = -0.15;
// Cada seção define altura, avanço e meia largura. As lamelas acompanham
// a curvatura frontal, com o retorno lateral embutido na carroceria.
function fascia(material, rows, depth = 0.055) {
  const segments = 20;
  const geo = new T.PlaneGeometry(1, 1, segments, rows.length - 1);
  const p = geo.attributes.position;
  rows.forEach(([y, x, w, drop = 0], i) => {
    for (let j = 0; j <= segments; j++) {
      const u = 1 - (2 * j) / segments;
      p.setXYZ(
        i * (segments + 1) + j,
        x - depth * u * u,
        y + drop * u * u,
        w * u,
      );
    }
  });
  geo.computeVertexNormals();
  mesh(truck, geo, material, 0, 0, 0);
}
fascia(
  dark,
  [
    [3.376, 7.035, 1.21],
    [3.337, 7.207, 1.227],
    [3.251, 7.189, 1.193],
    [3.224, 7.009, 1.162],
  ],
  0.089,
);
fascia(
  pearl,
  [
    [2.261, 7.163, 1.073],
    [2.205, 7.267, 1.109],
    [2.096, 7.355, 1.116],
    [1.897, 7.364, 1.083],
    [1.837, 7.19, 1.042],
  ],
  0.167,
);
fascia(black, [
  [2.019, 7.28, 0.934, 0.04],
  [1.97, 7.372, 0.974, 0.064],
  [1.79, 7.367, 0.944, 0.037],
  [1.273, 7.351, 0.756],
  [1.19, 7.337, 0.729],
  [1.147, 7.179, 0.695],
]);
// Perfis das entradas de ar e trama interna.
for (let i = -16; i <= 16; i++) {
  const z = 0.051 * i;
  const bottom = 1.25 + Math.max(0, Math.abs(z) - 0.706) * 2.5;
  rod(
    truck,
    dark,
    [7.361 - 0.076 * z * z, bottom, z],
    [7.379 - 0.062 * z * z, 1.85, z],
    0.008,
    6,
  );
}
for (const [y, w] of [
  [1.788, 0.932],
  [1.604, 0.868],
  [1.421, 0.81],
  [1.244, 0.746],
]) {
  fascia(dark, [
    [y + 0.041, 7.367, w, 0.028],
    [y + 0.021, 7.418, w, 0.028],
    [y - 0.045, 7.401, w - 0.031, 0.027],
    [y - 0.061, 7.334, w - 0.044, 0.022],
  ]);
  fascia(metal, [
    [y + 0.03, 7.415, w, 0.029],
    [y + 0.008, 7.422, w, 0.029],
  ]);
}
fascia(chrome, [
  [1.993, 7.381, 0.963, 0.063],
  [1.964, 7.421, 0.976, 0.065],
  [1.912, 7.418, 0.956, 0.076],
  [1.888, 7.38, 0.954, 0.073],
]);
box(truck, dark, 7.41, 1.958, 0, 0.057, 0.216, 0.265, 0.024);
box(truck, metal, 7.444, 1.96, 0, 0.019, 0.159, 0.198, 0.009);
box(truck, enamel, 7.454, 1.96, 0, 0.014, 0.127, 0.164, 0.006);
// Para-choque em três peças, grade inferior e saia antirrespingos.
box(truck, dark, 6.991, 0.817, 0, 0.664, 0.774, 2.36, 0.117);
box(truck, pearl, 7.08, 0.548, 0, 0.59, 0.226, 2.43, 0.083);
box(truck, black, 7.063, 0.428, 0, 0.514, 0.083, 2.36, 0.033);
box(truck, pearl, 7.094, 1.133, 0, 0.584, 0.119, 2.415, 0.053);
fascia(
  black,
  [
    [1.133, 7.392, 0.75],
    [1.066, 7.416, 0.741],
    [0.667, 7.406, 0.578],
    [0.596, 7.354, 0.53],
  ],
  0.029,
);
for (const y of [0.728, 0.892, 1.051]) {
  const w = 0.572 + (y - 0.67) * 0.357;
  fascia(
    dark,
    [
      [y + 0.046, 7.4, w],
      [y + 0.028, 7.442, w],
      [y - 0.034, 7.437, w - 0.024],
      [y - 0.05, 7.394, w - 0.037],
    ],
    0.028,
  );
}
box(truck, black, 7.416, 0.581, 0, 0.081, 0.164, 0.584, 0.019);
box(truck, metal, 7.46, 0.588, 0, 0.014, 0.119, 0.508);
for (const s of [-1, 1]) {
  const arch = mesh(
    truck,
    new T.TorusGeometry(0.614, 0.046, 8, 36, Math.PI),
    dark,
    6.12,
    0.525,
    1.194 * s,
  );
  arch.scale.z = 1.2;
  mesh(
    truck,
    new T.TorusGeometry(0.658, 0.041, 8, 32, 2.38),
    pearl,
    6.12,
    0.525,
    1.211 * s,
  ).rotation.z = 0.38;
  tube(
    truck,
    pearl,
    [
      [4.548, 3.349, s * 1.158],
      [4.55, 3.567, s * 1.113],
      [4.689, 3.749, s * 1.074],
      [5.295, 3.766, s * 1.083],
      [6.37, 3.59, s * 1.12],
    ],
    0.048,
  );
  box(truck, dark, 5.673, 3.492, s * 1.194, 1.829, 0.025, 0.029);
  box(truck, black, 4.647, 1.84, s * 1.223, 0.042, 1.223, 0.042);
  box(truck, pearl, 5.28, 0.842, s * 1.055, 0.38, 0.694, 0.296, 0.08);
  box(truck, dark, 5.035, 1.17, s * 1.209, 0.762, 0.034, 0.088);
  box(truck, metal, 6.94, 3.262, s * 0.85, 0.123, 0.023, 0.426);
  for (let k = 0; k < 5; k++)
    box(truck, dark, 4.87, 0.98 - k * 0.08, s * 1.12, 0.194, 0.039, 0.06);
  for (let k = 0; k < 4; k++)
    box(
      truck,
      dark,
      6.962,
      1.946 - k * 0.107,
      s * 1.23,
      0.17,
      0.054,
      0.016,
      0.006,
    );
  box(
    truck,
    dark,
    5.419,
    2.411,
    s * 0.657,
    0.272,
    0.934,
    0.605,
    0.115,
  ).rotation.z = 0.119;
  box(truck, black, 5.356, 2.931, s * 0.657, 0.227, 0.342, 0.423, 0.089);
  box(truck, black, 5.604, 2.284, s * 0.657, 0.59, 0.206, 0.606, 0.073);
  const glassX = (y, z) => 7.081 - 0.079 * z * z - 0.162 * (y - 2.77) + 0.027;
  const wiper = (y, z) => [glassX(y, z), y, z * s];
  cylinder(truck, black, ...wiper(2.295, 0.957), 0.029, 0.078).rotation.z =
    pi / 2;
  tube(
    truck,
    dark,
    [wiper(2.295, 0.957), wiper(2.339, 0.715), wiper(2.474, 0.46)],
    0.015,
  );
  rod(truck, black, wiper(2.352, 0.77), wiper(2.462, 0.439), 0.008);
  tube(
    truck,
    black,
    [wiper(2.45, 0.91), wiper(2.474, 0.46), wiper(2.499, 0.045)],
    0.017,
  );
  // Vidro lateral recortado com quebra-vento e soleira em desnível.
  function sideWindow(inset, m, depth) {
    const x0 = 4.892 + inset,
      upper = 3.323 - inset,
      lower = 2.205 + inset;
    const outline = new T.Shape();
    outline.moveTo(x0 + 0.12, upper);
    outline.lineTo(6.623 - inset, upper);
    outline.quadraticCurveTo(
      6.755 - inset,
      upper,
      6.773 - inset,
      upper - 0.131,
    );
    outline.lineTo(6.897 - inset, lower + 0.094);
    outline.quadraticCurveTo(6.917 - inset, lower, 6.814 - inset, lower);
    outline.lineTo(5.952, lower);
    outline.bezierCurveTo(
      5.62,
      lower,
      5.669,
      lower + 0.183,
      5.347,
      lower + 0.183,
    );
    outline.lineTo(x0 + 0.107, lower + 0.183);
    outline.quadraticCurveTo(x0, lower + 0.183, x0, lower + 0.299);
    outline.lineTo(x0, upper - 0.129);
    outline.quadraticCurveTo(x0, upper, x0 + 0.12, upper);
    if (m === black) {
      const inner = sideWindow(0.043, null);
      outline.holes.push(new T.Path(inner.getPoints(8)));
    }
    if (!m) return outline;
    const panel = mesh(
      truck,
      new T.ShapeGeometry(outline, 8),
      m,
      0,
      0,
      s * depth,
    );
    if (s < 0) {
      const indices = panel.geometry.index.array;
      for (let i = 0; i < indices.length; i += 3)
        [indices[i], indices[i + 1]] = [indices[i + 1], indices[i]];
      panel.geometry.computeVertexNormals();
    }
  }
  sideWindow(0, black, 1.25);
  sideWindow(0.042, tint, 1.246);
  box(truck, pearl, 5.281, 2.306, s * 1.179, 0.858, 0.178, 0.104, 0.043);
  box(
    truck,
    black,
    6.9,
    2.764,
    s * 1.171,
    0.145,
    1.138,
    0.16,
    0.054,
  ).rotation.z = 0.157;
  box(
    truck,
    pearl,
    6.942,
    2.766,
    s * 1.179,
    0.107,
    1.137,
    0.128,
    0.041,
  ).rotation.z = 0.157;
  box(truck, black, 4.943, 2.86, s * 1.206, 0.119, 0.891, 0.082, 0.027);
  box(truck, pearl, 5.83, 1.763, s * 1.234, 1.82, 0.91, 0.044, 0.02);
  // Vincos da porta, defletores laterais e frisos da cabine.
  for (const x of [4.91, 6.77])
    box(truck, dark, x, 1.776, s * 1.251, 0.014, 0.945, 0.015);
  for (const h of [1.52, 1.564])
    box(truck, metal, 5.837, h, s * 1.262, 1.81, 0.016, 0.014);
  box(truck, metal, 5.873, 2.236, s * 1.253, 1.816, 0.023, 0.023);
  box(truck, pearl, 4.584, 2.316, s * 1.233, 0.17, 1.88, 0.09, 0.034);
  for (let j = 0; j < 5; j++)
    box(truck, dark, 4.786, 2.55 + 0.077 * j, s * 1.235, 0.141, 0.031, 0.019);
  box(truck, metal, 5.611, 3.492, s * 1.197, 1.76, 0.023, 0.028);
  box(truck, dark, 6.398, 2.761, s * 1.248, 0.042, 1.059, 0.032).rotation.z =
    0.09;
  // Perfil da soleira cobre a transição para o rebaixo da janela.
  box(
    truck,
    pearl,
    5.69,
    2.278,
    s * 1.172,
    0.331,
    0.111,
    0.115,
    0.033,
  ).rotation.z = -0.435;
  box(truck, black, 6.022, 3.331, s * 1.245, 1.998, 0.035, 0.064, 0.015);
  box(truck, chrome, 6.918, 3.361, s * 0.82, 0.202, 0.039, 0.486, 0.018);
  box(truck, amber, 7.022, 3.372, s * 0.82, 0.039, 0.027, 0.313);
  box(truck, dark, 6.976, 1.734, s * 1.235, 0.153, 0.535, 0.056, 0.025);
  for (let n = 0; n < 5; n++)
    box(truck, pearl, 6.978, 1.48 + n * 0.113, s * 1.264, 0.179, 0.049, 0.037);
  box(
    truck,
    pearl,
    5.864,
    1.901,
    s * 1.247,
    1.75,
    0.192,
    0.047,
    0.022,
  ).rotation.z = 0.026;
  box(truck, metal, 5.091, 2.065, s * 1.281, 0.158, 0.029, 0.027);
  rod(truck, dark, [4.813, 1.182, s * 1.208], [6.968, 1.182, s * 1.208], 0.018);
  box(truck, black, 6.941, 0.59, s * 1.218, 0.469, 0.074, 0.037);
  box(truck, chrome, 6.942, 0.635, s * 1.221, 0.46, 0.017, 0.026);
  box(truck, black, 6.11, 1.236, s * 1.18, 1.23, 0.075, 0.141);
  for (let j = 0; j < 4; j++)
    box(truck, black, 7.136, 1.56 + j * 0.107, s * 1.138, 0.048, 0.043, 0.174);
  box(truck, amber, 6.96, 1.33, s * 1.199, 0.17, 0.061, 0.044);
  box(truck, metal, 5.11, 1.739, s * 1.269, 0.265, 0.072, 0.025);
  box(truck, black, 5.11, 1.739, s * 1.287, 0.198, 0.04, 0.01);
  for (let j = 0; j < 3; j++)
    box(truck, dark, 5.072, 0.539 + j * 0.233, s * 1.17, 0.772, 0.028, 0.143);
  for (const x of [-2.3, -0.42])
    box(truck, chrome, x, 0.752, s * 1.191, 0.054, 0.65, 0.035);
  for (let j = 0; j < 6; j++)
    box(truck, black, 4.321, 0.671 + 0.061 * j, s * 1.223, 0.46, 0.021, 0.012);
  box(truck, black, 5.084, 2.06, s * 1.268, 0.208, 0.07, 0.024);
  box(truck, metal, 6.08, 1.38, s * 1.268, 1.23, 0.047, 0.022);
  // Retrovisores bipartidos com suporte tubular e saia inferior.
  tube(
    truck,
    dark,
    [
      [6.845, 3.24, s * 1.178],
      [6.93, 3.267, s * 1.425],
      [6.964, 3.19, s * 1.523],
      [6.937, 2.4, s * 1.498],
      [6.817, 2.309, s * 1.204],
    ],
    0.034,
  );
  for (const [h, d] of [
    [2.979, 0.46],
    [2.596, 0.249],
  ]) {
    box(truck, black, 6.936, h, s * 1.498, 0.202, d, 0.284, 0.077).rotation.y =
      s * 0.158;
    box(
      truck,
      glass,
      6.829,
      h,
      s * 1.482,
      0.032,
      d - 0.048,
      0.224,
      0.014,
    ).rotation.y = s * 0.158;
    box(
      truck,
      dark,
      6.986,
      h,
      s * 1.502,
      0.148,
      d - 0.043,
      0.274,
      0.069,
    ).rotation.y = s * 0.158;
  }
  box(
    truck,
    pearl,
    7.009,
    3.023,
    s * 1.524,
    0.14,
    0.304,
    0.252,
    0.064,
  ).rotation.y = s * 0.151;
  box(truck, amber, 7.047, 2.834, s * 1.544, 0.08, 0.028, 0.156);
  // Cantos envolventes, moldura e projetores recuados.
  box(truck, pearl, 6.966, 0.86, s * 1.102, 0.55, 0.619, 0.264, 0.099);
  box(
    truck,
    pearl,
    7.271,
    0.849,
    s * 0.786,
    0.22,
    0.517,
    0.237,
    0.072,
  ).rotation.x = -s * 0.295;
  box(
    truck,
    black,
    7.292,
    0.868,
    s * 0.994,
    0.19,
    0.426,
    0.451,
    0.083,
  ).rotation.y = s * 0.235;
  for (const [z, x, r] of [
    [0.888, 7.413, 0.084],
    [1.066, 7.371, 0.068],
  ]) {
    cylinder(truck, chrome, x, 0.864, s * z, r, 0.041, r, 20).rotation.z =
      pi / 2;
    cylinder(
      truck,
      glass,
      x + 0.022,
      0.864,
      s * z,
      r * 0.806,
      0.019,
      r * 0.75,
      20,
    ).rotation.z = pi / 2;
    cylinder(
      truck,
      lamp,
      x + 0.036,
      0.869,
      s * z,
      r * 0.514,
      0.018,
      r * 0.432,
      16,
    ).rotation.z = pi / 2;
  }
  tube(
    truck,
    lamp,
    [
      [7.441, 0.976, s * 0.795],
      [7.412, 1.001, s * 0.974],
      [7.352, 1.025, s * 1.164],
      [7.351, 0.938, s * 1.171],
    ],
    0.017,
  );
  rod(
    truck,
    amber,
    [7.383, 0.752, s * 0.987],
    [7.337, 0.751, s * 1.154],
    0.016,
  );
  box(truck, black, 7.374, 0.553, s * 0.915, 0.054, 0.111, 0.34, 0.022);
  box(truck, chrome, 7.405, 0.56, s * 0.915, 0.019, 0.055, 0.244);
  tube(
    truck,
    pearl,
    [
      [7.158, 1.246, s * 1.118],
      [7.246, 1.576, s * 1.092],
      [7.275, 1.907, s * 1.052],
      [7.19, 2.109, s * 1.058],
    ],
    0.071,
  );
  box(truck, lamp, 6.896, 3.49, s * 0.95, 0.11, 0.052, 0.267);
  box(truck, metal, 4.324, 0.822, s * 0.973, 0.79, 0.667, 0.486, 0.106);
  for (let j = 0; j < 3; j++)
    box(truck, metal, 5.07, 0.505 + j * 0.233, s * 1.131, 0.815, 0.055, 0.21);
  box(truck, metal, -1.28, 0.736, s * 0.91, 3.27, 0.739, 0.535, 0.094);
  for (const x of [-2.59, -0.12])
    box(truck, dark, x, 0.74, s * 0.943, 0.093, 0.752, 0.506);
  for (const y of [0.48, 0.737])
    box(truck, metal, -1.144, y, 1.204 * s, 4.56, 0.092, 0.047);
  for (const x of [-3.58, 0.98, 3.73, 5.355])
    box(truck, amber, x, 1.115, 1.215 * s, 0.102, 0.057, 0.037);
  box(truck, red, -7.84, 0.78, 0.939 * s, 0.14, 0.172, 0.504);
}
box(truck, metal, -7.83, 0.39, 0, 0.166, 0.132, 2.38);
for (let j = 0; j < 10; j++)
  box(
    truck,
    j % 2 ? red : pearl,
    -7.924,
    0.392,
    -1.035 + 0.23 * j,
    0.022,
    0.094,
    0.228,
  );
batch(truck);
// Carreta vazada, articulada pelo eixo traseiro.
const tipper = group(truck, "Tipper", -8, 1.27, 0);
box(tipper, enamel, 6, 0, 0, 12, 0.185, 2.51, 0.04);
box(tipper, enamel, 11.958, 1.037, 0, 0.084, 2.11, 2.49);
for (const s of [-1, 1]) {
  // Reforço inferior, cantoneiras e acionamentos da tampa.
  box(tipper, dark, 6, -0.082, s * 1.159, 11.998, 0.192, 0.137);
  for (let j = 0; j < 12; j++) {
    box(tipper, rail, j + 0.5, -0.058, s * 1.186, 0.087, 0.191, 0.184);
    if (j % 3 === 0) {
      box(tipper, dark, j + 0.128, 2.133, s * 1.297, 0.231, 0.116, 0.074);
      rod(
        tipper,
        metal,
        [j + 0.125, 2.19, s * 1.322],
        [j + 0.196, 1.627, s * 1.322],
        0.015,
        6,
      );
      rod(
        tipper,
        dark,
        [j + 0.195, 1.633, s * 1.322],
        [j + 0.248, 1.764, s * 1.322],
        0.024,
        6,
      );
    }
  }
  for (const h of [0.471, 1.32]) {
    rod(
      tipper,
      metal,
      [11.641, h, s * 1.314],
      [11.79, h + 0.041, s * 1.356],
      0.026,
      6,
    );
    rod(
      tipper,
      metal,
      [11.79, h + 0.041, s * 1.356],
      [11.81, h + 0.356, s * 1.356],
      0.023,
      6,
    );
    rod(
      tipper,
      metal,
      [11.81, h + 0.356, s * 1.356],
      [11.641, h + 0.386, s * 1.314],
      0.026,
      6,
    );
  }
  box(tipper, enamel, 6, 1.052, s * 1.215, 12, 2.1, 0.068);
  for (let j = 0; j <= 12; j++) {
    box(tipper, rail, j, 1.065, s * 1.263, 0.119, 2.13, 0.082, 0.017);
    box(tipper, enamel, j, 1.061, s * 1.306, 0.069, 2.005, 0.019);
    box(tipper, dark, j, 0.317, s * 1.325, 0.144, 0.11, 0.048);
    rod(
      tipper,
      metal,
      [j - 0.078, 0.318, s * 1.357],
      [j + 0.078, 0.318, s * 1.357],
      0.026,
      8,
    );
    box(tipper, metal, j, 1.835, s * 1.324, 0.069, 0.149, 0.022);
    for (const y of [0.17, 1.83])
      rod(tipper, metal, [j, y, s * 1.297], [j, y, s * 1.322], 0.019, 6);
    if (j === 12) continue;
    box(tipper, pearl, j + 0.36, 0.18, s * 1.268, 0.37, 0.074, 0.035);
    box(tipper, red, j + 0.71, 0.18, s * 1.268, 0.33, 0.074, 0.035);
    box(tipper, dark, j + 0.9, 2.153, s * 1.272, 0.062, 0.084, 0.083);
  }
  for (const h of [0.06, 0.289, 1.832, 2.121])
    box(tipper, rail, 6, h, s * 1.258, 12.09, 0.073, 0.092);
  for (let j = 0; j < 6; j++)
    box(tipper, rail, 6, 0.47 + j * 0.224, s * 1.25, 12, 0.059, 0.047, 0.017);
  rod(tipper, dark, [0, 2.164, s * 1.264], [12, 2.164, s * 1.264], 0.038, 12);
  for (let j = 1; j < 12; j += 2) {
    rod(tipper, metal, [j, 0.411, s * 1.339], [j, 0.813, s * 1.339], 0.015, 8);
    box(tipper, dark, j, 0.803, s * 1.334, 0.076, 0.115, 0.05);
  }
  for (const x of [0.5, 3.5, 6.5, 9.5, 11.5])
    box(tipper, amber, x, 0.05, s * 1.313, 0.121, 0.051, 0.023);
}
batch(tipper);
const gate = group(tipper, "Gate", 0, 2.113, 0);
box(gate, enamel, 0, -1.03, 0, 0.089, 2.06, 2.39);
for (let i = -2; i <= 2; i++)
  box(gate, rail, -0.067, -1.025, i * 0.53, 0.077, 2.06, 0.086);
for (const h of [0, -0.97, -2.02])
  box(gate, metal, -0.08, h, 0, 0.099, 0.07, 2.47);
for (const s of [-1, 1]) {
  rod(
    gate,
    metal,
    [-0.119, -1.935, s * 0.789],
    [-0.119, -0.043, s * 0.789],
    0.035,
  );
  for (const y of [-1.787, -0.285]) {
    box(gate, dark, -0.113, y, s * 0.789, 0.145, 0.105, 0.261);
    rod(
      gate,
      metal,
      [-0.204, y, s * 0.792],
      [-0.204, y + 0.153, s * 0.603],
      0.022,
    );
  }
  rod(
    gate,
    dark,
    [-0.172, 0.018, s * 0.717],
    [-0.172, 0.018, s * 1.139],
    0.073,
  );
}
batch(gate);
await save(truck, "graneleiro");
import { industry } from "./industry.mjs";
await save(
  industry({
    group,
    box,
    rod,
    cylinder,
    tube,
    batch,
    metal,
    zinc,
    dark,
    enamel,
    yellow,
    glass,
    chrome,
    pearl,
    amber,
  }),
  "complexo",
);
