// Controls. Keys fire on keydown; swipes fire the moment the finger has clearly moved, not when it lifts,
// and one long finger-drag can chain several moves.
export function listen(el, on) {
  const K = { ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R', ArrowUp: 'U', KeyW: 'U', Space: 'U', ArrowDown: 'D', KeyS: 'D' };
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; const a = K[e.code]; if (a) { if (e.target.tagName === 'BUTTON' && e.code === 'Space') return; e.preventDefault(); if (!e.repeat) on(a, 'key', e.code); return; } if (e.repeat) return; if (e.code === 'Enter' && e.target.tagName !== 'BUTTON') on('go', 'key'); if (e.code === 'KeyP' || e.code === 'Escape') on('pause', 'key'); if (e.code === 'KeyM') on('mute', 'key'); });
  const T = new Map(), near = () => Math.max(16, Math.min(30, Math.min(innerWidth, innerHeight) * .052));
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; T.set(e.pointerId, { x: e.clientX, y: e.clientY, last: null, n: 0 }); try { el.setPointerCapture(e.pointerId); } catch { } e.preventDefault(); on('touch', e.pointerType); });
  const mv = e => {
    const p = T.get(e.pointerId); if (!p) return; const l = e.getCoalescedEvents?.() || []; for (const q of l.length ? l : [e]) {
      const dx = q.clientX - p.x, dy = q.clientY - p.y, ax = Math.abs(dx), ay = Math.abs(dy), th = near(); if (Math.max(ax, ay) < th) continue; if (Math.max(ax, ay) < Math.min(ax, ay) * 1.15 && Math.max(ax, ay) < th * 1.8) continue; // too diagonal to call yet
      const d = ax > ay ? (dx > 0 ? 'R' : 'L') : dy > 0 ? 'D' : 'U'; if (d === p.last && Math.max(ax, ay) < th * 3.4) continue; // same way again needs a real second swipe
      p.x = q.clientX; p.y = q.clientY; p.last = d; p.n++; on(d, 'swipe');
    }
  };
  el.addEventListener('pointermove', mv); if ('onpointerrawupdate' in window) el.addEventListener('pointerrawupdate', mv); // the raw one arrives up to a frame earlier
  const up = e => { const p = T.get(e.pointerId); if (!p) return; mv(e); if (!p.n) on('tap', e.pointerType); T.delete(e.pointerId); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', e => T.delete(e.pointerId));
  for (const n of ['touchstart', 'touchmove']) el.addEventListener(n, e => e.preventDefault(), { passive: false }); addEventListener('contextmenu', e => e.preventDefault()); addEventListener('gesturestart', e => e.preventDefault());
}
