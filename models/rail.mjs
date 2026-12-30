// Modelo conceitual em metros. Eixo independente para rotação no runtime.
import * as T from "three";
import {
  group,
  mesh,
  box,
  rod,
  cylinder,
  pi,
  save,
  batch,
  metal,
  chrome,
  dark,
  black,
  glass,
  enamel,
  rail,
  yellow,
  pearl,
  lamp,
  red,
} from "./parts.mjs";
const root = group(null, "Ferrovia"),
  engine = group(root, "Diesel"),
  grain = group(root, "Graos"),
  tank = group(root, "Tanque"),
  wheel = group(root, "Eixo");
const sides = [-1, 1];
rod(wheel, dark, [0, 0, -1.15], [0, 0, 1.15], 0.09, 24);
for (const s of sides) {
  const profile = [
    [0.09, -0.09],
    [0.49, -0.09],
    [0.49, -0.06],
    [0.46, -0.05],
    [0.46, 0.073],
    [0.42, 0.08],
    [0.37, 0.04],
    [0.21, 0.035],
    [0.15, 0.13],
    [0.09, 0.13],
  ];
  mesh(
    wheel,
    new T.LatheGeometry(
      profile.map(([r, z]) => new T.Vector2(r, z)),
      44,
    ),
    metal,
    0,
    0,
    0.8 * s,
  ).rotation.x = (s * pi) / 2;
  cylinder(wheel, dark, 0, 0, s * 1.13, 0.16, 0.13).rotation.x = pi / 2;
  for (let j = 0; j < 5; j++)
    cylinder(
      wheel,
      metal,
      0.1 * Math.cos(j * 1.257),
      0.1 * Math.sin(j * 1.257),
      1.21 * s,
      0.025,
      0.04,
      0.025,
      6,
    ).rotation.x = pi / 2;
}
for (const car of [engine, grain, tank]) {
  const loco = car === engine,
    L = loco ? 9 : 7;
  box(car, dark, 0, 1.12, 0, 2 * L, 0.34, 2.87, 0.035);
  box(car, black, 0, 0.99, 0, 2 * L + 0.8, 0.26, 0.42);
  for (const s of sides) {
    box(car, loco ? yellow : rail, 0, 1.26, s * 1.44, 2 * L, 0.08, 0.045);
    for (const end of sides) {
      const x = end * (L - 2.45);
      box(car, dark, x, 0.72, s * 1.04, loco ? 3.94 : 2.82, 0.26, 0.21, 0.056);
      for (const a of sides) {
        box(
          car,
          dark,
          x + a * (loco ? 1.56 : 1.02),
          0.56,
          1.04 * s,
          0.46,
          0.42,
          0.26,
          0.05,
        );
        for (let k = 0; k < 6; k++)
          cylinder(
            car,
            black,
            x + a * 0.5,
            0.64 + k * 0.053,
            1.15 * s,
            0.121,
            0.035,
          );
      }
      for (let i = 0; i < 5; i++)
        box(
          car,
          metal,
          end * (L - 0.32),
          0.34 + i * 0.195,
          s * 1.27,
          0.55,
          0.045,
          0.4,
        );
      for (const a of [L - 0.64, L])
        rod(
          car,
          yellow,
          [end * a, 0.3, s * 1.47],
          [end * a, 2.24, s * 1.47],
          0.029,
        );
      box(car, red, end * (L - 0.96), 1.12, s * 1.44, 0.31, 0.085, 0.02);
    }
    if (!loco) rod(car, metal, [L, 0.99, s * 0.8], [L, 4.35, s * 0.8], 0.034);
  }
  if (!loco)
    for (let j = 0; j < 10; j++)
      rod(
        car,
        metal,
        [L, 1.45 + j * 0.3, -0.8],
        [L, 1.45 + j * 0.3, 0.8],
        0.023,
      );
}
box(engine, enamel, -1.83, 2.82, 0, 13.34, 3, 2.18, 0.135);
box(engine, dark, -0.6, 0.61, 0, 5.9, 1.03, 2.35, 0.21);
box(engine, enamel, 5.59, 2.97, 0, 2.85, 3.41, 2.96, 0.19);
box(engine, pearl, 5.59, 4.68, 0, 3.17, 0.15, 3.15, 0.073);
box(engine, enamel, 7.38, 2.1, 0, 1.86, 1.6, 2.1, 0.22);
box(engine, dark, 8.88, 0.72, 0, 0.21, 0.95, 2.79, 0.08);
for (const s of sides) {
  box(engine, glass, 7.02, 3.79, s * 0.713, 0.07, 1.06, 1.27, 0.035);
  rod(engine, black, [7.08, 3.28, s * 0.62], [7.08, 4.03, s * 1.07], 0.028);
  box(engine, glass, 5.65, 3.78, s * 1.48, 2.1, 1, 0.04, 0.019);
  box(engine, enamel, 5.7, 3.78, s * 1.52, 0.08, 1, 0.04);
  box(engine, yellow, 5.61, 2.43, s * 1.49, 2.8, 0.26, 0.04);
  box(engine, pearl, -1.99, 2.43, s * 1.1, 12.91, 0.26, 0.04);
  box(engine, yellow, 8.31, 2.4, s * 0.51, 0.04, 0.26, 0.93);
  for (const x of [-7, -4.42, -1.84, 0.74, 3.13]) {
    box(engine, black, x, 3.58, 1.1 * s, 2.26, 1.11, 0.06);
    for (let j = 0; j < 15; j++)
      box(engine, rail, x, 3.08 + j * 0.071, 1.145 * s, 2.27, 0.026, 0.052);
    for (let j = 0; j < 3; j++)
      box(
        engine,
        rail,
        x - 0.8 + j * 0.8,
        1.85,
        s * 1.1,
        0.76,
        0.81,
        0.045,
        0.02,
      );
  }
  for (let j = 0; j < 13; j++)
    rod(
      engine,
      yellow,
      [j - 8.4, 1.3, s * 1.41],
      [j - 8.4, 2.34, s * 1.41],
      0.025,
    );
  rod(engine, yellow, [-8.4, 2.34, s * 1.41], [3.6, 2.34, s * 1.41], 0.026);
  for (const [x, y, z] of [
    [8.34, 2.68, 0.21],
    [8.99, 1.41, 0.97],
  ]) {
    cylinder(engine, dark, x, y, s * z, 0.164, 0.14).rotation.z = pi / 2;
    cylinder(engine, lamp, x + 0.08, y, s * z, 0.114, 0.035).rotation.z =
      pi / 2;
  }
}
for (const x of [-7, -4.9, -2.8]) {
  cylinder(engine, dark, x, 4.37, 0, 0.92, 0.15);
  for (let j = 1; j <= 7; j++)
    mesh(
      engine,
      new T.TorusGeometry(j * 0.12, 0.016, 6, 40),
      metal,
      x,
      4.46,
      0,
    ).rotation.x = pi / 2;
}
box(grain, enamel, 0, 3.18, 0, 13.26, 2.57, 2.95, 0.09);
// Covered Hopper com teto inclinado, passadiços e tampas de enchimento.
for (const s of sides) {
  box(grain, rail, 0, 4.55, s * 0.75, 13.38, 0.115, 1.56).rotation.x = s * 0.16;
  box(grain, metal, 0, 4.7, s * 0.86, 13.15, 0.07, 0.36);
  for (let j = -6; j <= 6; j++)
    box(grain, dark, j, 4.65, s * 0.86, 0.073, 0.17, 0.38);
  box(engine, dark, -1.5, 1.4, s * 1.28, 12.5, 0.07, 0.28);
  for (const x of [-5.6, -2.3, 1.1, 3.1]) {
    rod(engine, metal, [x, 1.55, s * 1.18], [x, 2.19, s * 1.18], 0.022);
    box(engine, dark, x, 1.82, s * 1.21, 0.08, 0.23, 0.06);
  }
  for (const x of [-6.55, 6.55]) {
    rod(
      engine,
      dark,
      [x - 1.97, 0.54, s * 1.26],
      [x + 1.97, 0.54, s * 1.26],
      0.057,
    );
    for (const u of [-0.85, 0.85])
      rod(
        engine,
        metal,
        [x + u, 0.48, s * 1.21],
        [x + u + 0.21, 0.98, s * 1.24],
        0.045,
      );
  }
  for (let j = 0; j < 5; j++)
    box(engine, yellow, 8.995, 0.55 + j * 0.105, s * 0.86, 0.025, 0.053, 1.04);
  box(engine, metal, 6.87, 4.44, s * 0.73, 0.66, 0.065, 1.46);
}
for (let j = -3; j <= 3; j++) {
  box(grain, enamel, j * 1.81, 4.76, 0, 1.73, 0.13, 0.93, 0.055);
  box(grain, metal, j * 1.81, 4.83, 0.42, 0.23, 0.055, 0.09);
}

