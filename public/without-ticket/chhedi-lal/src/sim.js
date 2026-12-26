// Pure game rules: physics, collisions, course generator. No rendering, no DOM,
// so the exact same code runs in the browser and in the Node fairness tests.
import { rng, clamp, lerp, damp, Bag } from './util.js';

export const LANE = 2.5;          // metres between tracks
export const ROOF = 3.2;          // height of a train roof
export const COACH = 15;          // length of one coach
export const RAMP = 7;            // length of a loading ramp
export const TRAIN_HW = 1.1;      // half width of a train
export const BODY_HW = 0.25;      // half width of the runner (deliberately thin)
export const JUMP_H = 2.05, JUMP_T = 0.62;
export const G = 8 * JUMP_H / (JUMP_T * JUMP_T);
export const JUMP_V = 4 * JUMP_H / JUMP_T;
export const SLIDE_T = 0.62;
export const FLY_Y = 7.4, FLY_T = 7, CHAI_T = 6, MAGNET_T = 11;
export const CHASE_T = 6.5;       // how long he stays on your heels after a mistake
export const STATION_GAP = 500;
export const MV_RATIO = 0.55, MV_LOOK = 150;  // oncoming trains: metres they move per metre you run
export const STAND_H = 1.55, SLIDE_H = 0.75;
export const LOW_H = 0.95, HIGH_Y = 1.1, MID_LO = 0.82, MID_HI = 1.15;

export const STATIONS = ['Churchgate', 'Marine Lines', 'Charni Road', 'Grant Road', 'Mumbai Central', 'Mahalaxmi', 'Lower Parel',
  'Prabhadevi', 'Dadar', 'Matunga Road', 'Mahim', 'Bandra', 'Khar Road', 'Santacruz', 'Vile Parle', 'Andheri', 'Jogeshwari',
  'Goregaon', 'Malad', 'Kandivali', 'Borivali', 'Dahisar', 'Mira Road', 'Bhayandar', 'Naigaon', 'Vasai Road', 'Nalla Sopara', 'Virar'];

export const speedAt = s => 15 + 15 * (1 - Math.exp(-Math.max(0, s) / 1900));
export const laneX = l => (l - 1) * LANE;
const ease = t => 1 - Math.pow(1 - t, 2.4);

// front of a train as a function of how far the runner has got.
export function trainFront(o, s) {
  if (!o.mv) return o.a;
  return o.a + clamp(o.a - s, -400, MV_LOOK) * MV_RATIO;
}

export function newPlayer() {
  return { s: 0, x: 0, y: 0, vy: 0, lane: 1, fromX: 0, laneT: 1, laneDur: 0.19, ground: true, slide: 0, buf: 0, bufSlide: 0,
    coyote: 0, dive: false, immune: 0, dead: false, air: 0, jumps: 0 };
}

// ---- controls -------------------------------------------------------------
export function act(p, a, v) {
  if (p.dead) return null;
  if (a === 'L' || a === 'R') {
    const t = p.lane + (a === 'L' ? -1 : 1);
    if (t < 0 || t > 2) return 'edge';
    p.lane = t; p.fromX = p.x; p.laneT = 0;
    p.laneDur = lerp(0.2, 0.155, clamp((v - 15) / 15, 0, 1));
    return a;
  }
  if (a === 'U') {
    if (p.fly > 0) return null;
    if (p.ground || p.coyote > 0) { doJump(p); return 'U'; }
    p.buf = 0.17; p.bufSlide = 0;
    return null;
  }
  if (a === 'D') {
    if (p.fly > 0) return null;
    p.buf = 0;
    if (p.ground) { p.slide = SLIDE_T; return 'D'; }
    p.dive = true; p.vy = Math.min(p.vy, -21); p.bufSlide = 1;
    return 'dive';
  }
  return null;
}
function doJump(p) { p.vy = JUMP_V; p.ground = false; p.coyote = 0; p.buf = 0; p.slide = 0; p.dive = false; p.bufSlide = 0; p.air = 0; p.jumps++; }

