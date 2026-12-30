import { engineX } from "./journey";
import * as T from "three";
import { finishModels } from "./surfaces";

// Bitola visual e raio de rolamento do modelo ferroviário.
const RAIL_HEIGHT = 0.34;
const WHEEL_RADIUS = 0.46;
const TRACK_END = 166;
const TIE_SPACING = 0.65;
const CARS = ["Diesel", "Tanque", "Tanque", "Tanque", "Tanque"];
function track(scene, maps) {
  const group = new T.Group();
  scene.add(group);
  const iron = new T.MeshStandardMaterial({
    color: 0xb2b1a9,
    metalness: 0.79,
    roughness: 0.31,
  });
  const rust = new T.MeshStandardMaterial({
    color: 0x6e4934,
    metalness: 0.52,
    roughness: 0.69,
  });
  const tex = maps.asphalt_diff.clone();
  tex.repeat.set(46, 1.5);
  const bed = new T.MeshStandardMaterial({ map: tex, color: 0xae8967 });
  const normal = maps.asphalt_nor_gl.clone();
  normal.repeat.copy(tex.repeat);
  bed.normalMap = normal;
  const sleeper = new T.MeshStandardMaterial({
    color: 0x685541,
    roughness: 0.88,
    normalMap: maps["wear-normal"],
  });
  // Cria os dormentes uma vez. A rolagem altera apenas quantos ficam visíveis.
  const ties = new T.InstancedMesh(
    new T.BoxGeometry(0.23, 0.14, 2.71),
    sleeper,
    235,
  );
  for (let i = 0; i < ties.count; i++) {
    ties.setMatrixAt(
      i,
      new T.Matrix4().makeTranslation(TRACK_END - i * TIE_SPACING, 0.104, 0),
    );
    ties.setColorAt(
      i,
      new T.Color().setScalar(0.81 + 0.18 * Math.sin(i * 2.7)),
    );
  }
  group.add(ties);
  const rails = [];
  function strip(z, y, w, h, mat) {
    const m = new T.Mesh(new T.BoxGeometry(1, h, w).translate(-0.5, 0, 0), mat);
    m.position.set(TRACK_END, y, z);
    rails.push(m);
    group.add(m);
  }
  strip(0, 0.018, 5, 0.05, bed);
  for (const z of [-0.8, 0.8]) {
    strip(z, 0.19, 0.155, 0.032, rust);
    strip(z, 0.25, 0.025, 0.12, rust);
    strip(z, 0.317, 0.08, 0.046, iron);
  }
  // Lastro e fixações instanciadas junto às rodas.
  const clips = new T.InstancedMesh(
    new T.BoxGeometry(0.147, 0.055, 0.112),
    iron,
    ties.count * 4,
  );
  const matrix = new T.Matrix4();
  for (let i = 0; i < ties.count; i++) {
    for (const [index, z] of [-0.934, -0.666, 0.666, 0.934].entries())
      clips.setMatrixAt(
        i * 4 + index,
        matrix.makeTranslation(TRACK_END - i * TIE_SPACING, 0.184, z),
      );
  }
  group.add(clips);
  group.children.forEach((o) => (o.receiveShadow = true));
  for (const r of rails) r.scale.x = 152;
}
function buildTrain(scene, model, maps, logo) {
  finishModels(model, maps);
  const train = new T.Group(),
    axles = [];
  scene.add(train);
  const mark = new T.MeshBasicMaterial({ map: logo, alphaTest: 0.4 });
  for (const [i, name] of CARS.entries()) {
    const car = model.getObjectByName(name).clone();
    car.position.set(i ? -16.8 - (i - 1) * 14.8 : 0, RAIL_HEIGHT, 0);
    train.add(car);
    if (i > 0) {
      const decal = new T.Mesh(new T.PlaneGeometry(2.25, 2.25), mark);
      decal.position.set(0, 2.76, 1.45);
      car.add(decal);
    }
    // Cada veículo tem dois truques. Cada truque recebe dois ou três eixos.
    const bogieCenter = i === 0 ? 6.55 : 4.55;
    const offsets = i === 0 ? [-1.56, 0, 1.56] : [-1.02, 1.02];
    for (const side of [-1, 1]) {
      for (const offset of offsets) {
        const axle = model.getObjectByName("Eixo").clone();
        axle.position.set(side * bogieCenter + offset, WHEEL_RADIUS, 0);
        car.add(axle);
        axles.push(axle);
      }
    }
  }
  return { train, axles };
}

export function trainLine(scene, model, maps, logo) {
  track(scene, maps);
  const { train, axles } = buildTrain(scene, model, maps, logo);
  return (distance) => {
    train.position.x = engineX + distance;
    for (const axle of axles) axle.rotation.z = -distance / WHEEL_RADIUS;
  };
}