box(grain, dark, 0, 4.61, 0, 12.94, 0.12, 0.75);
for (let i = -2; i <= 2; i++) {
  cylinder(grain, rail, i * 2.57, 1.44, 0, 0.52, 1.16, 1.92, 4).rotation.y =
    pi / 4;
  box(grain, dark, i * 2.57, 0.81, 0, 0.85, 0.12, 0.85);
}
for (const s of sides)
  for (let j = 0; j <= 18; j++)
    if (Math.abs(j - 9) > 2)
      box(grain, rail, j * 0.73 - 6.57, 3.16, s * 1.49, 0.084, 2.58, 0.12);
cylinder(tank, pearl, 0, 2.78, 0, 1.42, 11.98, 1.42, 64).rotation.z = pi / 2;
for (const s of sides) {
  mesh(
    tank,
    new T.SphereGeometry(1.42, 48, 24),
    pearl,
    5.98 * s,
    2.78,
    0,
  ).scale.x = 0.43;
  for (const x of [2.8, 5.52])
    cylinder(tank, metal, s * x, 2.78, 0, 1.436, 0.1, 1.436, 64).rotation.z =
      pi / 2;
  for (const x of [-1, 1])
    rod(tank, yellow, [x, 4.26, s * 0.72], [x, 5.03, s * 0.72], 0.026);
  rod(tank, yellow, [-1, 5.03, s * 0.72], [1, 5.03, s * 0.72], 0.026);
}
box(tank, metal, 0, 4.22, 0, 2.25, 0.08, 1.6);
cylinder(tank, dark, 0, 4.4, 0, 0.4, 0.35);
for (const part of root.children) batch(part);
await save(root, "ferrovia");