function floorAt(p, s, x, y, obs, inv) {
  let f = 0;
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i];
    if (o.k !== 'train' || Math.abs(x - laneX(o.lane)) > TRAIN_HW + 0.18) continue;
    const a = trainFront(o, s), b = a + o.len;
    if (s > a - 0.25 && s < b + 0.25) { if (y > ROOF - 0.6 || inv) f = Math.max(f, ROOF); }
    else if (o.ramp && s > a - RAMP && s <= a) {
      const h = ROOF * (s - (a - RAMP)) / RAMP;
      if (y > h - 0.65 || inv) f = Math.max(f, h);
    }
  }
  return f;
}

// One physics tick. `ev(type, obj)` receives what happened. inv = cannot crash.
export function stepPlayer(p, dt, v, obs, inv, ev) {
  const s0 = p.s; p.s += v * dt;
  if (p.immune > 0) p.immune -= dt;
  // sideways
  if (p.laneT < 1) { p.laneT = Math.min(1, p.laneT + dt / p.laneDur); p.x = lerp(p.fromX, laneX(p.lane), ease(p.laneT)); }
  // vertical
  if (p.buf > 0) p.buf -= dt;
  if (p.coyote > 0) p.coyote -= dt;
  if (p.fly > 0) {
    p.fly -= dt; p.y = damp(p.y, FLY_Y, 5.5, dt); p.vy = 0; p.ground = false; p.slide = 0; p.glide = true; p.air += dt;
    return;
  }
  const floor = floorAt(p, p.s, p.x, p.y, obs, inv);
  if (p.ground) {
    if (floor < p.y - 0.12) { p.ground = false; p.coyote = 0.1; p.vy = 0; p.air = 0; }
    else p.y = (inv && floor > p.y + 0.4) ? Math.min(floor, p.y + 34 * dt) : floor;
  }
  if (!p.ground) {
    p.air += dt;
    if (p.glide) { p.vy = Math.max(p.vy - 14 * dt, -8.5); } else p.vy -= G * dt;
    p.y += p.vy * dt;
    if (inv && floor > p.y) { p.y = Math.min(floor, p.y + 34 * dt); }
    if (p.y <= floor && p.vy <= 0) {
      p.y = floor; const hard = p.vy; p.vy = 0; p.ground = true; p.dive = false; const wasGlide = p.glide; p.glide = false;
      ev('land', { v: hard, glide: wasGlide });
      if (p.buf > 0) { doJump(p); ev('jump'); }
      else if (p.bufSlide) { p.slide = SLIDE_T; p.bufSlide = 0; ev('slide'); }
    }
  }
  if (p.slide > 0) p.slide -= dt;

  const top = p.y + (p.slide > 0 ? SLIDE_H : STAND_H);
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i];
    if (o.gone) continue;
    const lx = laneX(o.lane), dx = p.x - lx, ad = Math.abs(dx);
    if (o.k === 'train') {
      const over = TRAIN_HW + BODY_HW - ad;
      if (over <= 0) continue;
      const a = trainFront(o, p.s), b = a + o.len;
      const lo = o.ramp ? a - RAMP : a;
      if (p.s + 0.3 < lo || p.s - 0.1 > b) continue;
      let h = ROOF;
      if (o.ramp && p.s < a) h = ROOF * clamp((p.s - lo) / RAMP, 0, 1);
      if (p.y >= h - 0.62) continue;
      if (inv) { ev('vault', o); continue; }
      const goal = laneX(p.lane), toward = p.laneT < 1 && Math.sign(goal - p.x) === -Math.sign(dx) && Math.abs(goal - p.x) > 0.05;
      const away = p.laneT < 1 && !toward;
      const front = s0 + 0.3 <= trainFront(o, s0) + 0.02 && !o.ramp;
      if (front) {
        if (away && over < 0.95) continue;               // you had already jumped clear: let it go
        if (over > 0.34 || !toward) { p.dead = true; ev('crash', o); return; }
      }
      if (away) continue;
      if (b - p.s < 1.1) continue;                       // tail end of the train: close enough
      // shoulder against the side of the train: bounce back to the track you came from
      const side = dx >= 0 ? 1 : -1;
      const back = clamp(o.lane + side, 0, 2);
      if (back === o.lane) { p.dead = true; ev('crash', o); return; }
      p.lane = back; p.fromX = p.x; p.laneT = 0; p.laneDur = 0.2;
      if (p.immune <= 0) { p.immune = 0.55; ev('bump', o); }
      continue;
    }
    // thin obstacles
    if (ad > 1.02 + BODY_HW - 0.12) continue;
    if (p.s + 0.18 < o.a || s0 - 0.18 > o.a) continue;
    let hit = false, clip = false;
    if (o.k === 'low') { hit = p.y < LOW_H - 0.05; clip = p.y > LOW_H - 0.5; }
    else if (o.k === 'high') { hit = top > HIGH_Y && p.y < 2.5; clip = p.slide > -0.07 && p.slide <= 0 || p.y > 1.9; }
    else if (o.k === 'mid') { hit = p.y < MID_HI - 0.1 && top > MID_LO; clip = p.y > MID_HI - 0.5 || (p.slide > -0.07 && p.slide <= 0); }
    if (!hit) continue;
    if (inv) { o.gone = true; ev('smash', o); continue; }
    const leaving = p.laneT < 1 && Math.abs(laneX(p.lane) - lx) > 0.1;
    if (leaving && ad > 0.55) continue;                  // already on your way out
    if (clip || ad > 0.8) { o.gone = true; if (p.immune <= 0) { p.immune = 0.55; ev('trip', o); } continue; }
    p.dead = true; ev('crash', o); return;
  }
}

