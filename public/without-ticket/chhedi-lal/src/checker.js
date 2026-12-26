// Shri Chhedi Lal, T.C.: when he appears, what he does, how he catches you.
import * as THREE from 'three';
import { C, S, face } from './anim.js';
import { Builder } from './geo.js';
import { chaiGeo, person } from './props.js';
import { canvas, tex, DISP } from './atlas.js';
import { L } from './lines.js';
import { Bag, clamp, lerp, damp, sstep, TAU } from './util.js';
import { CHASE_T, ROOF, STATION_GAP, trainFront } from './sim.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), pick = {}; const line = k => (pick[k] ||= new Bag(L[k])).next();
const SIDE = -6.3;
export class Checker {
  constructor(g) {
    this.g = g; const R = this.R = g.checker; this.mode = 'title'; this.gap = 1.3; this.t = 0; this.ph = 0; this.x = 0; this.y = 0; this.clickT = 0; this.nextCameo = 330; this.cameos = new Bag(['handcar', 'train', 'handcar', 'train']); this.scenes = new Bag(['selfie', 'mummy', 'situps']); this.far = 40;
    // props: his glass, the endless receipt, the handcar, his train
    this.glass = new THREE.Mesh(g.course.itemGeo.chai, g.course.itemMat); this.glass.scale.setScalar(.36); const gr = R.grip('R'); this.glass.position.set(.02, -.1, -.1); this.glass.rotation.x = Math.PI * .5; gr.add(this.glass); this.glass.visible = false;
    this.car = new THREE.Mesh(g.course.HC, g.cityMat); this.car.castShadow = true; const hb = new Builder(); hb.bar([0, -.75, 0], [0, .75, 0], .035, '#5a5560', 6); hb.bar([-.45, .72, 0], [.45, .72, 0], .035, '#e8202e', 6); hb.bar([-.45, -.72, 0], [.45, -.72, 0], .035, '#e8202e', 6); this.pump = new THREE.Mesh(hb.build(), g.cityMat); this.pump.position.set(0, 1.32, -.35); this.car.add(this.pump); this.car.visible = false; g.scene.add(this.car);
    this.train = g.course.sideTrain(4, 0); this.train.visible = false; g.scene.add(this.train); this.traffic = g.course.sideTrain(4, 1); this.traffic.visible = false; g.scene.add(this.traffic); this.nextTraffic = 140;
    // ribbon of unpaid fines flapping behind him
    const pc = canvas(64, 256), x = pc.getContext('2d'); x.fillStyle = '#fff6df'; x.fillRect(0, 0, 64, 256); x.fillStyle = '#d61f3a'; x.font = `21px ${DISP}`; x.textAlign = 'center'; for (let i = 0; i < 4; i++) { x.fillText('FINE', 32, 28 + i * 64); x.fillStyle = '#8a7a80'; x.fillRect(10, 38 + i * 64, 44, 4); x.fillRect(10, 46 + i * 64, 32, 4); x.fillStyle = '#d61f3a'; } this.paper = tex(pc); this.paper.wrapT = this.paper.wrapS = THREE.RepeatWrapping;
    this.RN = 12; const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(this.RN * 6), 3)); const uv = [], ix = []; for (let i = 0; i < this.RN; i++) { uv.push(0, i * .5, 1, i * .5); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } rg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); rg.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(this.RN * 2).fill([0, 1, 0]).flat(), 3)); rg.setIndex(ix); this.rib = new THREE.Mesh(rg, new THREE.MeshLambertMaterial({ map: this.paper, side: THREE.DoubleSide, emissive: '#554a3a' })); this.rib.frustumCulled = false; g.scene.add(this.rib); this.rp = Array.from({ length: this.RN }, () => V(0, 0, 0));
    // the ticket-roll mummy
    const mp = [[.17, .1], [.2, .28], [.21, .5], [.24, .72], [.27, .92], [.27, 1.08], [.25, 1.2], [.17, 1.28]].map(p => new THREE.Vector2(...p)); const mg = new THREE.LatheGeometry(new THREE.SplineCurve(mp).getPoints(22), 26); const P = mg.attributes.position, U = mg.attributes.uv; for (let i = 0; i < P.count; i++) { const u = U.getX(i), v = U.getY(i), w = (v * 13 + u) % 1, k = 1 + .045 * w; P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k * 1.18 + .05); U.setXY(i, v * 9 + u, u * 5); } mg.computeVertexNormals(); const mt = this.paper.clone(); mt.rotation = 0; this.mum = new THREE.Mesh(mg, new THREE.MeshLambertMaterial({ map: mt, side: THREE.DoubleSide })); this.mum.castShadow = true; this.mum.visible = false; g.student.root.add(this.mum);
  }
  say(txt, o = {}) { if (!txt) return; this.g.bubble(txt, o); this.g.audio.say(txt, { emph: o.calm ? 1.12 : 1.45, f0: o.calm ? 112 : 138, ...o }); this.sayT = this.g.time; }
  sayMaybe(k, gapS = 3.2) { if (this.g.time - (this.sayT ?? -9) > gapS) this.say(line(k)); }
  reset() { this.mode = 'intro'; this.gap = 1.55; this.t = 0; this.nextCameo = 330; this.car.visible = this.train.visible = this.traffic.visible = this.mum.visible = this.glass.visible = false; this.nextTraffic = 140; this.far = 3; this.R.root.visible = true; this.R.root.rotation.set(0, 0, 0); this.R.root.scale.setScalar(1); this.R.punch.visible = true; this.R.blend(.12); this.cm = null; this.cx = 0; this.ribSnap = true; }
  bolt() { this.say(line('bolt')); this.g.audio.play('whistle', .5); }
  stumbled() { this.endCameo(); if (this.gap > 7) this.gap = 6.5; this.mode = 'chase'; this.t = 0; this.R.root.visible = true; this.R.root.rotation.set(0, 0, 0); this.R.blend(.1); this.g.audio.play('whistle', .42, 1.05); setTimeout(() => this.g.state === 'run' && this.say(line('close')), 330); this.ribSnap = true; }
  lost() { if (this.mode === 'chase' || this.mode === 'intro') { this.mode = 'tired'; this.t = 0; this.R.blend(.25); this.wz = -(this.g.sim.p.s - this.gap); this.say(line('lost'), { calm: true, f0: 104 }); } }
  endCameo() { this.cm = null; this.car.visible = false; this.glass.visible = false; this.R.punch.visible = true; this.R.root.scale.setScalar(1); if (this.train.visible) this.train.userData.go = 1; if (this.mode !== 'chase' && this.mode !== 'intro' && this.mode !== 'catch') { this.mode = 'away'; this.R.root.visible = false; } }
  cameo(k) {
    this.mode = 'cameo'; this.cm = { k, t: 0, said: false }; const R = this.R; R.root.visible = true; R.w = 1; R.root.rotation.set(0, 0, 0); this.ribSnap = true; const big = k === 'platform' ? 1.15 : 1.3; R.root.scale.setScalar(big); this.car.scale.setScalar(big);
    if (k === 'handcar') { this.car.visible = true; this.off = -11; } if (k === 'train') { this.train.visible = true; this.train.userData.go = 0; this.off = -36; this.traffic.visible = false; }
    if (k === 'platform') { this.glass.visible = true; R.punch.visible = false; }
  }
  // where he is on screen, 0 far .. 1 on your collar
  get heat() { return clamp(1 - (this.gap - 1.6) / 9, 0, 1); }
  update(dt) {
    const g = this.g, R = this.R, sim = g.sim, p = sim.p, v = sim.v; this.t += dt; this.ph += dt * (1.95 + v * .036); const root = R.root;
    if (this.mode === 'title') { root.position.set(.62, 0, .92); root.rotation.y = .1; R.begin(); C.ask(R, this.t); R.apply(dt); this.click(dt, .55, .12); this.rib.visible = false; return; }
    if (this.mode === 'intro' || this.mode === 'chase') {
      const run = this.mode === 'intro'; const tgt = run ? 1.6 + this.t * this.t * .42 : 1.75 + 2.1 * Math.pow(1 - clamp(sim.chase / CHASE_T, 0, 1), 1.6); this.gap = damp(this.gap, tgt, this.t < .5 ? 9 : 5, dt); if (run && this.t > 2.7) { this.lost(); }
      const h = g.trail(p.s - this.gap), want = h.x + (p.x > .6 ? -.72 : .72) * sstep(4, 2, this.gap); this.cx = damp(this.cx, want, 9, dt); this.x = this.cx; this.y = h.y; root.position.set(this.x, h.y, -(p.s - this.gap)); root.rotation.y = damp(root.rotation.y, clamp((this.x - h.x) * -.12, -.2, .2), 8, dt); root.rotation.z = 0;
      R.begin(); if (h.sl) C.slide(R, this.t); else if (h.air && h.y > .15) C.jump(R, h.vy); else { const lunge = Math.pow(Math.max(0, Math.sin(this.t * 2.4)), 6); C.run(R, this.ph, { grab: .55 + .45 * lunge }); } R.apply(dt);
      const heat = this.heat; this.click(dt, lerp(.42, .15, heat), .2 + heat * .55); if (!h.air && (this.ph * 2 | 0) !== this.lf) { this.lf = this.ph * 2 | 0; g.audio.play('thud', .34 * heat, 1.25); g.fx.dust(this.x, h.y, root.position.z, 2, .8); } this.far = this.gap;
    } else if (this.mode === 'tired') { // hands on knees; the camera leaves him behind
      const z = this.wz += -v * dt * Math.max(0, .5 - this.t * 1.1); this.gap = p.s + z; this.x = damp(this.x, this.x > 0 ? 1.3 : -1.3, 2, dt); root.position.set(this.x, this.y = damp(this.y, 0, 6, dt), z); R.begin(); C.pant(R, this.t); R.apply(dt); if (this.gap > 10) { this.mode = 'away'; root.visible = false; }
      this.far = Math.max(this.far, this.gap);
    } else if (this.mode === 'cameo') this.doCameo(dt); else if (this.mode === 'away') {
      const st = (Math.floor((p.s + 40) / STATION_GAP)) * STATION_GAP; if (sim.chase <= 0 && p.s > this.nextCameo && !p.fly && !(p.fly > 0)) { const near = st > 0 && st - 38 - p.s > 40; this.cameo(this.cameos.next()); this.nextCameo = p.s + 420 + Math.random() * 260; }
      else if (sim.chase <= 0 && this.lastPlat !== st + STATION_GAP && (p.s % STATION_GAP) > STATION_GAP - 160 && (p.s % STATION_GAP) < STATION_GAP - 120) { this.lastPlat = st + STATION_GAP; this.cameo('platform'); this.pz = (Math.floor(p.s / STATION_GAP) + 1) * STATION_GAP - 28; }
    }
    if (this.mode === 'away' || this.mode === 'cameo') this.far = damp(this.far, 46, .5, dt);
    this.ribbon(dt); this.sideTraffic(dt, p, v);
  }
  doCameo(dt) {
    const g = this.g, c = this.cm, R = this.R, p = g.sim.p, v = g.sim.v, root = R.root; c.t += dt; R.begin();
    if (c.k === 'handcar') {
      const out = c.t > 5.2; this.off = damp(this.off, out ? -16 : lerp(5.8, 12, g.port) + Math.sin(c.t * 1.4) * 1.2, out ? 1.7 : 1.9, dt); const z = -(p.s + this.off); this.car.position.set(SIDE, .1, z); root.position.set(SIDE, .1 + .66 * 1.3, z - 1.5); root.rotation.y = out ? 0 : Math.PI + .35; if (out) C.pant(R, c.t); else C.handcar(R, c.t); R.apply(dt); this.pump.rotation.x = Math.sin(c.t * 9) * -.34; if (!out) { const hy = 1.42 + Math.sin(c.t * 9) * -.26 - .76; for (const [s, k] of [['L', -1], ['R', 1]]) R.reach(s, V(k * .3, hy + .55, -.34), V(k * .6, -1, .4)); }
      if (!c.said && c.t > 1.3) { c.said = true; this.say(line('handcar')); } if (c.t > 1 && !out && (c.sq = (c.sq || 0) + dt) > .35) { c.sq = 0; g.audio.play('tick', .16, .55 + Math.random() * .1); g.fx.spark(SIDE + .7, .3, z + .8); } if (out && !c.b) { c.b = 1; this.say(line('lost'), { calm: true }); } if (c.t > 7.6) this.endCameo();
    } else if (c.k === 'train') {
      const go = c.t > 5; this.off += dt * (go ? 13 + (c.t - 5) * 16 : this.off < lerp(7, 13, g.port) ? Math.max(3, (lerp(10, 16, g.port) - this.off) * 1.5) : .7); const z = -(p.s + this.off); this.train.position.set(SIDE, 0, z - 6.4); root.position.set(SIDE + 1.32, .62, z + .1); root.rotation.y = Math.PI + .95; C.hang(R, c.t); R.apply(dt); if (!c.said && this.off > 2) { c.said = true; this.say(line('train')); g.audio.play('horn', .16, 1.15, 0, null, -.6); } if (this.off > 150) { this.train.visible = false; this.endCameo(); }
    } else { // tea on the platform, and then he sees you
      const z = -this.pz, d = this.pz - p.s, saw = d < 24; root.position.set(5.0, 1, z); if (saw && !c.saw) { c.saw = c.t; this.say(line('platform')); R.blend(.1); for (let i = 0; i < 16; i++) g.fx.P.emit({ x: 4.8, y: 2.55, z: z + .3, vx: -1 - Math.random() * 3, vy: 1 + Math.random() * 2, vz: 2 + Math.random() * 3, g: 9, s: .07, life: .7, c: [.78, .42, .15], k: 0 }); this.glass.visible = false; g.audio.play('slurp', .5, 1.5); }
      if (!saw) { root.rotation.y = Math.PI - .5; C.sip(R, c.t + .4); } else { const k = c.t - c.saw; root.rotation.y = lerp(Math.PI - .5, 0, sstep(.25, .7, k)); if (k < .4) C.bonk(R, 1); else { if (!c.r) { c.r = 1; R.blend(.15); } c.run = (c.run || 0) + dt * v * .8; root.position.z = z - Math.min(c.run, 26); C.run(R, this.ph, { grab: 1 }); } } R.apply(dt); if (d < -14) this.endCameo();
    }
  }
  sideTraffic(dt, p, v) { // other locals sharing the line
    const T = this.traffic, tr = this.train; if (tr.visible && tr.userData.go) { this.off += dt * 24; tr.position.z = -(p.s + this.off) - 6.4; if (this.off > 170) tr.visible = false; }
    if (!T.visible) { if (p.s > this.nextTraffic && !tr.visible && !this.car.visible && this.nextCameo - p.s > 150) { T.visible = true; T.userData.w = false; this.toff = 250; } } else { this.toff -= (v * 1.05 + 13) * dt; T.position.set(SIDE, 0, -(p.s + this.toff)); if (this.toff < 24 && !T.userData.w) { T.userData.w = true; this.g.audio.play('horn', .13, .9, 0, null, -.7); } if (this.toff < -80) { T.visible = false; this.nextTraffic = p.s + 200 + Math.random() * 260; } }
  }
  click(dt, every, g) { if ((this.clickT -= dt) <= 0) { this.clickT = every; this.g.audio.play('click', g, .94 + Math.random() * .12); this.clk = 1; } this.clk = Math.max(0, (this.clk || 0) - dt * 9); this.R.punch.children[0].rotation.x = .16 - this.clk * .14; this.R.punch.children[1].rotation.x = -.16 + this.clk * .14; }
  ribbon(dt) {
    const on = ['intro', 'chase', 'tired'].includes(this.mode) && this.R.root.visible; this.rib.visible = on; if (!on) return; const q = this.R.root.position, a = this.rp, seg = .21; a[0].set(q.x + .26, q.y + .86, q.z + .2); if (this.ribSnap) { for (let i = 1; i < a.length; i++) a[i].copy(a[0]).add(V(0, 0, i * seg)); this.ribSnap = false; }
    for (let i = 1; i < a.length; i++) { const t = this.t * 9 - i * .8; a[i].x += Math.sin(t * 1.1) * .012 * i * .5; a[i].y += Math.cos(t) * .014 * i * .5 - dt * .5; const d = a[i].clone().sub(a[i - 1]); d.z = Math.max(d.z, .02); a[i].copy(a[i - 1]).addScaledVector(d.normalize(), seg); } const P = this.rib.geometry.attributes.position; for (let i = 0; i < a.length; i++) { const w = .075, k = Math.sin(this.t * 5 + i * .6) * .5; P.setXYZ(i * 2, a[i].x - w * Math.cos(k), a[i].y - w * Math.sin(k), a[i].z); P.setXYZ(i * 2 + 1, a[i].x + w * Math.cos(k), a[i].y + w * Math.sin(k), a[i].z); } P.needsUpdate = true;
  }
  // ---------------------------------------------------------------- the catch
  startCatch(how, o) {
    this.endCameo(); this.train.visible = false; this.mode = 'catch'; this.t = 0; this.how = how; this.scene = this.force || this.scenes.next(); const g = this.g, p = g.sim.p, S0 = g.student; this.lx = clamp(Math.round(p.x / 2.5), -1, 1) * 2.5; const ln = this.lx / 2.5 + 1, on = o => o.k === 'train' && Math.abs(o.lane - ln) < .1 && p.s - 1.3 > trainFront(o, p.s) && p.s - 1.3 < trainFront(o, p.s) + o.len; this.fy = p.y > 2.5 && g.sim.gen.obs.some(on) ? ROOF : 0; g.course.clearShot(ln, p.s, this.fy, o); this.sz = -p.s; this.sx = p.x; this.sy = p.y; this.cz = this.sz + (how === 'grab' ? .2 : 1.15); this.hit = o; const R = this.R; R.root.visible = true; R.root.scale.setScalar(1); this.near = how === 'grab' || this.gap < 5; this.x0 = this.near ? R.root.position.x : this.lx + 1.1; this.z0 = this.near ? R.root.position.z : this.cz + 9; if (!this.near) R.root.position.set(this.x0, this.fy, this.z0); R.blend(.12); S0.blend(.06); this.st = 0; this.photo = false; this.mum.visible = false; g.audio.hush = true; this.rib.visible = false;
  }
  catchUpdate(dt) {
    const g = this.g, R = this.R, Q = g.student, t = this.t += dt, a = R.root, b = Q.root, sc = this.scene, fy = this.fy; this.ph += dt * 3; const grab = this.how === 'grab', T1 = grab ? .42 : .98; // moment he has you
    const face180 = (r, k, extra = 0) => { r.rotation.y = lerp(0, Math.PI + extra, k); }; Q.begin(); R.begin();
    if (t < T1) { // impact, then the slow slide down
      if (grab) { b.position.set(lerp(this.sx, this.lx, t / T1), lerp(this.sy, fy, Math.min(1, t * 4)), this.sz - sstep(0, 1, t / T1) * .5); S.grabbed(Q, t); const k = sstep(0, .22, t); a.position.set(lerp(this.x0, this.lx + .15, k), lerp(a.position.y, fy, .3), lerp(this.z0, b.position.z + .85, k)); a.rotation.y = 0; C.lunge(R, 1); }
      else { const tr = this.hit?.k === 'train'; if (tr && t < .55) { const k = sstep(.2, .55, t); b.position.set(this.sx, lerp(this.sy + .12, fy, k * k), this.sz - .02); b.scale.set(1.12, 1.03, lerp(.3, .42, k)); S.splat(Q, 1); } else { const k = clamp((t - (tr ? .55 : 0)) * 3.2, 0, 1); b.scale.set(1, 1, lerp(tr ? .42 : 1, 1, k)); b.position.set(lerp(this.sx, this.lx, k), fy + Math.sin(Math.PI * k) * .55 * (tr ? .6 : 1) + Math.max(0, (1 - k * 3)) * (this.sy - fy) * (tr ? 0 : 1), lerp(this.sz, this.cz, k)); if (this.st === 0) { this.st = .5; Q.blend(.14); } S.dazed(Q, t); if (Math.random() < dt * 16) { const w = t * 9; g.fx.P.emit({ x: b.position.x + Math.cos(w) * .3, y: fy + 1.95, z: b.position.z + Math.sin(w) * .3, s: .1, k: 1, life: .5, c: [1, .85, .2] }); } }
        const k = clamp((t - .18) / (T1 - .18), 0, 1), e = 1 - (1 - k) ** 2; a.position.set(lerp(this.x0, this.lx + .8, e), fy, lerp(this.z0, this.cz + .25, e)); a.rotation.y = 0; if (k < .82) C.run(R, this.ph, { grab: 1 }); else C.lunge(R, 1); }
    } else {
      const u = t - T1; if (this.st < 1) { this.st = 1; Q.blend(.16); R.blend(.18); b.scale.setScalar(1); g.audio.play('bump', .5); g.fx.tickets(this.lx, fy + 1.3, this.cz, 26); g.audio.play('whistle', .35, 1.1); this.say(line(this.how === 'grab' ? 'grab' : this.hit?.k === 'train' ? 'crash' : 'trip')); if (sc === 'situps') { R.punch.visible = false; this.glass.visible = true; } }
      const k = sstep(0, .22, u), done = this.photo, X = this.lx, Z = this.cz;
      if (sc === 'selfie') { a.position.set(X + .38, fy, Z + .1); face180(a, k, -.12); if (done) { C.dance(R, u); a.position.x = X + .5; b.position.set(X - .55, fy, Z); face180(b, k, .1); S.situps(Q, u); } else { b.position.set(X - .47, lerp(b.position.y, fy + .34, .35), Z - .02); face180(b, k, .16); S.dangle(Q, u); C.selfie(R, u); } }
      if (sc === 'mummy') { const w = sstep(.02, .5, u); this.mum.visible = true; this.mum.scale.set(1, Math.max(.02, w), 1); if (w < 1 && Math.random() < .5) g.audio.play('print', .2, 1 + w * .5); b.position.set(X - .4, fy, Z); b.rotation.y = lerp(0, Math.PI * 5 + .12, Math.min(1, sstep(0, .55, u))); S.mummy(Q, u); a.position.set(X + .42, fy, Z + .02); face180(a, k, -.1); done ? C.dance(R, u) : C.lean(R, u); if (done) { a.position.x = X + .62; b.position.y = fy + Math.max(0, Math.sin(u * 7)) * .09; } }
      if (sc === 'situps') { a.position.set(X + .52, fy, Z + .1); face180(a, k, .22); b.position.set(X - .52, fy, Z); face180(b, k, -.1); const q = S.situps(Q, u); C.count(R, u); const n = Math.floor((u * 4.2) / TAU + .5); if (n !== this.sq) { this.sq = n; if (n > 0 && !this.g.audio.muted && u > 1.1 && u < 14) this.say(['EK!', 'DO!', 'TEEN!', 'CHAAR!', 'PAANCH!', 'CHHE!', 'SAAT!', 'WHERE WERE WE? EK!'][(n - 1) % 8], { calm: true }); } }
    }
    Q.apply(dt); R.apply(dt); a.updateMatrixWorld(true); b.updateMatrixWorld(true);
    if (t >= T1) { const u = t - T1, w = sstep(.02, .2, u), done = this.photo; if (sc === 'selfie') { if (!done) { const h = V(0, 1.33, .2).applyMatrix4(b.matrixWorld).applyMatrix4(a.matrixWorld.clone().invert()); R.reach('R', h, V(1, -.6, .5), w); R.reach('L', V(-.62, 1.52, -.62), V(-.6, -1, 0), w); } else S.ears(Q); } if (sc === 'mummy' && !done) { const h = V(.0, 1.86, 0).applyMatrix4(b.matrixWorld).applyMatrix4(a.matrixWorld.clone().invert()); R.reach('R', h, V(1, -.4, .4), w); R.reach('L', V(-.46, 1.28, -.5), V(-.8, -1, .2), w); } if (sc === 'situps') { S.ears(Q); } }
    return t - T1;
  }
}
