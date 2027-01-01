'use strict';
// The pictures behind the first screens. Built at low resolution out of layers, as pixel artists do:
// few tones to a layer, ragged edges, dithered seams, and a small figure that gives the scale.
const SPLASH_ART = (() => {
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const rnd = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s + 11, 2147483647 / 7 | 0); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (x, y, s) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return (rnd(a, b, s) * (1 - p) + rnd(a + 1, b, s) * p) * (1 - q) + (rnd(a, b + 1, s) * (1 - p) + rnd(a + 1, b + 1, s) * p) * q; };
const fbm = (x, y, s = 0, n = 4) => { let v = 0, k = .5, t = 0; for (let i = 0; i < n; i++) { v += smooth(x, y, s + i * 7) * k; t += k; x *= 2.03; y *= 2.03; k *= .5; } return v / t; };
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
function Board(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, z = {};
  const col = s => z[s] || (z[s] = hx(s));
  const P = { set(x, y, s) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h || !s) return; const k = (y * w + x) * 4, q = col(s); d[k] = q[0]; d[k + 1] = q[1]; d[k + 2] = q[2]; d[k + 3] = 255; },
    dith: (x, y) => B4[(y & 3) * 4 + (x & 3)], pick(pal, v, x, y, amt = .6) { const q = v * (pal.length - 1), i = Math.floor(q), f = q - i, t = .5 + (P.dith(x, y) - .5) * amt; return pal[Math.max(0, Math.min(pal.length - 1, i + (f > t ? 1 : 0)))]; },
    art(rows, pal, x, y, flip) { rows.forEach((r, j) => [...r].forEach((k, i) => { if (pal[k]) P.set(x + (flip ? r.length - 1 - i : i), y + j, pal[k]); })); },
    done() { g.putImageData(im, 0, 0); return c; } };
  return P;
}
// the hero seen from behind, cape in the wind; L is the light that catches his edge
const HERO = ['.......hh.h.......', '......hHHhHhL.....', '.....hHHHHHHL.....', '.....hHhHHHHL.....', '.....hHHHhHHL.....', '......hHHHHL......', '.......hhhL.......', '.....rrRRRrrL.....', '....rRRRRRRRrL....', '....rRRrRRRRRL....', '...rRRRrRRRRRrL...', '...rRRrRRRRrRrL...', '..rRRRrRRRRrRrL...', '..rRRrRRRRRrRrLs..', '.rRRRrRRRRRrRr.sS.', '.rRRrRRRRRrRRr.sS.', 'rRRRrRRRRRrRrL..sS', 'rRRrrRRRRrRRrL..sS', '.rr.rRRRRrRRr....s', '.....rRRrrRrL.....', '......rr.rrL......', '......bb..bL......', '......bb..bL......', '.....BBB..BBB.....'];
const HPAL = { h: '#2a1216', H: '#4a221e', L: '#ffb45e', r: '#3a0c1c', R: '#6e1826', s: '#8a7a88', S: '#f0d8b8', b: '#1a1020', B: '#341a20' };
function deadTree(P, x, y, len, a, cols, s, thick) { // branches that fork and crook
  const grow = (x, y, a, l, t, n) => { for (let i = 0; i < l; i++) { a += (rnd(i, n, s) - .5) * .34; x += Math.cos(a); y += Math.sin(a); const r = Math.max(0, t * (1 - i / l * .45)); for (let k = -Math.floor(r); k <= Math.floor(r); k++) { P.set(x + k, y, k === Math.floor(r) && r >= 1 && rnd(i, n, 3) > .3 ? cols[1] : cols[0]); } if (n < 6 && i > l * .28 && rnd(i, n * 7, s) > .9 - n * .012) grow(x, y, a + (rnd(i, n, 9) > .5 ? 1 : -1) * (.5 + rnd(i, n, 5) * .5), l * (.42 + rnd(i, n, 4) * .2), t * .5, n + 1 + i % 3); } if (n < 6 && l > 7) { grow(x, y, a - .45, l * .55, t * .5, n + 1); grow(x, y, a + .5, l * .5, t * .5, n + 2); } };
  grow(x, y, a, len, thick, 0);
}
// the hill under the ash moon
function moon(w, h, floor = h) {
  const P = Board(w, h), tall = h > w, cx = Math.round(w * .5), u = tall ? h / 262 : h / 175, up = Math.max(0, Math.round(h * (tall ? .735 : .86) + 4 * u - floor)), my = Math.round(h * (tall ? .4 : .45) - up * .7), mr = Math.round((tall ? 41 : 40) * u);
  const SKY = ['#06050f', '#0a0818', '#130b22', '#220e2e', '#3a1236', '#5c1a38', '#8a2a36', '#bc4a34', '#e47c3e'], MOON = ['#d8703c', '#f09a4c', '#ffc468', '#ffe29a', '#fff4cc'];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x - cx) / u, dy = (y - my) / u * 1.15, d = Math.hypot(dx, dy), wx = fbm(x / 34 / u, y / 15 / u, 5, 3), n = fbm(x / 26 / u + wx * 2.4, y / 8 / u + wx * 1.6, 1, 5);
    const lit = Math.exp(-Math.max(0, d - 36) / 46); let v = .05 + lit * .72 + (n - .5) * (.38 + lit * .75) - Math.max(0, 1 - y / h * 4) * .08;
    let c = P.pick(SKY, Math.max(0, Math.min(1, v)), x, y);
    if (Math.hypot(x - cx, y - my) < mr + .3) { // the moon: seas and craters, and clouds that cross it
      const q = fbm(x / 9 / u + 3, y / 9 / u, 21, 4), edge = Math.hypot(x - cx + 6 * u, y - my + 8 * u) / mr; c = P.pick(MOON, Math.max(0, Math.min(1, 1.12 - edge * .55 - (q > .54 ? .3 : 0) - (q > .62 ? .14 : 0))), x, y, .5);
      const band = fbm(x / 30 / u + wx * 2, y / 4.5 / u, 33, 4) + (y - my) / mr * .2; if (band > .66) c = P.pick(['#bc4a34', '#8a2a36', '#5c1a38'], Math.min(1, (band - .66) * 6), x, y); }
    P.set(x, y, c); }
  for (let i = 0; i < w * h / 480; i++) { const x = rnd(i, 1, 77) * w, y = rnd(1, i, 77) * h * .3; if (Math.abs(x - cx) > mr * 1.3 || y < h * .08) P.set(x, y, rnd(i, 2) > .8 ? '#d8b8b0' : '#5a4258'); }
  // three ridges, each darker; the side towards the moon catches light in broken clusters; mist at their feet
  const ridge = (base, amp, step, seed, cols, mist, sharp) => { const H = []; for (let x = -1; x <= w; x++) { const t = x / step / u, i = Math.floor(t); let v = 0; for (let k = i - 1; k <= i + 2; k++) { const px = k + rnd(k, seed) * .8, ph = .35 + rnd(seed, k) * .65; v = Math.max(v, ph - Math.abs(t - px) * sharp * (.8 + rnd(k, seed, 4) * .5)); } const away = Math.min(1, Math.abs(x - cx) / (w * .36)); H.push(base - amp * u * (v * (.35 + .75 * away) + (fbm(x / 7 / u, seed, 3, 3) - .5) * .28)); }
    for (let x = 0; x < w; x++) { const top = Math.round(H[x + 1]), slope = H[x] - H[x + 2] ; for (let y = top; y < h; y++) { const dep = (y - top) / u, facing = (x < cx ? 1 : -1) * slope, n = fbm(x / 5 / u + y / 9 / u, y / 11 / u - x / 14 / u, seed + 40, 3); let c = cols[0]; if (dep < 2 && facing < .6 && rnd(x, y, seed) > .25) c = cols[2]; else if (n + (facing < 0 ? .1 : -.06) - dep / 130 > .56) c = cols[1]; const m = (y - (base - amp * u * .1)) / (16 * u); if (m > 0 && Math.min(.8, m) > P.dith(x, y)) c = mist; P.set(x, y, c); } } return H; };
  const hz = h * (tall ? .6 : .68) - up * .8;
  ridge(hz, 62, 17, 3, ['#4a1634', '#64203a', '#a03a38'], '#5c1a38', 1.1);
  const mid = ridge(hz + 9 * u, 50, 24, 9, ['#260e2a', '#3a1432', '#74283a'], '#3a1236', 1.3);
  // a ruined keep on the ridge, a light still on
  const keep = (x, y, hh, ww, s) => { for (let i = 0; i < ww; i++) { const cut = Math.round(rnd(i >> 1, s) * 5 + (i % 4 < 2 ? 0 : 2)); for (let j = cut; j < hh + 14; j++) P.set(x + i, y - hh + j, i > ww - 2 && x < cx || i < 1 && x > cx ? '#74283a' : rnd(x + i >> 1, j >> 1, s) > .84 ? '#3a1432' : '#1e0b24'); } };
  for (const [fx, hh, ww, s] of [[.13, 34, 9, 1], [.16, 22, 15, 2], [.215, 27, 6, 3], [.845, 24, 8, 4], [.875, 38, 7, 5]]) { const x = Math.round(w * fx), y = Math.round(mid[x + 1]) + 6; keep(x, y, Math.round(hh * u), Math.round(ww * u), s); if (s !== 2) { const q = Math.round(ww * u / 2), yy = y - Math.round(hh * u * .62); P.set(x + q, yy, '#ffb84a'); P.set(x + q, yy + 1, '#e87a2c'); } }
  // pines: a ragged mass, trunk by trunk
  const pines = (base, hh, gap, s, cols) => { for (let i = -1; i < w / gap / u + 1; i++) { const x = (i + rnd(i, s) * .8) * gap * u, t = hh * u * (.55 + rnd(s, i) * .7) * (.72 + .5 * Math.min(1, Math.abs(x - cx) / (w * .35))), top = base - t; for (let y = top; y < base + 30 * u; y++) { const q = (y - top) / t, saw = ((y - top) / u % 5) / 5, ww = Math.min(1, q) * t * .27 * (.5 + saw * .62); for (let k = -Math.ceil(ww); k <= ww; k++) if (Math.abs(k) < ww - rnd(x + k, y, s) * 2.2 || Math.abs(k) < .6) P.set(x + k, y, (x < cx ? k > ww * .35 : k < -ww * .35) && rnd(x + k, y, s + 2) > .55 && saw > .45 ? cols[1] : cols[0]); } } for (let y = Math.round(base); y < h; y++) for (let x = 0; x < w; x++) P.set(x, y, cols[0]); };
  pines(hz + 24 * u, 27, 7, 13, ['#180a20', '#3e1630']); pines(hz + 40 * u, 40, 13, 17, ['#0e0716', '#2a1026']);
  // the cliff where he stands, and under it the way down, still burning
  const top = Math.round(my + mr * .72), half = y => (7 + Math.pow(Math.max(0, y - top) / u, .8) * (tall ? .8 : 1.15) + (fbm(y / 6 / u, 2, 61, 3) - .5) * 13) * u, cave = Math.round(h * (tall ? .735 : .86)) - up, cw = 11 * u, chh = 21 * u;
  for (let y = top; y < h; y++) { const l = cx - half(y) - (rnd(1, y >> 1, 62) * 2), r = cx + half(y) * 1.12 + (fbm(y / 7 / u, 9, 67, 3) - .5) * 15 * u + rnd(2, y >> 1, 63) * 2;
    for (let x = Math.round(l); x <= r; x++) { const e = Math.min(x - l, r - x) / u, dep = (y - top) / u, n = fbm(x / 6 / u, y / 12 / u + fbm(x / 9 / u, y / 30 / u, 3, 2) * 2, 71, 4), c0 = Math.hypot((x - cx) / cw, (y - cave) / chh * (y > cave ? 2.6 : 1)); const fire = Math.max(0, 1.5 - c0 * .46);
      let c = '#0b0612'; if (n > .55) c = '#1a0c1e'; if (n > .63) c = '#2c1226'; if ((e < 2.2 && rnd(x, y, 64) > .3) || (dep < 2 && rnd(x, y, 65) > .2)) c = dep < 46 ? '#a84434' : '#5a1e30'; else if (e < 5 && n > .5) c = '#4a1a2c';
      if (fire > 0 && n + fire * .3 > .66 + P.dith(x, y) * .16) c = fire > .78 ? '#c8502c' : fire > .48 ? '#7e2a2a' : '#45182a'; P.set(x, y, c); } }
  for (let y = Math.round(cave - chh); y < cave + 2 * u; y++) { const q = (cave - y) / chh, hw = cw * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, q), 2.6))) + (rnd(y >> 1, 4, 66) - .5) * 3; for (let x = Math.round(cx - hw); x <= cx + hw; x++) { const v = 1 - Math.hypot((x - cx) / cw, (y - cave) / chh * .9), n = fbm(x / 3 / u, y / 5 / u, 91, 2); P.set(x, y, P.pick(['#30101e', '#7a2222', '#d4501e', '#ff8e2c', '#ffcf62', '#fff2b4'], Math.max(0, Math.min(1, v * 1.15 + (n - .5) * .3)), x, y)); } }
  for (let i = 0; i < 5; i++) for (let x = Math.round(cx - cw * (.7 + i * .17)); x <= cx + cw * (.7 + i * .17); x++) { const y = cave + Math.round((i * 2.6 - 3) * u); for (let k = 0; k < 2.6 * u; k++) P.set(x, y + k, k < 1 ? ['#ffb04a', '#e8782e', '#b84a2a', '#7c2c2a', '#4a1a28'][i] : ['#7a2c20', '#5a1e20', '#3e1620', '#28101c', '#180a18'][i]); }
  // foreground: ground, grass, a bare tree each side
  for (let x = 0; x < w; x++) { const away = Math.abs(x - cx) / (w / 2), y0 = h * (tall ? .87 : .955) - Math.pow(away, 2) * (tall ? 42 : 30) * u - fbm(x / 13 / u, 5, 81, 3) * 9 * u; for (let y = Math.round(y0); y < h; y++) P.set(x, y, rnd(x >> 1, y, 82) > .93 ? '#160a18' : '#06040c'); const t = rnd(x, 1, 83) * 6 * u; for (let k = 0; k < t; k++) P.set(x + (rnd(x, 2, 84) - .5) * k * .8, y0 - k, k > t - 2 && rnd(x, 3) > .6 ? '#4a1a2c' : '#06040c'); }
  deadTree(P, w * (tall ? -.02 : .055), h * (tall ? .78 : .86), (tall ? 46 : 58) * u, -1.35, ['#06040c', '#4e1a2c'], 5, 4 * u); deadTree(P, w * (tall ? 1.02 : .955), h * (tall ? .82 : .88), 46 * u, -1.85, ['#06040c', '#3e1528'], 8, 3.2 * u);
  for (const [bx, by] of [[-58, -20], [-50, -25], [-66, -27], [50, -30], [59, -25]]) { const x = cx + bx * u, y = my + by * u; for (const [a, b] of [[-3, -1], [-2, -2], [-1, -1], [0, 0], [1, -1], [2, -2], [3, -1]]) P.set(x + a, y + b, '#12081a'); }
  P.art(HERO, HPAL, cx - 9, top - 22);
  return Object.assign(P.done(), { fire: [cx, cave - 7 * u, 30 * u], wide: 24 * u, high: 100 * u });
}
// the gate in the old wood
function wood(w, h, floor = h) {
  const P = Board(w, h), tall = h > w, cx = Math.round(w * .5), u = tall ? h / 262 : h / 175, gy = Math.round(Math.min(h * (tall ? .71 : .76), floor - 11 * u)), ly = h * .3;
  const AIR = ['#04090f', '#07131b', '#0b2029', '#123138', '#1e4a4a', '#37695d', '#6a9474', '#b2c48e'];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot((x - cx) / u / 1.25, (y - ly) / u * .8), n = fbm(x / 22 / u, y / 14 / u, 1, 4), ray = smooth((x - cx - (y + 60) * .42) / 11 / u, 1, 7) * smooth((x - cx - (y + 60) * .42) / 5 / u, 2, 8); let v = .95 * Math.exp(-d / 62) + (n - .5) * .24 + (ray > .33 ? .13 * Math.exp(-d / 110) : 0); P.set(x, y, P.pick(AIR, Math.max(0, Math.min(.98, v + .1)), x, y)); }
  // rows of trunks, far and pale to near and black; bark in long strokes, roots that spread
  const trunks = (gap, ww, foot, s, cols, clear) => { for (let i = -Math.ceil(w / gap / u / 2) - 1; i <= w / gap / u / 2 + 1; i++) { const X = cx + (i + .5 + (rnd(i, s) - .5) * .7) * gap * u; if (Math.abs(X - cx) < clear * u) continue; const W0 = ww * u * (.7 + rnd(s, i) * .7), lean = (rnd(i, s, 2) - .5) * .12, by = foot + rnd(i, 3, s) * 5 * u;
      for (let y = 0; y < by + 5 * u; y++) { const f = Math.max(0, (y - by + 26 * u) / (26 * u)), hw = W0 * (1 + f * f * f * 1.25) + (fbm(y / 9 / u, i, s, 2) - .5) * 3.5 * u, mx = X + (by - y) * lean + (smooth(y / 24 / u, i, s) - .5) * 5 * u; for (let x = Math.round(mx - hw); x <= mx + hw; x++) { const e = (x - mx) / hw, toward = X < cx ? e : -e, n = fbm(x / 2.6 / u, y / 17 / u, s + 5, 3); let c = cols[0]; if (toward > .15 && n > .58 - toward * .12) c = cols[1]; if (toward > .78 && rnd(x, y >> 1, s) > .3) c = cols[2]; P.set(x, y, c); } }
      for (let b = 0; b < 3; b++) { const y0 = (12 + rnd(i, b, s) * 62) * u, dir = rnd(i, b, s + 1) > .5 ? 1 : -1; let x = X + dir * W0 * .8, y = y0; for (let k = 0; k < (16 + ww * 2) * u; k++) { x += dir; y -= .25 + rnd(k >> 2, i * 3 + b, s) * .6; const t = Math.max(0, (1 - k / (16 + ww * 2) / u) * ww * .28 * u); for (let q = -t; q <= t; q++) P.set(x, y + q, cols[0]); } } } };
  const leaves = (reach, s, cols, size) => { for (let y = 0; y < h * .6; y++) for (let x = 0; x < w; x++) { const away = Math.abs(x - cx) / (w / 2), edge = (reach * (.35 + away * away * 1.15)) * u, n = fbm(x / size / u, y / size / u, s, 4); if (n > .34 + y / edge * .3) P.set(x, y, n > .62 && rnd(x >> 1, y >> 1, s) > .5 ? cols[1] : cols[0]); } };
  const ground = (y0, s, cols) => { for (let x = 0; x < w; x++) { const y1 = y0 - fbm(x / 20 / u, s, s, 3) * 8 * u; for (let y = Math.round(y1); y < h; y++) { const n = fbm(x / 9 / u, y / 2.6 / u, s + 3, 3); P.set(x, y, n > .6 ? cols[1] : cols[0]); } const t = rnd(x, s, 83) * 4 * u; for (let k = 0; k < t; k++) P.set(x + (rnd(x, 2, s) - .5) * k, y1 - k, rnd(x, 4, s) > .7 ? cols[1] : cols[0]); } };
  trunks(17, 2.2, gy - 15 * u, 3, ['#1e4a4a', '#2a5a54', '#4a7c68'], 15); ground(gy - 13 * u, 4, ['#1e4a4a', '#2c5c54']); leaves(32, 11, ['#1e4a4a', '#2c5c54'], 9);
  trunks(30, 4.4, gy - 5 * u, 7, ['#0f2a32', '#17393e', '#37695d'], 30); ground(gy - 4 * u, 5, ['#0f2a32', '#17393e']); leaves(40, 23, ['#0f2a32', '#17393e'], 8);
  // the old gate: broken arch of blocks, moss, fire behind it
  const gw = 20 * u, gh = 46 * u, base = gy + 3 * u, FIRE = ['#2a1014', '#6a1e1c', '#b8401e', '#f07a26', '#ffbc50', '#fff0b0'];
  const arch = (x, y, k) => { const q = (base - y) / (gh * k); return q < .58 ? Math.abs(x - cx) / (gw * k) : Math.hypot((x - cx) / (gw * k), (q - .58) / .42); };
  for (let y = Math.round(base - gh * 1.5); y < base; y++) for (let x = Math.round(cx - gw * 2); x <= cx + gw * 2; x++) { const a = arch(x, y, 1), dx = Math.abs(x - cx) / u, up = (base - y) / u;
    if (a < 1) { const v = 1.05 - Math.hypot((x - cx) / gw * .8, (y - base + 7 * u) / gh * 1.1), n = fbm(x / 4 / u, y / 7 / u, 31, 3); P.set(x, y, P.pick(FIRE, Math.max(0, Math.min(1, v + (n - .5) * .35)), x, y)); continue; }
    const top = 56 - Math.abs(x - cx) * .04 / u - rnd((x / 5 / u) | 0, 5, 33) * 8; if (dx > 33 - (rnd(1, up / 6 | 0, 34) * 5) || up > top) continue;
    const row = Math.floor(up / 6.5), bx = Math.floor((x / u + (row % 2) * 5) / 10), ix = ((x / u + (row % 2) * 5) % 10 + 10) % 10, iy = up % 6.5, n = rnd(bx, row, 35), ring = a < 1.24; let c = n > .66 ? '#3a4a4c' : n > .3 ? '#2c3a3f' : '#22302f';
    if (ring) c = a < 1.07 ? '#e07a34' : (Math.floor(Math.atan2(y - base + gh * .5, x - cx) * 5) % 2 ? '#4a5654' : '#3c484a'); else if (ix < 1 || iy < 1) c = '#131e22'; else if (iy > 5.4 || (x < cx ? ix > 8.6 : ix < 2)) c = '#56686a';
    if (a < 1.4 && a > 1.07 && rnd(x, y, 36) > .55 + (a - 1.07) * 1.1) c = '#8e4a30'; const ms = fbm(x / 5 / u, y / 4 / u, 37, 3); if (ms > .6 || (up > top - 2.5 && rnd(x, 1, 38) > .25)) c = ms > .68 ? '#6a9444' : '#37602e'; P.set(x, y, c); }
  ground(gy + 1 * u, 6, ['#091a1f', '#10282a']);
  // the light it throws on the path
  for (let y = Math.round(gy - 6 * u); y < h; y++) for (let x = 0; x < w; x++) { const q = (y - gy + 5 * u) / u, v = 1.05 - Math.hypot((x - cx) / (17 + q * .95) / u, q / (tall ? 46 : 32)), n = fbm(x / 6 / u, y / 1.8 / u, 41, 3); if (v > 0 && v * .95 + (n - .5) * .9 > .28 + P.dith(x, y) * .34) P.set(x, y, v > .72 ? '#d8682a' : v > .46 ? '#8e3e24' : '#4a2a20'); }
  for (const [d, i] of [[1, 0], [2, 1], [3, 2]]) for (let x = Math.round(cx - gw * (.96 + i * .12)); x <= cx + gw * (.96 + i * .12); x++) for (let k = 0; k < 2.5 * u; k++) P.set(x, base - 5 * u + i * 2.5 * u + k, k < 1 ? ['#ffbc50', '#f07a26', '#b8501e'][i] : ['#8e3e24', '#5e2a20', '#3a201c'][i]);
  const hy = Math.round(gy + (tall ? 9 : 5) * u); for (let y = 0; y < 15 * u; y++) for (let x = -6; x <= 6; x++) if (Math.abs(x) < 5 + y * .12 && rnd(x, y, 42) > .12) P.set(cx + x, hy + 4 + y, y < 9 * u ? '#0c1216' : '#0c181c');
  P.art(HERO, { ...HPAL, h: '#1a1014', H: '#2e1a1c', r: '#240c16', R: '#4a1420', L: '#ff9a3c' }, cx - 9, hy - 19);
  // the nearest trees frame it in black; fireflies
  trunks(tall ? 74 : 92, 11, h * 1.02, 15, ['#04090d', '#091519', '#123138'], tall ? 62 : 74); leaves(52, 41, ['#04090d', '#0a181c'], 7);
  for (let x = 0; x < w; x++) { const away = Math.abs(x - cx) / (w / 2), y0 = h * 1.01 - away * away * 20 * u - fbm(x / 10 / u, 3, 51, 3) * 7 * u, t = rnd(x, 7, 83) * 9 * u; for (let y = Math.round(y0); y < h; y++) P.set(x, y, '#04090d'); for (let k = 0; k < t; k++) P.set(x + (rnd(x, 2, 52) - .5) * k, y0 - k, '#04090d'); }
  return Object.assign(P.done(), { fire: [cx, base - 16 * u, 46 * u], wide: 34 * u, high: 76 * u, flies: 26 });
}
return { wood, moon };
})();
const SPLASH = { el: null, size: '', made: new Map(), scene: 'wood', floor: undefined };

