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
  const P = { is(x, y, s) { const k = (y * w + x) * 4, q = col(s); return d[k] === q[0] && d[k + 1] === q[1] && d[k + 2] === q[2]; },
      set(x, y, s) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h || !s) return; const k = (y * w + x) * 4, q = col(s); d[k] = q[0]; d[k + 1] = q[1]; d[k + 2] = q[2];
          d[k + 3] = 255; },
    dith: (x, y) => B4[(y & 3) * 4 + (x & 3)], pick(pal, v, x, y, amt = .6) { const q = v * (pal.length - 1), i = Math.floor(q), f = q - i, t = .5 + (P.dith(x, y) - .5) * amt; return pal[Math.max(0, Math.min(pal.length - 1, i + (f > t ? 1 : 0)))]; },
    art(rows, pal, x, y, flip) { rows.forEach((r, j) => [...r].forEach((k, i) => { if (pal[k]) P.set(x + (flip ? r.length - 1 - i : i), y + j, pal[k]); })); },
    done() { g.putImageData(im, 0, 0); return c; } };
  return P;
}
// the hero seen from behind, cape in the wind; L is the light that catches his edge
const HERO = ['.......hh.h.......', '......hHHhHhL.....', '.....hHHHHHHL.....', '.....hHhHHHHL.....', '.....hHHHhHHL.....', '......hHHHHL......', '.......hhhL.......', '.....rrRRRrrL.....',
  '....rRRRRRRRrL....', '....rRRrRRRRRL....', '...rRRRrRRRRRrL...', '...rRRrRRRRrRrL...', '..rRRRrRRRRrRrL...', '..rRRrRRRRRrRrLs..', '.rRRRrRRRRRrRr.sS.', '.rRRrRRRRRrRRr.sS.', 'rRRRrRRRRRrRrL..sS',
  'rRRrrRRRRrRRrL..sS', '.rr.rRRRRrRRr....s', '.....rRRrrRrL.....', '......rr.rrL......', '......bb..bL......', '......bb..bL......', '.....BBB..BBB.....'];
