import {
  pi,
  metal,
  chrome,
  dark,
  pearl,
  yellow,
  glass,
  group,
  batch,
} from "./parts.mjs";
import { fittings, housing, inox } from "./fittings.mjs";

// Silhuetas de referência, sem escala de catálogo ou identificação comercial.
export function preparation(hall) {
  const line = group(hall, "Preparação");
  const { block, bar, motor, bend, drum, ring, shell } = fittings(line);
  // Carcaças dos rolos, portas de inspeção, puxadores e acionamento lateral.
  function mill(x, z, flaker) {
    const width = flaker ? 3 : 2.2,
      paint = flaker ? pearl : housing;
    const top = flaker ? 3.62 : 3.21;
    block(dark, x, 0.16, z, width + 0.42, 0.25, 2.35);
    for (const side of [-1, 1]) {
      block(housing, x + side * (width / 2 - 0.14), 0.48, z, 0.25, 0.53, 1.92);
      block(metal, x, top - 0.2, z + side * 0.89, width, 0.15, 0.11);
    }
    block(paint, x, (top + 0.64) / 2, z, width, top - 0.64, 1.87, 0.067);
    for (const h of flaker ? [1.86] : [1.29, 2.42]) {
      const door = flaker ? 1.86 : 0.91;
      block(dark, x, h, z + 0.941, width - 0.25, door + 0.08, 0.045);
      block(paint, x, h, z + 0.982, width - 0.32, door, 0.074, 0.025);
      block(dark, x, h + 0.08, z + 1.033, width - 0.68, 0.35, 0.06);
      // Rolo dentro do visor, com proteção de aço e mancais nas extremidades.
      const roller = group(line, "Rolo", x, h + 0.08, z + 1.061);
      const { bar: shaft } = fittings(roller);
      const end = width / 2 - 0.396;
      shaft(inox, [-end, 0, 0], [end, 0, 0], 0.114, 32);
      for (let j = 0; j < 24; j++) {
        const a = (j * pi) / 12,
          y = 0.112 * Math.sin(a),
          d = 0.112 * Math.cos(a);
        shaft(metal, [-end, y, d], [end, y, d], 0.005, 4);
      }
      batch(roller);
      for (const s of [-1, 1]) {
        block(
          metal,
          x,
          h + 0.08 + s * 0.175,
          z + 1.099,
          width - 0.617,
          0.041,
          0.191,
        );
        block(housing, x + s * end, h + 0.08, z + 1.106, 0.084, 0.309, 0.172);
        for (const d of [-0.101, 0.101])
          bar(
            chrome,
            [x + s * end, h + 0.08 + d, z + 1.19],
            [x + s * end, h + 0.08 + d, z + 1.217],
            0.024,
            6,
          );
      }
      for (const s of [-1, 1]) {
        const edge = x + s * (width / 2 - 0.23);
        for (const sign of [-1, 1])
          block(
            metal,
            edge,
            h + sign * door * 0.31,
            z + 1.03,
            0.184,
            0.089,
            0.07,
          );
        const cx = x + s * width * 0.23;
        bar(
          chrome,
          [cx - 0.118, h - door * 0.32, z + 1.106],
          [cx + 0.118, h - door * 0.32, z + 1.106],
          0.024,
        );
        for (const d of [-0.107, 0.107])
          bar(
            chrome,
            [cx + d, h - door * 0.32, z + 1.02],
            [cx + d, h - door * 0.32, z + 1.1],
            0.02,
          );
      }
    }
    // Proteção lateral da transmissão dos rolos.
    const drive = x + width / 2 + 0.15;
    block(paint, drive, 1.58, z - 0.12, 0.35, 2.24, 1.5, 0.11);
    for (let i = 0; i < 11; i++)
      block(dark, drive, 1.36 + i * 0.08, z + 0.645, 0.23, 0.027, 0.023);
    block(metal, x, top + 0.05, z, width - 0.13, 0.29, 1.54);
    if (flaker) {
      block(housing, x, top + 0.44, z, 2.64, 0.56, 1.1, 0.074);
      block(pearl, x, top + 0.92, z, 2.34, 0.43, 0.78);
      block(dark, x, top + 0.44, z + 0.56, 1.56, 0.14, 0.031);
      // Reforços da porta, respiros e linhas de acionamento.
      for (const s of [-1, 1]) {
        const u = x + s * 1.069;
        block(metal, u, 1.86, z + 1.041, 0.054, 1.8, 0.082);
        for (let i = 0; i < 4; i++)
          block(
            housing,
            x + s * 0.76,
            3.07 + i * 0.074,
            z + 0.941,
            0.78,
            0.026,
            0.034,
          );
        bend(
          [
            [u, 1.12, z + 1.07],
            [u, 0.88, z + 1.07],
            [u, 0.72, z + 0.95],
            [u, 0.47, z + 0.56],
          ],
          0.026,
        );
      }
      motor(x + 1.34, top + 0.44, z, 0.159);
      block(housing, x - 1.28, 2.58, z + 1.12, 0.39, 0.73, 0.24, 0.023);
      block(glass, x - 1.28, 2.7, z + 1.251, 0.32, 0.23, 0.045);
      for (const dx of [-0.08, 0.08])
        bar(
          dx > 0 ? yellow : metal,
          [x - 1.28 + dx, 2.4, z + 1.24],
          [x - 1.28 + dx, 2.4, z + 1.3],
          0.05,
        );
    } else {
      block(metal, x + 0.18, 3.62, z, 1.68, 0.52, 1.94);
      block(dark, x - 0.67, 3.46, z, 0.07, 0.31, 1.65);
      for (const s of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          const a = (2 * pi * j) / 3;
          bar(
            yellow,
            [x + s * 0.79, 1.89, z + 1.16],
            [
              x + s * 0.79 + 0.128 * Math.cos(a),
              1.89 + 0.128 * Math.sin(a),
              z + 1.16,
            ],
            0.011,
            5,
          );
        }
        if (s === 1)
          bar(
            chrome,
            [x - 0.83, 1.89, z + 1.088],
            [x + 0.83, 1.89, z + 1.088],
            0.045,
          );
        ring(yellow, x + s * 0.79, 1.89, z + 1.16, 0.128, 0.018, true);
        bar(
          metal,
          [x + s * 0.79, 1.89, z + 1.04],
          [x + s * 0.79, 1.89, z + 1.18],
          0.04,
        );
      }
    }
    block(dark, x + 0.47, 0.166, z + 1.42, 1.88, 0.24, 0.78);
    motor(x - 0.05, 0.65, z + 1.42, 0.39);
    bend(
      [
        [x - 0.26, 0.65, z + 1.42],
        [x - 0.47, 0.65, z + 1.42],
        [x - 0.53, 0.65, z + 0.79],
      ],
      0.13,
    );
  }
  // Quebrador de dois estágios e laminador com alimentador superior.
  mill(54.48, -17, false);
  mill(57.85, -17.85, true);

  // Elevadores fechados e bicas de alimentação.
  for (const [x, z, h, end] of [
    [55.52, -19.49, 5.48, [57.85, 4.72, -17.85]],
    [59.58, -19.56, 6.78, [61.52, 5.49, -18.33]],
  ]) {
    for (const s of [-0.23, 0.23]) {
      block(metal, x + s, h / 2, z, 0.421, h, 0.62);
      for (let y = 0.47; y < h; y += 1.27)
        block(dark, x + s, y, z, 0.46, 0.064, 0.67);
    }
    block(housing, x, h, z, 1.11, 0.87, 0.89, 0.103);
    motor(x + 0.55, h, z, 0.23);
    bar(inox, [x, h, z], end, 0.31, 20);
    bar(metal, [x - 1.34, 0.64, -17.55], [x, 0.46, z], 0.28, 16);
  }

  // Extrator circular com passarela periférica e tampas de inspeção.
  const cx = 62.35,
    cz = -17.74;
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6,
      x = cx + 2.39 * Math.cos(a),
      z = cz + 2.39 * Math.sin(a);
    block(housing, x, 0.84, z, 0.21, 1.68, 0.23);
    block(metal, x, 0.14, z, 0.45, 0.17, 0.41);
  }
  shell(inox, cx, 0, cz, [
    [0.26, 0.75],
    [2.68, 1.78],
    [2.68, 4.76],
    [2.6, 4.93],
    [0.76, 5.53],
    [0, 5.53],
  ]);
  for (const h of [1.8, 2.17, 4.45, 4.76]) ring(metal, cx, h, cz, 2.69, 0.065);
  for (const y of [5.14, 5.65]) ring(yellow, cx, y, cz, 2.83, 0.034);
  drum(housing, cx, 4.75, cz, 2.92, 0.12, 2.92, 64);
  for (let i = 0; i < 20; i++) {
    const a = (i * pi) / 10,
      dx = Math.sin(a),
      dz = Math.cos(a);
    const x = cx + 2.71 * dx,
      z = cz + 2.71 * dz;
    block(metal, x, 3.26, z, 0.08, 2.88, 0.11).rotation.y = a;
    drum(yellow, cx + 2.83 * dx, 5.21, cz + 2.83 * dz, 0.032, 0.94, 0.032, 8);
    if (i % 2 === 1) {
      for (const [m, d, w, h] of [
        [dark, 2.67, 0.66, 0.95],
        [metal, 2.703, 0.59, 0.88],
        [glass, 2.742, 0.45, 0.69],
      ]) {
        block(
          m,
          cx + d * dx,
          3.31,
          cz + d * dz,
          w,
          h,
          0.075,
          0.031,
        ).rotation.y = a;
      }
    }
  }
  drum(housing, cx, 5.61, cz, 0.62, 0.46);
  motor(cx, 5.84, cz, 0.314, true);
  // Saída da fração sólida para o transportador inferior.
  block(inox, cx, 1.77, -15.08, 1.91, 0.58, 0.8);
  block(dark, cx, 1.48, -14.73, 1.84, 0.12, 0.31);
  block(dark, cx, 0.52, -14.36, 3.25, 0.33, 1.25);
  for (const s of [-1, 1]) {
    block(metal, cx, 0.68, -14.36 + s * 0.61, 3.31, 0.3, 0.08);
    for (const d of [-1.4, 1.4])
      block(housing, cx + d, 0.21, -14.36 + s * 0.51, 0.11, 0.42, 0.1);
  }
  batch(line);
}
