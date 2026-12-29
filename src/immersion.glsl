// A lâmina junto à lente refrata o próprio framebuffer da câmera.
uniform sampler2D panorama;
uniform float drain, seconds;

float ripples(vec2 p,float phase){
  float r=length(p*vec2(1.,1.38));
  return .012*sin(34.*r-phase*1.8)*exp(-3.4*r)
    +.009*sin(11.*p.x+phase*.45+sin(p.y*9.))
    +.005*cos(19.*p.y-6.*p.x+phase*.67)
    +.002*sin(29.*p.x+23.*p.y+phase);
}

vec3 immerse(vec3 sceneColor,out float paper){
  float phase=drain*32.+seconds*1.23;
  float spread=smoothstep(.415,.601,drain);
  float rise=smoothstep(.544,.777,drain);
  float aspect=pixel.y/pixel.x;
  float x=(st.x-.5)*aspect;
  float width=.003+spread*(aspect*.62+.12);
  float thickness=.144*spread+1.10*rise;
  vec2 p=vec2(x,st.y-thickness);
  float wave=ripples(p,phase);
  float height=thickness+wave*spread-.125*spread*pow(abs(x)/width,2.)*(1.-rise);
  float inside=height-st.y-.15*spread*pow(abs(x)/width,6.)*(1.-rise);
  paper=smoothstep(.779,.882,drain+.012*sin(phase+wave*32.)-.014*st.y);
  if(inside<0.)return sceneColor;

  // Normal da superfície, menisco e refração no biodiesel.
  float rim=exp(-inside*64.);
  vec2 slope=(vec2(ripples(p+vec2(.002,0.),phase),ripples(p+vec2(0.,.002),phase))-wave)*500.;
  vec3 n=normalize(vec3(-slope*.83+vec2(.09*sin(6.*x+phase),rim*2.6),1.));
  vec3 eye=normalize(vec3(x,st.y-.5,-1.56));
  vec3 bent=refract(eye,n,1./1.46);
  vec2 shift=(bent.xy-eye.xy)*vec2(1./aspect,1.);
  vec3 through=texture2D(frame,clamp(st+shift*.22,.001,.999)).rgb;
  vec3 ray=reflect(eye,n);
  vec2 uv=vec2(atan(ray.z,ray.x)/6.283185+.366,asin(ray.y)/3.141593+.52);
  vec3 sky=min(vec3(15.),(exp2(texture2D(panorama,uv,1.).rgb*12.)-1.)*.0625);
  float fresnel=.042+.958*pow(1.-clamp(dot(-eye,n),0.,1.),5.);
  float depthOil=.18+2.55*min(inside,.74)+rise*.81;
  vec3 transmission=exp(-depthOil*vec3(.54,1.31,4.28));
  float glint=pow(max(0.,dot(ray,normalize(vec3(-.41,.31,1.)))),28.);
  vec3 bulk=vec3(.765,.306,.014)*(.61+.39*n.z+.23*sin(14.*ray.y+phase*.41));
  vec3 oil=mix(bulk,through,transmission)+sky*vec3(1.,.835,.46)*(fresnel+.024)+vec3(1.,.74,.32)*(glint*.73+rim*.69);
  return mix(sceneColor,oil,smoothstep(0.,pixel.y*2.,inside));
}
