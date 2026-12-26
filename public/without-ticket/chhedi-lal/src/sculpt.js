// Digital clay: shapes are signed distance fields, smoothly blended, turned into skinned meshes with surface nets.
import * as THREE from 'three';
const H = Math.hypot, mx = Math.max, mn = Math.min;
// ---- primitives. every one carries the bone that moves it
export const cap = (a, b, r1, r2 = r1, bone, o = {}) => ({ t: 0, a, b, r1, r2, bone, ...o });
export const ell = (c, r, bone, o = {}) => ({ t: 1, c, r: typeof r === 'number' ? [r, r, r] : r, bone, ...o });
export const box = (c, h, rad, bone, o = {}) => ({ t: 2, c, h, rad, bone, ...o });
export const cyl = (c, rad, h, round, bone, o = {}) => ({ t: 3, c, rad, h, round, bone, ...o });
export const ring = (c, R, r, bone, o = {}) => ({ t: 4, c, R, r, bone, ...o }); // torus lying flat in xz
function prep(p) { if (p.rot) { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...p.rot)).transpose().elements; p.im = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]]; }
  const e = p.t === 0 ? mx(p.r1, p.r2) : p.t === 1 ? mx(...p.r) : p.t === 2 ? H(...p.h) : p.t === 3 ? H(p.rad, p.h) : p.R + p.r; const c = p.c || p.a, d = p.b || c; p.bb = [0, 1, 2].map(i => mn(c[i], d[i]) - e).concat([0, 1, 2].map(i => mx(c[i], d[i]) + e)); return p; }