// ---- course generator -------------------------------------------------------
// The course is a chain of self-contained set pieces. Each one is written around a guaranteed route and is
// checked by test/fairness.mjs with this same physics at every speed.
class Gen {
  constructor(seed, firstRun) {
    this.r = rng(seed); this.s = 0; this.obs = []; this.coins = []; this.items = []; this.reserve = [0, 0, 0]; this.n = 0;
    this.bag = new Bag(['chai', 'magnet', 'umbrella'], this.r); this.nextPower = 150; this.lastPat = ''; this.first = firstRun; this.id = 1;
  }
  free(l, s, len = 0) { return s >= this.reserve[l]; }
  put(o) { o.id = this.id++; this.obs.push(o); return o; }
  bar(k, l, d) { const s = this.s + d; if (!this.free(l, s)) return null; return this.put({ k, lane: l, a: s, len: 0, look: this.r.int(0, 2) }); }
  low(l, d) { return this.bar('low', l, d); }
  high(l, d) { return this.bar('high', l, d); }
  mid(l, d) { return this.bar('mid', l, d); }
  any(l, d) { return this.bar(this.r.pick(['low', 'high', 'mid', 'low', 'high']), l, d); }
  train(l, d, n, o = {}) {
    const s = this.s + d; if (!this.free(l, s - RAMP - 4)) return null;
    return this.put({ k: 'train', lane: l, a: s, len: n * COACH, n, ramp: !!o.ramp, mv: false, liv: this.r.int(0, 2) });
  }
  coin(x, y, s) { this.coins.push({ x, y, s, id: this.id++ }); }
  line(l, d, n, y = 0, gap = 2.1) { for (let i = 0; i < n; i++) { const s = this.s + d + i * gap; if (this.free(l, s)) this.coin(laneX(l), y + 0.75, s); } }
  // coins that trace the exact jump that clears an obstacle at d
  arc(l, d, y = 0) { const T = JUMP_T * this.v; if (!this.free(l, this.s + d)) return; for (let i = -2; i <= 2; i++) { const u = 0.5 + i * 0.17; this.coin(laneX(l), y + 0.75 + 4 * JUMP_H * u * (1 - u), this.s + d + (u - 0.5) * T); } }
  // coins sweeping from one lane to the next
  sweep(l0, l1, d, y = 0) { const L = 0.5 * this.v; for (let i = 0; i <= 5; i++) { const u = i / 5, e = u * u * (3 - 2 * u); if (this.free(l0, this.s + d) && this.free(l1, this.s + d)) this.coin(lerp(laneX(l0), laneX(l1), e), y + 0.75, this.s + d + u * L); } }
  fill(until) { while (this.s < until) this.next(); }

