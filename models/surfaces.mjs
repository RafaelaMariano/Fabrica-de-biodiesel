import { readFileSync } from "node:fs";
import { FloatType } from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import sharp from "sharp";

const root = "media/3d/";
function save(data, width, height, name, quality = 93) {
  return sharp(data, { raw: { width, height, channels: 3 } })
    .webp({ quality, smartSubsample: true })
    .toFile(root + name + ".webp");
}
// Codificação logarítmica do HDR em RGB para transmissão.
// A luz direta do disco solar é tratada à parte pelo shadow map.
const { data, width, height } = new HDRLoader()
  .setDataType(FloatType)
  .parse(readFileSync(root + "qwantani.hdr").buffer);
const rgb = Buffer.alloc(width * height * 3);
for (let i = 0; i < width * height; i++)
  for (let c = 0; c < 3; c++)
    rgb[3 * i + c] = Math.round(
      Math.min(1, Math.log2(1 + data[4 * i + c] * 16) / 12) * 255,
    );
await save(rgb, width, height, "sunset-log", 98);

// Campo periódico de pequenas manchas, fibras e riscos no acabamento.
let seed = 545;
const random = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
const size = 512,
  total = size * size;
const noise = new Float32Array(total),
  relief = new Float32Array(total);
for (let f = 4; f <= size; f *= 2) {
  const grid = Array.from({ length: f * f }, () => random() - 0.5);
  const sample = (x, y) => grid[(y % f) * f + (x % f)];
  for (let i = 0; i < total; i++) {
    const x = ((i % size) / size) * f,
      y = (Math.floor(i / size) / size) * f;
    const ix = Math.floor(x),
      iy = Math.floor(y),
      dx = x - ix,
      dy = y - iy;
    noise[i] +=
      ((1 - dy) * ((1 - dx) * sample(ix, iy) + dx * sample(ix + 1, iy)) +
        dy * ((1 - dx) * sample(ix, iy + 1) + dx * sample(ix + 1, iy + 1))) *
      Math.pow(4 / f, 0.29);
  }
}
for (let i = 0; i < total; i++) relief[i] = random() * 0.18 + noise[i] * 0.48;
for (let n = 0; n < 700; n++) {
  const x = random() * size,
    y = random() * size,
    slope = random() * 0.18 - 0.09;
  for (let j = 0; j < random() * 64; j++)
    relief[
      (Math.floor(y + j * slope + size) % size) * size +
        (Math.floor(x + j) % size)
    ] -= random() * 0.5;
}
const normal = Buffer.alloc(total * 3),
  orm = Buffer.alloc(total * 3);
const clip = (x) => Math.round(Math.max(0, Math.min(255, x)));
for (let i = 0; i < total; i++) {
  const dx = relief[i] - relief[(i + 1) % total],
    dy = relief[(i + size) % total] - relief[i];
  const length = Math.hypot(dx, dy, 1);
  normal.set(
    [
      clip(128 + (127 * dx) / length),
      clip(128 + (127 * dy) / length),
      clip(255 / length),
    ],
    3 * i,
  );
  const dirt = noise[i] + random() * 0.18;
  orm.set(
    [clip(244 + dirt * 26), clip(186 - dirt * 76), clip(228 + dirt * 34)],
    3 * i,
  );
}
await save(normal, size, size, "wear-normal", 96);
await save(orm, size, size, "wear-orm", 90);