function dist(p, X, Y, Z) {
  if (p.t === 0) { // round cone (blended radii along a segment)
    const ax = p.a[0], ay = p.a[1], az = p.a[2], bx = p.b[0] - ax, by = p.b[1] - ay, bz = p.b[2] - az; const x = X - ax, y = Y - ay, z = (Z - az);
    let t = (x * bx + y * by + z * bz) / (bx * bx + by * by + bz * bz); t = t < 0 ? 0 : t > 1 ? 1 : t; const f = p.flat || 1; const dx = x - bx * t, dy = y - by * t, dz = (z - bz * t) * f; return (H(dx, dy, dz) - (p.r1 + (p.r2 - p.r1) * t)) / (f > 1 ? f * .6 : 1);
  }
  let x = X - p.c[0], y = Y - p.c[1], z = Z - p.c[2]; if (p.im) { const m = p.im, a = x, b = y, c = z; x = m[0] * a + m[1] * b + m[2] * c; y = m[3] * a + m[4] * b + m[5] * c; z = m[6] * a + m[7] * b + m[8] * c; }
  if (p.t === 1) { const r = p.r, k0 = H(x / r[0], y / r[1], z / r[2]), k1 = H(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2])); return k1 < 1e-9 ? -mn(...r) : k0 * (k0 - 1) / k1; }
  if (p.t === 2) { const qx = Math.abs(x) - p.h[0] + p.rad, qy = Math.abs(y) - p.h[1] + p.rad, qz = Math.abs(z) - p.h[2] + p.rad; return H(mx(qx, 0), mx(qy, 0), mx(qz, 0)) + mn(mx(qx, qy, qz), 0) - p.rad; }
  if (p.t === 3) { const s = p.sx || 1, q = H(x * s, z) - p.rad + p.round, h = Math.abs(y) - p.h + p.round; return mn(mx(q, h), 0) + H(mx(q, 0), mx(h, 0)) - p.round; }
  return H(H(x, z) - p.R, y) - p.r;
}
function field(ps, x, y, z) {
  let d = 1e9;
  for (let i = 0; i < ps.length; i++) { const p = ps[i], e = dist(p, x, y, z), k = p.k ?? 0.03;
    if (p.sub) { const h = mx(k - Math.abs(d + e), 0) / k; d = mx(d, -e) + h * h * k * .25; }
    else if (d > 1e8) d = e; else { const h = mx(k - Math.abs(d - e), 0) / k; d = mn(d, e) - h * h * k * .25; } }
  return d;
}
// parts: [{ prims, color, cell, paint?(x,y,z)->color }] ; bones: name -> index
export const DETAIL = 1.28;
export function sculpt(parts, bones) {
  const P = [], N = [], C = [], SI = [], SW = [], I = []; const c3 = new THREE.Color(), cols = new Map(); const colOf = c => { if (!cols.has(c)) cols.set(c, new THREE.Color(c)); return cols.get(c); };
  for (const part of parts) {
    const ps = part.prims.map(prep), adds = ps.filter(p => !p.sub), h = (part.cell || 0.02) * (part.cell > .0135 ? DETAIL : 1), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of adds) for (let i = 0; i < 3; i++) { lo[i] = mn(lo[i], p.bb[i]); hi[i] = mx(hi[i], p.bb[i + 3]); }
    const o = lo.map(v => v - h * 1.6), n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h + 3.2) + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz);
    for (let k = 0, q = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[q++] = field(ps, o[0] + i * h, o[1] + j * h, o[2] + k * h);
    const id = new Int32Array(D.length).fill(-1), sx = 1, sy = nx, sz = nx * ny;
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const q = i + j * sy + k * sz; let mask = 0, cnt = 0, x = 0, y = 0, z = 0; const v = [];
      for (let c = 0; c < 8; c++) { const e = D[q + (c & 1) + (c >> 1 & 1) * sy + (c >> 2) * sz]; v.push(e); if (e < 0) mask |= 1 << c; }
      if (mask === 0 || mask === 255) continue;
      for (let c = 0; c < 8; c++) for (const b of [1, 2, 4]) { if (c & b) continue; const a0 = v[c], a1 = v[c | b]; if ((a0 < 0) === (a1 < 0)) continue; const t = a0 / (a0 - a1); x += (c & 1) + (b === 1 ? t : 0); y += (c >> 1 & 1) + (b === 2 ? t : 0); z += (c >> 2) + (b === 4 ? t : 0); cnt++; }
      let X = o[0] + (i + x / cnt) * h, Y = o[1] + (j + y / cnt) * h, Z = o[2] + (k + z / cnt) * h; const e = h * .35; let gx, gy, gz;
      for (let it = 0; it < 2; it++) { gx = field(ps, X + e, Y, Z) - field(ps, X - e, Y, Z); gy = field(ps, X, Y + e, Z) - field(ps, X, Y - e, Z); gz = field(ps, X, Y, Z + e) - field(ps, X, Y, Z - e); const L = H(gx, gy, gz) || 1; gx /= L; gy /= L; gz /= L; const d = mx(-h * .4, mn(h * .4, field(ps, X, Y, Z))); X -= gx * d; Y -= gy * d; Z -= gz * d; }
      id[q] = P.length / 3; P.push(X, Y, Z); N.push(gx, gy, gz);
      const cc = colOf(part.paint ? part.paint(X, Y, Z) : part.color); const ao = part.ao ? part.ao(X, Y, Z) : 1; C.push(cc.r * ao, cc.g * ao, cc.b * ao);
      // skin weights from the nearest clay
      const w = new Map(); let m = 1e9; const ds = adds.map(p => { const d = dist(p, X, Y, Z); m = mn(m, d); return d; }); adds.forEach((p, a) => { const s = Math.exp(-(ds[a] - m) / (part.blend || .022)); if (s > .02) { const b = bones[p.bone]; if (b === undefined) throw Error('bone ' + p.bone); w.set(b, mx(w.get(b) || 0, s)); } });
      const e4 = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), s = e4.reduce((a, b) => a + b[1], 0); for (let c = 0; c < 4; c++) { SI.push(e4[c] ? e4[c][0] : 0); SW.push(e4[c] ? e4[c][1] / s : 0); }
    }
    const f = (a, b, c, d, flip) => { a = id[a]; b = id[b]; c = id[c]; d = id[d]; if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = i + j * sy + k * sz, d = D[q] < 0;
      if (d !== D[q + sx] < 0) f(q - sy - sz, q - sz, q, q - sy, !d); if (d !== D[q + sy] < 0) f(q - sx - sz, q - sx, q, q - sz, !d); if (d !== D[q + sz] < 0) f(q - sx - sy, q - sy, q, q - sx, !d); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); g.setIndex(I); return g;
}

