import * as T from "three";

export async function textures(base) {
  const loader = new T.TextureLoader();
  const names = [
    "sunset-log",
    "wear-normal",
    "wear-orm",
    "asphalt_diff",
    "asphalt_arm",
    "asphalt_nor_gl",
  ];
  const result = {};
  await Promise.all(
    names.map(async (name) => {
      const map = await loader.loadAsync(base + name + ".webp");
      map.wrapS = map.wrapT = T.RepeatWrapping;
      map.anisotropy = 4;
      if (name === "asphalt_diff") map.colorSpace = T.SRGBColorSpace;
      result[name] = map;
    }),
  );
  return result;
}

// Cor base, metal exposto, rugosidade máxima e intensidade do microrrelevo.
const finishes = {
  Concreto: [0xa19b90, 0, 0.985, 1.07],
  Marfim: [0xeeeae1, 0.04, 0.322, 0.048],
  "Para-brisa": [0x08212a, 0, 0.145, 0.013],
  Vidro: [0x13252b, 0.24, 0.17, 0.04],
  Petróleo: [0x086966, 0.076, 0.559, 0.145],
  Nervuras: [0x176360, 0.12, 0.705, 0.163],
  Pneu: [0x191c1f, 0.0, 1, 0.47],
  Chassi: [0x303439, 0.58, 0.68, 0.46],
  Grade: [0x0f1519, 0.085, 0.764, 0.235],
  Alumínio: [0xbfc1bd, 0.93, 0.51, 0.28],
  Cromado: [0xd2d4d0, 1, 0.26, 0.085],
  Zinco: [0xb3b9b8, 0.815, 0.69, 0.38],
  Segurança: [0xdb9839, 0.25, 0.62, 0.4],
};
export function finishModels(scene, maps) {
  const cache = new Map();
  scene.traverse((mesh) => {
    if (!mesh.isMesh) return;
    mesh.castShadow = mesh.receiveShadow = true;
    const src = mesh.material,
      name = src.name;
    if (!finishes[name]) {
      if (name === "Farol") src.emissiveIntensity = 2.67;
      return;
    }
    if (cache.has(src)) {
      mesh.material = cache.get(src);
      return;
    }
    const [color, metalness, roughness, intensity] = finishes[name];
    const paint = ["Petróleo", "Marfim", "Nervuras"].includes(name);
    const mat = new T.MeshPhysicalMaterial({
      name,
      color,
      metalness,
      roughness,
      normalMap: maps["wear-normal"],
      normalScale: new T.Vector2(intensity, intensity),
      roughnessMap: maps["wear-orm"],
      aoMap: maps["wear-orm"],
      aoMapIntensity: 1.25,
      metalnessMap: maps["wear-orm"],
      clearcoat:
        name === "Nervuras" ? 0.09 : paint ? 0.43 : name === "Vidro" ? 0.95 : 0,
      clearcoatRoughness: name === "Vidro" ? 0.07 : 0.24,
    });
    if (name === "Vidro") {
      mat.ior = 1.53;
      mat.envMapIntensity = 1.62;
    }
    if (name === "Para-brisa") {
      mat.transparent = true;
      mat.opacity = 0.53;
      mat.depthWrite = false;
      mat.ior = 1.52;
      mat.envMapIntensity = 1.32;
      mat.side = T.DoubleSide;
      mat.forceSinglePass = true;
      mesh.castShadow = false;
    }
    cache.set(src, mat);
    mesh.material = mat;
    const zinc = name === "Zinco";
    const glazing = name === "Para-brisa";
    mat.customProgramCacheKey = () => name;
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader =
        "varying vec3 localPoint; varying float heightM;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
     #include <begin_vertex>
     localPoint=position;
     heightM=(modelMatrix*vec4(position,1.)).y;
    `,
        );
      shader.fragmentShader =
        "varying vec3 localPoint; varying float heightM;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `
      #include <color_fragment>
      vec3 wear=texture2D(roughnessMap,vRoughnessMapUv).rgb;
      float dust=(1.-smoothstep(.18,2.1,heightM))*smoothstep(.35,.94,wear.g);
      diffuseColor.rgb *= clamp(1.225-.345*wear.g,.65,1.1);
      ${
        paint || zinc || name === "Alumínio"
          ? `
        // Marcas verticais de chuva e poeira acumulada nas chapas.
        vec2 wallUV=vec2(localPoint.x+.73*localPoint.z,localPoint.y);
        float streak=texture2D(roughnessMap,wallUV*vec2(1.92,.128)).g;
        float stain=texture2D(roughnessMap,wallUV*.224).g;
        float dirt=smoothstep(.58,.94,streak*.58+stain*.42);
        diffuseColor.rgb*=1.-vec3(.149,.182,.211)*dirt;
      `
          : ""
      }
      ${
        name === "Pneu"
          ? `
        float radius=length(localPoint.xy);
        float ring=smoothstep(.323,.401,radius)*(1.-smoothstep(.449,.509,radius));
        diffuseColor.rgb*=.888+.36*ring;
        diffuseColor.rgb*=1.-.24*(1.-smoothstep(.278,.34,radius));
        float bands=sin(339.*radius)*.062*ring;
        diffuseColor.rgb*=1.+bands*(1.-smoothstep(.003,.014,fwidth(radius)));
      `
          : ""
      }
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.126,.089,.054),dust*${name === "Pneu" ? "0.09" : "0.068"});
      ${
        name === "Petróleo"
          ? `
        float ribDist=abs(fract(localPoint.x+.5)-.5);
        diffuseColor.rgb*=.58+.42*smoothstep(.026,.155,ribDist);
        float seam=abs(fract((localPoint.y-.47)/.224+.5)-.5);
        diffuseColor.rgb*=.74+.26*smoothstep(.08,.35,seam);
        diffuseColor.rgb*=.68+.32*smoothstep(0.,.27,abs(localPoint.y-1.833));
        diffuseColor.rgb*=.62+.38*smoothstep(0.,.48,localPoint.y);
      `
          : ""
      }
      ${
        name === "Vidro"
          ? `
        diffuseColor.rgb*=.45+.55*smoothstep(2.26,3.17,heightM);
      `
          : ""
      }
    `,
        );
      if (paint) {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          `
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+.11*dust+.058*dirt,.176,.89);
        diffuseColor.rgb*=.81+.19*smoothstep(.024,.6,heightM);
        ${
          name === "Marfim"
            ? `
          // Respingos no arco da roda, sem cobrir o verniz da porta.
          float skirt=1.-smoothstep(.574,.967,length(localPoint.xy-vec2(6.12,.525)));
          diffuseColor.rgb*=1.-skirt*.27*wear.g;
        `
            : `
          float chip=smoothstep(.825,.92,wear.g)*smoothstep(.66,.91,streak);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.23,.19),.26*chip);
        `
        }
      `,
        );
      }
      if (glazing) {
        shader.uniforms.horizonMap = { value: maps["sunset-log"] };
        shader.fragmentShader =
          "uniform sampler2D horizonMap;\n" +
          shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
          vec3 eyeDir=normalize(vViewPosition);
          float grazing=pow(1.-clamp(dot(eyeDir,normal),0.,1.),4.);
          vec3 reflected=transformDirectionByInverseViewMatrix(reflect(-eyeDir,normal),viewMatrix);
          // Reflexo do horizonte no vidro, preservando o detalhe do HDR
          // sem exigir uma segunda passagem da cena por janela.
          vec3 direction=normalize(reflected+vec3(0.,.09*(heightM-2.66)+.046,0.));
          vec2 coords=vec2(atan(direction.z,direction.x)/6.2831853+.984,asin(direction.y)/3.14159265+.484);
          vec3 glassRadiance=(exp2(texture2D(horizonMap,coords,.8).rgb*12.)-1.)*.0625;
          float skyBand=smoothstep(-.09,.14,direction.y);
          float strip=smoothstep(3.016,3.225,heightM);
          outgoingLight+=(mix(vec3(.006,.009,.014),vec3(.055,.095,.145),skyBand)
            +min(glassRadiance,vec3(3.))*vec3(.076,.091,.102))*(1.-strip*.57);
          diffuseColor.a=.627+grazing*.19+strip*.164;
          #include <opaque_fragment>`,
          );
      }
      if (name === "Nervuras")
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
      outgoingLight=outgoingLight/(1.+outgoingLight*2.8);
      #include <opaque_fragment>
    `,
        );
      if (name === "Vidro")
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
      vec3 reflected=transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float horizon=smoothstep(-.25,.12,reflected.y+.07*(heightM-2.4));
      outgoingLight+=mix(vec3(.002,.005,.009),vec3(.068,.113,.143),horizon);
      #include <opaque_fragment>
    `,
        );
      if (zinc)
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <normal_fragment_maps>",
          `
      #include <normal_fragment_maps>
      float band=floor(localPoint.y/.75);
      float sector=floor(atan(localPoint.x,localPoint.z)*3.1831+.5*mod(band,2.));
      float variation=fract(sin(dot(vec2(band,sector),vec2(63.32,10.85)))*1613.);
      float seam=abs(fract(localPoint.y/.75+.5)-.5);
      float phase=localPoint.y*52.;
      float visibility=1.-smoothstep(.9,3.,fwidth(phase));
      normal=normalize(normal+mat3(viewMatrix)*vec3(0.,(.115+.04*variation)*sin(phase)*visibility,0.));
      diffuseColor.rgb*=(.83+.17*cos(phase)*visibility)*(.41+.59*smoothstep(0.,4.,heightM));
      diffuseColor.rgb*=.75+.25*smoothstep(.02,.14,seam);
      float drainage=texture2D(roughnessMap,wallUV*vec2(2.57,.038)).g;
      roughnessFactor=clamp(roughnessFactor+.082*variation+.128*dirt+.26*(drainage-.67),.36,.76);
      float base=1.-smoothstep(.15,1.36,heightM);
      diffuseColor.rgb*=1.-base*vec3(.37,.445,.481);
      diffuseColor.rgb*=.951+.095*drainage;
      diffuseColor.rgb*=vec3(.88,.9,.92)+variation*.19;
    `,
        );
    };
  });
}

