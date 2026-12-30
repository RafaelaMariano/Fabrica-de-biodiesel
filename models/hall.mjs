import { preparation } from "./preparation.mjs";
import { refining } from "./refining.mjs";
// Interior ilustrativo. Posições da linha de produção em src/journey.js.
import { group, paint, box, rod, cylinder, save, batch } from "./parts.mjs";
const hall = group(null, "Interior");
const steel = paint("Alumínio", 0xb1bbbe, 0.67, 0.34),
  pipe = paint("Zinco", 0xa5acaf, 0.58, 0.4);
const frame = paint("Aço estrutural", 0x1a3338, 0.56, 0.48),
  painted = paint("Máquina", 0x016365, 0.36, 0.32);
const floor = paint("Concreto", 0x51585a, 0.05, 0.72),
  yellow = paint("Guarda", 0xda9f39, 0.35, 0.4);
const light = paint("Luminária", 0xfff3d1, 0, 0.3, 0xffeed0),
  window = paint("Luz difusa", 0xbdd9da, 0.16, 0.43, 0x687877);
function beam(m, x, y, z, w, h, d, r = 0) {
  box(hall, m, x, y, z, w, h, d, r);
}
function upright(m, x, y, z, r, h, top = r, n = 36) {
  return cylinder(hall, m, x, y, z, r, h, top, n);
}
function line(m, a, b, r) {
  rod(hall, m, a, b, r, 12);
}

// Envelope e pórticos. Deixamos uma abertura para o terminal de transferência.
beam(floor, 66, -0.12, -20, 58, 0.32, 29);
beam(frame, 66, 16.25, -20, 57, 0.44, 29);
beam(frame, 66, 8, -34, 56, 16, 0.24);
for (const x of [38, 94]) beam(pipe, x, 8, -20, 0.25, 16, 28);
beam(painted, 58, 8, -6, 40, 16, 0.32);
beam(painted, 91.5, 8, -6, 5, 16, 0.32);
beam(painted, 83.5, 12.5, -6, 11, 7, 0.32);
for (let x = 38; x <= 94; x += 7) {
  for (const z of [-33.45, -6.5]) {
    if (z === -6.5 && x === 80) continue;
    beam(frame, x, 8, z, 0.38, 16, 0.45);
    for (const s of [-1, 1]) beam(steel, x, 8, z + s * 0.24, 0.64, 16, 0.055);
    line(frame, [x, 11, z], [x, 15, z + (z < -20 ? 4 : -4)], 0.18);
  }
  beam(steel, x, 15.9, -20, 0.21, 0.2, 27);
  beam(frame, x, 14.46, -20, 0.28, 0.24, 27);
  for (let j = 0; j < 18; j++)
    line(
      pipe,
      [x, 14.5 + 1.4 * (j % 2), -33.5 + 1.5 * j],
      [x, 15.9 - 1.4 * (j % 2), -32 + 1.5 * j],
      0.073,
    );
  if (x < 94) {
    beam(window, x + 3.5, 11.7, -33.8, 6.35, 3.67, 0.09);
    for (let j = 1; j < 6; j++)
      beam(frame, x + j, 11.7, -33.7, 0.07, 3.71, 0.1);
    for (const z of [-11, -19, -27]) {
      beam(frame, x + 3.5, 14.92, z, 4, 0.18, 0.6);
      beam(light, x + 3.5, 14.8, z, 3.9, 0.1, 0.5);
    }
  }
}
for (let j = 0; j < 26; j++) beam(steel, 66, 16, -33 + j, 56, 0.095, 0.11);
for (let j = 0; j < 108; j++)
  beam(frame, 38 + 0.36 + j * 0.365, 8, -5.8, 0.038, 16, 0.08);
for (const z of [-9, -11.6, -21.5]) beam(yellow, 66, 0.048, z, 55, 0.012, 0.08);

