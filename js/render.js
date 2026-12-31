'use strict';
// Isometric canvas rendering, loot labels, minimap.

const TW = 64, TH = 32;
const cv = $('game');
let ctx = cv.getContext('2d'); // portraits in the bestiary borrow the drawing code
let VW = 0, VH = 0, DPR = 1, camX = 0, camY = 0;
const ZOOM = .72; // see a little further on the small display
let labels = [];

function resize() {
  DPR = window.devicePixelRatio || 1;
  VW = (cv.clientWidth || window.innerWidth) / ZOOM; VH = (cv.clientHeight || window.innerHeight) / ZOOM;
  cv.width = VW * ZOOM * DPR; cv.height = VH * ZOOM * DPR;
}
window.addEventListener('resize', resize);
resize();

const isoX = (x, y) => (x - y) * TW / 2;
const isoY = (x, y) => (x + y) * TH / 2;
const scr = (x, y) => [isoX(x, y) + camX, isoY(x, y) + camY];
function screenToWorld(sx, sy) {
  const a = (sx - camX) / (TW / 2), b = (sy - camY) / (TH / 2);
  return { x: (a + b) / 2, y: (b - a) / 2 };
}

function diamond(sx, sy, w = TW, h = TH) {
  ctx.beginPath();
  ctx.moveTo(sx, sy - h / 2); ctx.lineTo(sx + w / 2, sy); ctx.lineTo(sx, sy + h / 2); ctx.lineTo(sx - w / 2, sy);
  ctx.closePath();
}
// cerchio sul terreno: in proiezione diventa un'ellisse
function groundEllipse(x, y, r) {
  const [sx, sy] = scr(x, y);
  ctx.beginPath();
  ctx.ellipse(sx, sy, r * TW / Math.SQRT2, r * TH / Math.SQRT2, 0, 0, Math.PI * 2);
}

function drawBackdrop(theme) {
  const g = ctx.createLinearGradient(0, 0, 0, VH);
  g.addColorStop(0, theme.bg[0]); g.addColorStop(1, theme.bg[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  if (!theme.night) return;
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = `rgba(235,240,255,${.35 + .35 * Math.sin(G.t * 1.5 + i * 7)})`;
    ctx.fillRect(noise(i, 9) * VW, noise(i, 11) * VH, 2, 2);
  }
}

// Floor details. The pattern depends only on the tile, so it stays put while moving.
const noise = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
function drawDeco(theme, tx, ty, sx, sy) {
  const n = noise(tx, ty), m = noise(ty + 7, tx + 3);
  const x = sx + (m - .5) * 22, y = sy + (noise(tx + 5, ty) - .5) * 8;
  ctx.strokeStyle = ctx.fillStyle = theme.mark; ctx.lineWidth = 1.5;
  const line = (...pts) => { ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke(); };
  const oval = (rx, ry, alpha) => { ctx.globalAlpha = alpha; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); };
  switch (theme.deco) {
    case 'grass': if (n < .3) for (const k of [-4, 0, 4]) line([x + k, y + 2], [x + k * 1.6, y - 3 - n * 8]); break;
    case 'bricks': line([sx - TW / 4, sy - TH / 4], [sx + TW / 4, sy + TH / 4]); if (n < .5) line([sx, sy], [sx + TW / 4, sy - TH / 4]); break;
    case 'puddles': if (n < .16) oval(10 + m * 10, 5 + m * 4, .55); break;
    case 'runes': if (n < .07) { ctx.globalAlpha = .45 + .35 * Math.sin(G.t * 2 + n * 90); line([x - 7, y], [x, y - 4], [x + 7, y], [x, y + 4], [x - 7, y]); line([x, y - 4], [x, y + 4]); } break;
    case 'bones': if (n < .14) { line([x - 7, y - 2], [x + 7, y + 2]); for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * 7, y + s * 2, 2, 0, 7); ctx.fill(); } } break;
    case 'cracks': if (n < .22) { ctx.globalAlpha = .7; line([x - 10, y - 2], [x - 2, y + 1], [x + 2, y - 3], [x + 11, y]); line([x + 2, y - 3], [x + 4, y - 7]); } break;
    case 'stains': if (n < .15) { oval(7 + m * 9, 3 + m * 4, .8); ctx.beginPath(); ctx.arc(x + 14, y + 3, 2, 0, 7); ctx.fill(); } break;
    case 'lava': if (n < .12) { ctx.globalAlpha = .65 + .35 * Math.sin(G.t * 3 + n * 70); ctx.lineWidth = 3; line([x - 14, y], [x - 4, y - 4], [x + 3, y + 3], [x + 13, y - 1]); } break;
    case 'bolts': if (n < .06) { ctx.globalAlpha = .7; line([x - 8, y - 4], [x + 1, y - 1], [x - 2, y + 1], [x + 8, y + 4]); } break;
  }
  ctx.globalAlpha = 1;
}

// Embers, snow, rain...: positions are derived from time, nothing to store.
function drawAir(air) {
  ctx.fillStyle = ctx.strokeStyle = air.color; ctx.lineWidth = 1;
  ctx.globalAlpha = .6;
  for (let i = 0; i < air.n; i++) {
    const x = (noise(i, 1) * VW + Math.sin(G.t + i) * 10 + (air.rain ? -G.t * 60 : 0)) % VW;
    const y = (noise(i, 2) * VH + G.t * air.dy * (.6 + noise(i, 3))) % VH;
    const px = x < 0 ? x + VW : x, py = y < 0 ? y + VH : y;
    if (air.rain) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 3, py + 12); ctx.stroke(); }
    else ctx.fillRect(px, py, 2 + noise(i, 4) * 2, 2 + noise(i, 4) * 2);
  }
  ctx.globalAlpha = 1;
}

function drawWall(tx, ty, z) {
  const [sx, sy] = scr(tx + .5, ty + .5);
  const H = 30, c = z.theme.wall;
  ctx.fillStyle = c[1];
  ctx.beginPath(); ctx.moveTo(sx - TW / 2, sy); ctx.lineTo(sx, sy + TH / 2); ctx.lineTo(sx, sy + TH / 2 - H); ctx.lineTo(sx - TW / 2, sy - H); ctx.fill();
  ctx.fillStyle = c[2];
  ctx.beginPath(); ctx.moveTo(sx + TW / 2, sy); ctx.lineTo(sx, sy + TH / 2); ctx.lineTo(sx, sy + TH / 2 - H); ctx.lineTo(sx + TW / 2, sy - H); ctx.fill();
  ctx.fillStyle = c[0];
  diamond(sx, sy - H); ctx.fill();
}