  next() {
    const r = this.r, s = this.s; this.v = speedAt(s); const v = this.v; const T = t => t * v;
    const d = clamp(s / 2600, 0, 1);             // difficulty 0..1
    let L;
    if (this.n === 0) L = this.opener(T);
    else {
      const w = [
        ['rows', 3], ['gate', 1.2 + d], ['corridor', 2], ['roof', 2.6], ['oncoming', s > 230 ? 1.6 + d * 1.2 : 0], ['zigzag', s > 320 ? 1.2 + d : 0],
        ['triple', s > 420 ? 1.1 : 0], ['slalom', s > 280 ? 1 + d : 0], ['hop', s > 600 ? 1 + d : 0], ['double', s > 700 ? 0.6 + d * 1.2 : 0], ['breather', 0.7],
      ].filter(a => a[0] !== this.lastPat);
      let tot = 0; for (const a of w) tot += a[1];
      let k = r() * tot, name = w[0][0]; for (const a of w) { if ((k -= a[1]) <= 0) { name = a[0]; break; } }
      if (this.force) name = this.force;
      this.lastPat = name; L = this[name](T, d);
    }
    const gap = T(lerp(1.0, 0.72, d));
    // power-ups sit in the calm gap between set pieces
    const end = s + L + gap * 0.5;
    if (end > this.nextPower) {
      const lanes = [0, 1, 2].filter(l => this.free(l, end) && !this.obs.some(o => o.k === 'train' && o.lane === l && o.a + o.len > end - 2));
      if (lanes.length) {
        this.items.push({ kind: this.n < 6 && this.nextPower === 150 ? 'chai' : this.bag.next(), lane: r.pick(lanes), s: end, id: this.id++ });
        this.nextPower = end + r.range(230, 380) + d * 120;
      }
    }
    this.s = s + L + gap; this.n++;
  }

