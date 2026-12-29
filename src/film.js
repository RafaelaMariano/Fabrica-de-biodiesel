import { textures, finishModels } from "./surfaces";
import { lens } from "./lens";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { landscape } from "./landscape";
import { processLine } from "./process";

// Coordenadas relativas ao caminhão. No fim da viagem o eixo traseiro
// estaciona sobre a moega, a 70 m da origem.
const keys = [
  // tempo, posição da câmera, ponto de interesse, abertura
  [0, [17.1, 4.57, 20.35], [-4.72, 2.64, 0], 32.4],
  [0.095, [7, 6.2, 14], [-2, 3.1, 0], 38],
  [0.18, [-1, 8.1, 10], [-2, 2.85, 0], 42],
  [0.25, [9, 3.4, 13], [1, 2.12, 0], 46],
  [0.32, [11.35, 1.59, 9.25], [3.52, 1.85, 0], 47],
  [0.405, [0, 2.32, 14], [0, 1.94, 0], 47],
  [0.51, [-17, 7.76, 12], [2, 3.35, -2], 43],
  [0.577, [-22, 14, 8], [3, 5.86, -5], 51],
  [0.64, [-19, 6, 6], [-5, 2.56, 0], 47],
  [0.71, [-14, 2.15, 4], [-8, 1.85, 0], 45],
  [0.78, [-12, 1.14, 2.3], [-8.75, 1.25, 0], 41],
  [0.835, [-13.6, 2.45, 0.75], [-14, 2.53, -5], 48],
  [0.916, [-13.5, 3.6, -0.57], [-14.62, 2.38, -5], 40],
  [1, [-14.28, 4.04, -2.85], [-14.43, 3.46, -5], 35],
];
// Tangentes em tempo de rolagem, inclusive para a distância focal.
// Evita mudanças bruscas de velocidade entre trechos de durações diferentes.
function sample(j, u, col, axis) {
  const value = (k) => (axis === undefined ? keys[k][col] : keys[k][col][axis]);
  const slope = (k) =>
    k === 0 || k === keys.length - 1
      ? 0
      : (value(k + 1) - value(k - 1)) / (keys[k + 1][0] - keys[k - 1][0]);
  const dt = keys[j + 1][0] - keys[j][0];
  return (
    T.MathUtils.lerp(value(j), value(j + 1), u * u * (3 - 2 * u)) +
    dt * u * (1 - u) * ((1 - u) * slope(j) - u * slope(j + 1))
  );
}