function shadow(x, y, r) { ctx.fillStyle = 'rgba(0,0,0,.4)'; groundEllipse(x, y, r); ctx.fill(); }

function figure(sx, sy, w, h, color, faceDir) {
  // corpo a capsula + testa: grafica minimale
  ctx.fillStyle = color;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(sx - w / 2, sy - h * .72, w, h * .72, w / 2.4);
  else ctx.rect(sx - w / 2, sy - h * .72, w, h * .72);
  ctx.fill();
  ctx.beginPath(); ctx.arc(sx, sy - h * .82, w * .36, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.fillRect(sx - w / 2, sy - h * .36, w, h * .09);
  const fx = isoX(Math.cos(faceDir), Math.sin(faceDir)), fy = isoY(Math.cos(faceDir), Math.sin(faceDir));
  const l = Math.hypot(fx, fy) || 1;
  if (fy / l > -.5) {
    ctx.fillStyle = '#111';
    for (const s of [-1, 1]) ctx.fillRect(sx + fx / l * w * .18 + s * w * .13 - 1.5, sy - h * .84 + fy / l * 3 - 1.5, 3, 3);
  }
}

// Weapons are drawn by hand so that they are held by the grip and turn properly.
// Local space: the hand is at (0,0) and the weapon points along +x. `pull` draws the bow string.
function drawWeapon(slot, x, y, angle, pull = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle);
  const line = (color, width, pts) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke(); };
  if (slot === 'sword') {
    line('#6b4326', 4, [[-5, 0], [3, 0]]);
    blob('#c9a45c', -7, 0, 2.6);
    shape('#dfe6ee', [[5, -3.2], [22, -2.6], [28, 0], [22, 2.6], [5, 3.2]]);
    line('#8fa0b4', 1, [[6, 0], [23, 0]]);
    line('#c9a45c', 3.4, [[4.5, -7], [4.5, 7]]);
  } else if (slot === 'staff') {
    line('#7a5230', 3.6, [[-13, 0], [18, 0]]);
    line('#c9a45c', 4, [[14, 0], [17, 0]]);
    const s = 6 + Math.sin(G.t * 6) * .8;
    shape('#ffe66b', [[23 + s, 0], [25, -2], [23, -s], [21, -2], [23 - s, 0], [21, 2], [23, s], [25, 2]]);
    blob('#fffbe0', 23, 0, 2.2);
  } else if (slot === 'bow') {
    ctx.strokeStyle = '#9a6a35'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-5, -15); ctx.quadraticCurveTo(10, -8, 2, 0); ctx.quadraticCurveTo(10, 8, -5, 15); ctx.stroke();
    line('#e8e2d0', 1, [[-5, -15], [-5 - pull * 7, 0], [-5, 15]]);
    if (pull > 0) {
      line('#c9b08a', 1.6, [[-5 - pull * 7, 0], [15 - pull * 7, 0]]);
      shape('#dfe6ee', [[19 - pull * 7, 0], [14 - pull * 7, -3], [14 - pull * 7, 3]]);
      shape('#d8453a', [[-5 - pull * 7, 0], [-9 - pull * 7, -3], [-2 - pull * 7, 0], [-9 - pull * 7, 3]]);
    }
  }
  ctx.lineCap = 'butt';
  ctx.restore();
}

// Mage: the body is gone, only a column of light where it left and sparks where it travels.
function drawBlink(p, sx, sy) {
  const k = clamp(p.roll.t / .28, 0, 1), [ox, oy] = scr(p.roll.from.x, p.roll.from.y);
  ctx.fillStyle = `rgba(150,220,255,${.55 * k})`; ctx.fillRect(ox - 9 * k, oy - 58, 18 * k, 60);
  ctx.fillStyle = `rgba(230,248,255,${.8 * k})`; ctx.fillRect(ox - 2 * k, oy - 66, 4 * k, 68);
  for (let i = 0; i < 10; i++) {
    const a = G.t * 14 + i * .63, r = 6 + (i % 3) * 6;
    ctx.fillStyle = i % 2 ? '#e8f8ff' : '#7fc8ff';
    ctx.fillRect(sx + Math.cos(a) * r - 1.5, sy - 20 + Math.sin(a * 1.3) * r - 1.5, 3, 3);
  }
}
// Archer: fading copies left behind and streaks of wind.
function drawGust(p, sx, sy, color) {
  const [ox, oy] = scr(p.roll.from.x, p.roll.from.y), dx = ox - sx, dy = oy - sy, l = Math.hypot(dx, dy) || 1;
  const keep = ctx.globalAlpha;
  for (let i = 3; i >= 1; i--) { ctx.globalAlpha = .34 - i * .08; figure(sx + dx * i / 3.6, sy + dy * i / 3.6, 20, 40, color, p.face); }
  ctx.globalAlpha = keep;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const side = (i - 3) * 7, x = sx + (-dy / l) * side * .6, y = sy - 20 + (dx / l) * side * .4 + (i % 2) * 5;
    const start = 10 + (i * 13) % 17, len = Math.min(l, 24 + (i * 11) % 26);
    ctx.strokeStyle = `rgba(225,255,235,${.75 - (i % 3) * .2})`; ctx.lineWidth = 2 - (i % 2);
    ctx.beginPath(); ctx.moveTo(x + dx / l * start, y + dy / l * start); ctx.lineTo(x + dx / l * (start + len), y + dy / l * (start + len)); ctx.stroke();
  }
  ctx.lineCap = 'butt';
}

