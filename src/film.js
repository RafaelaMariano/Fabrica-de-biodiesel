import { assets, motion, shots as keys } from "./scene-config";
import { trainLine } from "./expansion";
import { factory, receivingGrate } from "./factory";
import { entry, unload, inside, transfer, railway, frameAt } from "./journey";
import { textures, finishModels } from "./surfaces";
import { lens } from "./lens";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { landscape } from "./landscape";
import { processLine } from "./process";

export async function createFilm(canvas, config, onLoss) {
  const loader = new GLTFLoader();
  const [vehicle, facility, maps] = await Promise.all([
    loader.loadAsync(config.base + assets.truck),
    loader.loadAsync(config.base + assets.factory),
    textures(config.base),
  ]);
  const truck = vehicle.scene.getObjectByName("Graneleiro");
  // A chapa acompanha a caçamba em toda a descarga.
  const logo = new T.TextureLoader().load(config.base + "../../src/logo.png");
  logo.colorSpace = T.SRGBColorSpace;
  const brand = new T.MeshBasicMaterial({ map: logo, alphaTest: 0.42 });
  brand.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <map_fragment>",
      "#include <map_fragment>\n diffuseColor.rgb=vec3(.94);",
    );
  };
  for (const side of [-1, 1]) {
    const panel = new T.Mesh(new T.PlaneGeometry(2.1, 2.1), brand);
    panel.position.set(6, 1.11, side * 1.38);
    if (side < 0) panel.rotation.y = Math.PI;
    truck.getObjectByName("Tipper").add(panel);
    const door = new T.Mesh(
      new T.PlaneGeometry(0.91, 0.91),
      new T.MeshBasicMaterial({ map: logo, alphaTest: 0.45 }),
    );
    door.position.set(5.92, 1.89, side * 1.27);
    if (side < 0) door.rotation.y = Math.PI;
    truck.add(door);
  }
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
  const road = new T.Group(),
    plant = new T.Group();
  road.add(truck, facility.scene, contact);
  scene.add(road, plant, camera);
  const grate = receivingGrate(scene);
  plant.visible = false;
  const world = landscape(scene, renderer, maps);
  const optics = lens(renderer, camera, maps["sunset-log"]);
  const process = processLine(road, truck);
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
  let railProgress = 0;
  let updateRail, updatePlant;
  let railRequested = false;

  // O trem só é solicitado após 35% da viagem inicial.
  async function loadRail() {
    railRequested = true;
    try {
      const [hall, model] = await Promise.all(
        [assets.hall, assets.rail].map((file) =>
          loader.loadAsync(config.base + file),
        ),
      );
      updatePlant = factory(plant, hall.scene, maps);
      updateRail = trainLine(plant, model.scene, maps, logo);
      canvas.dataset.rail = "ready";
    } catch (error) {
      observer.disconnect();
      resizer.disconnect();
      document.removeEventListener("visibilitychange", playback);
      renderer.setAnimationLoop(null);
      onLoss(error);
    }
  }
  let drain = 0,
    position = 0,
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
  // Posição em metros. O raio de 0,525 m converte a distância em radianos.
  function positionTruck(x) {
    truck.position.x = x;
    for (const wheel of wheels)
      wheel.rotation.z = -x / motion.truck.wheelRadius;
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
    if (position > 0.35 && !railRequested) loadRail();
    // Em rede lenta, aguarda os GLBs com a moega inteira no enquadramento.
    const t = updateRail ? position : Math.min(position, unload.landed);
    const v = T.MathUtils.clamp((t - entry) / (1 - entry), 0, 1);
    plant.visible = !!updateRail && t >= entry;
    road.visible = !plant.visible;
    const { distance: routeLength, start, arrival } = motion.truck;
    const x = routeLength * T.MathUtils.smoothstep(t, start, arrival);
    const portrait = 1 - T.MathUtils.smoothstep(camera.aspect, 0.56, 1.41);
    if (road.visible) {
      positionTruck(x);
      process(t, clock);
      camera.fov = frameAt(keys, t, camera.position, focus) + portrait * 23;
      if (portrait) {
        const opening = 1 - T.MathUtils.smoothstep(t, 0, 0.14);
        const wide = 1 - T.MathUtils.smoothstep(t, 0.61, 0.78);
        mobileEye.copy(camera.position);
        mobileEye.x += opening * 9;
        mobileEye.z += wide * (4 - opening * 5);
        mobileEye.y += opening * 2;
        camera.position.lerp(mobileEye, portrait);
        focus.x += portrait * opening * 5;
        focus.y -=
          portrait *
          (wide * 1.32 + 0.29 * (1 - T.MathUtils.smoothstep(t, 0.74, entry)));
      }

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
      const close = T.MathUtils.smoothstep(t, 0.645, 0.792);
      const drift =
        (1 - 0.75 * close) * (1 - T.MathUtils.smoothstep(t, 0.79, entry));
      camera.position.x += x + drift * 0.084 * Math.sin(clock * 0.46);
      camera.position.y +=
        drift *
        (0.032 * Math.sin(clock * 0.51) + 0.009 * Math.cos(clock * 1.31));
      camera.position.z += drift * 0.046 * Math.sin(clock * 0.31 + 0.48);
      focus.y += drift * 0.016 * Math.sin(clock * 0.51 - 0.37);
      focus.x += x;
    } else {
      const path = railProgress > 0 ? railway : drain > 0 ? transfer : inside;
      camera.fov =
        frameAt(path, railProgress || drain || v, camera.position, focus) +
        portrait * (23 - T.MathUtils.smoothstep(v, 0, 0.05));
      // A composição só parte depois que o bocal sai do vagão.
      const travel =
        motion.rail.distance *
        Math.pow(Math.max(0, (railProgress - 0.05) / 0.95), 1.65);
      camera.position.x += travel;
      focus.x += travel;
      updatePlant(v, drain, clock, focus);
      updateRail(travel);
    }
    camera.updateProjectionMatrix();
    camera.lookAt(focus);
    grate(plant.visible, v);
    world(camera, t, plant.visible ? focus.x : x, clock, plant.visible);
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
    optics.render(scene, distance, t, 0, clock);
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
  // Recebe os três progressos de hero.js. A renderização acontece em frame().
  return (nextPosition, progress = 0, journey = 0) => {
    railProgress = journey;
    drain = progress;
    position = nextPosition;
  };
}