  opener(T) {
    // hook the player inside five seconds: coins at once, one hop, one duck, then straight onto a roof
    this.line(1, 16, 7);
    this.low(1, 48); this.arc(1, 48); this.any(0, 48);
    this.line(2, 60, 5);
    this.high(1, 82); this.line(1, 76, 6); this.low(0, 82); if (!this.first) this.mid(2, 82);
    this.train(1, 118, 3, { ramp: true }); this.line(1, 104, 3, 0); for (let i = 0; i < 3; i++) this.coin(0, 0.75 + (i + 1) * 0.8, 111 + i * 2.2);
    this.line(1, 121, 12, ROOF, 2.4);
    this.train(0, 126, 2); this.low(2, 126); this.arc(2, 126);
    return 166;
  }
  rows(T, d) {
    const r = this.r, n = r.int(2, 3 + (d > 0.4 ? 1 : 0)); let z = 4, free = r.int(0, 2);
    for (let i = 0; i < n; i++) {
      const nf = clamp(free + r.int(-1, 1), 0, 2);
      if (i) { if (nf !== free && r.chance(.6)) this.sweep(free, nf, z - T(0.62)); }
      free = nf;
      const busy = [0, 1, 2].filter(l => l !== free);
      for (const l of busy) if (r.chance(0.6 + d * 0.35)) this.any(l, z);
      if (r.chance(0.35 + d * .3)) { this.low(free, z); this.arc(free, z); } else this.line(free, z - 4, 5);
      z += T(lerp(1.05, 0.82, d));
    }
    return z - T(0.6);
  }
  gate(T, d) {     // the whole width is blocked: jump it or duck it
    const r = this.r, k = r.pick(['low', 'high', 'mid']);
    for (let l = 0; l < 3; l++) this.bar(r.chance(0.6) ? k : r.pick(['low', 'high', 'mid']), l, 5);
    const l = r.int(0, 2); if (k === 'low') this.arc(l, 5); else this.line(l, 2, 4);
    if (d > 0.35) { const z = 5 + T(0.95), k2 = r.pick(['low', 'high', 'mid']); for (let q = 0; q < 3; q++) this.bar(k2, q, z); this.line(l, z - 3, 4); return z + 2; }
    return 7;
  }
  corridor(T, d) {
    const r = this.r, open = r.int(0, 2), n = r.int(1, 2 + (d > .3 ? 1 : 0)), L = n * COACH;
    for (let l = 0; l < 3; l++) if (l !== open) this.train(l, 6 + r.range(0, 5), n);
    this.line(open, 4, 4);
    let z = 6 + T(0.75);
    while (z < L) { const k = r.pick(['low', 'high', 'mid']); const o = this.bar(k, open, z); if (k === 'low' && o) this.arc(open, z); else this.line(open, z - 3, 4); z += T(lerp(1.15, 0.9, d)); }
    return L + 12;
  }
  roof(T, d) {     // ramp up, run the roof, hop to the next one
    const r = this.r, l = r.int(0, 2), n1 = r.int(2, 3), gap = T(0.42), n2 = r.int(1, 3), a = RAMP + 6, a2 = a + n1 * COACH + gap;
    const t1 = this.train(l, a, n1, { ramp: true });
    if (t1) { for (let i = 0; i < 3; i++) this.coin(laneX(l), 0.75 + ROOF * (i + 1) / 4, this.s + a - RAMP + (i + 1) * RAMP / 4); this.line(l, a + 2, Math.floor((n1 * COACH - 6) / 2.4), ROOF, 2.4); }
    let l2 = l; if (r.chance(0.55)) { l2 = l === 1 ? r.pick([0, 2]) : 1; }
    const t2 = l2 === l ? this.train(l, a2, n2) : this.train(l2, a2 - gap - T(0.35), n2 + 1);
    const start2 = t2 ? t2.a - this.s : a2, len2 = t2 ? t2.len : 0;
    if (t2 && t1) this.line(l2, start2 + (l2 === l ? 3 : T(0.45)), Math.floor((len2 - T(0.5)) / 2.6), ROOF, 2.6);
    for (let q = 0, i = 0; q < 3; q++) {
      if (q === l || q === l2) continue;
      for (let z = a + T(.4 + .45 * i); z < start2 + len2 - 6; z += T(lerp(1.5, 1.05, d))) { const o = this.any(q, z); if (o && r.chance(.5)) this.line(q, z + T(.4), 3); }
      i++;
    }
    return Math.max(a + n1 * COACH, start2 + len2) + 3;
  }
  oncoming(T, d) {
    const r = this.r, two = d > 0.25 && r.chance(0.35 + d * 0.3), open = r.int(0, 2), n = r.int(2, 3);
    const others = [0, 1, 2].filter(l => l !== open);
    const hit = two ? others : [r.pick(others)];
    let i = 0; for (const l of hit) { this.comeAt(l, 8 + i * T(0.25), n); i++; }
    const L = 8 + n * COACH / (1 + MV_RATIO);
    this.line(open, 2, 8, 0, 2.4);
    const z = 8 + T(0.85); if (z < L) { const o = this.low(open, z); if (o) this.arc(open, z); }
    if (!two) { const q = others.find(l => l !== hit[0]); this.any(q, 10); }
    return L + 6;
  }
  comeAt(l, d, n) {
    const s = this.s + d; if (!this.free(l, s)) return null;
    this.reserve[l] = s + MV_LOOK * MV_RATIO + n * COACH + 12;
    return this.put({ k: 'train', lane: l, a: s, len: n * COACH, n, mv: true, ramp: false, liv: this.r.int(0, 2) });
  }
  zigzag(T, d) {
    const r = this.r; let open = r.pick([0, 2]), z = 5; const dir = open === 0 ? 1 : -1, steps = 3, hole = T(lerp(0.75, 0.62, d));
    for (let i = 0; i < steps; i++) {
      for (let l = 0; l < 3; l++) if (l !== open) { if (i === 0 || r.chance(.75) || l === open - dir) this.train(l, z, 1); else this.any(l, z + 2); }
      this.line(open, z, 6);
      if (i < steps - 1) this.sweep(open, open + dir, z + COACH + 0.5);
      z += COACH + hole; open += dir;
    }
    return z - hole + 2;
  }
  triple(T, d) {   // three trains abreast; the yellow ramp is the way
    const r = this.r, l = r.int(0, 2), n = r.int(2, 3), z = T(0.55) + RAMP + 4;
    const t = this.train(l, z, n, { ramp: true });
    for (let q = 0; q < 3; q++) if (q !== l) this.train(q, z + r.range(-2, 6), n);
    this.line(l, 1, 4);
    if (t) { for (let i = 0; i < 3; i++) this.coin(laneX(l), .75 + ROOF * (i + 1) / 4, this.s + z - RAMP + (i + 1) * RAMP / 4);
      let q = l, y = z + 3; while (y < z + n * COACH - 12) { this.line(q, y, 4, ROOF, 2.2); y += 9; const q2 = clamp(q + r.int(-1, 1), 0, 2); if (q2 !== q) { this.sweep(q, q2, y, ROOF); y += T(.5) + 1.5; q = q2; } } }
    return z + n * COACH + 8;
  }
  slalom(T, d) {
    const r = this.r, n = r.int(3, 4); let z = 4, open = 1;
    for (let i = 0; i < n; i++) {
      for (let l = 0; l < 3; l++) if (l !== open) this.any(l, z);
      this.line(open, z - 2, 3);
      const nx = open === 1 ? r.pick([0, 2]) : 1; if (i < n - 1) this.sweep(open, nx, z + T(0.18)); open = nx; z += T(lerp(0.95, 0.78, d));
    }
    return z - T(0.5);
  }
  hop(T, d) {      // roofs in a staircase of lanes, with coins showing the hops
    const r = this.r; let l = r.pick([0, 1, 2]), z = RAMP + 6; const t0 = this.train(l, z, 2, { ramp: true }); if (!t0) return this.rows(T, d);
    this.line(l, z + 1, 10, ROOF, 2.4); let end = z + 2 * COACH;
    for (let i = 0; i < 3; i++) {
      const nl = l === 1 ? r.pick([0, 2]) : 1, a = end - T(0.5), t = this.train(nl, a, 2); if (!t) break;
      this.sweep(l, nl, a + 1, ROOF); this.line(nl, a + T(.5) + 3, 5, ROOF, 2.4);
      const third = 3 - l - nl; this.any(third, a + T(.6)); l = nl; end = a + 2 * COACH;
    }
    return end + 3;
  }
  double(T, d) {   // jump, then duck, straight after
    const r = this.r, z2 = 5 + T(lerp(0.86, 0.76, d)), z3 = z2 + T(lerp(0.9, 0.8, d)); const a = r.chance(.5) ? ['low', 'high', 'low'] : ['high', 'low', 'high'];
    [5, z2, z3].forEach((z, i) => { for (let l = 0; l < 3; l++) this.bar(r.chance(0.8) ? a[i] : 'mid', l, z); });
    const l = r.int(0, 2); a[0] === 'low' ? this.arc(l, 5) : this.line(l, 3, 3); a[1] === 'low' ? this.arc(l, z2) : this.line(l, z2 - 2, 3);
    return z3 + 2;
  }
  breather(T) { const r = this.r; let l = r.int(0, 2), z = 2; for (let i = 0; i < 3; i++) { this.line(l, z, 5); z += 11; const n = clamp(l + r.pick([-1, 1]), 0, 2); if (n !== l) { this.sweep(l, n, z); z += T(.5) + 1; } l = n; } return z; }
}
export { Gen };

