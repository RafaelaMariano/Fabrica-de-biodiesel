import * as T from "three";
import { stage } from "./stage";

// Na ordem dos produtos do Personalizador. Cada estado usa a mesma distribuição de partículas.
const states = [
  { color: 0xd4850f, rough: 0.12, liquid: 1, zoom: 4.6 },
  { color: 0xffbf35, rough: 0.22, liquid: 0.92, zoom: 4.1 },
  { color: 0xb47329, rough: 0.91, liquid: 0, zoom: 4.65 },
  { color: 0xb7e0da, rough: 0.09, liquid: 1, zoom: 4.8 },
  { color: 0xb48041, rough: 0.84, liquid: 0, zoom: 4.3 },
];
export function derivatives(canvas) {
  const { scene, camera, render, resize, dispose } = stage(canvas);
  const shell = new T.SphereGeometry(1, 88, 58);
  const original = shell.attributes.position.clone();
  const glass = new T.MeshPhysicalMaterial({
    clearcoat: 1,
    metalness: 0.26,
    ior: 1.46,
    transparent: true,
    opacity: 0.94,
    envMapIntensity: 1.65,
  });
  // Luz refletida e refratada acompanha a curvatura da superfície.
  glass.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    vec3 viewDir=normalize(vViewPosition);
    vec3 reflection=reflect(-viewDir,normal);
    vec3 refraction=refract(-viewDir,normal,.685);
    float edge=pow(1.-abs(dot(normal,viewDir)),2.);
    float stripe=reflection.y+.21*sin(6.*reflection.x+2.*reflection.z);
    float glint=pow(max(0.,1.-abs(stripe-.36)),26.);
    float arc=pow(max(0.,1.-abs(reflection.x+.7)),45.);
    float focus=.5+.5*sin(9.*refraction.y+6.*sin(refraction.x*4.)+reflection.z*2.);
    vec3 body=diffuseColor.rgb*(.049+.23*focus+2.7*pow(focus,12.));
    outgoingLight=outgoingLight*.075+body+vec3(.97,.91,.78)*(glint*1.7+arc*.65+edge*.81);
    diffuseColor.a=.85+.14*edge;
    #include <opaque_fragment>
  `,
    );
  };
  const drop = new T.Mesh(shell, glass);
  const seeds = new T.InstancedMesh(
    new T.SphereGeometry(1, 10, 7),
    new T.MeshStandardMaterial(),
    1060,
  );
  const husks = new T.InstancedMesh(
    new T.DodecahedronGeometry(1, 1),
    new T.MeshStandardMaterial(),
    1060,
  );
  scene.add(drop, seeds, husks);
  const dummy = new T.Object3D(),
    color = new T.Color();
  // Folhas de casca e partículas de farelo recebem proporções próprias.
  const particles = Array.from({ length: seeds.count }, (_, i) => {
    const angle = i * 2.39996,
      radius = 0.9 + 0.135 * Math.sin(i * 458.52);
    const y = 1 - (2 * (i + 0.5)) / seeds.count;
    const pos = new T.Vector3().setFromSphericalCoords(
      radius,
      Math.acos(y),
      angle,
    );
    color.setScalar(0.52 + 0.46 * Math.cos(i * 6.82) ** 2);
    seeds.setColorAt(i, color);
    husks.setColorAt(i, color);
    return pos;
  });
  let value = 0;
  function draw(p) {
    value = p;
    const i = Math.floor(p),
      a = states[i],
      b = states[Math.min(i + 1, 4)];
    const mix = (key) => T.MathUtils.lerp(a[key], b[key], p - i);
    const liquid = mix("liquid"),
      phase = p * 2.7;
    camera.position.z =
      (mix("zoom") + 0.98 - 0.47 * Math.sin(p * Math.PI) ** 2) /
      Math.min(1, camera.aspect);
    glass.color.set(a.color).lerp(color.set(b.color), p - i);
    glass.roughness = mix("rough");
    drop.scale.setScalar(Math.max(0.001, liquid));
    drop.visible = liquid > 0.02;
    drop.rotation.set(phase * 0.32, phase, 0.5);
    for (let j = 0; j < original.count; j++) {
      const x = original.getX(j),
        y = original.getY(j),
        z = original.getZ(j);
      const ripple =
        1 +
        0.155 * Math.sin(4 * y + phase) * Math.cos(4 * x + z) +
        0.066 * Math.cos(6 * z + phase * 2) +
        0.025 * Math.sin(y * 9 + x * 7 - phase);
      shell.attributes.position.setXYZ(
        j,
        x * ripple,
        y * ripple * 1.14,
        z * ripple,
      );
    }
    shell.attributes.position.needsUpdate = true;
    shell.computeVertexNormals();
    const grains = p > 3 ? husks : seeds;
    seeds.visible = grains === seeds;
    husks.visible = !seeds.visible;
    grains.material.color.copy(glass.color);
    grains.material.roughness = mix("rough");
    grains.material.metalness = liquid * 0.84;
    for (let j = 0; j < particles.length; j++) {
      const particle = particles[j];
      const satellite = j % 19 === 0;
      const size =
        (0.061 + 0.028 * Math.sin(j * 76)) * (satellite ? 0.88 : 1 - liquid);
      dummy.position
        .copy(particle)
        .multiplyScalar(
          satellite ? 1.39 + 0.13 * Math.sin(phase + j) : 1 - 0.3 * liquid,
        );
      dummy.position.y += Math.sin(j + phase) * 0.09;
      const flatness = grains === husks ? 0.21 : 0.43 + 0.53 * liquid;
      dummy.scale.set(
        size,
        size * flatness,
        size * (grains === husks ? 1.63 : 1),
      );
      dummy.rotation.set(j + phase, j * 0.465, phase + j * 0.34);
      dummy.updateMatrix();
      grains.setMatrixAt(j, dummy.matrix);
    }
    grains.instanceMatrix.needsUpdate = true;
    grains.rotation.set(0.28 * phase, phase * 0.65, 0.1);
    render();
  }
  const observer = new ResizeObserver(() => {
    resize();
    draw(value);
  });
  observer.observe(canvas);
  resize();
  draw.dispose = () => {
    observer.disconnect();
    dispose();
  };
  return draw;
}
