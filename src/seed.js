import * as THREE from "three";

// Amostra o contorno alfa e constrói duas superfícies curvas com UVs fotográficas.
function geometry(image) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0, 256, 256);
  const pixels = ctx.getImageData(0, 0, 256, 256).data;
  const vertices = [],
    uv = [],
    indices = [];
  const rings = 64,
    sides = 160;
  for (let i = 0; i < sides; i++) {
    const angle = (i * 2 * Math.PI) / sides;
    const dx = Math.cos(angle),
      dy = Math.sin(angle);
    let radius = 0;
    for (let r = 0; r < 128; r++) {
      const pixel =
        (Math.floor(128 + dx * r) + 256 * Math.floor(128 - dy * r)) * 4;
      if (pixels[pixel + 3] > 200) radius = r;
    }
    for (let j = 0; j <= rings; j++) {
      const phi = (j * Math.PI) / rings;
      const x = ((dx * radius) / 128) * Math.sin(phi),
        y = ((dy * radius) / 128) * Math.sin(phi);
      vertices.push(x, y, 0.74 * Math.cos(phi));
      uv.push(0.5 + x * 0.5, 0.5 + y * 0.5);
      if (j < rings) {
        const a = i * (rings + 1) + j,
          b = ((i + 1) % sides) * (rings + 1) + j;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const mesh = new THREE.BufferGeometry();
  mesh.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  mesh.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  return mesh;
}

export function renderSeed(image, state) {
  const el = image.parentNode;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 15);
  const scene = new THREE.Scene();
  const texture = new THREE.Texture(image);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const seed = new THREE.Mesh(
    geometry(image),
    new THREE.MeshStandardMaterial({
      map: texture,
      bumpMap: texture,
      bumpScale: 0.008,
      roughness: 0.76,
    }),
  );
  const light = new THREE.DirectionalLight(0xffebc7, 1.9);
  light.position.set(-3, 5, 3);
  scene.add(seed, light, new THREE.AmbientLight(0xffffff, 2));
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  new ResizeObserver(() =>
    renderer.setSize(el.clientWidth, el.clientWidth, false),
  ).observe(el);
  let x = 0,
    y = 0,
    frame;
  window.addEventListener("pointermove", (e) => {
    x = e.clientX / innerWidth - 0.5;
    y = e.clientY / innerHeight - 0.5;
  });
  function draw(time) {
    camera.position.z = 3.78 - state.zoom * 0.17;
    seed.rotation.y +=
      (x * 0.42 + Math.sin(time * 0.00056) * 0.095 - seed.rotation.y) * 0.05;
    seed.rotation.x += (y * 0.38 - seed.rotation.x) * 0.05;
    seed.rotation.z = 0.15 + Math.cos(time * 0.0004) * 0.05 + state.zoom * 0.6;
    seed.position.y = Math.sin(time * 0.0012) * 0.03;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  }
  renderer.setSize(el.clientWidth, el.clientWidth, false);
  draw(0);
  el.append(renderer.domElement);
  image.hidden = true;
  renderer.domElement.addEventListener("webglcontextlost", () => {
    image.hidden = false;
    renderer.domElement.hidden = true;
  });
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(draw);
  }).observe(el);
}
