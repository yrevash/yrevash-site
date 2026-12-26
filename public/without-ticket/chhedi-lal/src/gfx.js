// Renderer-wide look: curved world, sky, time of day, particles, post.
import * as THREE from 'three';
import { clamp, lerp, sstep } from './util.js';

// ---- the world curves away from you. Shared uniform objects are injected into every built-in shader.
export const BEND = { x: 0, y: .00052 };
const VB = `vec3 wtBend(vec3 mv, vec2 b, mat4 vm){ float d=max(0.,-mv.z-6.); return mv+mat3(vm)*vec3(b.x*d*d,-b.y*d*d,0.); }`;
THREE.ShaderChunk.common += `\nuniform vec2 uBend;\n`;
THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;',
  `if ( isPerspectiveMatrix( projectionMatrix ) ) { float bd = max( 0., - mvPosition.z - 6. ); mvPosition.xyz += mat3( viewMatrix ) * vec3( uBend.x * bd * bd, - uBend.y * bd * bd, 0. ); }\n\tgl_Position = projectionMatrix * mvPosition;`);
for (const k of ['basic', 'lambert', 'phong', 'standard', 'physical', 'depth', 'points', 'distance', 'toon', 'matcap', 'normal']) if (THREE.ShaderLib[k]) THREE.ShaderLib[k].uniforms.uBend = { value: BEND };

// ---- time of day ------------------------------------------------------------
const c = h => new THREE.Color(h);
const DAY = [
  { n: 'morning', top: c('#2f8fdc'), mid: c('#8fd3ee'), hor: c('#ffdca6'), sun: c('#ffe9bd'), si: 3.5, hs: c('#cfe9ff'), hg: c('#d09a68'), hi: 1.75, night: 0, glow: c('#ffd27a'), cloud: c('#fff6e6'), sx: -.35, sy: .34, exp: 1 },
  { n: 'noon', top: c('#0f72d2'), mid: c('#58bdf0'), hor: c('#cdeff2'), sun: c('#fff7e6'), si: 3.7, hs: c('#d8efff'), hg: c('#c8a27a'), hi: 1.85, night: 0, glow: c('#fff3c8'), cloud: c('#ffffff'), sx: -.2, sy: .8, exp: 1 },
  { n: 'sunset', top: c('#5b4bb8'), mid: c('#ff7f72'), hor: c('#ffc46a'), sun: c('#ffb469'), si: 3.6, hs: c('#ffc9b8'), hg: c('#a3607a'), hi: 1.65, night: .35, glow: c('#ffb03a'), cloud: c('#ff9d86'), sx: .3, sy: .13, exp: 1.02 },
  { n: 'dusk', top: c('#141a5e'), mid: c('#4a3da8'), hor: c('#f0709a'), sun: c('#a9b8ff'), si: 2.1, hs: c('#8d9cff'), hg: c('#8a4a86'), hi: 2.0, night: 1, glow: c('#ff7ab0'), cloud: c('#8a5cc0'), sx: .34, sy: .03, exp: 1.08 },
];
export const PHASE = 700; // metres per time of day
export class Env {
  constructor(scene) {
    this.scene = scene; this.cur = {}; for (const k in DAY[0]) this.cur[k] = DAY[0][k].isColor ? DAY[0][k].clone() : DAY[0][k];
    scene.fog = new THREE.Fog(0xffffff, 62, 235); this.hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); this.sun = new THREE.DirectionalLight(0xffffff, 3); const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(2048, 2048); const sc = s.shadow.camera; sc.left = -13; sc.right = 13; sc.top = 34; sc.bottom = -14; sc.near = 5; sc.far = 90; s.shadow.bias = -.0006; s.shadow.normalBias = .035; s.shadow.intensity = .78; scene.add(this.hemi, s, s.target);
    const u = this.u = { top: { value: this.cur.top }, mid: { value: this.cur.mid }, hor: { value: this.cur.hor }, glow: { value: this.cur.glow }, cloud: { value: this.cur.cloud }, sun: { value: new THREE.Vector3() }, t: { value: 0 }, night: { value: 0 } };
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: u,
      vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); }',
      fragmentShader: `varying vec3 d; uniform vec3 top,mid,hor,glow,cloud,sun; uniform float t,night;
      float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.07+3.1; a*=.5; } return s; }
      void main(){ vec3 v=normalize(d); float y=v.y+.045; vec3 col=mix(hor,mid,smoothstep(0.,.2,y)); col=mix(col,top,smoothstep(.13,.62,y)); float sd=max(dot(v,normalize(sun)),0.);
      col+=glow*(pow(sd,7.)*.38+pow(sd,60.)*.5)*(1.-night*.45); float disc=smoothstep(.9972,.9979,sd); col=mix(col,mix(glow*2.4+.6,vec3(2.),.3),disc*(1.-night));
      if(v.y>.0){ vec2 q=v.xz/(v.y+.13); float f=fb(q*1.15+vec2(t*.006,t*.004)); float m=smoothstep(.5,.74,f)*smoothstep(.02,.16,v.y); float lit=smoothstep(.45,.85,fb(q*1.15+vec2(.12,-.1)+vec2(t*.006,t*.004))); col=mix(col,mix(cloud*1.06,mix(cloud,mid,.45),lit),m*.86);
      if(night>.3){ vec2 g=v.xz/(v.y+.3)*70.; float s=h(floor(g)); vec2 r=fract(g)-.5; col+=step(.987,s)*smoothstep(.22,.0,length(r))*(night-.3)*(1.-m)*smoothstep(.12,.4,v.y); } }
      gl_FragColor=vec4(col,1.); }` })); this.sky.frustumCulled = false; this.sky.renderOrder = -10; scene.add(this.sky);
  }
  update(dist, focus, t, shift = 0) {
    const q = (dist / PHASE + shift) % 4, i = Math.floor(q), f = sstep(.62, 1, q - i), a = DAY[i], b = DAY[(i + 1) % 4], k = this.cur; for (const n in a) if (a[n].isColor) k[n].copy(a[n]).lerp(b[n], f); else if (typeof a[n] === 'number') k[n] = lerp(a[n], b[n], f);
    this.phase = i; this.night = k.night; const u = this.u; u.t.value = t; u.night.value = k.night; u.sun.value.set(k.sx, k.sy, -1); this.scene.fog.color.copy(k.hor).lerp(k.mid, .22); this.hemi.color.copy(k.hs); this.hemi.groundColor.copy(k.hg); this.hemi.intensity = k.hi; this.sun.color.copy(k.sun); this.sun.intensity = k.si;
    // key light sits over the runner's left shoulder so what is ahead is always well lit
    const snap = .4, z = Math.round((focus.z - 8) / snap) * snap; this.sun.target.position.set(0, 0, z); this.sun.position.set(-17, 34, z + 19); this.sun.target.updateMatrixWorld();
  }
}

