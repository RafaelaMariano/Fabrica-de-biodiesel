import * as T from "three";

// Silo metálico com costuras, escada e cobertura cônica.
export function industry({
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
}) {
  const plant = group(null, "Complexo");
  const silo = group(null, "Silo");
  // Fundação, soleira, contrafortes e acesso de inspeção.
  const footing = pearl.clone();
  footing.name = "Concreto";
  cylinder(silo, footing, 0, 0.131, 0, 4.251, 0.362, 4.204, 72);
  cylinder(silo, dark, 0, 0.353, 0, 4.083, 0.084, 4.086, 72);
  for (let j = 0; j < 20; j++) {
    const a = (j * Math.PI) / 10,
      x = 4.007 * Math.cos(a),
      z = 4.007 * Math.sin(a);
    box(silo, metal, x, 0.591, z, 0.184, 0.48, 0.153).rotation.y = -a;
    box(silo, dark, x, 0.398, z, 0.226, 0.043, 0.263).rotation.y = -a;
  }
  for (const [m, z, w, h] of [
    [dark, 3.925, 1.04, 1.34],
    [metal, 3.965, 0.97, 1.28],
    [zinc, 4.01, 0.874, 1.169],
  ]) {
    box(silo, m, 0, 1.049, z, w, h, 0.083, 0.031);
  }
  for (const x of [-0.38, 0.38])
    rod(silo, dark, [x, 0.531, 4.076], [x, 1.563, 4.076], 0.024);
  for (const x of [-0.361, 0.361]) {
    rod(silo, yellow, [x, 13, 4.19], [x, 14.326, 0.74], 0.035);
    for (let j = 0; j < 4; j++)
      rod(
        silo,
        metal,
        [x, 12.04 + 0.398 * j, 4.136 - 0.869 * j],
        [x, 13 + 0.333 * j, 4.19 - 0.864 * j],
        0.029,
      );
  }
  for (let j = 0; j < 12; j++)
    box(
      silo,
      metal,
      0,
      12.082 + 0.151 * j,
      4.138 - 0.285 * j,
      0.68,
      0.047,
      0.17,
    );

  cylinder(silo, zinc, 0, 6, 0, 4, 12, 4, 56);
  cylinder(silo, metal, 0, 13, 0, 4.2, 2, 0.51, 56);
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10;
    const x = Math.cos(a),
      z = Math.sin(a);
    rod(silo, metal, [4 * x, 0, 4 * z], [4 * x, 12, 4 * z], 0.036, 6);
    rod(silo, zinc, [4.2 * x, 12, 4.2 * z], [0.51 * x, 14, 0.51 * z], 0.035, 6);
  }
  for (let j = 1; j <= 16; j++)
    cylinder(silo, metal, 0, j * 0.75, 0, 4.035, 0.045, 4.035, 56);
  for (const x of [-0.32, 0.32])
    rod(silo, dark, [x, 0, 4.19], [x, 13, 4.19], 0.043);
  for (let j = 0; j < 39; j++)
    box(silo, yellow, 0, j * 0.33, 4.19, 0.66, 0.038, 0.067);
  // Cintas da gaiola de proteção, sapatas, respiros e junta da cobertura.
  cylinder(silo, dark, 0, 0.117, 0, 4.075, 0.234, 4.075, 64);
  cylinder(silo, zinc, 0, 14.12, 0, 0.59, 0.26, 0.59, 32);
  cylinder(silo, metal, 0, 14.305, 0, 0.697, 0.132, 0.39, 32);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + 0.154;
    const x = 2.94 * Math.cos(a),
      z = 2.94 * Math.sin(a);
    cylinder(silo, dark, x, 12.73, z, 0.188, 0.457);
    cylinder(silo, metal, x, 12.969, z, 0.246, 0.125, 0.16);
  }
  for (let j = 0; j < 11; j++) {
    const y = 2.641 + 0.998 * j;
    const arc = Array.from({ length: 9 }, (_, i) => [
      0.417 * Math.cos((i * Math.PI) / 8),
      y,
      4.207 + 0.526 * Math.sin((i * Math.PI) / 8),
    ]);
    tube(silo, metal, arc, 0.024);
    for (const s of [-1, 1])
      rod(silo, dark, [s * 0.323, y, 3.976], [s * 0.414, y, 4.221], 0.029, 6);
  }
  for (const x of [-0.31, 0, 0.31]) {
    const z = 4.207 + 0.526 * Math.sqrt(1 - (x / 0.417) ** 2);
    rod(silo, metal, [x, 2.64, z], [x, 12.633, z], 0.018, 6);
  }
  batch(silo);
  for (const [x, z, scale] of [
    [-7, -10, 0.79],
    [2, -10, 0.79],
    [50, -19, 1],
    [60, -19, 1],
    [70, -19, 1],
    [80, -19, 1],
    [90, -19, 1],
    [100, -19, 1],
    [85, -32, 1.5],
    [70, -32, 1.5],
  ]) {
    const s = silo.clone();
    s.position.set(x, 0, z);
    s.scale.setScalar(scale);
    plant.add(s);
  }
  function gantry(x, y, z, len) {
    box(plant, metal, x, y, z, len, 0.36, 1.5);
    for (const s of [-1, 1]) {
      for (const dy of [0.62, 1.18])
        box(plant, yellow, x, y + dy, z + s * 0.72, len, 0.055, 0.055);
      for (let j = 0; j <= len; j += 2)
        box(
          plant,
          dark,
          x + j - len / 2,
          y + 0.65,
          z + s * 0.72,
          0.067,
          1.22,
          0.067,
        );
    }
  }
  gantry(-2, 11.31, -10, 16);
  gantry(75, 14.38, -19, 58);
  for (const [x, y, z] of [
    [-2, 11.8, -5.5],
    [56, 17, -12],
    [78, 20, -12],
    [92, 15, -12],
  ]) {
    for (const s of [-1, 1]) {
      for (const k of [-1, 1]) {
        box(plant, dark, x + s, y / 2, z + k, 0.166, y, 0.166);
        box(plant, footing, x + s, 0.16, z + k, 0.61, 0.414, 0.61);
        box(plant, metal, x + s, 0.391, z + k, 0.378, 0.055, 0.378);
        for (let j = 2; j < y - 1; j += 2)
          box(plant, metal, x + s, j, z + k, 0.249, 0.284, 0.203);
      }
      for (let j = 0; j < y - 2; j += 2) {
        rod(plant, metal, [x - 1, j, z + s], [x + 1, j + 2, z + s], 0.065);
        rod(plant, metal, [x + 1, j, z + s], [x - 1, j + 2, z + s], 0.065);
        box(plant, dark, x, j, z + s, 2.25, 0.12, 0.14);
      }
    }
    box(plant, enamel, x, y, z, 2.52, 2, 2.52);
    box(plant, metal, x, y + 1, z, 2.796, 0.109, 2.795);
    for (const dx of [-0.737, 0, 0.737])
      box(plant, dark, x + dx, y, z + 1.31, 0.048, 0.719, 0.096);
    for (const dy of [-0.39, 0.39])
      box(plant, metal, x, y + dy, z + 1.31, 2.33, 0.068, 0.15);
    gantry(x, y - 1, z + 1.85, 4);
    box(plant, glass, x, y, z + 1.27, 2.19, 0.67, 0.05);
    box(plant, amber, x, y + 1.1, z, 0.14, 0.18, 0.14);
    tube(
      plant,
      metal,
      [
        [x, 1, z],
        [x, y - 1, z],
        [x, y + 1.1, z - 1.35],
        [x, y + 1, z - 4],
        [x, y - 1, z - 6],
      ],
      0.27,
    );
  }
  // Braço do carregador e funil alinhados ao centro da carreta.
  box(plant, enamel, -2, 7.86, -2.62, 0.92, 0.59, 6.33);
  for (const x of [-2.4, -1.6]) {
    rod(plant, dark, [x, 10.89, -4.6], [x, 8.09, 0.41], 0.058);
    rod(plant, metal, [x, 8.18, -5.7], [x, 8.18, 0.35], 0.072);
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 7; j++)
      box(
        plant,
        metal,
        -2 + s * 0.461,
        7.85,
        0.35 - 0.828 * j,
        0.048,
        0.618,
        0.058,
      );
    tube(
      plant,
      dark,
      [
        [-2 + s * 0.402, 8.11, -4.5],
        [-2 + s * 0.43, 8.38, -2.6],
        [-2 + s * 0.45, 8.19, 0.07],
        [-2 + s * 0.378, 7.66, 0.47],
      ],
      0.026,
    );
  }
  for (const s of [-1, 1]) {
    tube(
      plant,
      metal,
      [
        [-2 + s * 0.43, 7.842, 0.41],
        [-2 + s * 0.593, 7.593, 0.44],
        [-2 + s * 0.367, 7.241, 0.287],
        [-2 + s * 0.243, 6.946, 0.24],
      ],
      0.035,
    );
    rod(
      plant,
      dark,
      [-2 + s * 0.434, 8.202, -0.14],
      [-2 + s * 0.51, 8.354, -2.648],
      0.027,
    );
  }
  cylinder(plant, dark, -2, 7.852, 0, 0.778, 0.092);
  cylinder(plant, metal, -2, 6.959, 0, 0.362, 0.081);
  cylinder(plant, metal, -2, 7.41, 0, 0.311, 0.92, 0.746);
  cylinder(plant, dark, -2, 6.67, 0, 0.288, 0.58);
  for (let i = 0; i < 5; i++)
    cylinder(plant, metal, -2, 6.4 + i * 0.11, 0, 0.31, 0.04);
  // Moega no piso e casa de processamento.
  box(plant, dark, 69.1, 0.012, 0, 2.85, 0.05, 3.55);
  for (let i = 0; i < 24; i++)
    box(plant, metal, 67.75 + i * 0.116, 0.051, 0, 0.051, 0.044, 3.49);
  for (const z of [-1.84, 1.84])
    box(plant, yellow, 69.09, 0.035, z, 2.88, 0.08, 0.14);
  for (const x of [61, 67, 73, 79, 85, 91]) {
    cylinder(plant, metal, x, 5, -9, 2, 10, 2, 40);
    for (const h of [0.3, 4.85, 9.86])
      cylinder(plant, dark, x, h, -9, 2.025, 0.11, 2.025, 40);
    tube(
      plant,
      chrome,
      [
        [x, 10, -9],
        [x, 11, -9],
        [x, 11, -6],
        [x, 10, -5.8],
        [x, 1, -5.8],
      ],
      0.15,
    );
  }
  gantry(76, 8, -5.95, 34);
  for (const h of [2, 2.7, 6, 6.6])
    rod(plant, metal, [55, h, -6.5], [98, h, -6.5], 0.185);
  // Galpões independentes sobre os mesmos eixos de doca. As peças ficam
  // dentro do recuo original da via e não criam novos pivôs no GLB.
  const roofPaint = new T.MeshStandardMaterial({
    name: "Cobertura petróleo",
    color: 0x006466,
    metalness: 0.29,
    roughness: 0.52,
  });
  const seam = new T.MeshStandardMaterial({
    name: "Costura da cobertura",
    color: 0x164348,
    metalness: 0.16,
    roughness: 0.79,
  });
  const panel = new T.MeshStandardMaterial({
    name: "Chapa pré-pintada",
    color: 0x185356,
    metalness: 0.31,
    roughness: 0.54,
  });
  const radius = 6.06,
    centerY = 4.05;
  const crown = (u) => centerY + Math.sqrt(radius * radius - u * u);
  // Extrusão de um arco circular, incluindo a espessura do beiral.
  function vault(material, halfWidth, base, depth, offset = 0) {
    const arc = new T.Shape();
    const height = (u) => crown(u) + offset;
    arc.moveTo(-halfWidth, height(-halfWidth));
    for (let i = 1; i <= 48; i++) {
      const u = halfWidth * (i / 24 - 1);
      arc.lineTo(u, height(u));
    }
    if (base === null) {
      for (let i = 48; i >= 0; i--) {
        const u = halfWidth * (i / 24 - 1);
        arc.lineTo(u, height(u) - 0.145);
      }
    } else {
      arc.lineTo(halfWidth, base);
      arc.lineTo(-halfWidth, base);
    }
    arc.closePath();
    return new T.Mesh(
      new T.ExtrudeGeometry(arc, { depth, bevelEnabled: false }),
      material,
    );
  }
  const shell = vault(roofPaint, 5.46, null, 4.79);
  const facade = vault(panel, 5.32, 0.05, 4.43, -0.175);
  const fascia = vault(seam, 5.46, null, 0.09, 0.018);
  for (const x of [86, 97, 108]) {
    for (const [piece, z] of [
      [facade, -8.535],
      [shell, -8.715],
      [fascia, -4.005],
    ]) {
      // batch aplica a matriz diretamente nos vértices de cada peça.
      const part = new T.Mesh(piece.geometry.clone(), piece.material);
      part.position.set(x, 0, z);
      plant.add(part);
    }
    // Juntas longitudinais da telha e montantes da fachada.
    for (let j = -13; j <= 13; j++) {
      const u = j * 0.394;
      box(plant, seam, x + u, crown(u), -6.32, 0.032, 0.063, 4.73);
      box(
        plant,
        roofPaint,
        x + u,
        (crown(u) + 5.16) / 2,
        -4.091,
        0.038,
        crown(u) - 5.59,
        0.046,
      );
    }
    for (const side of [-1, 1]) {
      box(plant, footing, x + side * 4.18, 0.38, -4.091, 2.31, 0.8, 0.125);
      box(plant, seam, x + side * 5.37, 6.56, -6.32, 0.201, 0.224, 4.76);
      rod(
        plant,
        metal,
        [x + side * 5.19, 0.14, -4.001],
        [x + side * 5.19, 6.68, -4.001],
        0.063,
      );
      box(plant, seam, x + side * 3.076, 2.53, -4.016, 0.183, 5.06, 0.16);
      for (const j of [0, 1, 2, 3])
        box(
          plant,
          dark,
          x + side * 4.134,
          4.12 + 0.132 * j,
          -4.041,
          1.383,
          0.076,
          0.117,
        );
    }
    // Venezianas altas no oitão, com requadro e lâminas horizontais.
    box(plant, seam, x, 7.78, -4.03, 4.32, 1.116, 0.107);
    for (let i = 0; i < 6; i++)
      box(
        plant,
        panel,
        x,
        7.34 + 0.168 * i,
        -3.961,
        4.16,
        0.107,
        0.064,
      ).rotation.x = 0.32;
    for (const dx of [-1.38, 0, 1.38])
      box(plant, seam, x + dx, 7.78, -3.936, 0.059, 1.136, 0.064);
    box(plant, dark, x, 5.828, -4.056, 9.78, 1.048, 0.097);
    for (let i = -4; i <= 4; i++)
      box(plant, glass, x + i * 1.076, 5.828, -3.996, 1.01, 0.858, 0.047);
    box(plant, roofPaint, x, 5.068, -3.983, 6.72, 0.156, 0.316);
    box(plant, seam, x, 2.46, -4.08, 6, 4.92, 0.08);
    for (let i = 0; i < 16; i++)
      box(plant, panel, x, 0.151 + i * 0.3, -4.012, 5.966, 0.278, 0.078);
  }
  batch(plant);
  return plant;
}
