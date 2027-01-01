'use strict';
// The look of the three basic attacks: the sword's sweep, the arrow's release, the staff's bolt.
// `t` runs from 0 to 1 over the attack.

const smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;

// the sword: drawn back over the right shoulder, swept across, then let to settle
const SWING = { from: 2.2, to: -1.9, wind: .18, cut: .5 };
const swingAngle = (a, t) => a + (t < SWING.wind ? mix(1.2, SWING.from, smooth(t / SWING.wind))
  : t < SWING.cut ? mix(SWING.from, SWING.to, smooth((t - SWING.wind) / (SWING.cut - SWING.wind)))
    : mix(SWING.to, SWING.to + .35, smooth((t - SWING.cut) / (1 - SWING.cut))));
// the bright smear the blade leaves behind, thick at the edge that cuts
function swingTrail(a, t, x, y) {
  if (t < SWING.wind || t > .75) return;
  const head = swingAngle(a, Math.min(t, SWING.cut)), tail = mix(SWING.from + a, head, smooth((t - .4) / .35));
  const fade = t < SWING.cut ? 1 : 1 - (t - SWING.cut) / .25;
  for (const [inner, outer, color, alpha] of [[22, 44, '#bfe6ff', .35], [34, 46, '#ffffff', .75]]) {
    ctx.globalAlpha = alpha * fade; ctx.fillStyle = color; ctx.beginPath();
    for (let i = 0; i <= 10; i++) { const q = mix(tail, head, i / 10); ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * outer, y + Math.sin(q) * outer * .8); }
    for (let i = 10; i >= 0; i--) { const q = mix(tail, head, i / 10), r = mix(outer - 2, inner, i / 10); ctx.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r * .8); }
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// the bow: it kicks as the string snaps, then a new arrow is drawn back
function bowShot(a, t, x, y) {
  const dx = Math.cos(a), dy = Math.sin(a);
  const line = (x0, y0, x1, y1, color, w) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  if (t < .3) { // the release: streaks of air leaving the string
    ctx.globalAlpha = 1 - t / .3;
    for (const s of [-1, 0, 1]) { const ox = -dy * s * 6, oy = dx * s * 6, d = 10 + t * 110; line(x + ox + dx * d, y + oy + dy * d, x + ox + dx * (d + 14 - Math.abs(s) * 6), y + oy + dy * (d + 14 - Math.abs(s) * 6), '#ffffff', U); }
    ctx.globalAlpha = 1;
    return;
  }
  const pull = smooth((t - .3) / .6), back = 4 + pull * 14;
  const nx = x - dx * back, ny = y - dy * back;
  line(x - dy * 16, y + dx * 16, nx, ny, '#eef4ff', 1.5); line(x + dy * 16, y - dx * 16, nx, ny, '#eef4ff', 1.5); // the drawn string
  line(nx, ny, nx + dx * 24, ny + dy * 24, '#8a5a30', U); // the nocked arrow
  ctx.fillStyle = '#dfe6f2'; ctx.fillRect(snap(nx + dx * 24 - U), snap(ny + dy * 24 - U), 2 * U, 2 * U);
  ctx.fillStyle = '#c8453a'; ctx.fillRect(snap(nx - U), snap(ny - U), 2 * U, 2 * U);
}
const bowKick = t => t < .25 ? (1 - t / .25) * 7 : 0;

// the staff: pulled in, thrust out, and a ring of light where the bolt leaves it
const castThrust = t => t < .15 ? -6 * smooth(t / .15) : t < .35 ? mix(-6, 14, smooth((t - .15) / .2)) : mix(14, 0, smooth((t - .35) / .65));
function castFlash(a, t, x, y, color) {
  if (t > .6) return;
  const k = t / .6, tx = x + Math.cos(a) * 30, ty = y + Math.sin(a) * 30;
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = (1 - k) * .8; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(tx, ty, 5 + 9 * (1 - k), 0, 7); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = U; ctx.beginPath(); ctx.ellipse(tx, ty, 4 + k * 20, (4 + k * 20) * .55, a + Math.PI / 2, 0, 7); ctx.stroke();
  for (let i = 0; i < 6; i++) { const q = i * 1.05 + k * 3, d = 6 + k * 24; ctx.fillStyle = '#ffffff'; ctx.fillRect(snap(tx + Math.cos(q) * d), snap(ty + Math.sin(q) * d * .6), U, U); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

// ---------- What flies ----------
// arrows with head and feathers; the mage's bolt is a living spark with a tail
function drawArrowShot(s, sx, sy, dx, dy) {
  const y = sy - 18;
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = U; ctx.beginPath(); ctx.moveTo(sx - dx * 44, y - dy * 44); ctx.lineTo(sx - dx * 18, y - dy * 18); ctx.stroke();
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = U; ctx.beginPath(); ctx.moveTo(sx - dx * 18, y - dy * 18); ctx.lineTo(sx, y); ctx.stroke();
  ctx.fillStyle = s.color; ctx.beginPath(); ctx.moveTo(sx + dx * 7, y + dy * 7); ctx.lineTo(sx - dy * 4, y + dx * 4); ctx.lineTo(sx + dy * 4, y - dx * 4); ctx.fill();
  ctx.strokeStyle = '#e8574a'; ctx.beginPath();
  for (const side of [-1, 1]) { ctx.moveTo(sx - dx * 14, y - dy * 14); ctx.lineTo(sx - dx * 20 - dy * 5 * side, y - dy * 20 + dx * 5 * side); }
  ctx.stroke();
}
function drawBoltShot(s, sx, sy, dx, dy) {
  const y = sy - 18;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 6; i >= 1; i--) {
    const wob = Math.sin(G.t * 30 + i * 1.7) * i;
    ctx.globalAlpha = .5 - i * .06; ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(sx - dx * i * 6 - dy * wob * .8, y - dy * i * 6 + dx * wob * .8, 7 - i * .8, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = .35; ctx.beginPath(); ctx.arc(sx, y, 12 + Math.sin(G.t * 25) * 2, 0, 7); ctx.fill();
  ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(sx, y, 6, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sx, y, 3, 0, 7); ctx.fill();
  for (let i = 0; i < 3; i++) { const q = G.t * 14 + i * 2.1; ctx.fillRect(snap(sx + Math.cos(q) * 10), snap(y + Math.sin(q) * 7), U, U); }
  ctx.globalCompositeOperation = 'source-over';
}