export async function createFilm(canvas, config, onLoss) {
  const loader = new GLTFLoader();
  const [vehicle, facility, maps] = await Promise.all([
    loader.loadAsync(config.base + "graneleiro.glb"),
    loader.loadAsync(config.base + "complexo.glb"),
    textures(config.base),
  ]);
  const truck = vehicle.scene.getObjectByName("Graneleiro");
  const wheels = [];
  truck.traverse((o) => {
    if (o.name.startsWith("Wheel_")) wheels.push(o);
  });
  if (
    !truck.getObjectByName("Tipper") ||
    !truck.getObjectByName("Gate") ||
    wheels.length !== 12
  )
    throw Error("GLB incompatível com os pivôs do graneleiro");
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.065, 540);
  scene.add(truck, facility.scene);
  finishModels(scene, maps);
  // A luz difusa sob as fundações é ocluída mesmo quando o silo fica
  // fora do recorte da luz direcional que acompanha o caminhão.
  const foundations = [];
  facility.scene.traverse((node) => {
    if (/^Silo(_\d+)?$/.test(node.name)) foundations.push(node);
  });
  const contact = new T.InstancedMesh(
    new T.PlaneGeometry(11.7, 11.7).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 baseUV;
        void main(){
          baseUV=uv;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }`,
      fragmentShader: `varying vec2 baseUV;
        void main(){
          float r=length(baseUV-.5)*11.7;
          float occlusion=.51*(1.-smoothstep(4.13,4.65,r))+.24*(1.-smoothstep(4.2,5.83,r));
          gl_FragColor=vec4(.006,.005,.003,occlusion);
        }`,
    }),
    foundations.length,
  );
  facility.scene.updateMatrixWorld(true);
  foundations.forEach((node, i) => contact.setMatrixAt(i, node.matrixWorld));
  contact.position.y = 0.004;
  scene.add(contact);
  const world = landscape(scene, renderer, maps);
  const optics = lens(renderer, camera, maps["sunset-log"]);
  const process = processLine(scene, truck);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(19, 4.4),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec2 v;void main(){
        vec2 q=abs(v-.5)*2.;
        float chassis=.774*(1.-smoothstep(.65,1.,q.x))*(1.-smoothstep(.21,1.,q.y));
        float x=(v.x-.5)*19.-.3;
        float rear=min(abs(x+6.85),min(abs(x+5.5),abs(x+4.15)));
        float front=min(abs(x-6.12),min(abs(x-3.23),abs(x-1.9)));
        float contact=1.-smoothstep(.13,.741,length(vec2(min(rear,front)*.92,abs(q.y*2.2-.983)*1.73)));
        gl_FragColor=vec4(.005,.004,.003,max(chassis,contact*.98));
      }`,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(-0.3, 0.021, 0);
  truck.add(shadow);
  let drain = 0,
    t = 0,
    visible = true,
    clock = 0,
    previous = 0;
  let quality = 1,
    slowFrames = 0;
  const mobileEye = new T.Vector3();
  const focus = new T.Vector3(),
    axisOfLens = new T.Vector3(),
    subject = new T.Vector3();
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 1.5, 1680 / Math.max(w, h)) * quality,
    );
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    optics.resize();
  }
  function frame(now) {
    const elapsed = now - previous;
    clock += Math.min(0.05, elapsed * 0.001);
    previous = now;
    // Reduz o custo de preenchimento se o dispositivo não sustentar 25 fps.
    slowFrames = elapsed > 40 ? slowFrames + 1 : 0;
    if (slowFrames > 36 && quality > 0.68) {
      quality *= 0.81;
      slowFrames = 0;
      resize();
    }
    const x = 78 * T.MathUtils.smoothstep(t, 0.195, 0.642);
    truck.position.x = x;
    for (const wheel of wheels) wheel.rotation.z = -x / 0.525;
    process(t, clock, drain);
    const i = Math.max(0, keys.findIndex((row) => row[0] > t) - 1);
    const j = t === 1 ? keys.length - 2 : i;
    const local = (t - keys[j][0]) / (keys[j + 1][0] - keys[j][0]);

    for (let axis = 0; axis < 3; axis++) {
      camera.position.setComponent(axis, sample(j, local, 1, axis));
      focus.setComponent(axis, sample(j, local, 2, axis));
    }
    const portrait = 1 - T.MathUtils.smoothstep(camera.aspect, 0.56, 1.41);
    if (portrait) {
      const opening = 1 - T.MathUtils.smoothstep(t, 0, 0.14);
      const wide = 1 - T.MathUtils.smoothstep(t, 0.61, 0.78);
      mobileEye.copy(camera.position);
      mobileEye.x += opening * 9;
      mobileEye.z += wide * (4 - opening * 5);
      mobileEye.y += opening * 2;
      camera.position.lerp(mobileEye, portrait);
      focus.x +=
        portrait * (opening * 5 + T.MathUtils.smoothstep(t, 0.835, 1) * 0.52);
      focus.y -= portrait * (wide * 1.32 + 0.29);
    }
    camera.fov = sample(j, local, 3) + portrait * 23;
    // Lente um pouco mais longa no acompanhamento lateral. A distância
    // compensa o ângulo de visão e mantém o enquadramento na mesma escala.
    const tracking =
      T.MathUtils.smoothstep(t, 0.204, 0.318) *
      (1 - T.MathUtils.smoothstep(t, 0.35, 0.494));
    const factor = 1 + 0.088 * tracking * (1 - 0.7 * portrait);
    camera.position.sub(focus).multiplyScalar(factor).add(focus);
    camera.fov =
      (360 / Math.PI) *
      Math.atan(Math.tan((camera.fov * Math.PI) / 360) / factor);
    // O enquadramento desce da superfície até a válvula de saída.
    if (drain > 0) {
      const pull = T.MathUtils.smoothstep(drain, 0, 0.38);
      const follow = T.MathUtils.smoothstep(drain, 0.29, 0.785);
      camera.position.lerp(
        mobileEye.set(-14, 2.96, 0.13 + portrait * 0.88),
        pull,
      );
      camera.position.y -= 2.22 * follow;
      focus.lerp(mobileEye.set(-14, 2.07, -3.42), pull);
      focus.y -= 1.16 * follow;
      focus.y += portrait * 0.49 * pull;
      camera.fov = T.MathUtils.lerp(camera.fov, 47 + portrait * 14, pull);
    }
    camera.updateProjectionMatrix();
    const close = T.MathUtils.smoothstep(t, 0.645, 0.792);
    const drift = 1 - 0.75 * close;
    camera.position.x += x + drift * 0.084 * Math.sin(clock * 0.46);
    camera.position.y +=
      drift * (0.032 * Math.sin(clock * 0.51) + 0.009 * Math.cos(clock * 1.31));
    camera.position.z += drift * 0.046 * Math.sin(clock * 0.31 + 0.48);
    focus.y += drift * 0.016 * Math.sin(clock * 0.51 - 0.37);
    focus.x += x;
    camera.lookAt(focus);
    world(camera, t, x, clock);
    // Plano focal independente do enquadramento. Segue a cabine no
    // deslocamento e volta à moega antes do detalhe da descarga.
    const driving =
      T.MathUtils.smoothstep(t, 0.198, 0.295) *
      (1 - T.MathUtils.smoothstep(t, 0.329, 0.422));
    const opening = 1 - T.MathUtils.smoothstep(t, 0.018, 0.135);
    axisOfLens.subVectors(focus, camera.position).normalize();
    subject
      .set(x + 5.9, 2.211, 0.92)
      .lerp(focus, 1 - 0.68 * opening - 0.85 * driving);
    const distance = axisOfLens.dot(subject.sub(camera.position));
    optics.render(scene, distance, t, drain, clock);
  }
  const resizer = new ResizeObserver(resize);
  resizer.observe(canvas);
  function playback() {
    renderer.setAnimationLoop(visible && !document.hidden ? frame : null);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", playback);
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      observer.disconnect();
      resizer.disconnect();
      document.removeEventListener("visibilitychange", playback);
      renderer.setAnimationLoop(null);
      onLoss();
    },
    { once: true },
  );
  resize();
  frame(performance.now());
  playback();
  return (position, progress = 0) => {
    drain = progress;
    t = position;
  };
}