function drawPlayer(p = G.p) {
  const c = CLASSES[p.cls];
  const [sx, sy] = scr(p.x, p.y);
  shadow(p.x, p.y, .4);
  if (p.buff > 0) { ctx.strokeStyle = '#ff7a3a'; ctx.lineWidth = 2; groundEllipse(p.x, p.y, .65); ctx.stroke(); }
  ctx.save();
  if (p.sitting) { ctx.translate(0, 6); ctx.translate(sx, sy); ctx.scale(1, .78); ctx.translate(-sx, -sy); }
  const style = p.roll && p.roll.style;
  if (style === 'blink') { drawBlink(p, sx, sy); ctx.restore(); return; }
  if (style === 'gust') drawGust(p, sx, sy, c.color);
  if (style === 'roll') { ctx.translate(sx, sy - 10); ctx.rotate(p.roll.spin * (.28 - p.roll.t) / .28 * Math.PI * 2); ctx.translate(-sx, -(sy - 10)); }
  // facing as seen on screen; the hand is on the character's right side
  const a = Math.atan2(isoY(Math.cos(p.face), Math.sin(p.face)), isoX(Math.cos(p.face), Math.sin(p.face)));
  const hx = sx + Math.cos(a) * 9 - Math.sin(a) * 10, hy = sy - 16 + Math.sin(a) * 5 + Math.cos(a) * 3;
  const w = p.equip.weapon, t = p.act ? clamp(1 - p.act.t / p.act.max, 0, 1) : null, side = Math.cos(a) >= 0 ? 1 : -1;
  const hold = () => {
    if (!w) return;
    let angle = a, pull = 0;
    if (w.slot === 'sword') {
      // rest: blade up and a little forward. Attack: a wide swing across the facing direction
      angle = t === null ? -Math.PI / 2 + side * .7 : a + side * (-1.7 + 3.1 * Math.min(1, t * 1.6));
    } else if (w.slot === 'staff') {
      const rest = -Math.PI / 2 + side * .22;
      angle = t === null ? rest : rest + Math.atan2(Math.sin(a - rest), Math.cos(a - rest)) * Math.sin(Math.PI * Math.min(1, t * 1.2));
    } else if (t !== null && t < .55) pull = t / .55;
    drawWeapon(w.slot, hx, hy, angle, pull);
    blob(c.color, hx, hy, 3.6); // the fist closes over the grip
  };
  const behind = Math.sin(a) < -.2; // facing away: the weapon is on the far side of the body
  if (behind) hold();
  figure(sx, sy, 20, style === 'roll' ? 24 : 40, c.color, p.face);
  if (!behind) hold();
  ctx.restore();
}

function drawMob(m) {
  const [sx, sy] = scr(m.x, m.y);
  shadow(m.x, m.y, m.r);
  if (m.rank !== 'normal') {
    ctx.strokeStyle = m.rank === 'magic' ? '#7f90ff' : m.rank === 'rare' ? '#f0de63' : '#ff6a3a';
    ctx.lineWidth = 2; groundEllipse(m.x, m.y, m.r + .15); ctx.stroke();
  }
  let col = m.color;
  if (m.freeze > 0) col = '#bfe9ff';
  if (m.flash > 0) col = '#ffffff';
  const wob = m.wind > 0 ? Math.sin(G.t * 40) * 1.5 : 0;
  const w = m.r * 48;
  drawCreature(m, sx + wob, sy, col);
  if (m.wind > 0 && m.def.ai !== 'slam') { ctx.fillStyle = '#ff5030'; ctx.font = 'bold 16px Georgia'; ctx.fillText('!', sx, sy - m.h - 10); }
  if (m.shock > 0) { ctx.fillStyle = '#ffe95c'; ctx.font = '12px sans-serif'; ctx.fillText('⚡', sx + w / 2 + 3, sy - m.h + 6); }
  if (m.rank !== 'boss' && (m.hp < m.maxHp || m.rank !== 'normal')) {
    const bw = m.rank === 'rare' ? 50 : 30;
    ctx.fillStyle = '#300'; ctx.fillRect(sx - bw / 2, sy - m.h - 7, bw, 4);
    ctx.fillStyle = '#e44'; ctx.fillRect(sx - bw / 2, sy - m.h - 7, bw * clamp(m.hp / m.maxHp, 0, 1), 4);
    if (m.rank === 'rare') { ctx.font = '11px sans-serif'; ctx.fillStyle = '#f0de63'; ctx.fillText(m.name, sx, sy - m.h - 11); }
  }
}

// ---------- Camp scenery ----------
const shape = (color, pts) => { ctx.fillStyle = color; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); };
const blob = (color, x, y, rx, ry = rx) => { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); };

