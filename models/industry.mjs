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
  // Conduíte desde a grade de recebimento até a câmara.
  tube(
    plant,
    enamel,
    [
      [69, 0.05, -2],
      [69, 0.56, -3],
      [68, 1, -4.7],
      [65.9, 1, -5],
      [65.6, 5.6, -5],
      [65.32, 6, -5],
      [64, 6, -5],
      [64, 5.3, -5],
    ],
    0.23,
  );
  for (const h of [0.57, 5.32]) {
    cylinder(plant, dark, 64, h, -5, 1.44, 0.49, 1.44, 56);
    for (const dy of [-0.21, 0.21])
      cylinder(plant, chrome, 64, h + dy, -5, 1.53, 0.075, 1.53, 56);
    for (let i = 0; i < 28; i++)
      cylinder(
        plant,
        metal,
        64 + 1.439 * Math.cos(i * 0.2244),
        h + 0.263,
        -5 + 1.439 * Math.sin(i * 0.2244),
        0.038,
        0.052,
        0.038,
        6,
      );
  }
  cylinder(plant, metal, 64, 0.24, -5, 0.67, 0.48, 1.07);
  for (const dx of [-1.34, 1.34])
    rod(plant, chrome, [64 + dx, 0.82, -5], [64 + dx, 5.1, -5], 0.08);
  cylinder(plant, chrome, 64, 4.93, -5, 0.32, 0.46);
  for (const x of [86, 97, 108]) {
    box(plant, zinc, x, 4, -6.32, 10.9, 8, 4.43);
    box(plant, pearl, x, 8, -6.32, 11, 0.28, 4.81);
    for (let i = 0; i < 7; i++)
      box(plant, glass, x - 4.5 + i * 1.5, 6.7, -4.09, 1.31, 1.38, 0.08);
    box(plant, enamel, x, 2.46, -4.08, 6, 4.92, 0.08);
    for (let i = 0; i < 16; i++)
      box(plant, metal, x, i * 0.3, -4, 6, 0.055, 0.07);
  }
  batch(plant);
  return plant;
}
