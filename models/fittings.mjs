// Componentes compartilhados da linha ilustrativa. Eixo Y vertical, frente em +Z.
import * as T from "three";
import {
  box,
  rod,
  cylinder,
  tube,
  mesh,
  paint,
  metal,
  chrome,
  dark,
  rail,
  pearl,
  pi,
} from "./parts.mjs";

export const inox = paint("Inox escovado", 0xc7d1cf, 0.83, 0.31);
export const housing = paint("Ferro fundido", 0x204754, 0.51, 0.43);
export const handle = paint("Registro", 0x943a21, 0.32, 0.4);

export function fittings(g) {
  const block = (...args) => box(g, ...args);
  const drum = (...args) => cylinder(g, ...args);
  const bar = (...args) => rod(g, ...args);
  const bend = (points, r = 0.076) => tube(g, inox, points, r);
  function ring(m, x, y, z, r, section, vertical = false) {
    const obj = mesh(g, new T.TorusGeometry(r, section, 6, 36), m, x, y, z);
    if (!vertical) obj.rotation.x = pi / 2;
  }
  // Perfil de revolução para tampos abaulados e carcaças estampadas.
  function shell(m, x, y, z, profile) {
    const points = profile.map(([r, h]) => new T.Vector2(r, h));
    mesh(g, new T.LatheGeometry(points, 48), m, x, y, z);
  }
  function flange(x, y, z, r = 0.2) {
    bar(inox, [x, y, z - 0.05], [x, y, z + 0.05], r, 32);
    bar(dark, [x, y, z - 0.008], [x, y, z + 0.008], r + 0.003, 28);
    for (let i = 0; i < 8; i++) {
      const a = (i * pi) / 4,
        b = x + 0.8 * r * Math.cos(a),
        c = y + 0.8 * r * Math.sin(a);
      bar(chrome, [b, c, z - 0.07], [b, c, z + 0.07], r * 0.098, 6);
    }
  }
  function valve(x, y, z) {
    drum(inox, x, y, z, 0.16, 0.3);
    for (const d of [-0.17, 0.17]) drum(metal, x, y + d, z, 0.2, 0.055);
    bar(chrome, [x, y, z], [x, y, z + 0.32], 0.048);
    ring(handle, x, y, z + 0.33, 0.19, 0.025, true);
    for (let j = 0; j < 3; j++) {
      const a = (j * pi * 2) / 3;
      bar(
        handle,
        [x, y, z + 0.33],
        [x + 0.19 * Math.cos(a), y + 0.19 * Math.sin(a), z + 0.33],
        0.017,
        6,
      );
    }
  }
  function gauge(x, y, z) {
    drum(metal, x, y - 0.17, z, 0.024, 0.29);
    bar(chrome, [x, y, z - 0.08], [x, y, z + 0.012], 0.156, 32);
    bar(pearl, [x, y, z + 0.012], [x, y, z + 0.018], 0.136, 32);
    for (let j = -5; j <= 5; j++) {
      const a = j * 0.42;
      bar(
        dark,
        [x + 0.1 * Math.sin(a), y + 0.1 * Math.cos(a), z + 0.02],
        [x + 0.124 * Math.sin(a), y + 0.124 * Math.cos(a), z + 0.02],
        0.005,
        4,
      );
    }
    bar(handle, [x, y, z + 0.022], [x + 0.062, y + 0.075, z + 0.022], 0.009, 6);
  }
  // Motor aletado, caixa de terminais e tampa de ventilação.
  function motor(x, y, z, r, vertical = false) {
    const at = (h, a = 0, b = 0) =>
      vertical
        ? [x + a * r, y + h * r, z + b * r]
        : [x + h * r, y + a * r, z + b * r];
    const shaft = (m, h1, h2, size) => bar(m, at(h1), at(h2), size * r, 24);
    shaft(chrome, -0.63, 0, 0.38);
    shaft(housing, 0, 2.7, 0.86);
    shaft(rail, 0, 0.17, 1.02);
    shaft(housing, 2.6, 3.27, 0.96);
    shaft(dark, 3.26, 3.3, 0.77);
    for (let j = 0; j < 18; j++) {
      const a = (pi * j) / 9,
        u = Math.cos(a) * 0.88,
        v = Math.sin(a) * 0.88;
      bar(rail, at(0.22, u, v), at(2.53, u, v), r * 0.074, 5);
    }
    for (let j = -4; j <= 4; j++) {
      const h = j * 0.154,
        w = Math.sqrt(0.55 - h * h);
      bar(housing, at(3.32, h, -w), at(3.32, h, w), 0.052 * r, 4);
    }
    block(housing, ...at(1.18, 0, 0.94), r, r, 0.59 * r);
  }
  function pump(x, y, z) {
    block(dark, x + 0.4, y - 0.47, z, 2.16, 0.16, 0.87);
    block(housing, x + 0.49, y - 0.24, z, 1.68, 0.24, 0.49);
    motor(x + 0.4, y, z, 0.32);
    bar(housing, [x - 0.32, y, z], [x + 0.19, y, z], 0.38, 32);
    bar(metal, [x + 0.18, y, z], [x + 0.31, y, z], 0.29, 28);
    bar(inox, [x - 0.07, y, z], [x - 0.07, y, z + 0.59], 0.115, 24);
    flange(x - 0.07, y, z + 0.5);
    drum(inox, x, y + 0.47, z, 0.108, 0.39);
    drum(metal, x, y + 0.58, z, 0.18, 0.08);
  }
  return {
    block,
    drum,
    bar,
    bend,
    ring,
    shell,
    flange,
    valve,
    gauge,
    motor,
    pump,
  };
}
