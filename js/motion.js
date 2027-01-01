'use strict';
// Shapes, particles and little movements shared by the whole game. Everything here is made of
// whole art pixels, like the sprites: no smooth circles, no thin lines.

// ---------- Shapes ----------
// an oval with stepped edges; only the path, to be filled or stroked
function pixelOval(cx, cy, rx, ry) {
  const n = Math.max(1, Math.round(ry / U)), x = snap(cx), y = snap(cy), half = [];
  for (let i = 0; i < n; i++) half.push(Math.max(1, Math.round(rx / U * Math.sqrt(1 - ((i + .5) / n) ** 2))) * U);
  ctx.beginPath(); ctx.moveTo(x + half[n - 1], y - n * U);
  for (let i = n - 1; i >= 0; i--) { ctx.lineTo(x + half[i], y - (i + 1) * U); ctx.lineTo(x + half[i], y - i * U); }
  for (let i = 0; i < n; i++) { ctx.lineTo(x + half[i], y + i * U); ctx.lineTo(x + half[i], y + (i + 1) * U); }
  for (let i = n - 1; i >= 0; i--) { ctx.lineTo(x - half[i], y + (i + 1) * U); ctx.lineTo(x - half[i], y + i * U); }
  for (let i = 0; i < n; i++) { ctx.lineTo(x - half[i], y - i * U); ctx.lineTo(x - half[i], y - (i + 1) * U); }
  ctx.closePath();
}
const pixelRound = (x, y, r) => pixelOval(x, y, r, r);
const ball3 = (x, y, r, color, core = '#ffffff') => { ctx.fillStyle = color; pixelRound(x, y, r); ctx.fill(); ctx.fillStyle = core; pixelRound(x - r * .15, y - r * .2, r * .5); ctx.fill(); };
// a filled shape, row by row
function pixelPoly(pts, color) {
  const ys = pts.map(p => p[1]), top = Math.floor(Math.min(...ys) / U), end = Math.ceil(Math.max(...ys) / U);
  ctx.fillStyle = color; ctx.beginPath();
  for (let r = top; r < end; r++) {
    const m = (r + .5) * U, xs = [];
    pts.forEach(([x1, y1], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; if ((y1 <= m) !== (y2 <= m)) xs.push(x1 + (m - y1) / (y2 - y1) * (x2 - x1)); });
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i] / U), b = Math.round(xs[i + 1] / U); if (b > a) ctx.rect(a * U, r * U, (b - a) * U, U); }
  }
  ctx.fill();
}
// a line of whole pixels, one or more thick
function pixelLine(pts, color, w) {
  const s = Math.max(1, Math.round(w / U)), off = (s - 1) / 2; let last = '';
  ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) / U));
    for (let k = 0; k <= n; k++) { const x = Math.round((x1 + (x2 - x1) * k / n) / U - off), y = Math.round((y1 + (y2 - y1) * k / n) / U - off), key = x + ',' + y; if (key !== last) ctx.rect(x * U, y * U, s * U, s * U); last = key; }
  }
  ctx.fill();
}

// ---------- Particles ----------
// A speck is thrown up, falls, bounces once and shrinks. Speeds in tiles, height in game units.
const paler = color => /^#[0-9a-f]{6}$/i.test(color) ? '#' + [1, 3, 5].map(i => Math.round(parseInt(color.slice(i, i + 2), 16) * .5 + 127).toString(16).padStart(2, '0')).join('') : color;
function mote(x, y, z, color, push, up, life, size = 2) {
  const a = rand(0, 6.283), v = rand(.3, 1) * push;
  G.zone.fx.push({ type: 'dot', x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rand(.4, 1) * up, color: Math.random() < .3 ? paler(color) : color, size: Math.random() < .55 ? size : 1, t: life * rand(.6, 1), max: life });
}
function burst(x, y, color, n = 8) { for (let i = 0; i < n; i++) mote(x, y, rand(10, 26), color, 2.6, 90, .6); }
// soft dust that swells, rises and thins out
function puff(x, y, color = '#b8a88c', n = 3, size = 1) {
  for (let i = 0; i < n; i++) G.zone.fx.push({ type: 'puff', x: x + rand(-.25, .25) * size, y: y + rand(-.25, .25) * size, z: rand(0, 6), vx: rand(-.6, .6) * size, vy: rand(-.6, .6) * size, color, size, t: rand(.3, .5), max: .5 });
}
function stepParticle(f, dt) {
  f.x += f.vx * dt; f.y += f.vy * dt;
  if (f.type === 'puff') { f.z += 16 * dt; return; }
  f.vz -= 330 * dt; f.z += f.vz * dt;
  if (f.z < 0) { f.z = 0; f.vz *= -.35; f.vx *= .5; f.vy *= .5; }
}
function drawParticle(f) {
  const [sx, sy] = scr(f.x, f.y), k = f.t / f.max;
  ctx.fillStyle = f.color;
  if (f.type === 'puff') { ctx.globalAlpha = .5 * Math.min(1, k * 1.6); pixelRound(sx, sy - f.z, (2 + (1 - k) * 5) * f.size + U); ctx.fill(); ctx.globalAlpha = 1; return; }
  const s = (k > .45 ? f.size : 1) * U;
  ctx.fillRect(snap(sx - s / 2), snap(sy - f.z - s), s, s);
}
// what rises from a flame: derived from the time, nothing to store
function embers(sx, sy, n, wide, high, colors = ['#ffd24a', '#ff8a22', '#d8401a']) {
  for (let i = 0; i < n; i++) {
    const q = (G.t * (.35 + noise(i, 5) * .35) + noise(i, 8)) % 1, x = sx + (noise(i, 3) - .5) * wide + Math.sin(q * 6 + i * 2) * wide * .3 * q;
    ctx.globalAlpha = 1 - q * q; ctx.fillStyle = colors[Math.min(2, Math.floor(q * 3))]; ctx.fillRect(snap(x), snap(sy - q * high), U, U);
  }
  ctx.globalAlpha = 1;
}
function smoke(sx, sy, n, high) {
  for (let i = 0; i < n; i++) { const q = (G.t * .22 + i / n) % 1; ctx.globalAlpha = .2 * Math.sin(q * Math.PI); ctx.fillStyle = '#8a8490'; pixelRound(sx + Math.sin(q * 4 + i) * 8 + q * 12, sy - q * high, 4 + q * 9); ctx.fill(); }
  ctx.globalAlpha = 1;
}

