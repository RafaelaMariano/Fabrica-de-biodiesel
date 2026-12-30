import { grainGeometry, grainMaterial, grainTint } from "./soy-grain";
import * as T from "three";
import { frameAt } from "./journey";

// Posições, alvos e lentes da visita. Unidades ilustrativas da maquete.
// A aproximação ocorre pelo lado livre da passarela, no eixo Z positivo.
const path = [
  [0, [-59, 96, 132], [0, 0, 0], 36],
  [0.105, [-3, 56, 68], [18, 4, 3], 39],
  [0.2, [24, 26, 20], [32, 6, -1], 44],
  [0.275, [31, 16, 5], [32, 8, -1], 51],
  [0.34, [32, 11, 0.63], [32, 5, -1], 61],
  [0.415, [32.32, 7.42, -0.18], [31.86, 4, -1.35], 68],
  [0.46, [32.75, 6.3, -0.5], [31.62, 4.4, -1.64], 65],
  [0.525, [32.7, 11.7, 0.61], [32, 5, -1], 65],
  [0.595, [31, 22, 15], [26, 7, -1], 51],
  [0.665, [7, 20, 17], [3, 6, -2], 55],
  [0.754, [-26, 16, 14], [-38, 5, 0], 52],
  [0.819, [-30, 18, 33], [-14, 4, 16], 49],
  [0.898, [-21, 19, 47], [0, 3, 20], 47],
  [1, [-59, 96, 132], [0, 0, 0], 36],
];
// Início de cada legenda. Descrevem apenas o que aparece nas referências e o corte ilustrativo.
const stops = [
  [
    0,
    "Vista geral",
    "Explore o projeto da Soli3. Role para iniciar a visita ou escolha um ponto.",
  ],
  [0.124, "Silos", "A câmera se aproxima do conjunto de silos."],
  [
    0.268,
    "Corte ilustrativo",
    "A cobertura se abre para mostrar o espaço de armazenagem de grãos.",
  ],
  [
    0.555,
    "Edificações",
    "Passarelas e estruturas metálicas conectam diferentes volumes do complexo.",
  ],
  [
    0.713,
    "Tanques",
    "Ao lado das edificações, os tanques se distribuem em grupos.",
  ],
  [
    0.811,
    "Galpões",
    "As coberturas curvas marcam a paisagem junto às vias internas.",
  ],
  [
    0.957,
    "Vista geral",
    "Da entrada às edificações, o conjunto se revela por inteiro.",
  ],
];

function grainBed(silo) {
  const layer = new T.Mesh(
    new T.CylinderGeometry(0.001, 2.1, 0.85, 64),
    new T.MeshStandardMaterial({ color: 0xaf804f, roughness: 0.89 }),
  );
  layer.position.y = 3.92;
  silo.add(layer);
  const beans = new T.InstancedMesh(grainGeometry(9, 6), grainMaterial(), 5200);
  const seed = new T.Object3D();
  // Semente fixa para que o leito continue idêntico ao voltar pelo scroll.
  let state = 913;
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  for (let i = 0; i < beans.count; i++) {
    const r = 2.06 * Math.sqrt(random()),
      a = random() * Math.PI * 2;
    seed.position.set(
      r * Math.cos(a),
      4.35 - 0.405 * r + 0.054 * random(),
      r * Math.sin(a),
    );
    seed.scale
      .set(0.043, 0.032, 0.039)
      .multiplyScalar(1 + 0.21 * Math.cos(i * 16.7));
    seed.rotation.set(a, i * 0.27, i * 0.34);
    seed.updateMatrix();
    beans.setMatrixAt(i, seed.matrix);
    beans.setColorAt(i, grainTint(0.47 + 0.44 * Math.sin(i * 33)));
  }
  silo.add(beans);
  const lamp = new T.PointLight(0xffdfaa, 16, 8);
  lamp.position.y = 7.9;
  silo.add(lamp);
}

export function guidedTour(model, panel) {
  const lid = model.getObjectByName("TampaSilo"),
    silo = model.getObjectByName("SiloAberto");
  grainBed(silo);
  const copy = panel.querySelector(".tour-copy");
  const smooth = T.MathUtils.smoothstep;
  let last;
  return (p, camera, focus, manual) => {
    const opening =
      (smooth(p, 0.188, 0.311) - smooth(p, 0.53, 0.625)) * (1 - manual);
    lid.position.set(
      32,
      9.4 + 0.37 * smooth(opening, 0, 0.27),
      -1 - 4.75 * smooth(opening, 0.2, 1),
    );
    const stop = stops.findLast(([start]) => start <= p);
    if (last !== stop) {
      const title = document.createElement("span");
      title.textContent = stop[1];
      copy.replaceChildren(title, stop[2]);
      last = stop;
    }
    copy.hidden = manual > 0.02;
    // Compensa a largura do conjunto somente nos planos abertos.
    const wide = 1 - smooth(p, 0, 0.205) + smooth(p, 0.878, 1);
    const fov = frameAt(path, p, camera.position, focus);
    // Antes de abrir a órbita livre, a câmera sobe pela abertura do silo.
    if (p > 0.28 && p < 0.58 && manual > 0) {
      const lift = smooth(manual, 0, 0.28);
      camera.position.y += Math.max(0, 14 - camera.position.y) * lift;
    }
    const portrait = 1 - smooth(camera.aspect, 0.58, 1.45);
    const fit = Math.max(1, 1.42 / camera.aspect);
    camera.position
      .sub(focus)
      .multiplyScalar(1 + (fit - 1) * wide)
      .add(focus);
    return fov + portrait * 17 * (1 - wide);
  };
}
