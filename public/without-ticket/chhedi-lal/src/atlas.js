// Every texture in the game is painted here, at load, on canvases.
import * as THREE from 'three';
import { rng, TAU } from './util.js';
import { drawChecker, drawStudent } from './faces.js';
export const DEV = '"Kohinoor Devanagari","Noto Sans Devanagari","Mukta","Nirmala UI",sans-serif';
export const DISP = 'Dabba,"Arial Rounded MT Bold",Impact,sans-serif';
const S = 2048, r = rng(77);
export const TILE = {};
const R = {}; // pixel rects
const def = (n, x, y, w, h, inset = 2) => { R[n] = [x, y, w, h]; TILE[n] = [(x + inset) / S, 1 - (y + h - inset) / S, (x + w - inset) / S, 1 - (y + inset) / S]; };
['chawl', 'flats', 'deco', 'glass'].forEach((n, i) => def(n, i * 512, 0, 512, 512, 1));
['gothic', 'shanty'].forEach((n, i) => def(n, i * 512, 512, 512, 512, 1));
['shop0', 'shop1', 'shop2', 'shop3'].forEach((n, i) => def(n, 1024 + (i % 2) * 512, 512 + (i >> 1) * 256, 512, 256));
for (let i = 0; i < 8; i++) def('ad' + i, (i % 4) * 512, 1024 + (i >> 2) * 256, 512, 256);
for (let i = 0; i < 4; i++) def('mural' + i, (i % 2) * 512, 1536 + (i >> 1) * 256, 512, 256);
['tin', 'brick', 'tarp', 'wanted', 'sari0', 'sari1', 'hazard', 'rust'].forEach((n, i) => def(n, 1024 + (i % 4) * 256, 1536 + (i >> 2) * 256, 256, 256));
def('white', 2016, 2016, 32, 32, 8); // corner of 'rust'

const fillN = (c, x, y, w, h, base) => { c.fillStyle = base; c.fillRect(x, y, w, h); };
function grime(c, x, y, w, h, n, a, colr = '60,40,30') { for (let i = 0; i < n; i++) { const X = x + r() * w, Y = y + r() * h, q = 6 + r() * 40; const g = c.createRadialGradient(X, Y, 0, X, Y, q); g.addColorStop(0, `rgba(${colr},${a * r()})`); g.addColorStop(1, `rgba(${colr},0)`); c.fillStyle = g; c.fillRect(Math.max(x, X - q), Math.max(y, Y - q), Math.min(q * 2, x + w - X + q), Math.min(q * 2, y + h - Y + q)); } }
function drips(c, x, y, w, h, n, a) { for (let i = 0; i < n; i++) { const X = x + r() * w, L = h * (.1 + r() * .5), W = 1 + r() * 4; const g = c.createLinearGradient(0, y, 0, y + L); g.addColorStop(0, `rgba(50,40,35,${a})`); g.addColorStop(1, 'rgba(50,40,35,0)'); c.fillStyle = g; c.fillRect(X, y, W, L); } }
export function fit(c, txt, x, y, w, size, font = DISP, weight = '') { c.font = `${weight} ${size}px ${font}`; const m = c.measureText(txt).width; if (m > w) { size *= w / m; c.font = `${weight} ${size}px ${font}`; } c.fillText(txt, x, y); return size; }
const CLOTH = ['#e5327c', '#ffb81c', '#12a5a0', '#3d6fd6', '#f2583e', '#8a3fc0', '#5cb54a', '#fff3d9'];

function windowLit(e, x, y, w, h, p = .55) { if (r() < p) { e.fillStyle = r.pick(['#ffcf70', '#ffb84d', '#ffe3a1', '#ffd98a', '#a8e4ff', '#ff9d5c']); e.globalAlpha = .55 + r() * .45; e.fillRect(x, y, w, h); e.globalAlpha = 1; } }

function facade(c, e, n, cfg) {
  const [X, Y] = R[n], B = 128;
  c.save(); c.beginPath(); c.rect(X, Y, 512, 512); c.clip(); fillN(c, X, Y, 512, 512, cfg.wall); grime(c, X, Y, 512, 512, 60, .14);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) cfg.cell(c, e, X + i * B, Y + j * B, i, j); cfg.after?.(c, X, Y); c.restore();
}
const sash = (c, x, y, w, h, fr = '#6b4a35', gl = '#33506b') => { c.fillStyle = fr; c.fillRect(x - 4, y - 4, w + 8, h + 8); const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, gl); g.addColorStop(.5, '#7fb0c9'); g.addColorStop(.55, gl); g.addColorStop(1, '#22344a'); c.fillStyle = g; c.fillRect(x, y, w, h); };
function laundry(c, x, y, w) { c.strokeStyle = '#444'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y + 6, x + w, y); c.stroke(); for (let a = x + 3; a < x + w - 12; a += 15 + r() * 6) { c.fillStyle = r.pick(CLOTH); c.fillRect(a, y + 3, 11 + r() * 3, 16 + r() * 14); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(a + 7, y + 3, 3, 16); } }

