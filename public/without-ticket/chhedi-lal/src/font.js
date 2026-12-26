// "Dabba" - the game's own chunky sign-painter typeface, drawn as strokes and compiled to a real TrueType font at load.
const B = 0.95, T = 6.05, M = 3.5, R = 0.84; // stroke centre lines; R = stroke radius (units of 1/7 cap height)
const arc = (cx, cy, rx, ry, a0, a1, n = 12) => { const p = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return p; };
const l = B; // left
const dot = (x, y) => [[x, y], [x + .01, y]];
const G = {
  A: [5.6, [[l, B], [2.8, T], [4.65, B]], [[1.7, 2.35], [3.9, 2.35]]],
  B: [5.2, [[l, B], [l, T], [2.7, T], ...arc(2.7, 4.85, 1.3, 1.2, 90, -90), [l, 3.65]], [[2.7, 3.65], ...arc(2.85, 2.3, 1.4, 1.35, 90, -90), [l, B]]],
  C: [5.3, [...arc(2.9, M, 1.95, 2.55, 48, 312, 16)]],
  D: [5.4, [[l, B], [l, T], [2.3, T], ...arc(2.4, M, 2.05, 2.55, 90, -90, 14), [l, B]]],
  E: [4.7, [[3.75, T], [l, T], [l, B], [3.75, B]], [[l, M], [3.3, M]]],
  F: [4.5, [[3.6, T], [l, T], [l, B]], [[l, 3.35], [3.2, 3.35]]],
  G: [5.6, [...arc(2.9, M, 1.95, 2.55, 48, 330, 16), [4.65, 3.1], [3.2, 3.1]]],
  H: [5.5, [[l, B], [l, T]], [[4.55, B], [4.55, T]], [[l, M], [4.55, M]]],
  I: [1.9, [[l, B], [l, T]]],
  J: [4.4, [[3.45, T], [3.45, 2.5], ...arc(2.1, 2.3, 1.35, 1.35, 0, -165)]],
  K: [5.3, [[l, B], [l, T]], [[4.3, T], [1.3, 3.2]], [[2.3, 3.9], [4.45, B]]],
  L: [4.4, [[l, T], [l, B], [3.5, B]]],
  M: [6.6, [[l, B], [l, T], [3.3, 2.6], [5.65, T], [5.65, B]]],
  N: [5.6, [[l, B], [l, T], [4.65, B], [4.65, T]]],
  O: [5.8, [...arc(2.9, M, 1.95, 2.55, 0, 360, 24)]],
  P: [5.0, [[l, B], [l, T], [2.6, T], ...arc(2.6, 4.55, 1.45, 1.5, 90, -90), [l, 3.05]]],
  Q: [5.8, [...arc(2.9, M, 1.95, 2.55, 0, 360, 24)], [[3.3, 2.2], [4.8, .75]]],
  R: [5.2, [[l, B], [l, T], [2.6, T], ...arc(2.6, 4.6, 1.45, 1.45, 90, -90), [l, 3.15]], [[2.5, 3.1], [4.3, B]]],
  S: [5.0, [...arc(2.5, 4.75, 1.5, 1.3, 35, 180, 9), ...arc(2.5, 4.75, 1.5, 1.25, 180, 270, 6), ...arc(2.5, 2.25, 1.55, 1.25, 90, 0, 6), ...arc(2.5, 2.25, 1.55, 1.3, 0, -145, 9)]],
  T: [5.0, [[.9, T], [4.1, T]], [[2.5, T], [2.5, B]]],
  U: [5.5, [[l, T], [l, 2.75], ...arc(2.75, 2.75, 1.8, 1.8, 180, 360, 14), [4.55, T]]],
  V: [5.4, [[l, T], [2.7, B], [4.45, T]]],
  W: [7.2, [[l, T], [2.2, B], [3.6, 4.6], [5.0, B], [6.25, T]]],
  X: [5.2, [[l, T], [4.25, B]], [[4.25, T], [l, B]]],
  Y: [5.2, [[l, T], [2.6, 3.4], [4.25, T]], [[2.6, 3.4], [2.6, B]]],
  Z: [5.0, [[l, T], [4.05, T], [l, B], [4.05, B]]],
  0: [5.4, [...arc(2.7, M, 1.75, 2.55, 0, 360, 24)]],
  1: [3.4, [[.95, 4.9], [2.2, T], [2.2, B]]],
  2: [5.0, [...arc(2.5, 4.55, 1.5, 1.5, 160, -25, 10), [l, B], [4.05, B]]],
  3: [5.0, [...arc(2.4, 4.75, 1.45, 1.3, 150, -80, 10), ...arc(2.4, 2.35, 1.6, 1.4, 80, -150, 10)]],
  4: [5.3, [[3.6, B], [3.6, T], [l, 2.4], [4.4, 2.4]]],
  5: [5.0, [[3.8, T], [1.2, T], [1.05, 3.8], ...arc(2.4, 2.65, 1.65, 1.7, 115, -150, 12)]],
  6: [5.2, [[3.5, T], [1.6, 4.0], ...arc(2.6, 2.6, 1.65, 1.65, 150, -210, 18)]],
  7: [4.8, [[l, T], [3.9, T], [1.9, B]]],
  8: [5.2, [...arc(2.6, 4.8, 1.35, 1.25, 0, 360, 16)], [...arc(2.6, 2.3, 1.65, 1.35, 0, 360, 18)]],
  9: [5.2, [[1.7, B], [3.6, 3.0], ...arc(2.6, 4.4, 1.65, 1.65, -30, 330, 18)]],
  '.': [1.9, dot(l, B)], ',': [1.9, [[1.05, 1.0], [.8, .1]]], '!': [1.9, [[l, T], [l, 3.0]], dot(l, B)],
  '?': [4.7, [...arc(2.35, 4.65, 1.4, 1.4, 165, -60, 10), [2.35, 2.75]], dot(2.35, B)],
  ':': [1.9, dot(l, 1.6), dot(l, 4.4)], '-': [3.6, [[l, M], [2.65, M]]], '+': [4.8, [[l, M], [3.85, M]], [[2.4, 2.05], [2.4, 4.95]]],
  "'": [1.7, [[.85, T], [.85, 5.0]]], '"': [3.2, [[.85, T], [.85, 5.0]], [[2.35, T], [2.35, 5.0]]], '/': [4.2, [[.9, B], [3.3, T]]],
  '&': [5.8, [[4.8, B], [1.7, 4.4], ...arc(2.5, 4.95, 1.0, 1.1, 215, -40, 10), [1.4, 3.1], ...arc(2.4, 2.25, 1.45, 1.3, 150, 330, 10), [4.7, 3.3]]],
  '%': [6, [...arc(1.7, 4.9, .75, .9, 0, 360, 12)], [...arc(4.3, 2.1, .75, .9, 0, 360, 12)], [[1.5, B], [4.5, T]]],
  '(': [2.9, [...arc(3.0, M, 2.0, 3.0, 130, 230, 8)]], ')': [2.9, [...arc(-.1, M, 2.0, 3.0, 50, -50, 8)]],
  '×': [4.4, [[l, 2.0], [3.4, 4.6]], [[3.4, 2.0], [l, 4.6]]],
  '₹': [5.2, [[l, T], [4.2, T]], [[l, 4.45], [4.2, 4.45]], [[l, T], [2.0, T], ...arc(2.0, 4.55, 1.5, 1.5, 90, -90, 10), [l, 3.05], [3.5, .8]]],
  ' ': [2.4],
};
export const GLYPHS = G;