// ---------- Movements ----------
// draws something squashed or stretched from its feet
function squashed(sx, sy, kx, ky, draw) { ctx.save(); ctx.translate(sx, sy); ctx.scale(kx, ky); ctx.translate(-sx, -sy); draw(); ctx.restore(); }
// remembers when something changed on screen, whoever caused it: seconds since `on` became true
// (a large number if it was already so the first time it was seen)
function since(o, name, on) {
  const seen = o.seenOn || (o.seenOn = {});
  if (!on) { seen[name] = Infinity; return 99; }
  if (seen[name] === undefined) seen[name] = -99;
  if (seen[name] === Infinity) seen[name] = G.t;
  return G.t - seen[name];
}
// grows past its size and comes back: 0 to 1 in `time` seconds
const popIn = (t, time = .4) => { const k = clamp(t / time, 0, 1) - 1; return k >= 0 ? 1 : Math.max(.05, 1 + 2.7 * k ** 3 + 1.7 * k ** 2); };
// the top of a tree leans with the wind, a pixel at a time
function swayed(img, x, y) {
  const k = Math.round(Math.sin(G.t * 1.1 + x * .6 + y * .35) * 1.3);
  if (!k) return img;
  const all = img.sways || (img.sways = {});
  if (all[k]) return all[k];
  const c = makeCanvas(img.width, img.height), g = c.getContext('2d'), b = paintedBox(img);
  for (let r = 0; r < img.height; r++) { const up = (b.y1 - r) / (b.y1 - b.y0); g.drawImage(img, 0, r, img.width, 1, up > .7 ? 2 * k : up > .38 ? k : 0, r, img.width, 1); }
  return all[k] = c;
}

// ---------- Falling apart ----------
// A beaten creature flashes, is pressed to the ground and bursts into its own pixels; a guardian
// shakes and smokes for a while first.
function shatter(img, x, y, flip, n, push = 1) {
  const data = img.getContext('2d').getImageData(0, 0, img.width, img.height).data;
  for (let i = 0, tries = 0; i < n && tries < n * 12; tries++) {
    const px = Math.floor(Math.random() * img.width), py = Math.floor(Math.random() * img.height), at = (py * img.width + px) * 4;
    if (data[at + 3] < 200 || data[at] + data[at + 1] + data[at + 2] < 90) continue;
    const side = (px - img.width / 2) * U * (flip ? -1 : 1) / TW; i++; // across the screen is +x -y on the map
    const hex = '#' + [0, 1, 2].map(c => data[at + c].toString(16).padStart(2, '0')).join('');
    mote(x + side, y - side, (img.height - py) * U, hex, 1.6 * push, 80 * push, .75, n > 60 ? 3 : 2);
  }
}
function fallApart(m) {
  const c = Math.cos(m.face), s = Math.sin(m.face), flip = c - s < 0, boss = m.rank === 'boss', img = creatureImage(m, G.t, c + s < -.35), { x, y } = m;
  G.zone.fx.push({ type: 'anim', t: boss ? 1.3 : .16, max: boss ? 1.3 : .16,
    step: boss ? dt => { G.shake = Math.max(G.shake, 2.5); if (Math.random() < dt * 14) puff(x + rand(-1, 1), y + rand(-1, 1), m.color, 2, 1.6); if (Math.random() < dt * 30) mote(x, y, rand(20, 90), m.color, 3, 110, .7); } : null,
    at: x + y,
    solid: k => {
      const [sx, sy] = scr(x, y), white = boss ? Math.floor(k * k * 16) % 2 : true, sh = boss ? Math.round(Math.sin(G.t * 60)) * U : 0;
      shadow(x, y, m.r * (boss ? 1 : 1 - k * .4)); glow(x, y, 20, boss ? 3 + k * 3 : 1.6, m.color, boss ? .1 + k * .3 : .15, 0);
      const kx = boss ? 1 + k * k * .12 : 1 + k * .3, ky = boss ? 1 - k * k * .1 : 1 - k * .45;
      squashed(sx, sy, kx, ky, () => blit(white ? tinted(img, '#ffffff', .85) : img, sx + sh, sy, { flip, lift: 2 }));
    },
    end: () => { shatter(img, x, y, flip, boss ? 110 : m.rank === 'rare' ? 34 : 20, boss ? 2 : 1); puff(x, y, '#c8bca8', boss ? 12 : 3, boss ? 2.4 : 1); if (boss) { G.shake = 7; ring(x, y, 4, paler(m.color), .5); sfx('boom'); } },
  });
}