// ---- particles: one instanced quad cloud ---------------------------------------
export class Particles {
  constructor(scene, n = 420) {
    this.n = n; this.i = 0; this.live = []; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.d = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); for (const x of [this.a, this.b, this.d]) x.setUsage(THREE.DynamicDrawUsage); g.setAttribute('ps', this.a); g.setAttribute('pc', this.b); g.setAttribute('pk', this.d);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uBend: { value: BEND } }, vertexShader: `attribute vec4 ps,pc; attribute vec2 pk; varying vec2 q; varying vec4 col; varying float kind; uniform vec2 uBend; ${VB}
      void main(){ q=position.xy; col=pc; kind=pk.y; vec4 mv=viewMatrix*vec4(ps.xyz,1.); mv.xyz=wtBend(mv.xyz,uBend,viewMatrix); float c=cos(pk.x),s=sin(pk.x); vec2 p=mat2(c,s,-s,c)*position.xy; if(kind>2.5&&kind<3.5) p=position.xy*vec2(.62,abs(cos(pk.x*1.7))+.08)*mat2(c,s,-s,c); if(kind>3.5) p=position.xy*vec2(.06,1.); mv.xy+=p*ps.w; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `varying vec2 q; varying vec4 col; varying float kind; void main(){ float a=1.,r=length(q); vec3 c=col.rgb; if(kind<.5){ a=smoothstep(1.,.25,r); } else if(kind<1.5){ float an=atan(q.y,q.x); float s=.52+.42*cos(an*5.); a=smoothstep(s,s-.12,r); c+=.25*(1.-r); } else if(kind<2.5){ vec2 k=abs(q); a=clamp(.09/(k.x*k.y*9.+.04)-.35,0.,1.)*smoothstep(1.,.2,r); c*=2.2; } else if(kind<3.5){ a=1.; c*=1.-.35*step(.55,fract(q.y*3.))*step(abs(q.x),.7); } else a=(1.-abs(q.y))*.8; if(a*col.a<.01) discard; gl_FragColor=vec4(c,a*col.a); }` }));
    this.m.frustumCulled = false; this.m.renderOrder = 20; g.instanceCount = 0; scene.add(this.m); this.P = Array.from({ length: n }, () => ({ on: false }));
  }
  // kinds: 0 puff, 1 star, 2 sparkle, 3 paper, 4 streak
  emit(o) { const p = this.P[this.i]; this.i = (this.i + 1) % this.n; Object.assign(p, { on: true, t: 0, life: .6, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, s: .2, s1: null, k: 0, r: Math.random() * 6, vr: 0, a: 1, c: [1, 1, 1] }, o); }
  update(dt) { let k = 0; const A = this.a.array, B = this.b.array, D = this.d.array; for (const p of this.P) { if (!p.on) continue; if ((p.t += dt) >= p.life) { p.on = false; continue; } const f = p.t / p.life, d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = (p.vy - p.g * dt) * d; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.vr * dt; if (p.floor !== undefined && p.y < p.floor) { p.y = p.floor; p.vy *= -.35; p.vx *= .7; } A[k * 4] = p.x; A[k * 4 + 1] = p.y; A[k * 4 + 2] = p.z; A[k * 4 + 3] = p.s1 === null ? p.s : lerp(p.s, p.s1, f); B[k * 4] = p.c[0]; B[k * 4 + 1] = p.c[1]; B[k * 4 + 2] = p.c[2]; B[k * 4 + 3] = p.a * (p.hold ? clamp((1 - f) * 4, 0, 1) : 1 - f); D[k * 2] = p.r; D[k * 2 + 1] = p.k; k++; } this.m.geometry.instanceCount = k; this.a.needsUpdate = this.b.needsUpdate = this.d.needsUpdate = true; }
}

// ---- post: half-float MSAA scene -> small bloom -> one grading pass -------------------
const FS = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
export class Post {
  constructor(r) {
    this.r = r; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.q); this.bloom = true;
    const o = { type: THREE.HalfFloatType, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter }; this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.b = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, o));
    const M = (fs, u) => new THREE.ShaderMaterial({ vertexShader: FS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false }); const V2 = () => ({ value: new THREE.Vector2() });
    this.bright = M(`varying vec2 u; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.); vec3 s=min(texture2D(t,u+o*px).rgb,vec3(6.)); float l=max(s.r,max(s.g,s.b)); c+=s*smoothstep(1.35,2.6,l); } gl_FragColor=vec4(c*.25,1.); }`, { t: { value: null }, px: V2() });
    this.blur = M(`varying vec2 u; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,u).rgb*.227; c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316; c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, d: V2() });
    this.fin = M(`varying vec2 u; uniform sampler2D t,b0,b1; uniform float bl,rad,danger,vig,flash,exp,asp; uniform vec3 dcol;
      vec3 tm(vec3 x){ x*=exp; float p=max(x.r,max(x.g,x.b)); float s=.74; if(p>s){ float d=1.-s; float np=1.-d*d/(p+d-s); x*=np/p; float g=1.-1./(.18*(p-np)+1.); x=mix(x,vec3(np),g); } return x; }
      void main(){ vec2 c=u-vec2(.5,.52); vec3 col; float r2=dot(c*vec2(asp,1.),c*vec2(asp,1.)); if(rad>.002){ col=vec3(0.); float w=0.; for(int i=0;i<7;i++){ float k=float(i)/6.; float s=1.-rad*k*smoothstep(.02,.35,r2); vec3 q=texture2D(t,vec2(.5,.52)+c*s).rgb; col+=q; w+=1.; } col/=w; } else col=texture2D(t,u).rgb;
      if(bl>0.) col+=(texture2D(b0,u).rgb*.55+texture2D(b1,u).rgb*.6)*bl; col=tm(col); float l=dot(col,vec3(.2126,.7152,.0722)); col=mix(vec3(l),col,1.13); col=mix(col,col*col*(3.-2.*col),.17); col*=1.-vig*smoothstep(.12,.85,r2); col=mix(col,dcol,danger*smoothstep(.10,.62,r2)); col=mix(col,vec3(1.),flash);
      gl_FragColor=vec4(col,1.); #include <colorspace_fragment>
      }`.replace('; #include', ';\n#include'), { t: { value: null }, b0: { value: null }, b1: { value: null }, bl: { value: 1 }, rad: { value: 0 }, danger: { value: 0 }, vig: { value: .24 }, flash: { value: 0 }, exp: { value: 1 }, asp: { value: 1 }, dcol: { value: new THREE.Color('#c4123a') } }); this.u = this.fin.uniforms;
  }
  size(w, h, samples) { if (samples !== undefined && this.rt.samples !== samples) { this.rt.dispose(); this.rt.samples = samples; } this.rt.setSize(w, h); const a = Math.max(2, w >> 2), b = Math.max(2, h >> 2); this.b[0].setSize(a, b); this.b[1].setSize(a, b); this.b[2].setSize(a >> 1, b >> 1); this.b[3].setSize(a >> 1, b >> 1); this.u.asp.value = Math.min(1.6, w / h); }
  pass(m, to) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  render(scene, cam, out = null) {
    const r = this.r; r.setRenderTarget(this.rt); r.render(scene, cam); const t = this.rt.texture, b = this.b;
    if (this.bloom) { this.bright.uniforms.t.value = t; this.bright.uniforms.px.value.set(1 / this.rt.width, 1 / this.rt.height); this.pass(this.bright, b[0]); const bl = (s, tmp, d) => { const w = 1 / s.width, h = 1 / s.height; this.blur.uniforms.t.value = s.texture; this.blur.uniforms.d.value.set(w, 0); this.pass(this.blur, tmp); this.blur.uniforms.t.value = tmp.texture; this.blur.uniforms.d.value.set(0, h); this.pass(this.blur, d); }; bl(b[0], b[1], b[0]); this.blur.uniforms.t.value = b[0].texture; this.blur.uniforms.d.value.set(0, 0); this.pass(this.blur, b[2]); bl(b[2], b[3], b[2]); }
    this.u.t.value = t; this.u.b0.value = b[0].texture; this.u.b1.value = b[2].texture; this.u.bl.value = this.bloom ? 1 : 0; this.pass(this.fin, out); r.setRenderTarget(null);
  }
}
