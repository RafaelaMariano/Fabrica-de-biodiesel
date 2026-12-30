import * as T from "three";

// O eixo longo acompanha X. A depressão do hilo fica no lado +Z.
// As dimensões finais e a orientação continuam nas matrizes de cada cena.
export function grainGeometry(segments = 10, rings = 7) {
  const geometry = new T.SphereGeometry(1, segments, rings);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const hollow = Math.max(z, 0) * Math.exp(-6 * x * x - 18 * (y - 0.13) ** 2);
    p.setXYZ(
      i,
      x * 1.045,
      y * (1 - 0.055 * x) + 0.042 * x * x,
      z * (0.958 + 0.04 * x) - 0.063 * hollow,
    );
  }
  // Evita uma linha de sombra na emenda UV e nos polos da malha.
  const smooth = geometry.attributes.normal.clone();
  geometry.computeVertexNormals();
  const normals = geometry.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    if (p.getZ(i) < 0.55 || Math.abs(p.getY(i)) > 0.74)
      normals.copyAt(i, smooth, i);
  }
  return geometry;
}

// Casca e hilo compartilham uma textura gerada uma vez. O ruído é independente
// do gerador aleatório da física, para não mudar a queda de nenhum grão.
let skin;
function makeSkin() {
  const w = 1024,
    h = 512,
    data = new Uint8Array(w * h * 4);
  let state = 701;
  for (let j = 0; j < h; j++) {
    const y = (j / h - 0.54) * Math.PI;
    for (let i = 0; i < w; i++) {
      const x = (i / w - 0.25) * 2 * Math.PI;
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      const noise = state / 4294967296 - 0.5;
      let r = 238,
        g = 195,
        b = 134;
      if (Math.abs(x) < 0.78 && Math.abs(y) < 0.5) {
        // Halo castanho, borda clara e sulco fino no centro da cicatriz.
        const v = y + 0.14 * x * x + 0.005 * Math.sin(15 * x);
        const d =
          Math.hypot(
            Math.max(0, Math.abs(x) - 0.169) * 0.94,
            v * (1.21 + 0.5 * x),
          ) +
          0.009 * noise;
        const edge = T.MathUtils.smoothstep(d, 0.102, 0.19);
        const seam = 1 - T.MathUtils.smoothstep(Math.abs(v), 0.003, 0.014);
        const rim = Math.exp(-((d - 0.092) ** 2) / 0.000042);
        const mark = d < 0.106 ? 41 + 82 * seam + 75 * rim + 28 * noise : 104;
        r = T.MathUtils.lerp(mark + 16, r, edge);
        g = T.MathUtils.lerp(mark * 0.71, g, edge);
        b = T.MathUtils.lerp(mark * 0.56, b, edge);
      }
      const grain =
        1 + noise * 0.073 + 0.014 * Math.cos(x * 11 + y * 7) * Math.cos(y * 22);
      const k = 4 * (j * w + i);
      data[k] = r * grain;
      data[k + 1] = g * grain;
      data[k + 2] = b * grain;
      data[k + 3] = 255;
    }
  }
  const map = new T.DataTexture(data, w, h);
  map.colorSpace = T.SRGBColorSpace;
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}
export function grainMaterial(macro = false) {
  skin ??= makeSkin();
  return new T.MeshStandardMaterial({
    map: skin,
    roughness: 0.8,
    metalness: 0,
    bumpMap: macro ? skin : null,
    bumpScale: 0.004,
  });
}
export function grainTint(t, warm = 0.5) {
  return new T.Color().setRGB(
    0.68 + 0.32 * t,
    0.56 + 0.41 * t,
    0.46 + 0.38 * t + 0.16 * warm,
  );
}