function drawSplash() {
  const el = SPLASH.el || (SPLASH.el = $('splash')), on = G.mode === 'menu';
  el.classList.toggle('hidden', !on);
  if (!on) return;
  const box = el.parentElement, W = box.clientWidth, H = box.clientHeight, px = Math.max(2, Math.round(Math.min(W / 190, H / 210)));
  const first = document.querySelector('#screen.home button'); // the picture stays clear of the title's buttons
  if (first) SPLASH.floor = Math.round((first.getBoundingClientRect().top - box.getBoundingClientRect().top) / px);
  const w = Math.ceil(W / px), h = Math.ceil(H / px), size = `${SPLASH.scene}|${w}x${h}|${SPLASH.floor}`;
  if (!W || !H) return;
  if (size !== SPLASH.size) {
    SPLASH.size = size; el.width = w; el.height = h; el.style.width = w * px + 'px'; el.style.height = h * px + 'px';
    if (!SPLASH.made.has(size)) { if (SPLASH.made.size > 3) SPLASH.made.clear(); SPLASH.made.set(size, SPLASH_ART[SPLASH.scene](w, h, SPLASH.floor)); }
  }
  const art = SPLASH.made.get(size), g = el.getContext('2d'), t = performance.now() / 1000, [fx, fy, fr] = art.fire;
  const dot = (color, x, y, a = 1) => { g.globalAlpha = a; g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
  g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(art, 0, 0);
  // the fire breathes
  const beat = .5 + .22 * Math.sin(t * 7.3) + .16 * Math.sin(t * 12.7 + 1) + .12 * Math.sin(t * 2.1);
  g.globalCompositeOperation = 'lighter';
  const halo = g.createRadialGradient(fx, fy, 0, fx, fy, fr); halo.addColorStop(0, `rgba(255,130,40,${.1 + .2 * beat})`); halo.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = halo; g.fillRect(fx - fr, fy - fr, fr * 2, fr * 2);
  g.globalCompositeOperation = 'source-over';
  // sparks go up, ash comes down, and in the wood the fireflies wander
  for (let i = 0; i < 26; i++) { const q = (t * (.1 + noise(i, 5) * .1) + noise(i, 1)) % 1; dot(q < .3 ? '#ffe08a' : q < .6 ? '#ff9a3a' : '#b8401e', fx + (noise(i, 2) - .5) * art.wide * (1 + q * 1.6) + Math.sin(t * 1.6 + i) * 4 * q, fy - q * art.high, 1 - q * q); }
  for (let i = 0; i < w / 9; i++) { const q = (t * (.018 + noise(i, 71) * .025) + noise(71, i)) % 1; dot(i % 4 ? '#8d8896' : '#d8c8b8', (noise(i, 72) * w + Math.sin(t * .7 + i) * 6 + q * 24) % w, q * h, .4); }
  for (let i = 0; i < (art.flies || 0); i++) {
    const k = Math.sin(t * 1.5 + i * 1.9); if (k < -.1) continue;
    const x = noise(i, 81) * w + Math.sin(t * .5 + i) * 9, y = h * .4 + noise(81, i) * h * .42 + Math.cos(t * .8 + i * 2) * 5;
    dot('#eef89a', x, y, Math.min(1, k + .3)); if (k > .6 && i % 2) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot('#9ab858', x + a, y + b, .6);
  }
  g.globalAlpha = 1;
}
