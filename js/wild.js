'use strict';
// The look of the title picture, carried into the world: few tones to a layer, ragged edges,
// dithered seams, cold shade against warm light. Everything here is built pixel by pixel.
const WILD = (() => {
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), dith = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const rnd = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s + 11, 306783378); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  // one sheet of clouds, 256 x 256, that repeats: reading it costs nothing
  const SHEET = new Float32Array(65536);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    let v = 0, t = 0;
    for (let o = 0, n = 32, k = .5; o < 4; o++, n *= 2, k *= .5) { const X = x * n / 256, Y = y * n / 256, a = Math.floor(X), b = Math.floor(Y), u = X - a, w = Y - b, p = u * u * (3 - 2 * u),
          q = w * w * (3 - 2 * w), L = (i, j) => rnd((a + i) % n, (b + j) % n, o * 7); v += ((L(0, 0) * (1 - p) + L(1, 0) * p) * (1 - q) + (L(0, 1) * (1 - p) + L(1, 1) * p) * q) * k; t += k; }
    SHEET[y * 256 + x] = Math.max(0, Math.min(1, (v / t - .5) * 1.7 + .5));
  }
  const N = (x, y, s = 0) => { x += s * 37.3; y += s * 71.9; const a = Math.floor(x), b = Math.floor(y), u = x - a, w = y - b, g = (i, j) => SHEET[((b + j) & 255) * 256 + ((a + i) & 255)]; return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - w) + (g(0, 1) * (1 - u) + g(1, 1) * u) * w; };
  const inks = {}, ink = s => inks[s] || (inks[s] = (255 << 24 | parseInt(s.slice(5, 7), 16) << 16 | parseInt(s.slice(3, 5), 16) << 8 | parseInt(s.slice(1, 3), 16)) >>> 0);
  const pick = (pal, v, x, y, amt = .7) => { const q = Math.max(0, Math.min(.999, v)) * (pal.length - 1), i = Math.floor(q); return pal[i + (q - i > .5 + (dith(x, y) - .5) * amt ? 1 : 0)]; };
  function board(w, h) {
    const c = makeCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = new Uint32Array(im.data.buffer);
    const P = { w, h, d, c, set(x, y, s) { x = Math.round(x); y = Math.round(y); if (s && x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = ink(s); }, has: (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[y * w + x] !== 0,
      rect(s, x, y, ww = 1, hh = 1) { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) P.set(x + i, y + j, s); },
      // an area given by its corners, its edge roughened by `rough`, coloured by fn(x, y)
      area(pts, fn, rough = 0, s = 0) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        for (let y = Math.floor(y0 - rough); y <= y1 + rough; y++) for (let x = Math.floor(x0 - rough); x <= x1 + rough; x++) {
            const X = x + .01 + (N(x * 1.7, y * 1.7, s) - .5) * 2 * rough, Y = y + .01 + (N(x * 1.7, y * 1.7, s + 3) - .5) * 2 * rough; let inn = false;
            for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[i], [bx, by] = pts[j];
              if (ay > Y !== by > Y && X < (bx - ax) * (Y - ay) / (by - ay) + ax) inn = !inn; } if (inn) P.set(x, y, typeof fn === 'string' ? fn : fn(x, y)); } },
      done() { g.putImageData(im, 0, 0); return c; } };
    return P;
  }
  // a dark rim where the shape meets the air, only below and at the sides: the top catches light
  const rim = (P, color) => { const k = ink(color), todo = []; for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) if (!P.has(x, y) && (P.has(x - 1, y) || P.has(x + 1, y) || P.has(x, y - 1) || P.has(x, y + 1))) todo.push(y * P.w + x); for (const i of todo) P.d[i] = k; return P; };

  // ---------- Trees ----------
  function leaves(P, lobes, tones, s, lit = 1) {
    for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) {
      let best = 9, L = null; for (const l of lobes) { const d = Math.hypot((x - l[0]) / l[2], (y - l[1]) / l[3]); if (d < best) { best = d; L = l; } }
      if (best + (N(x * 1.5, y * 1.7, s) - .5) * 1.1 > .92) continue;
      const v = .34 + (N(x * 1.25, y * 1.9, s + 5) - .5) * .95 - ((y - L[1]) / L[3] * .3 + (x - L[0]) / L[2] * .13) * lit;
      P.set(x, y, pick(tones, v, x, y, .5)); if (v > .62 && rnd(x >> 1, y, s) > .86) { P.set(x, y, tones[tones.length - 1]); P.set(x - 1, y, tones[tones.length - 1]); }
    }
  }
  function trunk(P, x0, base, top, hw, cols, s, flare = 1) {
    const lean = (rnd(s, 1) - .5) * .12;
    for (let y = top; y < base + 4; y++) { const f = Math.max(0, (y - base + 17) / 17), w = hw * (1 + f * f * f * 1.1 * flare) + (N(3, y * .9, s) - .5) * 2.4,
          mx = x0 + (base - y) * lean + (N(y * .33, 9, s) - .5) * 5; for (let x = Math.round(mx - w); x <= mx + w; x++) { const e = (x - mx) / w, n = N(x * 3.1, y * .5, s + 2);
          if (y > base && rnd(x >> 1, 7, s) < (y - base) / 5) continue; P.set(x, y, n + .1 - e * .24 > .66 ? cols[2] : n - e * .2 > .47 ? cols[1] : cols[0]);
          if (e < -.72 && rnd(x, y >> 1, s) > .45) P.set(x, y, cols[3]); } }
    return lean;
  }
  const branch = (P, x, y, dx, n, t, cols, s) => { for (let k = 0; k < n; k++) { x += dx; y -= .2 + rnd(k >> 2, s) * .75; const q = Math.max(0, (1 - k / n) * t); for (let i = -q; i <= q; i++) P.set(x, y + i, i < -q + 1 ? cols[1] : cols[0]); } };
  const WOOD = { bark: ['#0d2126', '#1a3434', '#345648', '#6a8a60'], leaf: ['#091b20', '#0f2c2f', '#1a4642', '#2a6656', '#4c8e66', '#94bc74'] };
  const DEEP = { bark: ['#173a3f', '#1e4a4a', '#2a5a54', '#3f7464'], leaf: ['#10303a', '#153b41', '#1d4a4a', '#2a5c56'] };
  const MARSH = { bark: ['#141a14', '#26301e', '#45502c', '#7a8a44'], leaf: ['#0e1710', '#1a2a18', '#2c4422', '#47652c', '#748c3a', '#b4c45a'] };
  const RIPE = { bark: ['#161a1a', '#28302a', '#465042', '#84866a'], leaf: ['#091d1f', '#112f2f', '#1e4c42', '#347054', '#62986a', '#aac47c'] }; // the one you may cut
  const SHADE = { bark: ['#050e13', '#081519', '#0d2022', '#18353a'], leaf: ['#040c11', '#07141a', '#0b2024', '#12302f', '#24504a'] };
  const tree = (kind, v, H = 124) => sprite(`wild:tree:${kind}:${v}:${H}`, () => {
    const T = { near: WOOD, deep: DEEP, shade: SHADE, marsh: MARSH, ripe: RIPE }[kind], P = board(84, H), s = v * 13 + 5, base = H - 6, x = 42, top = H * .2, hw = 4 + rnd(v, 3) * 2.6;
    const lean = trunk(P, x, base, top, hw, T.bark, s);
    for (let b = 0; b < 4; b++) { const y = H * (.28 + rnd(v, b) * .24), d = b % 2 ? 1 : -1; branch(P, x + (base - y) * lean + d * hw * .6, y, d, 15 + rnd(b, v) * 13, hw * .4, T.bark, s + b); }
    const at = (dx, y, rx, ry) => [x + dx + (base - y) * lean, y, rx, ry], q = k => (rnd(v, k, 8) - .5) * 9;
    leaves(P, [at(q(1), H * .15 + 3, 23, 16), at(-20 + q(2), H * .26, 17, 11), at(20 + q(3), H * .24, 18, 12), at(-28 + q(4), H * .37, 11, 7), at(28 + q(5), H * .36, 11, 7)], T.leaf, s);
    for (let i = 0; i < 9; i++) { const lx = 14 + rnd(i, v, 4) * 56; let y = H * .5; while (y > 0 && !P.has(lx, y)) y--; for (let k = 0; k < 3 + rnd(i, v, 5) * 8; k++) P.set(lx, y + k, T.leaf[k % 3 ? 1 : 2]); } // what hangs
    return P.done();
  });
  // undergrowth: a ragged heap of leaves, with ferns, stones, mushrooms
  const bush = (kind, v, w = 46, h = 30) => sprite(`wild:bush:${kind}:${v}:${w}:${h}`, () => {
    const T = { near: WOOD, deep: DEEP, shade: SHADE, marsh: MARSH }[kind], P = board(w, h), s = v * 7 + 2, c = w / 2;
    leaves(P, [[c, h * .68, w * .3, h * .36], [c - w * .24, h * .78, w * .22, h * .24], [c + w * .24, h * .76, w * .22, h * .26]], T.leaf, s, .8);
    for (let i = 0; i < 9; i++) { const x = 5 + rnd(i, v, 1) * (w - 10), b = h - 2 - rnd(i, v, 2) * 5, n = 4 + rnd(i, v, 3) * 8, k = (rnd(i, v, 4) - .5) * .9; for (let j = 0; j < n; j++) P.set(x + k * j * j / n, b - j, j > n - 3 ? T.leaf[4] || T.leaf[3] : T.leaf[2]); }
    if (kind === 'near' && v % 4 === 1) { const x = c - 9, y = h - 9; P.rect('#8fa08c', x + 2, y + 2, 2, 5); P.rect('#5e7468', x + 3, y + 2, 1, 5); P.rect('#a8442e', x - 1, y, 8, 2); P.rect('#d8683a', x, y - 1, 5, 1); P.rect('#ffb070', x + 1, y - 1, 1, 1); P.rect('#6a2420', x + 4, y + 1, 3, 1); }
    if (kind === 'near' && v % 4 === 3) P.area([[c + 2, h - 2], [c + 3, h - 9], [c + 8, h - 12], [c + 14, h - 8], [c + 15, h - 2]], (x, y) => pick(['#1c2b30', '#2c3f43', '#486060', '#6c8a7e'], N(x * 2, y * 2, v) * .8 + (h - 4 - y) * .05, x, y), 1, v);
    return P.done();
  });

  // ---------- Rock ----------
  // a crag standing on a tile: planes broken by clefts, the edges to the light picked out
  const crag = (key, v, w, h, top, pal, more) => sprite(`wild:crag:${key}:${v}:${w}:${top}`, () => {
    const P = board(w, h), s = v * 5 + 1, c = w / 2, base = h - 3, H = [];
    for (let x = 0; x < w; x++) { let t = 0; for (let k = 0; k < 4; k++) { const px = c + (k - 1.5) * w * .2 + (rnd(k, v, 1) - .5) * 7,
            ph = top * (.5 + rnd(k, v, 2) * .5) * (k === 1 || k === 2 ? 1 : .7); t = Math.max(t, ph - Math.abs(x - px) * (.65 + rnd(k, v, 3) * 1.1)); }
        H[x] = Math.max(0, t + (N(x * 1.6, 3, s) - .5) * 4); }
    for (let x = 0; x < w; x++) { const foot = base - Math.abs(x - c) * .34 + (rnd(x >> 1, v) - .5) * 2; if (H[x] < 2) continue;
        const slope = (H[Math.min(w - 1, x + 2)] || 0) - (H[Math.max(0, x - 2)] || 0); for (let y = Math.round(foot - H[x]); y <= foot; y++) {
          const dep = y - foot + H[x], n = N(x * 1.5 + y * .5, y * .75 - x * .5, s + 4); let q = .3 + slope * .035 + (n - .5) * .85 - dep / (H[x] + 20) * .25; if (dep < 2 && slope > -2) q += .45;
          if (N(x * 1.1, y * 1.1, s + 9) > .47 && N(x * 1.1, y * 1.1, s + 9) < .52) q -= .35; P.set(x, y, pick(pal, q, x, y, .5)); } }
    if (more) more(P, { v, s, w, h, c, base, H });
    return rim(P, pal[0]).done();
  });
  // a crystal: three planes and a burning edge
  const crystal = (P, x, b, h, w, pal, lean = 0) => { for (let j = 0; j < h; j++) { const q = j / h, ww = q > .72 ? w * (1 - q) / .28 : w, mx = x + lean * j;
          for (let i = Math.round(mx - ww); i <= mx + ww; i++) { const e = (i - mx) / (ww + .01); P.set(i, b - j, e < -.5 ? pal[3] : e < .15 ? (rnd(i, j >> 2, h) > .8 ? pal[3] : pal[2]) : pal[1]); }
          if (ww > 1) P.set(mx + ww, b - j, pal[0]); } P.set(x + lean * h, b - h, '#ffffff'); };

  const sprite2 = (key, v, w, h, fn, edge) => sprite(`wild:${key}:${v}`, () => { const P = board(w, h); fn(P); return edge ? rim(P, edge).done() : P.done(); });

  // ---------- Ground ----------
  // painted in squares of the screen, each pixel by what it is; outside the rooms it frays into the dark
  // flagstones along the floor's own grid, none quite like its neighbour; below 0 in the joints
  const slab = (x, y, size) => { const a = (x + .5) / 12, b = (y + .5) / 6, v = (b - a) / 2 / size, row = Math.floor(v), u = (a + b) / 2 / size + (row & 1) * .5, e = .045 / size, fu = u - Math.floor(u), fv = v - row; return fu < e || fv < e ? -1 : rnd(Math.floor(u), row, 41); };
  const GROUND = {
    wood(x, y, k) { const n = N(x * .75, y * 2.6) + (N(x * .11, y * .2, 4) - .5) * .9; return pick(['#0f282a', '#163634', '#1f473e', '#2e5d48', '#40744f'], n * .74 - k * .22, x, y, .8); },
    // the camp under snow: drifts with blue hollows, bare ice only here and there
    snow(x, y, k) { const n = N(x * .3, y * .9) * .6 + N(x * .09, y * .2, 4) * .5, w = N(x * .2, y * .55, 9); if (w > .74) return pick(['#2c6080', '#4488a4', '#7cb8cc'], (w - .74) * 7, x, y);
          if (rnd(x, y, 63) > .996) return '#ffffff'; return pick(['#5c8cac', '#84b0c8', '#acd0de', '#d0e8f0', '#ecf8fc'], n + .12 - k * .2, x, y, .8); },
    ice(x, y, k) { const n = N(x * .4, y * 1.2) * .7 + N(x * .1, y * .22, 4) * .6, c = N(x * .5 + y * .4, y * .9 - x * .2, 7), w = N(x * .28, y * .8, 9);
          if (Math.abs(c - .5) < .018 && w < .6) return '#a8dce8'; if (w > .74) return pick(['#4a7f98', '#8cc0cf', '#d0eef0'], (w - .74) * 6, x, y);
          return pick(['#10283e', '#183c54', '#22526c', '#357088'], n - .18 - k * .2, x, y, .8); },
    swamp(x, y, k) { const w = N(x * .2, y * .5, 9) + (N(x * .9, y * 2.2, 3) - .5) * .16;
          if (w > .6) { const s = N(x * .5, y * 3.2, 5); return w < .625 ? '#56702e' : s > .78 ? '#a8c452' : pick(['#101c18', '#182c22', '#2a4428'], s * .8 + (N(x * .8, y * 1.6, 8) > .66 ? .5 : 0),
            x, y); } return pick(['#161c14', '#22291a', '#303a20', '#465026'], N(x * .75, y * 2.3) * .5 + N(x * .11, y * .2, 4) * .4 - k * .22, x, y, .8); },
    bones(x, y, k) { const c = Math.abs(N(x * .5 + y * .3, y - x * .15, 7) - .5); return pick(['#17140f', '#272219', '#3a3326', '#524936', '#746848'], N(x * .7, y * 2.1) * .5 + N(x * .1, y * .2, 4) * .5 - (c < .014 ? .3 : 0) - k * .22, x, y, .8); },
    blood(x, y, k) { const w = N(x * .24, y * .55, 9) + (N(x * 1.2, y * 2, 3) - .5) * .14;
          if (w > .8) return w > .825 && N(x * .5, y * 3, 2) > .72 ? '#d8402c' : pick(['#4a0e12', '#7a1618', '#98201c'], (w - .8) * 9, x, y);
          return pick(['#150c10', '#241318', '#361a1e', '#4c2626'], N(x * .7, y * 2.1) * .55 + N(x * .1, y * .2, 4) * .4 - k * .2, x, y, .8); },
    void(x, y, k) { const c = Math.abs(N(x * .34, y * .8, 7) - .5), m = N(x * .1, y * .2, 3); if (m > .56 && c < .016) return c < .007 ? '#d8b8ff' : '#7648c8';
          if (rnd(x, y, 61) > .9975) return '#b494f0'; return pick(['#0e0a1e', '#171030', '#241a46', '#36275e'], N(x * .6, y * 1.8) * .6 + m * .35 - k * .2, x, y, .8); },
    storm(x, y, k) { const w = N(x * .22, y * .55, 9) + (N(x, y * 2, 3) - .5) * .1;
          if (w > .66) { const s = N(x * .4, y * 3.4, 5); return s > .74 ? '#a8c0e4' : pick(['#18243e', '#263a5c', '#3c587e'], s, x, y); } const g = slab(x, y, 1.5);
          return g < 0 ? '#111828' : pick(['#1a2236', '#28324a', '#3a4660', '#525f7a'], N(x * .8, y * 2.1) * .6 + g * .35 - k * .2, x, y, .8); },
    forge(x, y, k) { const g = slab(x, y, 1); if (g < 0) return N(x * .12, y * .26, 3) > .6 && rnd(x >> 1, y, 62) > .45 ? '#d8581c' : '#0e0b0e'; return pick(['#1b1518', '#2b2120', '#3d2e28', '#564032'], N(x * .8, y * 2) * .6 + g * .35 - k * .2, x, y, .8); },
    lava(x, y, k) { const c = Math.abs(N(x * .32, y * .72, 7) - .5), heat = N(x * .1, y * .2, 3);
          if (heat > .5 && c < .02 + (heat - .5) * .09) return c < .01 + (heat - .5) * .05 ? '#ffb444' : c < .02 + (heat - .5) * .07 ? '#e8591c' : '#82281a'; const q = heat > .5 && c < .09 ? .35 : 0;
          return pick(q ? ['#2a1216', '#4a1a18', '#6e281c'] : ['#120c12', '#1c1218', '#2a1a1e', '#3a2426'], N(x * .7, y * 1.9) - k * .2, x, y, .8); },
  };
  const SOIL = ['#1c2420', '#2c2c22', '#433826', '#5e4a2c'], CELL = 96;
  const KINDS = { camp: 'wood', forest: 'wood' };
  // where feet have worn the grass, in camp
  const F = [CAMP.fire.x, CAMP.fire.y], WAYS = [[F, [21.6, 16], [22, 11.2]], [F, [15, 19.9], [12.2, 18.6]], [F, [15.4, 23.6], [11.6, 24.3]], [F, [17, 17.6], [15.6, 15.3]], [F, [20.4, 25], [20, 28.2], [4, 28.2]], [[20, 28.2], [27, 29], [31, 35]], [F, [24, 22.6], [27.6, 25.2]]];
  const toWay = (u, v) => { let m = 9; for (const w of WAYS) for (let i = 1; i < w.length; i++) {
          const [ax, ay] = w[i - 1], [bx, by] = w[i], t = Math.max(0, Math.min(1, ((u - ax) * (bx - ax) + (v - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
          m = Math.min(m, Math.hypot(u - ax - (bx - ax) * t, v - ay - (by - ay) * t)); } return Math.min(m, Math.hypot(u - F[0], v - F[1]) - 1.3); };
  const on = (z, x, y) => z.town ? inClearing(x, y) : x >= 0 && y >= 0 && x < z.w && y < z.h && z.map[y * z.w + x] > 0;
  function far(z) { // how many tiles from the nearest floor
    if (z.far) return z.far; const W = z.w + 16, d = new Float32Array(W * W).fill(9);
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (on(z, x - 8, y - 8)) d[y * W + x] = 0;
    for (const [a, b] of [[1, 1], [-1, -1]]) for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = a > 0 ? i : W - 1 - i, y = b > 0 ? j : W - 1 - j, k = y * W + x;
        for (const [p, q, c] of [[-a, 0, 1], [0, -b, 1], [-a, -b, 1.41], [a, -b, 1.41]]) { const X = x + p, Y = y + q;
          if (X >= 0 && Y >= 0 && X < W && Y < W) d[k] = Math.min(d[k], d[Y * W + X] + c); } }
    return z.far = { at: (u, v) => { u += 7.5; v += 7.5; const a = Math.floor(u), b = Math.floor(v), p = u - a, q = v - b,
            g = (i, j) => a + i < 0 || b + j < 0 || a + i >= W || b + j >= W ? 9 : d[(b + j) * W + a + i];
            return (g(0, 0) * (1 - p) + g(1, 0) * p) * (1 - q) + (g(0, 1) * (1 - p) + g(1, 1) * p) * q; } };
  }
  function square(z, cx, cy) {
    const key = z.town ? z.look || 'camp' : z.themeKey, kind = z.look === 'ice' ? 'snow' : KINDS[key] || key, P = board(CELL, CELL), paintAt = GROUND[kind], D = far(z), X0 = cx * CELL, Y0 = cy * CELL; let any = false;
    const where = (x, y) => { const a = (x + .5) / 12, b = (y + .5) / 6; return [(a + b) / 2, (b - a) / 2]; };
    for (let j = 0; j < CELL; j++) for (let i = 0; i < CELL; i++) { const x = X0 + i, y = Y0 + j, [u, v] = where(x, y), d = D.at(u, v); if (d > 5.5) continue;
      const k = Math.max(0, d - .5); if (k / 5 + (N(x * .5, y, 2) - .5) * .5 > .25 + dith(x, y) * .7) continue; any = true;
      let c = paintAt(x, y, k * .5);
      if (z.town && d < .9) { const w = toWay(u, v) + (N(x * .6, y * 1.2, 6) - .5) * 1.5; if (w < .5 + dith(x, y) * .35) c = pick(z.look ? CAMP_LOOKS[z.look].path : SOIL, N(x * .9, y * 2.4, 8) * .75 + (w < 0 ? .12 : 0), x, y); }
      P.set(i, j, c); }
    if (any && kind === 'wood') for (let gy = Math.floor(Y0 / 4) - 1; gy <= (Y0 + CELL) / 4 + 3; gy++) for (let gx = Math.floor(X0 / 5) - 1; gx <= (X0 + CELL) / 5 + 1; gx++) { // blades, leaves, small flowers
      const q = rnd(gx, gy, 31), x = Math.floor(gx * 5 + rnd(gx, gy, 32) * 5), y = Math.floor(gy * 4 + rnd(gx, gy, 33) * 4), [u, v] = where(x, y), d = D.at(u, v), m = N(x * .11, y * .2, 4); if (d > 2.5 || (key === 'camp' && toWay(u, v) < .8)) continue;
      const n = 2 + Math.floor(rnd(gx, gy, 34) * (m > .6 ? 4 : 2)), tip = d > .6 ? '#1c4038' : m > .6 ? '#4c8a5c' : '#2c5a50';
        if (q < (m > .6 ? .62 : m > .45 ? .22 : .07)) { const lean = (rnd(gx, gy, 35) - .5) * 1.4;
          for (let k = 0; k < n; k++) P.set(x + Math.round(lean * k / 2) - X0, y - k - Y0, k === n - 1 ? tip : '#22504a'); }
      else if (q > .985 && d < .5) { P.set(x - X0, y - Y0, '#e8c070'); P.set(x - X0, y - 1 - Y0, '#fff0c0'); } else if (q > .975 && d < .5) { P.set(x - X0, y - Y0, '#7a4a2c'); P.set(x + 1 - X0, y - Y0, '#b06a34'); } }
    return any ? P.done() : null;
  }
  function ground(z) {
    const made = z.squares || (z.squares = new Map()), s = CELL * U;
    for (let cy = Math.floor(-camY / s); cy * s + camY < VH; cy++) for (let cx = Math.floor(-camX / s); cx * s + camX < VW; cx++) { const k = cx + ',' + cy;
        if (!made.has(k)) made.set(k, square(z, cx, cy)); const img = made.get(k); if (img) ctx.drawImage(img, snap(camX + cx * s), snap(camY + cy * s), s, s); }
    return true;
  }

  // ---------- The gate of the title picture, turned to lie on the floor's grid ----------
  const gate = f => sprite('wild:gate:' + f, () => {
    const W = 92, H = 104, P = board(W, H), FIRE = ['#2a1014', '#6a1e1c', '#b8401e', '#f07a26', '#ffbc50', '#fff0b0'], gw = 14, gh = 39, c = 24;
    const put = (u, v, w, col) => P.set(16 + u + w, 76 + Math.floor(u / 2) - v - Math.floor(w / 2), col);
    const arch = (x, v) => { const q = v / gh; return q < .58 ? Math.abs(x) / gw : Math.hypot(x / gw, (q - .58) / .42); };
    const high = u => { const x = Math.abs(u - c); return x > 24 - rnd(u >> 3, 2, 34) * 2 ? 0 : 57 - x * .16 - rnd((u / 5) | 0, 5, 33) * 9 - (u > 40 ? 9 : 0); };
    for (let w = 14; w > 0; w--) for (let u = 0; u < 49; u++) { const h = Math.floor(high(u));
        for (let v = 0; v < h; v++) { const course = v % 6 < 1 || (w + (Math.floor(v / 6) % 2) * 4) % 8 < 1;
          put(u, v, w, v > h - 2 ? (N(u * 2, w * 2, 3) > .45 ? '#37602e' : '#56686a') : course ? '#0c1519' : N(w * 2, v * 2, 5) > .55 ? '#1a282c' : '#142024'); }
        if (h && w % 3 === 0 && rnd(u, w, 6) > .5) put(u, h, w, '#4f7c3a'); }
    for (let u = 0; u < 49; u++) { const h = high(u), x = u - c; for (let v = 0; v < h; v++) {
      const a = arch(x, v);
      if (a < 1) { const q = 1.08 - Math.hypot(x / gw * .75, (v - 5) / gh * 1.1), n = N(u * 2.1, v * 1.2 + f * 9, f + 1); put(u, v, 0, pick(FIRE, q + (n - .5) * .34, u, v)); continue; }
      const row = Math.floor(v / 6), bx = Math.floor((u + (row % 2) * 4) / 9), ix = (u + (row % 2) * 4) % 9, iy = v % 6, n = rnd(bx, row, 35); let col = n > .66 ? '#3a4a4c' : n > .3 ? '#2c3a3f' : '#22302f';
      if (a < 1.27) col = a < 1.09 ? '#e07a34' : Math.floor(Math.atan2(v - gh * .5, x) * 5 + 20) % 2 ? '#4a5654' : '#3c484a'; else if (ix < 1 || iy < 1) col = '#131e22'; else if (iy > 4 || ix < 2) col = '#56686a'; else if (N(u * 2, v * 2, 8) > .66) col = '#1f2c2f';
      if (a < 1.5 && a > 1.09 && rnd(u, v, 36) > .5 + (a - 1.09) * 1.1) col = '#8e4a30';
      const m = N(u * 1.3, v * 1.6, 12) + Math.max(0, v - h + 8) * .05; if (m > .7 || v > h - 2) col = m > .82 ? '#7aa44c' : m > .7 ? '#37602e' : '#2a4c30'; put(u, v, 0, col); } }
    for (let i = 0; i < 11; i++) { const u = 2 + Math.floor(rnd(i, 1, 71) * 45), h = Math.floor(high(u)), n = 5 + rnd(i, 2, 71) * 15; for (let k = 0; k < n; k++) if (h && arch(u - c, h - k) > .8) { put(u + (rnd(i, k >> 1, 72) > .7 ? 1 : 0), h - k, 0, k % 3 ? '#2f5a34' : '#6a9444'); } } // ivy
    for (const [n, hh] of [[9, 4], [14, 2]].reverse()) for (let u = c - gw - 2 - n / 3; u < c + gw + 3 + n / 3; u++) {
        for (let q = 0; q < n; q++) { const near = 1 - q / 15, X = 16 + Math.round(u) - q, Y = 76 + Math.floor(Math.round(u) / 2) + Math.floor(q / 2);
          P.set(X, Y - hh, pick(['#3a201c', '#8e3e24', '#d8682a', '#ffbc50'], near * .95 - Math.abs(u - c) / 44 + (N(X * 2, Y * 2, 3) - .5) * .3, X, Y));
          if (q >= n - 1) for (let k = 0; k < hh; k++) P.set(X, Y - k, k ? '#4a2822' : '#1c1416'); }
        for (let k = 0; k < hh; k++) if (u > c + gw + 1 + n / 3) for (let q = 0; q < n; q++) P.set(16 + u - q, 76 + Math.floor(u / 2) + Math.floor(q / 2) - k, '#1c1416'); }
    for (const [x, y, r, s] of [[13, 79, 7, 1], [70, 101, 7, 2], [79, 91, 6, 3]]) P.area(Array.from({ length: 7 },
          (_, i) => [x + Math.cos(i * .9) * r * (.8 + rnd(i, s) * .4), y - r * .3 + Math.sin(i * .9) * r * .7]),
        (X, Y) => pick(['#131e22', '#22302f', '#3a4a4c', '#56686a', '#37602e'], .55 - (Y - y + r * .3) / r * .4 + (N(X * 2, Y * 2, s) - .5) * .6, X, Y), 1, s);
    return P.done();
  });

  // ---------- Things already drawn, brought to the same light ----------
  const fresh = new WeakMap();
  function aged(img, o) { if (!fresh.has(img)) fresh.set(img, age(img, o)); return fresh.get(img); }
  function age(img, { moss = 0, grain = 1, cool = .34 } = {}) {
    const w = img.width, h = img.height, c = makeCanvas(w, h), g = c.getContext('2d'); g.drawImage(img, 0, 0); const im = g.getImageData(0, 0, w, h), d = im.data, src = d.slice(), a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; if (!d[k + 3]) continue; const l = (d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11) / 255, hot = d[k] > 225 && d[k + 1] > 120 && d[k + 2] < 170;
      if (hot) continue; const edge = !a(x - 1, y) || !a(x + 1, y) || !a(x, y - 1) || !a(x, y + 1); if (edge && l < .09) { d[k] = 5; d[k + 1] = 14; d[k + 2] = 18; continue; }
      const n = N(x * 1.7, y * 2.3, 6), q = 1 + (n > .62 ? .15 : n < .36 ? -.2 : 0) * grain, t = Math.max(0, 1 - l * 1.7) * cool + .06; for (const [i, s] of [[0, 14], [1, 40], [2, 46]]) d[k + i] = Math.min(255, (d[k + i] * (1 - t) + s * t) * q);
      if (moss && (!a(x, y - 2) || !a(x, y - 3)) && N(x * 1.1, y * 1.1, 11) > 1 - moss) { const m = ink(rnd(x, y) > .6 ? '#6a9444' : '#37602e'); d[k] = m & 255; d[k + 1] = m >> 8 & 255; d[k + 2] = m >> 16 & 255; } }
    g.putImageData(im, 0, 0); return c;
  }

  // ---------- Light that falls off in dithered steps, as in the title picture ----------
  const veil = makeCanvas(1, 1); let sheet = null, cells = null; const FALL = [1, .95, .82, .64, .45, .28, .14, .05, 0];
  function lights(z) {
    const C = 4, w = Math.ceil(VW / U) + 2, h = Math.ceil(VH / U) + 2, cw = Math.ceil(w / C) + 2, ch = Math.ceil(h / C) + 2, [shadeOf, depth] = DUSK[z.town ? z.look || 'town' : z.themeKey] || ['#06040c', .44], sh = [1, 3, 5].map(i => parseInt(shadeOf.slice(i, i + 2), 16));
    const ox = Math.floor(-camX / U), oy = Math.floor(-camY / U);
    if (!sheet || veil.width !== w || veil.height !== h) { veil.width = w; veil.height = h; sheet = veil.getContext('2d').createImageData(w, h); cells = new Float32Array(cw * ch * 4); }
    for (let i = 0; i < cells.length; i += 4) { cells[i] = 1; cells[i + 1] = cells[i + 2] = cells[i + 3] = 0; }
    for (const l of LIGHTS) { const rx = l.r * 45 / U, ry = rx * .66, x = isoX(l.x, l.y) / U - ox, y = (isoY(l.x, l.y) - l.h) / U - oy, r = parseInt(l.color.slice(1, 3), 16), g = parseInt(l.color.slice(3, 5), 16), b = parseInt(l.color.slice(5, 7), 16);
      for (let j = Math.max(0, Math.floor((y - ry) / C)); j <= Math.min(ch - 1, (y + ry) / C); j++) for (let i = Math.max(0, Math.floor((x - rx) / C)); i <= Math.min(cw - 1,
          (x + rx) / C); i++) { const q = Math.hypot((i * C - x) / rx, (j * C - y) / ry); if (q >= 1) continue;
          const p = q * 8, a = Math.floor(p), f = FALL[a] + (FALL[a + 1] - FALL[a]) * (p - a), k = (j * cw + i) * 4, t = f * Math.min(1, l.power); cells[k] *= 1 - f * Math.min(1, l.cut);
          cells[k + 1] += r * t; cells[k + 2] += g * t; cells[k + 3] += b * t; } }
    const d = sheet.data, STEPS = 9;
    for (let y = 0, k = 0; y < h; y++) { const gy = y / C, j = Math.floor(gy), v = gy - j;
        for (let x = 0; x < w; x++, k += 4) { const i = x >> 2, u = (x & 3) / C, a = (j * cw + i) * 4, b = a + cw * 4, m = (1 - u) * (1 - v), n = u * (1 - v), o = (1 - u) * v, p = u * v,
            t = B4[((y + oy) & 3) * 4 + ((x + ox) & 3)];
      const dk = Math.floor((cells[a] * m + cells[a + 4] * n + cells[b] * o + cells[b + 4] * p) * STEPS + t) / STEPS * depth;
        let r = cells[a + 1] * m + cells[a + 5] * n + cells[b + 1] * o + cells[b + 5] * p, g = cells[a + 2] * m + cells[a + 6] * n + cells[b + 2] * o + cells[b + 6] * p,
          bl = cells[a + 3] * m + cells[a + 7] * n + cells[b + 3] * o + cells[b + 7] * p; const top = Math.max(r, g, bl, .01), q = Math.floor(top / 9 + t) * 9 / top; r *= q; g *= q; bl *= q;
      const al = Math.max(dk, Math.min(.5, Math.max(r, g, bl) / 255)); if (al <= 0) { d[k + 3] = 0; continue; } d[k] = Math.min(255, sh[0] * dk / al + r / al); d[k + 1] = Math.min(255, sh[1] * dk / al + g / al); d[k + 2] = Math.min(255, sh[2] * dk / al + bl / al); d[k + 3] = al * 255; } }
    veil.getContext('2d').putImageData(sheet, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(veil, snap(camX + ox * U), snap(camY + oy * U), w * U, h * U);
  }
  return { soil: (key, x, y) => GROUND[KINDS[key] || key](x, y, 0), N, rnd, dith, pick, board, rim, tree, bush, crag, sprite2, crystal, ground, gate, aged, lights, WOOD, DEEP, leaves, trunk, branch };
})();

// ---------- What borders the rooms ----------
const ICE_PAL = ['#0e2438', '#1d4460', '#38708e', '#78aec4', '#c4e8f0', '#f4ffff'], CRYS = ['#1d5a80', '#3a8fb4', '#7cd0e4', '#d8faff'], LAVA_PAL = ['#0e080e', '#1e1016', '#341a1e', '#542824', '#844030'];
const nearly = (v, a) => WILD.rnd(v, a, 51);
const VOID_PAL = ['#0c081a', '#1a1236', '#2e2054', '#4a367e', '#7458b0', '#a88ae0'], VIOLET = ['#3a1e78', '#6a3cc0', '#a878f0', '#eedcff'],
  BONE_PAL = ['#14110c', '#2a251b', '#453c2c', '#665a42', '#8e8060', '#bcae88'], GORE_PAL = ['#12080c', '#251016', '#40191c', '#602624', '#863830', '#b05a44'],
  STORM_PAL = ['#0e1424', '#1c263e', '#32405e', '#4e6084', '#7488ac', '#a8bcd8'], BRICK_PAL = ['#120d10', '#251a1a', '#3c2824', '#57392c', '#7c5238', '#a87248'];
const skullOn = (P, x, y, b = 1) => { const c = b ? ['#6e6248', '#b8a880', '#e8dcb8'] : ['#3a3426', '#6e6248', '#a09270']; P.rect(c[1], x - 3, y - 3, 7, 5); P.rect(c[1], x - 2, y - 4, 5, 1);
  P.rect(c[2], x - 2, y - 4, 3, 2); P.rect(c[0], x + 3, y - 2, 1, 4); P.rect(c[1], x - 2, y + 2, 5, 2); P.rect('#14100c', x - 2, y - 1, 2, 2); P.rect('#14100c', x + 1, y - 1, 2, 2);
  P.rect('#14100c', x, y + 1); P.rect(c[0], x - 1, y + 3); P.rect(c[0], x + 1, y + 3); };
const bar = (P, pts, cols, w = 1) => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], n = Math.max(Math.abs(c - a), Math.abs(d - b), 1);
    for (let k = 0; k <= n; k++) for (let j = 0; j < w; j++) P.set(a + (c - a) * k / n + j, b + (d - b) * k / n, j === 0 ? cols[1] : cols[0]); } };
