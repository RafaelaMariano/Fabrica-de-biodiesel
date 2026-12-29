import { dustCloud } from "./dust";
import * as T from "three";
import { randomStream } from "./landscape";
const smooth = (t, a, b) => T.MathUtils.smoothstep(t, a, b);
const tau = Math.PI * 2;

export function processLine(scene, truck) {
  const tip = truck.getObjectByName("Tipper");
  const gate = truck.getObjectByName("Gate");
  const random = randomStream(786);
  const seed = new T.SphereGeometry(1, 8, 6);
  const dust = dustCloud(scene, random);
  const material = new T.MeshStandardMaterial({
    roughness: 0.526,
    emissive: 0x421c04,
    emissiveIntensity: 0.38,
  });
  // Pequena cicatriz do hilo na casca. O padrão gira com cada grão.
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 hull;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      hull=position;
    `,
      );
    shader.fragmentShader =
      "varying vec3 hull;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      float pit=length((hull-vec3(0.,1.,0.))*vec3(1.85,2.71,5.));
      diffuseColor.rgb*=mix(vec3(.36,.21,.09),vec3(1.),smoothstep(.37,.99,pit));
    `,
      );
  };
  const beans = new T.InstancedMesh(seed, material, 4140);
  beans.instanceMatrix.setUsage(T.DynamicDrawUsage);
  beans.frustumCulled = false;
  beans.receiveShadow = true;
  beans.castShadow = true;
  const head = new T.Object3D();
  const points = Array.from({ length: beans.count }, (_, i) => {
    beans.setColorAt(
      i,
      new T.Color().setHSL(
        0.088 + random() * 0.034,
        0.64,
        0.35 + random() * 0.32,
      ),
    );
    const tint = new T.Color();
    beans.getColorAt(i, tint);
    return [random(), random(), random(), random(), tint];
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
    color: 0xd6a450,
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
      float edge=smoothstep(.27,.558,length(d));
      float light=1.01+jitter.x*.49-.72*edge-.58*d.y;
      diffuseColor.rgb*=mix(light,.905,smoothstep(.52,1.62,resolution));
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
  const loose = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    material,
    2850,
  );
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
    loose.setColorAt(
      i,
      new T.Color().setHSL(
        0.091 + scatter() * 0.024,
        0.61,
        0.36 + scatter() * 0.25,
      ),
    );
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
  const oil = new T.Color(0xc9700a),
    fuel = new T.Color(0xffc33b);
  const flow = { value: 0 },
    purity = { value: 0 };
  const fluid = new T.MeshPhysicalMaterial({
    color: oil,
    roughness: 0.075,
    metalness: 0.66,
    clearcoat: 1,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  // Reflexos das ondulações e absorção âmbar variam com a conversão.
  fluid.onBeforeCompile = (shader) => {
    shader.uniforms.flow = flow;
    shader.uniforms.purity = purity;
    shader.fragmentShader =
      "uniform float flow,purity;\n" +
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
     diffuseColor.a=.74+.24*rim;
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
  // Cotovelo conectado à face do tanque e bocal voltado para baixo.
  const pipe = new T.Group();
  const steel = new T.MeshStandardMaterial({
    color: 0xbfc6c7,
    roughness: 0.26,
    metalness: 0.92,
  });
  const elbow = new T.CatmullRomCurve3([
    new T.Vector3(64, 1.09, -3.86),
    new T.Vector3(64, 1.09, -3.47),
    new T.Vector3(64, 1.034, -3.34),
    new T.Vector3(64, 0.87, -3.32),
  ]);
  pipe.add(new T.Mesh(new T.TubeGeometry(elbow, 24, 0.108, 32, false), steel));
  for (const [y, z, r] of [
    [1.09, -3.662, 0.197],
    [0.879, -3.32, 0.143],
    [0.947, -3.32, 0.125],
  ]) {
    const ring = new T.Mesh(new T.CylinderGeometry(r, r, 0.052, 36), steel);
    ring.position.set(64, y, z);
    if (y > 1) ring.rotation.x = Math.PI / 2;
    pipe.add(ring);
  }
  scene.add(pipe);
  const jet = new T.Mesh(
    new T.CylinderGeometry(0.102, 0.064, 1, 32, 36, true),
    fluid,
  );
  const shape = jet.geometry.attributes.position.clone();
  jet.renderOrder = 5;
  const spray = new T.InstancedMesh(seed, bubbles.material, 36);
  spray.frustumCulled = false;
  scene.add(jet, spray);
  function outflow(p, time) {
    const width = smooth(p, 0.241, 0.354) * (1 - smooth(p, 0.687, 0.815));
    jet.visible = spray.visible = width > 0.001;
    if (!jet.visible) return;
    const length = 0.86 * smooth(p, 0.241, 0.424);
    jet.position.set(64, 0.865 - length / 2, -3.32);
    jet.scale.set(width, length, width);
    const coords = jet.geometry.attributes.position;
    for (let i = 0; i < coords.count; i++) {
      const y = shape.getY(i),
        u = 0.5 - y;
      const wave = time * 5 - 13 * u;
      const scale = 1 + 0.064 * Math.sin(wave) + 0.028 * Math.sin(2.74 * wave);
      coords.setXYZ(
        i,
        shape.getX(i) * scale + 0.012 * u * Math.sin(wave * 0.61),
        y,
        shape.getZ(i) * scale,
      );
    }
    coords.needsUpdate = true;
    jet.geometry.computeVertexNormals();
    for (let i = 0; i < spray.count; i++) {
      const [a, b, c, d] = points[i];
      const age = (a + time * (0.68 + 0.31 * b)) % 1;
      const r = width * (0.089 + age * 0.138 * d);
      head.position.set(
        64 + r * Math.cos(c * tau),
        0.852 - length * age * age,
        -3.32 + r * Math.sin(c * tau),
      );
      const size = width * (0.003 + 0.008 * b);
      head.scale.set(size, size * (1 + age), size);
      head.updateMatrix();
      spray.setMatrixAt(i, head.matrix);
    }
    spray.instanceMatrix.needsUpdate = true;
  }
  function liquid(t, phase, drain) {
    const empty = smooth(drain, 0.224, 0.778);
    outflow(drain, phase + drain * 4);
    const conversion = smooth(t, 0.93, 0.996);
    flow.value = phase * 3;
    purity.value = conversion;
    const level = 0.82 + 2.57 * smooth(t, 0.855, 0.996) * (1 - empty);
    tank.visible = surface.visible = bubbles.visible = empty < 0.999;
    fluid.color.copy(oil).lerp(fuel, conversion);
    liquidLamp.intensity = 14 * smooth(t, 0.835, 0.943);
    tank.position.set(64, (0.82 + level) / 2, -5);
    tank.scale.y = level - 0.82;
    surface.position.set(64, level, -5);
    stream.position.set(64, (level + 4.72) / 2, -5);
    const radius = smooth(t, 0.854, 0.89);
    const inlet = radius * (1 - smooth(drain, 0, 0.126));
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
          (0.063 * Math.cos(17 * r - phase * 5) * Math.exp(-1.5 * r) -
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

  return (t, time, drain) => {
    jet.visible = spray.visible = false;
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
    const empty = smooth(t, 0.661, 0.779);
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
    for (const o of [tank, surface, stream, bubbles]) o.visible = t > 0.855;
    if (t > 0.855) liquid(t, phase, drain);
    const filling = t < 0.19,
      dumping = t > 0.657 && t < 0.79,
      refining = t > 0.799 && t < 0.9;
    beans.visible = filling || dumping || refining;
    if (!beans.visible) return;
    let n = 0;
    const drop = 6.4 - height;
    const impactTime = (Math.sqrt(2.25 * 2.25 + 19.62 * drop) - 2.25) / 9.81;
    const jetTime = time + t * 24;
    for (const [a, b, c, d, tint] of points) {
      // Tempo de voo, vórtices e pequenos repiques. A fase depende do
      // progresso absoluto, sem acumular partículas ao inverter o scroll.
      const p =
        (a + jetTime * (0.88 + 0.12 * d + 0.032 * Math.sin(5.62 * c))) % 1;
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
        if (t < 0.657 + p * 0.015 || t > 0.77 + p * 0.02) continue;
        const age = 0.71 * p;
        const side = (c - 0.5) * 2.24;
        const u = 0.018 + 0.91 * b;
        const offset = 0.09 + runout(u, side) * load.scale.x;
        const depth = 0.09 + 1.51 * u * load.scale.y;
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
        if (y < 0.055) continue;
      } else {
        if (t > 0.854 + p * 0.046) continue;
        x = 64 + Math.cos(angle) * b * (0.19 + 0.67 * p);
        z = -5 + Math.sin(angle) * b * (0.19 + 0.67 * p);
        y = 4.7 - 3.94 * (0.18 * p + 0.82 * p * p);
        if (y < 0.82 + 2.57 * smooth(t, 0.855, 0.996)) continue;
      }
      head.position.set(x, y, z);
      head.rotation.set(a * 6 + phase * (0.91 + c), d * 6 + p * 9, p * 4);
      const s =
        (0.0115 + 0.0075 * d + 0.0041 * b) *
        (refining ? 1 - smooth(t, 0.85, 0.9) : 1);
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
