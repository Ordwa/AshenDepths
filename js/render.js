'use strict';
// Isometric rendering, loot labels, minimap. The world is pixel art painted at low resolution;
// names, numbers and labels go on a second canvas at full resolution so they stay readable.

const TW = 64, TH = 32;
const cv = $('game');
let ctx = cv.getContext('2d');
const ov = $('overlay'), octx = ov.getContext('2d');
let VW = 0, VH = 0, DPR = 1, camX = 0, camY = 0;
// One art pixel is about two screen points: S device pixels, a whole number so pixels stay even.
// The canvas has the full device resolution, so things can move by steps finer than an art pixel.
let ZOOM = .75, S = 2;
const step = () => U / S; // one device pixel, in game units
const snap = v => Math.round(v / step()) * step();
const HERO_MID = 9 * U; // half of his eighteen art pixels
let labels = [];

function resize() {
  DPR = window.devicePixelRatio || 1;
  const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight;
  // on a computer everything is bigger: see desk.js
  S = Math.max(1, Math.round(2 * DPR * fitDesk()));
  ZOOM = S / (U * DPR);
  cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
  VW = cv.width * U / S; VH = cv.height * U / S;
  ov.width = cv.width; ov.height = cv.height;
}
// writes on the sharp layer, in game units
function say(text, x, y, color, font = '12px Georgia') {
  font = font.replace(/Georgia|sans-serif/, PIXEL);
  // names are part of the interface: they keep its scale, however far away the world is seen from
  octx.font = font.replace(/(\d+)px/, (m, n) => Math.round(n * .75 * deskUi / ZOOM) + 'px');
  octx.textAlign = 'center';
  octx.lineWidth = 3; octx.lineJoin = 'round'; octx.strokeStyle = 'rgba(18,10,16,.85)'; octx.strokeText(text, x, y + .5);
  octx.fillStyle = color; octx.fillText(text, x, y);
}
window.addEventListener('resize', resize);
new ResizeObserver(() => resize()).observe(cv);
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
  pixelOval(sx, sy, r * TW / Math.SQRT2, r * TH / Math.SQRT2);
}

