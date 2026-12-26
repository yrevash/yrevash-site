export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const TAU = Math.PI * 2;
export const D2R = Math.PI / 180;
export function rng(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * f());
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  f.chance = p => f() < p;
  return f;
}
// shuffled bag: never repeats until everything has been used once
export class Bag {
  constructor(items, r = Math.random) { this.items = items; this.r = r; this.q = []; this.last = null; }
  next() {
    if (!this.q.length) {
      this.q = this.items.slice();
      for (let i = this.q.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [this.q[i], this.q[j]] = [this.q[j], this.q[i]]; }
      if (this.q.length > 1 && this.q[this.q.length - 1] === this.last) this.q.unshift(this.q.pop());
    }
    return this.last = this.q.pop();
  }
}