function drawDecor(d) {
  const [sx, sy] = scr(d.x, d.y);
  if (d.type === 'tree') {
    const s = d.size;
    ctx.fillStyle = '#2a1c12'; ctx.fillRect(sx - 3, sy - 14 * s, 6, 14 * s);
    for (let i = 0; i < 3; i++) shape(['#0f2418', '#143020', '#1a3a28'][i], [[sx - (26 - i * 6) * s, sy - (10 + i * 18) * s], [sx, sy - (44 + i * 18) * s], [sx + (26 - i * 6) * s, sy - (10 + i * 18) * s]]);
  } else if (d.type === 'tent') {
    shadow(d.x, d.y, .9);
    shape(d.color, [[sx - 40, sy + 4], [sx - 4, sy - 46], [sx + 8, sy + 16]]);
    shape('rgba(0,0,0,.35)', [[sx + 8, sy + 16], [sx - 4, sy - 46], [sx + 38, sy]]);
    shape('#120c0a', [[sx - 22, sy + 8], [sx - 9, sy - 22], [sx - 2, sy + 13]]);
  } else if (d.type === 'hut') {
    // a small storehouse: log walls, thatched roof, barrels and a crate
    shadow(d.x, d.y, 1.2);
    shape('#6b4a2b', [[sx - 34, sy - 4], [sx, sy + 12], [sx, sy - 24], [sx - 34, sy - 38]]);
    shape('#4f3620', [[sx, sy + 12], [sx + 34, sy - 4], [sx + 34, sy - 38], [sx, sy - 24]]);
    for (let i = 1; i < 4; i++) { ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx - 34, sy - 4 - i * 9); ctx.lineTo(sx, sy + 12 - i * 9); ctx.lineTo(sx + 34, sy - 4 - i * 9); ctx.stroke(); }
    shape('#b08a3e', [[sx - 42, sy - 34], [sx - 18, sy - 66], [sx + 16, sy - 50], [sx + 2, sy - 20]]);
    shape('#8a6a2c', [[sx + 2, sy - 20], [sx + 16, sy - 50], [sx - 18, sy - 66], [sx + 42, sy - 36]]);
    shape('#22140a', [[sx - 24, sy + 0], [sx - 10, sy + 7], [sx - 10, sy - 17], [sx - 24, sy - 24]]);
    blob('#c9a45c', sx - 13, sy - 6, 2);
    for (const [x, y] of [[22, 6], [34, 0]]) { ctx.fillStyle = '#7a4f26'; ctx.fillRect(sx + x - 7, sy + y - 14, 14, 16); ctx.fillStyle = '#3a2410'; ctx.fillRect(sx + x - 7, sy + y - 10, 14, 2); ctx.fillRect(sx + x - 7, sy + y - 3, 14, 2); blob('#8a5a31', sx + x, sy + y - 14, 7, 3); }
    ctx.fillStyle = '#9a6a35'; ctx.fillRect(sx - 44, sy + 2, 14, 12); ctx.strokeStyle = '#3a2410'; ctx.strokeRect(sx - 44, sy + 2, 14, 12);
  } else if (d.type === 'log') {
    shadow(d.x, d.y, .45);
    ctx.strokeStyle = '#5a3c24'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx - 17, sy - 2); ctx.lineTo(sx + 15, sy - 9); ctx.stroke(); ctx.lineCap = 'butt';
    blob('#c99a62', sx + 16, sy - 9, 4, 5);
  } else if (d.type === 'waystone') {
    // travel stone: a ring of runes, two menhirs and a floating crystal
    ctx.strokeStyle = `rgba(150,120,255,${.45 + .25 * Math.sin(G.t * 2)})`; ctx.lineWidth = 2; groundEllipse(d.x, d.y, 1.15); ctx.stroke(); groundEllipse(d.x, d.y, .85); ctx.stroke();
    for (const s of [-1, 1]) {
      shape('#6c6a7c', [[sx + s * 30, sy + 2], [sx + s * 29, sy - 30], [sx + s * 21, sy - 44], [sx + s * 16, sy - 28], [sx + s * 17, sy + 4]]);
      ctx.fillStyle = '#b9a5ff'; ctx.fillRect(sx + s * 23 - 1.5, sy - 28, 3, 12);
    }
    const y = sy - 34 + Math.sin(G.t * 2.4) * 4;
    blob('rgba(150,120,255,.22)', sx, y, 17);
    shape('#cbb9ff', [[sx, y - 15], [sx + 8, y], [sx, y + 15], [sx - 8, y]]); shape('#8f6cff', [[sx, y - 15], [sx + 8, y], [sx, y + 15]]);
    ctx.fillStyle = '#d9ccff'; ctx.font = '12px Georgia'; ctx.fillText('Pietra del Viaggio', sx, sy - 58);
  } else if (d.type === 'fire') {
    for (let i = 0; i < 8; i++) blob('#6d6a66', sx + Math.cos(i * .785) * 19, sy + Math.sin(i * .785) * 10, 5, 4);
    ctx.strokeStyle = '#4a2f1c'; ctx.lineWidth = 6;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx - 13 * s, sy + 4); ctx.lineTo(sx + 11 * s, sy - 4); ctx.stroke(); }
    for (const [c, w, h, k] of [['#e0481a', 13, 34, 0], ['#ff9a22', 9, 25, 1.7], ['#ffe27a', 5, 15, 3.1]]) {
      const f = Math.sin(G.t * 11 + k) * 3;
      shape(c, [[sx - w, sy - 2], [sx - w * .4 + f, sy - h * .55], [sx + f, sy - h - f], [sx + w * .5 - f, sy - h * .5], [sx + w, sy - 2]]);
    }
  }
}

// warm light around the campfire
function drawFireLight(z) {
  const f = z.decor.find(d => d.type === 'fire'), [sx, sy] = scr(f.x, f.y), r = 190 + Math.sin(G.t * 9) * 8 + Math.sin(G.t * 23) * 4;
  const g = ctx.createRadialGradient(sx, sy, 8, sx, sy, r);
  g.addColorStop(0, 'rgba(255,150,50,.38)'); g.addColorStop(.5, 'rgba(255,110,30,.14)'); g.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(sx - r, sy - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over';
}

// Every merchant looks like this: hooded, big backpack, with a coin chest, sacks and a lantern beside.
function drawMerchant(sx, sy) {
  // lantern on a pole
  ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx - 30, sy); ctx.lineTo(sx - 30, sy - 50); ctx.lineTo(sx - 20, sy - 50); ctx.stroke();
  blob('rgba(255,200,90,.3)', sx - 20, sy - 41, 11 + Math.sin(G.t * 6));
  ctx.fillStyle = '#ffd76a'; ctx.fillRect(sx - 24, sy - 47, 8, 11);
  // backpack with a bedroll
  ctx.fillStyle = '#6b4a2b'; ctx.fillRect(sx - 17, sy - 36, 14, 24); blob('#a8754a', sx - 10, sy - 38, 11, 5);
  // cloak and hood
  shape('#5b3f8c', [[sx - 14, sy], [sx - 9, sy - 30], [sx + 9, sy - 30], [sx + 14, sy]]);
  ctx.fillStyle = '#e0b866'; ctx.fillRect(sx - 11, sy - 14, 22, 3);
  blob('#5b3f8c', sx, sy - 34, 10); blob('#e8c39a', sx + 2, sy - 32, 6); shape('#3f2b66', [[sx - 10, sy - 37], [sx, sy - 49], [sx + 9, sy - 39]]);
  // open chest full of coins
  ctx.fillStyle = '#7a4f26'; ctx.fillRect(sx + 17, sy - 10, 24, 14); ctx.fillStyle = '#52331a'; ctx.fillRect(sx + 17, sy - 22, 24, 6);
  for (const [x, y] of [[23, -11], [29, -13], [35, -11], [27, -10], [32, -9]]) blob('#f2c94c', sx + x, sy + y, 3.2);
  // coin sacks and potion bottles
  blob('#b39566', sx + 20, sy + 10, 7, 8); blob('#b39566', sx + 32, sy + 12, 6, 6); ctx.fillStyle = '#5a4326'; ctx.fillRect(sx + 17, sy + 1, 6, 3);
  for (const [x, c] of [[-22, '#d8453a'], [-15, '#3f7fe0']]) { blob(c, sx + x, sy + 8, 4.5); ctx.fillStyle = '#cfd6dd'; ctx.fillRect(sx + x - 1.5, sy, 3, 5); }
}