const HPAL = { h: '#2a1216', H: '#4a221e', L: '#ffb45e', r: '#3a0c1c', R: '#6e1826', s: '#8a7a88', S: '#f0d8b8', b: '#1a1020', B: '#341a20' };
// the gate in the old wood
function wood(w, h, floor = h) {
  const P = Board(w, h), tall = h > w, cx = Math.round(w * .5), u = tall ? h / 262 : h / 175, gy = Math.round(Math.min(h * (tall ? .71 : .76), floor - 11 * u)), ly = h * .3;
  const AIR = ['#04090f', '#07131b', '#0b2029', '#123138', '#1e4a4a', '#37695d', '#6a9474', '#b2c48e'];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot((x - cx) / u / 1.25, (y - ly) / u * .8), n = fbm(x / 22 / u, y / 14 / u, 1, 4),
        ray = smooth((x - cx - (y + 60) * .42) / 11 / u, 1, 7) * smooth((x - cx - (y + 60) * .42) / 5 / u, 2, 8);
      let v = .95 * Math.exp(-d / 62) + (n - .5) * .24 + (ray > .33 ? .13 * Math.exp(-d / 110) : 0); P.set(x, y, P.pick(AIR, Math.max(0, Math.min(.98, v + .1)), x, y)); }
  // rows of trunks, far and pale to near and black; bark in long strokes, roots that spread
  const trunks = (gap, ww, foot, s, cols, clear) => { for (let i = -Math.ceil(w / gap / u / 2) - 1; i <= w / gap / u / 2 + 1; i++) { const X = cx + (i + .5 + (rnd(i, s) - .5) * .7) * gap * u;
          if (Math.abs(X - cx) < clear * u) continue; const W0 = ww * u * (.7 + rnd(s, i) * .7), lean = (rnd(i, s, 2) - .5) * .12, by = foot + rnd(i, 3, s) * 5 * u;
      for (let y = 0; y < by + 5 * u; y++) { const f = Math.max(0, (y - by + 26 * u) / (26 * u)), hw = W0 * (1 + f * f * f * 1.25) + (fbm(y / 9 / u, i, s, 2) - .5) * 3.5 * u,
            mx = X + (by - y) * lean + (smooth(y / 24 / u, i, s) - .5) * 5 * u; for (let x = Math.round(mx - hw); x <= mx + hw; x++) {
            const e = (x - mx) / hw, toward = X < cx ? e : -e, n = fbm(x / 2.6 / u, y / 17 / u, s + 5, 3); let c = cols[0]; if (toward > .15 && n > .58 - toward * .12) c = cols[1];
            if (toward > .78 && rnd(x, y >> 1, s) > .3) c = cols[2]; P.set(x, y, c); } }
      for (let b = 0; b < 3; b++) { const y0 = (12 + rnd(i, b, s) * 62) * u, dir = rnd(i, b, s + 1) > .5 ? 1 : -1; let x = X + dir * W0 * .8, y = y0;
          for (let k = 0; k < (16 + ww * 2) * u; k++) { x += dir; y -= .25 + rnd(k >> 2, i * 3 + b, s) * .6; const t = Math.max(0, (1 - k / (16 + ww * 2) / u) * ww * .28 * u);
            for (let q = -t; q <= t; q++) P.set(x, y + q, cols[0]); } } } };
  const leaves = (reach, s, cols, size) => { for (let y = 0; y < h * .6; y++) for (let x = 0; x < w; x++) {
          const away = Math.abs(x - cx) / (w / 2), edge = (reach * (.35 + away * away * 1.15)) * u, n = fbm(x / size / u, y / size / u, s, 4);
          if (n > .34 + y / edge * .3) P.set(x, y, n > .62 && rnd(x >> 1, y >> 1, s) > .5 ? cols[1] : cols[0]); } };
  const ground = (y0, s, cols) => { for (let x = 0; x < w; x++) { const y1 = y0 - fbm(x / 20 / u, s, s, 3) * 8 * u;
          for (let y = Math.round(y1); y < h; y++) { const n = fbm(x / 9 / u, y / 2.6 / u, s + 3, 3); P.set(x, y, n > .6 ? cols[1] : cols[0]); } const t = rnd(x, s, 83) * 4 * u;
          for (let k = 0; k < t; k++) P.set(x + (rnd(x, 2, s) - .5) * k, y1 - k, rnd(x, 4, s) > .7 ? cols[1] : cols[0]); } };
  trunks(17, 2.2, gy - 15 * u, 3, ['#1e4a4a', '#2a5a54', '#4a7c68'], 15); ground(gy - 13 * u, 4, ['#1e4a4a', '#2c5c54']); leaves(32, 11, ['#1e4a4a', '#2c5c54'], 9);
  trunks(30, 4.4, gy - 5 * u, 7, ['#0f2a32', '#17393e', '#37695d'], 30); ground(gy - 4 * u, 5, ['#0f2a32', '#17393e']); leaves(40, 23, ['#0f2a32', '#17393e'], 8);
  // the old gate: broken arch of blocks, moss, fire behind it
  const hole = [], gw = 20 * u, gh = 46 * u, base = gy + 3 * u, FIRE = ['#2a1014', '#6a1e1c', '#b8401e', '#f07a26', '#ffbc50', '#fff0b0'];
  const arch = (x, y, k) => { const q = (base - y) / (gh * k); return q < .58 ? Math.abs(x - cx) / (gw * k) : Math.hypot((x - cx) / (gw * k), (q - .58) / .42); };
  for (let y = Math.round(base - gh * 1.5); y < base; y++) for (let x = Math.round(cx - gw * 2); x <= cx + gw * 2; x++) { const a = arch(x, y, 1), dx = Math.abs(x - cx) / u, up = (base - y) / u;
    if (a < 1) { const v = 1.05 - Math.hypot((x - cx) / gw * .8, (y - base + 7 * u) / gh * 1.1), n = fbm(x / 4 / u, y / 7 / u, 31, 3);
        const c = P.pick(FIRE, Math.max(0, Math.min(1, v + (n - .5) * .35)), x, y); P.set(x, y, c); if (x >= 0 && x < w && y >= 0 && y < h) hole.push([x, y, (x - cx) / gw, (base - y) / gh, c]);
        continue; }
    const top = 56 - Math.abs(x - cx) * .04 / u - rnd((x / 5 / u) | 0, 5, 33) * 8; if (dx > 33 - (rnd(1, up / 6 | 0, 34) * 5) || up > top) continue;
    const row = Math.floor(up / 6.5), bx = Math.floor((x / u + (row % 2) * 5) / 10), ix = ((x / u + (row % 2) * 5) % 10 + 10) % 10, iy = up % 6.5, n = rnd(bx, row, 35), ring = a < 1.24; let c = n > .66 ? '#3a4a4c' : n > .3 ? '#2c3a3f' : '#22302f';
    if (ring) c = a < 1.07 ? '#e07a34' : (Math.floor(Math.atan2(y - base + gh * .5, x - cx) * 5) % 2 ? '#4a5654' : '#3c484a'); else if (ix < 1 || iy < 1) c = '#131e22'; else if (iy > 5.4 || (x < cx ? ix > 8.6 : ix < 2)) c = '#56686a';
    if (a < 1.4 && a > 1.07 && rnd(x, y, 36) > .55 + (a - 1.07) * 1.1) c = '#8e4a30'; const ms = fbm(x / 5 / u, y / 4 / u, 37, 3); if (ms > .6 || (up > top - 2.5 && rnd(x, 1, 38) > .25)) c = ms > .68 ? '#6a9444' : '#37602e'; P.set(x, y, c); }
  ground(gy + 1 * u, 6, ['#091a1f', '#10282a']);
  // the light it throws on the path
  for (let y = Math.round(gy - 6 * u); y < h; y++) for (let x = 0; x < w; x++) {
      const q = (y - gy + 5 * u) / u, v = 1.05 - Math.hypot((x - cx) / (17 + q * .95) / u, q / (tall ? 46 : 32)), n = fbm(x / 6 / u, y / 1.8 / u, 41, 3);
      if (v > 0 && v * .95 + (n - .5) * .9 > .28 + P.dith(x, y) * .34) P.set(x, y, v > .72 ? '#d8682a' : v > .46 ? '#8e3e24' : '#4a2a20'); }
  for (const [d, i] of [[1, 0], [2, 1], [3, 2]]) for (let x = Math.round(cx - gw * (.96 + i * .12)); x <= cx + gw * (.96 + i * .12); x++) for (let k = 0; k < 2.5 * u; k++) P.set(x, base - 5 * u + i * 2.5 * u + k, k < 1 ? ['#ffbc50', '#f07a26', '#b8501e'][i] : ['#8e3e24', '#5e2a20', '#3a201c'][i]);
  const hy = Math.round(gy + (tall ? 9 : 5) * u); for (let y = 0; y < 15 * u; y++) for (let x = -6; x <= 6; x++) if (Math.abs(x) < 5 + y * .12 && rnd(x, y, 42) > .12) P.set(cx + x, hy + 4 + y, y < 9 * u ? '#0c1216' : '#0c181c');
  P.art(HERO, { ...HPAL, h: '#1a1014', H: '#2e1a1c', r: '#240c16', R: '#4a1420', L: '#ff9a3c' }, cx - 9, hy - 19);
  // the nearest trees frame it in black; fireflies
  trunks(tall ? 74 : 92, 11, h * 1.02, 15, ['#04090d', '#091519', '#123138'], tall ? 62 : 74); leaves(52, 41, ['#04090d', '#0a181c'], 7);
  for (let x = 0; x < w; x++) { const away = Math.abs(x - cx) / (w / 2), y0 = h * 1.01 - away * away * 20 * u - fbm(x / 10 / u, 3, 51, 3) * 7 * u, t = rnd(x, 7, 83) * 9 * u;
      for (let y = Math.round(y0); y < h; y++) P.set(x, y, '#04090d'); for (let k = 0; k < t; k++) P.set(x + (rnd(x, 2, 52) - .5) * k, y0 - k, '#04090d'); }
  return Object.assign(P.done(), { hole: hole.filter(([x, y, , , c]) => P.is(x, y, c)), fire: [cx, base - 16 * u, 46 * u], wide: 34 * u, high: 76 * u, flies: 26 });
}
return wood;
})();
const SPLASH = { el: null, size: '', made: new Map(), floor: undefined };

