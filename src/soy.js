import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Da câmera para o horizonte. Quanto mais longe, menos folhas e subdivisões.
const detailLevels = [
  { firstNode: 0, steps: 4, cols: 2 },
  { firstNode: 2, steps: 2, cols: 2 },
  { firstNode: 4, steps: 1, cols: 1 },
];

// Os três níveis compartilham nós, orientação e posição das folhas superiores.
export function soybean(seed, lod) {
  const { firstNode, steps, cols } = detailLevels[lod];
  const parts = [];
  // A mesma semente mantém a planta estável durante a troca de detalhe.
  const vary = (n) => 0.5 + 0.5 * Math.sin(seed * 13.43 + n * 53.17);
  const axis = new T.Vector3(
    0.14 * (vary(8) - 0.5),
    0.66,
    0.18 * (vary(4) - 0.5),
  );
  function stem(a, b, r) {
    const d = b.clone().sub(a),
      center = a.clone().lerp(b, 0.5);
    const g = new T.CylinderGeometry(r * 0.7, r, d.length(), 4, 1, true);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        d.normalize(),
      ),
    );
    g.translate(...center);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, 0.24 + 0.19 * uv.getY(i), 0.124 + 0.002 * uv.getX(i));
    parts.push(g);
  }
  if (lod < 2) stem(new T.Vector3(), axis, 0.006);
  for (let k = firstNode; k < 6; k++) {
    const a = k * 2.41 + vary(k) * 0.56;
    const base = axis.clone().multiplyScalar(0.27 + k * 0.146);
    const span = 0.115 + 0.068 * vary(20 + k);
    const node = base
      .clone()
      .add(
        new T.Vector3(
          span * Math.cos(a),
          0.065 + 0.06 * vary(k),
          span * Math.sin(a),
        ),
      );
    if (lod < 2) stem(base, node, 0.0038);
    // j = 0 é o folíolo central. Os laterais são menores e se abrem para os lados.
    for (let j = -1; j <= 1; j++) {
      const id = 51 + k * 3 + j,
        length = (0.192 + 0.081 * vary(id)) * (j ? 0.83 : 1);
      const g = new T.PlaneGeometry(1, 1, steps, cols);
      const { position: p, uv } = g.attributes;
      for (let i = 0; i < p.count; i++) {
        const t = uv.getX(i),
          side = 2 * uv.getY(i) - 1;
        const arch = Math.sin(t * Math.PI);
        p.setXYZ(
          i,
          (t - 0.03) * length,
          0.038 * arch +
            t * (vary(id + 22) * 0.147 - 0.089) -
            side * side * 0.024 * arch,
          -side * length * 0.35,
        );
        // O atlas tem quatro faixas. A margem evita amostrar a folha vizinha.
        uv.setXY(
          i,
          0.005 + 0.99 * t,
          (uv.getY(i) * 0.99 + 0.005 + ((id + seed) % 4)) / 4,
        );
      }
      g.rotateX((vary(id + 4) - 0.5) * 1.15);
      g.rotateY(-a - j * (1.28 + vary(k) * 0.23));
      g.translate(...node);
      g.computeVertexNormals();
      parts.push(g);
    }
  }
  return mergeGeometries(parts);
}

// O alfa de soy recorta a folha. O alfa de soy-normal armazena a rugosidade.
export function leafMaterial(maps, wind) {
  const mat = new T.MeshStandardMaterial({
    side: T.DoubleSide,
    map: maps.soy,
    alphaTest: 0.39,
    normalMap: maps["soy-normal"],
    normalScale: new T.Vector2(0.64, 0.64),
  });
  mat.onBeforeCompile = (s) => {
    s.uniforms.breeze = wind;
    s.vertexShader =
      "uniform float breeze; varying float canopy;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `
 #include <begin_vertex>
 vec3 base=instanceMatrix[3].xyz;
 float phase=base.x*.87+base.z*1.52;
 float height=max(position.y,0.);
 canopy=.26+.86*smoothstep(.21,.85,height);
 transformed.x+=height*height*.043*sin(phase+breeze);
 transformed.z+=height*.029*sin(phase*.74+breeze*.86);
 transformed.y+=.011*height*uv.x*sin(phase*3.+breeze*2.1+position.z*14.);
 `,
      );
    s.fragmentShader =
      "varying float canopy;\n" +
      s.fragmentShader
        .replace(
          "#include <roughnessmap_fragment>",
          `
 float roughnessFactor=texture2D(normalMap,vNormalMapUv).a;
 diffuseColor.rgb*=canopy;
 `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
 vec3 sun=mat3(viewMatrix)*normalize(vec3(-.74,.18,-.67));
 float through=max(0.,-dot(normal,sun));
 float rim=pow(max(0.,dot(-normalize(vViewPosition),sun)),4.);
 outgoingLight+=diffuseColor.rgb*vec3(1.35,1.03,.48)*through*(.28+1.18*rim)*canopy;
 #include <opaque_fragment>`,
        );
  };
  return mat;
}
