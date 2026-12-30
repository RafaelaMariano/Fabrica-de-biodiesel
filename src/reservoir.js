import * as T from "three";
import { randomStream } from "./landscape";
const smooth = T.MathUtils.smoothstep,
  tau = 2 * Math.PI;
// O conjunto mantém os níveis originais. O grupo posiciona válvula e bocal na nova linha.
export function reservoir(parent, panorama) {
  const scene = new T.Group();
  scene.position.set(12, 0, -10);
  parent.add(scene);
  const seed = new T.SphereGeometry(1, 8, 6),
    head = new T.Object3D();
  const rng = randomStream(519);
  const points = Array.from({ length: 190 }, () => [
    rng(),
    rng(),
    rng(),
    rng(),
  ]);
  const oil = new T.Color(0xc9700a),
    fuel = new T.Color(0xffc33b);
  const flow = { value: 0 },
    purity = { value: 0 };
  const fluid = new T.MeshPhysicalMaterial({
    color: oil,
    roughness: 0.075,
    metalness: 0.075,
    ior: 1.46,
    clearcoat: 1,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  // Reflexos das ondulações e absorção âmbar variam com a conversão.
  fluid.onBeforeCompile = (shader) => {
    shader.uniforms.flow = flow;
    shader.uniforms.purity = purity;
    shader.uniforms.panorama = { value: panorama };
    shader.fragmentShader =
      "uniform float flow,purity;uniform sampler2D panorama;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
     vec3 v=normalize(vViewPosition);
     float rim=pow(1.-abs(dot(normal,v)),2.);
     vec3 ray=reflect(-v,normal);
     float wave=ray.y*6.+ray.x*2.+.07*sin(flow+vViewPosition.y*27.);
     float caustic=pow(max(0.,cos(wave)),12.);
     vec3 amber=mix(vec3(.44,.092,.002),vec3(.98,.49,.021),purity);
     outgoingLight=outgoingLight*.21+amber*(.12+.97*caustic+rim*1.9);
     outgoingLight+=vec3(1.,.79,.34)*pow(caustic,6.)*.91;
     // Refração com o mesmo panorama da cena, sem uma segunda renderização da fábrica.
     vec3 refracted=refract(-v,normal,1./1.46);
     vec3 dir=inverseTransformDirection(refracted,viewMatrix);
     vec2 lookup=vec2(atan(dir.z,dir.x)/6.2831853+.984,asin(clamp(dir.y,-1.,1.))/3.14159265+.484);
     vec3 refraction=(exp2(texture2D(panorama,lookup).rgb*12.)-1.)*.0625;
     outgoingLight+=amber*min(refraction,vec3(3.))*.21;
     diffuseColor.a=.63+.32*rim;
     #include <opaque_fragment>
   `,
      );
  };
  const tank = new T.Mesh(
    new T.CylinderGeometry(1.25, 1.25, 1, 72, 1, true),
    fluid,
  );
  const surface = new T.Mesh(
    new T.RingGeometry(0.002, 1.25, 80, 32).rotateX(-Math.PI / 2),
    fluid,
  );
  const stream = new T.Mesh(
    new T.CylinderGeometry(0.078, 0.125, 1, 32, 32, true),
    fluid,
  );
  const streamShape = stream.geometry.attributes.position.clone();
  stream.renderOrder = 1;
  surface.renderOrder = 2;
  tank.renderOrder = 3;
  const casing = new T.Mesh(
    new T.CylinderGeometry(1.305, 1.305, 4.24, 64, 1, true),
    new T.MeshPhysicalMaterial({
      color: 0xb0cfca,
      metalness: 0.2,
      roughness: 0.075,
      transparent: true,
      opacity: 0.155,
      depthWrite: false,
    }),
  );
  casing.position.set(64, 2.94, -5);
  casing.renderOrder = 4;
  scene.add(tank, surface, casing, stream);
  const bubbles = new T.InstancedMesh(
    seed,
    new T.MeshStandardMaterial({
      color: 0xffda61,
      metalness: 0.67,
      roughness: 0.1,
      emissive: 0x9b4703,
    }),
    190,
  );
  bubbles.frustumCulled = false;
  scene.add(bubbles);
  const liquidLamp = new T.PointLight(0xffb228, 0, 7);
  liquidLamp.position.set(64.6, 3.94, -3.23);
  scene.add(liquidLamp);
  function liquid(t, phase, drain) {
    const empty = smooth(drain, 0.08, 0.86);

    const conversion = smooth(t, 0.86, 0.97);
    flow.value = phase * 3;
    purity.value = conversion;
    const level = 0.82 + 2.57 * smooth(t, 0.805, 0.987) * (1 - empty);
    tank.visible = surface.visible = bubbles.visible = level > 0.821;
    fluid.color.copy(oil).lerp(fuel, conversion);
    liquidLamp.intensity = 14 * smooth(t, 0.835, 0.943);
    tank.position.set(64, (0.82 + level) / 2, -5);
    tank.scale.y = level - 0.82;
    surface.position.set(64, level, -5);
    stream.position.set(64, (level + 4.72) / 2, -5);
    const radius = smooth(t, 0.804, 0.827);
    const inlet = radius * (1 - smooth(t, 0.975, 0.995));
    stream.visible = inlet > 0.001;
    stream.scale.set(inlet, 4.72 - level, inlet);
    const streamPosition = stream.geometry.attributes.position;
    for (let j = 0; j < streamPosition.count; j++) {
      const y = streamShape.getY(j);
      const factor =
        1 +
        0.046 * Math.sin(phase * 5 + y * 12) +
        0.38 * Math.exp(-26 * (y + 0.5));
      streamPosition.setXYZ(
        j,
        streamShape.getX(j) * factor,
        y,
        streamShape.getZ(j) * factor,
      );
    }
    streamPosition.needsUpdate = true;
    stream.geometry.computeVertexNormals();
    const vertices = surface.geometry.attributes.position;
    for (let j = 0; j < vertices.count; j++) {
      const r = Math.hypot(vertices.getX(j), vertices.getZ(j));
      vertices.setY(
        j,
        (1 - empty) *
          (0.013 *
            Math.sin(vertices.getX(j) * 9 + phase * 2.6) *
            Math.cos(vertices.getZ(j) * 7 - phase) +
            0.069 * Math.cos(17 * r - phase * 5) * Math.exp(-1.5 * r) -
            0.118 * Math.sin(Math.PI * empty) * Math.exp(-4 * r * r)),
      );
    }
    vertices.needsUpdate = true;
    surface.geometry.computeVertexNormals();
    for (let i = 0; i < bubbles.count; i++) {
      const [a, b, c, d] = points[i],
        angle = tau * a + phase * 0.14;
      const r = 0.12 + 1.034 * Math.sqrt(b);
      head.position.set(
        64 + Math.cos(angle) * r,
        0.82 + ((c + phase * 0.085) % 1) * (level - 0.82),
        -5 + Math.sin(angle) * r,
      );
      head.scale.setScalar(
        (0.009 + 0.03 * d) * (1 - smooth(empty, 0.51, 0.976)),
      );
      head.updateMatrix();
      bubbles.setMatrixAt(i, head.matrix);
    }
    bubbles.instanceMatrix.needsUpdate = true;
  }

  return (v, drain, clock) => liquid(v, v * 51 + clock, drain);
}