function drawSplash() {
  const el = SPLASH.el || (SPLASH.el = $('splash')), on = G.mode === 'menu';
  el.classList.toggle('hidden', !on);
  if (!on) return;
  const box = el.parentElement, W = box.clientWidth, H = box.clientHeight, px = Math.max(2, Math.round(Math.min(W / 190, H / 210)));
  const first = document.querySelector('#screen.home button'); // the picture stays clear of the title's buttons
  if (first) SPLASH.floor = Math.round((first.getBoundingClientRect().top - box.getBoundingClientRect().top) / px);
  const w = Math.ceil(W / px), h = Math.ceil(H / px), size = `${w}x${h}|${SPLASH.floor}`;
  if (!W || !H) return;
  if (size !== SPLASH.size) {
    SPLASH.size = size; el.width = w; el.height = h; el.style.width = w * px + 'px'; el.style.height = h * px + 'px';
    if (!SPLASH.made.has(size)) { if (SPLASH.made.size > 3) SPLASH.made.clear(); SPLASH.made.set(size, SPLASH_ART(w, h, SPLASH.floor)); }
  }
  const art = SPLASH.made.get(size), g = el.getContext('2d'), t = performance.now() / 1000, [fx, fy, fr] = art.fire;
  const dot = (color, x, y, a = 1) => { g.globalAlpha = a; g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
  g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(art, 0, 0); if (typeof RIFT !== 'undefined') RIFT.splash(g, art, t);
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