// courses of brick or stone on the tile's own grid, the top broken
const masonry = (key, v, lift, pal, more) => sprite(`wild:wall:${key}:${v}:${lift}`, () => {
  const w = 26, h = 84, P = WILD.board(w, h), base = h - 3, { N, pick, rnd } = WILD;
  for (let i = 0; i < 24; i++) { const left = i < 12, foot = base - (left ? (11 - i) : (i - 12)) / 2, high = lift - (lift < 10 ? 0 : rnd(i >> 2, v) * 5);
    for (let j = 0; j < high; j++) { const row = Math.floor(j / 5), ix = (i + (row & 1) * 3) % 7, n = rnd(Math.floor((i + (row & 1) * 3) / 7) + v, row, 5);
        let q = (left ? .46 : .28) + (n - .5) * .26 + (N(i * 2, j * 2, v) - .5) * .28 + (j > high - 2 ? .3 : 0); if (j % 5 === 0 || ix === 0) q = .08; P.set(i + 1, foot - j, pick(pal, q, i, j, .5)); }
    for (let k = 1; k < 13; k++) if (Math.abs(i - 11.5) / 2 + Math.abs(k - 6) < 6.2) P.set(i + 1, foot - high - k + (left ? 0 : 0), pick(pal, .62 + (N(i * 1.6, k * 2.4, v + 3) - .5) * .5, i, k, .5)); }
  if (more) more(P, { v, w, h, c: 13, base, lift, s: v }); return WILD.rim(P, pal[0]).done();
});
// what lies about on the floor, few things and never in a row
const LITTER = {
  bones: (v) => WILD.sprite2('bones', v, 20, 12, P => { if (v < 2) skullOn(P, 9, 6, 0); else { bar(P, v < 4 ? [[3, 8], [14, 4]] : [[4, 4], [13, 8]], ['#6e6248', '#a8987a']); P.rect('#c8ba94', v < 4 ? 2 : 3, v < 4 ? 7 : 3, 2, 2); P.rect('#c8ba94', 14, v < 4 ? 3 : 8, 2, 2); } }),
  blood: (v) => WILD.sprite2('blood', v, 20, 12, P => { if (v < 2) skullOn(P, 9, 6, 0); else for (let i = 0; i < 6; i++) P.rect(i % 2 ? '#7a7480' : '#45404c', 3 + i * 2, 4 + (i >> 1) + (i === 4 ? 1 : 0), 2, 1); }),
  ice: (v) => WILD.sprite2('ice', v, 20, 16, P => { WILD.crystal(P, 8, 13, 6 + v, 1.6, CRYS, .12); WILD.crystal(P, 12, 14, 4, 1, CRYS, -.1); }),
  void: (v) => WILD.sprite2('void', v, 20, 16, P => { WILD.crystal(P, 8, 13, 5 + v, 1.6, VIOLET, -.1); WILD.crystal(P, 12, 14, 5, 1, VIOLET, .2); }),
  swamp: (v) => WILD.sprite2('swamp', v, 20, 14, P => { for (let i = 0; i < 5; i++) { const x = 4 + i * 3, n = 4 + nearly(i, v) * 6; for (let k = 0; k < n; k++) P.set(x + (nearly(i, v + 3) - .5) * k * .5, 12 - k, k > n - 2 ? '#a8b850' : '#4c6a2c'); } }),
};
const scatter = (z, tiles) => { const make = LITTER[z.themeKey]; if (make) for (const [tx, ty, sx, sy] of tiles) { const q = WILD.rnd(tx, ty, 91); if (q < .05) blit(make(Math.floor(q * 120)), sx + (WILD.rnd(ty, tx, 92) - .5) * 22, sy + 12); } };
const WILD_EDGE = {
  swamp(kind, v) {
    if (kind === 'front') return WILD.bush('marsh', v % 12, 44, 22);
    if (kind === 'tall' || v % 5 < 1) return WILD.tree('marsh', v % 6, 104);
    if (v % 5 > 2) return WILD.bush('marsh', v % 12, 50, 38);
    return WILD.sprite2('shroom', v % 6, 46, 52, P => { const { pick, N } = WILD; v %= 6;
            for (const [x, b, h, r] of [[16, 47, 18 + v * 2, 11], [32, 49, 11 + v % 3 * 3, 8], [7, 50, 6, 5]]) {
            for (let j = 0; j < h; j++) for (let i = -2; i < 3; i++) P.set(x + i + (N(j * .8, 3, v) - .5) * 3, b - j,
            pick(['#3a3c2c', '#747050', '#b4ac78', '#e0dca0'], .75 - (i + 2) * .18 - (j > h - 4 ? .35 : 0), x + i, j));
            for (let j = 0; j < r * .8; j++) { const ww = r * Math.sqrt(1 - Math.pow(1 - (j + 1) / (r * .8), 2)) + (N(j * 4, x, v) - .5) * 2;
            for (let i = Math.round(-ww); i <= ww; i++) P.set(x + i, b - h - r * .5 + j, j > r * .8 - 2 ? '#d898c8' : pick(['#2e1838', '#542c60', '#864a88', '#c07cb4', '#f0c0e0'],
            .72 - i / r * .3 - j / r * .5 + (N(x + i * 2.4, j * 2.4, v) - .5) * .6, x + i, j)); } } }, '#10140e');
  },
  void(kind, v) {
    if (kind === 'front') return WILD.crag('voidf', v % 12, 38, 23, 11, VOID_PAL, (P, o) => { if (o.v % 3 === 0) WILD.crystal(P, o.c, o.base - 2, 13, 2, VIOLET, .1); });
    return WILD.crag('void', v % 12, kind === 'tall' ? 50 : 42, kind === 'tall' ? 98 : 70, kind === 'tall' ? 74 : 36, VOID_PAL,
        (P, o) => { if (kind === 'tall') { for (const [y, q] of [[28, 0], [40, 1], [52, 0], [64, 1]]) { P.rect('#eedcff', o.c - 2 + q * 2, o.base - y, 3, 2);
            P.rect('#a878f0', o.c - 1 + q * 2, o.base - y + 2, 1, 2); } } else if (o.v % 3 === 1) { WILD.crystal(P, o.c - 4, o.base - 4, 44, 4, VIOLET, .04);
            WILD.crystal(P, o.c + 8, o.base - 3, 27, 3, VIOLET, .2); WILD.crystal(P, o.c - 13, o.base - 2, 20, 3, VIOLET, -.2); } });
  },
  bones(kind, v) {
    if (kind === 'front') return WILD.crag('bonesf', v % 12, 38, 24, 9, BONE_PAL, (P, o) => { if (o.v % 3 === 0) skullOn(P, o.c - 3, o.base - 7); else if (o.v % 3 === 1) bar(P, [[o.c - 9, o.base - 5], [o.c + 6, o.base - 9]], ['#8e8060', '#d8caa0'], 2); });
    return WILD.crag('bones', v % 12, kind === 'tall' ? 48 : 44, kind === 'tall' ? 88 : 62, kind === 'tall' ? 50 : 26 + v % 12, BONE_PAL, (P, o) => {
      const k = o.v % 4, b = o.base; if (kind === 'tall') { for (const [x, y] of [[-8, 9], [2, 7], [10, 12], [-3, 17], [6, 20], [-9, 23], [0, 28]]) skullOn(P, o.c + x, b - y, y > 14);
          P.rect('#d8c8a0', o.c + 7, b - 33, 3, 6); P.rect('#ffb648', o.c + 8, b - 36, 1, 3); P.rect('#fff0b0', o.c + 8, b - 35); }
      else if (k === 0) for (const [x, y] of [[-9, 7], [0, 6], [9, 8], [-4, 13], [5, 14], [1, 21]]) skullOn(P, o.c + x, b - y);
      else if (k === 1) { for (let j = 0; j < 30; j++) for (let i = -7; i < 8; i++) if (j < 25 || Math.abs(i) < 7 - (j - 25) * 1.3) P.set(o.c + i, b - 5 - j,
          WILD.pick(BONE_PAL, (i > 5 ? .25 : i < -5 ? .8 : .55) + (WILD.N((o.c + i) * 2, j * 2, o.v) - .5) * .5, i + 9, j, .5)); P.rect('#2a251b', o.c - 1, b - 30, 2, 12);
        P.rect('#2a251b', o.c - 4, b - 27, 8, 2); }
      else if (k === 2) for (const i of [-12, -4, 4, 12]) bar(P, [[o.c + i, b - 6], [o.c + i - 3, b - 22], [o.c + i + 3, b - 33]], ['#8e8060', '#d8caa0'], 2); });
  },
  blood(kind, v) {
    const stake = (P, x, b, h) => { for (let j = 0; j < h; j++) { const ww = Math.min(2, (h - j) / 3); for (let i = Math.round(-ww); i <= ww; i++) P.set(x + i, b - j, j > h - 5 ? '#8c2420' : i < 0 ? '#9a6a48' : i ? '#3c2420' : '#68442e'); } };
    if (kind === 'front') return WILD.crag('bloodf', v % 12, 38, 28, 7, GORE_PAL, (P, o) => { for (const [i, x] of [-10, -2, 6, 13].entries()) stake(P, o.c + x, o.base - 2 - (i % 2), 11 + nearly(o.v, i) * 9); });
    return WILD.crag('blood', v % 12, kind === 'tall' ? 48 : 44, kind === 'tall' ? 88 : 64, kind === 'tall' ? 26 : 20 + v % 12, GORE_PAL, (P, o) => {
      const b = o.base, k = o.v % 4; if (kind === 'tall') { bar(P, [[o.c, b - 8], [o.c, b - 64]], ['#2c1a18', '#68442e'], 4);
          bar(P, [[o.c - 14, b - 56], [o.c + 16, b - 56]], ['#2c1a18', '#68442e'], 2); skullOn(P, o.c + 1, b - 68); bar(P, [[o.c - 3, b - 71], [o.c - 9, b - 78]], ['#8e8060', '#d8caa0'], 2);
          bar(P, [[o.c + 5, b - 71], [o.c + 11, b - 78]], ['#8e8060', '#d8caa0'], 2); for (const x of [-12, 14]) {
            for (let j = 0; j < 16; j++) P.set(o.c + x, b - 54 + j, j % 2 ? '#8a8490' : '#45404c');
            P.area([[o.c + x - 3, b - 38], [o.c + x + 4, b - 38], [o.c + x + 3, b - 27], [o.c + x - 2, b - 28]],
              (X, Y) => WILD.pick(['#3a0e12', '#7a1a1a', '#b83a2c'], WILD.N(X * 2, Y * 2, 3), X, Y), .6); } }
      else if (k < 2) { for (const x of [-14, -8, -2, 4, 10, 15]) bar(P, [[o.c + x, b - 6], [o.c + x, b - 34 + Math.abs(x) * .3]], ['#3c2c2c', '#8a6a5c'], 2); for (const y of [34, 20]) bar(P, [[o.c - 16, b - y + 3], [o.c, b - y], [o.c + 17, b - y + 3]], ['#2c1a18', '#68442e'], 2); }
      else if (k === 2) for (const [i, x] of [-13, -6, 1, 8, 14].entries()) stake(P, o.c + x, b - 4, 22 + nearly(o.v, i) * 15); });
  },
  storm(kind, v) {
    const rod = (P, x, b, h) => { bar(P, [[x, b], [x, b - h]], ['#1c263e', '#6a7a9c'], 2); for (const y of [h * .55, h * .72]) bar(P, [[x - 5, b - y], [x + 6, b - y]], ['#32405e', '#7488ac']); P.rect('#fff0a0', x, b - h - 3, 2, 3); P.rect('#ffd84a', x - 1, b - h - 1, 4, 1); };
    if (kind === 'front') return v % 3 ? masonry('stormf', v % 12, 7, STORM_PAL) : WILD.crag('stormf', v % 12, 38, 24, 11, STORM_PAL);
    if (kind === 'tall') return WILD.crag('storm', v % 12, 48, 98, 60, STORM_PAL, (P, o) => { rod(P, o.c, o.base - 48, 36); bar(P, [[o.c - 2, o.base - 52], [o.c - 6, o.base - 42], [o.c - 2, o.base - 38], [o.c - 7, o.base - 22]], ['#c89a30', '#fff0a0'], 1); });
    return v % 3 === 0 ? WILD.crag('stormb', v % 12, 42, 84, 38, STORM_PAL, (P, o) => { if (o.v % 2) rod(P, o.c, o.base - 26, 42); }) : masonry('storm', v % 12, 20 + v % 4 * 7, STORM_PAL);
  },
  forge(kind, v) {
    if (kind === 'front') return masonry('forgef', v % 12, 6, BRICK_PAL, (P, o) => { if (o.v % 4 === 0) for (const [x, y] of [[8, 12], [14, 10], [17, 13]]) P.rect('#f07a26', x, o.base - y, 2, 1); });
    return masonry('forge', v % 12, kind === 'tall' ? 30 : 16 + v % 4 * 6, BRICK_PAL, (P, o) => { const b = o.base;
      if (kind === 'tall') { for (let j = 0; j < 38; j++) for (let i = -5; i < 6; i++) P.set(o.c + i, b - 34 - j,
            j % 12 > 9 ? '#6a5a50' : WILD.pick(['#17151b', '#2a272f', '#443f48', '#6a6268'], .8 - (i + 5) * .07 + (WILD.N(i * 2, j, o.v) - .5) * .4, i + 5, j));
          for (let j = 0; j < 7; j++) P.rect(['#ffbc50', '#f07a26', '#b8401e'][j >> 1] || '#6a1e1c', o.c - 4, b - 72 + j, 9, 1); }
      if (kind === 'tall' || o.v % 4 === 1) for (let j = 0; j < 11; j++) for (let i = 0; i < 8; i++) { if (j > 8 && (i < 1 || i > 6)) continue; P.set(3 + i, b - 6 - j + (i >> 1), WILD.pick(['#3a1210', '#8e2c1a', '#e0602a', '#ffbc50', '#fff0b0'], 1 - Math.hypot(i - 4, j - 2) / 9, i, j)); }
      if (kind !== 'tall' && o.v % 4 === 2) { bar(P, [[18, b - 10], [18, b - o.lift - 14]], ['#2a272f', '#6a6268'], 4); P.rect('#8a7a70', 17, b - o.lift - 15, 6, 2); } });
  },
  forest(kind, v) { return kind === 'front' ? WILD.bush('near', v % 12, 44, 24) : kind === 'tall' || v % 5 < 2 ? WILD.tree('near', v % 6) : WILD.bush('near', v % 12, 50, 38); },
  ice(kind, v) {
    const cap = (P, o) => { for (let x = 0; x < o.w; x++) { let y = 0; while (y < o.h && !P.has(x, y)) y++; if (y >= o.h - 5) continue; const n = 2 + WILD.N(x * .9, 2, o.s) * 4;
            for (let k = 0; k < n; k++) P.set(x, y + k, k > n - 2 ? '#a8d4e0' : '#f0fcff'); if (o.v % 3 === 0 && x % 5 === 2) for (let k = 0; k < 4 + WILD.rnd(x, o.v) * 7; k++) P.set(x, y + n + k,
            k % 3 ? '#bfe8f2' : '#f4ffff'); } };
    if (kind === 'front') return WILD.crag('icef', v % 12, 40, 24, 11, ICE_PAL, (P, o) => { cap(P, { ...o, v: 1 }); if (o.v % 4 === 1) WILD.crystal(P, o.c, o.base, 15, 2, CRYS, .1); });
    return WILD.crag('ice', v % 12, kind === 'tall' ? 52 : 42, kind === 'tall' ? 92 : 66, kind === 'tall' ? 62 : 40, ICE_PAL,
        (P, o) => { cap(P, o); if (kind === 'tall' || o.v % 4 === 1) { WILD.crystal(P, o.c - 2, o.base - 4, kind === 'tall' ? 68 : 30, 5, CRYS, .05);
            WILD.crystal(P, o.c - 12, o.base - 2, kind === 'tall' ? 36 : 17, 3, CRYS, -.18); WILD.crystal(P, o.c + 10, o.base - 2, kind === 'tall' ? 44 : 22, 4, CRYS, .2); } });
  },
  lava(kind, v) {
    const seam = (P, o) => { let x = o.c + (WILD.rnd(o.v, 4) - .5) * 14; const x1 = x;
          for (let y = 2; y < o.base; y++) { x = x1 + (WILD.N(y * .55, 4, o.v) - .5) * 20; if (!P.has(x, y) || !P.has(x - 2, y) || WILD.N(y * .8, 9, o.v + 5) < .42) continue;
            P.set(x - 1, y, '#a8381c'); P.set(x + 1, y, '#a8381c'); P.set(x, y, WILD.rnd(y, o.v) > .5 ? '#ffb444' : '#f06a1e'); } };
    if (kind === 'front') return WILD.crag('lavaf', v % 12, 36, 22, 12, LAVA_PAL, (P, o) => { if (o.v % 3 === 0) seam(P, o); });
    return WILD.crag('lava', v % 12, kind === 'tall' ? 50 : 42, kind === 'tall' ? 96 : 66, kind === 'tall' ? 80 : 44, LAVA_PAL, (P, o) => { if (kind === 'tall' || o.v % 3 === 0) seam(P, o); });
  },
};
{
  drawWall = function (tx, ty, z) {
    const make = WILD_EDGE[z.themeKey], [sx, sy] = scr(tx + .5, ty + .5), f = (dx, dy) => floorAt(z, tx + dx, ty + dy), front = f(-1, 0) || f(0, -1) || f(-1, -1) || f(-2, -1) || f(-1, -2) || f(-2, -2);
    const v = Math.floor(sceneNoise(tx, ty) * 60), corner = !f(1, 0) && !f(0, 1) && f(1, 1), kind = front ? 'front' : corner || (tx * 5 + ty * 3) % 11 === 0 ? 'tall' : 'back', img = make(kind, v);
    if (kind === 'tall' && z.themeKey !== 'forest' && !(z.themeKey === 'storm' && noise(tx, Math.floor(G.t * 3)) < .6)) glow(tx, ty, 50, 2.8 * flicker(tx), BIOME_GLOW[z.themeKey], .13, .6);
    blitScenery(img, sx, sy + TH / 2 + U * 2, tx + ty + 1);
  };
  drawFloorScenery = scatter;
  drawLights = WILD.lights;
  for (const [k, o] of [['hut', { moss: .5 }], ['merchant', { moss: 0 }], ['menhirs', { moss: .5 }], ['log', { moss: .42 }], ['chest', {}], ['statue', { moss: .3 }], ['tent', {}]]) { const was = PROPS[k]; PROPS[k] = a => WILD.aged(was(a), o); }
  // and everything that was drawn before, in the same light
  const through = (fn, o) => (...a) => WILD.aged(fn(...a), o);
  stairSprite = through(stairSprite, { cool: .25 }); postSprite = through(postSprite, { cool: .2 }); holeSprite = through(holeSprite, {}); wagonSprite = through(wagonSprite, { cool: .3 }); horseSprite = through(horseSprite, { cool: .25 });
}
// more wood behind the first row, paler and flatter the further it is
function deepWood(z, solids, x0, x1, y0, y1) {
  if (z.town || z.themeKey !== 'forest') return;
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (WILD.rnd(tx, ty, 77) > .3 || floorAt(z, tx, ty)) continue; let back = false, clear = true;
    for (let k = 2; k < 5; k++) if (floorAt(z, tx + k, ty + k) || floorAt(z, tx + k, ty) || floorAt(z, tx, ty + k)) back = true;
    for (let k = -1; k < 9 && clear; k++) for (let j = -2; j < 3; j++) if (floorAt(z, tx - k + j, ty - k)) clear = false;
    if (back && clear) { const [sx, sy] = scr(tx + .5, ty + .5); solids.push({ d: tx + ty + .5, f: () => blit(WILD.tree('deep', Math.floor(WILD.rnd(tx, ty, 3) * 5), 132), sx, sy + 20) }); }
  }
}
