import { assets } from "./scene-config";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { guidedTour } from "./tour";
import gsap from "gsap";
import { stage } from "./stage";

// Coordenadas correspondem à maquete em models/site.mjs.
const locations = [
  ["Tanques", -39, 8, 1],
  ["Galpões", 0, 5, 20],
  ["Edificações", 6, 14, -3],
  ["Silos", 35, 10, -1],
  ["Estacionamento", 40, 1, 24],
];
const overview = { angle: -0.43, elevation: 0.68, zoom: 1, x: 0, z: 0 };
export async function siteMap(section, base, reduced) {
  const model = await new GLTFLoader().loadAsync(base + assets.site);
  const panel = section.querySelector(".site-map"),
    canvas = panel.querySelector("canvas");
  const { scene, camera, renderer, key, render, resize } = stage(canvas);
  scene.add(model.scene);
  camera.far = 1400;
  scene.environmentIntensity = 0.55;
  renderer.toneMappingExposure = 0.86;
  key.intensity = 2.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  key.castShadow = true;
  key.shadow.mapSize.setScalar(1024);
  Object.assign(key.shadow.camera, {
    left: -77,
    right: 77,
    top: 77,
    bottom: -77,
    far: 200,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = 0.18;
  model.scene.traverse((m) => {
    if (m.isMesh) m.castShadow = m.receiveShadow = true;
  });
  panel.hidden = false;
  section.classList.add("has-model");
  const lid = model.scene.getObjectByName("TampaSilo");
  const tour = guidedTour(model.scene, panel);
  const focus = new T.Vector3(),
    orbit = new T.Vector3();
  const scroll = { progress: 0 };
  let manualAt = -1,
    lastLid;
  const view = { ...overview, blend: reduced ? 1 : 0 },
    caption = panel.querySelector("strong");
  const pins = locations.map(([title, x, y, z], i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(i + 1).padStart(2, "0");
    button.setAttribute("aria-label", "Explorar " + title);
    button.title = title;
    button.onfocus = button.onpointerenter = () =>
      (caption.textContent = title);
    button.onclick = () => {
      caption.textContent = title;
      move({ x, z, zoom: 2.2, elevation: 0.57 });
    };
    panel.querySelector(".pins").append(button);
    return { button, position: new T.Vector3(x, y, z) };
  });
  function draw() {
    const { angle, elevation, zoom, x, z } = view;
    const distance = Math.max(182, 239 / camera.aspect) / zoom;
    const p = scroll.progress;
    // Uma ação manual prevalece até que a rolagem retome o passeio.
    if (Math.abs(p - manualAt) > 0.09) manualAt = -1;
    const manual = reduced
      ? 1
      : view.blend *
        (1 - T.MathUtils.smoothstep(Math.abs(p - manualAt), 0.003, 0.09));
    const fov = tour(p, camera, focus, manual);
    orbit.setFromSphericalCoords(distance, Math.PI / 2 - elevation, angle);
    orbit.x += x;
    orbit.z += z;
    const aboveSilo =
      T.MathUtils.smoothstep(p, 0.28, 0.34) -
      T.MathUtils.smoothstep(p, 0.525, 0.58);
    const orbitBlend = T.MathUtils.smoothstep(manual, 0.28 * aboveSilo, 1);
    camera.position.lerp(orbit, orbitBlend);
    focus.lerp(orbit.set(x, 0, z), orbitBlend);
    camera.fov = T.MathUtils.lerp(fov, 36, orbitBlend);
    camera.updateProjectionMatrix();
    camera.lookAt(focus);
    // Atualiza a sombra apenas durante o deslocamento da tampa.
    const lidZ = lid.position.z;
    if (lidZ !== lastLid) {
      renderer.shadowMap.needsUpdate = true;
      lastLid = lidZ;
    }
    render();
    for (const { button, position } of pins) {
      const pt = position.clone().project(camera);
      button.style.left = (pt.x + 1) * 50 + "%";
      button.style.top = (1 - pt.y) * 50 + "%";
      button.hidden =
        (manual < 0.97 && p > 0.055 && p < 0.966) ||
        Math.abs(pt.x) > 0.96 ||
        Math.abs(pt.y) > 0.95 ||
        pt.z > 1;
    }
  }
  function takeControl() {
    if (!reduced && Math.abs(manualAt - scroll.progress) > 0.09)
      Object.assign(view, overview, { blend: 0 });
    manualAt = scroll.progress;
  }
  function move(params) {
    takeControl();
    gsap.to(view, {
      ...params,
      blend: 1,
      duration: reduced ? 0 : 0.68,
      overwrite: true,
      ease: "power3.out",
      onUpdate: draw,
    });
  }
  const limit = gsap.utils.clamp(0.22, 1.4);
  function control(action) {
    takeControl();
    if (action === "reset") {
      caption.textContent = "Vista geral";
      move(overview);
    }
    if (action === "in" || action === "out")
      move({
        zoom: gsap.utils.clamp(
          0.84,
          3.6,
          view.zoom * (action === "in" ? 1.35 : 1 / 1.35),
        ),
      });
    if (action === "left" || action === "right")
      move({ angle: view.angle + (action === "left" ? -0.48 : 0.48) });
    if (action === "up" || action === "down")
      move({
        elevation: limit(view.elevation + (action === "up" ? 0.19 : -0.19)),
      });
  }
  for (const button of panel.querySelectorAll("[data-action]"))
    button.onclick = () => control(button.dataset.action);
  canvas.onkeydown = (e) => {
    const action = {
      Home: "reset",
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "up",
      ArrowDown: "down",
      "+": "in",
      "=": "in",
      "-": "out",
    }[e.key];
    if (action) {
      e.preventDefault();
      control(action);
    }
  };
  let drag;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = {
      x: e.clientX,
      y: e.clientY,
      angle: view.angle,
      elevation: view.elevation,
    };
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    if (!drag.active) {
      if (Math.abs(e.clientX - drag.x) < 4) return;
      gsap.killTweensOf(view);
      takeControl();
      drag.active = true;
      drag.angle = view.angle;
      drag.elevation = view.elevation;
      gsap.to(view, { blend: 1, duration: reduced ? 0 : 0.58, onUpdate: draw });
    }
    view.angle = drag.angle - (e.clientX - drag.x) * 0.009;
    view.elevation = limit(drag.elevation + (e.clientY - drag.y) * 0.005);
    draw();
  };
  canvas.onlostpointercapture = () => {
    drag = null;
  };
  if (!reduced) {
    gsap.to(scroll, {
      progress: 1,
      ease: "none",
      onUpdate: draw,
      scrollTrigger: {
        trigger: section.querySelector(".visit"),
        start: "top top",
        end: "bottom bottom",
        scrub: 0.48,
        onUpdate: () => {
          caption.textContent = "Arraste para girar";
        },
      },
    });
  }
  new ResizeObserver(() => {
    resize();
    draw();
  }).observe(canvas);
}
