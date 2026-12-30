import{b as Ee,e as pt,o as ft,d as dt,c as Ke,h as ne,u as ae,a as Ie,f as Oe,s as mt,m as Re,i as Ce,r as ut,t as ht,j as gt}from"./main-BDZIAAAf.js";import{T as Je,R as vt,S as et,c as be,d as Ae,D as ke,M as R,e as tt,f as Te,B as xt,g as ot,h as wt,F as yt,i as Be,H as bt,V as W,b as B,G as ge,a as E,I as X,j as ye,k as Me,l as pe,m as je,n as K,C as Q,Q as Mt,o as Le,O as Ve,p as St,q as zt,P as nt,r as Pt,s as Ze,t as at,u as Xe,v as _t,w as st,x as He,W as Ct,y as At,z as kt,U as Tt,A as Vt,E as Dt,J as qt,K as It,L as Lt,N as Ut}from"./three.module-CO6YJhIp.js";import{m as Ne,g as Ye,a as rt,b as We,G as jt}from"./GLTFLoader-vyZmwGkX.js";async function Nt(n){const s=new Je,d=["soy","soy-normal","sunset-log","wear-normal","wear-orm","asphalt_diff","asphalt_arm","asphalt_nor_gl"],l={};return await Promise.all(d.map(async h=>{const r=await s.loadAsync(n+h+".webp");r.wrapS=r.wrapT=vt,r.anisotropy=4,(h==="soy"||h==="asphalt_diff")&&(r.colorSpace=et),l[h]=r})),l}function Ge(n,s){const d=new Map;n.traverse(l=>{if(!l.isMesh)return;l.castShadow=l.receiveShadow=!0;const h=l.material,r=h.name;if(!Ee[r]){r==="Farol"&&(h.emissiveIntensity=2.67);return}if(d.has(h)){l.material=d.get(h);return}const[o,c,f,t]=Ee[r],p=["Petróleo","Marfim","Nervuras"].includes(r),i=new be({name:r,color:o,metalness:c,roughness:f,normalMap:s["wear-normal"],normalScale:new Ae(t,t),roughnessMap:s["wear-orm"],aoMap:s["wear-orm"],aoMapIntensity:1.25,metalnessMap:s["wear-orm"],clearcoat:r==="Nervuras"?.09:p?.43:r==="Vidro"?.95:0,clearcoatRoughness:r==="Vidro"?.07:.24});r==="Vidro"&&(i.ior=1.53,i.envMapIntensity=1.62),r==="Para-brisa"&&(i.transparent=!0,i.opacity=.53,i.depthWrite=!1,i.ior=1.52,i.envMapIntensity=1.32,i.side=ke,i.forceSinglePass=!0,l.castShadow=!1),d.set(h,i),l.material=i;const x=r==="Zinco",v=r==="Para-brisa";i.customProgramCacheKey=()=>r,i.onBeforeCompile=a=>{a.vertexShader=`varying vec3 localPoint; varying float heightM;
`+a.vertexShader.replace("#include <begin_vertex>",`
     #include <begin_vertex>
     localPoint=position;
     heightM=(modelMatrix*vec4(position,1.)).y;
    `),a.fragmentShader=`varying vec3 localPoint; varying float heightM;
`+a.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 wear=texture2D(roughnessMap,vRoughnessMapUv).rgb;
      float dust=(1.-smoothstep(.18,2.1,heightM))*smoothstep(.35,.94,wear.g);
      diffuseColor.rgb *= clamp(1.225-.345*wear.g,.65,1.1);
      ${p||x||r==="Alumínio"?`
        // Marcas verticais de chuva e poeira acumulada nas chapas.
        vec2 wallUV=vec2(localPoint.x+.73*localPoint.z,localPoint.y);
        float streak=texture2D(roughnessMap,wallUV*vec2(1.92,.128)).g;
        float stain=texture2D(roughnessMap,wallUV*.224).g;
        float dirt=smoothstep(.58,.94,streak*.58+stain*.42);
        diffuseColor.rgb*=1.-vec3(.149,.182,.211)*dirt;
      `:""}
      ${r==="Pneu"?`
        float radius=length(localPoint.xy);
        float ring=smoothstep(.323,.401,radius)*(1.-smoothstep(.449,.509,radius));
        diffuseColor.rgb*=.888+.36*ring;
        diffuseColor.rgb*=1.-.24*(1.-smoothstep(.278,.34,radius));
        float bands=sin(339.*radius)*.062*ring;
        diffuseColor.rgb*=1.+bands*(1.-smoothstep(.003,.014,fwidth(radius)));
      `:""}
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.126,.089,.054),dust*${r==="Pneu"?"0.09":"0.068"});
      ${r==="Petróleo"?`
        float ribDist=abs(fract(localPoint.x+.5)-.5);
        diffuseColor.rgb*=.58+.42*smoothstep(.026,.155,ribDist);
        float seam=abs(fract((localPoint.y-.47)/.224+.5)-.5);
        diffuseColor.rgb*=.74+.26*smoothstep(.08,.35,seam);
        diffuseColor.rgb*=.68+.32*smoothstep(0.,.27,abs(localPoint.y-1.833));
        diffuseColor.rgb*=.62+.38*smoothstep(0.,.48,localPoint.y);
      `:""}
      ${r==="Vidro"?`
        diffuseColor.rgb*=.45+.55*smoothstep(2.26,3.17,heightM);
      `:""}
    `),p&&(a.fragmentShader=a.fragmentShader.replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+.11*dust+.058*dirt,.176,.89);
        diffuseColor.rgb*=.81+.19*smoothstep(.024,.6,heightM);
        ${r==="Marfim"?`
          // Respingos no arco da roda, sem cobrir o verniz da porta.
          float skirt=1.-smoothstep(.574,.967,length(localPoint.xy-vec2(6.12,.525)));
          diffuseColor.rgb*=1.-skirt*.27*wear.g;
        `:`
          float chip=smoothstep(.825,.92,wear.g)*smoothstep(.66,.91,streak);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.23,.19),.26*chip);
        `}
      `)),v&&(a.uniforms.horizonMap={value:s["sunset-log"]},a.fragmentShader=`uniform sampler2D horizonMap;
`+a.fragmentShader.replace("#include <opaque_fragment>",`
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
          #include <opaque_fragment>`)),r==="Nervuras"&&(a.fragmentShader=a.fragmentShader.replace("#include <opaque_fragment>",`
      outgoingLight=outgoingLight/(1.+outgoingLight*2.8);
      #include <opaque_fragment>
    `)),r==="Vidro"&&(a.fragmentShader=a.fragmentShader.replace("#include <opaque_fragment>",`
      vec3 reflected=transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float horizon=smoothstep(-.25,.12,reflected.y+.07*(heightM-2.4));
      outgoingLight+=mix(vec3(.002,.005,.009),vec3(.068,.113,.143),horizon);
      #include <opaque_fragment>
    `)),x&&(a.fragmentShader=a.fragmentShader.replace("#include <normal_fragment_maps>",`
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
    `))}})}function Rt(n,s,d){const l=new R(new tt(420,40,18),new Te({side:xt,depthWrite:!1,uniforms:{panorama:{value:d}},vertexShader:`varying vec3 ray; void main(){
     ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:`uniform sampler2D panorama; varying vec3 ray;
   void main(){
     vec3 d=normalize(ray);
     vec2 uv=vec2(atan(d.z,d.x)/6.2831853+.984,asin(d.y)/3.14159265+.484);
     vec3 hdr=(exp2(texture2D(panorama,uv).rgb*12.)-1.)*.0625;
     // Limita a energia solar no PMREM, pois há uma fonte direcional separada.
     float radius=length(d-normalize(vec3(-.74,.16,-.67)));
     vec3 sky=min(hdr,vec3(52.))*vec3(.193,.121,.092);
     sky=mix(sky,sky*vec3(.51,.82,1.535),smoothstep(.11,.305,d.y));
     sky/=1.+sky*.19;
     vec3 sun=vec3(1.,.542,.213)*(.073/(.037+radius*radius*21.)+14.*(1.-smoothstep(.0058,.0089,radius)));
     sky=mix(vec3(.925,.46,.207),sky,smoothstep(-.03,.16,d.y));
     vec3 ground=mix(vec3(.036,.045,.034),vec3(.143,.135,.105),smoothstep(-.8,0.,d.y));
     gl_FragColor=vec4(mix(ground,sky+sun,smoothstep(-.15,-.008,d.y)),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`}));n.add(l);const h=new ot;h.add(l.clone());const r=new wt(s);n.environment=r.fromScene(h,.003,.1,500,{size:256}).texture,r.dispose(),n.environmentIntensity=.98,n.fog=new yt(14726796,.0065);const o=new Be(16766360,4.5);o.castShadow=!0,o.shadow.mapSize.setScalar(innerWidth<800?1024:2048),Object.assign(o.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:1,far:111}),o.shadow.normalBias=.015,o.shadow.bias=-13e-5,o.shadow.radius=2.55,o.shadow.camera.updateProjectionMatrix();const c=new Be(13757183,1.02);c.position.set(4,6,7);const f=new Be(16768956,1.45);f.position.set(9,4,-4),n.add(o,o.target,c,f,new bt(12048890,5915437,.52));const t=new W(-.74,.18,-.67).normalize();return(p,i,x)=>{l.position.copy(p.position),o.target.position.set(x-4,1,0),o.position.copy(o.target.position).addScaledVector(t,53),o.intensity=6.15-.96*B.smoothstep(i,.42,.91)}}const Bt=.34,it=.46,Fe=166,$e=.65,Ft=["Diesel","Tanque","Tanque","Tanque","Tanque"];function Xt(n,s){const d=new ge;n.add(d);const l=new E({color:11710889,metalness:.79,roughness:.31}),h=new E({color:7227700,metalness:.52,roughness:.69}),r=s.asphalt_diff.clone();r.repeat.set(46,1.5);const o=new E({map:r,color:11438439}),c=s.asphalt_nor_gl.clone();c.repeat.copy(r.repeat),o.normalMap=c;const f=new E({color:6837569,roughness:.88,normalMap:s["wear-normal"]}),t=new X(new ye(.23,.14,2.71),f,235);for(let a=0;a<t.count;a++)t.setMatrixAt(a,new Me().makeTranslation(Fe-a*$e,.104,0)),t.setColorAt(a,new pe().setScalar(.81+.18*Math.sin(a*2.7)));d.add(t);const p=[];function i(a,w,z,b,D){const I=new R(new ye(1,b,z).translate(-.5,0,0),D);I.position.set(Fe,w,a),p.push(I),d.add(I)}i(0,.018,5,.05,o);for(const a of[-.8,.8])i(a,.19,.155,.032,h),i(a,.25,.025,.12,h),i(a,.317,.08,.046,l);const x=new X(new ye(.147,.055,.112),l,t.count*4),v=new Me;for(let a=0;a<t.count;a++)for(const[w,z]of[-.934,-.666,.666,.934].entries())x.setMatrixAt(a*4+w,v.makeTranslation(Fe-a*$e,.184,z));d.add(x),d.children.forEach(a=>a.receiveShadow=!0);for(const a of p)a.scale.x=152}function Yt(n,s,d,l){Ge(s,d);const h=new ge,r=[];n.add(h);const o=new je({map:l,alphaTest:.4});for(const[c,f]of Ft.entries()){const t=s.getObjectByName(f).clone();if(t.position.set(c?-16.8-(c-1)*14.8:0,Bt,0),h.add(t),c>0){const x=new R(new K(2.25,2.25),o);x.position.set(0,2.76,1.45),t.add(x)}const p=c===0?6.55:4.55,i=c===0?[-1.56,0,1.56]:[-1.02,1.02];for(const x of[-1,1])for(const v of i){const a=s.getObjectByName("Eixo").clone();a.position.set(x*p+v,it,0),t.add(a),r.push(a)}}return{train:h,axles:r}}function Wt(n,s,d,l){Xt(n,d);const{train:h,axles:r}=Yt(n,s,d,l);return o=>{h.position.x=pt+o;for(const c of r)c.rotation.z=-o/it}}const Gt=[{firstNode:0,steps:4,cols:2},{firstNode:2,steps:2,cols:2},{firstNode:4,steps:1,cols:1}];function Et(n,s){const{firstNode:d,steps:l,cols:h}=Gt[s],r=[],o=t=>.5+.5*Math.sin(n*13.43+t*53.17),c=new W(.14*(o(8)-.5),.66,.18*(o(4)-.5));function f(t,p,i){const x=p.clone().sub(t),v=t.clone().lerp(p,.5),a=new Q(i*.7,i,x.length(),4,1,!0);a.applyQuaternion(new Mt().setFromUnitVectors(new W(0,1,0),x.normalize())),a.translate(...v);const w=a.attributes.uv;for(let z=0;z<w.count;z++)w.setXY(z,.24+.19*w.getY(z),.124+.002*w.getX(z));r.push(a)}s<2&&f(new W,c,.006);for(let t=d;t<6;t++){const p=t*2.41+o(t)*.56,i=c.clone().multiplyScalar(.27+t*.146),x=.115+.068*o(20+t),v=i.clone().add(new W(x*Math.cos(p),.065+.06*o(t),x*Math.sin(p)));s<2&&f(i,v,.0038);for(let a=-1;a<=1;a++){const w=51+t*3+a,z=(.192+.081*o(w))*(a?.83:1),b=new K(1,1,l,h),{position:D,uv:I}=b.attributes;for(let A=0;A<D.count;A++){const k=I.getX(A),C=2*I.getY(A)-1,L=Math.sin(k*Math.PI);D.setXYZ(A,(k-.03)*z,.038*L+k*(o(w+22)*.147-.089)-C*C*.024*L,-C*z*.35),I.setXY(A,.005+.99*k,(I.getY(A)*.99+.005+(w+n)%4)/4)}b.rotateX((o(w+4)-.5)*1.15),b.rotateY(-p-a*(1.28+o(t)*.23)),b.translate(...v),b.computeVertexNormals(),r.push(b)}}return Ne(r)}function Ot(n,s){const d=new E({side:ke,map:n.soy,alphaTest:.39,normalMap:n["soy-normal"],normalScale:new Ae(.64,.64)});return d.onBeforeCompile=l=>{l.uniforms.breeze=s,l.vertexShader=`uniform float breeze; varying float canopy;
`+l.vertexShader.replace("#include <begin_vertex>",`
 #include <begin_vertex>
 vec3 base=instanceMatrix[3].xyz;
 float phase=base.x*.87+base.z*1.52;
 float height=max(position.y,0.);
 canopy=.26+.86*smoothstep(.21,.85,height);
 transformed.x+=height*height*.043*sin(phase+breeze);
 transformed.z+=height*.029*sin(phase*.74+breeze*.86);
 transformed.y+=.011*height*uv.x*sin(phase*3.+breeze*2.1+position.z*14.);
 `),l.fragmentShader=`varying float canopy;
`+l.fragmentShader.replace("#include <roughnessmap_fragment>",`
 float roughnessFactor=texture2D(normalMap,vNormalMapUv).a;
 diffuseColor.rgb*=canopy;
 `).replace("#include <opaque_fragment>",`
 vec3 sun=mat3(viewMatrix)*normalize(vec3(-.74,.18,-.67));
 float through=max(0.,-dot(normal,sun));
 float rim=pow(max(0.,dot(-normalize(vViewPosition),sun)),4.);
 outgoingLight+=diffuseColor.rgb*vec3(1.35,1.03,.48)*through*(.28+1.18*rim)*canopy;
 #include <opaque_fragment>`)},d}function se(n){return()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296}function Zt(){const n=se(880),s=document.createElement("canvas");s.width=s.height=256;const d=s.getContext("2d");d.lineCap="round";function l(o,c,f,t,p){const i=o+Math.sin(t)*f,x=c-Math.cos(t)*f;if(d.beginPath(),d.moveTo(o,c),d.lineTo(i,x),d.lineWidth=.68+p*.72,d.strokeStyle="#504934",d.stroke(),p>0)for(let v=-1;v<=1;v++)l(i,x,f*(.46+n()*.39),t+.78*v+(n()-.5)*1.1,p-1);else for(let v=0;v<9;v++){const a=Math.floor(104+114*n());d.fillStyle="rgb("+a+","+a+","+a+")",d.beginPath(),d.ellipse(i+21*(n()-.5),x+19*(n()-.5),1.3+n()*1.72,1.8+n()*3.46,n()*3,0,6.283),d.fill()}}for(let o=0;o<11;o++)l(128,142,32+10*n(),o*2.4,3);const h=new St(s),r=[];for(let o=0;o<3;o++){const c=new K(2.71,2.42,4,4),{position:f,normal:t}=c.attributes;for(let p=0;p<f.count;p++){const i=f.getX(p),x=f.getY(p);f.setZ(p,.318-.268*(i*i+x*x)),t.setXYZ(p,i*.65,.88+.45*x,.37)}c.rotateX(.31*(o-1)),c.rotateY(o*Math.PI/3),r.push(c)}return{map:h,geometry:Ne(r)}}function Ht(n,s,d){const l=se(35),h={value:0},r=Rt(n,s,d["sunset-log"]);function o(e,m,g,S,P,u,_=""){const T=new E({color:g,roughness:.96});if(_){const U=O=>{const Z=d["asphalt_"+O].clone();return Z.repeat.set(e/3.4,m/3.4),Z.needsUpdate=!0,Z};T.map=U("diff"),T.roughnessMap=T.aoMap=U("arm"),T.normalMap=U("nor_gl"),T.normalScale.setScalar(_==="road"?.85:.56),_==="road"&&(T.onBeforeCompile=O=>{O.fragmentShader=O.fragmentShader.replace("#include <color_fragment>",`
          #include <color_fragment>
          vec2 p=vMapUv*3.4;
          float side=abs(p.y-3.8);
          float grit=texture2D(roughnessMap,vMapUv*.127).g;
          float track=1.-smoothstep(.06,.51,abs(side-1.01+.047*sin(.24*p.x)));
          diffuseColor.rgb*=.87+.22*grit;
          float dust=smoothstep(2.4,3.85,side)*(.24+.08*sin(1.78*p.x)+.075*sin(9.*side+p.x));
          diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.247*track),vec3(.163,.104,.052),dust*(.85+.46*grit));
         `)})}const M=new R(new K(e,m),T);M.position.set(S,P,u),M.rotation.x=-Math.PI/2,M.receiveShadow=!0,n.add(M)}o(340,320,7823932,40,-.12,0,"soil"),o(260,9.3,14922884,40,-.04,0,"soil"),o(260,7.6,14012872,40,0,0,"road"),o(86,19,13946564,85,-.015,-6,"yard"),o(29,17,14399894,-2,-.021,-5,"yard");for(const e of[-1,1])o(260,.098,12168331,40,.008,e*3.46);const c=se(67),f=[];for(let e=0;e<19;e++){const m=.084+.247*c(),g=new K(.013,m,1,2).translate(0,m*.5,0),S=g.attributes.position,P=.26*c();for(let u=0;u<S.count;u++){const _=S.getY(u)/m;S.setXYZ(u,S.getX(u)*(1-_*.975),S.getY(u),P*_*_)}g.rotateY(6.283*c()),g.translate(.19*(c()-.5),0,.19*(c()-.5)),g.computeVertexNormals(),f.push(g)}const t=new X(Ne(f),new Le({side:ke}),1680),p=new Ve;for(let e=0;e<t.count;e++){let m=-47+184*c();const g=e%3?1:-1;g<0&&(m>-17&&m<13||m>41)&&(m-=98),p.position.set(m,-.057,g*(4.01+c()*.621)),p.rotation.y=c()*6.283,p.scale.setScalar(.42+c()*.725+.194*Math.sin(.783*m)),p.updateMatrix(),t.setMatrixAt(e,p.matrix),t.setColorAt(e,new pe().setHSL(.159+c()*.063,.386,.18+c()*.212))}t.receiveShadow=!0,n.add(t);const i=d["wear-orm"].clone();i.repeat.set(11,2);for(let e=-3;e<4;e++){const m=new K(360,45,260,13);m.rotateX(-Math.PI/2);const g=m.attributes.position;for(let P=0;P<g.count;P++){const u=g.getX(P),_=g.getZ(P);g.setY(P,Math.cos(_*.069)*(6+4*Math.sin(u*.049+e)+2*Math.sin(u*.193+e)+.45*l()+.56*Math.sin(u*.421+_*.178+e)+.39*Math.cos(u*.79+e)+.304*Math.sin(u*1.72-_*.659)))}m.computeVertexNormals();const S=new R(m,new Le({color:e%2?3161905:6251567,map:i}));if(S.position.set(40,-.36,-102-e*9),S.rotation.y=e*.036,n.add(S),e===0||e===2){const P=S.clone();P.rotation.y=Math.PI/2,P.position.set(e===0?190:-96,-1,0),n.add(P)}}for(let e=0;e<30;e++)l();const x=Array.from({length:4},(e,m)=>[0,1,2].map(g=>Et(m,g))),v=Ot(d,h),a=[7444036,5865524,10268487,3630647,8493376],w=new Ve;function z(e,m,g,S,P,u,_,T,M){w.position.set(g,S,P),w.scale.set(u,_,T),w.rotation.y=l()*6.28,w.updateMatrix(),e.setMatrixAt(m,w.matrix),e.setColorAt(m,new pe(M))}const b=[6584627,5334562,7899954,3692069,9280052];x[2][2];const D=[];for(const e of[-1,1]){for(let u=-54;u<142;u+=14)if(!(e===-1&&(u<10&&u>-30||u>32)))for(let _=0;_<4;_++){const T=x[_],M=new X(T[1],v,84);for(let U=0;U<M.count;U++){const O=4*U+(_+Math.floor(U/7))%4,Z=Math.floor(O/28),de=.86+l()*.55+.1*Math.sin(u+U*.21);z(M,U,u+O%28*.5+l()*.32,-.161+.023*Math.sin(U*1.582+u),e*(4.74+Z*.64+l()*.256+.07*Math.sin((u+U%28*.5)*.708+Z*.34)),de*1.08,de*(.87+.085*Math.sin(O*7.3)),de*1.08,a[Math.floor(l()*5)])}M.receiveShadow=!0,n.add(M),D.push({field:M,shapes:T,z:e*8.6,center:u+7})}const m=new Q(.455,.455,220,7,76).rotateZ(Math.PI/2),g=m.attributes.position;for(let u=0;u<g.count;u++)g.setY(u,g.getY(u)+l()*.21);m.computeVertexNormals();const S=new E({roughness:.95,normalMap:d["wear-normal"],normalScale:new Ae(.83,.83)});S.onBeforeCompile=u=>{u.vertexShader=u.vertexShader.replace("#include <uv_vertex>",`
        #include <uv_vertex>
        vNormalMapUv=vec2(position.x*.84+instanceMatrix[3].z,uv.x*1.85);
      `),u.vertexShader=u.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        float row=instanceMatrix[3].z;
        vec3 fieldPoint=(instanceMatrix*vec4(position,1.)).xyz;
        float clearYard=1.-smoothstep(13.,16.,abs(fieldPoint.x+2.));
        transformed.y-=clearYard*(1.-smoothstep(13.,15.,abs(row)));
        transformed.y+=.103*sin(position.x*1.17+row*17.)+.059*sin(position.x*1.97-row*.67);
        transformed.z+=.15*sin(position.x*.53+row*.32)+.07*cos(position.x*1.28+row);
        transformed.y+=.08*sin(position.x*4.52+row*7.92);
      `),u.fragmentShader=u.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        float grain=texture2D(normalMap,vNormalMapUv).r;
        float leaf=texture2D(normalMap,vNormalMapUv*2.25).g;
        diffuseColor.rgb*=mix(vec3(.47,.59,.3),vec3(1.22,1.35,.84),smoothstep(.36,.67,leaf));
        float plot=texture2D(normalMap,vNormalMapUv*.074).g;
        diffuseColor.rgb*=clamp(.65+(grain-.5)*2.1+(plot-.5)*1.43,.19,1.52);
      `)};const P=new X(m,S,80);for(let u=0;u<80;u++)P.setMatrixAt(u,new Me().makeTranslation(40,-.24,e*((e<0?37:16.5)+u*.91))),P.setColorAt(u,new pe(b[u%5]));if(n.add(P),e<0){const u=new X(m,P.material,34);for(let M=0;M<u.count;M++){const U=new Me().makeScale(.49,1,1);U.setPosition(-29,-.22,-(6.2+M*.92)),u.setMatrixAt(M,U),u.setColorAt(M,new pe(b[(M+1)%5]))}n.add(u);const _=se(366),T=new X(x[0][2],v,4580);for(let M=0;M<T.count;M++){const U=.75+_()*.57;w.position.set(-45+_()*58,-.333-_()*.15,-6.2-M%34*.92+(_()-.5)*.5),w.position.x>-17&&w.position.z>-14&&(w.position.x-=30),w.scale.set(1.57,U,1.57),w.rotation.y=_()*6.283,w.updateMatrix(),T.setMatrixAt(M,w.matrix),T.setColorAt(M,new pe(b[Math.floor(_()*5)]))}n.add(T)}if(e===1)for(let u=0;u<25;u++){const _=x[u%4],T=new X(_[1],v,100);for(let M=0;M<T.count;M++)z(T,M,(u+l())*5.28-19,-.16,12+l()*5.8,1.54,1.01+.25*Math.sin(M*4.2),1.54,a[M%5]);n.add(T),D.push({field:T,shapes:_,center:u*5.28-16.36,z:15})}}const I=se(1729);for(let e=0;e<23;e++){const m=new X(x[e%4][2],v,400);for(let g=0;g<m.count;g++)w.position.set(e*7-11+I()*7,-.12,17+I()*13),w.rotation.y=I()*6.28,w.scale.set(1.57,.79+I()*.45,1.57),w.updateMatrix(),m.setMatrixAt(g,w.matrix),m.setColorAt(g,new pe(a[Math.floor(I()*5)]));m.receiveShadow=!0,n.add(m),D.push({field:m,center:e*7-7.5,z:23.5})}const{map:A,geometry:k}=Zt(),C=new Le({map:A,side:ke,alphaTest:.36});C.onBeforeCompile=e=>{e.uniforms.breeze=h,e.vertexShader=`varying float lightness;uniform float breeze;
`+e.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      lightness=.56+.32*position.y+.11*sin(instanceMatrix[3].x*1.32);
      transformed.x+=.023*position.y*sin(breeze*.82+instanceMatrix[3].z+position.y);
    `),e.fragmentShader=`varying float lightness;
`+e.fragmentShader.replace("#include <normal_fragment_begin>",`
        #include <normal_fragment_begin>
        normal*=faceDirection;
      `).replace("#include <color_fragment>",`
        #include <color_fragment>
        diffuseColor.rgb*=lightness;
      `)};const L=221,j=new X(k,C,L*15),F=[new Q(.039,.137,1,7)];for(let e=0;e<5;e++){const m=new Q(.012,.041,.572,5);m.translate(0,.286,0).rotateZ(.712).rotateY(e*2.396).translate(0,e*.067-.084,0),F.push(m)}const fe=new X(Ne(F),new Le({color:4075553}),L);for(let e=0;e<L;e++){const m=e<165?l()*204-58:e%2?-58+l()*14:142+l()*20,g=e<165?(e%3?-1:1)*(38+l()*19):(e%3?1:-1)*(5+l()*31),S=e%7===0,P=(2.6+l()*4.35)*(S?1.32:1),u=S?.61:.92+.24*Math.cos(e*39);z(fe,e,m,P*.287-.1,g,u*P*.26,P*.602,u*P*.26,9009772);for(let _=0;_<15;_++){const T=l()*6.283,M=Math.sqrt(l())*P*.37*u,U=(.481+l()*.781)*P*.217;z(j,15*e+_,m+M*Math.cos(T),P*(.492+l()*.467)-M*.37,g+Math.sin(T)*M,U*u,U*(.79+l()*.53),U*u,b[(e+_)%4])}}const y=new X(k,C,1060);for(let e=0;e<y.count;e++){const m=e%2?-1:1,g=c()*221-68,S=m*(64+c()*17),P=.741+c()*2.63+1.04*Math.sin(.31*g+1.76)+.42*Math.sin(g*1.615);z(y,e,g,P*.71,S,P*.694,P,P*.735,3425833)}return n.add(j,fe,y),(e,m,g,S,P)=>{for(const{field:u,center:_,z:T,shapes:M}of D){const U=Math.hypot(e.position.x-_,e.position.z-T);u.visible=U<65&&!(P&&T<0&&_>34),M&&(u.geometry=M[U<12?0:U<26?1:2])}r(e,m,g),h.value=S*1.35+m*100}}const he=B.smoothstep,$t=2*Math.PI;function Qt(n,s){const d=new ge;d.position.set(12,0,-10),n.add(d);const l=new tt(1,8,6),h=new Ve,r=se(519),o=Array.from({length:190},()=>[r(),r(),r(),r()]),c=new pe(13201418),f=new pe(16761659),t={value:0},p={value:0},i=new be({color:c,roughness:.075,metalness:.075,ior:1.46,clearcoat:1,transparent:!0,opacity:.94,depthWrite:!1});i.onBeforeCompile=A=>{A.uniforms.flow=t,A.uniforms.purity=p,A.uniforms.panorama={value:s},A.fragmentShader=`uniform float flow,purity;uniform sampler2D panorama;
`+A.fragmentShader.replace("#include <opaque_fragment>",`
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
   `)};const x=new R(new Q(1.25,1.25,1,72,1,!0),i),v=new R(new zt(.002,1.25,80,32).rotateX(-Math.PI/2),i),a=new R(new Q(.078,.125,1,32,32,!0),i),w=a.geometry.attributes.position.clone();a.renderOrder=1,v.renderOrder=2,x.renderOrder=3;const z=new R(new Q(1.305,1.305,4.24,64,1,!0),new be({color:11587530,metalness:.2,roughness:.075,transparent:!0,opacity:.155,depthWrite:!1}));z.position.set(64,2.94,-5),z.renderOrder=4,d.add(x,v,z,a);const b=new X(l,new E({color:16767585,metalness:.67,roughness:.1,emissive:10176259}),190);b.frustumCulled=!1,d.add(b);const D=new nt(16757288,0,7);D.position.set(64.6,3.94,-3.23),d.add(D);function I(A,k,C){const L=he(C,.08,.86),j=he(A,.86,.97);t.value=k*3,p.value=j;const F=.82+2.57*he(A,.805,.987)*(1-L);x.visible=v.visible=b.visible=F>.821,i.color.copy(c).lerp(f,j),D.intensity=14*he(A,.835,.943),x.position.set(64,(.82+F)/2,-5),x.scale.y=F-.82,v.position.set(64,F,-5),a.position.set(64,(F+4.72)/2,-5);const y=he(A,.804,.827)*(1-he(A,.975,.995));a.visible=y>.001,a.scale.set(y,4.72-F,y);const e=a.geometry.attributes.position;for(let g=0;g<e.count;g++){const S=w.getY(g),P=1+.046*Math.sin(k*5+S*12)+.38*Math.exp(-26*(S+.5));e.setXYZ(g,w.getX(g)*P,S,w.getZ(g)*P)}e.needsUpdate=!0,a.geometry.computeVertexNormals();const m=v.geometry.attributes.position;for(let g=0;g<m.count;g++){const S=Math.hypot(m.getX(g),m.getZ(g));m.setY(g,(1-L)*(.013*Math.sin(m.getX(g)*9+k*2.6)*Math.cos(m.getZ(g)*7-k)+.069*Math.cos(17*S-k*5)*Math.exp(-1.5*S)-.118*Math.sin(Math.PI*L)*Math.exp(-4*S*S)))}m.needsUpdate=!0,v.geometry.computeVertexNormals();for(let g=0;g<b.count;g++){const[S,P,u,_]=o[g],T=$t*S+k*.14,M=.12+1.034*Math.sqrt(P);h.position.set(64+Math.cos(T)*M,.82+(u+k*.085)%1*(F-.82),-5+Math.sin(T)*M),h.scale.setScalar((.009+.03*_)*(1-he(L,.51,.976))),h.updateMatrix(),b.setMatrixAt(g,h.matrix)}b.instanceMatrix.needsUpdate=!0}return(A,k,C)=>I(A,A*51+C,k)}const ce=B.smoothstep,Kt=new W;function Qe(n,s,d,l){const h=new Pt(s.map(b=>new W(...b))),r=s!==Ke,o=r?.132:.217,c=new be({color:13890544,roughness:.09,transparent:!0,opacity:.15,clearcoat:1,depthWrite:!1}),f=new be({transparent:!0,opacity:.87,clearcoat:1,color:d,emissive:d,roughness:.18,metalness:.16}),t={value:0},p=r?h.getLength()*3.8:97;f.customProgramCacheKey=()=>r?"industrial":"transfer",f.onBeforeCompile=b=>{b.uniforms.phase=t,b.uniforms.flowFrequency={value:p},b.vertexShader=`varying vec2 flowUV;
`+b.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
flowUV=uv;`),b.fragmentShader=`uniform float phase,flowFrequency;varying vec2 flowUV;
`+b.fragmentShader.replace("#include <emissivemap_fragment>",`
    float pulse=sin(flowUV.x*flowFrequency-phase+.43*sin(18.85*flowUV.y+.63*phase));
    totalEmissiveRadiance*=${r?".29+pow(.5+.5*pulse,3.)*.62":".22+pow(.5+.5*pulse,4.)*1.8"};
  `)};const i=r?Math.max(96,Math.ceil(h.getLength()*17)):240,x=new R(new Ze(h,i,o,24),c),v=new R(new Ze(h,i,r?.117:.18,24),f);x.renderOrder=4,n.add(x,v);const a=r?Math.ceil(h.getLength()/2.6):16,w=r?new Q(.164,.164,.174,28):new at(.231,.049,12,40).rotateX(Math.PI/2),z=new Q(.192,.192,.053,28);for(let b=0;b<=a;b++){const D=new R(w,l);r&&D.add(new R(z,l)),D.position.copy(h.getPointAt(b/a)),D.quaternion.setFromUnitVectors(new W(0,1,0),h.getTangentAt(b/a)),n.add(D)}return(b,D,I,A,k)=>{k>0&&A.lerp(h.getPointAt(b,Kt),k),t.value=I*3.7+b*p;const C=144,L=Math.floor(D*i),j=Math.floor(b*i);v.geometry.setDrawRange(L*C,Math.max(0,j-L)*C)}}function Jt(n){const s=new E({color:11253945,metalness:.83,roughness:.21}),d=ft.map(([t,p,i])=>({start:t,end:p,update:Qe(n,i,t<.65?14775300:16757782,s)})),l=Qe(n,Ke,16757782,s);function h(t,p){const i=new R(new Q(t,t,1,36),p);return i.position.x=dt,n.add(i),i}const r=h(.208,new be({transparent:!0,opacity:.19,roughness:.07,clearcoat:1,depthWrite:!1})),o=h(.263,s);o.scale.y=.18,o.position.y=5.96;const c=h(.312,s),f=h(.164,new E({color:16761127,emissive:16750336,roughness:.13}));return c.scale.y=.135,(t,p,i,x)=>{for(const{start:z,end:b,update:D}of d){const I=ce(t,z,b),A=ce(t,.84+.145*(z-.466)/.339,.84+.145*(b-.466)/.339),k=.36*Math.sin(Math.PI*I);D(I,A,i,x,k)}l(ce(p,.055,.755),ce(p,.78,.924),i,x,.74*(ce(p,.09,.18)-ce(p,.57,.675)));const a=1.04-.84*ce(p,.933,.999);r.position.y=5.96-a/2,r.scale.y=a,c.position.y=5.96-a;const w=ce(p,.755,.8)-ce(p,.918,.936);f.scale.y=Math.max(.001,a*w),f.position.y=5.96-f.scale.y/2,f.visible=w>.001,f.material.emissiveIntensity=.72+.32*Math.sin(13*i+p*99)}}const ct=B.smoothstep;function eo(n){const s=new ge,d=new E({color:9607583,metalness:.73,roughness:.51}),l=new je({color:1055004}),h=new ye(.051,.033,3.49),r=new Me;for(const o of[-1,1]){const c=o<0?11:13,f=new X(h,d,c);for(let i=0;i<c;i++)f.setMatrixAt(i,r.makeTranslation(o*(i+.5)*.116,.002,0));const t=c*.116,p=new R(new ye(t,.01,3.5),l);p.position.set(o*t/2,-.009,0),f.add(p),s.add(f)}return n.add(s),(o,c)=>{if(s.visible=c<.036,!s.visible)return;o?s.position.set(46,13,-15.51):s.position.set(68.968,.09,0);const f=2.4*ct(c,0,.036);s.children[0].position.x=-f,s.children[1].position.x=f}}function to(n){const s=new R(new Q(2.3,.55,3.45,64,1,!0),new E({color:11975866,metalness:.79,roughness:.36,side:ke}));s.position.set(46,5.6,-17),n.add(s);for(const f of[3.88,5.6,7.32]){const t=new R(new at(.55+(f-3.88)*.51,.067,10,64),s.material);t.rotation.x=Math.PI/2,t.position.set(46,f,-17),n.add(t)}const d=se(712),l=new Ve,h=4700,r=h+5100,o=new X(Ye(8,6),rt(),r+300);o.instanceMatrix.setUsage(Xe),o.frustumCulled=!1,n.add(o);const c=Array.from({length:o.count},(f,t)=>{const p=We(d(),t%7/7);return[d(),d(),d(),t<r?.017+.013*d():.037+.032*d(),p]});return(f,t)=>{if(o.visible=f>ne.start&&f<.605,!o.visible)return;const p=f*18+t,i=ne.landed-ne.stop,x=ne.start+i,v=.18;let a=0;c.forEach(([w,z,b,D,I],A)=>{const k=z*6.283;if(A<h){if(f>=ne.landed)return;const C=(w+(f-ne.start)/i)%1,L=f-C*i;if(L<ne.start||L>=ne.stop-.012*w*w)return;const j=Math.sqrt(b)*(.245+.21*C);l.position.set(46+j*Math.sin(k),12.5-2*C-7.1*C*C,-17+j*Math.cos(k))}else if(A<r){if(f<x||f>=ne.landed+v)return;const C=(w+(f-x)/v)%1,L=f-C*v;if(L<x||L>=ne.landed-.012*w*w)return;const j=.8+.65*ct(C,0,.19);l.position.set(46+7.35*C+(b-.5)*.42,3.32+b*.061,-17+(z-.5)*j)}else{const C=(w+p*1.85)%1;l.position.set(62.35+(z-.5)*1.7,1.51-.81*C*C,-14.8+b*.11+C*.33)}l.scale.set(D*(1.13+.09*b),D,A<r?D*.88:D*.27),l.rotation.set(k+p,b*7+p,k),l.updateMatrix(),o.setColorAt(a,I),o.setMatrixAt(a++,l.matrix)}),o.count=a,o.instanceMatrix.needsUpdate=!0,a&&(o.instanceColor.needsUpdate=!0)}}function oo(n,s,d){Ge(s,d),n.add(s);const l=[];s.traverse(c=>{c.name.startsWith("Rolo")&&l.push(c)});for(const[c,f]of[[49,16768938],[71,14021887]]){const t=new nt(f,166,29);t.position.set(c,10,-14),n.add(t)}const h=to(n),r=Jt(n),o=Qt(n,d["sunset-log"]);return(c,f,t,p)=>{for(const i of l)i.rotation.x=-(c*18+t)*3;h(c,t),r(c,f,t,p),o(c,f,t)}}const no=`// A lâmina junto à lente refrata o próprio framebuffer da câmera.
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
`,ao=new _t(-1,1,1,-1,0,1);class so extends st{constructor(){super(),this.setAttribute("position",new He([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new He([0,2,0,0,2,0],2))}}const ro=new so;class io{constructor(s){this._mesh=new R(ro,s)}dispose(){this._mesh.geometry.dispose()}render(s){s.render(this._mesh,ao)}get material(){return this._mesh.material}set material(s){this._mesh.material=s}}function co(n,s,d){const l=n.extensions.has("EXT_color_buffer_float"),h=new Ct(1,1,{type:l?kt:Tt,depthTexture:new At(1,1),samples:innerWidth<800?0:Math.min(2,n.capabilities.maxSamples)}),r=new Ae,o={panorama:{value:d},drain:{value:0},seconds:{value:0},frame:{value:h.texture},depth:{value:h.depthTexture},pixel:{value:r},focus:{value:22},aperture:{value:1},toWorld:{value:new Me},eyeHeight:{value:0},clipPlanes:{value:new Ae(s.near,s.far)}},c=new io(new Te({uniforms:o,depthWrite:!1,depthTest:!1,vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:`
    uniform sampler2D frame,depth;
    uniform vec2 pixel,clipPlanes;
    uniform float focus,aperture,eyeHeight;
    uniform mat4 toWorld;
    varying vec2 st;
    ${no}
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
    }`}));return{resize(){n.getDrawingBufferSize(r),h.setSize(r.x,r.y),r.set(1/r.x,1/r.y)},render(f,t,p,i,x){if(!l&&i<=.415)return n.render(f,s);o.drain.value=i,o.seconds.value=x,s.updateMatrixWorld(),o.toWorld.value.copy(s.matrixWorld).setPosition(0,0,0).multiply(s.projectionMatrixInverse),o.eyeHeight.value=s.position.y,o.focus.value=t,o.aperture.value=(1.43+B.smoothstep(p,.67,.94)*1.17)*Math.pow(Math.tan(Math.PI/9)/Math.tan(s.fov*Math.PI/360),1.34),n.setRenderTarget(h),n.render(f,s),n.setRenderTarget(null),c.render(n)}}}function lo(n,s){const d=new st,l=190,h=new Vt(new Float32Array(l*3),3);d.setAttribute("position",h);const r=Array.from({length:l},()=>[s(),s(),s(),s()]),o=new Te({transparent:!0,depthWrite:!1,uniforms:{strength:{value:0}},vertexShader:`varying float opacity;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        opacity=smoothstep(.0,1.,position.y)*(1.-smoothstep(1.7,4.2,position.y));
        gl_PointSize=clamp(440./max(.1,-p.z),2.,89.);
        gl_Position=projectionMatrix*p;
      }`,fragmentShader:`varying float opacity; uniform float strength;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(1.32,.79,.34,strength*opacity*pow(max(0.,1.-r*r),3.));
      }`}),c=new Dt(d,o);return c.frustumCulled=!1,n.add(c),(f,t,p,i)=>{const x=B.smoothstep,v=f<.2,a=f>.64,w=v?1-x(f,.16,.2):a?x(f,.653,.694)*(1-x(f,.765,.81)):x(f,.21,.33)*(1-x(f,.52,.64));if(c.visible=w>0,!!c.visible){o.uniforms.strength.value=w*(v?.021:a?.031:.018);for(let z=0;z<l;z++){const[b,D,I,A]=r[z],k=(b+t*(.21+A*.16)+f*7)%1,C=Math.sin(I*6.283)*k;v?h.setXYZ(z,-2+2*C,i+k*(1+D),(D-.5)*(1+3*k)):a?h.setXYZ(z,69-k*2+C,k*(.6+A),(I-.5)*(2+2*k)):h.setXYZ(z,p-6.9-k*11,k*(1.4+D),(D-.5)*(3+3*k))}h.needsUpdate=!0}}}const le=(n,s,d)=>B.smoothstep(n,s,d),Ue=Math.PI*2;function po(n,s){const d=s.getObjectByName("Tipper"),l=s.getObjectByName("Gate"),h=se(786),r=Ye(9,6),o=lo(n,h),c=rt(),f=4140,t=new X(r,c,10800);t.instanceMatrix.setUsage(Xe),t.frustumCulled=!1,t.receiveShadow=!0,t.castShadow=!0;const p=new Ve,i=se(573),x=Array.from({length:t.count},(y,e)=>{const m=e<f?h:i,g=We(m(),m());return t.setColorAt(e,g),[m(),m(),m(),m(),g]});t.instanceColor.setUsage(Xe),n.add(t);const v=new K(11.82,2.35,154,36);v.rotateX(-Math.PI/2);function a(y,e){return 1.51+.405*Math.exp(-.34*y*y-.962*e*e)+.037*Math.cos(2.41*y+e)+.019*Math.sin(y*8.31-e*3.9)}const w=v.attributes.position;for(let y=0;y<w.count;y++){const e=w.getX(y),m=w.getZ(y);w.setY(y,a(e,m)+.033*h())}v.computeVertexNormals();const z=new E({color:14200183,roughness:.85});z.onBeforeCompile=y=>{y.vertexShader=`varying vec3 grainPoint;