// O mesmo HDR ilumina o céu e os reflexos pré-filtrados.
export function sunlight(scene, renderer, texture) {
  const sky = new T.Mesh(
    new T.SphereGeometry(420, 40, 18),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { panorama: { value: texture } },
      vertexShader: `varying vec3 ray; void main(){
     ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
      fragmentShader: `uniform sampler2D panorama; varying vec3 ray;
   void main(){
     vec3 d=normalize(ray);
     vec2 uv=vec2(atan(d.z,d.x)/6.2831853+.984,asin(d.y)/3.14159265+.484);
     vec3 hdr=(exp2(texture2D(panorama,uv).rgb*12.)-1.)*.0625;
     // Limita a energia solar no PMREM, pois há uma fonte direcional separada.
     float radius=length(d-normalize(vec3(-.74,.16,-.67)));
     vec3 sky=min(hdr,vec3(52.))*vec3(.202,.126,.099);
     sky=mix(sky,sky*vec3(.51,.82,1.535),smoothstep(.11,.305,d.y));
     sky/=1.+sky*.245;
     vec3 sun=vec3(1.,.542,.213)*(.073/(.037+radius*radius*21.)+14.*(1.-smoothstep(.0058,.0089,radius)));
     sky=mix(vec3(.925,.46,.207),sky,smoothstep(-.03,.16,d.y));
     vec3 ground=mix(vec3(.036,.045,.034),vec3(.143,.135,.105),smoothstep(-.8,0.,d.y));
     gl_FragColor=vec4(mix(ground,sky+sun,smoothstep(-.15,-.008,d.y)),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`,
    }),
  );
  scene.add(sky);
  const env = new T.Scene();
  env.add(sky.clone());
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(env, 0.003, 0.1, 500, {
    size: 256,
  }).texture;
  pmrem.dispose();
  scene.environmentIntensity = 0.98;
  scene.fog = new T.FogExp2(0xdba367, 0.0057);
  const key = new T.DirectionalLight(0xffcf89, 4.5);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(innerWidth < 800 ? 1024 : 2048);
  Object.assign(key.shadow.camera, {
    left: -21,
    right: 21,
    top: 21,
    bottom: -21,
    near: 1,
    far: 111,
  });
  key.shadow.normalBias = 0.015;
  key.shadow.bias = -0.00013;
  key.shadow.radius = 2.55;
  key.shadow.camera.updateProjectionMatrix();
  const fill = new T.DirectionalLight(0xbcdffa, 0.844);
  fill.position.set(4, 6, 7);
  const edge = new T.DirectionalLight(0xffdfbc, 1.45);
  edge.position.set(9, 4, -4);
  scene.add(
    key,
    key.target,
    fill,
    edge,
    new T.HemisphereLight(0xb7d9fa, 0x5a432d, 0.52),
  );
  const direction = new T.Vector3(-0.74, 0.18, -0.67).normalize();
  return (camera, t, x) => {
    sky.position.copy(camera.position);
    key.target.position.set(x - 4, 1, 0);
    key.position.copy(key.target.position).addScaledVector(direction, 53);
    key.intensity = 6.15 - 0.96 * T.MathUtils.smoothstep(t, 0.42, 0.91);
  };
}