// ---- rig ---------------------------------------------------------------------
// joints: { name: [parent, x, y, z] } in rest pose. Zero pose = standing, arms hanging, whatever the sculpting pose was.
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), eu = new THREE.Euler(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3();
export class Rig {
  constructor(joints, parts, material, armAngle) {
    this.names = Object.keys(joints); this.idx = {}; this.names.forEach((n, i) => this.idx[n] = i); this.rest = {}; this.bones = []; this.pre = []; this.par = [];
    this.root = new THREE.Group();
    for (const n of this.names) { const [p, x, y, z] = joints[n]; const b = new THREE.Bone(); b.name = n; this.rest[n] = new THREE.Vector3(x, y, z); this.bones.push(b); const g = new THREE.Quaternion(); const s = /^(arm|fore|hand)L/.test(n) ? 1 : /^(arm|fore|hand)R/.test(n) ? -1 : 0; if (s) g.setFromAxisAngle(v1.set(0, 0, 1), s * armAngle); this.pre.push(g); this.par.push(p ? this.idx[p] : -1); if (p) { this.bones[this.idx[p]].add(b); b.position.copy(this.rest[n]).sub(this.rest[p]); } else { b.position.copy(this.rest[n]); } }
    this.restPos = this.bones.map(b => b.position.clone());
    const g = sculpt(parts, this.idx); this.mesh = new THREE.SkinnedMesh(g, material); this.mesh.add(this.bones[0]); this.root.add(this.mesh); this.root.updateMatrixWorld(true); this.mesh.bind(new THREE.Skeleton(this.bones)); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    const n = this.names.length; this.P = new Float32Array(n * 3 + 3); this.T = new Float32Array(n * 3 + 3); this.F = new Float32Array(n * 3 + 3); this.w = 1; this.dur = .1; this.scale = {}; this.off = n * 3;
    this.bones.forEach((b, i) => { b.quaternion.copy(this.preQ(i)); }); this.root.updateMatrixWorld(true);
  }
  preQ(i) { return this.par[i] < 0 ? this.pre[i].clone() : this.pre[this.par[i]].clone().invert().multiply(this.pre[i]); }
  // start blending from whatever the body is doing right now
  blend(dur) { this.F.set(this.P); this.w = 0; this.dur = dur; }
  begin() { this.T.fill(0); return this; }
  set(n, x, y = 0, z = 0) { const i = this.idx[n] * 3; this.T[i] = x; this.T[i + 1] = y; this.T[i + 2] = z; return this; }
  add(n, x, y = 0, z = 0) { const i = this.idx[n] * 3; this.T[i] += x; this.T[i + 1] += y; this.T[i + 2] += z; return this; }
  move(x, y, z) { this.T[this.off] += x; this.T[this.off + 1] += y; this.T[this.off + 2] += z; return this; }
  apply(dt) {
    if (this.w < 1) this.w = Math.min(1, this.w + dt / this.dur); const w = this.w * this.w * (3 - 2 * this.w); const P = this.P, D = Math.PI / 180;
    for (let i = 0; i < P.length; i++) P[i] = this.F[i] + (this.T[i] - this.F[i]) * w;
    for (let i = 0; i < this.bones.length; i++) { const b = this.bones[i], j = i * 3; q1.setFromEuler(eu.set(P[j] * D, P[j + 1] * D, P[j + 2] * D, 'XYZ')); if (this.par[i] >= 0) b.quaternion.copy(q2.copy(this.pre[this.par[i]]).invert()); else b.quaternion.identity(); b.quaternion.multiply(q1).multiply(this.pre[i]); }
    this.bones[0].position.set(this.restPos[0].x + P[this.off], this.restPos[0].y + P[this.off + 1], this.restPos[0].z + P[this.off + 2]);
  }
  bone(n) { return this.bones[this.idx[n]]; }
  headScale(s) { this.bone('head').scale.setScalar(s); }
  show(n, s) { this.bone(n).scale.setScalar(Math.max(s, .001)); }
  // place a hand: side 'L'/'R', target & elbow hint in character space (or world when world=true)
  reach(side, target, pole, w = 1, limb = ['arm', 'fore', 'hand']) {
    if (w <= 0) return; const [a, b, c] = limb.map(n => this.bone(n + side)), R0 = this.rest[limb[0] + side], R1 = this.rest[limb[1] + side], R2 = this.rest[limb[2] + side];
    this.root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(this.root.matrixWorld).invert(); const S = v1.setFromMatrixPosition(a.matrixWorld).applyMatrix4(inv).clone(), l1 = R0.distanceTo(R1), l2 = R1.distanceTo(R2);
    const d = v2.copy(target).sub(S); let L = Math.min(d.length(), (l1 + l2) * .995); d.normalize(); const ca = Math.max(-1, Math.min(1, (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L))), pp = v3.copy(pole).addScaledVector(d, -v3.copy(pole).dot(d)); pp.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
    const E = S.clone().addScaledVector(d, l1 * ca).addScaledVector(pp, l1 * Math.sqrt(1 - ca * ca)), T = S.clone().addScaledVector(d, L);
    const rq = this.root.getWorldQuaternion(new THREE.Quaternion()).invert();
    const aim = (bone, r0, r1, to) => { const want = new THREE.Quaternion().setFromUnitVectors(v4.copy(r1).sub(r0).normalize(), to.normalize()); const pq = bone.parent.getWorldQuaternion(new THREE.Quaternion()).premultiply(rq); want.premultiply(pq.invert()); bone.quaternion.slerp(want, w); bone.updateMatrixWorld(true); };
    aim(a, R0, R1, E.clone().sub(S)); const E2 = v1.setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv).clone(); aim(b, R1, R2, T.sub(E2));
  }
  // a group that rides in a hand; in it, -y points along the arm
  grip(side) { const g = new THREE.Group(); g.quaternion.copy(this.pre[this.idx['hand' + side]]).invert(); this.bone('hand' + side).add(g); return g; }
}