function drawSanctuary(n, sx, sy) {
  // a tiny camp around a praying statue
  ctx.fillStyle = `rgba(255,230,150,${n.used ? .06 : .16 + .05 * Math.sin(G.t * 3)})`; groundEllipse(n.x, n.y, 2.4); ctx.fill();
  shape('#6d5a44', [[sx - 62, sy + 8], [sx - 42, sy - 30], [sx - 24, sy + 14]]); shade([[sx - 42, sy - 30], [sx - 24, sy + 14], [sx - 40, sy + 10]], .4);
  blob('#4a2f1c', sx + 40, sy + 6, 13, 4); for (let i = 0; i < 3; i++) blob(n.used ? '#555' : '#ffb03a', sx + 34 + i * 6, sy - 1 - (n.used ? 0 : Math.abs(Math.sin(G.t * 8 + i * 2)) * 6), 3, n.used ? 2 : 5);
  shape('#8a8798', [[sx - 17, sy + 2], [sx - 13, sy - 8], [sx + 13, sy - 8], [sx + 17, sy + 2]]);
  shape('#b7b4c6', [[sx - 10, sy - 8], [sx - 6, sy - 38], [sx + 6, sy - 38], [sx + 10, sy - 8]]);
  blob('#c9c6d8', sx, sy - 44, 6.5); shape('#9d9ab0', [[sx - 9, sy - 42], [sx, sy - 56], [sx + 9, sy - 42]]);
  path('#8a8798', 3, [[sx - 5, sy - 32], [sx, sy - 25], [sx + 5, sy - 32]]);
  if (!n.used) { blob('rgba(255,235,160,.45)', sx, sy - 25, 7 + Math.sin(G.t * 4) * 2); for (const x of [-20, 20]) { ctx.fillStyle = '#e8e2d0'; ctx.fillRect(sx + x - 2, sy - 6, 4, 9); blob('#ffd36a', sx + x, sy - 10 - Math.sin(G.t * 9 + x), 2.5, 4); } }
}

function drawNpc(n) {
  const [sx, sy] = scr(n.x, n.y);
  if (n.type === 'fire' || n.type === 'travel') return;
  if (n.type === 'stash') { ctx.fillStyle = '#e8dcb8'; ctx.font = '12px Georgia'; const [hx, hy] = scr(12.6, 20); ctx.fillText(n.name, hx, hy - 74); return; }
  if (n.type === 'statue') { drawSanctuary(n, sx, sy); ctx.fillStyle = '#ffe9a0'; ctx.font = '12px Georgia'; ctx.fillText(n.used ? 'Santuario spento' : n.name, sx, sy - 66); return; }
  shadow(n.x, n.y, .45);
  if (n.type === 'vendor') drawMerchant(sx, sy);
  else if (n.type === 'weapon') {
    // wooden weapon stand
    ctx.fillStyle = '#5a3c24'; ctx.fillRect(sx - 13, sy - 7, 26, 7); ctx.fillRect(sx - 11, sy - 17, 3, 12); ctx.fillRect(sx + 8, sy - 17, 3, 12);
    const bob = Math.sin(G.t * 3 + n.x) * 2;
    drawWeapon(n.wpn, sx - (n.wpn === 'bow' ? 2 : 0), sy - (n.wpn === 'bow' ? 24 : 16) + bob, n.wpn === 'bow' ? 0 : -Math.PI / 2);
  } else {
    ctx.fillStyle = n.open ? '#4a3a22' : n.color; ctx.fillRect(sx - 15, sy - 18, 30, 18);
    ctx.fillStyle = n.open ? '#221a10' : '#e0b866'; ctx.fillRect(sx - 15, sy - (n.open ? 30 : 18), 30, 5);
  }
  ctx.fillStyle = '#e8dcb8'; ctx.font = '12px Georgia';
  if (!n.open) ctx.fillText(n.name, sx, sy - (n.type === 'vendor' ? 56 : 50));
}

