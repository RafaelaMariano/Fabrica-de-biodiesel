import { group, metal, dark, chrome, pi, yellow, batch } from "./parts.mjs";
import { fittings, inox, housing } from "./fittings.mjs";

// Conjunto conceitual de troca térmica, reação e separação.
export function refining(hall) {
  const line = group(hall, "Refino");
  const {
    block,
    drum,
    bar,
    ring,
    bend,
    motor,
    pump,
    valve,
    flange,
    shell,
    gauge,
  } = fittings(line);

  // Trocador de placas com tirantes, quatro bocais e quadro de compressão.
  const x = 66.18,
    z = -15.65;
  for (const offset of [0, -2.24]) {
    block(housing, x, 1.84, z + offset, 1.67, 3.16, 0.19, 0.055);
    for (const s of [-1, 1])
      block(metal, x + s * 0.68, 0.17, z + offset, 0.28, 0.29, 0.53);
  }
  for (let i = 0; i < 42; i++)
    block(
      i % 2 ? inox : metal,
      x,
      1.84,
      z - 0.133 - i * 0.048,
      1.35,
      2.72,
      0.036,
    );
  for (const s of [-1, 1]) {
    for (const h of [0.54, 1.19, 2.45, 3.1]) {
      const u = x + s * 0.747;
      bar(chrome, [u, h, z - 2.55], [u, h, z + 0.33], 0.039);
      bar(metal, [u, h, z + 0.1], [u, h, z + 0.21], 0.081, 6);
    }
    for (const h of [0.81, 2.87]) {
      const u = x + s * 0.393;
      bar(inox, [u, h, z], [u, h, z + 0.39], 0.156, 28);
      flange(u, h, z + 0.28, 0.229);
    }
  }
  bend(
    [
      [65.787, 0.81, -15.31],
      [65.787, 0.81, -14.85],
      [65.787, 0.43, -14.53],
      [67.93, 0.43, -14.53],
      [67.93, 0.53, -19.47],
    ],
    0.105,
  );
  bend(
    [
      [65.787, 2.87, -15.31],
      [65.787, 2.87, -14.92],
      [65.43, 2.87, -14.88],
      [65.43, 3.5, -14.88],
      [65.43, 3.52, -20.35],
    ],
    0.09,
  );
  pump(64.94, 0.59, -15.37);
  // Vaso agitado com fundos abaulados, camisa, redutor e coluna de serviço.
  function reactor(x, z) {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        block(housing, x + a * 0.92, 0.89, z + b * 0.91, 0.19, 1.68, 0.19);
        block(metal, x + a * 0.92, 0.13, z + b * 0.91, 0.38, 0.14, 0.38);
      }
    shell(inox, x, 0, z, [
      [0, 0.82],
      [0.4, 0.85],
      [1.03, 1.01],
      [1.34, 1.22],
      [1.46, 1.51],
      [1.46, 5.81],
      [1.42, 6.02],
      [1.24, 6.23],
      [0.82, 6.42],
      [0.32, 6.52],
      [0, 6.52],
    ]);
    for (const h of [1.51, 1.68, 3.61, 5.62, 5.83])
      ring(metal, x, h, z, 1.46, 0.038);
    drum(housing, x, 6.62, z, 0.42, 0.32);
    drum(metal, x, 6.9, z, 0.34, 0.28);
    motor(x, 7.05, z, 0.345, true);
    for (const dx of [-0.83, 0.83]) {
      drum(inox, x + dx, 6.49, z, 0.159, 0.68);
      drum(metal, x + dx, 6.79, z, 0.245, 0.086);
    }
    flange(x, 3, z + 1.473, 0.409);
    bar(dark, [x, 3, z + 1.5], [x, 3, z + 1.556], 0.26, 32);
    bend(
      [
        [x + 0.93, 4.96, z + 0.91],
        [x + 1.05, 4.96, z + 1.27],
        [x + 1.05, 4.4, z + 1.33],
        [x + 1.05, 1.85, z + 1.33],
        [x + 0.93, 1.85, z + 0.91],
      ],
      0.062,
    );
    valve(x + 1.05, 2.25, z + 1.33);
    gauge(x + 1.05, 5.22, z + 1.28);
    bend(
      [
        [x + 0.83, 6.8, z],
        [x + 0.83, 8.72, z],
        [x + 0.83, 8.9, z - 0.38],
        [x + 0.83, 8.9, -23],
        [x + 0.83, 9.32, -23],
      ],
      0.125,
    );
  }
  reactor(69.15, -16.8);
  reactor(73.5, -20.85);
  // Separadora de discos, carcaça cônica polida e base acionada lateralmente.
  const cx = 72.72,
    cz = -14.95;
  block(dark, cx + 0.5, 0.17, cz, 3.35, 0.25, 2.32);
  block(housing, cx + 0.41, 0.53, cz, 2.83, 0.46, 1.63, 0.092);
  drum(housing, cx, 1.05, cz, 0.726, 0.91);
  motor(cx + 0.59, 1.05, cz, 0.409);
  shell(inox, cx, 0, cz, [
    [0.61, 1.27],
    [0.71, 1.32],
    [1.03, 1.71],
    [1.066, 1.83],
    [1.066, 2.15],
    [1.04, 2.27],
    [0.59, 2.66],
    [0.39, 2.75],
    [0.37, 2.91],
    [0, 2.91],
  ]);
  for (const h of [1.83, 2.09]) ring(chrome, cx, h, cz, 1.075, 0.055);
  for (let i = 0; i < 12; i++) {
    const a = (pi * i) / 6;
    drum(
      metal,
      cx + 1.08 * Math.sin(a),
      1.96,
      cz + 1.08 * Math.cos(a),
      0.047,
      0.43,
      0.047,
      6,
    );
  }
  drum(metal, cx, 3, cz, 0.28, 0.28);
  bend(
    [
      [cx, 2.95, cz],
      [cx, 3.37, cz],
      [cx, 3.41, cz - 0.25],
      [cx, 3.41, cz - 2.1],
      [cx, 2.1, cz - 2.34],
      [cx, 0.58, cz - 2.34],
      [cx, 0.53, -19.47],
    ],
    0.085,
  );
  gauge(cx + 0.24, 3.34, cz);
  bar(inox, [cx, 3.08, cz], [cx + 0.29, 3.08, cz], 0.052);
  pump(73.08, 0.59, -17.28);
  // Retornos fixos no lado de manutenção e montantes da linha.
  for (const y of [0.53, 1.13, 1.68]) {
    bar(inox, [58.42, y, -19.47], [80.58, y, -19.47], 0.094, 16);
    // Os cotovelos fecham os retornos nos tanques laterais do galpão.
    for (const end of [58, 81]) {
      const sign = end === 58 ? 1 : -1;
      bend(
        [
          [end + sign * 0.42, y, -19.47],
          [end + sign * 0.12, y, -19.54],
          [end, y, -19.81],
          [end, y, -20.28],
        ],
        0.094,
      );
      flange(end, y, -20.1, 0.16);
    }
    for (let x = 59; x < 81; x += 2.86)
      bar(metal, [x, y, -19.47], [x + 0.095, y, -19.47], 0.15);
  }
  for (const x of [59.5, 65.8, 70.95, 74.48, 79.6]) {
    block(housing, x, 0.97, -19.47, 0.13, 1.91, 0.36);
    block(yellow, x, 0.17, -19.47, 0.44, 0.2, 0.46);
  }
  batch(line);
}