// ---- a whole run ----------------------------------------------------------
export class Sim {
  constructor(seed, firstRun = false) { this.reset(seed, firstRun); }
  reset(seed, firstRun = false) {
    this.gen = new Gen(seed, firstRun); this.p = newPlayer(); this.near = [];
    this.time = 0; this.score = 0; this.coins = 0; this.mult = 1; this.station = 0; this.nextStation = STATION_GAP;
    this.chai = 0; this.magnet = 0; this.grace = 0; this.chase = 0; this.over = false; this.boost = 1; this.streak = 0; this.streakT = 0;
    this.shaves = 0; this.stumbles = 0; this.events = []; this.caughtBy = null; this.gen.fill(260); this.shaveCd = 0; this.v = speedAt(0); this.usedPowers = 0;
  }
  emit(t, d) { this.events.push({ t, d }); }
  get inv() { return this.chai > 0 || this.grace > 0; }
  input(a) {
    if (this.over) return;
    const p = this.p, from = p.lane, x = p.x, r = act(p, a, this.v);
    if (r === 'edge') this.emit('edge', a);
    else if (r === 'L' || r === 'R') { this.emit('lane', { dir: r === 'L' ? -1 : 1 }); this.checkShave(from); }
    else if (r === 'U') this.emit('jump'); else if (r === 'D') this.emit('slide'); else if (r === 'dive') this.emit('dive');
  }
  // slipping out from in front of a train at the last moment pays
  checkShave(from) {
    if (this.p.y > 1 || this.shaveCd > 0 || this.inv || this.p.fly > 0) return;
    for (const o of this.near) {
      if (o.k !== 'train' || o.ramp || o.lane !== from) continue;
      const gap = (trainFront(o, this.p.s) - this.p.s) / (this.v * (o.mv ? 1 + MV_RATIO : 1));
      if (gap > 0.02 && gap < 0.42) { this.pendShave = { t: 0.3, o }; return; }
    }
  }
  step(dt) {
    if (this.over) return;
    const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
    for (let i = 0; i < n && !this.over; i++) this.tick(h);
  }
  tick(dt) {
    const p = this.p; this.time += dt;
    const base = speedAt(p.s), s0 = p.s;
    this.boost = damp(this.boost, this.chai > 0 ? 1.5 : 1, this.chai > 0 ? 6 : 2.2, dt);
    this.v = base * this.boost;
    const g = this.gen; if (g.s < p.s + 260) g.fill(p.s + 260);
    // working set
    this.near.length = 0;
    for (const o of g.obs) { const a = trainFront(o, p.s); if (a - RAMP - 1 < p.s + 40 && a + o.len > p.s - 3) this.near.push(o); }
    stepPlayer(p, dt, this.v, this.near, this.inv || p.glide, (t, d) => this.on(t, d));
    if (this.over) return;
    const ds = p.s - s0; this.score += ds * this.mult;
    if (this.chase > 0) { this.chase -= dt; if (this.chase <= 0) this.emit('lost'); }
    if (this.chai > 0) { this.chai -= dt; if (this.chai <= 0) { this.grace = Math.max(this.grace, 1.6); this.emit('powerEnd', 'chai'); } }
    if (this.grace > 0) this.grace -= dt;
    if (this.shaveCd > 0) this.shaveCd -= dt;
    if (this.magnet > 0) { this.magnet -= dt; if (this.magnet <= 0) this.emit('powerEnd', 'magnet'); }
    if (this.pendShave && (this.pendShave.t -= dt) <= 0) { this.pendShave = null; this.shaves++; this.shaveCd = 0.8; this.score += 50 * this.mult; this.emit('shave'); }
    if (this.flying && !(p.fly > 0)) {
      // only fold the umbrella where there is room to come down
      const bad = this.near.some(o => o.k === 'train' && o.lane === p.lane && trainFront(o, p.s) > p.s - 1 && trainFront(o, p.s) < p.s + this.v * 1.1);
      if (bad && this.flyExtra < 2) { this.flyExtra += dt; p.fly = dt * 1.5; } else { this.flying = false; this.emit('powerEnd', 'umbrella'); }
    }
    if (p.s >= this.nextStation) { this.station++; this.nextStation += STATION_GAP; this.mult = Math.min(10, 1 + this.station); this.emit('station', this.station); }
    if (this.streakT > 0 && (this.streakT -= dt) <= 0) this.streak = 0;
    this.pickups(dt);
  }
  pickups(dt) {
    const p = this.p, cs = this.gen.coins, mid = p.y + 0.8;
    for (let i = cs.length - 1; i >= 0; i--) {
      const c = cs[i], d = c.s - p.s;
      if (d < -4) { cs[i] = cs[cs.length - 1]; cs.pop(); continue; }
      if (c.pull !== undefined) { c.pull += dt * 3.6; if (c.pull >= 1) this.take(i, c); continue; }
      if (this.magnet > 0 && d < 13 && d > -1 && Math.abs(c.y - mid) < 5) { c.pull = 0; continue; }
      if (d < 0.9 && d > -0.9 && Math.abs(c.x - p.x) < 0.95 && c.y > p.y - 0.5 && c.y < p.y + 2.1) this.take(i, c);
    }
    const it = this.gen.items;
    for (let i = it.length - 1; i >= 0; i--) {
      const c = it[i], d = c.s - p.s;
      if (d < -4) { it.splice(i, 1); continue; }
      if (Math.abs(d) < 1 && Math.abs(laneX(c.lane) - p.x) < 1.05 && p.y < 2.3) { it.splice(i, 1); this.power(c.kind); }
    }
    const ob = this.gen.obs; while (ob.length && trainFront(ob[0], p.s) + ob[0].len < p.s - 14) ob.shift();
  }
  take(i, c) { const cs = this.gen.coins; cs[i] = cs[cs.length - 1]; cs.pop(); this.coins++; this.score += 5 * this.mult; this.streak++; this.streakT = 0.9; this.emit('coin', c); }
  power(kind) {
    this.usedPowers++;
    const p = this.p;
    if (kind === 'chai') { this.chai = CHAI_T; this.chase = 0; }
    if (kind === 'magnet') this.magnet = MAGNET_T;
    if (kind === 'umbrella') {
      p.fly = FLY_T; this.flying = true; this.flyExtra = 0; p.ground = false; p.vy = 0; this.chase = 0; this.grace = Math.max(this.grace, FLY_T + 1.4);
      // a coin trail in the sky
      let l = p.lane, s = p.s + this.v * 0.9; const end = p.s + this.v * (FLY_T - 0.3), r = this.gen.r;
      while (s < end) { for (let i = 0; i < 6 && s < end; i++) { this.gen.coin(laneX(l), FLY_Y + 0.75, s); s += 2.4; } const n = clamp(l + r.pick([-1, 1]), 0, 2); if (n !== l) { for (let i = 1; i < 6; i++) { const u = i / 6; this.gen.coin(lerp(laneX(l), laneX(n), u * u * (3 - 2 * u)), FLY_Y + 0.75, s); s += this.v * 0.08; } } l = n; }
    }
    this.emit('power', kind);
  }
  on(t, d) {
    if (t === 'crash') { this.over = true; this.caughtBy = d; this.emit('crash', d); return; }
    if (t === 'bump' || t === 'trip') {
      this.stumbles++;
      if (this.chase > 0) { this.over = true; this.p.dead = true; this.caughtBy = d; this.emit('grab', d); return; }
      this.chase = CHASE_T; this.streak = 0;
    }
    if (t === 'vault') { if (this._v === d) return; this._v = d; }
    if (t === 'land' && d.glide) this.grace = Math.max(this.grace, 0.9);
    if (t === 'smash') this.score += 20 * this.mult;
    this.emit(t, d);
  }
}
