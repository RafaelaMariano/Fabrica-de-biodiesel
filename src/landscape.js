import { sunlight } from "./surfaces";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Variações determinísticas para que o cenário não mude a cada recarga.
export function randomStream(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// Pequenos ramos gerados uma vez para a copa. A geometria instanciada
// mantém profundidade e silhuetas vazadas em toda a volta da árvore.
function canopy() {
  const rng = randomStream(880);
  const atlas = document.createElement("canvas");
  atlas.width = atlas.height = 256;
  const ctx = atlas.getContext("2d");
  ctx.lineCap = "round";
  function twig(x, y, r, angle, order) {
    const endX = x + Math.sin(angle) * r,
      endY = y - Math.cos(angle) * r;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.lineWidth = 0.68 + order * 0.72;
    ctx.strokeStyle = "#504934";
    ctx.stroke();
    if (order > 0) {
      for (let j = -1; j <= 1; j++)
        twig(
          endX,
          endY,
          r * (0.46 + rng() * 0.39),
          angle + 0.78 * j + (rng() - 0.5) * 1.1,
          order - 1,
        );
    } else {
      for (let k = 0; k < 9; k++) {
        const v = Math.floor(104 + 114 * rng());
        ctx.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
        ctx.beginPath();
        ctx.ellipse(
          endX + 21 * (rng() - 0.5),
          endY + 19 * (rng() - 0.5),
          1.3 + rng() * 1.72,
          1.8 + rng() * 3.46,
          rng() * 3,
          0,
          6.283,
        );
        ctx.fill();
      }
    }
  }
  for (let k = 0; k < 11; k++) twig(128, 142, 32 + 10 * rng(), k * 2.4, 3);
  const map = new T.CanvasTexture(atlas);
  const boughs = [];
  for (let k = 0; k < 3; k++) {
    const card = new T.PlaneGeometry(2.71, 2.42, 4, 4);
    const { position: p, normal: n } = card.attributes;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i);
      p.setZ(i, 0.318 - 0.268 * (x * x + y * y));
      n.setXYZ(i, x * 0.65, 0.88 + 0.45 * y, 0.37);
    }
    card.rotateX(0.31 * (k - 1));
    card.rotateY((k * Math.PI) / 3);
    boughs.push(card);
  }
  return { map, geometry: mergeGeometries(boughs) };
}

