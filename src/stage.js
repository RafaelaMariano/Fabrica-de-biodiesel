import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// Cenas secundárias renderizam apenas quando solicitadas ou em movimento.
export function stage(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene();
  const studio = new RoomEnvironment();
  const generator = new T.PMREMGenerator(renderer);
  scene.environment = generator.fromScene(studio, 0.04).texture;
  generator.dispose();
  studio.dispose();
  const key = new T.DirectionalLight(0xffe7b6, 2.8);
  key.position.set(-55, 62, 25);
  scene.add(key);
  const camera = new T.PerspectiveCamera(36, 1, 0.06, 600);
  function render() {
    renderer.render(scene, camera);
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  function dispose() {
    scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.geometry.dispose();
        obj.material.dispose();
        if (obj.isInstancedMesh) obj.dispose();
      }
    });
    scene.environment.dispose();
    renderer.dispose();
  }
  return { scene, camera, renderer, key, resize, render, dispose };
}
