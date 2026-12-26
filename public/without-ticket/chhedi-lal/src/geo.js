// A small mesh builder: everything in the city is baked into a few big vertex-coloured, atlas-mapped meshes.
import * as THREE from 'three';
import { TILE } from './atlas.js';
const cache = new Map();
export function col(c) { if (c && c.isColor) return c; let k = cache.get(c); if (!k) { k = new THREE.Color(c); cache.set(c, k); } return k; }
const v = new THREE.Vector3(), nm = new THREE.Matrix3(), w = new THREE.Vector3(), cc = new THREE.Color();
export class Builder {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.m = new THREE.Matrix4(); this.st = []; }
  push() { this.st.push(this.m.clone()); return this; }
  pop() { this.m.copy(this.st.pop()); return this; }
  at(x, y, z, ry = 0, s = 1) { this.push(); this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s))); return this; }
  rot(x, y, z) { this.m.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(x, y, z))); return this; }
  vert(x, y, z, nx, ny, nz, u, t, r, g, b) {
    v.set(x, y, z).applyMatrix4(this.m); w.set(nx, ny, nz).applyMatrix3(nm.setFromMatrix4(this.m)).normalize();
    this.p.push(v.x, v.y, v.z); this.n.push(w.x, w.y, w.z); this.u.push(u, t); this.c.push(r, g, b); return this.p.length / 3 - 1;
  }
  // corners a,b,c,d counter-clockwise from bottom-left. sub = [u0,v0,u1,v1] inside the tile. ao darkens the bottom edge.
  quad(a, b, c, d, color, tile = 'white', sub, ao = 1, aoTop = 1) {
    const k = col(color), t = TILE[tile]; let u0 = t[0], v0 = t[1], u1 = t[2], v1 = t[3];
    if (sub) { const du = u1 - u0, dv = v1 - v0; const U0 = u0, V0 = v0; u0 = U0 + du * sub[0]; v0 = V0 + dv * sub[1]; u1 = U0 + du * sub[2]; v1 = V0 + dv * sub[3]; }
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2], e2x = d[0] - a[0], e2y = d[1] - a[1], e2z = d[2] - a[2];
    const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x, L = Math.hypot(nx, ny, nz) || 1;
    const q = [[a, u0, v0, ao], [b, u1, v0, ao], [c, u1, v1, aoTop], [d, u0, v1, aoTop]].map(([p, U, V, s]) => this.vert(p[0], p[1], p[2], nx / L, ny / L, nz / L, U, V, k.r * s, k.g * s, k.b * s));
    this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); return this;
  }
  // x,z centre; y = base
  box(x, y, z, W, H, D, color, o = {}) {
    const x0 = x - W / 2, x1 = x + W / 2, y1 = y + H, z0 = z - D / 2, z1 = z + D / 2, ao = o.ao ?? 1, t = o.tile, s = o.sub, side = o.side ?? color, tt = o.topTile;
    const sk = o.skip || '';
    if (!sk.includes('f')) this.quad([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], o.front ?? color, o.frontTile ?? t, s, ao);
    if (!sk.includes('b')) this.quad([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], color, o.backTile ?? t, s, ao);
    if (!sk.includes('r')) this.quad([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], side, t, s, ao);
    if (!sk.includes('l')) this.quad([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], side, t, s, ao);
    if (!sk.includes('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], o.top ?? color, tt);
    if (o.bottom) this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], color, t, s, .7, .7);
    return this;
  }
  // any three geometry, coloured flat, or by fn(x,y,z)->shade
  geo(g, color, o = {}) {
    const k = col(color), t = TILE[o.tile || 'white'], P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, base = this.p.length / 3, du = t[2] - t[0], dv = t[3] - t[1];
    for (let i = 0; i < P.count; i++) { const s = o.shade ? o.shade(P.getX(i), P.getY(i), P.getZ(i)) : 1; this.vert(P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), t[0] + du * (U ? U.getX(i) : .5), t[1] + dv * (U ? U.getY(i) : .5), k.r * s, k.g * s, k.b * s); }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i++) this.i.push(base + i);
    return this;
  }
  cyl(x, y, z, r0, r1, h, color, seg = 8, o) { this.at(x, y + h / 2, z); this.geo(new THREE.CylinderGeometry(r1, r0, h, seg, 1, o?.open), color, o); return this.pop(); }
  ball(x, y, z, r, color, seg = 8, sy = 1, o) { this.push(); this.m.multiply(new THREE.Matrix4().makeTranslation(x, y, z)).multiply(new THREE.Matrix4().makeScale(1, sy, 1)); this.geo(new THREE.SphereGeometry(r, seg, Math.max(4, seg * .7 | 0)), color, o); return this.pop(); }
  // round bar between two points
  bar(a, b, r, color, seg = 6, o) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); this.push();
    this.m.multiply(new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
    this.geo(new THREE.CylinderGeometry(r, r, L, seg, 1), color, o); return this.pop();
  }
  // copy another builder's result in, tinted
  add(o, tint) {
    const base = this.p.length / 3, t = tint ? col(tint) : cc.setRGB(1, 1, 1);
    for (let i = 0; i < o.p.length; i += 3) { const j = i / 3 * 2; this.vert(o.p[i], o.p[i + 1], o.p[i + 2], o.n[i], o.n[i + 1], o.n[i + 2], o.u[j], o.u[j + 1], o.c[i] * t.r, o.c[i + 1] * t.g, o.c[i + 2] * t.b); }
    for (const k of o.i) this.i.push(base + k); return this;
  }
  get tris() { return this.i.length / 3; }
  build() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
}
