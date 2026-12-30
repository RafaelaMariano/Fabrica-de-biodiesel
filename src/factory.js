import { grainGeometry, grainMaterial, grainTint } from "./soy-grain";
import * as T from "three";
import { randomStream } from "./landscape";
import { finishModels } from "./surfaces";
import { reservoir } from "./reservoir";
import { oilLine } from "./oil-line";
import { hopper } from "./journey";

const smooth = T.MathUtils.smoothstep;

// A mesma grelha cobre a passagem entre as duas coordenadas do filme.
// As duas metades se afastam para revelar o funil, sem colocar soja na lente.
export function receivingGrate(scene) {
  const grate = new T.Group();
  const steel = new T.MeshStandardMaterial({
    color: 0x92999f,
    metalness: 0.73,
    roughness: 0.51,
  });
  const base = new T.MeshBasicMaterial({ color: 0x10191c });
  const bar = new T.BoxGeometry(0.051, 0.033, 3.49);
  const matrix = new T.Matrix4();
  for (const side of [-1, 1]) {
    const count = side < 0 ? 11 : 13;
    const half = new T.InstancedMesh(bar, steel, count);
    for (let i = 0; i < count; i++)
      half.setMatrixAt(
        i,
        matrix.makeTranslation(side * (i + 0.5) * 0.116, 0.002, 0),
      );
    const width = count * 0.116;
    const plate = new T.Mesh(new T.BoxGeometry(width, 0.01, 3.5), base);
    plate.position.set((side * width) / 2, -0.009, 0);
    half.add(plate);
    grate.add(half);
  }
  scene.add(grate);
  return (inside, progress) => {
    grate.visible = progress < 0.036;
    if (!grate.visible) return;
    if (inside) grate.position.set(46, 13, -15.51);
    else grate.position.set(68.968, 0.09, 0);
    const gap = 2.4 * smooth(progress, 0, 0.036);
    grate.children[0].position.x = -gap;
    grate.children[1].position.x = gap;
  };
}

function processing(group) {
  const funnel = new T.Mesh(
    new T.CylinderGeometry(2.3, 0.55, 3.45, 64, 1, true),
    new T.MeshStandardMaterial({
      color: 0xb6bcba,
      metalness: 0.79,
      roughness: 0.36,
      side: T.DoubleSide,
    }),
  );
  funnel.position.set(46, 5.6, -17);
  group.add(funnel);
  for (const y of [3.88, 5.6, 7.32]) {
    const rim = new T.Mesh(
      new T.TorusGeometry(0.55 + (y - 3.88) * 0.51, 0.067, 10, 64),
      funnel.material,
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(46, y, -17);
    group.add(rim);
  }
  // Queda, esteira e fração sólida usam um único lote de instâncias.
  const rng = randomStream(712),
    dummy = new T.Object3D();
  const fallCount = 4700,
    beltEnd = fallCount + 5100;
  const seeds = new T.InstancedMesh(
    grainGeometry(8, 6),
    grainMaterial(),
    beltEnd + 300,
  );
  seeds.instanceMatrix.setUsage(T.DynamicDrawUsage);
  seeds.frustumCulled = false;
  group.add(seeds);
  const params = Array.from({ length: seeds.count }, (_, i) => {
    const tint = grainTint(rng(), (i % 7) / 7);
    return [
      rng(),
      rng(),
      rng(),
      i < beltEnd ? 0.017 + 0.013 * rng() : 0.037 + 0.032 * rng(),
      tint,
    ];
  });
  return (v, time) => {
    seeds.visible = v > hopper.start && v < 0.605;
    if (!seeds.visible) return;
    const phase = v * 18 + time;
    const flight = hopper.landed - hopper.stop;
    const beltStart = hopper.start + flight;
    const travel = 0.18;
    let n = 0;
    params.forEach(([a, b, c, r, tint], i) => {
      const angle = b * 6.283;
      if (i < fallCount) {
        // Só os grãos liberados antes do fechamento da bica chegam ao funil.
        if (v >= hopper.landed) return;
        const f = (a + (v - hopper.start) / flight) % 1;
        const release = v - f * flight;
        if (release < hopper.start || release >= hopper.stop - 0.012 * a * a)
          return;
        const spread = Math.sqrt(c) * (0.245 + 0.21 * f);
        dummy.position.set(
          46 + spread * Math.sin(angle),
          12.5 - 2 * f - 7.1 * f * f,
          -17 + spread * Math.cos(angle),
        );
      } else if (i < beltEnd) {
        if (v < beltStart || v >= hopper.landed + travel) return;
        const f = (a + (v - beltStart) / travel) % 1;
        const arrival = v - f * travel;
        if (arrival < beltStart || arrival >= hopper.landed - 0.012 * a * a)
          return;
        const width = 0.8 + 0.65 * smooth(f, 0, 0.19);
        dummy.position.set(
          46 + 7.35 * f + (c - 0.5) * 0.42,
          3.32 + c * 0.061,
          -17 + (b - 0.5) * width,
        );
      } else {
        const f = (a + phase * 1.85) % 1;
        dummy.position.set(
          62.35 + (b - 0.5) * 1.7,
          1.51 - 0.81 * f * f,
          -14.8 + c * 0.11 + f * 0.33,
        );
      }
      dummy.scale.set(
        r * (1.13 + 0.09 * c),
        r,
        i < beltEnd ? r * 0.88 : r * 0.27,
      );
      dummy.rotation.set(angle + phase, c * 7 + phase, angle);
      dummy.updateMatrix();
      seeds.setColorAt(n, tint);
      seeds.setMatrixAt(n++, dummy.matrix);
    });
    seeds.count = n;
    seeds.instanceMatrix.needsUpdate = true;
    if (n) seeds.instanceColor.needsUpdate = true;
  };
}

export function factory(group, hall, maps) {
  finishModels(hall, maps);
  group.add(hall);
  const rollers = [];
  hall.traverse((node) => {
    // O GLTFLoader importa os pivôs sem geometria como Object3D.
    if (node.name.startsWith("Rolo")) rollers.push(node);
  });
  // Luzes locais junto à recepção e à área de tanques.
  for (const [x, color] of [
    [49, 0xffdfaa],
    [71, 0xd5f4ff],
  ]) {
    const light = new T.PointLight(color, 166, 29);
    light.position.set(x, 10, -14);
    group.add(light);
  }
  const beans = processing(group);
  const pipe = oilLine(group);
  const fill = reservoir(group, maps["sunset-log"]);
  return (v, d, time, focus) => {
    // A rotação acompanha a mesma fase da esteira.
    for (const roller of rollers) roller.rotation.x = -(v * 18 + time) * 3;
    beans(v, time);
    pipe(v, d, time, focus);
    fill(v, d, time);
  };
}
