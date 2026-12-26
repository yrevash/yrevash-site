// The end card: an official fine receipt with your arrest photo on it. It is also the thing you share.
import { canvas, DISP, DEV, fit } from './atlas.js';
import { TAU } from './util.js';
const TXT = '"Trebuchet MS","Avenir Next","Segoe UI",Roboto,sans-serif', W = 1080, H = 1500, INK = '#241a2e', RED = '#d61f3a';
const num = n => Math.floor(n).toLocaleString('en-IN');
function wrap(c, t, w) { const o = []; let l = ''; for (const q of t.split(' ')) { if (c.measureText(l + q).width > w && l) { o.push(l.trim()); l = ''; } l += q + ' '; } o.push(l.trim()); return o; }
export function makeReceipt(photo, d, logo) {
  const cv = canvas(W, H), c = cv.getContext('2d');
  c.beginPath(); c.moveTo(0, 26); for (let i = 0; i < 27; i++) { c.lineTo(i * 40 + 20, 4); c.lineTo(i * 40 + 40, 26); } c.lineTo(W, H - 26); for (let i = 27; i > 0; i--) { c.lineTo(i * 40 - 20, H - 4); c.lineTo(i * 40 - 40, H - 26); } c.closePath(); c.save(); c.clip(); c.fillStyle = '#fff6df'; c.fillRect(0, 0, W, H);
  c.globalAlpha = .07; c.fillStyle = RED; c.font = `54px ${DISP}`; for (let y = 0; y < 22; y++) for (let x = -1; x < 4; x++) c.fillText('FINE ₹', x * 330 + (y % 2) * 165, y * 74); c.globalAlpha = 1;
  c.fillStyle = RED; c.fillRect(0, 0, W, 168); c.fillStyle = '#fff6df'; c.textAlign = 'left'; fit(c, 'FINE RECEIPT', 48, 118, 560, 84); c.textAlign = 'right'; c.font = `bold 48px ${DEV}`; c.fillText('दंड पावती', W - 48, 90); c.font = `bold 29px ${TXT}`; c.fillText('Caught by: Shri Chhedi Lal, T.C.', W - 48, 136);
  // photo
  c.save(); c.translate(W / 2, 490); c.rotate(-.018); c.shadowColor = 'rgba(40,20,20,.4)'; c.shadowBlur = 26; c.shadowOffsetY = 10; c.fillStyle = '#fff'; c.fillRect(-490, -296, 980, 610); c.shadowColor = 'transparent'; if (photo) c.drawImage(photo, -468, -274, 936, 526); c.fillStyle = INK; c.font = `italic bold 36px Georgia,serif`; c.textAlign = 'center'; c.fillText(d.quip, 0, 295, 930); c.fillStyle = 'rgba(255,214,120,.75)'; c.rotate(-.05); c.fillRect(-80, -330, 170, 48); c.restore();
  // score
  c.textAlign = 'left'; c.fillStyle = INK; c.font = `bold 32px ${TXT}`; c.fillText('SCORE', 56, 880); c.fillStyle = RED; const s = fit(c, num(d.score), 52, 988, 560, 126); c.textAlign = 'right'; const row = (y, a, b) => { c.fillStyle = '#7a6a70'; c.font = `bold 30px ${TXT}`; c.fillText(a, W - 260, y); c.fillStyle = INK; c.font = `46px ${DISP}`; c.fillText(b, W - 54, y + 3); }; row(884, 'BEST', num(d.best)); row(938, 'COINS', num(d.coins)); row(992, 'DISTANCE', num(d.dist) + 'M');
  const rule = y => { c.strokeStyle = '#c9a98f'; c.lineWidth = 4; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(50, y); c.lineTo(W - 50, y); c.stroke(); c.setLineDash([]); }; rule(1026);
  c.textAlign = 'left'; const kv = (y, k, v, vs = 40, f = TXT, st = 'bold') => { c.fillStyle = '#7a6a70'; c.font = `bold 29px ${TXT}`; c.fillText(k, 56, y); c.fillStyle = INK; c.font = `${st} ${vs}px ${f}`; };
  kv(1078, 'RAN'); c.fillText(`${d.from} → ${d.to}`, 246, 1080, 780); kv(1136, 'WANTED AS'); c.fillText(d.title, 246, 1138, 780);
  kv(1194, 'EXCUSE', '', 42, 'Georgia,serif', 'italic bold'); c.fillStyle = '#1d5fa8'; wrap(c, `“${d.excuse}”`, 780).slice(0, 2).forEach((l, i) => c.fillText(l, 246, 1196 + i * 48)); rule(1268);
  kv(1316, 'REMARK', '', 36); c.fillText(d.remark, 246, 1318, 780); c.textAlign = 'right'; c.fillStyle = RED; c.textAlign = 'left'; c.fillStyle = INK; c.font = `44px ${DISP}`; c.fillText('FINE', 56, 1408); c.fillStyle = RED; c.font = `66px ${DISP}`; c.fillText('₹' + num(d.fine), 196, 1414); c.fillStyle = '#7a6a70'; c.font = `bold 25px ${TXT}`; c.fillText('incl. ₹12 for my cold chai', 56, 1452); if (logo) c.drawImage(logo, W - 282, H - 174, 240, 140); c.restore(); return cv;
}
export function makeStamp(best) {
  const cv = canvas(620, 330), c = cv.getContext('2d'), col = best ? '#0e8f6b' : RED; c.translate(310, 165); c.strokeStyle = c.fillStyle = col; c.lineWidth = 15; c.beginPath(); c.roundRect(-285, -135, 570, 270, 30); c.stroke(); c.lineWidth = 5; c.beginPath(); c.roundRect(-262, -112, 524, 224, 18); c.stroke(); c.textAlign = 'center'; fit(c, best ? 'NEW BEST!' : 'PAKDA GAYA!', 0, 26, 470, 92); c.font = `bold 46px ${DEV}`; c.fillText(best ? 'नवा विक्रम' : 'पकडा गया', 0, 84); c.font = `28px ${DISP}`; c.fillText(best ? 'STILL CAUGHT' : 'CAUGHT', 0, -64);
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 170; i++) { c.globalAlpha = .3 + Math.random() * .6; c.beginPath(); c.arc((Math.random() - .5) * 620, (Math.random() - .5) * 330, 1 + Math.random() * 4, 0, TAU); c.fill(); } return cv;
}
export function shareImage(card, stamp) { const cv = canvas(W, H), c = cv.getContext('2d'); c.drawImage(card, 0, 0); c.save(); c.translate(846, 640); c.rotate(-.2); c.globalAlpha = .95; c.drawImage(stamp, -190, -101, 380, 202); c.restore(); return cv; }
