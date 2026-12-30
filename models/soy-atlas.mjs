// Quatro folíolos. Cor + cobertura e normal tangente + rugosidade.
// Execute com node models/soy-atlas.mjs para regenerar os mapas.
import sharp from "sharp";
const width = 384,
  tile = 256,
  height = 4 * tile;
const colour = Buffer.alloc(width * height * 4),
  normal = Buffer.alloc(colour.length);
const relief = new Float32Array(width * height);
const { sin, cos, abs, exp, PI } = Math;
const clamp = (x) => Math.min(1, Math.max(0, x));
const ridge = (x, s) => exp(-(x * x) / (s * s));
let seed = 378;
const noise = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5;
for (let y = 0; y < height; y++)
  for (let x = 0; x < width; x++) {
    const k = Math.floor(y / tile),
      i = y * width + x;
    const t = x / (width - 1),
      v = ((y % tile) / (tile - 1)) * 2 - 1;
    const u = clamp((t - 0.026) / 0.948);
    const mid = 0.032 * sin(u * PI) * sin(5 * u + k);
    const d = abs(v - mid);
    const edge =
      (0.82 + 0.048 * cos(k * 2)) *
      sin(PI * u) ** (0.57 + 0.08 * cos(k)) *
      (1.25 - 0.56 * u + 0.035 * sin(15 * u + k + v) + 0.01 * cos(61 * u));
    const phase =
      (u - 0.255 * d - 0.12 * d * d) * 6.5 +
      0.19 * sin(6 * u + k) +
      (v > mid ? 0.18 : 0);
    const lateral = abs(phase - Math.round(phase));
    const minor = sin(
      41 * d + phase * 1.8 + sin(phase * 6.28) * 0.95 + sin(90 * u) * 0.32,
    );
    const veins =
      ridge(d, 0.012 * (1.35 - u) + 0.004) +
      0.57 * ridge(lateral, 0.025) * (1 - 0.76 * d) +
      0.13 * ridge(minor, 0.18);
    const cells = sin(PI * lateral) ** 0.65;
    const grain = noise(),
      fleck = sin(143 * u + sin(33 * v)) * cos(83 * v + cos(24 * u));
    const light =
      0.83 +
      0.23 * veins +
      0.065 * cells +
      0.042 * sin(10 * u + 7 * v + k) +
      0.025 * fleck +
      0.084 * grain;
    const base = 4 * i;
    colour[base] = 255 * clamp(light * (0.95 + 0.15 * veins));
    colour[base + 1] = 255 * clamp(light);
    colour[base + 2] = 255 * clamp(light * (1 - 0.29 * veins));
    colour[base + 3] =
      255 *
      clamp((edge - d + 0.004 * grain) * 90 + 0.5) *
      (t > 0.025 && t < 0.975);
    relief[i] =
      1.6 * veins + 1.23 * cells + 0.18 * minor + 0.12 * fleck + 0.17 * grain;
    normal[base + 3] =
      255 * clamp(0.68 + 0.1 * grain + 0.065 * cells - 0.12 * veins);
  }
for (let i = 0; i < relief.length; i++) {
  const a = ((relief[i - 1] ?? 0) - (relief[i + 1] ?? 0)) * 0.53;
  const b = ((relief[i + width] ?? 0) - (relief[i - width] ?? 0)) * 0.53;
  const f = 127 / Math.hypot(a, b, 1);
  normal[i * 4] = 128 + a * f;
  normal[i * 4 + 1] = 128 + b * f;
  normal[i * 4 + 2] = 128 + f;
}
for (const [name, data] of [
  ["soy", colour],
  ["soy-normal", normal],
]) {
  await sharp(data, { raw: { width, height, channels: 4 } })
    .webp({ quality: 91, alphaQuality: 85 })
    .toFile("media/3d/" + name + ".webp");
}