export function landscape(scene, renderer, maps) {
  const random = randomStream(35),
    wind = { value: 0 };
  const light = sunlight(scene, renderer, maps["sunset-log"]);
  // Vias em metros. ARM armazena oclusão, rugosidade e metal nos canais RGB.
  function surface(width, depth, color, x, y, z, kind = "") {
    const mat = new T.MeshStandardMaterial({ color, roughness: 0.96 });
    if (kind) {
      const repeat = (name) => {
        const map = maps["asphalt_" + name].clone();
        map.repeat.set(width / 3.4, depth / 3.4);
        map.needsUpdate = true;
        return map;
      };
      mat.map = repeat("diff");
      mat.roughnessMap = mat.aoMap = repeat("arm");
      mat.normalMap = repeat("nor_gl");
      mat.normalScale.setScalar(kind === "road" ? 0.74 : 0.46);
      if (kind === "road") {
        mat.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <color_fragment>",
            `
          #include <color_fragment>
          vec2 p=vMapUv*3.4;
          float side=abs(p.y-3.8);
          float grit=texture2D(roughnessMap,vMapUv*.127).g;
          float track=1.-smoothstep(.06,.51,abs(side-1.01+.047*sin(.24*p.x)));
          diffuseColor.rgb*=.87+.22*grit;
          float dust=smoothstep(2.4,3.85,side)*(.24+.08*sin(1.78*p.x)+.075*sin(9.*side+p.x));
          diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.247*track),vec3(.163,.104,.052),dust*(.85+.46*grit));
         `,
          );
        };
      }
    }
    const plane = new T.Mesh(new T.PlaneGeometry(width, depth), mat);
    plane.position.set(x, y, z);
    plane.rotation.x = -Math.PI / 2;
    plane.receiveShadow = true;
    scene.add(plane);
  }
  surface(340, 320, 0x4f5628, 40, -0.12, 0);
  surface(260, 9.3, 0xe3b484, 40, -0.04, 0, "soil");
  surface(260, 7.6, 0xd5d1c8, 40, 0, 0, "road");
  surface(86, 19, 0xd4cec4, 85, -0.015, -6, "yard");
  surface(29, 17, 0xdbb996, -2, -0.021, -5, "yard");
  for (const s of [-1, 1]) surface(260, 0.098, 0xb9ac8b, 40, 0.008, s * 3.46);
  // Gramíneas esparsas na faixa entre o acostamento e a primeira fileira.
  const verge = randomStream(67);
  const blades = [];
  for (let i = 0; i < 19; i++) {
    const h = 0.084 + 0.247 * verge();
    const blade = new T.PlaneGeometry(0.013, h, 1, 2).translate(0, h * 0.5, 0);
    const v = blade.attributes.position;
    const lean = 0.26 * verge();
    for (let k = 0; k < v.count; k++) {
      const t = v.getY(k) / h;
      v.setXYZ(k, v.getX(k) * (1 - t * 0.975), v.getY(k), lean * t * t);
    }
    blade.rotateY(6.283 * verge());
    blade.translate(0.19 * (verge() - 0.5), 0, 0.19 * (verge() - 0.5));
    blade.computeVertexNormals();
    blades.push(blade);
  }
  const grass = new T.InstancedMesh(
    mergeGeometries(blades),
    new T.MeshLambertMaterial({ side: T.DoubleSide }),
    1680,
  );
  const stalk = new T.Object3D();
  for (let i = 0; i < grass.count; i++) {
    let x = -47 + 184 * verge();
    const sign = i % 3 ? 1 : -1;
    if (sign < 0 && ((x > -17 && x < 13) || x > 41)) x -= 98;
    stalk.position.set(x, -0.057, sign * (4.01 + verge() * 0.621));
    stalk.rotation.y = verge() * 6.283;
    stalk.scale.setScalar(0.42 + verge() * 0.725 + 0.194 * Math.sin(0.783 * x));
    stalk.updateMatrix();
    grass.setMatrixAt(i, stalk.matrix);
    grass.setColorAt(
      i,
      new T.Color().setHSL(
        0.159 + verge() * 0.063,
        0.386,
        0.18 + verge() * 0.212,
      ),
    );
  }
  grass.receiveShadow = true;
  scene.add(grass);
  const pasture = maps["wear-orm"].clone();
  pasture.repeat.set(11, 2);
  for (let i = -3; i < 4; i++) {
    const hill = new T.PlaneGeometry(360, 45, 260, 13);
    hill.rotateX(-Math.PI / 2);
    const pos = hill.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      const x = pos.getX(j),
        z = pos.getZ(j);
      pos.setY(
        j,
        Math.cos(z * 0.069) *
          (6 +
            4 * Math.sin(x * 0.049 + i) +
            2 * Math.sin(x * 0.193 + i) +
            0.45 * random() +
            0.56 * Math.sin(x * 0.421 + z * 0.178 + i) +
            0.39 * Math.cos(x * 0.79 + i) +
            0.304 * Math.sin(x * 1.72 - z * 0.659)),
      );
    }
    hill.computeVertexNormals();
    const ridge = new T.Mesh(
      hill,
      new T.MeshLambertMaterial({
        color: i % 2 ? 0x303f31 : 0x5f642f,
        map: pasture,
      }),
    );
    ridge.position.set(40, -0.36, -102 - i * 9);
    ridge.rotation.y = i * 0.036;
    scene.add(ridge);
    if (i === 0 || i === 2) {
      const horizon = ridge.clone();
      horizon.rotation.y = Math.PI / 2;
      horizon.position.set(i === 0 ? 190 : -96, -1, 0);
      scene.add(horizon);
    }
  }

  // Folhas curvas em trifólios, com vento calculado no vértice.
  const leaves = [];
  for (let k = 0; k < 15; k++) {
    const a = k * 2.396,
      r = 0.138 + random() * 0.128,
      h = 0.19 + k * 0.037;
    const leaf = new T.BufferGeometry();
    const l = r + 0.1,
      peak = random() * 0.135;
    const coords = [],
      uv = [],
      indices = [];
    // Nervura arqueada, laterais caídas e ponta torcida.
    const steps = 5;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps,
        arch = Math.sin(u * Math.PI);
      const width = 0.087 * Math.pow(arch, 0.72) * (1.12 - 0.34 * u) + 0.0001;
      for (let j = -1; j <= 1; j++) {
        const y =
          0.099 * arch +
          (peak - 0.055) * u -
          0.027 * j * j * arch +
          0.025 * j * arch * Math.cos(a + u * 3);
        coords.push(u * l, y, width * j + 0.021 * arch * Math.cos(a));
        uv.push(u, 0.5 + width * j * 5.49);
      }
      if (i)
        for (let j = 0; j < 2; j++) {
          const n = (i - 1) * 3 + j;
          indices.push(n, n + 1, n + 3, n + 3, n + 1, n + 4);
        }
    }
    leaf.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
    leaf.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    leaf.setIndex(indices);
    leaf.rotateX(0.49 * Math.sin(k * 5.17));
    leaf.rotateY(a);
    leaf.translate(0, h, 0);
    leaf.computeVertexNormals();
    leaves.push(leaf);
  }
  const greenery = new T.MeshStandardMaterial({
    side: T.DoubleSide,
    roughness: 0.81,
    normalMap: maps["wear-normal"],
    normalScale: new T.Vector2(0.3, 0.3),
  });
  greenery.onBeforeCompile = (shader) => {
    shader.uniforms.breeze = wind;
    shader.vertexShader =
      "uniform float breeze; varying float leafLight;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
    vec3 transformed=position;
    vec3 base=instanceMatrix[3].xyz;
    leafLight=position.y*position.y*(1.39+.39*sin(base.x*.47+base.z*.91)+.15*cos(base.x*3.2));
    float phase=base.x*2.93+base.z*5.728;
    transformed.y+=uv.x*(.036*sin(phase+position.y*29.)+.016*sin(base.x+breeze*1.5+4.*uv.x));
    transformed.xz*=1.+.072*cos(phase+uv.x*1.6);
    transformed.z+=.04*position.y*sin(instanceMatrix[3].z+1.5*breeze);
    transformed.x+=.095*position.y*sin(instanceMatrix[3].x*.83+instanceMatrix[3].z+breeze);
  `,
      );
    shader.fragmentShader =
      "varying float leafLight;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
    #include <color_fragment>
    vec2 leaf=vNormalMapUv;
    float vein=1.-smoothstep(.0,.016+fwidth(leaf.y),abs(leaf.y-.5));
    diffuseColor.rgb*=vec3(leafLight,leafLight+.085,leafLight+.24)*(1.+.29*vein);
    float veins=pow(.5+.5*cos(42.*(leaf.x-.48*abs(leaf.y-.5)+.081*leaf.x*leaf.x)),6.);
    diffuseColor.rgb*=1.-.205*smoothstep(.275,.49,abs(leaf.y-.5));
    float mottling=texture2D(normalMap,leaf*.35).r;
    diffuseColor.rgb*=.738+.175*veins+.384*mottling;
    diffuseColor.rgb*=mix(vec3(.78,.96,.84),vec3(1.16,1.01,.75),leafLight);
  `,
      );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      // Espalhamento da luz quente nas folhas mais altas.
      vec3 sun=mat3(viewMatrix)*normalize(vec3(-.74,.18,-.67));
      float rim=pow(max(dot(-normalize(vViewPosition),sun),0.),3.);
      outgoingLight+=diffuseColor.rgb*vec3(1.26,.87,.22)*(.18+.87*rim)*max(0.,-dot(normal,sun))*leafLight;
      #include <opaque_fragment>`,
    );
  };
  const dummy = new T.Object3D();
  function place(mesh, index, x, y, z, sx, sy, sz, color) {
    dummy.position.set(x, y, z);
    dummy.scale.set(sx, sy, sz);
    dummy.rotation.y = random() * 6.28;
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
    mesh.setColorAt(index, new T.Color(color));
  }
  const palette = [0x647933, 0x516622, 0x788b32, 0x385625, 0x8d9a34];
  const soy = mergeGeometries(leaves);
  const farSoy = mergeGeometries(leaves.slice(-4));
  const plots = [];
  for (const sign of [-1, 1]) {
    for (let start = -54; start < 142; start += 14) {
      if (sign === -1 && ((start < 10 && start > -30) || start > 32)) continue;
      const field = new T.InstancedMesh(soy, greenery, 28 * 12);
      for (let j = 0; j < field.count; j++) {
        const row = Math.floor(j / 28),
          size = 0.86 + random() * 0.55 + 0.1 * Math.sin(start + j * 0.21);
        place(
          field,
          j,
          start + (j % 28) * 0.5 + random() * 0.16,
          -0.248 + 0.038 * Math.sin(j * 1.582 + start),
          sign *
            (4.74 +
              row * 0.64 +
              random() * 0.153 +
              0.07 * Math.sin((start + (j % 28) * 0.5) * 0.708 + row * 0.34)),
          size,
          size,
          size,
          palette[Math.floor(random() * 5)],
        );
      }
      field.receiveShadow = true;
      scene.add(field);
      plots.push({ field, center: start + 7 });
    }
    const furrow = new T.CylinderGeometry(0.455, 0.455, 220, 7, 76).rotateZ(
      Math.PI / 2,
    );
    const vertices = furrow.attributes.position;
    for (let j = 0; j < vertices.count; j++)
      vertices.setY(j, vertices.getY(j) + random() * 0.21);
    furrow.computeVertexNormals();
    const rowMat = new T.MeshStandardMaterial({
      roughness: 0.95,
      normalMap: maps["wear-normal"],
      normalScale: new T.Vector2(0.83, 0.83),
    });
    rowMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        "#include <uv_vertex>",
        `
        #include <uv_vertex>
        vNormalMapUv=vec2(position.x*.84+instanceMatrix[3].z,uv.x*1.85);
      `,
      );
      shader.vertexShader = shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
        #include <begin_vertex>
        float row=instanceMatrix[3].z;
        vec3 fieldPoint=(instanceMatrix*vec4(position,1.)).xyz;
        float clearYard=1.-smoothstep(13.,16.,abs(fieldPoint.x+2.));
        transformed.y-=clearYard*(1.-smoothstep(13.,15.,abs(row)));
        transformed.y+=.103*sin(position.x*1.17+row*17.)+.059*sin(position.x*1.97-row*.67);
      `,
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
        #include <color_fragment>
        float grain=texture2D(normalMap,vNormalMapUv).r;
        float plot=texture2D(normalMap,vNormalMapUv*.074).g;
        diffuseColor.rgb*=clamp(.65+(grain-.5)*2.1+(plot-.5)*1.43,.19,1.52);
      `,
      );
    };
    const rows = new T.InstancedMesh(furrow, rowMat, 80);
    for (let i = 0; i < 80; i++) {
      rows.setMatrixAt(
        i,
        new T.Matrix4().makeTranslation(
          40,
          -0.24,
          sign * ((sign < 0 ? 37 : 16.5) + i * 0.91),
        ),
      );
      rows.setColorAt(i, new T.Color(palette[i % 5]));
    }
    scene.add(rows);
    // A lavoura continua atrás da área de manobra e além dos galpões.
    if (sign < 0) {
      const back = new T.InstancedMesh(furrow, rows.material, 34);
      for (let i = 0; i < back.count; i++) {
        const matrix = new T.Matrix4().makeScale(0.49, 1, 1);
        matrix.setPosition(-29, -0.22, -(6.2 + i * 0.92));
        back.setMatrixAt(i, matrix);
        back.setColorAt(i, new T.Color(palette[(i + 1) % 5]));
      }
      scene.add(back);
      // Pontas de folhas acima das fileiras longas. Série independente
      // para conservar as posições já definidas para as árvores.
      const rng = randomStream(366);
      const tufts = new T.InstancedMesh(
        mergeGeometries(leaves.slice(-3)),
        greenery,
        4580,
      );
      for (let j = 0; j < tufts.count; j++) {
        const size = 0.75 + rng() * 0.57;
        dummy.position.set(
          -45 + rng() * 58,
          -0.333 - rng() * 0.15,
          -6.2 - (j % 34) * 0.92 + (rng() - 0.5) * 0.5,
        );
        if (dummy.position.x > -17 && dummy.position.z > -14)
          dummy.position.x -= 30;
        dummy.scale.set(1.57, size, 1.57);
        dummy.rotation.y = rng() * 6.283;
        dummy.updateMatrix();
        tufts.setMatrixAt(j, dummy.matrix);
        tufts.setColorAt(j, new T.Color(palette[Math.floor(rng() * 5)]));
      }
      scene.add(tufts);
    }
    if (sign === 1) {
      const front = new T.InstancedMesh(farSoy, greenery, 2500);
      for (let i = 0; i < front.count; i++)
        place(
          front,
          i,
          random() * 132 - 19,
          -0.28,
          12 + random() * 5.8,
          1.54,
          1.25,
          1.54,
          palette[i % 5],
        );
      scene.add(front);
    }
  }
  // Quebra-ventos ao longe.
  const { map, geometry: crown } = canopy();
  const leavesMat = new T.MeshLambertMaterial({
    map,
    side: T.DoubleSide,
    alphaTest: 0.36,
  });
  leavesMat.onBeforeCompile = (shader) => {
    shader.uniforms.breeze = wind;
    shader.vertexShader =
      "varying float lightness;uniform float breeze;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      lightness=.56+.32*position.y+.11*sin(instanceMatrix[3].x*1.32);
      transformed.x+=.023*position.y*sin(breeze*.82+instanceMatrix[3].z+position.y);
    `,
      );
    shader.fragmentShader =
      "varying float lightness;\n" +
      shader.fragmentShader
        .replace(
          "#include <normal_fragment_begin>",
          `
        #include <normal_fragment_begin>
        normal*=faceDirection;
      `,
        )
        .replace(
          "#include <color_fragment>",
          `
        #include <color_fragment>
        diffuseColor.rgb*=lightness;
      `,
        );
  };
  const count = 221;
  const trees = new T.InstancedMesh(crown, leavesMat, count * 15);
  const stems = [new T.CylinderGeometry(0.039, 0.137, 1, 7)];
  for (let i = 0; i < 5; i++) {
    const limb = new T.CylinderGeometry(0.012, 0.041, 0.572, 5);
    limb
      .translate(0, 0.286, 0)
      .rotateZ(0.712)
      .rotateY(i * 2.396)
      .translate(0, i * 0.067 - 0.084, 0);
    stems.push(limb);
  }
  const trunks = new T.InstancedMesh(
    mergeGeometries(stems),
    new T.MeshLambertMaterial({ color: 0x3e3021 }),
    count,
  );
  for (let i = 0; i < count; i++) {
    const x =
      i < 165
        ? random() * 204 - 58
        : i % 2
          ? -58 + random() * 14
          : 142 + random() * 20;
    const z =
      i < 165
        ? (i % 3 ? -1 : 1) * (38 + random() * 19)
        : (i % 3 ? 1 : -1) * (5 + random() * 31);
    const tall = i % 7 === 0;
    const height = (2.6 + random() * 4.35) * (tall ? 1.32 : 1);
    const width = tall ? 0.61 : 0.92 + 0.24 * Math.cos(i * 39);
    place(
      trunks,
      i,
      x,
      height * 0.287 - 0.1,
      z,
      width * height * 0.26,
      height * 0.602,
      width * height * 0.26,
      0x897a6c,
    );
    for (let k = 0; k < 15; k++) {
      const theta = random() * 6.283,
        r = Math.sqrt(random()) * height * 0.316 * width;
      const size = (0.481 + random() * 0.781) * height * 0.197;
      place(
        trees,
        15 * i + k,
        x + r * Math.cos(theta),
        height * (0.536 + random() * 0.421) - r * 0.37,
        z + Math.sin(theta) * r,
        size * width,
        size * (0.79 + random() * 0.53),
        size * width,
        palette[(i + k) % 4],
      );
    }
  }
  // Cinturões de mata entre a última lavoura e os morros.
  const forest = new T.InstancedMesh(crown, leavesMat, 1060);
  for (let i = 0; i < forest.count; i++) {
    const base = i % 2 ? -1 : 1;
    const x = verge() * 221 - 68,
      z = base * (64 + verge() * 17);
    const h = 0.741 + verge() * 2.63 + 0.81 * Math.sin(0.31 * x + 1.76);
    place(forest, i, x, h * 0.71, z, h * 0.694, h, h * 0.735, 0x344629);
  }
  scene.add(trees, trunks, forest);
  return (camera, t, x, clock) => {
    for (const { field, center } of plots) {
      const distance = Math.abs(camera.position.x - center);
      field.visible = distance < 65;
      field.geometry = distance < 27 ? soy : farSoy;
    }
    light(camera, t, x);
    wind.value = clock * 1.35 + t * 100;
  };
}