const AD = [
  (c, w, h) => { c.fillStyle = '#ffc21a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f49a00'; for (let i = 0; i < 18; i++) { c.beginPath(); c.moveTo(120, 140); c.arc(120, 140, 600, i * TAU / 18, i * TAU / 18 + .17); c.fill(); } drawChecker(c, 118, 132, 138, 'angry'); c.fillStyle = '#1c1626'; fit(c, 'TICKET LIYA', 226, 92, 270, 62); c.fillStyle = '#d61f3a'; fit(c, 'KYA?', 226, 160, 270, 74); c.fillStyle = '#1c1626'; c.font = `bold 23px ${DEV}`; c.fillText('बिना टिकट यात्रा = जुर्माना', 226, 208, 270); },
  (c, w, h) => { c.fillStyle = '#0e8f6b'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe9a8'; fit(c, "DADI'S ACHAAR", 24, 84, 330, 56); c.font = `italic bold 24px Georgia,serif`; c.fillText('So spicy, the jar sweats.', 26, 128); c.fillStyle = '#ffc93c'; c.font = `bold 34px ${DEV}`; c.fillText('दादी का अचार', 26, 196); c.fillStyle = '#c8321e'; c.beginPath(); c.roundRect(388, 66, 92, 150, 18); c.fill(); c.fillStyle = '#ffb81c'; c.fillRect(380, 48, 108, 28); c.fillStyle = '#fff6df'; c.fillRect(388, 112, 92, 60); c.fillStyle = '#c8321e'; fit(c, 'DADI', 398, 152, 72, 30); },
  (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#ff4d8d'); g.addColorStop(1, '#ff9a3c'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; fit(c, 'ZHAKAAS', 28, 104, 320, 82); fit(c, 'HAIR OIL', 28, 164, 220, 48); c.font = 'italic bold 23px Georgia,serif'; c.fillText('Hair today. Hair tomorrow.', 30, 214); c.fillStyle = '#1c1626'; c.beginPath(); c.ellipse(420, 90, 66, 60, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(356, 90); c.bezierCurveTo(340, 200, 400, 260, 370, 256); c.lineTo(484, 256); c.bezierCurveTo(500, 200, 494, 130, 484, 90); c.fill(); c.fillStyle = '#d08a55'; c.beginPath(); c.ellipse(420, 116, 40, 48, 0, 0, TAU); c.fill(); },
  (c, w, h) => { c.fillStyle = '#1d3fa8'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; fit(c, 'CHASHMA KING', 24, 78, 464, 62); c.fillStyle = '#ffe14d'; c.font = 'bold 24px Georgia,serif'; c.fillText('You are reading this too close.', 24, 236); c.strokeStyle = '#ffe14d'; c.lineWidth = 13; c.beginPath(); c.arc(180, 148, 46, 0, TAU); c.moveTo(378, 148); c.arc(332, 148, 46, 0, TAU); c.moveTo(226, 140); c.quadraticCurveTo(256, 118, 286, 140); c.stroke(); },
  (c, w, h) => { c.fillStyle = '#fff3d9'; c.fillRect(0, 0, w, h); c.fillStyle = '#d61f3a'; c.fillRect(0, 0, w, 70); c.fillStyle = '#fff'; fit(c, 'JUGAAD COACHING CLASSES', 20, 50, 472, 40); c.fillStyle = '#1c1626'; fit(c, '100% ATTENDANCE*', 24, 132, 464, 50); c.font = 'bold 26px Georgia,serif'; c.fillText('Maths · Science · Excuses', 24, 178); c.font = '18px Georgia,serif'; c.fillText('*of teachers', 24, 226); },
  (c, w, h) => { c.fillStyle = '#6d2bb5'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,230,120,${r()})`; c.fillRect(r() * w, r() * h, 4, 4); } c.fillStyle = '#ffe14d'; fit(c, 'BHAAG', 26, 96, 260, 84); fit(c, 'BABLU 3', 26, 166, 300, 66); c.fillStyle = '#fff'; c.font = 'bold 22px Georgia,serif'; c.fillText('This time... he bought a pass.', 28, 214); drawStudent(c, 412, 134, 118); },
  (c, w, h) => { c.fillStyle = '#e94f1d'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23c'; c.beginPath(); c.arc(410, 128, 96, 0, TAU); c.fill(); c.fillStyle = '#c98a3c'; c.beginPath(); c.ellipse(410, 118, 70, 40, 0, Math.PI, 0); c.fill(); c.fillStyle = '#e8c98a'; c.beginPath(); c.ellipse(410, 132, 62, 24, 0, 0, TAU); c.fill(); c.fillStyle = '#c98a3c'; c.beginPath(); c.ellipse(410, 146, 70, 32, 0, 0, Math.PI); c.fill(); c.fillStyle = '#fff'; fit(c, 'VADA PAV', 24, 96, 270, 66); c.fillStyle = '#1c1626'; fit(c, '₹15 ONLY', 24, 158, 250, 48); c.fillStyle = '#fff'; c.font = 'bold 24px Georgia,serif'; c.fillText('Diet starts Monday.', 26, 212); },
  (c, w, h) => { c.fillStyle = '#0b1c33'; c.fillRect(0, 0, w, h); c.fillStyle = '#2ee6c5'; fit(c, 'RELAX TOWERS', 24, 84, 464, 60); c.fillStyle = '#fff'; c.font = 'bold 26px Georgia,serif'; c.fillText('Luxury 1/2 BHK. Sea view*', 26, 132); c.font = '19px Georgia,serif'; c.fillText('*if you lean out and believe', 26, 166); c.fillStyle = '#ffb81c'; for (let i = 0; i < 9; i++) c.fillRect(30 + i * 52, 236 - r() * 40 - 16, 34, 100); },
];
const SHOP = [['#d61f3a', '#ffe14d', 'SHARMA SNACKS', 'शर्मा स्नॅक्स'], ['#1d6fd6', '#fff', 'MOBILE HOSPITAL', 'मोबाइल दुरुस्ती'], ['#0e8f6b', '#fff3d9', 'CHACHA CHAI', 'कटिंग चहा ₹10'], ['#8a3fc0', '#ffe14d', 'FANCY SAREE CENTRE', 'साडी सेंटर']];

function paint(c, e) {
  c.fillStyle = '#fff'; c.fillRect(0, 0, S, S); e.fillStyle = '#000'; e.fillRect(0, 0, S, S);
  facade(c, e, 'chawl', { wall: '#f3eadb', cell(c, e, x, y, i, j) {
    c.fillStyle = 'rgba(70,45,30,.25)'; c.fillRect(x, y + 4, 128, 10); c.fillStyle = 'rgba(90,60,40,.32)'; c.fillRect(x, y + 14, 128, 86);
    if ((i + j) % 2) { c.fillStyle = r.pick(['#3a7f8c', '#8c4a32', '#4b7a3d', '#a86a28']); c.fillRect(x + 20, y + 24, 38, 76); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 38, y + 24, 2, 76); sash(c, x + 76, y + 34, 32, 36); windowLit(e, x + 76, y + 34, 32, 36, .7); }
    else { sash(c, x + 22, y + 32, 36, 40, '#7a5a3a'); sash(c, x + 76, y + 32, 34, 40, '#7a5a3a'); windowLit(e, x + 22, y + 32, 36, 40, .6); windowLit(e, x + 76, y + 32, 34, 40, .4); }
    if (r() < .6) laundry(c, x + 6, y + 48, 112);
    c.fillStyle = '#e9dcc4'; c.fillRect(x, y + 80, 128, 5); c.fillStyle = '#8a6a4c'; for (let q = 0; q < 16; q++) c.fillRect(x + q * 8 + 2, y + 84, 3, 24); c.fillStyle = '#d8c6a8'; c.fillRect(x, y + 107, 128, 11); c.fillStyle = 'rgba(40,20,10,.3)'; c.fillRect(x, y + 118, 128, 8); c.fillStyle = '#e4d2b4'; c.fillRect(x - 5, y, 10, 128);
  } });
  facade(c, e, 'flats', { wall: '#f6f1e8', cell(c, e, x, y, i, j) {
    c.fillStyle = 'rgba(120,90,70,.22)'; c.fillRect(x, y + 120, 128, 5); sash(c, x + 20, y + 30, 58, 58, '#e8e2d5'); c.fillStyle = r.pick(['#e5327c55', '#ffb81c66', '#12a5a055', '#ffffff55']); c.fillRect(x + 20, y + 30, 18 + r() * 14, 58); windowLit(e, x + 20, y + 30, 58, 58, .55);
    c.strokeStyle = '#5b5148'; c.lineWidth = 2.5; for (let q = 0; q < 6; q++) { c.beginPath(); c.moveTo(x + 20 + q * 11.6, y + 58); c.lineTo(x + 20 + q * 11.6, y + 94); c.stroke(); } c.strokeRect(x + 14, y + 60, 70, 34); c.fillStyle = '#c9b89d'; c.fillRect(x + 10, y + 92, 78, 6); c.fillStyle = '#e6d9c2'; c.fillRect(x + 12, y + 18, 76, 7); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + 12, y + 25, 76, 5);
    if (r() < .6) { c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x + 94, y + 66, 30, 24); c.fillStyle = '#e9ebea'; c.fillRect(x + 92, y + 60, 30, 24); c.fillStyle = '#9aa3a5'; c.beginPath(); c.arc(x + 104, y + 72, 9, 0, TAU); c.fill(); c.fillStyle = 'rgba(60,40,30,.25)'; c.fillRect(x + 104, y + 84, 3, 40); }
    if (r() < .5) for (let q = 0; q < 5; q++) { c.fillStyle = r.pick(['#2f8f3c', '#57b04b', '#e5327c']); c.beginPath(); c.arc(x + 22 + q * 13, y + 88 - r() * 6, 6, 0, TAU); c.fill(); }
  }, after(c, x, y) { drips(c, x, y, 512, 512, 26, .2); } });
  facade(c, e, 'deco', { wall: '#fbf6ea', cell(c, e, x, y, i, j) {
    c.fillStyle = '#e8d9b8'; c.fillRect(x, y + 96, 128, 7); c.fillRect(x, y + 108, 128, 4); c.fillRect(x, y + 116, 128, 4); c.fillStyle = 'rgba(100,60,40,.2)'; c.fillRect(x, y + 103, 128, 4);
    if (i === 1 || i === 2) { c.fillStyle = '#17697a'; c.fillRect(x, y + 22, 128, 66); for (let q = 0; q < 4; q++) { sash(c, x + 6 + q * 31, y + 28, 23, 54, '#fdf8ec', '#2d6f8e'); windowLit(e, x + 6 + q * 31, y + 28, 23, 54, .5); } }
    else { sash(c, x + 32, y + 24, 62, 62, '#17697a', '#2d6f8e'); c.fillStyle = '#fdf8ec'; c.fillRect(x + 60, y + 24, 5, 62); windowLit(e, x + 32, y + 24, 62, 62, .6); c.fillStyle = '#17697a'; c.fillRect(x + 20, y + 12, 86, 6); }
  } });
  facade(c, e, 'glass', { wall: '#d9e8ee', cell(c, e, x, y) { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const g = c.createLinearGradient(x, y, x + 128, y + 128); const s = r() * 25; g.addColorStop(0, `rgb(${70 + s},${140 + s},${175 + s})`); g.addColorStop(.6, `rgb(${120 + s},${190 + s},${210 + s})`); g.addColorStop(1, `rgb(${50 + s},${110 + s},${150 + s})`); c.fillStyle = g; c.fillRect(x + a * 64 + 4, y + b * 64 + 4, 56, 48); windowLit(e, x + a * 64 + 4, y + b * 64 + 4, 56, 48, .42); } } });
  facade(c, e, 'gothic', { wall: '#d9b98a', cell(c, e, x, y, i, j) {
    c.strokeStyle = 'rgba(90,55,30,.2)'; c.lineWidth = 1.5; for (let q = 0; q < 8; q++) { c.beginPath(); c.moveTo(x, y + q * 16); c.lineTo(x + 128, y + q * 16); c.stroke(); for (let k = 0; k < 4; k++) { c.beginPath(); const o = x + k * 32 + (q % 2) * 16; c.moveTo(o, y + q * 16); c.lineTo(o, y + q * 16 + 16); c.stroke(); } }
    const ar = (X, W, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(X, y + 100); c.lineTo(X, y + 50); c.quadraticCurveTo(X + 2, y + 28, X + W / 2, y + 16); c.quadraticCurveTo(X + W - 2, y + 28, X + W, y + 50); c.lineTo(X + W, y + 100); c.fill(); };
    ar(x + 24, 80, '#8a3b26'); ar(x + 30, 68, '#f0dcb4'); ar(x + 37, 54, '#2b3d55'); c.fillStyle = '#f0dcb4'; c.fillRect(x + 62, y + 24, 5, 78); c.fillRect(x + 36, y + 62, 56, 4); if (r() < .7) { e.fillStyle = '#ffc163'; e.fillRect(x + 40, y + 40, 48, 58); } c.fillStyle = '#b98f5b'; c.fillRect(x, y + 110, 128, 10); c.fillStyle = 'rgba(60,30,10,.3)'; c.fillRect(x, y + 120, 128, 4);
  } });
  facade(c, e, 'shanty', { wall: '#d6d2c8', cell(c, e, x, y, i, j) {
    const k = r.pick(['#3f8fbf', '#d9713a', '#cfc8b8', '#4fa58c', '#c65a6a', '#e0b84f', '#8c9aa8']); c.fillStyle = k; c.fillRect(x, y, 128, 128); for (let q = 0; q < 16; q++) { c.fillStyle = q % 2 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.12)'; c.fillRect(x + q * 8, y, 4, 128); } grime(c, x, y, 128, 128, 5, .35, '110,50,20');
    if (j % 2) { c.fillStyle = r.pick(['#275a7a', '#7a3b27', '#345c3a']); c.fillRect(x + 14, y + 40, 40, 88); c.fillStyle = r.pick(CLOTH); c.fillRect(x + 18, y + 46, 32, 70); } sash(c, x + 74, y + 40, 36, 32, '#4d3a2c'); windowLit(e, x + 74, y + 40, 36, 32, .75); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x, y, 128, 8); if (r() < .5) laundry(c, x + 60, y + 82, 62);
  } });
  SHOP.forEach(([bg, fg, en, mr], i) => {
    const [x, y, w, h] = R['shop' + i]; fillN(c, x, y, w, h, '#4a3a34'); fillN(c, x, y, w, 84, bg); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x, y, w, 40); c.fillStyle = fg; c.textAlign = 'left'; fit(c, en, x + 18, y + 48, 330, 38); c.font = `bold 26px ${DEV}`; c.fillText(mr, x + 20, y + 76); c.fillStyle = fg; c.beginPath(); c.arc(x + 452, y + 42, 28, 0, TAU); c.fill(); c.fillStyle = bg; c.font = `34px ${DISP}`; c.textAlign = 'center'; c.fillText(en[0], x + 452, y + 54); c.textAlign = 'left';
    e.save(); e.globalAlpha = .55; e.drawImage(c.canvas, x, y, w, 84, x, y, w, 84); e.restore();
    const g = c.createLinearGradient(0, y + 84, 0, y + h); g.addColorStop(0, '#2a1d1a'); g.addColorStop(1, '#6a4a38'); c.fillStyle = g; c.fillRect(x + 10, y + 90, w - 20, h - 90); e.fillStyle = '#8a5a26'; e.fillRect(x + 10, y + 90, w - 20, 100);
    for (let j = 0; j < 3; j++) for (let q = 0; q < 22; q++) { c.fillStyle = r.pick([...CLOTH, '#c98a3c', '#e8c98a']); const H = 14 + r() * 16; c.fillRect(x + 18 + q * 22, y + 128 + j * 40 - H + 8, 17, H); } c.fillStyle = '#7a5236'; for (let j = 0; j < 3; j++) c.fillRect(x + 12, y + 136 + j * 40, w - 24, 5);
    c.fillStyle = '#cbb08a'; c.fillRect(x, y + h - 34, w, 34); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x, y + h - 34, w, 5);
  });
  AD.forEach((f, i) => { const [x, y, w, h] = R['ad' + i]; c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); f(c, w, h); c.restore(); e.save(); e.globalAlpha = .5; e.drawImage(c.canvas, x, y, w, h, x, y, w, h); e.restore(); });
  // boundary-wall murals
  const M = [
    (c, w, h) => { c.fillStyle = '#17a2b0'; c.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { c.strokeStyle = ['#ffe14d', '#ff5d8f', '#fff', '#ff8a3c'][i % 4]; c.lineWidth = 16; c.beginPath(); for (let x = -20; x <= w + 20; x += 10) c.lineTo(x, 40 + i * 30 + Math.sin(x / 512 * TAU * 2 + i) * 18); c.stroke(); } c.fillStyle = '#1c1626'; c.textAlign = 'center'; fit(c, 'MUMBAI MERI JAAN', w / 2, 152, 470, 70); },
    (c, w, h) => { c.fillStyle = '#ff7a4d'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const x = 42 + i * 86; c.fillStyle = ['#ffe14d', '#12a5a0', '#8a3fc0', '#e5327c', '#3d6fd6', '#5cb54a'][i]; c.fillRect(x - 36, 60 + (i % 3) * 22, 72, 200); c.fillStyle = '#fff3d9'; for (let a = 0; a < 2; a++) for (let b = 0; b < 5; b++) c.fillRect(x - 24 + a * 30, 80 + (i % 3) * 22 + b * 32, 18, 18); } c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(430, 44, 30, 0, TAU); c.fill(); },
    (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#2857b8'; c.fillRect(0, 150, w, 106); c.fillStyle = '#d61f3a'; c.textAlign = 'center'; c.font = `bold 60px ${DEV}`; c.fillText('रूळ ओलांडू नका', w / 2, 70, 480); c.fillStyle = '#1c1626'; fit(c, 'DO NOT CROSS THE TRACKS', w / 2, 122, 470, 40); c.fillStyle = '#fff'; fit(c, '(YES, YOU. RUNNING.)', w / 2, 214, 450, 42); },
    (c, w, h) => { c.fillStyle = '#7b3fc4'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const x = 30 + i * 57, y = 128 + (i % 2 ? 48 : -48); for (let p = 0; p < 8; p++) { c.fillStyle = i % 3 ? '#ffb81c' : '#ff5d8f'; c.beginPath(); c.ellipse(x + Math.cos(p * TAU / 8) * 24, y + Math.sin(p * TAU / 8) * 24, 17, 10, p * TAU / 8, 0, TAU); c.fill(); } c.fillStyle = '#fff3d9'; c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill(); } },
  ];
  M.forEach((f, i) => { const [x, y, w, h] = R['mural' + i]; c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); f(c, w, h); c.textAlign = 'left'; grime(c, 0, 0, w, h, 26, .28); const g = c.createLinearGradient(0, h - 60, 0, h); g.addColorStop(0, 'rgba(60,40,25,0)'); g.addColorStop(1, 'rgba(60,40,25,.55)'); c.fillStyle = g; c.fillRect(0, 0, w, h); drips(c, 0, 0, w, h, 14, .22); c.fillStyle = '#d9ccb4'; c.fillRect(0, 0, w, 10); c.restore(); });
  const sq = (n, f) => { const [x, y, w, h] = R[n]; c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); f(c, w, h); c.restore(); };
  sq('tin', (c) => { c.fillStyle = '#e8e8e8'; c.fillRect(0, 0, 256, 256); for (let q = 0; q < 16; q++) { const g = c.createLinearGradient(q * 16, 0, q * 16 + 16, 0); g.addColorStop(0, '#9a9a9a'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#9a9a9a'); c.fillStyle = g; c.fillRect(q * 16, 0, 16, 256); } grime(c, 0, 0, 256, 256, 26, .5, '150,70,30'); });
  sq('brick', (c) => { c.fillStyle = '#d9cdbb'; c.fillRect(0, 0, 256, 256); for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { const s = 200 + r() * 55 | 0; c.fillStyle = `rgb(${s},${s * .97 | 0},${s * .93 | 0})`; c.fillRect(i * 32 + (j % 2) * 16 + 1, j * 16 + 1, 30, 14); } grime(c, 0, 0, 256, 256, 30, .25); });
  sq('tarp', (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { c.strokeStyle = i % 2 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.4)'; c.lineWidth = 3 + r() * 8; c.beginPath(); c.moveTo(r() * 256, 0); c.lineTo(r() * 256, 256); c.stroke(); } for (let i = 0; i < 8; i++) { c.fillStyle = '#888'; c.beginPath(); c.arc(16 + i * 32, 10, 4, 0, TAU); c.fill(); } });
  sq('wanted', (c) => { c.fillStyle = '#f3dfb2'; c.fillRect(0, 0, 256, 256); grime(c, 0, 0, 256, 256, 14, .2); c.fillStyle = '#8c1d1d'; c.textAlign = 'center'; fit(c, 'WANTED', 128, 48, 230, 46); drawStudent(c, 128, 124, 84); c.fillStyle = '#1c1626'; fit(c, 'NO TICKET', 128, 222, 220, 32); c.font = 'bold 15px Georgia,serif'; c.fillText('Reward: one free cutting chai', 128, 244); c.textAlign = 'left'; });
  sq('sari0', (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#ffd34d'; c.fillRect(0, 200, 256, 36); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 196, 256, 4); c.fillRect(0, 236, 256, 4); for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) { c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(16 + i * 32 + (j % 2) * 16, 16 + j * 32, 5, 0, TAU); c.fill(); } for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(0,0,0,.10)'; c.fillRect(i * 30, 0, 9, 256); } });
  sq('sari1', (c) => { for (let j = 0; j < 16; j++) { c.fillStyle = j % 2 ? '#fff' : '#d8d8d8'; c.fillRect(0, j * 16, 256, 16); } c.fillStyle = '#ff5d8f'; c.fillRect(0, 214, 256, 24); for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(0,0,0,.10)'; c.fillRect(i * 30, 0, 9, 256); } });
  sq('hazard', (c) => { c.fillStyle = '#ffc21a'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#1c1626'; for (let i = -4; i < 8; i++) { c.beginPath(); c.moveTo(i * 64, 256); c.lineTo(i * 64 + 32, 256); c.lineTo(i * 64 + 288, 0); c.lineTo(i * 64 + 256, 0); c.fill(); } });
  sq('rust', (c) => { c.fillStyle = '#d8d0c4'; c.fillRect(0, 0, 256, 256); grime(c, 0, 0, 256, 256, 60, .5, '140,70,30'); c.fillStyle = '#fff'; c.fillRect(220, 220, 36, 36); });
}

export function tex(cv, o = {}) { const t = new THREE.CanvasTexture(cv); t.colorSpace = o.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = o.aniso ?? 8; if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.repeat); } return t; }
export const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function buildAtlas() {
  const cv = canvas(S), ev = canvas(S); const e = ev.getContext('2d'); paint(cv.getContext('2d'), e);
  const small = canvas(1024); small.getContext('2d').drawImage(ev, 0, 0, 1024, 1024);
  return { map: tex(cv), emissive: tex(small), canvas: cv };
}

// track bed: tiles every 5 m along, spans 1 track across
export function ballast() {
  const c = canvas(512), x = c.getContext('2d'); x.fillStyle = '#8b7b6e'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) { const s = 90 + r() * 110, w = r() * 26, X = r() * 512, Y = r() * 512, q = 3 + r() * 6; for (const [a, b] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { if (X + a < -10 || X + a > 522 || Y + b < -10 || Y + b > 522) continue; x.fillStyle = 'rgba(30,20,20,.35)'; x.beginPath(); x.ellipse(X + a + 1, Y + b + 2, q, q * .7, w, 0, TAU); x.fill(); x.fillStyle = `rgb(${s + w | 0},${s * .93 + w * .5 | 0},${s * .86 | 0})`; x.beginPath(); x.ellipse(X + a, Y + b, q, q * .7, w, 0, TAU); x.fill(); } }
  return tex(c, { repeat: [1, 1] });
}
export function asphalt() {
  const c = canvas(256), x = c.getContext('2d'); x.fillStyle = '#6b6a70'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const s = 80 + r() * 60 | 0; x.fillStyle = `rgba(${s},${s},${s + 5},.5)`; x.fillRect(r() * 256, r() * 256, 2, 2); } return tex(c, { repeat: [1, 1] });
}

// ---- trains -----------------------------------------------------------------
// one 2048 sheet: 3 liveries x (side strip 2048x320) + fronts 3 x 512x512 + roof
export const TT = {};
const tdef = (n, x, y, w, h) => TT[n] = [(x + 1) / 2048, 1 - (y + h - 1) / 2048, (x + w - 1) / 2048, 1 - (y + 1) / 2048];
for (let i = 0; i < 3; i++) { tdef('side' + i, 0, i * 320, 2048, 320); tdef('front' + i, i * 512, 960, 512, 512); } tdef('roof', 1536, 960, 512, 512); tdef('under', 0, 1472, 1024, 128); tdef('plain', 1100, 1500, 60, 60); tdef('dark', 1200, 1500, 60, 60);
export const LIV = [{ a: '#f7edd8', b: '#7a2f9c', c: '#ffc21a', n: 'VIRAR', m: 'विरार', f: 'F' }, { a: '#ffc62e', b: '#b3202f', c: '#fff3d9', n: 'DADAR', m: 'दादर', f: 'S' }, { a: '#e9f4f6', b: '#0f7f94', c: '#ff7a3c', n: 'BORIVALI', m: 'बोरिवली', f: 'F' }];
export function trainSheet() {
  const cv = canvas(2048), ev = canvas(2048), c = cv.getContext('2d'), e = ev.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 2048, 2048); e.fillStyle = '#000'; e.fillRect(0, 0, 2048, 2048);
  LIV.forEach((L, i) => {
    const Y = i * 320; c.fillStyle = L.a; c.fillRect(0, Y, 2048, 320); c.fillStyle = L.b; c.fillRect(0, Y + 196, 2048, 124); c.fillRect(0, Y, 2048, 26); c.fillStyle = L.c; c.fillRect(0, Y + 186, 2048, 12);
    const doors = [230, 860, 1490], DW = 190;
    for (let k = 0; k < 14; k++) { const x = 30 + k * 146; if (doors.some(d => x + 100 > d - 12 && x < d + DW + 12)) continue; c.fillStyle = '#3b3a44'; c.fillRect(x - 5, Y + 62, 112, 104); const g = c.createLinearGradient(0, Y + 66, 0, Y + 160); g.addColorStop(0, '#23364a'); g.addColorStop(1, '#4e6f86'); c.fillStyle = g; c.fillRect(x, Y + 67, 102, 94); e.fillStyle = '#e8b466'; e.fillRect(x, Y + 67, 102, 94);
      for (let q = 0; q < 2; q++) if (r() < .8) { const hx = x + 28 + q * 46, k1 = r.pick(['#8a5632', '#a86b40', '#6e4426']); for (const [z, s] of [[c, 1], [e, .5]]) { z.fillStyle = s === 1 ? r.pick(CLOTH) : '#3a2a18'; z.fillRect(hx - 17, Y + 134, 34, 27); z.fillStyle = s === 1 ? k1 : '#4a3018'; z.beginPath(); z.arc(hx, Y + 122, 13, 0, TAU); z.fill(); z.fillStyle = '#1c1626'; z.beginPath(); z.arc(hx, Y + 117, 13.5, Math.PI, 0); z.fill(); } }
      for (const z of [c, e]) { z.fillStyle = z === c ? '#c9c4b8' : '#201810'; for (let q = 1; q < 6; q++) z.fillRect(x, Y + 67 + q * 16, 102, 3.5); } }
    for (const d of doors) { c.fillStyle = '#4a4650'; c.fillRect(d - 8, Y + 40, DW + 16, 262); const g = c.createLinearGradient(0, Y + 46, 0, Y + 300); g.addColorStop(0, '#2b2a38'); g.addColorStop(1, '#57505a'); c.fillStyle = g; c.fillRect(d, Y + 46, DW, 256); e.fillStyle = '#7a5426'; e.fillRect(d, Y + 46, DW, 240); c.fillStyle = '#e8e2d0'; c.fillRect(d + DW / 2 - 3, Y + 46, 6, 256); c.fillStyle = L.b; c.fillRect(d + DW, Y + 46, 44, 250); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(d + DW, Y + 46, 5, 250); }
    c.fillStyle = L.c; c.font = `34px ${DISP}`; c.fillText('FIRST CLASS', 1720, Y + 254); c.fillStyle = L.a; c.font = `bold 32px ${DEV}`; c.fillText('मुंबई लोकल', 500, Y + 254); c.fillText('तिकीट काढा!', 1140, Y + 254);
    grime(c, 0, Y + 180, 2048, 140, 50, .25); drips(c, 0, Y + 26, 2048, 200, 70, .16);
    // face
    const X = i * 512, F = 960; c.save(); c.translate(X, F); e.save(); e.translate(X, F); c.beginPath(); c.rect(0, 0, 512, 512); c.clip();
    c.fillStyle = L.a; c.fillRect(0, 0, 512, 512); c.fillStyle = L.b; c.beginPath(); c.moveTo(0, 300); c.lineTo(256, 350); c.lineTo(512, 300); c.lineTo(512, 512); c.lineTo(0, 512); c.fill(); c.strokeStyle = L.c; c.lineWidth = 16; c.beginPath(); c.moveTo(0, 296); c.lineTo(256, 346); c.lineTo(512, 296); c.stroke();
    c.fillStyle = '#14141f'; c.beginPath(); c.roundRect(96, 26, 320, 66, 10); c.fill(); for (const z of [c, e]) { z.fillStyle = '#ffa51f'; z.textAlign = 'center'; fit(z, L.n, 228, 75, 210, 42); z.fillStyle = '#ff4d2e'; z.font = `42px ${DISP}`; z.fillText(L.f, 378, 75); z.textAlign = 'left'; }
    for (const wx of [44, 272]) { c.fillStyle = '#26242e'; c.beginPath(); c.roundRect(wx - 8, 108, 212, 148, 18); c.fill(); const g = c.createLinearGradient(wx, 116, wx + 160, 250); g.addColorStop(0, '#355a78'); g.addColorStop(.42, '#a8d4e6'); g.addColorStop(.46, '#4a7592'); g.addColorStop(1, '#1b2c40'); c.fillStyle = g; c.beginPath(); c.roundRect(wx, 116, 196, 132, 12); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 5; c.beginPath(); c.moveTo(wx + 30, 248); c.lineTo(wx + 110, 170); c.stroke(); e.fillStyle = '#2a2418'; e.fillRect(wx, 116, 196, 132); }
    for (const hx of [86, 426]) { c.fillStyle = '#2c2933'; c.beginPath(); c.arc(hx, 392, 44, 0, TAU); c.fill(); for (const z of [c, e]) { const g = z.createRadialGradient(hx, 392, 4, hx, 392, 34); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#fff3c4'); g.addColorStop(1, '#ffd36b'); z.fillStyle = g; z.beginPath(); z.arc(hx, 392, 34, 0, TAU); z.fill(); } }
    c.fillStyle = '#ffc21a'; c.fillRect(0, 462, 512, 50); c.fillStyle = '#1c1626'; for (let q = -1; q < 10; q++) { c.beginPath(); c.moveTo(q * 56, 512); c.lineTo(q * 56 + 28, 512); c.lineTo(q * 56 + 58, 462); c.lineTo(q * 56 + 30, 462); c.fill(); }
    c.fillStyle = L.a; c.textAlign = 'center'; c.font = `bold 34px ${DEV}`; c.fillText(L.m, 256, 410); fit(c, '90' + (17 + i * 13), 256, 446, 110, 28); c.textAlign = 'left'; grime(c, 0, 260, 512, 250, 14, .2); c.restore(); e.restore();
  });
  c.save(); c.translate(1536, 960); c.fillStyle = '#b9b6b0'; c.fillRect(0, 0, 512, 512); for (let q = 0; q < 16; q++) { c.fillStyle = q % 2 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.18)'; c.fillRect(0, q * 32, 512, 12); } c.fillStyle = '#d8d4c8'; c.fillRect(156, 0, 200, 512); c.fillStyle = 'rgba(0,0,0,.12)'; for (let q = 0; q < 32; q++) c.fillRect(156, q * 16, 200, 4); c.beginPath(); c.rect(0, 0, 512, 512); c.clip(); grime(c, 0, 0, 512, 512, 30, .3, '110,60,30'); c.restore();
  c.fillStyle = '#3a3640'; c.fillRect(0, 1472, 1024, 128); for (let q = 0; q < 12; q++) { c.fillStyle = r.pick(['#54505c', '#2a2730', '#6a5a4c']); c.fillRect(q * 86 + 8, 1480, 66, 84); } c.fillStyle = '#1b1920'; c.fillRect(1180, 1480, 100, 100);
  const sm = canvas(1024); sm.getContext('2d').drawImage(ev, 0, 0, 1024, 1024); return { map: tex(cv), emissive: tex(sm), canvas: cv };
}
