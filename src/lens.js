import immersion from "./immersion.glsl?raw";
import * as T from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

// Uma única passagem para evitar cadeias de render targets em tela cheia.
export function lens(renderer, camera, panorama) {
  const hdr = renderer.extensions.has("EXT_color_buffer_float");
  const target = new T.WebGLRenderTarget(1, 1, {
    type: hdr ? T.HalfFloatType : T.UnsignedByteType,
    depthTexture: new T.DepthTexture(1, 1),
    samples:
      innerWidth < 800 ? 0 : Math.min(2, renderer.capabilities.maxSamples),
  });
  const pixel = new T.Vector2();
  const uniforms = {
    panorama: { value: panorama },
    drain: { value: 0 },
    seconds: { value: 0 },
    frame: { value: target.texture },
    depth: { value: target.depthTexture },
    pixel: { value: pixel },
    focus: { value: 22 },
    aperture: { value: 1 },
    toWorld: { value: new T.Matrix4() },
    eyeHeight: { value: 0 },
    clipPlanes: { value: new T.Vector2(camera.near, camera.far) },
  };
  const pass = new FullScreenQuad(
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      depthTest: false,
      vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
    uniform sampler2D frame,depth;
    uniform vec2 pixel,clipPlanes;
    uniform float focus,aperture,eyeHeight;
    uniform mat4 toWorld;
    varying vec2 st;
    ${immersion}
    float meters(vec2 p){
      float z=texture2D(depth,p).r;
      return clipPlanes.x*clipPlanes.y/(clipPlanes.y-z*(clipPlanes.y-clipPlanes.x));
    }
    void main(){
      vec3 center=texture2D(frame,st).rgb;
      float z=meters(st);
      // Círculo de confusão em pixels relativos à altura da imagem.
      float coc=clamp(abs(focus-z)/max(z,.15)*aperture/(pixel.y*800.),0.,3.45);
      vec3 color=center,halo=vec3(0.);
      float weight=1.,occlusion=0.;
      float radius=clamp(.198/(z*pixel.y),2.,15.);
      for(int k=0;k<10;k++){
        float i=float(k)+.5;
        vec2 axis=vec2(cos(i*2.39996),sin(i*2.39996))*pixel*sqrt(i*.1);
        // Oclusão local com rejeição das bordas entre planos distantes.
        float delta=z-meters(st+axis*radius);
        float falloff=1.-smoothstep(.13,.63,delta);
        occlusion+=smoothstep(.002*z,.009*z,delta)*falloff*(1.25-.058*i);
        vec2 q=st+axis*max(1.2,coc);
        float w=smoothstep(z*.91,z*.982,meters(q));
        color+=texture2D(frame,q).rgb*w;
        weight+=w;
        vec3 light=texture2D(frame,st+axis*clamp(.015/pixel.y,6.,19.)).rgb;
        halo+=max(vec3(0.),light-1.08)/(1.+light*.245)*(1.-.064*i);
      }
      color/=weight;
      vec3 detail=clamp(center-color,vec3(-.09),vec3(.09));
      color=mix(min(center,1.6*color+.16)+detail*.085,color,smoothstep(.35,1.64,coc));
      color=max(vec3(0.),color*(1.-min(.48,occlusion*.109))+halo*vec3(.0097,.0088,.0078));
      // Névoa baixa no contraluz, calculada pela distância, altura e
      // direção do sol. A cor do céu já vem do panorama HDR.
      vec3 sight=(toWorld*vec4(2.*st-1.,1.,1.)).xyz;
      vec3 dir=normalize(sight);
      float metersAway=z*length(sight);
      float elevation=eyeHeight+sight.y*z;
      float haze=exp(-.143*max(elevation,0.));
      float forward=pow(max(dot(dir,normalize(vec3(-.74,.16,-.67))),0.),14.);
      float strength=(1.-exp(-.0054*max(0.,metersAway-21.)))*(.32+.51*haze);
      strength*=1.-smoothstep(230.,355.,metersAway);
      vec3 air=mix(vec3(.541,.428,.318),vec3(1.28,.581,.214),forward);
      color=mix(color,air,strength);
      color+=vec3(.066,.028,.009)*forward*smoothstep(9.,56.,metersAway);
      vec2 edge=st-.5;
      color*=1.-.346*dot(edge,edge)-.28*pow(dot(edge,edge),2.);
      float luma=dot(color,vec3(.2126,.7152,.0722));
      color=mix(vec3(luma),color,.94);
      color*=mix(vec3(.764,.984,1.165),vec3(1.057,1.012,.947),smoothstep(.06,.86,luma));
      color*=.954+.117*smoothstep(.039,.35,luma);
      float paper=0.;
      if(drain>.415)color=immerse(color,paper);
      gl_FragColor=vec4(max(color,vec3(0.)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
      gl_FragColor.rgb+=(grain-.5)*.012;
      gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(245.,243.,236.)/255.,paper);
    }`,
    }),
  );
  return {
    resize() {
      renderer.getDrawingBufferSize(pixel);
      target.setSize(pixel.x, pixel.y);
      pixel.set(1 / pixel.x, 1 / pixel.y);
    },
    render(scene, distance, t, progress, clock) {
      if (!hdr && progress <= 0.415) return renderer.render(scene, camera);
      uniforms.drain.value = progress;
      uniforms.seconds.value = clock;
      camera.updateMatrixWorld();
      uniforms.toWorld.value
        .copy(camera.matrixWorld)
        .setPosition(0, 0, 0)
        .multiply(camera.projectionMatrixInverse);
      uniforms.eyeHeight.value = camera.position.y;
      uniforms.focus.value = distance;
      uniforms.aperture.value =
        (1.43 + T.MathUtils.smoothstep(t, 0.67, 0.94) * 1.17) *
        Math.pow(
          Math.tan(Math.PI / 9) / Math.tan((camera.fov * Math.PI) / 360),
          1.34,
        );
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      pass.render(renderer);
    },
  };
}
