import { unload } from "./journey";
import { grainGeometry, grainMaterial, grainTint } from "./soy-grain";
import { dustCloud } from "./dust";
import * as T from "three";
import { randomStream } from "./landscape";
const smooth = (t, a, b) => T.MathUtils.smoothstep(t, a, b);
const tau = Math.PI * 2;

export function processLine(scene, truck) {
  const tip = truck.getObjectByName("Tipper");
  const gate = truck.getObjectByName("Gate");
  const random = randomStream(786);
  const seed = grainGeometry(9, 6);
  const dust = dustCloud(scene, random);
  const material = grainMaterial();
  // Mantém a carga inicial. A descarga usa mais instâncias e grãos menores.
  const loadingCount = 4140;
  const beans = new T.InstancedMesh(seed, material, 10800);
  beans.instanceMatrix.setUsage(T.DynamicDrawUsage);
  beans.frustumCulled = false;
  beans.receiveShadow = true;
  beans.castShadow = true;
  const head = new T.Object3D();
  const extra = randomStream(573);
  const points = Array.from({ length: beans.count }, (_, i) => {
    const sample = i < loadingCount ? random : extra;
    const tint = grainTint(sample(), sample());
    beans.setColorAt(i, tint);
    return [sample(), sample(), sample(), sample(), tint];
  });
  beans.instanceColor.setUsage(T.DynamicDrawUsage);
  scene.add(beans);
  // Leito da carreta com superfície granular e montículo sob a bica.
  const mound = new T.PlaneGeometry(11.82, 2.35, 154, 36);
  mound.rotateX(-Math.PI / 2);
  // O mesmo perfil governa tanto a superfície quanto os repiques.
  function bedLevel(x, z) {
    return (
      1.51 +
      0.405 * Math.exp(-0.34 * x * x - 0.962 * z * z) +
      0.037 * Math.cos(2.41 * x + z) +
      0.019 * Math.sin(x * 8.31 - z * 3.9)
    );
  }
  const attr = mound.attributes.position;
  for (let i = 0; i < attr.count; i++) {
    const x = attr.getX(i),
      z = attr.getZ(i);
    attr.setY(i, bedLevel(x, z) + 0.033 * random());
  }
  mound.computeVertexNormals();
  const grain = new T.MeshStandardMaterial({
    color: 0xd8ad77,
    roughness: 0.85,
  });
  // Microrrelevo da pilha, sem exigir uma malha por semente depositada.
  grain.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 grainPoint;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      grainPoint=position;
    `,
      );
    shader.fragmentShader =
      "varying vec3 grainPoint;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      vec2 cell=vec2(grainPoint.x+grainPoint.y*.76,grainPoint.z)*vec2(31.,37.);
      float resolution=length(fwidth(cell));
      cell.x+=.5*mod(floor(cell.y),2.);
      vec2 jitter=fract(sin(vec2(dot(floor(cell),vec2(33.34,41.232)),dot(floor(cell),vec2(91.27,32.71))))*726.91);
      vec2 d=fract(cell)-.5+(jitter-.5)*.21;
      float a=jitter.y*6.283;
      vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*d;
      float edge=smoothstep(.23,.56,length(q*vec2(.92,1.13)));
      float light=1.04+jitter.x*.35-.74*edge-.46*d.y;
      float scar=length((q-vec2(.04,.12))*vec2(5.8,17.));
      if(jitter.x>.69)light*=.31+.69*smoothstep(.68,1.1,scar);
      diffuseColor.rgb*=mix(light,.86,smoothstep(.35,1.25,resolution));
    `,
      );
  };
  const fill = new T.Mesh(mound, grain);
  fill.receiveShadow = true;
  // A face posterior acompanha o ângulo de repouso da carga na descarga.
  // Frente irregular de escoamento, em coordenadas da carreta.
  function runout(u, z) {
    return (
      1.86 * Math.pow(u, 1.27) +
      Math.sin(Math.PI * u) *
        (0.119 * Math.cos(z * 6.1) + 0.068 * Math.sin(z * 13.2))
    );
  }
  const volume = new T.BoxGeometry(11.82, 1.51, 2.35, 1, 34, 42);
  const wall = volume.attributes.position;
  for (let j = 0; j < wall.count; j++) {
    const u = (wall.getY(j) + 0.755) / 1.51;
    if (wall.getX(j) < 0)
      wall.setX(
        j,
        -5.91 +
          runout(u, wall.getZ(j)) +
          0.044 * random() * Math.sin(Math.PI * u),
      );
  }
  volume.computeVertexNormals();
  for (let j = 0; j < attr.count; j++) {
    const x = attr.getX(j);
    const shoulder = smooth(-x, 2.25, 5.91);
    attr.setX(j, x + 1.86 * shoulder);
    attr.setY(
      j,
      T.MathUtils.lerp(Math.max(1.516, attr.getY(j)), 1.51, shoulder),
    );
  }
  mound.computeVertexNormals();
  const mass = new T.Mesh(volume, grain);
  mass.receiveShadow = true;
  const load = new T.Group();
  mass.position.y = 0.755;
  load.add(fill, mass);
  tip.add(load);
  load.position.set(6, 0.09, 0);
  // Camada solta nas bordas, com volume real para a tomada de descarga.
  const loose = new T.InstancedMesh(grainGeometry(8, 5), material, 2850);
  loose.receiveShadow = true;
  const scatter = randomStream(928);
  for (let i = 0; i < loose.count; i++) {
    const u = scatter(),
      z = (scatter() - 0.5) * 2.31;
    const r = 0.011 + 0.011 * scatter();
    head.position.set(-5.91 + runout(u, z) - scatter() * 0.012, 1.51 * u, z);
    head.rotation.set(scatter() * tau, scatter() * tau, scatter() * tau);
    head.scale.set(r * 1.27, r, r * 0.91);
    head.updateMatrix();
    loose.setMatrixAt(i, head.matrix);
    loose.setColorAt(i, grainTint(scatter(), scatter()));
  }
  load.add(loose);
  const ram = new T.Mesh(
    new T.CylinderGeometry(0.095, 0.12, 1, 16),
    new T.MeshStandardMaterial({
      color: 0xc7cccc,
      metalness: 0.85,
      roughness: 0.2,
    }),
  );
  truck.add(ram);
  const up = new T.Vector3(0, 1, 0);
  // A rolagem posiciona a caçamba e os grãos. O relógio mantém o fluxo em movimento mesmo com o scroll parado.
  return (t, time) => {
    const tilt = smooth(t, 0.647, 0.744) - smooth(t, 0.79, 0.871);
    tip.rotation.z = 0.302 * tilt;
    gate.rotation.z =
      -1.21 * (smooth(t, 0.643, 0.695) - smooth(t, 0.782, 0.846));
    const bed = new T.Vector3(11.3, 0, 0)
      .applyQuaternion(tip.quaternion)
      .add(tip.position);
    const base = new T.Vector3(2, 1, 0);
    ram.position.lerpVectors(base, bed, 0.5);
    ram.scale.y = base.distanceTo(bed);
    ram.quaternion.setFromUnitVectors(up, bed.sub(base).normalize());
    const empty = smooth(t, 0.661, unload.empty);
    load.scale.set(
      1 - empty * 0.74,
      (0.17 + 0.83 * smooth(t, 0, 0.175)) * (1 - empty),
      1,
    );
    load.position.x = 0.09 + 5.91 * load.scale.x;
    load.visible = empty < 1;
    loose.visible = t > 0.639 && empty < 0.98;
    const phase = t * 125 + time;
    const height = 1.36 + bedLevel(0, 0) * load.scale.y;
    dust(t, time, truck.position.x, height);
    const filling = t < 0.19,
      dumping = t > unload.start && t < unload.landed;
    beans.visible = filling || dumping;
    if (!beans.visible) return;
    let n = 0;
    const drop = 6.4 - height;
    const impactTime = (Math.sqrt(2.25 * 2.25 + 19.62 * drop) - 2.25) / 9.81;
    const jetTime = time + t * 24;
    const count = filling ? loadingCount : points.length;
    const flightTime = unload.landed - unload.empty;
    for (let i = 0; i < count; i++) {
      const [a, b, c, d, tint] = points[i];
      // Tempo de voo, vórtices e pequenos repiques. A fase depende do
      // progresso absoluto, sem acumular partículas ao inverter o scroll.
      const p = dumping
        ? (a + (t - unload.start) / flightTime) % 1
        : (a + jetTime * (0.88 + 0.12 * d + 0.032 * Math.sin(5.62 * c))) % 1;
      const angle = c * tau;
      let x, y, z;
      if (filling) {
        if (t > 0.159 + p * 0.031) continue;
        const flight = Math.min(p / 0.79, 1);
        const bounce = Math.max(0, (p - 0.79) / 0.21);
        // A pulsação da bica se propaga de cima para baixo, com queda
        // balística seguida de dois repiques e repouso sobre o montículo.
        const age = flight * impactTime;
        const released = jetTime - age;
        const pulse =
          0.023 * Math.sin(8.6 * released) +
          0.013 * Math.sin(16.1 * released + 0.41);
        const edge = smooth(b, 0.81, 1);
        const spread =
          (0.206 + pulse) * Math.pow(b, 0.645) * (1 - 0.16 * flight) +
          flight * flight * (0.066 * b + edge * d * 0.213) +
          bounce * (0.154 + 0.459 * d);
        x =
          -2 +
          Math.sin(angle) * spread +
          0.057 * age * Math.sin(5.8 * released);
        z = Math.cos(angle) * spread + 0.053 * age * Math.cos(3.6 * released);
        const floor = 1.36 + load.scale.y * (bedLevel(x + 2, z) + 0.022);
        const first = Math.min(1, bounce / 0.68);
        const second = Math.max(0, (bounce - 0.68) / 0.32);
        const lift =
          (0.173 + 0.413 * d) *
          (first * (1 - first) + 0.26 * second * (1 - second));
        y =
          6.4 -
          2.25 * age -
          4.905 * age * age +
          (floor - height) * flight * flight +
          lift;
      } else if (dumping) {
        const release = t - p * flightTime;
        // O fluxo perde densidade à medida que a carga termina.
        const stop = unload.empty - 0.016 * a * a;
        if (release < unload.start || release >= stop) continue;
        const age = 0.76 * p;
        const side = (c - 0.5) * 2.24;
        const u = 0.018 + 0.91 * b;
        // Depois de solto, o grão conserva a altura de onde saiu.
        const discharged = smooth(release, 0.661, unload.empty);
        const offset = 0.09 + runout(u, side) * (1 - 0.74 * discharged);
        const depth = 0.09 + 1.51 * u * (1 - discharged);
        const cos = Math.cos(tip.rotation.z),
          sin = Math.sin(tip.rotation.z);
        x = 70 + cos * offset - sin * depth - (1.84 + d * 1.67) * age;
        y =
          1.27 +
          sin * offset +
          cos * depth -
          (0.32 + 0.51 * b) * age -
          4.905 * age * age;
        z =
          side * (1 + 0.11 * age) + age * 0.14 * Math.sin(phase * 0.72 + p * 3);
        if (y < 0.092) continue;
      }
      head.position.set(x, y, z);
      head.rotation.set(a * 6 + phase * (0.91 + c), d * 6 + p * 9, p * 4);
      const s = (0.0115 + 0.0075 * d + 0.0041 * b) * (dumping ? 0.64 : 1);
      head.scale.set(s, s * (0.78 + 0.14 * a), s * (0.75 + 0.16 * c));
      head.updateMatrix();
      beans.setColorAt(n, tint);
      beans.setMatrixAt(n++, head.matrix);
    }
    beans.count = n;
    beans.instanceMatrix.needsUpdate = true;
    beans.instanceColor.needsUpdate = true;
  };
}