// Passarelas, escadas e redes técnicas em cotas diferentes.
for (const [z, y, start, end] of [
  [-26, 6, 39, 93],
  [-30, 10, 39, 91],
  [-7.4, 9.6, 39, 92],
  [-19, 5.8, 65, 89],
]) {
  const w = end - start;
  beam(frame, start + w / 2, y, z, w, 0.26, 1.85);
  for (const side of [-0.84, 0.84]) {
    for (const dy of [0.6, 1.17])
      line(yellow, [start, y + dy, z + side], [end, y + dy, z + side], 0.04);
    for (let x = start; x < end; x += 1.45)
      beam(yellow, x, y + 0.55, z + side, 0.065, 1.17, 0.065);
  }
  for (let x = start; x < end; x += 6) {
    beam(steel, x, y / 2, z, 0.2, y, 0.2);
    line(steel, [x, y - 1.9, z], [x + 1.65, y, z], 0.085);
  }
  for (const s of [-0.35, 0.35])
    beam(yellow, start + 1 + s, y / 2, z + 1, 0.06, y, 0.08);
  for (let h = 0.25; h < y; h += 0.29)
    beam(steel, start + 1, h, z + 1, 0.76, 0.044, 0.053);
}
for (const [z, y] of [
  [-23, 9.32],
  [-29, 4.15],
  [-12, 12.2],
  [-31, 13.6],
]) {
  for (let k = 0; k < 3; k++) {
    line(
      k === 1 ? painted : pipe,
      [39, y + k * 0.72, z],
      [93, y + k * 0.72, z],
      0.195,
    );
    for (let x = 40; x < 93; x += 5)
      line(steel, [x, y + k * 0.72, z], [x + 0.11, y + k * 0.72, z], 0.28);
  }
}
// Coletor comum acima das passarelas, ligado à rede suspensa.
line(pipe, [41, 12.8, -23], [89, 12.8, -23], 0.22);
for (const x of [48, 64, 84]) {
  line(steel, [x, 10.76, -23], [x, 12.8, -23], 0.178);
  line(pipe, [x, 11.68, -23], [x, 11.81, -23], 0.26);
}
function tank(x, z, r, h) {
  upright(steel, x, h / 2, z, r, h, r, 56);
  upright(pipe, x, h + 0.3, z, r, 0.6, 0.56);
  for (const y of [0.3, h * 0.32, h * 0.68, h - 0.2])
    upright(frame, x, y, z, r + 0.045, 0.115);
  for (const a of [-0.33, 0.33])
    line(
      steel,
      [x + a, 0.3, z + r + 0.12],
      [x + a, h + 0.51, z + r + 0.12],
      0.043,
    );
  for (let y = 0.5; y < h; y += 0.33)
    beam(pipe, x, y, z + r + 0.12, 0.76, 0.044, 0.052);
  line(steel, [x, h, z], [x, 12.8, z], 0.178);
  line(steel, [x, 12.8, z], [x, 12.8, -23], 0.178);
}
for (let i = 0; i < 8; i++) tank(43 + i * 6.55, -29, 2.14, 8.4 + (i % 3));
for (const x of [43, 52, 58, 66, 81, 87]) tank(x, -22, 1.85, 7.6 + (x % 3));
for (const x of [41, 51, 59, 68]) tank(x, -9, 1.42, 6.6);
for (const x of [80, 85]) tank(x, -16.6, 1.86, 9.7);

// Recebimento, correia e separação. O funil aberto e a carga móvel ficam no runtime.
for (const s of [-1, 1]) {
  beam(steel, 46, 3.65, -17 + s * 2.4, 0.22, 7.3, 0.24);
  beam(frame, 50, 3.36, -17 + s * 0.88, 8.6, 0.22, 0.12);
  for (let i = 0; i < 8; i++)
    beam(steel, 46 + i, 1.67, -17 + s * 0.8, 0.11, 3.34, 0.11);
}
upright(pipe, 46, 13.45, -17, 0.5, 1.93);
upright(steel, 46, 12.52, -17, 0.55, 0.105);
beam(frame, 50, 3.22, -17, 9, 0.18, 1.67);
for (let x = 45.8; x < 54; x += 0.45)
  line(pipe, [x, 3.2, -18], [x, 3.2, -16], 0.13);
// Os equipamentos têm lotes próprios para descarte fora do campo de visão.
preparation(hall);
refining(hall);
// Reservatório final e pórtico de carregamento.
for (const h of [0.57, 5.31]) {
  upright(frame, 76, h, -15, 1.45, 0.48);
  for (const dy of [-0.22, 0.22]) upright(steel, 76, h + dy, -15, 1.51, 0.07);
}
for (const dx of [-1.36, 1.36])
  line(steel, [76 + dx, 0, -15], [76 + dx, 5.4, -15], 0.077);
upright(steel, 76, 0.28, -15, 0.96, 0.54);
upright(steel, 76, 4.94, -15, 0.31, 0.45);
for (const x of [85, 93]) {
  beam(frame, x, 3.47, -3.86, 0.31, 7, 0.31);
  beam(steel, x, 7, -1.54, 0.28, 0.38, 5.2);
  line(steel, [x, 5, -3.86], [x, 7, -3.81], 0.12);
}
beam(painted, 89, 7.39, -1.5, 10.2, 0.37, 6.8);
beam(light, 89, 7.13, -0.91, 6, 0.07, 0.19);
beam(frame, 89, 4.38, -3.27, 8.4, 0.18, 1.8);
for (const h of [5, 5.56]) beam(yellow, 89, h, -2.42, 8.4, 0.06, 0.06);
for (let x = 85; x <= 93; x++) beam(yellow, x, 4.97, -2.42, 0.052, 1.21, 0.06);
batch(hall);
await save(hall, "galpao");
