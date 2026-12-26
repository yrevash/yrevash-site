// Everything you see around the track: city, stations, weather, sea.
import * as T from 'three';
import{U,Q,hazePatch,uber,Pools,Sky,Post,loadArray,loadPieces}from'./gfx.js';
import{LOOK,STATIONS}from'./zones.js';
export const SEG=300,PLAT=120,START=30;                  // metres between stations, platform length, first station
export const stAt=i=>START+i*SEG;
export const stOf=s=>Math.max(0,Math.min(STATIONS.length-1,Math.floor((s-START)/SEG)));
export function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=n=>{let x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
export const LIV=[[[.80,.77,.72],[.27,.07,.36]],[[.80,.77,.72],[.27,.07,.36]],[[.82,.56,.13],[.34,.05,.05]],[[.76,.78,.80],[.04,.13,.38]]]; // cream+violet, old yellow+maroon, silver+blue
const WC=[[.62,.55,.43],[.70,.62,.50],[.52,.56,.52],[.66,.50,.42],[.74,.70,.62],[.56,.60,.64],[.70,.60,.36],[.58,.45,.42]],TC=[[.55,.50,.43],[.8,.77,.7],[.35,.22,.16],[.4,.44,.42],[.72,.68,.6]];
const SETS={old:['b_old1','b_old2','b_old3','b_chawl','b_old1','b_tower1','b_old2'],new:['b_tower1','b_old3','b_tower2','b_glass','b_old1','b_tower1'],shack:['b_shack','b_shack','b_old2','b_shack','b_shack'],mill:['b_mill','b_glass','b_tower2','b_chawl','b_glass','b_old3'],sea:['b_deco','b_old3','b_deco','b_deco','b_old1'],end:['b_deco','b_old3','b_deco']};
export const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const DEV='"Kohinoor Devanagari","Noto Sans Devanagari","Nirmala UI",Mangal,sans-serif',LAT='"Avenir Next Condensed","Arial Narrow","Roboto Condensed",Impact,sans-serif';
const fit=(x,t,w,s,font,wt=800)=>{do{x.font=`${wt} ${s}px ${font}`;s-=2}while(x.measureText(t).width>w&&s>8)};
export class World{
  constructor(renderer,scene,cam){Object.assign(this,{r:renderer,scene,cam});this.mat=uber();this.pools=new Pools(scene,this.mat);this.sky=new Sky(renderer);scene.add(this.sky.mesh);this.post=new Post(renderer);
    const s=this.sun=new T.DirectionalLight(0xffffff,3);s.castShadow=true;const k=Q.tier>1?2048:1024;s.shadow.mapSize.set(k,k);Object.assign(s.shadow.camera,{left:-26,right:26,top:34,bottom:-30,near:5,far:210});s.shadow.bias=-.0005;s.shadow.normalBias=.05;scene.add(s,s.target);
    this.fill=new T.PointLight(0xffd9a0,0,16,1.6);this.fill.position.set(0,4,2);scene.add(this.fill);
    this.build={'1':{list:[],s:-60,n:0},'-1':{list:[],s:-60,n:0}};this.view=Q.tier>1?420:Q.tier?320:230;this.look=null;this.moving=[];this.flash=0;this.nextFlash=6;this.t=0}
  async load(prog=()=>{}){const N=[null,'corr','wcorr','peel','conc','ballast','plaster','damp','brick','asph'];const sz=Q.tier?1024:512;let n=0;const tick=p=>p.then(x=>(prog(++n/7),x));
    const[a,b,tr,st,pr,ci]=await Promise.all([tick(loadArray(N,'c',true,sz,'assets/tex/')),tick(loadArray(N,'n',false,sz,'assets/tex/')),tick(loadPieces('assets/env/','trains')),tick(loadPieces('assets/env/','station')),tick(loadPieces('assets/env/','props')),tick(loadPieces('assets/env/','city')),tick(this.sky.load('assets/sky/',['gold','alto','rain','sunset','dusk']))]);
    U.uTA.value=a;U.uTN.value=b;const P=this.pools;const cap={coach:40,cab:14,coach_lo:110,cab_lo:26,track:300,ground:60,wire:60,gantry:14,plat:44,canopy:36,wall:60,coin:160,b_far:10,creek:16};
    for(const S of[tr,st,pr,ci])for(const k in S){const no=/^(ground|wire|b_far|track|terminus|p_|coin|island|iramp|plat$|creek)/.test(k);P.add(k,S[k],cap[k]||18,{cast:!no});
      if(/^(b_|plat|canopy|wall|drive|lamp|mast|stall|bench|nameboard|weigh|hoarding)/.test(k)){const g=S[k].clone();const f=(at,n)=>{const A=g.attributes[at].array.slice();for(let i=0;i<A.length;i+=n)A[i]=-A[i];g.setAttribute(at,new T.BufferAttribute(A,n,g.attributes[at].normalized))};f('position',3);f('normal',4);const I=g.index.array.slice();for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.setIndex(new T.BufferAttribute(I,1));g.userData=S[k].userData;P.add(k+'~',g,cap[k]||18,{cast:!no})}}
    for(const n of['p_chai','p_magnet','p_umbrella','p_pass','coin'])P.p[n].m.castShadow=n=='coin';
    this.width={};for(const k in ci)if(k.startsWith('b_'))this.width[k]=-ci[k].userData.lo[2];
    this.trees();this.signs();this.water();this.rain();this.bay();return this}
  // ---------- plants
  trees(){const leaf=cv(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);const r=rng(5);for(let i=0;i<150;i++){const a=r()*6.28,d=Math.sqrt(r())*104,px=128+Math.cos(a)*d,py=128+Math.sin(a)*d;x.save();x.translate(px,py);x.rotate(r()*6.28);const g=60+r()*95|0;x.fillStyle=`rgb(${g*.62|0},${g},${g*.28|0})`;x.beginPath();x.ellipse(0,0,15,6.5,0,0,6.3);x.fill();x.restore()}});
    const m=hazePatch(new T.MeshStandardMaterial({map:leaf,alphaTest:.45,side:T.DoubleSide,roughness:.75}),s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normal*sin(uTime*1.3+position.y*2.+position.x)*.04;').replace('#include <common>','#include <common>\nuniform float uTime;');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <aomap_fragment>','reflectedLight.indirectSpecular*=.2;reflectedLight.directSpecular*=.3;')});
    const mk=(seed,H,R,flat)=>{const r=rng(seed),p=[],n=[],u=[],c=[];const quad=(o,s,a,b)=>{const e=new T.Euler(a,b,r()*6),X=new T.Vector3(s,0,0).applyEuler(e),Y=new T.Vector3(0,s,0).applyEuler(e);const nn=o.clone().sub(new T.Vector3(0,H-R*.4,0)).normalize();for(const[q,w,uu,vv]of[[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,-1,0,0],[1,1,1,1],[-1,1,0,1]]){p.push(o.x+X.x*q+Y.x*w,o.y+X.y*q+Y.y*w,o.z+X.z*q+Y.z*w);n.push(nn.x,nn.y,nn.z);u.push(uu,vv)}};
      const blobs=[...Array(6)].map(()=>new T.Vector3((r()-.5)*R*1.5,H+(r()-.35)*R*.9*flat,(r()-.5)*R*1.5));for(const b of blobs)for(let i=0;i<13;i++){const d=new T.Vector3(r()-.5,r()-.4,r()-.5).normalize().multiplyScalar(R*.52*(.6+r()*.5));quad(b.clone().add(d),R*.30,r()*3,r()*6)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g};
    const trunk=(H,R)=>{const g=new T.CylinderGeometry(.13,.26,H,7);g.translate(0,H/2-.4,0);return g};const bark=hazePatch(new T.MeshStandardMaterial({color:0x4a3a2c,roughness:.95}));
    [[3,5.6,3.2,1],[7,7.4,3.8,.8],[12,4.4,2.6,1.1]].forEach(([s,H,R,f],i)=>{this.pools.add('tree'+i,mk(s,H,R,f),70,{mat:m});this.pools.add('trunk'+i,trunk(H,R),70,{mat:bark})});
    const bush=mk(31,.35,.8,.5);this.pools.add('bush',bush,150,{mat:m,cast:false});
    // coconut palm
    const fr=cv(128,512,(x,w,h)=>{const r=rng(2);x.strokeStyle='#6d7a34';x.lineWidth=5;x.beginPath();x.moveTo(64,512);x.lineTo(64,10);x.stroke();for(let i=0;i<62;i++)for(const s of[-1,1]){const y=490-i*7.8,l=58*Math.sin(Math.min(1,(i+5)/30)*1.5)*(1-i/80);x.strokeStyle=`rgb(${60+r()*50|0},${95+r()*50|0},40)`;x.lineWidth=4.2;x.beginPath();x.moveTo(64,y);x.quadraticCurveTo(64+s*l*.6,y-10,64+s*l,y+12);x.stroke()}});
    const pm=hazePatch(new T.MeshStandardMaterial({map:fr,alphaTest:.4,side:T.DoubleSide,roughness:.6}));const P=[],N=[],V=[];for(let i=0;i<13;i++){const a=i*2.4,dr=.15+(i%4)*.24;let pv=new T.Vector3(0,10,0),el=1.0-dr*1.6;const rows=[];for(let j=0;j<=5;j++){const sd=new T.Vector3(-Math.sin(a),0,Math.cos(a)).multiplyScalar(.75);rows.push([pv.clone().sub(sd),pv.clone().add(sd),j/5]);pv=pv.clone().add(new T.Vector3(Math.cos(a)*Math.cos(el),Math.sin(el),Math.sin(a)*Math.cos(el)).multiplyScalar(.78));el-=.38}for(let j=0;j<5;j++){const[A,B,t0]=rows[j],[C,D,t1]=rows[j+1];for(const[v,uu,vv]of[[A,0,t0],[B,1,t0],[D,1,t1],[A,0,t0],[D,1,t1],[C,0,t1]]){P.push(v.x,v.y,v.z);N.push(0,1,0);V.push(uu,vv)}}}
    const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(P,3));pg.setAttribute('normal',new T.Float32BufferAttribute(N,3));pg.setAttribute('uv',new T.Float32BufferAttribute(V,2));this.pools.add('palm',pg,30,{mat:pm});const pt=new T.CylinderGeometry(.13,.2,10.4,7);pt.translate(0,4.8,0);this.pools.add('palmt',pt,30,{mat:bark})}
  // ---------- signs with text
  plane(name,tex,w,h,cap=12,glow=0){const g=new T.PlaneGeometry(w,h);const m=hazePatch(new T.MeshStandardMaterial(glow?{map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:glow,roughness:.6}:{map:tex,roughness:.6}));m.userData.glow=glow;this.pools.add(name,g,cap,{mat:m,cast:false});return m}
  signs(){this.bt=[0,1].map(i=>({i:-1,m:this.plane('st'+i,cv(4,4,()=>{}),3.1,1.22,40)}));this.lt=[0,1].map(i=>this.plane('led'+i,cv(4,4,()=>{}),1.8,.5,24,2.4));
    const T1=(bg,fg,l1,l2,l3,f1=DEV)=>cv(1024,460,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';fit(x,l1,w-90,190,f1,900);x.fillText(l1,w/2,h*.36);fit(x,l2,w-110,84,LAT,800);x.fillText(l2,w/2,h*.68);if(l3){fit(x,l3,w-120,42,LAT,600);x.globalAlpha=.8;x.fillText(l3,w/2,h*.87)}x.globalAlpha=1;x.strokeStyle=fg;x.lineWidth=8;x.strokeRect(18,18,w-36,h-36)});
    const ads=[T1('#b3171b','#ffe27a','गरम वडा पाव','BHAU VADA PAV · DADAR SPECIAL','Burns your tongue. Fixes your day.'),T1('#0c3a6b','#ffffff','UDAAN CLASSES','CRACK ANY EXAM. EVEN VIVA.','100% result* (*of those who passed)',LAT),T1('#f2ead6','#7a1c12','1 RK SEA VIEW','ONLY ₹2.4 CRORE','Sea visible from the terrace of the next building',LAT),T1('#12351f','#ffd34d','कटिंग चाय','CUTTING CHAI. FULL ENERGY.','Ask your ticket checker, he needs one'),T1('#101418','#ffb52e','yrevash.com','THIS GAME WAS MADE HERE','@yrevash everywhere',LAT),T1('#e8b414','#141414','टिकट घ्या!','NO TICKET? ₹250 FINE.','Cheaper than running, honestly')];
    this.ads=ads.length;ads.forEach((t,i)=>this.plane('ad'+i,t,9.9,4.4,6,.5));
    this.plane('danger',cv(768,180,(x,w,h)=>{x.fillStyle='#f3efe4';x.fillRect(0,0,w,h);x.fillStyle='#b01010';x.textAlign='center';x.textBaseline='middle';x.font=`900 92px ${DEV}`;x.fillText('खतरा 25,000 V',w/2,h*.38);x.font=`800 40px ${LAT}`;x.fillText('DANGER  ·  HIGH VOLTAGE',w/2,h*.8)}),2.8,.66,14);
    this.plane('fobs',cv(1024,160,(x,w,h)=>{x.fillStyle='#0b2a63';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textBaseline='middle';x.textAlign='center';x.font=`800 66px ${DEV}`;x.fillText('चर्चगेट कडे  →  To Churchgate',w/2,h/2+4)}),6.6,.92,6);
    this.dest=[0,1].map(i=>this.plane('dest'+i,cv(384,72,(x,w,h)=>{x.fillStyle='#050505';x.fillRect(0,0,w,h);x.fillStyle='#ffb11f';x.textAlign='center';x.textBaseline='middle';x.font=`800 54px ${DEV}`;x.fillText(['चर्चगेट  F','बोरीवली  S'][i],w/2,h/2+4)}),1.35,.26,20,3));
    this.plane('endsign',cv(1024,140,(x,w,h)=>{x.fillStyle='#eeae14';x.fillRect(0,0,w,h);x.fillStyle='#111';x.textAlign='center';x.textBaseline='middle';x.font=`900 100px ${DEV}`;x.fillText('चर्चगेट  CHURCHGATE',w/2,h/2+6)}),17,2.3,3,.8)}
  setStation(i){const k=i%2;const b=this.bt[k];if(b.i==i)return;b.i=i;const[en,mr,hi]=STATIONS[i];b.m.map.dispose();b.m.map=cv(768,300,(x,w,h)=>{x.fillStyle='#f0ab10';x.fillRect(0,0,w,h);x.strokeStyle='#111';x.lineWidth=7;x.strokeRect(12,12,w-24,h-24);x.fillStyle='#111';x.textAlign='center';x.textBaseline='middle';fit(x,mr,w-80,92,DEV,800);x.fillText(mr,w/2,72);fit(x,hi,w-80,76,DEV,700);x.fillText(hi,w/2,154);fit(x,en.toUpperCase(),w-80,84,LAT,800);x.fillText(en.toUpperCase(),w/2,238)});b.m.needsUpdate=true;
    const L=this.lt[k];L.map.dispose();const t=cv(512,142,(x,w,h)=>{x.fillStyle='#060504';x.fillRect(0,0,w,h);x.fillStyle='#ff9d18';x.textBaseline='middle';x.font=`800 46px ${DEV}`;x.fillText('चर्चगेट',18,42);x.textAlign='right';x.fillText(['12:0','09:1','18:4'][i%3]+i%10,w-18,42);x.textAlign='left';x.fillStyle='#39e05c';x.font=`700 40px ${LAT}`;x.fillText(i%2?'F  12 CAR  PF '+(i%4+1):'S  15 CAR  PF '+(i%4+1),18,102);x.globalCompositeOperation='destination-out';x.fillStyle='rgba(0,0,0,.55)';x.globalCompositeOperation='source-over';x.fillStyle='rgba(0,0,0,.5)';for(let q=0;q<w;q+=4)x.fillRect(q,0,1.4,h);for(let q=0;q<h;q+=4)x.fillRect(0,q,w,1.4)});L.map=t;L.emissiveMap=t;L.needsUpdate=true}
  // ---------- water, rain, bay lights
  water(){const m=new T.MeshStandardMaterial({color:0x10201f,roughness:.09,metalness:0});hazePatch(m,s=>{s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      uniform float uTime,uScroll;float hh(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float nn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
      float wv(vec2 p){return nn2(p*.22+uTime*.35)*.9+nn2(p*.6-uTime*.5)*.4+nn2(p*1.7+uTime*.9)*.16;}`).replace('#include <normal_fragment_maps>',`{vec3 wp=vWD+cameraPosition;vec2 p=vec2(wp.x,wp.z-uScroll);float e=.12;float a=wv(p);vec3 nw=normalize(vec3((a-wv(p+vec2(e,0.)))*1.6,e*5.5,(a-wv(p+vec2(0.,e)))*1.6));float fl=exp(-length(vWD)*.006);nw=normalize(mix(vec3(0,1,0),nw,.35+.65*fl));normal=normalize(mat3(viewMatrix)*nw);}`)});
    const g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);this.sea=new T.Mesh(g,m);this.sea.receiveShadow=false;this.sea.frustumCulled=false;this.scene.add(this.sea)}
  rain(){const n=Q.tier>1?2600:1300,p=new Float32Array(n*18),r=rng(9);for(let i=0;i<n;i++){const x=r(),y=r(),z=r();[[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]].forEach(([a,b],j)=>{p.set([x+a*2+4*(a<0?0:0),y,z],i*18+j*3)})}
    const q=new Float32Array(n*12),base=new Float32Array(n*18);const r2=rng(9);for(let i=0;i<n;i++){const x=r2(),y=r2(),z=r2();[[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]].forEach(([a,b],j)=>{base.set([x,y,z],i*18+j*3);q.set([a,b],i*12+j*2)})}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(base,3));g.setAttribute('q',new T.BufferAttribute(q,2));
    this.rainU={k:{value:0},uTime:U.uTime,d:{value:0},sp:{value:15},dry:{value:0}};const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.NormalBlending,uniforms:this.rainU,vertexShader:`attribute vec2 q;uniform float uTime,d,sp;varying float a;void main(){vec3 p=position;vec3 b=vec3(34.,16.,46.);float f=17.+p.x*7.;p.y=fract(p.y-uTime*f/16.);p.z=fract(p.z+d/46.);p.x=fract(p.x-uTime*.03);
      vec3 w=(p-vec3(.5,.0,1.))*b+vec3(cameraPosition.x,cameraPosition.y-7.,cameraPosition.z);vec3 v=normalize(vec3(-.8,-f,sp*.75));vec3 e=w+v*(q.y*(.55+sp*.02));vec3 s=normalize(cross(v,cameraPosition-w))*.008*(1.+length(w-cameraPosition)*.10);e+=s*q.x;a=smoothstep(0.,5.,cameraPosition.z-w.z)*(1.-q.y*.7);gl_Position=projectionMatrix*viewMatrix*vec4(e,1.);}`,fragmentShader:`varying float a;uniform float k;void main(){gl_FragColor=vec4(vec3(.62,.70,.78),a*.30*k);}`});
    this.rainM=new T.Mesh(g,m);this.rainM.frustumCulled=false;this.rainM.renderOrder=1200;this.scene.add(this.rainM)}
  bay(){ // curve of street lights across the sea, with reflections
    const n=90,p=[],u=[],c=[];for(let i=0;i<n;i++){const t=i/(n-1),x=-34-Math.sin(t*2.5)*250,z=-30-t*640,s=.8+t*1.9;for(const[r,h,w]of[[0,1.1,.9],[1,9,.8]])for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){p.push(x+a*s*w,r?-3.2-h*s*.5+b*h*s*.5:4+b*s*h,z);u.push(a,b,r)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('u',new T.Float32BufferAttribute(u,3));this.bayU={k:{value:0},uTime:U.uTime};
    this.bayM=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:this.bayU,vertexShader:`attribute vec3 u;varying vec3 v;varying float s;void main(){v=u;s=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 v;varying float s;uniform float k,uTime;void main(){float a=v.z<.5?exp(-dot(v.xy,v.xy)*5.):exp(-v.x*v.x*5.)*(1.-abs(v.y))*(.35+.25*sin(v.y*40.+uTime*5.+s));gl_FragColor=vec4(vec3(1.,.66,.30)*a*k*2.2,1.);}`}));this.bayM.frustumCulled=false;this.bayM.renderOrder=1100;this.scene.add(this.bayM)}
  // ---------- look
  setLook(key){if(this.look==key)return;this.look=key;const L=this.L=LOOK[key];const a=L.sunAz*Math.PI/180,e=L.sunEl*Math.PI/180;U.uSun.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));
    U.uFogC.value.setRGB(...L.fog);U.uFogS.value.setRGB(...L.glow);U.uFogD.value=L.fD;U.uFogH.value=L.fH;U.uNight.value=L.night;const u=this.sky.u;u.sA.value=u.sB.value=this.sky.tx[L.sky];u.yA.value=u.yB.value=L.yaw;u.eA.value=u.eB.value=L.eS;u.tA.value.setRGB(...L.tint);u.tB.value.copy(u.tA.value);u.sunC.value.setRGB(...L.sunC);u.sunK.value=L.sunK;u.starK.value=L.star||0;
    this.sun.color.setRGB(...L.sunC);this.sun.intensity=L.sunI;this.envs??={};this.scene.environment=(this.envs[key]??=this.sky.env()).texture;this.scene.environmentIntensity=L.amb;
    const f=this.post.fin.uniforms;f.exp.value=L.exp;f.gain.value.set(...L.gain);f.lift.value.set(...L.lift);f.sat.value=L.sat;f.con.value=L.con;f.bloom.value=L.bloom}
  prewarm(){for(const k in LOOK){this.look=null;this.setLook(k)}}
  setAt(s){return s<START?STATIONS[0][4]:STATIONS[stOf(s)][4]}
  lookAt(s){if(this.shedAt(s+8))return'shed';return STATIONS[stOf(s-6)][3]}
  creekAt(s){const a=stAt(10)+PLAT+40;return s>a&&s<a+130}       // between Bandra and Mahim
  seaAt(s){return s>stAt(18)+PLAT+20&&s<stAt(21)-60}               // Charni Road to Marine Lines
  shedAt(s){return s>=stAt(21)-20}
  extend(side,to){const B=this.build[side];while(B.s<to){const r=rng(B.n*977+(side>0?1:5)*31);B.n++;const s=B.s;if(this.creekAt(s+10)||this.creekAt(s-10)||(side<0&&this.seaAt(s+15))||this.shedAt(s+20)){B.s+=20;continue}const set=SETS[this.setAt(s)],k=set[Math.floor(r()*set.length)],w=this.width[k];
      const x=(k=='b_shack'?18.9:21.5+r()*3)+(k=='b_glass'||k.startsWith('b_tower')?6+r()*8:0);B.list.push({k:k+(side<0?'~':''),s,w,x:x*side,a:WC[Math.floor(r()*WC.length)],b:TC[Math.floor(r()*TC.length)],seed:r()});
      if(r()<.45&&k!='b_shack')B.list.push({tree:1+Math.floor(r()*3),s:s+w+1.5,w:4,x:side*(19.6+r()*2),h:.8+r()*.5,seed:r()});if(k=='b_shack'){const k2=['b_tower1','b_old3','b_tower2'][Math.floor(r()*3)];B.list.push({k:k2+(side<0?'~':''),s,w:22,x:side*36,a:WC[Math.floor(r()*8)],b:TC[1],seed:r()})}
      B.s+=w+(r()<.35?3+r()*7:.8+r())}while(B.list.length&&B.list[0].s+60<this.D-40)B.list.shift()}
  update(D,dt,sp,opt={}){this.D=D;this.t+=dt;U.uTime.value=this.t;U.uScroll.value=D%997; // small range keeps noise precise
    const P=this.pools,V=this.view;P.begin();const Z=s=>-(s-D);this.setLook(opt.look||this.lookAt(D));const night=U.uNight.value;
    // weather eases in
    const L=this.L,k=Math.min(1,dt*.5);U.uWet.value+=((L.wet)-U.uWet.value)*(opt.snap?1:k);U.uRain.value+=(L.rain-U.uRain.value)*(opt.snap?1:k*1.5);const inside=opt.inside||0;this.rainU.k.value=U.uRain.value*(1-inside);this.rainU.d.value=D%46;this.rainU.sp.value=sp;this.rainM.visible=this.rainU.k.value>.02;
    if(L.rain>.5){this.nextFlash-=dt;if(this.nextFlash<0){this.nextFlash=5+Math.random()*8;this.flash=1;opt.onFlash&&opt.onFlash()}}this.flash=Math.max(0,this.flash-dt*3.2);const fl=this.flash>0?this.flash*(Math.sin(this.t*50)>-.3?1:.3):0;U.uFlash.value=fl*.8;
    const s0=Math.floor((D-28)/10),s1=Math.floor((D+V)/10);const stEnd=stAt(21);
    for(let i=s0;i<=s1;i++){const s=i*10,z=Z(s);if(s>stEnd+PLAT)break;const creek=this.creekAt(s)&&this.creekAt(s+10);const isl=this.isle&&this.isle(s+5);
      if(!isl)for(const x of[-4,0,4])P.draw('track',x,creek?.0:0,z);if(isl||(this.isle&&(this.isle(s+45)||this.isle(s-45))))for(const x of[-8.6,8.6])P.draw('track',x,0,z);
      if(!creek&&!this.shedAt(s))for(const x of[-14.5,14.5])if(!(x<0&&this.seaAt(s))||1)P.draw('track',x,0,z);
      if(!creek)P.draw('ground',0,0,z);
      if(i%2==0){ // every 20 m
        const j=i/2;if(creek)P.draw('creek',0,0,z);else if(!this.shedAt(s)){const r=j*1.7;const st=stOf(s),in_=s>=stAt(st)&&s<stAt(st)+PLAT&&s>=START;
          for(const sd of[1,-1]){const m=sd<0?'~':'';if(sd<0&&this.seaAt(s)){P.draw('drive~',-18.4,0,z);P.draw('lamp',-18.9,0,z-10,Math.PI);if(j%2)this.palm(-30.5,z-5,j);else P.draw('lamp~',-31.2,.3,z);continue}
            if(this.creekAt(s+20)||this.creekAt(s-20)){for(let q=0;q<3;q++)P.draw('bush',sd*(16+hash(j+q)*8),-.3,z-q*6,hash(j*q)*6,null,null,1.6,1.3,1.6);continue}
            P.draw('wall'+m,18.2*sd,0,z,0,WC[Math.floor(hash(Math.floor(j/4)*3+sd)*8)]);if(hash(j*3.1+sd)>.62){const a=j*7+(sd>0?0:3);P.draw('hoarding'+m,18.6*sd,0,z-3,0);P.draw('ad'+Math.floor(hash(a)*this.ads),18.2*sd,10.5,z-8,sd>0?-Math.PI/2+.0:Math.PI/2)}
            P.draw('mast'+m,17.2*sd,0,z-4);if(!in_&&!isl){const h=hash(j*5.3+sd*2);for(let q=0;q<4;q++){const hh=hash(j*11+q*3+sd);if(hh>.35)P.draw('bush',sd*(7.2+hh*4.6),-.45,z-q*5-hh*3,hh*9,null,null,.6+hh*.7,.5+hh*.8,.6+hh*.7)}if(h>.8)P.draw('signal',6.4*sd,0,z-9);if(h<.12)P.draw('relay',9*sd,-.4,z-12,sd*1.57);if(h>.45&&h<.6)this.tree(1+j%3,10.4*sd,z-7,.8+h*.5,h)}}
          if(j%5==0)P.draw('b_far',95,0,z,0,null,null,1,1,1,hash(j)),this.seaAt(s)||P.draw('b_far~',-95,0,z,0,null,null,1,1,1,hash(j+9))}
        if(i%5==0&&!this.shedAt(s)){P.draw('gantry',0,0,z);for(const x of[-6,-2,2,6])P.draw('wire',x-1,0,z);for(const x of[-14.5,14.5])P.draw('wire',x,0,z)}}
      if(i%5==0&&i%2&&!this.shedAt(s)){P.draw('gantry',0,0,z);for(const x of[-6,-2,2,6])P.draw('wire',x-1,0,z);for(const x of[-14.5,14.5])P.draw('wire',x,0,z)}}
    // buildings
    for(const sd of[1,-1]){this.extend(sd,D+V);for(const b of this.build[sd].list){if(b.s+b.w<D-28||b.s>D+V)continue;if(b.k)P.draw(b.k,b.x,0,Z(b.s),0,b.a,b.b,1,1,1,b.seed);else this.tree(b.tree,b.x,Z(b.s),b.h,b.seed)}}
    // stations
    const a=stOf(D-150),e=stOf(D+V);for(let i=a;i<=e;i++)this.station(i,Z);
    // road bridges where the sky changes
    for(let i=1;i<22;i++)if(STATIONS[i][3]!=STATIONS[i-1][3]){const s=stAt(i)-8;if(s>D-30&&s<D+V)P.draw('rob',0,0,Z(s))}
    // sea and creek
    const cs=stAt(10)+PLAT+40,sea=this.seaAt(D+200)||this.seaAt(D-60)||this.seaAt(D);if(cs>D-200&&cs<D+V+40){this.sea.visible=true;this.sea.position.set(0,-4.2,Z(cs+65));this.sea.scale.set(900,1,1200);this.sea.position.y=-3.4}else if(sea){this.sea.visible=true;this.sea.scale.set(900,1,1700);this.sea.position.set(-482,-2.6,-300)}else this.sea.visible=false;
    this.bayM.visible=sea&&night>.5;this.bayU.k.value=night;
    // passing trains on the outer tracks
    this.traffic(dt,D,Z);
    // plane over Vile Parle
    const ps=stAt(7)-30;if(D>ps-60&&D<ps+230){const t=(D-ps+60)/290;P.draw('plane',70-t*150,46-t*20,-190+t*250,-.55+Math.PI*0,null,null,1,1,1);}
    // terminal
    const te=stEnd;for(let s=te-20;s<te+PLAT;s+=20)if(s>D-30&&s<D+V)P.draw('shed',0,0,Z(s));if(te+PLAT<D+V){P.draw('terminus',0,0,Z(te+PLAT));P.draw('terminus',-23,0,Z(te+PLAT)-.4);P.draw('terminus',23,0,Z(te+PLAT)-.4);P.draw('endsign',0,7.4,Z(te+PLAT)-29.55);for(let q=-2;q<3;q++)P.draw('b_deco',q*24+10,-1,Z(te+PLAT)-46,Math.PI/2,WC[(q+5)%8],TC[1]);if(this.crowd)for(let q=0;q<16;q++){const h=hash(q*3.7);this.crowd(P,(h-.5)*22,1.1,Z(te+PLAT)-6-q*1.3,h,q%2?1:-1)}}}
  tree(t,x,z,h,seed){this.pools.draw('tree'+(t%3),x,0,z,seed*9,null,null,h,h,h);this.pools.draw('trunk'+(t%3),x,0,z,0,null,null,h,h,h)}
  palm(x,z,j){const h=.8+hash(j)*.35;this.pools.draw('palm',x,.2,z,j,null,null,h,h,h);this.pools.draw('palmt',x,.2,z,0,null,null,h,h,h)}
  station(i,Z){const P=this.pools,s=stAt(i),k=i%2,isl=this.isle&&this.isle(s+60);if(Math.abs(Z(s+60))>this.view+80)return;this.setStation(i);const cc=[[[.28,.42,.55],[.62,.64,.62]],[[.30,.46,.36],[.72,.68,.55]],[[.62,.60,.56],[.45,.12,.10]]][i%3];
    const shed=i==21;for(let q=0;q<6;q++){const z=Z(s+q*20);if(isl)continue;for(const sd of[1,-1]){const m=sd<0?'~':'';P.draw('plat'+m,5.95*sd,0,z);if(!shed&&q>0&&q<5)P.draw('canopy'+m,5.95*sd,0,z,0,cc[0],cc[1]);const h=hash(i*17+q*3+sd);
        if(q%2==0){P.draw('nameboard',11.2*sd,1.1,z-3,Math.PI/2+sd*.0);P.draw('st'+k,11.2*sd,3.65,z-2.93,0)}else{P.draw('ledboard',8*sd,1.0,z-10,Math.PI/2);P.draw('led'+k,8*sd,4.65,z-9.84)}
        P.draw('bench',11.6*sd,1.1,z-8,sd>0?0:Math.PI);if(h>.55)P.draw('stall'+m,11.0*sd,1.1,z-14,0,[[.75,.08,.06],[.05,.3,.18],[.05,.2,.5],[.85,.55,.08]][Math.floor(h*37)%4],[[.95,.9,.75],[.9,.6,.1]][q%2]);if(h<.25)P.draw('weigh',11.5*sd,1.1,z-17,sd>0?0:Math.PI);P.draw('bin',10.2*sd,1.1,z-11.5,0,[.05,.35,.15]);
        if(this.crowd)for(let c=0;c<(Q.tier>1?5:3);c++){const hh=hash(i*31+q*7+c*3+sd*2);this.crowd(P,sd*(7.2+hash(hh*99)*4),1.1,z-c*4-hh*3,hh,sd)}}}
    if(!shed&&!isl){const z=Z(s+58);P.draw('fob',0,0,z,0,cc[1]);P.draw('fobs',0,9.12,z+.18)}}
  traffic(dt,D,Z){const M=this.moving;if(M.length<2&&Math.random()<dt*.35){const sd=Math.random()<.5?-1:1;if(!M.some(m=>m.sd==sd)){const op=sd>0;M.push({sd,op,s:op?D+this.view+20:D-260,v:op?-14:27,liv:1+Math.floor(Math.random()*3),n:12})}}
    for(const m of M){m.s+=m.v*dt;if(this.creekAt(D)||this.shedAt(D+200)){m.dead=1;break}const x=14.5*m.sd;for(let c=0;c<m.n;c++){const s=m.s+c*20;if(s<D-40||s>D+this.view)continue;P2(this.pools,c==0&&m.op?'cab':'coach',x,Z(s),m.liv,c)}if(m.op&&m.s>D-5&&m.s<D+this.view)this.pools.draw('dest0',x,3.42,Z(m.s)+.14,0,null,null,1,1,1,0,-.5)}
    this.moving=M.filter(m=>!m.dead&&(m.op?m.s+m.n*20>D-40:m.s<D+this.view))}
  render(aim,sp,opt={}){const c=this.cam;this.sun.position.copy(U.uSun.value).multiplyScalar(100);{const q=(this._q??=new T.Quaternion()),m=(this._m??=new T.Matrix4()),o=(this._o??=new T.Vector3()),z=(this._z??=new T.Vector3());z.set(0,0,0);m.lookAt(this.sun.position,z,this.sun.up);q.setFromRotationMatrix(m);const tx=52/this.sun.shadow.mapSize.x,ty=64/this.sun.shadow.mapSize.y;o.set(aim.x*.5,aim.y*.5,-16).applyQuaternion(q.invert());o.x=Math.round(o.x/tx)*tx;o.y=Math.round(o.y/ty)*ty;o.applyQuaternion(q.invert());this.sun.target.position.copy(o)}this.sun.position.add(this.sun.target.position);
    const v=(this._v??=new T.Vector3()).copy(U.uSun.value).multiplyScalar(500).add(c.position).project(c);const f=this.post.fin.uniforms;f.time.value=this.t;const on=v.z<1&&v.x>-1.6&&v.x<1.6;this.post.render(this.scene,c,(this._s??=new T.Vector2()).set(v.x*.5+.5,v.y*.5+.5),on?this.L.ray*(1-(opt.inside||0)*.6):0)}
}
function P2(P,k,x,z,liv,c){const L=LIV[liv];P.draw(k,x,0,z,0,L[0],L[1],1,1,1,(c*.137+liv*.3)%1)}