function drawBackdrop(theme) {
  const mix = k => '#' + [1, 3, 5].map(i => Math.round(parseInt(theme.bg[0].slice(i, i + 2), 16) * (1 - k) + parseInt(theme.bg[1].slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const sky = ctx.createLinearGradient(0, 0, 0, VH); sky.addColorStop(0, mix(0)); sky.addColorStop(1, mix(1)); ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH);
  if (!theme.night) return;
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = `rgba(235,240,255,${.35 + .35 * Math.sin(G.t * 1.5 + i * 7)})`;
    ctx.fillRect(Math.floor(noise(i, 9) * VW / U) * U, Math.floor(noise(i, 11) * VH / U) * U, U, U);
  }
}

// Small repeatable randomness: depends only on the two numbers, so things stay put.
const noise = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
// Embers, snow, rain...: positions are derived from time, nothing to store. They belong to the
// place, not to the screen: as the hero walks they stay behind, the far ones more slowly.
const wrap = (v, n) => ((v % n) + n) % n;
function drawAir(air, key) {
  const flies = key === 'camp' || key === 'forest', hot = key === 'forge' || key === 'lava';
  for (let i = 0; i < air.n; i++) {
    const near = .6 + noise(i, 6) * .5, sway = Math.sin(G.t * (.6 + noise(i, 7)) + i) * (flies ? 26 : 10);
    const px = wrap(noise(i, 1) * VW + camX * near + sway + (air.rain ? -G.t * 60 : 0), VW + 20) - 10;
    const py = wrap(noise(i, 2) * VH + camY * near + G.t * air.dy * (.6 + noise(i, 3)), VH + 20) - 10;
    ctx.fillStyle = air.color; ctx.globalAlpha = .35 + near * .3;
    if (air.rain) { ctx.globalAlpha = .4; for (let k = 0; k < 4; k++) ctx.fillRect(snap(px - (k >> 1) * U), snap(py + k * U), U, U); continue; }
    const s = (noise(i, 4) > .75 ? 2 : 1) * U;
    if (flies) { // fireflies, lit by turns
      const lit = Math.max(0, Math.sin(G.t * (1 + noise(i, 9)) + i * 2.3)); if (lit < .05) continue;
      ctx.globalAlpha = lit * .16; pixelRound(px + U / 2, py + U / 2, 3 * U); ctx.fill(); ctx.globalAlpha = lit; ctx.fillRect(snap(px), snap(py), U, U); continue;
    }
    if (hot) ctx.globalAlpha = .35 + .55 * Math.abs(Math.sin(G.t * 5 + i * 1.7));
    ctx.fillRect(snap(px), snap(py), s, s);
  }
  ctx.globalAlpha = 1;
}
// drops breaking on the stones
function drawSplashes(floors) {
  ctx.fillStyle = 'rgba(190,210,255,.6)';
  for (const [tx, ty, sx, sy] of floors) {
    const t = G.t * 3 + noise(tx, ty) * 9, n = Math.floor(t), k = t - n;
    if (noise(tx + n, ty - n) > .2) continue;
    const x = sx + (noise(n, tx) - .5) * 30, y = sy + (noise(ty, n) - .5) * 12, d = (1 + Math.floor(k * 3)) * U;
    ctx.fillRect(snap(x - d), snap(y - (k < .5 ? U : 0)), U, U); ctx.fillRect(snap(x + d), snap(y - (k < .5 ? U : 0)), U, U); if (k < .3) ctx.fillRect(snap(x), snap(y), U, U);
  }
}

const themeKey = z => z.town ? z.look || 'camp' : z.themeKey;


function shadow(x, y, r) { ctx.fillStyle = 'rgba(0,0,0,.4)'; groundEllipse(x, y, r); ctx.fill(); }

// Mage: the body is gone, only a column of light where it left and sparks where it travels.
function drawBlink(p, sx, sy) {
  const k = clamp(p.roll.t / .28, 0, 1), [ox, oy] = scr(p.roll.from.x, p.roll.from.y);
  ctx.fillStyle = `rgba(150,220,255,${.55 * k})`; ctx.fillRect(ox - 9 * k, oy - 58, 18 * k, 60);
  ctx.fillStyle = `rgba(230,248,255,${.8 * k})`; ctx.fillRect(ox - 2 * k, oy - 66, 4 * k, 68);
  for (let i = 0; i < 10; i++) {
    const a = G.t * 14 + i * .63, r = 6 + (i % 3) * 6;
    ctx.fillStyle = i % 2 ? '#e8f8ff' : '#7fc8ff';
    ctx.fillRect(sx + Math.cos(a) * r - 1.5, sy - 20 + Math.sin(a * 1.3) * r - 1.5, U, U);
  }
}
// Archer: fading copies left behind and streaks of wind.
function drawGust(p, sx, sy, img, flip) {
  const [ox, oy] = scr(p.roll.from.x, p.roll.from.y), dx = ox - sx, dy = oy - sy, l = Math.hypot(dx, dy) || 1;
  for (let i = 3; i >= 1; i--) blit(tinted(img, '#d8ffe0', .5), sx + dx * i / 3.6, sy + dy * i / 3.6, { flip, lift: 2, alpha: .4 - i * .1 });
  for (let i = 0; i < 7; i++) {
    const side = (i - 3) * 7, x = sx + (-dy / l) * side * .6, y = sy - 20 + (dx / l) * side * .4 + (i % 2) * 5;
    const start = 10 + (i * 13) % 17, len = Math.min(l, 24 + (i * 11) % 26);
    ctx.strokeStyle = `rgba(225,255,235,${.75 - (i % 3) * .2})`; ctx.lineWidth = U * (i % 2 ? .6 : 1);
    ctx.beginPath(); ctx.moveTo(x + dx / l * start, y + dy / l * start); ctx.lineTo(x + dx / l * (start + len), y + dy / l * (start + len)); ctx.stroke();
  }
}

// The wake of a run: each strip takes the colour the hero has at that height, hair, armour and boots.
function wakeColours(img) {
  if (img.wake) return img.wake;
  const d = img.getContext('2d').getImageData(0, 0, img.width, img.height).data, rows = [];
  for (let y = 0; y < img.height; y++) { const seen = {}; let best = null; for (let x = 0; x < img.width; x++) { const i = (y * img.width + x) * 4;
        if (d[i + 3] < 200 || d[i] + d[i + 1] + d[i + 2] < 120) continue; const c = `${d[i]},${d[i + 1]},${d[i + 2]}`; seen[c] = (seen[c] || 0) + 1; if (!best || seen[c] > seen[best]) best = c; }
      if (best) rows.push([img.height - y, best]); }
  return img.wake = rows;
}
function drawWake(img, sx, sy, dx, dy) {
  const rows = wakeColours(img), step = Math.floor(G.t * 16);
  for (let k = 0; k < rows.length; k += 2) {
    const [h, c] = rows[k], n = 3 + Math.floor(noise(k, step >> 1) * 6), wide = ((k * 7) % rows.length / rows.length - .5) * 26 * Math.abs(dy), from = 15 + noise(k + 3, step >> 1) * 8;
    for (let i = 0; i < n; i++) { ctx.globalAlpha = .95 * (1 - i / (n + 1)); ctx.fillStyle = `rgb(${c})`; const r = from + i * 2 * U; ctx.fillRect(snap(sx - dx * r + wide - U), snap(sy - h * U * Math.abs(dx) - dy * r - (1 - Math.abs(dx)) * 12), U * (1 + Math.abs(dx)), U * (1 + Math.abs(dy))); }
  }
  ctx.globalAlpha = 1;
}

const BOW_OUT = 4 * U; // how far from the arm the resting bow is held
// With nothing to hit, the weapon rests in the hero's fist: it breathes with him, swings with his
// steps and now and then shows itself off (a glint on the blade, the light of the staff).
function holdAtRest(w, hx, hy, hand, phase, back) {
  const kind = w.slot, moving = phase >= 0;
  const sway = moving ? [0, 1, 0, -1][phase] : Math.sin(G.t * 2.5);
  let angle;
  if (kind === 'sword') angle = -Math.PI / 2 + hand * (moving ? .85 + sway * .15 : .6 + sway * .14);
  else if (kind === 'staff') angle = -Math.PI / 2 + hand * (moving ? .25 + sway * .18 : .08 + sway * .05); // planted beside him
  else angle = (hand > 0 ? 0 : Math.PI) + hand * ((back ? -.35 : .3) + sway * .08); // the bow looks where he looks, a little down or up with him
  const turned = infusedSprite(w, angle);
  // the bow turns round its string: move it so that the wood, not the string, is in the fist
  const reach = kind === 'bow' ? [2, 3, 3][w.baseIdx || 0] * U : 0;
  // the bow is held a little away from the body, and higher up when we see his back
  const out = kind === 'bow' ? hand * BOW_OUT : 0, up = kind === 'bow' && back ? 2 * U : 0;
  blit(turned, hx + out - Math.cos(angle) * reach, hy - up - Math.sin(angle) * reach + turned.height * U / 2);
  if (moving) return;
  const along = d => [hx + Math.cos(angle) * d, hy + Math.sin(angle) * d];
  if (kind === 'sword') {
    const k = (G.t % 3.2) / .45; // a spark of light runs up the blade
    if (k < 1) {
      const [x, y] = along(6 + k * 22), s = k > .2 && k < .8 ? 2 : 1;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(snap(x - s * U), snap(y), (2 * s + 1) * U, U); ctx.fillRect(snap(x), snap(y - s * U), U, (2 * s + 1) * U);
    }
  } else if (kind === 'staff') {
    const [x, y] = along(24), color = w.baseIdx === 0 ? '#c9ff7a' : w.baseIdx === 1 ? '#c9a8ff' : '#fff2b0';
    ctx.fillStyle = color;
    ctx.globalAlpha = .18 + .12 * Math.sin(G.t * 3); ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill();
    for (let i = 0; i < 3; i++) { // motes rising from the head of the staff
      const q = (G.t * .7 + i / 3) % 1;
      ctx.globalAlpha = 1 - q; ctx.fillRect(snap(x + Math.sin((q + i) * 7) * 7), snap(y - q * 20), U, U);
    }
    ctx.globalAlpha = 1;
  }
}
// an arm two art pixels wide, drawn in steps so that it stays on the pixel grid
function drawSleeve(ax, ay, hx, hy, [dark, mid, light], hand) {
  const at = []; for (let i = 0; i <= 8; i++) at.push([snap(ax + (hx - ax) * i / 8) - U, snap(ay + (hy - ay) * i / 8) - U]);
  ctx.fillStyle = OUT; at.forEach(([x, y], i) => { ctx.fillRect(x - U, y, 4 * U, 2 * U); ctx.fillRect(x, y - (i ? U : 0), 2 * U, (i ? 4 : 3) * U); });
  ctx.fillStyle = mid; for (const [x, y] of at) ctx.fillRect(x, y, 2 * U, 2 * U);
  ctx.fillStyle = hand < 0 ? light : dark; for (const [x, y] of at) ctx.fillRect(hand < 0 ? x : x + U, y, U, U);
}
function drawFist(hx, hy) {
  const x = snap(hx - U), y = snap(hy - U);
  ctx.fillStyle = OUT; ctx.fillRect(x - U, y, 4 * U, 2 * U); ctx.fillRect(x, y - U, 2 * U, 4 * U);
  ctx.fillStyle = HERO_PAL.s; ctx.fillRect(x, y, 2 * U, 2 * U);
  ctx.fillStyle = HERO_PAL.S; ctx.fillRect(x, y + U, 2 * U, U);
}

// is this character walking? (also works for the other player, who only sends positions)
function stepping(p) {
  const last = p.gait || (p.gait = { x: p.x, y: p.y, t: -1 });
  if (Math.abs(p.x - last.x) + Math.abs(p.y - last.y) > .004) { last.x = p.x; last.y = p.y; last.t = G.t; }
  return G.t - last.t < .12;
}

function drawPlayer(p = G.p) {
  if (p.rite) return; // he is at the altar: see drawRite
  let [sx, sy] = scr(p.x, p.y);
  shadow(p.x, p.y, .4);
  if (p.buff > 0) { ctx.strokeStyle = '#ff7a3a'; ctx.lineWidth = U; groundEllipse(p.x, p.y, .65); ctx.stroke(); }
  // facing as seen on screen
  const a = Math.atan2(isoY(Math.cos(p.face), Math.sin(p.face)), isoX(Math.cos(p.face), Math.sin(p.face)));
  const back = Math.sin(a) < -.2, flip = Math.cos(a) < 0, side = flip ? -1 : 1;
  const walking = stepping(p) && !p.sitting, phase = Math.floor(G.t * (p.running ? 13 : 8)) % 4;
  const legs = walking ? [1, 0, 2, 0][phase] : 0;
  const w = p.equip.weapon, busy = !!w || !!p.work;
  const archer = !!w && w.slot === 'bow' && !p.work; // the bow is held out on the side he looks at
  // the arm with the weapon is drawn apart, over it; the other swings as he walks. He blinks when still.
  const plain = heroSprite(lookOf(p), back, legs, !walking && G.t % 3.1 < .13, busy ? (archer ? 1 : back !== flip ? 1 : -1) : 0, busy && !back);
  const img = p.stone > 0 ? tinted(plain, '#8a8f9e', .82) : p.hurtT > 2.86 ? tinted(plain, '#ff5040', .6) : plain;
  if (p.leap) { // in the air: fading images trail behind, the shadow stays on the floor
    const k = Math.min(1, p.leap.t / LEAP.time);
    for (let i = 4; i >= 1; i--) {
      const q = k - i * .09;
      if (q < 0) continue;
      const [gx, gy] = scr(p.x - p.leap.dx * (k - q) * LEAP.length, p.y - p.leap.dy * (k - q) * LEAP.length);
      blit(tinted(img, '#8fdcff'), gx, gy - Math.sin(Math.PI * q) * LEAP.height, { flip, lift: 2, alpha: .5 - i * .09 });
    }
    sy -= leapHeight(p);
  }
  // a soft bob when walking, slow breathing when still
  const bob = walking ? (phase % 2 ? 0 : -1) : (Math.floor(G.t * 1.6) % 2 ? 0 : -1);
  if (p.sitting && !p.roll) return drawSitting(p, sx, sy);
  const style = p.roll && p.roll.style;
  if (style === 'blink') return drawBlink(p, sx, sy);
  if (style === 'roll') {
    const step = (Math.floor((.28 - p.roll.t) / .28 * 8) % 8 + 8) % 8;
    // along the ground: the ball touches it where the feet were, kicking up dust behind
    for (let i = 0; i < 5; i++) { const q = (step / 8 + i * .2) % 1; ctx.globalAlpha = .55 * (1 - q); ctx.fillStyle = '#c8b898'; ctx.fillRect(snap(sx - Math.cos(a) * (14 + q * 20) + (i - 2) * 3), snap(sy - Math.sin(a) * (4 + q * 10) - q * 8), U * (i % 2 + 1), U); }
    ctx.globalAlpha = 1;
    return blit(rollSprite(lookOf(p), p.roll.spin < 0 ? (8 - step) % 8 : step), sx, sy, { lift: 6 });
  }
  if (style === 'gust') drawGust(p, sx, sy, img, flip);
  if (p.running && walking) drawWake(plain, sx, sy, Math.cos(a), Math.sin(a));
  const t = p.act ? clamp(1 - p.act.t / p.act.max, 0, 1) : null;
  // Everything is held in the right hand: on the left of the screen when the hero faces us, on
  // the right when we see the back.
  const hand = archer ? side : back ? 1 : -1;
  // the body goes with the blow: into an attack, and with every stroke of work
  const lunge = p.work ? workLean(p) : t === null ? 0 : Math.sin(t * Math.PI) * (w && w.slot === 'bow' ? -3 : 5);
  const lx = Math.cos(a) * lunge, ly = Math.sin(a) * lunge * .5;
  const fx = sx + hand * HOLD.x + lx, fy = sy - HOLD.y + bob * U + ly;
  let fist = [fx, fy]; // where the hand ends up, moving with the blow
  const resting = !p.work && t === null && !p.sitting;
  const weapon = () => {
    if (p.work) return holdTool(p, fx, fy, a, side);
    if (!w) return;
    if (resting) return holdAtRest(w, fx, fy, hand, walking ? phase : -1, back);
    let angle = a, out = 0;
    if (w.slot === 'sword') { angle = t === null ? -Math.PI / 2 + hand * .7 : swingAngle(a, t); out = t === null ? 0 : Math.sin(Math.PI * t) * 7; }
    else if (w.slot === 'staff') {
      const rest = -Math.PI / 2 + hand * .35;
      angle = t === null ? rest : rest + Math.atan2(Math.sin(a - rest), Math.cos(a - rest)) * smooth(t < .6 ? t / .25 : (1 - t) / .4);
      out = t === null ? 0 : castThrust(t);
    } else if (t !== null) out = -bowKick(t);
    const x = fx + Math.cos(a) * out, y = fy + Math.sin(a) * out * .5;
    if (w.slot === 'sword' && t !== null) swingTrail(a, t, x, y);
    const turned = infusedSprite(w, angle);
    blit(turned, x, y + turned.height * U / 2);
    fist = [x, y];
    if (t !== null && w.slot === 'bow') bowShot(a, t, x, y);
    if (t !== null && w.slot === 'staff') castFlash(a, t, x, y, ['#ff9a4a', '#9fe0ff', '#fff2b0'][w.baseIdx || 0]);
  };
  const bowAtRest = resting && !!w && w.slot === 'bow';
  // seen from behind, the body covers what is in front of him
  const under = back;
  if (under) weapon();
  blit(img, sx + lx, sy + ly, { flip, lift: 2 + bob });
  if (!under) weapon();
  // the sleeve from the shoulder to the grip, over the weapon, then the fist (from behind the body hides them)
  if (back || !busy) return;
  if (bowAtRest) fist[0] += hand * BOW_OUT;
  drawSleeve(sx + lx + hand * HOLD.shoulderX, sy + ly + bob * U - HOLD.shoulderY, ...fist, (BODIES[lookOf(p)[1]] || BODIES.none).body, hand);
  drawFist(...fist);
}

function drawMob(m) {
  if (hiding(m)) return drawNpc(m); // drawn by the very hand that draws a chest
  const [sx, sy] = scr(m.x, m.y);
  shadow(m.x, m.y, m.r);
  if (m.rank !== 'normal') {
    ctx.strokeStyle = m.rank === 'magic' ? '#7f90ff' : m.rank === 'rare' ? '#f0de63' : '#ff6a3a';
    ctx.lineWidth = 2; groundEllipse(m.x, m.y, m.r + .15); ctx.stroke();
  }
  const wob = m.wind > 0 ? Math.sin(G.t * 40) * 1.5 : 0;
  // struck, it gives way: pushed off and pressed down, then back; called by a guardian, it springs up
  if (m.flash > 0 && !(G.t - m.hitAt < .16)) m.hitAt = G.t;
  const q = clamp((G.t - (m.hitAt ?? -9)) / .2, 0, 1), give = q < 1 ? Math.sin(q * Math.PI) * (m.rank === 'boss' ? .35 : 1) : 0;
  if (m.shownAt === undefined) m.shownAt = m.id >= SUMMONED ? G.t : -9;
  const grow = popIn(G.t - m.shownAt, .35), [hx, hy] = give ? scr(G.p.x, G.p.y) : [sx, sy], far = Math.hypot(sx - hx, sy - hy) || 1;
  let h = 0;
  squashed(sx, sy, grow * (1 + give * .14), grow * (1 - give * .16), () => { h = drawCreature(m, sx + wob + (sx - hx) / far * give * 7, sy + (sy - hy) / far * give * 4); });
  if (m.rank === 'boss') glow(m.x, m.y, 50, 4.5, ELEM_COLOR[m.def.elem] || '#ffffff', .1 + (m.wind > 0 ? .14 : 0), .7);
  if (m.wind > 0 && m.def.ai !== 'slam') say('!', sx, sy - h - 10, '#ff5030', 'bold 16px Georgia');
  if (m.shock > 0) glyphAt(octx, 'bolt', sx + m.r * 24 + 3, sy - h + 2, Math.max(1, Math.round(deskUi / ZOOM)), '#ffe95c', '#120a10');
  if (m.rank !== 'boss' && !hiding(m) && (m.hp < m.maxHp || m.rank !== 'normal')) {
    const bw = (m.rank === 'rare' ? 20 : 12) * U, y = Math.round((sy - h - 8) / U) * U, x = Math.round((sx - bw / 2) / U) * U;
    ctx.fillStyle = OUT; ctx.fillRect(x - U, y - U, bw + 2 * U, 4 * U);
    ctx.fillStyle = '#4a1010'; ctx.fillRect(x, y, bw, 2 * U);
    ctx.fillStyle = '#e44'; ctx.fillRect(x, y, Math.ceil(bw * clamp(m.hp / m.maxHp, 0, 1) / U) * U, 2 * U);
    if (m.rank === 'rare') say(m.name, sx, y - 5, '#f0de63', '11px sans-serif');
  }
}

// ---------- Camp scenery ----------
const TENTS = { '#8a4b33': ['#b05c3a', '#7a3c28', '#d8805a'], '#3f5f78': ['#4a7496', '#2e4c68', '#6a98b8'] };
function drawDecor(d) {
  const [sx, sy] = scr(d.x, d.y), look = lookAt(d);
  if (look && ['tree', 'deep', 'bush'].includes(d.type)) drawLookDecor(d, look, sx, sy);
  else if (d.type === 'tree') { const v = Math.floor(noise(d.x, d.y) * 6), side = campSide(d); blitScenery(side > 4 ? WILD.bush('shade', v, 62, 44) : d.size < .9 || side > -3 ? WILD.tree('near', v, 104) : WILD.tree('near', v), sx, sy, d.x + d.y, { lift: 6 }); }
  else if (d.type === 'trophy') drawTrophy(d);
  else if (d.type === 'deep') blit(WILD.tree('deep', d.v, 132), sx, sy, { lift: 6 });
  else if (d.type === 'bush') blit(WILD.bush(d.shade ? 'shade' : 'near', d.v, 50, 32), sx, sy, { lift: 4 });
  else if (d.type === 'bench') drawBench(d, sx, sy);
  else if (d.type === 'tent') { shadow(d.x, d.y, .9); blitScenery(prop('tent', TENTS[d.color] || TENTS['#8a4b33']), sx, sy, d.x + d.y, { lift: 6 }); }
  else if (d.type === 'hut') { shadow(d.x, d.y, 1.9); if (look) drawLookHut(d, look, sx, sy); else blitScenery(prop('hut'), sx, sy, d.x + d.y, { lift: 27 }); } // the storehouse, see campart.js
  else if (d.type === 'log') { for (const k of [-.6, 0, .6]) shadow(d.x, d.y + k, .5); if (look) drawSeat(d, look, sx, sy); else blit(prop('log', d.x > CAMP.fire.x ? 1 : 0), sx, sy, { lift: 9 }); }
  else if (d.type === 'fire') {
    smoke(sx, sy - 62, 5, 90); const c = look && CAMP_LOOKS[look].fire, f = Math.floor(G.t * 8) % 4; blit(c ? lookFire(look, f) : prop('fire', f), sx, sy, { lift: 8 }); embers(sx, sy - 30, 14, 34, 110, c ? [c[2], c[1], c[0]] : undefined);
    glow(d.x, d.y, 10, 7.5 * flicker(), c ? c[1] : '#ff6420', .2, 1); glow(d.x, d.y, 16, 3.4 * flicker(3), c ? c[2] : '#ff7a30', .12, .6);
  }
  else if (d.type === 'waystone') drawWaystone(d, sx, sy);
}

// The travel stone sleeps until you open your world. A guest sees no gem there: in its place
// stands the way back to their own world.
function drawWaystone(d, sx, sy) {
  const guest = !!NET.home, lit = !guest && NET.role === 'host';
  const ringColor = guest ? '255,170,90' : lit ? '150,120,255' : '120,116,134';
  ctx.strokeStyle = `rgba(${ringColor},${guest || lit ? .45 + .25 * Math.sin(G.t * 2) : .35})`; ctx.lineWidth = U;
  groundEllipse(d.x, d.y, 1.15); ctx.stroke(); groundEllipse(d.x, d.y, .85); ctx.stroke();
  blitScenery(prop('menhirs', lit || guest), sx, sy, d.x + d.y, { lift: 22 });
  if (guest || lit) glow(d.x, d.y, 50, 4, guest ? '#ff9a3a' : '#8a62f4', .26 + .05 * Math.sin(G.t * 2));
  if (guest) {
    blit(prop('portal', [true, Math.floor(G.t * 9) % 12]), sx, sy - 8, { scale: .8 });
    return say('Torna al tuo mondo', sx, sy - 148, '#ffdcae');
  }
  const gem = prop('crystal');
  if (lit) {
    blit(gem, sx, sy - 28 + Math.sin(G.t * 2.4) * 5);
    for (let i = 0; i < 5; i++) { const q = (G.t * .35 + i / 5) % 1; ctx.globalAlpha = 1 - q; ctx.fillStyle = '#d8c0ff'; ctx.fillRect(snap(sx + Math.sin(i * 2.5 + q * 4) * 26), snap(sy - q * 110), U, U); } // motes rising
    ctx.globalAlpha = 1;
  }
  else blit(tinted(gem, '#34323f', .7), sx, sy - 14); // dull and still
  say('Pietra del Viaggio', sx, sy - 148, lit ? '#d9ccff' : '#a29db0');
}

function drawSanctuary(n, sx, sy) {
  // a lit circle on the floor round the obelisk
  if (!n.used) glow(n.x, n.y, 40, 4 + .15 * Math.sin(G.t * 2), '#ffd97a', .28);
  ctx.strokeStyle = `rgba(255,230,150,${n.used ? .1 : .4 + .15 * Math.sin(G.t * 3)})`; ctx.lineWidth = U; groundEllipse(n.x, n.y, 1.7); ctx.stroke();
  blit(prop('statue', n.used), sx, sy, { lift: 10 });
  if (!n.used) embers(sx, sy - 10, 8, 70, 110, ['#fff2c0', '#ffe08a', '#ffd24a']);
}

function drawNpc(n) {
  const [sx, sy] = scr(n.x, n.y);
  if (n.type === 'fire' || n.type === 'travel') return;
  if (['captive', 'runaway', 'freed', 'errand'].includes(n.type)) return drawCaptive(n);
  if (n.type === 'station') return drawStation(n);
  if (n.type === 'craft') return say(n.name, sx, sy - 80, '#e8dcb8');
  if (n.type === 'stash') { const [hx, hy] = scr(CAMP.hut.x, CAMP.hut.y); glow(CAMP.hut.x + .9, CAMP.hut.y + 1.4, 40, 2.4 * flicker(7), '#ffc060', .2); return say(n.name, hx, hy - 166, '#e8dcb8'); }
  if (n.type === 'statue') { drawSanctuary(n, sx, sy); return say(n.used ? 'Santuario spento' : n.name, sx, sy - 162, '#ffe9a0'); }
  shadow(n.x, n.y, .45);
  if (n.type === 'vendor') glow(n.x + .8, n.y, 110, 3 * flicker(6), '#ffc060', .22);
  if (n.type === 'vendor') blitScenery(prop('merchant', Math.floor(G.t * 3) % 2), sx, sy, n.x + n.y, { lift: 22, flip: true }); // the counter faces the fire
  else if (n.type === 'goblin') blit(goblinTrader(Math.floor(G.t * 3) % 2), sx, sy, { lift: 2 });
  else { // thrown open: it jumps, and the gold inside lights it
    const t = since(n, 'open', !!n.open), j = t < .4 ? Math.sin(t / .4 * Math.PI) : 0;
    if (t < .02 && !n.cheered) { n.cheered = true; burst(n.x, n.y, '#ffd24a', 22); puff(n.x, n.y, '#c8bca8', 3); }
    if (n.open) glow(n.x, n.y, 18, 2 + j, '#ffc84a', .16 + j * .3);
    squashed(sx, sy, 1 - j * .12, 1 + j * .2, () => blit(prop('chest', !!n.open), sx, sy - j * 6, { lift: 3 }));
    if (!n.open && (G.t + n.x) % 4 < .35) { const k = Math.floor((G.t + n.x) % 4 / .12); dotAt(sx - 14 + k * 5, sy - 34 - k * 2, '#fff8d0', k === 1 ? 2 : 1); } // a glint
  }
  // a chest carries no name, or the mimic would give itself away
  if (!n.open && n.type !== 'chest' && n.type !== 'mimic') say(n.name, sx, sy - ({ vendor: 222, goblin: 74 }[n.type] || 52), '#e8dcb8');
}

function drawPortal(o) {
  const [sx, sy] = scr(o.x, o.y);
  const camp = o.to === 'town' || o.to === 'return';
  if (o.shownAt === undefined) o.shownAt = G.t;
  const size = popIn(G.t - o.shownAt, .5);
  glow(o.x, o.y, 50, 3.4 * size, camp ? '#ff8a2a' : '#4ab0ff', .3);
  shadow(o.x, o.y, .5); blit(prop('portal', [camp, Math.floor(G.t * 9) % 12]), sx, sy - (1 - size) * 50 - Math.sin(G.t * 2) * 2, { lift: 0, scale: size });
  embers(sx, sy - 14, 7, 60, 90, camp ? ['#ffd9a0', '#ff9a3a', '#d0601c'] : ['#d0f4ff', '#58c0ff', '#2a78c8']);
  say(o.label, sx, sy - 104, camp ? '#ffdcae' : '#bfe8ff', '13px Georgia');
}

// What A would act on right now (null = it attacks). `lift` = how high the prompt floats.
function interactTarget() {
  const p = G.p, z = G.zone;
  if (z.mobs.some(m => m.hp > 0 && !hiding(m) && dist(m, p) < 6 && lineClear(p, m))) return null;
  const npc = nearNpc();
  if (npc) return { o: npc, talk: ['vendor', 'goblin', 'captive', 'freed', 'station'].includes(npc.type) };
  const mimic = nearMimic();
  if (mimic) return { o: mimic };
  const door = nearDoor();
  if (door) return { o: door };
  const gate = [z.portal, z.campPortal, z.up, z.out].find(o => o && arrived(o) && dist(o, p) < REACH.gate);
  if (gate) return { o: gate };
  const drop = z.drops.find(d => (d.type === 'item' || d.dropped) && dist(d, p) < REACH.drop);
  if (drop) return { o: drop };
  const node = nearNode();
  return node ? { o: node } : null;
}
const currentTarget = () => G.mode === 'play' && !openPanel && !G.p.sitting && !$('screen').firstChild && interactTarget();

// Glow on the ground under an object that can be used (drawn before the objects).
function drawHighlight() {
  const t = currentTarget();
  if (!t || t.talk || t.o.tiles || t.o.to === 'next' || t.o.to === 'up') return;
  const pulse = .5 + .5 * Math.sin(G.t * 6);
  ctx.fillStyle = `rgba(255,214,110,${.22 + pulse * .18})`; groundEllipse(t.o.x, t.o.y, .62); ctx.fill();
  ctx.strokeStyle = `rgba(255,236,170,${.7 + pulse * .3})`; ctx.lineWidth = 2; groundEllipse(t.o.x, t.o.y, .62 + pulse * .08); ctx.stroke();
}

// Speech bubble over someone you can talk to.
function drawPrompt() {
  const t = currentTarget();
  if (!t || !t.talk) return;
  const [sx, sy] = scr(t.o.x, t.o.y);
  if (G.p.rite) return;
  blit(prop('bubble'), sx, sy - (t.o.type === 'station' ? stationTop(t.o) + 12 : 100) + Math.sin(G.t * 5) * 3);
}

function render() {
  LIGHTS = [];
  ctx.setTransform(S / U, 0, 0, S / U, 0, 0);
  ctx.imageSmoothingEnabled = false;
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, ov.width, ov.height);
  octx.setTransform(DPR * ZOOM, 0, 0, DPR * ZOOM, 0, 0);
  const z = G.zone, p = G.p;
  if (!z || !p) { ctx.fillStyle = '#07070a'; ctx.fillRect(0, 0, VW, VH); return; }
  drawBackdrop(z.theme);
  camX = VW / 2 - isoX(p.x, p.y); camY = VH / 2 + HERO_MID - isoY(p.x, p.y); // his middle, not his feet, in the middle of the screen
  if (OPTIONS.shake && G.shake > .2) { camX += rand(-G.shake, G.shake); camY += rand(-G.shake, G.shake); }
  camX = snap(camX); camY = snap(camY); // whole device pixels: smooth, and no seams between tiles

  const R = Math.ceil(VW / TW + VH / TH) / 2 + 3;
  const x0 = Math.max(0, Math.floor(p.x - R)), x1 = Math.min(z.w - 1, Math.ceil(p.x + R));
  const y0 = Math.max(0, Math.floor(p.y - R)), y1 = Math.min(z.h - 1, Math.ceil(p.y + R));
  const solids = [], floors = [], wild = WILD.ground(z); deepWood(z, solids, x0, x1, y0, y1);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const [sx, sy] = scr(tx + .5, ty + .5);
    if (sx < -TW || sx > VW + TW || sy < -TH || sy > VH + 60) continue;
    const i = ty * z.w + tx;
    const shade = ((tx * 7 + ty * 13) % 5) < 2 ? 1 : 0;
    if (z.map[i] > 0 || (z.town && inClearing(tx, ty, 5))) {
      // outdoors the clearing fades into darker ground under the trees
      const clearing = !z.town || inClearing(tx, ty);
      const base = (clearing ? z.theme.floor : z.theme.wild)[shade];
      if (!wild) blit(floorTile(themeKey(z), z.theme, base, Math.floor(noise(tx + 1, ty + 2) * 12)), sx, sy + TH / 2);
      if (clearing) floors.push([tx, ty, sx, sy]);
    } else if (!z.town) {
      // disegna solo i muri che confinano con un pavimento
      let near = false;
      for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = tx + dx, ny = ty + dy;
        if (nx >= 0 && ny >= 0 && nx < z.w && ny < z.h && z.map[ny * z.w + nx] > 0) { near = true; break; }
      }
      if (near) solids.push({ d: tx + ty + 1, f: () => drawWall(tx, ty, z) });
    }
  }

  if (!z.town) { explore(z, p); drawFloorScenery(z, floors); if (z.portal && explored(z, z.portal)) drawStairs(z); }

  if (z.theme.air.rain) drawSplashes(floors);
  // decalcomanie a terra: pericoli, onde, avvisi
  for (const h of z.hazards) {
    if (h.pool) { // it simmers: bubbles in a poison, tongues of flame in a fire
      const fire = h.mine || h.elem === 'fire', c = h.tint ? `rgb(${h.tint})` : fire ? '#ff8a1e' : '#82c832', [sx, sy] = scr(h.x, h.y);
      ctx.fillStyle = c; ctx.globalAlpha = .28; groundEllipse(h.x, h.y, h.r); ctx.fill(); ctx.globalAlpha = .22; groundEllipse(h.x, h.y, h.r * (.66 + .05 * Math.sin(G.t * 4))); ctx.fill();
      for (let i = 0; i < 9; i++) { const q = (G.t * (fire ? 1.6 : .8) + noise(i, 4)) % 1, a = i * 2.4, d = h.r * 40 * Math.sqrt(noise(i, 2)), x = sx + Math.cos(a) * d,
            y = sy + Math.sin(a) * d / 2; ctx.globalAlpha = .8 * (1 - q); ctx.fillStyle = i % 2 ? paler(h.tint ? '#ffffff' : c) : c;
          if (fire) ctx.fillRect(snap(x), snap(y - q * 22), U * (q < .5 ? 2 : 1), U * 2); else { pixelRound(x, y - q * 10, U * (1 + q)); ctx.fill(); } }
      ctx.globalAlpha = 1; glow(h.x, h.y, 6, h.r * 1.6, h.tint ? '#ffffff' : c, .14, .6); continue;
    }
    const col = h.enemy ? '255,70,40' : '255,200,110';
    ctx.fillStyle = `rgba(${col},.14)`; groundEllipse(h.x, h.y, h.r); ctx.fill();
    ctx.strokeStyle = `rgba(${col},.8)`; ctx.lineWidth = U; ctx.stroke(); glow(h.x, h.y, 0, h.r * 1.5, h.enemy ? '#ff4628' : '#ffc86e', .03 + .05 * clamp(1 - h.t / h.delay, 0, 1), .3);
    ctx.fillStyle = `rgba(${col},.28)`; groundEllipse(h.x, h.y, h.r * clamp(1 - h.t / h.delay, 0, 1)); ctx.fill();
  }
  for (const f of z.fx) {
    if (f.light) glow(f.light.x, f.light.y, 14, f.light.r, f.light.c, f.light.p * f.t / f.max, f.t / f.max);
    if (f.type === 'anim') { if (f.ground) f.ground(1 - f.t / f.max); if (f.solid) solids.push({ d: f.at || 1e8, f: () => f.solid(1 - f.t / f.max) }); continue; }
    if (f.type === 'ring') {
      ctx.globalAlpha = f.t / f.max; ctx.strokeStyle = f.color; ctx.lineWidth = U * (f.t > f.max * .5 ? 2 : 1); if (/^#\w{6}$/.test(f.color)) glow(f.x, f.y, 4, f.r * 1.5, f.color, .2 * f.t / f.max, .5);
      groundEllipse(f.x, f.y, f.r * (1 - .6 * f.t / f.max)); ctx.stroke(); ctx.globalAlpha = 1;
    } else if (f.type === 'warn') { ctx.fillStyle = 'rgba(255,70,40,.25)'; groundEllipse(f.x, f.y, f.r); ctx.fill(); }
    else if (f.type === 'arc') {
      const k = 1 - f.t / f.max, head = f.a + 1.25 - Math.min(1, k * 2.2) * 2.5, tail = f.a + 1.25 - clamp(k * 2.2 - .8, 0, 1) * 2.5;
      const at = (q, r) => scr(f.x + Math.cos(q) * r, f.y + Math.sin(q) * r);
      ctx.globalAlpha = clamp(f.t / f.max * 1.6, 0, 1) * .6; const edge = [];
      for (let i = 0; i <= 10; i++) edge.push(at(tail + (head - tail) * i / 10, f.r));
      for (let i = 10; i >= 0; i--) edge.push(at(tail + (head - tail) * i / 10, f.r * (.95 - .4 * i / 10)));
      pixelPoly(edge, f.color); ctx.globalAlpha = 1;
    }
  }
  drawThread();
  for (const d of z.drops) {
    if (!explored(z, d) || goldTaken(d)) continue;
    // just dropped: it flies in an arc from where it came, then bounces once
    const k = clamp((G.t - d.born) / FALL_TIME, 0, 1), air = fallHeight(k);
    const at = k < 1 && d.from ? { x: d.from.x + (d.x - d.from.x) * Math.min(1, k / .7), y: d.from.y + (d.y - d.from.y) * Math.min(1, k / .7) } : d;
    const [sx, gy0] = scr(at.x, at.y), sy = gy0 - air;
    const name = d.type === 'supply' ? d.kind : d.type === 'gold' ? 'coins' : artKey(d.item);
    if (d.type === 'item') { ctx.fillStyle = RARITY_COLOR[d.item.rarity]; ctx.globalAlpha = .3; groundEllipse(at.x, at.y, .45); ctx.fill(); ctx.globalAlpha = 1; }
    if (d.type === 'item' && tierOf(d.item.rarity) >= tierOf('legendary') && k >= 1) { // the rarest stand under a shaft of light
      const c = RARITY_COLOR[d.item.rarity]; ctx.fillStyle = c;
      for (let i = 0; i < 14; i++) { ctx.globalAlpha = .34 * (1 - i / 14) * (.8 + .2 * Math.sin(G.t * 3)); ctx.fillRect(snap(sx - 3 * U), snap(sy - (i + 1) * 3 * U), 6 * U, 3 * U); ctx.fillRect(snap(sx - U), snap(sy - (i + 1) * 3 * U), 2 * U, 3 * U); }
      ctx.globalAlpha = 1; glow(d.x, d.y, 10, 2.2, c, .3); embers(sx, sy, 6, 26, 90, [paler(c), c, c]);
    }
    // drawn finer than the world around, so they keep their detail at about the same size
    const coins = name === 'coins';
    if (coins || air > 0) shadow(at.x, at.y, .34);
    blit(icon(name), sx, sy + 12, { scale: 15.6 / icon(name).width, lift: coins || k < 1 ? 0 : Math.floor(G.t * 2 + d.x) % 2 ? -1 : 0 });
    const glint = (G.t * 1.6 + d.x * 7) % 3; // now and then the gold catches the light
    if (coins && glint < .5) { const gx = sx + (glint < .25 ? -8 : 9), gy = sy + 12 - 22; ctx.fillStyle = '#fff8d0'; ctx.fillRect(snap(gx), snap(gy - U), U / 2, U * 2.5); ctx.fillRect(snap(gx - U), snap(gy), U * 2.5, U / 2); }
  }

  drawHighlight();
  if (z.town) { z.decor.forEach(d => solids.push({ d: d.x + d.y, f: () => drawDecor(d) })); }
  if (!z.town) drawDoors(z, solids);
  if (!z.town) { drawRemains(z, solids); drawNodes(z, solids); }
  for (const o of [z.up, z.out]) if (o && explored(z, o)) drawUpStairs(z, solids, o);
  if (z.wagon) drawWagon(z, solids, z.wagon);
  if (z.portal && z.portal.to === 'next') { if (explored(z, z.portal)) stairPosts(z, solids); }
  else if (z.portal) solids.push(z.portal.to === 'entrance' ? { d: GATE.x + GATE.y, f: () => drawGate(z.portal) } : { d: z.portal.x + z.portal.y, f: () => drawPortal(z.portal) });
  if (z.campPortal && explored(z, z.campPortal)) solids.push({ d: z.campPortal.x + z.campPortal.y, f: () => drawPortal(z.campPortal) });
  z.npcs.forEach(n => explored(z, n) && solids.push({ d: n.x + n.y, f: () => drawNpc(n) }));
  z.mobs.forEach(m => explored(z, m) && solids.push({ d: m.x + m.y, f: () => drawMob(m) }));
  if (G.mode !== 'dead') solids.push({ d: p.x + p.y, f: () => {
    const fade = G.trans && G.trans.fade !== undefined && !G.trans.done ? G.trans.fade : 1; // swallowed by the doorway
    if (fade <= 0 || G.trans?.aboard) return; // aboard the wagon he is under the canvas
    const sink = G.trans && !G.trans.done && G.trans.sink;
    ctx.save();
    if (sink) { // going down the stairs: lower, and cut off where the floor was
      const [, fy] = scr(p.x, p.y);
      ctx.beginPath(); ctx.rect(0, 0, VW, fy + 4); ctx.clip(); ctx.translate(0, sink);
    }
    ctx.globalAlpha = fade; drawPlayer(); ctx.restore(); ctx.globalAlpha = 1;
  } });
  // the other players, when in the same map
  for (const other of matesIn(z)) {
    if (other.down) continue;
    other.x += (other.tx - other.x) * .3; other.y += (other.ty - other.y) * .3;
    solids.push({ d: other.x + other.y, f: () => {
      drawPlayer(other);
      const [ox, oy] = scr(other.x, other.y);
      say(mateName(other.id), ox, oy - 58 - other.id * 3, CLASSES[other.cls].tag);
    } });
  }
  if (G.mode === 'dead') { // the hero goes down on his side
    const q = Math.min(1, (performance.now() - G.fellAt) / 350), [sx, sy] = scr(p.x, p.y), flip = Math.cos(p.face) - Math.sin(p.face) < 0;
    solids.push({ d: p.x + p.y, f: () => { shadow(p.x, p.y, .5); ctx.save(); ctx.translate(sx, sy - 4 * q); ctx.rotate((flip ? 1 : -1) * q * q * 1.5); blit(heroSprite(lookOf(p), false, 0, true), 0, 0, { flip, lift: 2 }); ctx.restore(); } });
  }
  solids.sort((a, b) => a.d - b.d).forEach(s => s.f());

  for (const s of z.shots) {
    const [sx, sy] = scr(s.x, s.y);
    if (!s.arrow && /^#\w{6}$/.test(s.color)) glow(s.x, s.y, 18, 2.2, s.color, .24, .7);
    shotTrail(s, sx, sy);
    const vx = isoX(s.vx, s.vy), vy = isoY(s.vx, s.vy), vl = Math.hypot(vx, vy) || 1;
    if (s.arrow) drawArrowShot(s, sx, sy, vx / vl, vy / vl);
    else if (s.info && s.info.id === 'spark') drawBoltShot(s, sx, sy, vx / vl, vy / vl);
    else {
      // a ball of light with a tail of its own colour
      for (let i = 4; i >= 1; i--) { ctx.globalAlpha = .5 - i * .1; ctx.fillStyle = s.color; pixelRound(sx - vx / vl * i * 7 + Math.sin(G.t * 20 + i) * 2, sy - 18 - vy / vl * i * 7, s.r * (22 - i * 3)); ctx.fill(); }
      ctx.globalAlpha = 1; shadow(s.x, s.y, s.r * .7); ball3(sx, sy - 18, s.r * 22 * (1 + .08 * Math.sin(G.t * 22)), s.color, paler(s.color));
    }
  }
  for (const f of z.fx) {
    if (f.type === 'anim') { if (f.air) f.air(1 - f.t / f.max); }
    else if (f.type === 'dot' || f.type === 'puff') drawParticle(f);
    else if (f.type === 'bolt') {
      const [ax, ay] = scr(f.a.x, f.a.y), [bx, by] = scr(f.b.x, f.b.y);
      const pts = [[ax, ay - 20]];
      for (let i = 1; i < 7; i++) pts.push([ax + (bx - ax) * i / 7 + rand(-11, 11), ay + (by - ay) * i / 7 - 20 + rand(-11, 11)]);
      pts.push([bx, by - 20]);
      glow(f.b.x, f.b.y, 18, 3, '#ffe95c', .35);
      stroke2(pts, 'rgba(255,233,92,.4)', 10); stroke2(pts, '#ffe95c', 4); stroke2(pts, '#ffffff', 1.5);
      for (let i = 0; i < 6; i++) dotAt(bx + rand(-16, 16), by - 20 + rand(-16, 16), '#fff7c0', 2);
    }
  }

  drawAir(z.theme.air, themeKey(z));
  // everyone carries a little light
  for (const o of [p, ...matesIn(z)]) if (!o.down) glow(o.x, o.y, 18, 6.5, '#ffdcae', .07, .95);
  drawLights(z);

  // the corners stay darker
  const g = ctx.createRadialGradient(VW / 2, VH / 2, VH * .22, VW / 2, VH / 2, Math.max(VW, VH) * .65);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  if (p.hurtT > 2.7 || p.life < p.stats.maxLife * .3) {
    ctx.strokeStyle = `rgba(200,20,20,${p.hurtT > 2.7 ? .5 : .3})`; ctx.lineWidth = 18; ctx.strokeRect(0, 0, VW, VH);
  }

  drawFog(z, floors);
  drawLabels();
  drawPrompt();
  for (const t of z.texts) {
    const [sx, sy] = scr(t.x, t.y);
    octx.globalAlpha = clamp(t.t * 2, 0, 1);
    say(t.text, sx, sy - 45 - (1 - t.t) * 34, t.color, `bold ${t.size}px sans-serif`);
    octx.globalAlpha = 1;
  }
  drawDescent();
}

// ---------- Going down a floor ----------
// The dark closes in a circle, a card names the floor you are reaching, then it opens again.
const DESCENT = { close: .4, card: .85, open: .4 };
const walkTime = tr => !tr.from ? 0 : tr.gate.to === 'entrance' ? ENTER.walk : tr.gate.to === 'up' && tr.wagon ? WAGON_WALK : STAIR_WALK;
function startDescent(gate) {
  if (G.trans) return;
  if (window.NO_SCENES) return usePortal(gate); // tests walk through at once
  releaseActions(); stick.x = stick.y = 0;
  G.p.inv_t = 3; G.p.act = null;
  G.trans = { t: 0, gate, done: false, wagon: gate.to === 'up' && toCamp(G.zone, gate) };
  if (gate.to === 'entrance' || gate.to === 'next' || gate.to === 'up') G.trans.from = { x: G.p.x, y: G.p.y };
  sfx('portal');
}
function stepDescent(dt) {
  const tr = G.trans;
  if (!tr) return;
  tr.t += dt;
  if (tr.ride) return stepRide(tr);
  G.p.inv_t = Math.max(G.p.inv_t, 1.5);
  if (tr.from && !tr.done && (tr.gate.to === 'next' ? stepStairWalk(tr) : tr.gate.to === 'up' ? (toCamp(G.zone, tr.gate) ? stepWagonWalk(tr) : stepUpWalk(tr)) : stepGateWalk(tr))) return;
  const t = tr.t - walkTime(tr);
  if (!tr.done && t >= DESCENT.close) {
    tr.done = true;
    usePortal(tr.gate);
    if (G.trans !== tr) return; // the wagon is driving into camp
    if (G.mode !== 'play' || !G.zone || G.zone.town) { G.trans = null; return; }
  }
  if (t >= DESCENT.close + DESCENT.card + DESCENT.open) G.trans = null;
}
function drawDescent() {
  const tr = G.trans;
  $('log').style.visibility = tr ? 'hidden' : ''; // messages wait for the scene to end
  if (!tr) return;
  const { close, card, open } = DESCENT;
  const t = tr.ride ? close + card + tr.t : tr.t - walkTime(tr);
  if (t < 0 || t >= close + card + open) return;
  const k = t < close ? 1 - t / close : t < close + card ? 0 : (t - close - card) / open;
  const [sx, sy] = scr(G.p.x, G.p.y);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#05040a';
  ctx.beginPath(); ctx.rect(0, 0, cv.width, cv.height);
  if (k > 0) ctx.arc(sx * S / U, sy * S / U - 8 * S, k * Math.hypot(cv.width, cv.height), 0, 7);
  ctx.fill('evenodd');
  octx.setTransform(1, 0, 0, 1, 0, 0);
  if (k < .85) octx.clearRect(0, 0, ov.width, ov.height);
  if (k > 0 || !tr.done || !G.zone || G.zone.idx === undefined) return;
  // the card: floor number, place and the three steps towards the guardian
  const W = ov.width, H = ov.height, u = DPR * deskUi, z = G.zone, step = z.idx % BOSS_EVERY;
  octx.textAlign = 'center';
  octx.fillStyle = '#e0b866'; octx.font = `${30 * u}px ${PIXEL}`; octx.fillText(`Piano ${z.idx + 1}`, W / 2, H * .42);
  octx.fillStyle = '#c0b8a8'; octx.font = `${15 * u}px ${PIXEL}`; octx.fillText(z.name, W / 2, H * .42 + 26 * u);
  for (let i = 0; i < BOSS_EVERY; i++) {
    const x = W / 2 + (i - (BOSS_EVERY - 1) / 2) * 56 * u, y = H * .6;
    octx.lineWidth = 3 * u; octx.strokeStyle = '#6a5838';
    if (i < BOSS_EVERY - 1) { octx.beginPath(); octx.moveTo(x + 12 * u, y); octx.lineTo(x + 44 * u, y); octx.stroke(); }
    octx.fillStyle = i < step ? '#6fdc7a' : i === step ? '#e0b866' : '#2a2430';
    octx.beginPath(); octx.arc(x, y, (i === step ? 13 : 10) * u, 0, 7); octx.fill(); octx.stroke();
    octx.fillStyle = i < step || i === step ? '#120c14' : '#b0a8b8'; octx.font = `bold ${12 * u}px ${PIXEL}`;
    if (i >= step && i === BOSS_EVERY - 1) glyphAt(octx, 'skull', x, y, Math.max(1, Math.round(1.4 * u)), octx.fillStyle);
    else octx.fillText(i < step ? '✓' : String(z.idx - step + i + 1), x, y + 4 * u);
  }
}

const RARITY_COLOR = { normal: '#dcdcdc', magic: '#52e06a', rare: '#5aa0ff', epic: '#b97bff', legendary: '#ffd23f', unique: '#ff4b4b' };
const FALL_TIME = .55; // seconds
const fallHeight = k => k >= 1 ? 0 : k < .7 ? Math.sin(Math.PI * k / .7) * 34 + (1 - k / .7) * 14 : Math.sin(Math.PI * (k - .7) / .3) * 8;
function drawLabels() {
  labels = [];
  octx.font = '12px ' + PIXEL; octx.textAlign = 'center';
  for (const d of G.zone.drops) {
    if (d.type !== 'item' && !d.dropped) continue;
    if (!explored(G.zone, d) || G.t - d.born < FALL_TIME) continue; // the name shows once it has landed
    const [sx, sy] = scr(d.x, d.y);
    if (sx < 0 || sx > VW || sy < 0 || sy > VH) continue;
    const text = d.type === 'item' ? d.item.name : SUPPLIES[d.kind].name + (d.n > 1 ? ` ×${d.n}` : ''), color = d.type === 'item' ? RARITY_COLOR[d.item.rarity] : '#8fe0a8';
    const w = octx.measureText(text).width + 12, h = 18;
    let x = sx - w / 2, y = sy - 44, tries = 0;
    while (tries++ < 20 && labels.some(l => x < l.x + l.w && x + w > l.x && y < l.y + l.h && y + h > l.y)) y -= 19;
    const l = { x, y, w, h, d };
    labels.push(l);
    octx.fillStyle = 'rgba(5,5,8,.82)'; octx.fillRect(x, y, w, h);
    octx.strokeStyle = color; octx.lineWidth = d.item && tierOf(d.item.rarity) >= tierOf('legendary') ? 2 : 1; octx.strokeRect(x, y, w, h);
    octx.fillStyle = color; octx.fillText(text, x + w / 2, y + 13);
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
    case 'stairs': // way down: steps
      g.fillStyle = color; g.beginPath(); [[-10, -8], [-3, -8], [-3, -2], [4, -2], [4, 4], [10, 4], [10, 9], [-10, 9]].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); g.stroke(); break;
    case 'upstairs': // way back: steps with an arrow
      g.fillStyle = color; g.beginPath(); [[-10, 9], [-10, 4], [-4, 4], [-4, -1], [2, -1], [2, -6], [10, -6], [10, 9]].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); g.stroke();
      poly(color, [[-6, -10], [-1, -4], [-11, -4]]); break;
    case 'camp': poly('#ffb15c', [[0, -9], [10, 8], [-10, 8]]); poly(dark, [[0, 0], [3.5, 8], [-3.5, 8]]); break; // tent
    case 'shop': disc('#f2c230', 0, 0, 9); g.fillStyle = '#8a5e08'; g.fillRect(-1.8, -5, 3.6, 10); break; // coin
    case 'stash': case 'chest': box('#a26b36', -9, -3, 18, 11); box('#c4853f', -9, -8, 18, 5); box('#ffd76a', -2, -4, 4, 6); break;
    case 'fire': poly('#ff7a1a', [[0, -10], [7, 1], [5, 8], [-5, 8], [-7, 1]]); poly('#ffe27a', [[0, -2], [3, 4], [0, 8], [-3, 4]]); break;
    case 'weapon': poly('#dfe6ee', [[9, -9], [9, -4], [-2, 7], [-5, 4], [4, -7]]); box('#c9a45c', -8, 4, 7, 4); break; // sword
    case 'travel': poly('#a98bff', [[0, -10], [7, 0], [0, 10], [-7, 0]]); break; // crystal
    case 'statue': box('#e8e2d0', -3, -9, 6, 18); box('#e8e2d0', -8, -5, 16, 5); break; // shrine
    case 'event': poly('#58d8c0', [[0, -11], [3, -3], [11, 0], [3, 3], [0, 11], [-3, 3], [-11, 0], [-3, -3]]); break; // four-pointed star
    case 'loot': poly(color, [[0, -8], [8, -2], [0, 9], [-8, -2]]); break; // gem
  }
}