function drawPortal(o) {
  const [sx, sy] = scr(o.x, o.y);
  const camp = o.to === 'town' || o.to === 'return';
  ctx.strokeStyle = camp ? '#ffb15c' : '#6fd0ff'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.globalAlpha = .9 - i * .25;
    ctx.beginPath(); ctx.ellipse(sx, sy - 22, 14 + i * 4 + Math.sin(G.t * 4 + i) * 2, 24 + i * 4, 0, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = .45; ctx.fillStyle = camp ? '#c8721f' : '#3a8fd0';
  ctx.beginPath(); ctx.ellipse(sx, sy - 22, 13, 23, 0, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = camp ? '#ffdcae' : '#bfe8ff'; ctx.font = '13px Georgia'; ctx.fillText(o.label, sx, sy - 58);
}

// What A would act on right now (null = it attacks). `lift` = how high the prompt floats.
function interactTarget() {
  const p = G.p, z = G.zone;
  if (z.mobs.some(m => m.hp > 0 && dist(m, p) < 6 && lineClear(p, m))) return null;
  const npc = nearNpc();
  if (npc) return { o: npc, talk: npc.type === 'vendor' };
  const gate = [z.portal, z.campPortal].find(o => o && dist(o, p) < 1.8);
  if (gate) return { o: gate };
  const drop = z.drops.find(d => (d.type === 'item' || d.dropped) && dist(d, p) < 2.5);
  return drop ? { o: drop } : null;
}
const currentTarget = () => G.mode === 'play' && !openPanel && !G.p.sitting && !$('screen').firstChild && interactTarget();

// Glow on the ground under an object that can be used (drawn before the objects).
function drawHighlight() {
  const t = currentTarget();
  if (!t || t.talk) return;
  const pulse = .5 + .5 * Math.sin(G.t * 6);
  ctx.fillStyle = `rgba(255,214,110,${.22 + pulse * .18})`; groundEllipse(t.o.x, t.o.y, .62); ctx.fill();
  ctx.strokeStyle = `rgba(255,236,170,${.7 + pulse * .3})`; ctx.lineWidth = 2; groundEllipse(t.o.x, t.o.y, .62 + pulse * .08); ctx.stroke();
}

// Speech bubble over someone you can talk to.
function drawPrompt() {
  const t = currentTarget();
  if (!t || !t.talk) return;
  const [sx, sy] = scr(t.o.x, t.o.y), y = sy - 76 + Math.sin(G.t * 5) * 2;
  ctx.fillStyle = '#f7f2e6'; ctx.strokeStyle = '#3a2f20'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx - 9, y - 10); ctx.lineTo(sx + 9, y - 10); ctx.quadraticCurveTo(sx + 16, y - 10, sx + 16, y - 2); ctx.quadraticCurveTo(sx + 16, y + 7, sx + 8, y + 7);
  ctx.lineTo(sx, y + 7); ctx.lineTo(sx - 7, y + 15); ctx.lineTo(sx - 6, y + 7);
  ctx.quadraticCurveTo(sx - 16, y + 7, sx - 16, y - 2); ctx.quadraticCurveTo(sx - 16, y - 10, sx - 9, y - 10);
  ctx.fill(); ctx.stroke();
  for (let i = -1; i <= 1; i++) blob('#3a2f20', sx + i * 7, y - 1.5, 2);
}

function render() {
  ctx.setTransform(DPR * ZOOM, 0, 0, DPR * ZOOM, 0, 0);
  const z = G.zone, p = G.p;
  if (!z || !p) { ctx.fillStyle = '#07070a'; ctx.fillRect(0, 0, VW, VH); return; }
  drawBackdrop(z.theme);
  ctx.textAlign = 'center';
  camX = VW / 2 - isoX(p.x, p.y); camY = VH / 2 - 30 - isoY(p.x, p.y);
  if (OPTIONS.shake && G.shake > .2) { camX += rand(-G.shake, G.shake); camY += rand(-G.shake, G.shake); }

  const R = Math.ceil(VW / TW + VH / TH) / 2 + 3;
  const x0 = Math.max(0, Math.floor(p.x - R)), x1 = Math.min(z.w - 1, Math.ceil(p.x + R));
  const y0 = Math.max(0, Math.floor(p.y - R)), y1 = Math.min(z.h - 1, Math.ceil(p.y + R));
  const solids = [];
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const [sx, sy] = scr(tx + .5, ty + .5);
    if (sx < -TW || sx > VW + TW || sy < -TH || sy > VH + 60) continue;
    const i = ty * z.w + tx;
    const shade = ((tx * 7 + ty * 13) % 5) < 2 ? 1 : 0;
    if (z.map[i] === 1 || (z.town && Math.hypot(tx + .5 - 13, ty + .5 - 13.5) < 11)) {
      // outdoors the clearing fades into darker ground under the trees
      const clearing = !z.town || Math.hypot(tx + .5 - 13, ty + .5 - 13.5) < 8;
      ctx.fillStyle = (clearing ? z.theme.floor : z.theme.wild)[shade];
      diamond(sx, sy, TW + 1, TH + 1); ctx.fill();
      drawDeco(z.theme, tx, ty, sx, sy);
    } else if (!z.town) {
      // disegna solo i muri che confinano con un pavimento
      let near = false;
      for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = tx + dx, ny = ty + dy;
        if (nx >= 0 && ny >= 0 && nx < z.w && ny < z.h && z.map[ny * z.w + nx] === 1) { near = true; break; }
      }
      if (near) solids.push({ d: tx + ty + 1, f: () => drawWall(tx, ty, z) });
    }
  }

  // decalcomanie a terra: pericoli, onde, avvisi
  for (const h of z.hazards) {
    if (h.pool) { ctx.fillStyle = 'rgba(130,200,50,.3)'; groundEllipse(h.x, h.y, h.r); ctx.fill(); continue; }
    const col = h.enemy ? '255,70,40' : '255,200,110';
    ctx.fillStyle = `rgba(${col},.14)`; groundEllipse(h.x, h.y, h.r); ctx.fill();
    ctx.strokeStyle = `rgba(${col},.8)`; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = `rgba(${col},.28)`; groundEllipse(h.x, h.y, h.r * clamp(1 - h.t / h.delay, 0, 1)); ctx.fill();
  }
  for (const f of z.fx) {
    if (f.type === 'ring') {
      ctx.globalAlpha = f.t / f.max; ctx.strokeStyle = f.color; ctx.lineWidth = 4;
      groundEllipse(f.x, f.y, f.r * (1 - .6 * f.t / f.max)); ctx.stroke(); ctx.globalAlpha = 1;
    } else if (f.type === 'warn') { ctx.fillStyle = 'rgba(255,70,40,.25)'; groundEllipse(f.x, f.y, f.r); ctx.fill(); }
    else if (f.type === 'arc') {
      ctx.globalAlpha = f.t / f.max * .5; ctx.fillStyle = f.color; ctx.beginPath();
      const [cx, cy] = scr(f.x, f.y); ctx.moveTo(cx, cy);
      for (let i = 0; i <= 10; i++) { const a = f.a - 1.25 + i * .25; const [ax, ay] = scr(f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r); ctx.lineTo(ax, ay); }
      ctx.fill(); ctx.globalAlpha = 1;
    }
  }
  for (const d of z.drops) {
    const [sx, sy] = scr(d.x, d.y);
    if (d.type === 'supply') { ctx.font = '14px sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(SUPPLIES[d.kind].icon, sx, sy + 4); continue; }
    ctx.fillStyle = d.type === 'gold' ? '#f2c94c' : '#b9b0a0';
    diamond(sx, sy, 12, 8); ctx.fill();
  }

  drawHighlight();
  if (z.town) { drawFireLight(z); z.decor.forEach(d => solids.push({ d: d.x + d.y, f: () => drawDecor(d) })); }
  if (z.portal) solids.push({ d: z.portal.x + z.portal.y, f: () => drawPortal(z.portal) });
  if (z.campPortal) solids.push({ d: z.campPortal.x + z.campPortal.y, f: () => drawPortal(z.campPortal) });
  z.npcs.forEach(n => solids.push({ d: n.x + n.y, f: () => drawNpc(n) }));
  z.mobs.forEach(m => solids.push({ d: m.x + m.y, f: () => drawMob(m) }));
  if (G.mode !== 'dead') solids.push({ d: p.x + p.y, f: () => drawPlayer() });
  // the other player, when in the same map
  const other = otherIn(z) && !NET.other.down ? NET.other : null;
  if (other) {
    other.x += (other.tx - other.x) * .3; other.y += (other.ty - other.y) * .3;
    solids.push({ d: other.x + other.y, f: () => {
      if (other.sitting) { const [ox, oy] = scr(other.x, other.y); ctx.save(); ctx.translate(0, 6); ctx.translate(ox, oy); ctx.scale(1, .78); ctx.translate(-ox, -oy); drawPlayer(other); ctx.restore(); }
      else drawPlayer(other);
      const [ox, oy] = scr(other.x, other.y);
      ctx.fillStyle = '#9fe8ff'; ctx.font = '12px Georgia'; ctx.fillText(NET.role === 'host' ? 'Ospite' : 'Viandante', ox, oy - 50);
    } });
  }
  solids.sort((a, b) => a.d - b.d).forEach(s => s.f());

  for (const s of z.shots) {
    const [sx, sy] = scr(s.x, s.y);
    if (s.arrow) {
      const dx = isoX(s.vx, s.vy), dy = isoY(s.vx, s.vy), l = Math.hypot(dx, dy);
      ctx.strokeStyle = s.color; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(sx - dx / l * 14, sy - 18 - dy / l * 14); ctx.lineTo(sx, sy - 18); ctx.stroke();
    } else {
      ctx.fillStyle = s.color;
      ctx.globalAlpha = .35; ctx.beginPath(); ctx.arc(sx, sy - 18, s.r * 36, 0, 7); ctx.fill();
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(sx, sy - 18, s.r * 19, 0, 7); ctx.fill();
    }
  }
  for (const h of z.hazards) if (h.meteor) {
    const [sx, sy] = scr(h.x, h.y);
    const k = h.t / h.delay;
    ctx.fillStyle = '#ff8a30'; ctx.beginPath(); ctx.arc(sx + k * 200, sy - k * 420, 18, 0, 7); ctx.fill();
  }
  for (const f of z.fx) {
    if (f.type === 'dot') { const [sx, sy] = scr(f.x, f.y); ctx.fillStyle = f.color; ctx.globalAlpha = clamp(f.t / f.max * 2, 0, 1); ctx.fillRect(sx - 2, sy - f.z - 2, 4, 4); ctx.globalAlpha = 1; }
    else if (f.type === 'bolt') {
      const [ax, ay] = scr(f.a.x, f.a.y), [bx, by] = scr(f.b.x, f.b.y);
      ctx.strokeStyle = '#fff3a0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax, ay - 20);
      for (let i = 1; i < 6; i++) ctx.lineTo(ax + (bx - ax) * i / 6 + rand(-9, 9), ay + (by - ay) * i / 6 - 20 + rand(-9, 9));
      ctx.lineTo(bx, by - 20); ctx.stroke();
    }
  }

  drawAir(z.theme.air);

  // alone di luce
  const g = ctx.createRadialGradient(VW / 2, VH / 2, VH * .22, VW / 2, VH / 2, Math.max(VW, VH) * .65);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  if (p.hurtT > 2.7 || p.life < p.stats.maxLife * .3) {
    ctx.strokeStyle = `rgba(200,20,20,${p.hurtT > 2.7 ? .5 : .3})`; ctx.lineWidth = 18; ctx.strokeRect(0, 0, VW, VH);
  }

  drawLabels();
  drawPrompt();
  for (const t of z.texts) {
    const [sx, sy] = scr(t.x, t.y);
    ctx.globalAlpha = clamp(t.t * 2, 0, 1);
    ctx.font = `bold ${t.size}px sans-serif`;
    ctx.fillStyle = '#000'; ctx.fillText(t.text, sx + 1, sy - 45 - (1 - t.t) * 34 + 1);
    ctx.fillStyle = t.color; ctx.fillText(t.text, sx, sy - 45 - (1 - t.t) * 34);
    ctx.globalAlpha = 1;
  }
}

