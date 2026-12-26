// Renderer, shared look (sun haze, wet surfaces, texture array material), sky and post effects.
import * as T from 'three';
export const Q={tier:2};               // 0 low, 1 medium, 2 high
export const U={                       // uniforms shared by every material
  uTime:{value:0},uSun:{value:new T.Vector3(.4,.35,-.85).normalize()},uFogC:{value:new T.Color()},uFogS:{value:new T.Color()},
  uFogD:{value:.004},uFogH:{value:.02},uWet:{value:0},uRain:{value:0},uNight:{value:0},uTA:{value:null},uTN:{value:null},uScroll:{value:0},uFlash:{value:0},uCurve:{value:new T.Vector2()},uDim:{value:1}
};
const FOGV=`varying vec3 vWD;`,FOGV2=`vWD=transpose(mat3(viewMatrix))*mvPosition.xyz;`;
const FOGF=`varying vec3 vWD;uniform vec3 uSun,uFogC,uFogS;uniform float uFogD,uFogH,uFlash;
vec3 hazeCol(vec3 d){float s=max(dot(d,uSun),0.);return uFogC+uFogS*(pow(s,3.)*.55+pow(s,14.)*.9)+uFlash*vec3(.35,.4,.5);}
vec3 haze(vec3 c){float L=length(vWD);vec3 d=vWD/L;float y0=cameraPosition.y,y1=y0+vWD.y;float h=exp(-max(.5*(y0+y1),0.)*uFogH);
float f=1.-exp(-pow(L*uFogD*h,1.35));return mix(c,hazeCol(d),clamp(f,0.,1.));}`;
export function hazePatch(m,extra){ // adds haze (and optional edits) to a built-in material
  m.fog=false;const prev=m.onBeforeCompile;
  m.onBeforeCompile=(s,r)=>{prev&&prev.call(m,s,r);Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+FOGV).replace('#include <fog_vertex>',FOGV2);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+FOGF).replace('#include <opaque_fragment>','#include <opaque_fragment>\n gl_FragColor.rgb=haze(gl_FragColor.rgb);');
    extra&&extra(s)};
  m.customProgramCacheKey=()=>'hz'+(extra?extra.toString().length:0)+m.type+(m.map?1:0);return m}
