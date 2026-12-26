// 2D cartoon portraits (HUD, posters, billboards, receipt). Same design as the 3D characters.
const E = Math.PI * 2;
const ell = (c, x, y, rx, ry, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, E); if (f) { c.fillStyle = f; c.fill(); } };
// mood: 'calm' | 'alert' | 'angry' | 'happy' | 'tired'
export function drawChecker(c, x, y, s, mood = 'calm', t = 0) {
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineJoin = c.lineCap = 'round';
  const skin = '#b8713f', skinD = '#9a5a2f', ink = '#1c1626';
  // shoulders
  c.fillStyle = '#262b45'; c.beginPath(); c.moveTo(-62, 80); c.quadraticCurveTo(-58, 42, -22, 40); c.lineTo(22, 40); c.quadraticCurveTo(58, 42, 62, 80); c.fill();
  c.fillStyle = '#fbf7ea'; c.beginPath(); c.moveTo(-18, 38); c.lineTo(18, 38); c.lineTo(0, 78); c.fill();
  c.fillStyle = '#d61f3a'; c.beginPath(); c.moveTo(-6, 44); c.lineTo(6, 44); c.lineTo(8, 78); c.lineTo(-8, 78); c.fill();
  // ears, head
  ell(c, -43, 0, 10, 14, skinD); ell(c, 43, 0, 10, 14, skinD);
  ell(c, 0, 5, 43, 43, skin); ell(c, 0, 26, 36, 23, skin);
  c.globalAlpha = .35; ell(c, -25, 16, 11, 7, '#e8593f'); ell(c, 25, 16, 11, 7, '#e8593f'); c.globalAlpha = 1;
  // eyes
  const wide = mood === 'alert' ? 1.25 : mood === 'angry' ? 1.05 : mood === 'happy' || mood === 'tired' ? .5 : .85;
  for (const k of [-1, 1]) {
    if (mood === 'happy') { c.strokeStyle = ink; c.lineWidth = 4.5; c.beginPath(); c.arc(k * 16, 2, 8, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else { ell(c, k * 16, -2, 10, 11 * wide, '#fff'); ell(c, k * 15 + Math.sin(t) * 2, -1, 4.6, 5.2 * Math.min(1, wide), ink); ell(c, k * 15 + 1.6, -3, 1.5, 1.5, '#fff'); }
    c.save(); c.translate(k * 17, mood === 'alert' ? -21 : -15); c.rotate(k * (mood === 'angry' ? .5 : mood === 'tired' ? -.35 : mood === 'happy' ? -.25 : .12)); ell(c, 0, 0, 14, 5.2, ink); c.restore();
  }
  // mouth behind the moustache
  if (mood === 'angry' || mood === 'alert') { ell(c, 0, 36, 13, 10, '#5a1420'); ell(c, 0, 41, 8, 4, '#e5606a'); c.fillStyle = '#fff'; c.fillRect(-9, 28, 18, 4); }
  if (mood === 'happy') { c.fillStyle = '#fff'; c.strokeStyle = '#5a1420'; c.lineWidth = 2; c.beginPath(); c.moveTo(-20, 28); c.quadraticCurveTo(0, 54, 20, 28); c.closePath(); c.fill(); c.stroke(); }
  // the moustache
  const lift = mood === 'happy' ? -7 : mood === 'angry' ? 4 : 0;
  c.fillStyle = ink;
  for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, 15); c.bezierCurveTo(k * 16, 9, k * 30, 20, k * 40, 18 + lift); c.bezierCurveTo(k * 52, 15 + lift, k * 52, 2 + lift, k * 44, 3 + lift); c.bezierCurveTo(k * 62, -6 + lift, k * 66, 24 + lift, k * 44, 30 + lift * .6); c.bezierCurveTo(k * 26, 37, k * 8, 34, 0, 26); c.fill(); }
  ell(c, 0, 12, 11, 9.5, skinD); ell(c, -2, 9.5, 7, 5.5, '#cf8852');
  // cap
  c.fillStyle = '#232842'; c.beginPath(); c.moveTo(-42, -26); c.bezierCurveTo(-66, -58, -34, -72, 0, -74); c.bezierCurveTo(34, -72, 66, -58, 42, -26); c.closePath(); c.fill();
  c.fillStyle = '#d61f3a'; c.beginPath(); c.moveTo(-43, -37); c.quadraticCurveTo(0, -48, 43, -37); c.lineTo(42, -24); c.quadraticCurveTo(0, -36, -42, -24); c.fill();
  c.fillStyle = '#12142a'; c.beginPath(); c.moveTo(-42, -26); c.quadraticCurveTo(0, -38, 42, -26); c.quadraticCurveTo(28, -11, 0, -13); c.quadraticCurveTo(-28, -11, -42, -26); c.fill();
  c.fillStyle = '#ffc93c'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * E / 10, r = i % 2 ? 5.5 : 12; c.lineTo(Math.cos(a) * r, -53 + Math.sin(a) * r); } c.fill();
  if (mood === 'tired') { c.fillStyle = '#6fd0ff'; for (const [a, b] of [[-36, -8], [38, 2], [-40, 14]]) { c.beginPath(); c.moveTo(a, b - 9); c.quadraticCurveTo(a + 8, b + 3, a, b + 4); c.quadraticCurveTo(a - 8, b + 3, a, b - 9); c.fill(); } }
  c.restore();
}
export function drawStudent(c, x, y, s, mood = 'smug') {
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineJoin = c.lineCap = 'round'; const skin = '#d08a55', skinD = '#b06f3e', ink = '#1c1626';
  c.fillStyle = '#ffb81c'; c.beginPath(); c.moveTo(-54, 80); c.quadraticCurveTo(-50, 44, -20, 40); c.lineTo(20, 40); c.quadraticCurveTo(50, 44, 54, 80); c.fill();
  c.strokeStyle = '#12a5a0'; c.lineWidth = 11; c.beginPath(); c.moveTo(-34, 44); c.lineTo(-30, 80); c.moveTo(34, 44); c.lineTo(30, 80); c.stroke();
  c.fillStyle = skinD; c.fillRect(-12, 28, 24, 16);
  ell(c, -40, 2, 8, 11, skinD); ell(c, 40, 2, 8, 11, skinD); ell(c, 0, 0, 40, 41, skin);
  // hair
  c.fillStyle = ink; c.beginPath(); c.moveTo(-42, 0); c.bezierCurveTo(-58, -40, -40, -62, -16, -58); c.bezierCurveTo(-6, -74, 16, -70, 20, -60); c.bezierCurveTo(48, -62, 54, -32, 42, 0); c.bezierCurveTo(40, -14, 36, -20, 28, -24); c.bezierCurveTo(18, -14, 8, -18, 4, -25); c.bezierCurveTo(-6, -12, -20, -14, -24, -22); c.bezierCurveTo(-34, -18, -40, -10, -42, 0); c.fill();
  const sad = mood === 'sad';
  for (const k of [-1, 1]) { ell(c, k * 15, 2, 9, sad ? 11 : 9, '#fff'); ell(c, k * 15 + (sad ? 0 : 3), sad ? 5 : 2, 4.6, 5.2, ink); ell(c, k * 15 + 2, 0, 1.6, 1.6, '#fff'); c.strokeStyle = ink; c.lineWidth = 5; c.beginPath(); c.moveTo(k * 7, sad ? -15 : -10); c.lineTo(k * 24, sad ? -9 : -14 + k * 3); c.stroke(); }
  ell(c, 0, 13, 5, 4, skinD);
  c.strokeStyle = '#5a1420'; c.lineWidth = 4; c.beginPath(); if (sad) c.arc(0, 34, 11, Math.PI * 1.15, Math.PI * 1.85); else { c.moveTo(-9, 24); c.quadraticCurveTo(5, 32, 15, 20); } c.stroke();
  c.restore();
}