function capsule(x0, y0, x1, y1, r) {
  const a = Math.atan2(y1 - y0, x1 - x0), p = []; const n = 7;
  for (let i = 0; i <= n; i++) { const t = a - Math.PI / 2 - Math.PI * i / n; p.push([x0 + r * Math.cos(t), y0 + r * Math.sin(t)]); }
  for (let i = 0; i <= n; i++) { const t = a + Math.PI / 2 - Math.PI * i / n; p.push([x1 + r * Math.cos(t), y1 + r * Math.sin(t)]); }
  return p;
}
export function buildFont() {
  const S = 100, names = Object.keys(G), glyphs = [{ w: 500, c: [] }];
  const map = new Map();
  for (const ch of names) {
    const [w, ...strokes] = G[ch], c = [];
    for (const st of strokes) for (let i = 0; i < st.length - 1; i++) {
      if (i && Math.hypot(st[i + 1][0] - st[i][0], st[i + 1][1] - st[i][1]) < .02) continue;
      c.push(capsule(...st[i], ...st[i + 1], R).map(([x, y]) => [Math.round(x * S), Math.round(y * S)]));
    }
    map.set(ch.codePointAt(0), glyphs.length);
    if (/[A-Z]/.test(ch)) map.set(ch.toLowerCase().codePointAt(0), glyphs.length);
    glyphs.push({ w: Math.round(w * S + 25), c });
  }
  map.set(0x2019, map.get(39)); map.set(0x2013, map.get(45)); map.set(0x2014, map.get(45)); map.set(0xA0, map.get(32));
  const bytes = () => { const a = []; return { a, u8: v => a.push(v & 255), u16: v => a.push(v >> 8 & 255, v & 255), u32: v => a.push(v >>> 24 & 255, v >>> 16 & 255, v >>> 8 & 255, v & 255) }; };
  const glyf = bytes(), loca = [0], hmtx = bytes(); let maxP = 0, maxC = 0, X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9;
  for (const g of glyphs) {
    let lsb = 0;
    if (g.c.length) {
      const all = g.c.flat(), xs = all.map(p => p[0]), ys = all.map(p => p[1]); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      X0 = Math.min(X0, x0); X1 = Math.max(X1, x1); Y0 = Math.min(Y0, y0); Y1 = Math.max(Y1, y1); lsb = x0; maxP = Math.max(maxP, all.length); maxC = Math.max(maxC, g.c.length);
      glyf.u16(g.c.length); glyf.u16(x0); glyf.u16(y0); glyf.u16(x1); glyf.u16(y1); let e = -1; for (const c of g.c) { e += c.length; glyf.u16(e); }
      glyf.u16(0); all.forEach((_, i) => glyf.u8(i ? 1 : 0x41)); let px = 0, py = 0; for (const p of all) { glyf.u16(p[0] - px); px = p[0]; } for (const p of all) { glyf.u16(p[1] - py); py = p[1]; }
      while (glyf.a.length % 4) glyf.u8(0);
    }
    loca.push(glyf.a.length); hmtx.u16(g.w); hmtx.u16(lsb);
  }
  const tb = {}; const mk = (n, f) => { const b = bytes(); f(b); tb[n] = b.a; };
  tb.glyf = glyf.a; tb.hmtx = hmtx.a; mk('loca', b => loca.forEach(o => b.u32(o)));
  mk('head', b => { b.u32(0x10000); b.u32(0x10000); b.u32(0); b.u32(0x5F0F3CF5); b.u16(3); b.u16(1000); b.u32(0); b.u32(0); b.u32(0); b.u32(0); b.u16(X0); b.u16(Y0); b.u16(X1); b.u16(Y1); b.u16(0); b.u16(8); b.u16(2); b.u16(1); b.u16(0); });
  mk('hhea', b => { b.u32(0x10000); b.u16(820); b.u16(-180); b.u16(0); b.u16(800); b.u16(0); b.u16(0); b.u16(X1); b.u16(1); for (let i = 0; i < 6; i++) b.u16(0); b.u16(0); b.u16(glyphs.length); });
  mk('maxp', b => { b.u32(0x10000); b.u16(glyphs.length); b.u16(maxP); b.u16(maxC); b.u16(0); b.u16(0); b.u16(1); for (let i = 0; i < 8; i++) b.u16(0); });
  const cps = [...map.keys()].sort((a, b) => a - b);
  mk('cmap', b => {
    const n = cps.length + 1; b.u16(0); b.u16(1); b.u16(3); b.u16(1); b.u32(12); b.u16(4); b.u16(16 + n * 8); b.u16(0); b.u16(n * 2);
    const e = Math.floor(Math.log2(n)), sr = 2 * 2 ** e; b.u16(sr); b.u16(e); b.u16(n * 2 - sr);
    cps.forEach(c => b.u16(c)); b.u16(0xFFFF); b.u16(0); cps.forEach(c => b.u16(c)); b.u16(0xFFFF); cps.forEach(c => b.u16(map.get(c) - c)); b.u16(1); for (let i = 0; i < n; i++) b.u16(0);
  });
  mk('name', b => { const s = [[1, 'Dabba'], [2, 'Regular'], [3, 'Dabba WT'], [4, 'Dabba'], [5, 'Version 1.0'], [6, 'Dabba']]; b.u16(0); b.u16(s.length); b.u16(6 + 12 * s.length); let o = 0; for (const [id, t] of s) { b.u16(3); b.u16(1); b.u16(0x409); b.u16(id); b.u16(t.length * 2); b.u16(o); o += t.length * 2; } for (const [, t] of s) for (const ch of t) b.u16(ch.charCodeAt(0)); });
  mk('post', b => { b.u32(0x30000); for (let i = 0; i < 7; i++) b.u32(0); });
  mk('OS/2', b => { b.u16(4); b.u16(500); b.u16(700); b.u16(5); b.u16(0); [650, 600, 0, 75, 650, 600, 0, 350, 50, 250].forEach(b.u16); b.u16(0); for (let i = 0; i < 10; i++) b.u8(0); for (let i = 0; i < 4; i++) b.u32(i ? 0 : 1); b.u32(0x57544B54); b.u16(0x40); b.u16(cps[0]); b.u16(cps[cps.length - 1]); b.u16(820); b.u16(-180); b.u16(0); b.u16(820); b.u16(180); b.u32(1); b.u32(0); b.u16(700); b.u16(700); b.u16(0); b.u16(32); b.u16(1); });
  const tags = Object.keys(tb).sort(), out = bytes(), n = tags.length, e = Math.floor(Math.log2(n)); out.u32(0x10000); out.u16(n); out.u16(16 * 2 ** e); out.u16(e); out.u16(n * 16 - 16 * 2 ** e);
  const sum = a => { let s = 0; for (let i = 0; i < a.length; i += 4) s = (s + ((a[i] << 24 | (a[i + 1] || 0) << 16 | (a[i + 2] || 0) << 8 | (a[i + 3] || 0)) >>> 0)) >>> 0; return s; };
  let off = 12 + n * 16; for (const t of tags) { for (const ch of t) out.u8(ch.charCodeAt(0)); out.u32(sum(tb[t])); out.u32(off); out.u32(tb[t].length); off += (tb[t].length + 3) & ~3; }
  let buf = out.a; for (const t of tags) { const a = tb[t].slice(); while (a.length % 4) a.push(0); buf = buf.concat(a); }
  return new Uint8Array(buf).buffer;
}
export async function loadFont() {
  try { const f = new FontFace('Dabba', buildFont()); await f.load(); document.fonts.add(f); return true; } catch (e) { console.warn('font fallback', e); return false; }
}