// ---------- Fog of war ----------
// What you have been near stays explored (and saved). The rest of a dungeon floor lies under a veil:
// the place can still be made out, but not what moves or lies in it.
function explore(z, p) {
  const R = 14; // about a whole room
  for (let y = Math.floor(p.y) - R; y <= p.y + R; y++) for (let x = Math.floor(p.x) - R; x <= p.x + R; x++)
    if (x >= 0 && y >= 0 && x < z.w && y < z.h && (x - p.x) ** 2 + (y - p.y) ** 2 < R * R) z.seen[y * z.w + x] = 1;
}
const explored = (z, o) => z.town || !!z.seen[Math.floor(o.y) * z.w + Math.floor(o.x)];
const fog = document.createElement('canvas'), FOG_CELL = 16;
function drawFog(z, floors) {
  if (z.town) return;
  const M = 8, w = Math.ceil(VW / FOG_CELL) + 2 * M, h = Math.ceil(VH / FOG_CELL) + 2 * M; // a margin all round, for the blur to draw from
  if (fog.width !== w || fog.height !== h) { fog.width = w; fog.height = h; }
  const g = fog.getContext('2d');
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.58)'; g.fillRect(0, 0, w, h);
  // cut out the explored floor, with what stands around and above it
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
  g.beginPath();
  for (const [tx, ty, sx, sy] of floors) {
    if (!z.seen[ty * z.w + tx]) continue;
    const a = TW * 1.6, b = TH * 1.6, up = 170; // generous: tall scenery around a room stays in the light
    [[-a, 0], [-a, -up], [0, -up - b], [a, -up], [a, 0], [0, b]].forEach(([dx, dy], i) => g[i ? 'lineTo' : 'moveTo']((sx + dx) / FOG_CELL + M, (sy + dy) / FOG_CELL + M));
    g.closePath();
  }
  g.fill();
  soften(fog, 3);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#05040a'; g.fillRect(0, 0, w, h); // coloured last: blurring would spoil so dark a shade
  ctx.imageSmoothingEnabled = true; // the small canvas stretched gives the edge its softness
  ctx.drawImage(fog, -M * FOG_CELL, -M * FOG_CELL, w * FOG_CELL, h * FOG_CELL);
  ctx.imageSmoothingEnabled = false;
}

