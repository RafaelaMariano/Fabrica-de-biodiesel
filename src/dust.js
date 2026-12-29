import * as T from "three";

// Poeira em espaço 3D junto à carga, à moega e às rodas traseiras.
export function dustCloud(scene, random) {
  const geometry = new T.BufferGeometry();
  const count = 190,
    positions = new T.BufferAttribute(new Float32Array(count * 3), 3);
  geometry.setAttribute("position", positions);
  const seeds = Array.from({ length: count }, () => [
    random(),
    random(),
    random(),
    random(),
  ]);
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { strength: { value: 0 } },
    vertexShader: `varying float opacity;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        opacity=smoothstep(.0,1.,position.y)*(1.-smoothstep(1.7,4.2,position.y));
        gl_PointSize=clamp(440./max(.1,-p.z),2.,89.);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `varying float opacity; uniform float strength;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(1.32,.79,.34,strength*opacity*pow(max(0.,1.-r*r),3.));
      }`,
  });
  const dust = new T.Points(geometry, material);
  dust.frustumCulled = false;
  scene.add(dust);
  return (t, clock, x, height) => {
    const ramp = T.MathUtils.smoothstep;
    const loading = t < 0.2,
      dumping = t > 0.64;
    const amount = loading
      ? 1 - ramp(t, 0.16, 0.2)
      : dumping
        ? ramp(t, 0.653, 0.694) * (1 - ramp(t, 0.765, 0.81))
        : ramp(t, 0.21, 0.33) * (1 - ramp(t, 0.52, 0.64));
    dust.visible = amount > 0;
    if (!dust.visible) return;
    material.uniforms.strength.value =
      amount * (loading ? 0.021 : dumping ? 0.031 : 0.018);
    for (let i = 0; i < count; i++) {
      const [a, b, c, d] = seeds[i];
      const p = (a + clock * (0.21 + d * 0.16) + t * 7) % 1;
      const drift = Math.sin(c * 6.283) * p;
      if (loading)
        positions.setXYZ(
          i,
          -2 + 2 * drift,
          height + p * (1 + b),
          (b - 0.5) * (1 + 3 * p),
        );
      else if (dumping)
        positions.setXYZ(
          i,
          69 - p * 2 + drift,
          p * (0.6 + d),
          (c - 0.5) * (2 + 2 * p),
        );
      else
        positions.setXYZ(
          i,
          x - 6.9 - p * 11,
          p * (1.4 + b),
          (b - 0.5) * (3 + 3 * p),
        );
    }
    positions.needsUpdate = true;
  };
}
