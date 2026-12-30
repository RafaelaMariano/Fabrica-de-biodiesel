import * as T from "three";
import { oilStages, deliveryPath, deliveryX } from "./journey";

const smooth = T.MathUtils.smoothstep;
const head = new T.Vector3();
// O tubo de vidro e o fluido compartilham a mesma curva. O comprimento é reversível.
function circuit(group, points, color, steel) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const internal = points !== deliveryPath;
  const radius = internal ? 0.132 : 0.217;
  const glass = new T.MeshPhysicalMaterial({
    color: 0xd3f3f0,
    roughness: 0.09,
    transparent: true,
    opacity: 0.15,
    clearcoat: 1,
    depthWrite: false,
  });
  const oil = new T.MeshPhysicalMaterial({
    transparent: true,
    opacity: 0.87,
    clearcoat: 1,
    color,
    emissive: color,
    roughness: 0.18,
    metalness: 0.16,
  });
  const phase = { value: 0 };
  const frequency = internal ? curve.getLength() * 3.8 : 97;
  oil.customProgramCacheKey = () => (internal ? "industrial" : "transfer");
  oil.onBeforeCompile = (s) => {
    s.uniforms.phase = phase;
    s.uniforms.flowFrequency = { value: frequency };
    s.vertexShader =
      "varying vec2 flowUV;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nflowUV=uv;",
      );
    s.fragmentShader =
      "uniform float phase,flowFrequency;varying vec2 flowUV;\n" +
      s.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
    float pulse=sin(flowUV.x*flowFrequency-phase+.43*sin(18.85*flowUV.y+.63*phase));
    totalEmissiveRadiance*=${internal ? ".29+pow(.5+.5*pulse,3.)*.62" : ".22+pow(.5+.5*pulse,4.)*1.8"};
  `,
      );
  };
  const segments = internal
    ? Math.max(96, Math.ceil(curve.getLength() * 17))
    : 240;
  const shell = new T.Mesh(
    new T.TubeGeometry(curve, segments, radius, 24),
    glass,
  );
  const core = new T.Mesh(
    new T.TubeGeometry(curve, segments, internal ? 0.117 : 0.18, 24),
    oil,
  );
  shell.renderOrder = 4;
  group.add(shell, core);
  const collars = internal ? Math.ceil(curve.getLength() / 2.6) : 16;
  // Mangotes em inox nas uniões. Os visores acompanham inclusive os cotovelos.
  const socket = internal
    ? new T.CylinderGeometry(0.164, 0.164, 0.174, 28)
    : new T.TorusGeometry(0.231, 0.049, 12, 40).rotateX(Math.PI / 2);
  const lip = new T.CylinderGeometry(0.192, 0.192, 0.053, 28);
  for (let i = 0; i <= collars; i++) {
    const ring = new T.Mesh(socket, steel);
    if (internal) ring.add(new T.Mesh(lip, steel));
    ring.position.copy(curve.getPointAt(i / collars));
    ring.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      curve.getTangentAt(i / collars),
    );
    group.add(ring);
  }
  // O alvo usa a mesma distância ao longo da curva que a frente do líquido.
  return (lead, tail, time, focus, follow) => {
    if (follow > 0) focus.lerp(curve.getPointAt(lead, head), follow);
    phase.value = time * 3.7 + lead * frequency;
    const stride = 24 * 6,
      start = Math.floor(tail * segments),
      end = Math.floor(lead * segments);
    core.geometry.setDrawRange(
      start * stride,
      Math.max(0, end - start) * stride,
    );
  };
}

export function oilLine(group) {
  const steel = new T.MeshStandardMaterial({
    color: 0xabb8b9,
    metalness: 0.83,
    roughness: 0.21,
  });
  // Um visor por ligação. Após a reação o líquido fica mais claro.
  const stages = oilStages.map(([start, end, path]) => ({
    start,
    end,
    update: circuit(group, path, start < 0.65 ? 0xe17404 : 0xffb416, steel),
  }));
  const fuel = circuit(group, deliveryPath, 0xffb416, steel);
  // Engate telescópico. O bocal sobe antes de qualquer roda girar.
  function segment(radius, material) {
    const mesh = new T.Mesh(
      new T.CylinderGeometry(radius, radius, 1, 36),
      material,
    );
    mesh.position.x = deliveryX;
    group.add(mesh);
    return mesh;
  }
  const sleeve = segment(
    0.208,
    new T.MeshPhysicalMaterial({
      transparent: true,
      opacity: 0.19,
      roughness: 0.07,
      clearcoat: 1,
      depthWrite: false,
    }),
  );
  const socket = segment(0.263, steel);
  socket.scale.y = 0.18;
  socket.position.y = 5.96;
  const nozzle = segment(0.312, steel);
  const liquid = segment(
    0.164,
    new T.MeshStandardMaterial({
      color: 0xffc127,
      emissive: 0xff9700,
      roughness: 0.13,
    }),
  );
  nozzle.scale.y = 0.135;
  return (v, d, t, focus) => {
    for (const { start, end, update } of stages) {
      const lead = smooth(v, start, end);
      const tail = smooth(
        v,
        0.84 + (0.145 * (start - 0.466)) / 0.339,
        0.84 + (0.145 * (end - 0.466)) / 0.339,
      );
      // Alvo suave no visor, voltando ao plano aberto quando a corrente entra na máquina.
      const follow = 0.36 * Math.sin(Math.PI * lead);
      update(lead, tail, t, focus, follow);
    }
    fuel(
      smooth(d, 0.055, 0.755),
      smooth(d, 0.78, 0.924),
      t,
      focus,
      0.74 * (smooth(d, 0.09, 0.18) - smooth(d, 0.57, 0.675)),
    );
    const lift = smooth(d, 0.933, 0.999);
    const height = 1.04 - 0.84 * lift;
    sleeve.position.y = 5.96 - height / 2;
    sleeve.scale.y = height;
    nozzle.position.y = 5.96 - height;
    const fill = smooth(d, 0.755, 0.8) - smooth(d, 0.918, 0.936);
    liquid.scale.y = Math.max(0.001, height * fill);
    liquid.position.y = 5.96 - liquid.scale.y / 2;
    liquid.visible = fill > 0.001;
    liquid.material.emissiveIntensity = 0.72 + 0.32 * Math.sin(13 * t + d * 99);
  };
}