const NOISE=`float h21(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
export function uber(){ // one material for the whole world
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      ${FOGV} attribute vec4 aC;attribute vec4 aM;attribute vec4 iA;attribute vec4 iB;varying vec4 vC;varying vec3 vUL;varying vec4 vP;varying vec3 vWN;varying float vSeed;uniform float uTime;`)
     .replace('#include <begin_vertex>',`#include <begin_vertex>
      vC=aC;vP=aM;float fl=floor(aM.w*255.+.5);vSeed=0.;
      #ifdef USE_INSTANCING
      if(fl>3.5&&fl<4.5)vC.rgb*=iA.rgb;else if(fl>4.5&&fl<5.5)vC.rgb*=iB.rgb;vSeed=iA.w;
      if(fl>6.5&&fl<7.5){transformed.xz+=vec2(sin(uTime*2.1+position.y*1.7+iA.w*9.),cos(uTime*1.7+position.x*2.))*.05*aC.a;}
      vWN=normalize(mat3(instanceMatrix)*normal);
      #else
      vWN=normal;
      #endif
      vUL=vec3(uv,floor(aM.x*255.+.5));`)
     .replace('#include <fog_vertex>',FOGV2);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      precision highp sampler2DArray;${FOGF}${NOISE} varying vec4 vC;varying vec3 vUL;varying vec4 vP;varying vec3 vWN;varying float vSeed;
      uniform sampler2DArray uTA,uTN;uniform float uWet,uRain,uNight,uTime,uScroll,uDim;
      const float TS[10]=float[10](.35,.5,.5,.5,.28,.55,.33,.33,.7,.3);const float TK[10]=float[10](.35,.8,1.,.75,.9,1.,.85,1.,1.,.9);
      const float NK[10]=float[10](.15,1.,1.,.5,.6,1.3,.8,1.,1.1,.7);
      vec3 nUb;float rUb,flg;`)
     .replace('#include <map_fragment>',`
      vec4 vCc=clamp(vC,0.,1.);float ly=vUL.z;int li=int(ly+.5);flg=floor(vP.w*255.+.5);
      vec2 tu=vUL.xy*TS[li];float tl=ly<.5?6.:ly; // plain paint borrows plaster grime
      vec3 tx=texture(uTA,vec3(tu,tl)).rgb;vec3 nr=texture(uTN,vec3(tu,tl)).rgb;
      float big=vn(vUL.xy*.21+vSeed*7.)*.6+vn(vUL.xy*.9+3.)*.4;
      vec3 alb=vCc.rgb*mix(vec3(1.),tx*2.,TK[li]);alb*=mix(.80,1.12,big);
      nUb=vec3((nr.xy*2.-1.)*NK[li],1.);rUb=clamp(vP.y*mix(1.,nr.b*1.5,.6),.04,1.);
      diffuseColor.rgb=alb;`)
     .replace('#include <roughnessmap_fragment>',`float roughnessFactor=max(rUb,.05);float up=clamp(normalize(vWN).y,0.,1.);
      vec3 wp=vWD+cameraPosition;vec2 gp=vec2(wp.x,wp.z-uScroll);
      float pud=smoothstep(.52,.72,vn(gp*.33)*.65+vn(gp*1.3)*.35)*step(.8,up)*uWet*step(wp.y,3.);
      float ww=uWet*smoothstep(.15,1.,up)*smoothstep(.0,.45,vCc.a);
      diffuseColor.rgb*=mix(1.,.55,ww*(1.-vP.z));roughnessFactor=mix(roughnessFactor,roughnessFactor*.35+.03,ww*.9);roughnessFactor=clamp(mix(roughnessFactor,.05,pud),.05,1.);diffuseColor.rgb*=mix(1.,.5,pud);`)
     .replace('#include <metalnessmap_fragment>','float metalnessFactor=clamp(vP.z,0.,1.)*(1.-pud);')
     .replace('#include <normal_fragment_maps>',`{vec3 P=-vViewPosition;vec3 q0=dFdx(P),q1=dFdy(P);vec2 s0=dFdx(vUL.xy),s1=dFdy(vUL.xy);vec3 N=normal;
       vec3 q1p=cross(q1,N),q0p=cross(N,q0);vec3 Tg=q1p*s0.x+q0p*s1.x,Bt=q1p*s0.y+q0p*s1.y;float d=max(dot(Tg,Tg),dot(Bt,Bt));float sc=d==0.?0.:inversesqrt(d);
       vec3 nn=nUb;nn.xy*=mix(1.,.35,ww)*(1.-pud);
       if(uRain>.01&&up>.7){vec2 c=gp*2.2;vec2 id=floor(c);vec2 f=fract(c)-.5;float t=fract(uTime*1.5+h21(id));float r=length(f);nn.xy+=normalize(f+1e-4)*sin((r-t*.5)*42.)*smoothstep(.09,0.,abs(r-t*.5))*(1.-t)*uRain*1.4;}
       normal=normalize(Tg*(nn.x*sc)+Bt*(nn.y*sc)+N*nn.z);}`)
     .replace('#include <emissivemap_fragment>',`
      if(flg>.5&&flg<1.5){float r=fract(vC.r*37.7+vSeed*13.13);float lit=step(1.-.62*uNight,r);vec3 wc=mix(vec3(1.,.58,.22),mix(vec3(.75,.88,1.),vec3(1.,.8,.5),step(.35,fract(r*17.))),step(.45,fract(r*7.)));
        diffuseColor.rgb=vec3(.035,.04,.045);totalEmissiveRadiance=wc*lit*(.35+fract(r*29.)*1.2)*uNight*1.1;roughnessFactor=.12;}
      else if(flg>1.5&&flg<3.5){totalEmissiveRadiance=vC.rgb*(flg>2.5?mix(2.5,9.,uNight):mix(1.8,5.,uNight));}
      else if(flg>5.5&&flg<6.5){totalEmissiveRadiance=vC.rgb*uNight*5.;}
      if(flg>.5&&flg<1.5)metalnessFactor=0.;`)
     .replace('#include <aomap_fragment>',`float ao=mix(.12,1.,pow(vCc.a,1.25));reflectedLight.indirectDiffuse*=ao*uDim;reflectedLight.indirectSpecular*=mix(1.,ao,.85)*uDim;reflectedLight.directDiffuse*=mix(.5,1.,vCc.a);`)
     .replace('#include <opaque_fragment>','#include <opaque_fragment>\n gl_FragColor.rgb=haze(gl_FragColor.rgb);');
  };m.customProgramCacheKey=()=>'uber';return m}
// ---------- textures
export async function loadArray(names,suffix,srgb,size,base){
  const data=new Uint8Array(size*size*4*names.length);const cv=new OffscreenCanvas(size,size),cx=cv.getContext('2d',{willReadFrequently:true});
  const bs=await Promise.all(names.map(async n=>n?createImageBitmap(await(await fetch(`${base}${n}_${suffix}.webp`)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}):null));
  bs.forEach((b,i)=>{if(b)cx.drawImage(b,0,0,size,size);else{cx.fillStyle=srgb?'#808080':'rgb(128,128,170)';cx.fillRect(0,0,size,size)}data.set(cx.getImageData(0,0,size,size).data,i*size*size*4)});
  const t=new T.DataArrayTexture(data,size,size,names.length);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=Q.tier>1?8:Q.tier?4:2;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
const unzip=async u=>{const b=await(await fetch(u)).arrayBuffer(),h=new Uint8Array(b,0,2);return h[0]==31&&h[1]==139?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b};
export async function loadPieces(base,name){
  const[meta,buf]=await Promise.all([fetch(`${base}${name}.json`).then(r=>r.json()),unzip(`${base}${name}.bin.gz`)]);const out={};
  for(const k in meta){const m=meta[k],n=m.n;const s=new Int16Array(buf,m.v,n*12),b=new Int8Array(buf,m.v,n*24),u=new Uint8Array(buf,m.v,n*24);
    const p=new Float32Array(n*3),no=new Int8Array(n*4),uv=new Float32Array(n*2),c=new Uint8Array(n*4),a=new Uint8Array(n*4);
    for(let i=0;i<n;i++){const o=i*12,q=i*24;p[i*3]=s[o]*m.s;p[i*3+1]=s[o+1]*m.s;p[i*3+2]=s[o+2]*m.s;no[i*4]=b[q+8];no[i*4+1]=b[q+9];no[i*4+2]=b[q+10];uv[i*2]=s[o+6]/256;uv[i*2+1]=s[o+7]/256;for(let j=0;j<4;j++){c[i*4+j]=u[q+16+j];a[i*4+j]=u[q+20+j]}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(no,4,true));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('aC',new T.BufferAttribute(c,4,true));g.setAttribute('aM',new T.BufferAttribute(a,4,true));
    g.setIndex(new T.BufferAttribute(m.w?new Uint32Array(buf,m.i,m.c):new Uint16Array(buf,m.i,m.c),1));g.boundingSphere=new T.Sphere(new T.Vector3(),1e5);g.userData=m;out[k]=g}
  return out}
// ---------- instanced pools: draw(piece,...) every frame
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_p=new T.Vector3(),_s=new T.Vector3();
export class Pools{
  constructor(scene,mat){this.scene=scene;this.mat=mat;this.p={};this.lod=Q.tier>1?-75:-42}
  add(name,geo,cap=16,{cast=true,recv=true,mat}={}){const g=geo.clone();g.setAttribute('iA',new T.InstancedBufferAttribute(new Float32Array(cap*4),4));g.setAttribute('iB',new T.InstancedBufferAttribute(new Float32Array(cap*4),4));
    const m=new T.InstancedMesh(g,mat||this.mat,cap);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=cast;m.receiveShadow=recv;m.count=0;m.visible=false;m.name=name;
    const P={m,cap,n:0,near:0,A:g.attributes.iA,B:g.attributes.iB,far:[],zlen:geo.userData.lo?-geo.userData.lo[2]:0};
    m.onBeforeShadow=()=>{P._c=m.count;m.count=P.near};m.onAfterShadow=()=>{m.count=P._c};this.scene.add(m);this.p[name]=P;return P}
  begin(){for(const k in this.p){const P=this.p[k];P.n=0;P.near=0;P.far.length=0}}
  // near instances go first so that only they are drawn into the shadow map
  draw(name,x,y,z,ry=0,a=null,b=null,sx=1,sy=1,sz=1,seed=0,rx=0,rz=0){if(z<this.lod&&(name=='coach'||name=='cab'))name+='_lo';const P=this.p[name];if(!P)return;if(P.n+P.far.length>=P.cap)return;
    if(z<-85||z>40){P.far.push([x,y,z,ry,a,b,sx,sy,sz,seed,rx,rz]);return}this._put(P,x,y,z,ry,a,b,sx,sy,sz,seed,rx,rz);P.near=P.n}
  _put(P,x,y,z,ry,a,b,sx,sy,sz,seed,rx,rz){_e.set(rx,ry,rz);_q.setFromEuler(_e);_m.compose(_p.set(x,y,z),_q,_s.set(sx,sy,sz));_m.toArray(P.m.instanceMatrix.array,P.n*16);const i=P.n*4,A=P.A.array,B=P.B.array;
    if(a){A[i]=a[0];A[i+1]=a[1];A[i+2]=a[2]}else A[i]=A[i+1]=A[i+2]=1;A[i+3]=seed;if(b){B[i]=b[0];B[i+1]=b[1];B[i+2]=b[2]}else B[i]=B[i+1]=B[i+2]=1;P.n++}
  end(){for(const k in this.p){const P=this.p[k];for(const f of P.far)this._put(P,...f);P.m.count=P.n;P.m.visible=P.n>0;if(P.n){for(const at of[P.m.instanceMatrix,P.A,P.B]){at.clearUpdateRanges();at.addUpdateRange(0,P.n*at.itemSize);at.needsUpdate=true}}}}
}
// ---------- sky
const SKYF=`varying vec3 vD;uniform sampler2D sA,sB;uniform float mixv,yA,yB,eA,eB,uTime,starK;uniform vec3 tA,tB,sunC;uniform float sunK;${FOGF.replace('varying vec3 vWD;','').replace(/vec3 haze\([\s\S]*$/,'')}
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 vec3 smp(sampler2D s,vec3 d,float yaw){float el=degrees(asin(clamp(d.y,-1.,1.)));vec2 u=vec2(atan(d.x,-d.z)/6.2831853+.5+yaw,1.-clamp((90.-el)/95.4,0.,.995));u.x=fract(u.x);vec3 c=textureGrad(s,u,vec2(dFdx(vD.x)*.16,0.),vec2(0.,dFdy(vD.y)*.6)).rgb;return c;}
 void main(){vec3 d=normalize(vD);vec3 a=smp(sA,d,yA)*tA*eA,b=smp(sB,d,yB)*tB*eB;vec3 c=mix(a,b,mixv);
  float s=max(dot(d,uSun),0.);c+=sunC*(pow(s,1400.)*60.+pow(s,90.)*.8+pow(s,12.)*.12)*sunK;
  if(starK>0.&&d.y>.02){vec2 g=vec2(atan(d.x,-d.z)*60.,d.y*90.);vec2 i=floor(g);float r=h(i);c+=starK*step(.985,r)*smoothstep(.35,.0,length(fract(g)-.5))*(.5+.5*sin(uTime*2.+r*90.))*.9;}
  float hz=exp(-max(d.y,0.)*7.);hz=d.y<0.?1.:hz*.9;c=mix(c,hazeCol(d),hz*clamp(uFogD*150.,.35,.96));c+=uFlash*vec3(.6,.7,.9)*(.4+.6*h(floor(d.xz*3.)));
  gl_FragColor=vec4(c,1.);}`;
export class Sky{
  constructor(renderer){this.r=renderer;this.tx={};const w=new T.DataTexture(new Uint8Array([128,140,160,255]),1,1);w.colorSpace=T.SRGBColorSpace;w.needsUpdate=true;
    this.u={...U,sA:{value:w},sB:{value:w},mixv:{value:0},yA:{value:0},yB:{value:0},eA:{value:1},eB:{value:1},tA:{value:new T.Color(1,1,1)},tB:{value:new T.Color(1,1,1)},sunC:{value:new T.Color(1,.8,.5)},sunK:{value:1},starK:{value:0}};
    const m=new T.ShaderMaterial({uniforms:this.u,side:T.BackSide,depthWrite:false,depthTest:true,vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,fragmentShader:SKYF});
    this.mesh=new T.Mesh(new T.SphereGeometry(10,48,32),m);this.mesh.frustumCulled=false;this.mesh.renderOrder=1000;this.pm=new T.PMREMGenerator(renderer)}
  async load(base,names){const L=new T.TextureLoader();await Promise.all(names.map(async n=>{const t=await L.loadAsync(`${base}${n}.webp`);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.generateMipmaps=false;t.minFilter=T.LinearFilter;this.tx[n]=t}))}
  env(){ // bake the current sky into lighting for reflections and ambient light
    const s=new T.Scene();const k=this.u.sunK.value,m=this.mesh.clone();this.u.sunK.value=0;s.add(m);const rt=this.pm.fromScene(s,0,.1,100);this.u.sunK.value=k;return rt}
}
// ---------- post
const FS=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Post{
  constructor(r){this.r=r;this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new T.Scene();this.q=new T.Mesh(new T.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc.add(this.q);
    const M=(f,u)=>new T.ShaderMaterial({uniforms:u,vertexShader:FS,fragmentShader:f,depthTest:false,depthWrite:false});
    this.down=M(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float first;void main(){vec3 c=vec3(0);vec4 o=vec4(-1,1,0,.5);
      c+=texture2D(t,v).rgb*4.;c+=(texture2D(t,v+px*vec2(-1,-1)).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb+texture2D(t,v+px*vec2(1,1)).rgb);c/=8.;
      if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(1.2,4.,l);c=min(c,vec3(14.));}gl_FragColor=vec4(c,1.);}`,{t:{value:null},px:{value:new T.Vector2()},first:{value:0}});
    this.up=M(`varying vec2 v;uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=2.*(texture2D(t,v+px*vec2(1,0)).rgb+texture2D(t,v-px*vec2(1,0)).rgb+texture2D(t,v+px*vec2(0,1)).rgb+texture2D(t,v-px*vec2(0,1)).rgb);
      c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb;gl_FragColor=vec4(texture2D(b,v).rgb+c/16.*k,1.);}`,{t:{value:null},b:{value:null},px:{value:new T.Vector2()},k:{value:1}});
    this.ray=M(`varying vec2 v;uniform sampler2D t,d;uniform vec2 s;uniform float k;float n(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      void main(){vec2 dl=(s-v)*.72/28.;vec2 p=v+dl*n(v*913.);float w=1.;vec3 c=vec3(0);for(int i=0;i<28;i++){float z=texture2D(d,p).r;vec3 a=texture2D(t,p).rgb;c+=min(a,vec3(3.5))*step(.99999,z)*w;w*=.955;p+=dl;}
      gl_FragColor=vec4(c/28.*k,1.);}`,{t:{value:null},d:{value:null},s:{value:new T.Vector2()},k:{value:1}});
    this.fin=M(`varying vec2 v;uniform sampler2D t,bl,ry;uniform vec2 c,pl,res;uniform float blur,bloom,exp,vig,time,sat,con,ab,flash,drops,fade;uniform vec3 lift,gain;
      float n(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      vec3 agx(vec3 x){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
        x=A*x;x=clamp((log2(max(x,1e-10))+12.47393)/(4.026069+12.47393),0.,1.);vec3 x2=x*x,x4=x2*x2;return 15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232;}
      vec3 agxo(vec3 x){const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return B*x;}
      vec2 drop(vec2 u){vec2 o=vec2(0);for(int i=0;i<2;i++){float s=i==0?9.:17.;vec2 g=u*vec2(res.x/res.y,1.)*s;vec2 id=floor(g);float r=n(id+float(i)*7.);vec2 f=fract(g)-.5-(vec2(n(id+3.),n(id+5.))-.5)*.5;float life=fract(time*.35+r*9.);float R=.22*r*(1.-life);float d=length(f);if(r>.62&&d<R)o+=f*(1.-d/R)*-.35;}return o;}
      void main(){vec2 u=v;if(drops>.01)u+=drop(v)*drops;vec2 d=u-c;float asp=res.x/res.y;float r=length(d*vec2(asp,1.));
       vec2 e=(u-pl)*vec2(asp,1.);float mk=smoothstep(.12,.42,length(e*vec2(1.25,.62)));float b=blur*smoothstep(.12,1.05,r)*mk;
       vec3 s=vec3(0);float w=0.;float j=n(v*res+time)-.5;for(int i=0;i<BN;i++){float k=(float(i)+j)/float(BN);float ww=1.-.35*k;s+=texture2D(t,u-d*b*k).rgb*ww;w+=ww;}s/=w;
       if(ab>0.){vec2 q=d*ab*r;s.r=mix(s.r,texture2D(t,u+q-d*b*.5).r,.6);s.b=mix(s.b,texture2D(t,u-q-d*b*.5).b,.6);}
       s+=texture2D(bl,u).rgb*bloom+texture2D(ry,u).rgb;s*=exp;s=s*gain+lift*.02;
       s=agxo(agx(max(s,0.)));float l=dot(s,vec3(.2126,.7152,.0722));s=mix(vec3(l),s,sat);s=(s-.5)*con+.5;s=pow(max(s,0.),vec3(1.0));
       s*=1.-vig*smoothstep(.35,1.25,length((v-.5)*vec2(min(asp,1.4),1.)*1.45));s+=(n(v*res+fract(time)*61.)-.5)*.022;s=mix(s,vec3(1.),flash);s*=fade;gl_FragColor=vec4(s,1.);}`,
      {t:{value:null},bl:{value:null},ry:{value:null},c:{value:new T.Vector2(.5,.55)},pl:{value:new T.Vector2(.5,.35)},res:{value:new T.Vector2()},blur:{value:.06},bloom:{value:.5},exp:{value:1},vig:{value:.35},time:{value:0},sat:{value:1.15},con:{value:1.08},ab:{value:0},flash:{value:0},drops:{value:0},fade:{value:1},lift:{value:new T.Vector3()},gain:{value:new T.Vector3(1,1,1)}});
    this.fin.defines={BN:Q.tier>1?12:Q.tier?8:5};}
  size(w,h){for(const t of this.all||[])t.dispose();const O={type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false};
    this.A=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:Q.tier>0?4:0});this.A.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);this.D=[];this.B=[];let a=w>>1,b=h>>1;
    const n=Q.tier?6:5;for(let i=0;i<n;i++){this.D.push(new T.WebGLRenderTarget(Math.max(a,2),Math.max(b,2),O));if(i<n-1)this.B.push(new T.WebGLRenderTarget(Math.max(a,2),Math.max(b,2),O));a>>=1;b>>=1}
    this.G=new T.WebGLRenderTarget(w>>2,h>>2,O);this.all=[this.A,this.G,...this.D,...this.B];this.fin.uniforms.res.value.set(w,h);this.w=w;this.h=h}
  pass(m,o){this.q.material=m;this.r.setRenderTarget(o);this.r.render(this.sc,this.cam)}
  render(scene,cam,sunScreen,rayK){const r=this.r;r.setRenderTarget(this.A);r.render(scene,cam);const au=r.autoClear,sh=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;
    let src=this.A;this.D.forEach((d,i)=>{const u=this.down.uniforms;u.t.value=src.texture;u.px.value.set(1/src.width,1/src.height);u.first.value=i?0:1;this.pass(this.down,d);src=d});
    for(let i=this.B.length-1;i>=0;i--){const u=this.up.uniforms;const t=i==this.B.length-1?this.D[i+1]:this.B[i+1];u.t.value=t.texture;u.b.value=this.D[i].texture;u.px.value.set(1/t.width,1/t.height);u.k.value=1.15;this.pass(this.up,this.B[i])}
    const g=this.ray.uniforms;g.t.value=this.A.texture;g.d.value=this.A.depthTexture;g.s.value.copy(sunScreen);g.k.value=rayK;if(rayK>0&&Q.tier>0)this.pass(this.ray,this.G);else{r.setRenderTarget(this.G);r.setClearColor(0,1);r.clear()}
    const f=this.fin.uniforms;f.t.value=this.A.texture;f.bl.value=this.B[0].texture;f.ry.value=this.G.texture;this.pass(this.fin,null);r.shadowMap.autoUpdate=sh}
}