const RARITY_COLOR = { normal: '#dcdcdc', magic: '#8c9bff', rare: '#f0de63', unique: '#e8862f' };
function drawLabels() {
  labels = [];
  ctx.font = '12px sans-serif';
  for (const d of G.zone.drops) {
    if (d.type !== 'item' && !d.dropped) continue;
    const [sx, sy] = scr(d.x, d.y);
    if (sx < 0 || sx > VW || sy < 0 || sy > VH) continue;
    const text = d.type === 'item' ? d.item.name : SUPPLIES[d.kind].name + (d.n > 1 ? ` ×${d.n}` : ''), color = d.type === 'item' ? RARITY_COLOR[d.item.rarity] : '#8fe0a8';
    const w = ctx.measureText(text).width + 12, h = 18;
    let x = sx - w / 2, y = sy - 26, tries = 0;
    while (tries++ < 20 && labels.some(l => x < l.x + l.w && x + w > l.x && y < l.y + l.h && y + h > l.y)) y -= 19;
    const l = { x, y, w, h, d };
    labels.push(l);
    ctx.fillStyle = 'rgba(5,5,8,.82)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = color; ctx.lineWidth = d.item && d.item.rarity === 'unique' ? 2 : 1; ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = color; ctx.fillText(text, x + w / 2, y + 13);
  }
}