`+y.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      grainPoint=position;
    `),y.fragmentShader=`varying vec3 grainPoint;
`+y.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec2 cell=vec2(grainPoint.x+grainPoint.y*.76,grainPoint.z)*vec2(31.,37.);
      float resolution=length(fwidth(cell));
      cell.x+=.5*mod(floor(cell.y),2.);
      vec2 jitter=fract(sin(vec2(dot(floor(cell),vec2(33.34,41.232)),dot(floor(cell),vec2(91.27,32.71))))*726.91);
      vec2 d=fract(cell)-.5+(jitter-.5)*.21;
      float a=jitter.y*6.283;
      vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*d;
      float edge=smoothstep(.23,.56,length(q*vec2(.92,1.13)));
      float light=1.04+jitter.x*.35-.74*edge-.46*d.y;
      float scar=length((q-vec2(.04,.12))*vec2(5.8,17.));
      if(jitter.x>.69)light*=.31+.69*smoothstep(.68,1.1,scar);
      diffuseColor.rgb*=mix(light,.86,smoothstep(.35,1.25,resolution));
    `)};const b=new R(v,z);b.receiveShadow=!0;function D(y,e){return 1.86*Math.pow(y,1.27)+Math.sin(Math.PI*y)*(.119*Math.cos(e*6.1)+.068*Math.sin(e*13.2))}const I=new ye(11.82,1.51,2.35,1,34,42),A=I.attributes.position;for(let y=0;y<A.count;y++){const e=(A.getY(y)+.755)/1.51;A.getX(y)<0&&A.setX(y,-5.91+D(e,A.getZ(y))+.044*h()*Math.sin(Math.PI*e))}I.computeVertexNormals();for(let y=0;y<w.count;y++){const e=w.getX(y),m=le(-e,2.25,5.91);w.setX(y,e+1.86*m),w.setY(y,B.lerp(Math.max(1.516,w.getY(y)),1.51,m))}v.computeVertexNormals();const k=new R(I,z);k.receiveShadow=!0;const C=new ge;k.position.y=.755,C.add(b,k),d.add(C),C.position.set(6,.09,0);const L=new X(Ye(8,5),c,2850);L.receiveShadow=!0;const j=se(928);for(let y=0;y<L.count;y++){const e=j(),m=(j()-.5)*2.31,g=.011+.011*j();p.position.set(-5.91+D(e,m)-j()*.012,1.51*e,m),p.rotation.set(j()*Ue,j()*Ue,j()*Ue),p.scale.set(g*1.27,g,g*.91),p.updateMatrix(),L.setMatrixAt(y,p.matrix),L.setColorAt(y,We(j(),j()))}C.add(L);const F=new R(new Q(.095,.12,1,16),new E({color:13094092,metalness:.85,roughness:.2}));s.add(F);const fe=new W(0,1,0);return(y,e)=>{const m=le(y,.647,.744)-le(y,.79,.871);d.rotation.z=.302*m,l.rotation.z=-1.21*(le(y,.643,.695)-le(y,.782,.846));const g=new W(11.3,0,0).applyQuaternion(d.quaternion).add(d.position),S=new W(2,1,0);F.position.lerpVectors(S,g,.5),F.scale.y=S.distanceTo(g),F.quaternion.setFromUnitVectors(fe,g.sub(S).normalize());const P=le(y,.661,ae.empty);C.scale.set(1-P*.74,(.17+.83*le(y,0,.175))*(1-P),1),C.position.x=.09+5.91*C.scale.x,C.visible=P<1,L.visible=y>.639&&P<.98;const u=y*125+e,_=1.36+a(0,0)*C.scale.y;o(y,e,s.position.x,_);const T=y<.19,M=y>ae.start&&y<ae.landed;if(t.visible=T||M,!t.visible)return;let U=0;const O=6.4-_,Z=(Math.sqrt(2.25*2.25+19.62*O)-2.25)/9.81,de=e+y*24,De=T?f:x.length,ve=ae.landed-ae.empty;for(let re=0;re<De;re++){const[J,V,N,q,xe]=x[re],ee=M?(J+(y-ae.start)/ve)%1:(J+de*(.88+.12*q+.032*Math.sin(5.62*N)))%1,qe=N*Ue;let we,te,H;if(T){if(y>.159+ee*.031)continue;const $=Math.min(ee/.79,1),me=Math.max(0,(ee-.79)/.21),Y=$*Z,G=de-Y,ze=.023*Math.sin(8.6*G)+.013*Math.sin(16.1*G+.41),ie=le(V,.81,1),oe=(.206+ze)*Math.pow(V,.645)*(1-.16*$)+$*$*(.066*V+ie*q*.213)+me*(.154+.459*q);we=-2+Math.sin(qe)*oe+.057*Y*Math.sin(5.8*G),H=Math.cos(qe)*oe+.053*Y*Math.cos(3.6*G);const ue=1.36+C.scale.y*(a(we+2,H)+.022),Pe=Math.min(1,me/.68),_e=Math.max(0,(me-.68)/.32),lt=(.173+.413*q)*(Pe*(1-Pe)+.26*_e*(1-_e));te=6.4-2.25*Y-4.905*Y*Y+(ue-_)*$*$+lt}else if(M){const $=y-ee*ve,me=ae.empty-.016*J*J;if($<ae.start||$>=me)continue;const Y=.76*ee,G=(N-.5)*2.24,ze=.018+.91*V,ie=le($,.661,ae.empty),oe=.09+D(ze,G)*(1-.74*ie),ue=.09+1.51*ze*(1-ie),Pe=Math.cos(d.rotation.z),_e=Math.sin(d.rotation.z);if(we=70+Pe*oe-_e*ue-(1.84+q*1.67)*Y,te=1.27+_e*oe+Pe*ue-(.32+.51*V)*Y-4.905*Y*Y,H=G*(1+.11*Y)+Y*.14*Math.sin(u*.72+ee*3),te<.092)continue}p.position.set(we,te,H),p.rotation.set(J*6+u*(.91+N),q*6+ee*9,ee*4);const Se=(.0115+.0075*q+.0041*V)*(M?.64:1);p.scale.set(Se,Se*(.78+.14*J),Se*(.75+.16*N)),p.updateMatrix(),t.setColorAt(U,xe),t.setMatrixAt(U++,p.matrix)}t.count=U,t.instanceMatrix.needsUpdate=!0,t.instanceColor.needsUpdate=!0}}async function ho(n,s,d){const l=new jt,[h,r,o]=await Promise.all([l.loadAsync(s.base+Ie.truck),l.loadAsync(s.base+Ie.factory),Nt(s.base)]),c=h.scene.getObjectByName("Graneleiro"),f=new Je().load(s.base+"../../src/logo.png");f.colorSpace=et;const t=new je({map:f,alphaTest:.42});t.onBeforeCompile=V=>{V.fragmentShader=V.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
 diffuseColor.rgb=vec3(.94);`)};for(const V of[-1,1]){const N=new R(new K(2.1,2.1),t);N.position.set(6,1.11,V*1.38),V<0&&(N.rotation.y=Math.PI),c.getObjectByName("Tipper").add(N);const q=new R(new K(.91,.91),new je({map:f,alphaTest:.45}));q.position.set(5.92,1.89,V*1.27),V<0&&(q.rotation.y=Math.PI),c.add(q)}const p=[];if(c.traverse(V=>{V.name.startsWith("Wheel_")&&p.push(V)}),!c.getObjectByName("Tipper")||!c.getObjectByName("Gate")||p.length!==12)throw Error("GLB incompatível com os pivôs do graneleiro");const i=new qt({canvas:n,antialias:!0,powerPreference:"high-performance"});i.shadowMap.enabled=!0,i.shadowMap.type=It,i.toneMapping=Lt,i.toneMappingExposure=1.02;const x=new ot,v=new Ut(35,1,.065,540);x.add(c,r.scene),Ge(x,o);const a=[];r.scene.traverse(V=>{/^Silo(_\d+)?$/.test(V.name)&&a.push(V)});const w=new X(new K(11.7,11.7).rotateX(-Math.PI/2),new Te({transparent:!0,depthWrite:!1,vertexShader:`varying vec2 baseUV;
        void main(){
          baseUV=uv;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }`,fragmentShader:`varying vec2 baseUV;
        void main(){
          float r=length(baseUV-.5)*11.7;
          float occlusion=.51*(1.-smoothstep(4.13,4.65,r))+.24*(1.-smoothstep(4.2,5.83,r));
          gl_FragColor=vec4(.006,.005,.003,occlusion);
        }`}),a.length);r.scene.updateMatrixWorld(!0),a.forEach((V,N)=>w.setMatrixAt(N,V.matrixWorld)),w.position.y=.004;const z=new ge,b=new ge;z.add(c,r.scene,w),x.add(z,b,v);const D=eo(x);b.visible=!1;const I=Ht(x,i,o),A=co(i,v,o["sunset-log"]),k=po(z,c),C=new R(new K(19,4.4),new Te({transparent:!0,depthWrite:!1,vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 v;void main(){
        vec2 q=abs(v-.5)*2.;
        float chassis=.774*(1.-smoothstep(.65,1.,q.x))*(1.-smoothstep(.21,1.,q.y));
        float x=(v.x-.5)*19.-.3;
        float rear=min(abs(x+6.85),min(abs(x+5.5),abs(x+4.15)));
        float front=min(abs(x-6.12),min(abs(x-3.23),abs(x-1.9)));
        float contact=1.-smoothstep(.13,.741,length(vec2(min(rear,front)*.92,abs(q.y*2.2-.983)*1.73)));
        gl_FragColor=vec4(.005,.004,.003,max(chassis,contact*.98));
      }`}));C.rotation.x=-Math.PI/2,C.position.set(-.3,.021,0),c.add(C);let L=0,j,F,fe=!1;async function y(){fe=!0;try{const[V,N]=await Promise.all([Ie.hall,Ie.rail].map(q=>l.loadAsync(s.base+q)));F=oo(b,V.scene,o),j=Wt(b,N.scene,o,f),n.dataset.rail="ready"}catch(V){J.disconnect(),ve.disconnect(),document.removeEventListener("visibilitychange",re),i.setAnimationLoop(null),d(V)}}let e=0,m=0,g=!0,S=0,P=0,u=1,_=0;const T=new W,M=new W,U=new W,O=new W;function Z(){const V=n.clientWidth,N=n.clientHeight;!V||!N||(i.setPixelRatio(Math.min(devicePixelRatio,1.5,1680/Math.max(V,N))*u),i.setSize(V,N,!1),v.aspect=V/N,A.resize())}function de(V){c.position.x=V;for(const N of p)N.rotation.z=-V/Re.truck.wheelRadius}function De(V){const N=V-P;S+=Math.min(.05,N*.001),P=V,_=N>40?_+1:0,_>36&&u>.68&&(u*=.81,_=0,Z()),m>.35&&!fe&&y();const q=j?m:Math.min(m,ae.landed),xe=B.clamp((q-Ce)/(1-Ce),0,1);b.visible=!!j&&q>=Ce,z.visible=!b.visible;const{distance:ee,start:qe,arrival:we}=Re.truck,te=ee*B.smoothstep(q,qe,we),H=1-B.smoothstep(v.aspect,.56,1.41);if(z.visible){if(de(te),k(q,S),v.fov=Oe(mt,q,v.position,M)+H*23,H){const oe=1-B.smoothstep(q,0,.14),ue=1-B.smoothstep(q,.61,.78);T.copy(v.position),T.x+=oe*9,T.z+=ue*(4-oe*5),T.y+=oe*2,v.position.lerp(T,H),M.x+=H*oe*5,M.y-=H*(ue*1.32+.29*(1-B.smoothstep(q,.74,Ce)))}const G=1+.088*(B.smoothstep(q,.204,.318)*(1-B.smoothstep(q,.35,.494)))*(1-.7*H);v.position.sub(M).multiplyScalar(G).add(M),v.fov=360/Math.PI*Math.atan(Math.tan(v.fov*Math.PI/360)/G);const ie=(1-.75*B.smoothstep(q,.645,.792))*(1-B.smoothstep(q,.79,Ce));v.position.x+=te+ie*.084*Math.sin(S*.46),v.position.y+=ie*(.032*Math.sin(S*.51)+.009*Math.cos(S*1.31)),v.position.z+=ie*.046*Math.sin(S*.31+.48),M.y+=ie*.016*Math.sin(S*.51-.37),M.x+=te}else{const Y=L>0?ut:e>0?ht:gt;v.fov=Oe(Y,L||e||xe,v.position,M)+H*(23-B.smoothstep(xe,0,.05));const G=Re.rail.distance*Math.pow(Math.max(0,(L-.05)/.95),1.65);v.position.x+=G,M.x+=G,F(xe,e,S,M),j(G)}v.updateProjectionMatrix(),v.lookAt(M),D(b.visible,xe),I(v,q,b.visible?M.x:te,S,b.visible);const Se=B.smoothstep(q,.198,.295)*(1-B.smoothstep(q,.329,.422)),$=1-B.smoothstep(q,.018,.135);U.subVectors(M,v.position).normalize(),O.set(te+5.9,2.211,.92).lerp(M,1-.68*$-.85*Se);const me=U.dot(O.sub(v.position));A.render(x,me,q,0,S)}const ve=new ResizeObserver(Z);ve.observe(n);function re(){i.setAnimationLoop(g&&!document.hidden?De:null)}const J=new IntersectionObserver(([V])=>{g=V.isIntersecting,re()});return J.observe(n),document.addEventListener("visibilitychange",re),n.addEventListener("webglcontextlost",()=>{J.disconnect(),ve.disconnect(),document.removeEventListener("visibilitychange",re),i.setAnimationLoop(null),d()},{once:!0}),Z(),De(performance.now()),re(),(V,N=0,q=0)=>{L=q,e=N,m=V}}export{ho as createFilm};