// The way down shows on the map only once you have actually got to it (and is then remembered).
const FIND_STAIRS = 8;
function foundStairs(z) {
  const o = z.portal || z.exit, found = G.p.world.stairs || (G.p.world.stairs = {});
  if (o && !found[z.idx] && dist(o, G.p) < FIND_STAIRS) found[z.idx] = true;
  return !!found[z.idx];
}

function drawMinimap(canvas = mm, big = false) {
  if (!canvas) return;
  if (big) return drawBigMap(canvas); // the chart of the Menu, see mapview.js
  canvas.classList.toggle('hidden', !!G.zone.town); // the camp is small: no need of it
  if (G.zone.town) return;
  const z = G.zone, p = G.p, W = canvas.width, H = canvas.height, unit = W / 220;
  const mctx = canvas.getContext('2d');
  explore(z, p);
  mctx.clearRect(0, 0, W, H);
  // small: follows the player; big: the whole floor
  const k = big ? Math.min(W / (z.w + z.h), 2 * H / (z.w + z.h)) * 1.25 : 4.6;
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
  mctx.lineJoin = 'round'; mctx.strokeStyle = '#15110b'; mctx.lineWidth = 7; mctx.stroke(); mctx.strokeStyle = '#f4e6bc'; mctx.lineWidth = 3; mctx.stroke(); mctx.fillStyle = '#b39a68'; mctx.fill();
  const seen = o => z.seen[Math.floor(o.y) * z.w + Math.floor(o.x)];
  // closed doors, as bars across the passage
  mctx.beginPath();
  for (const d of z.doors || []) for (const [tx, ty] of d.tiles) if (!d.open && z.seen[ty * z.w + tx]) { const [a, b] = pt(tx + .5, ty + .5); rhomb(a, b); }
  mctx.fillStyle = '#c98a3c'; mctx.fill();
  const size = big ? W / 360 : 1.35; // icon scale
  const mark = (o, kind, color, scale = 1, angle = 0) => {
    const [a, b] = pt(o.x, o.y);
    mctx.save(); mctx.translate(a, b); mctx.rotate(angle); mctx.scale(size * scale, size * scale);
    mapIcon(mctx, kind, color);
    mctx.restore();
  };
  // facing as seen on the map
  const heading = f => Math.atan2((Math.cos(f) + Math.sin(f)) / 2, Math.cos(f) - Math.sin(f));
  z.drops.forEach(d => { if (d.type === 'item' && tierOf(d.item.rarity) >= tierOf('rare')) mark(d, 'loot', RARITY_COLOR[d.item.rarity], .7); });
  z.mobs.forEach(m => { if (seen(m) && hiding(m)) mark(m, 'chest', null, .9); else if (seen(m) && m.rank !== 'boss') mark(m, 'foe', m.rank === 'rare' ? '#f0de63' : '#ff5b4a', m.rank === 'rare' ? .8 : .55); });
  for (const o of [z.up, z.out]) if (o && seen(o)) mark(o, toCamp(z, o) || !z.idx ? 'camp' : 'upstairs', '#8fe08f');
  if (z.town) mark(z.portal, 'door', '#6fd0ff');
  else if (foundStairs(z)) {
    if (z.portal) mark(z.portal, 'stairs', '#6fd0ff');
    else if (z.exit) mark(z.exit, 'stairs', '#ff7a3a'); // still guarded
  }
  if (z.campPortal && seen(z.campPortal)) mark(z.campPortal, 'camp');
  const KINDS = { vendor: 'shop', stash: 'stash', chest: 'chest', fire: 'fire', travel: 'travel', statue: 'statue', goblin: 'shop' };
  z.npcs.forEach(n => { if (n.event) { if (seen(n)) mark(n, 'event'); } else if (KINDS[n.type] && !n.open && !n.used && seen(n)) mark(n, KINDS[n.type], null, .9); }); // an event room stays on the map
  z.mobs.forEach(m => { if (seen(m) && m.rank === 'boss') mark(m, 'boss', null, 1.25); });
  for (const o of matesIn(z)) mark(o, 'hero', CLASSES[o.cls].tag, .9, heading(o.face));
  mark(p, 'hero', '#fff', .9, heading(p.face));
}