const mm = $('minimap');
// ---------- Map icons, drawn by hand in a -10..10 box ----------
function mapIcon(g, kind, color) {
  const poly = (fill, pts) => { g.fillStyle = fill; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke(); };
  const disc = (fill, x, y, rx, ry = rx) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.stroke(); };
  const box = (fill, x, y, w, h) => { g.fillStyle = fill; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); };
  const dark = '#15110b';
  g.strokeStyle = dark; g.lineWidth = 1.6; g.lineJoin = 'round';
  switch (kind) {
    case 'hero': poly(color, [[10, 0], [-7, -8], [-3, 0], [-7, 8]]); break; // arrow: where you face
    case 'boss': disc('#ff4a3a', 0, -1, 9, 8); box('#ff4a3a', -5, 5, 10, 5); disc(dark, -3.5, -1, 2.3); disc(dark, 3.5, -1, 2.3); break; // red skull
    case 'foe': poly(color, [[0, 6], [-6, -5], [6, -5]]); break;
    case 'door': // dungeon gate / way down: an arch
      g.fillStyle = color; g.beginPath(); g.moveTo(-8, 9); g.lineTo(-8, -2); g.arc(0, -2, 8, Math.PI, 0); g.lineTo(8, 9); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = dark; g.beginPath(); g.moveTo(-3.5, 9); g.lineTo(-3.5, 0); g.arc(0, 0, 3.5, Math.PI, 0); g.lineTo(3.5, 9); g.closePath(); g.fill(); break;
    case 'camp': poly('#ffb15c', [[0, -9], [10, 8], [-10, 8]]); poly(dark, [[0, 0], [3.5, 8], [-3.5, 8]]); break; // tent
    case 'shop': disc('#f2c230', 0, 0, 9); g.fillStyle = '#8a5e08'; g.fillRect(-1.8, -5, 3.6, 10); break; // coin
    case 'stash': case 'chest': box('#a26b36', -9, -3, 18, 11); box('#c4853f', -9, -8, 18, 5); box('#ffd76a', -2, -4, 4, 6); break;
    case 'fire': poly('#ff7a1a', [[0, -10], [7, 1], [5, 8], [-5, 8], [-7, 1]]); poly('#ffe27a', [[0, -2], [3, 4], [0, 8], [-3, 4]]); break;
    case 'weapon': poly('#dfe6ee', [[9, -9], [9, -4], [-2, 7], [-5, 4], [4, -7]]); box('#c9a45c', -8, 4, 7, 4); break; // sword
    case 'travel': poly('#a98bff', [[0, -10], [7, 0], [0, 10], [-7, 0]]); break; // crystal
    case 'statue': box('#e8e2d0', -3, -9, 6, 18); box('#e8e2d0', -8, -5, 16, 5); break; // shrine
    case 'loot': poly(color, [[0, -8], [8, -2], [0, 9], [-8, -2]]); break; // gem
  }
}

function drawMinimap(canvas = mm, big = false) {
  if (!canvas) return;
  const z = G.zone, p = G.p, W = canvas.width, H = canvas.height, unit = W / 220;
  const mctx = canvas.getContext('2d');
  // explore around the player
  const R = 11;
  for (let y = Math.floor(p.y) - R; y <= p.y + R; y++) for (let x = Math.floor(p.x) - R; x <= p.x + R; x++)
    if (x >= 0 && y >= 0 && x < z.w && y < z.h && (x - p.x) ** 2 + (y - p.y) ** 2 < R * R) z.seen[y * z.w + x] = 1;
  mctx.clearRect(0, 0, W, H);
  // small: follows the player; big: the whole floor
  const k = big ? Math.min(W / (z.w + z.h), 2 * H / (z.w + z.h)) * 1.25 : 3.4;
  const cx = big ? z.w / 2 : p.x, cy = big ? z.h / 2 : p.y;
  const pt = (x, y) => [W / 2 + (x - y - cx + cy) * k, H / 2 + (x + y - cx - cy) * k / 2];
  const rhomb = (a, b) => { mctx.moveTo(a, b - k / 2); mctx.lineTo(a + k, b); mctx.lineTo(a, b + k / 2); mctx.lineTo(a - k, b); mctx.closePath(); };
  mctx.beginPath();
  for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) {
    const i = y * z.w + x;
    if (!z.seen[i] || z.map[i] !== 1) continue;
    const [a, b] = pt(x + .5, y + .5);
    if (a > -k && a < W + k && b > -k && b < H + k) rhomb(a, b);
  }
  mctx.fillStyle = 'rgba(205,190,150,.6)'; mctx.fill();
  const seen = o => z.seen[Math.floor(o.y) * z.w + Math.floor(o.x)];
  const size = big ? W / 360 : 1; // icon scale
  const mark = (o, kind, color, scale = 1, angle = 0) => {
    const [a, b] = pt(o.x, o.y);
    mctx.save(); mctx.translate(a, b); mctx.rotate(angle); mctx.scale(size * scale, size * scale);
    mapIcon(mctx, kind, color);
    mctx.restore();
  };
  // facing as seen on the map
  const heading = f => Math.atan2((Math.cos(f) + Math.sin(f)) / 2, Math.cos(f) - Math.sin(f));
  z.drops.forEach(d => { if (d.type === 'item' && (d.item.rarity === 'unique' || d.item.rarity === 'rare')) mark(d, 'loot', RARITY_COLOR[d.item.rarity], .7); });
  z.mobs.forEach(m => { if (seen(m) && m.rank !== 'boss') mark(m, 'foe', m.rank === 'rare' ? '#f0de63' : '#ff5b4a', m.rank === 'rare' ? .8 : .55); });
  if (z.portal) mark(z.portal, 'door', '#6fd0ff');
  else if (z.exit) mark(z.exit, 'door', '#ff7a3a');
  if (z.campPortal && seen(z.campPortal)) mark(z.campPortal, 'camp');
  const KINDS = { vendor: 'shop', stash: 'stash', chest: 'chest', fire: 'fire', weapon: 'weapon', travel: 'travel', statue: 'statue' };
  z.npcs.forEach(n => { if (KINDS[n.type] && !n.open && !n.used && seen(n)) mark(n, KINDS[n.type], null, n.type === 'weapon' ? .8 : .9); });
  z.mobs.forEach(m => { if (seen(m) && m.rank === 'boss') mark(m, 'boss', null, 1.25); });
  if (otherIn(z)) mark(NET.other, 'hero', '#9fe8ff', .9, heading(NET.other.face));
  mark(p, 'hero', '#fff', .9, heading(p.face));
}
