'use strict';
// Miriel at her stall, for the shop: 400 x 260, in the hand of the title picture. She stands in the middle,
// and is drawn with x counted from OX, where her own 120 columns begin. Two posts, an awning, a few big things
// to sell; behind, the wood at night, kept quiet so that she comes forward.
function mirielScene() {
  const { N, rnd, pick, board, dith } = WILD, W = 120, H = 260, OX = 140, full = board(W + 2 * OX, H), lx = 96, ly = 84, R = 74;
  const P = { set: (x, y, c) => full.set(x + OX, y, c), rect: (c, x, y, w, h) => full.rect(c, x + OX, y, w, h),
    area: (pts, fill, rag, seed) => full.area(pts.map(([x, y]) => [x + OX, y]), typeof fill === 'function' ? (x, y) => fill(x - OX, y) : fill, rag, seed) };
  // the lantern at her side, and two candles far off that just tell the ends of the shelves
  const warm = (x, y) => Math.max(0, 1.12 - Math.hypot(x - lx, (y - ly) * .92) / R, .8 - Math.hypot(x + 62, y - 104) / 52, .72 - Math.hypot(x - 186, y - 100) / 50), tones = (ramp, fold = 1, sx = 2, sy = .32, s = 1) => (x, y) => pick(ramp, warm(x, y) * .82 + .1 + (N(x * sx, y * sy, s) - .5) * .5 * fold, x, y, .7);
  const CLOAK = ['#0a1018', '#1a1628', '#33203a', '#5e2f3c', '#984a34', '#d87a36', '#ffb860'], DARKCLOTH = ['#080d14', '#121522', '#241a2c', '#46242e', '#74382c', '#b05c30'],
      SKIN = ['#2a1420', '#5a2a2c', '#96503a', '#d48450', '#ffbc78', '#ffe0a4'], HAIR = ['#1c0c14', '#45181c', '#7c2c20', '#b84e24', '#ee8a34', '#ffc868'],
      WOODR = ['#0c0c12', '#20161a', '#3c2420', '#643a26', '#9a6030', '#dc9a48'], LINEN = ['#1a2028', '#38383c', '#6a5c4c', '#a88c60', '#e4c080', '#fff0b8'];
  const { clay, hang } = CLAY, M = WORN;
  // something modelled in clay, set down with its feet on y and its middle on x, in the light that falls there
  const put = (img, x, y, dim = 1) => {
    const d = img.getContext('2d').getImageData(0, 0, img.width, img.height).data, x0 = Math.round(x - img.width / 2), y0 = Math.round(y - img.height);
    for (let j = 0; j < img.height; j++) for (let i = 0; i < img.width; i++) {
      const k = (j * img.width + i) * 4; if (d[k + 3] < 100) continue;
      const q = warm(x0 + i, y0 + j) * .8 + (dith(x0 + i + OX, y0 + j) - .5) * .12, c = [.34 + q * .95, .36 + q * .68, .48 + q * .36].map((v, n) => Math.min(255, Math.round(d[k + n] * v * dim)));
      P.set(x0 + i, y0 + j, '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''));
    }
  };
  // ---- her wares ----
  const plankBox = (w, h, lid) => clay(w + 4, h + 4, g => {
    g.slab(M.oak, [[2, 3], [w + 2, 3], [w + 2, h + 2], [2, h + 2]], { v: -.16 }); const n = Math.round(h / 11);
    for (let i = 0; i < n; i++) { const y = 3 + i * (h - 1) / n; g.slab(M.oak, [[3, y], [w + 1, y + .4], [w + 1, y + (h - 1) / n - 1.2], [3, y + (h - 1) / n - 1]], { v: .06 - i * .05, s: 5 + i, rag: .2 }); g.line(M.oak.p[0], [[3, y + (h - 1) / n - .6], [w + 1, y + (h - 1) / n - .6]]); }
    for (const x of [2, w - 4]) { g.slab(M.oak, [[x, 2], [x + 6, 2], [x + 6, h + 3], [x, h + 3]], { v: .12 }); for (const y of [6, h - 1]) { g.px('#150e0a', x + 2.4, y, 2, 2); g.px('#8f6c48', x + 2.4, y); } } if (lid) g.slab(M.oak, [[1, 1], [w + 3, 1], [w + 3, 5], [1, 5]], { v: .2 }); });
  const barrel = (draw = () => {}) => clay(52, 104, g => {
    draw(g); const Y = 52;
    for (let i = 0; i < 7; i++) { const a = (i - 3) / 3.5, x = 26 + a * 17, u = 26 + a * 21, w = 5.6 - Math.abs(a) * 1.4; g.slab(M.oak, [[x - w * .5, Y], [x + w * .5, Y], [u + w * .6, Y + 25], [x + w * .5, Y + 50], [x - w * .5, Y + 50], [u - w * .6, Y + 25]], { v: .1 - Math.abs(a + .25) * .22, s: 3 + i * 4, rag: .1 }); if (i) g.line(M.oak.p[0], [[x - w * .5, Y], [u - w * .6, Y + 25], [x - w * .5, Y + 50]]); }
    for (const [y, r] of [[Y + 7, 18.6], [Y + 17, 20.6], [Y + 35, 20.6], [Y + 45, 18.6]]) { g.limb(M.iron, [[26 - r, y - 1], [26, y + 1.6], [26 + r, y - 1]], 1.7, 1.7, { v: .04 }); g.px('#b8c2d0', 20, y); } g.limb(M.oak, [[9, Y], [26, Y + 2], [43, Y]], 1.6, 1.6, { v: .22 }); });
  const armsIn = g => { // swords by the hilt, a staff, a bow
    const hilt = (x, y, a, m, pommel) => { const at = hang(x, y, a); g.slab(M.blade, [at(-2, 0), at(2, 0), at(2, 40), at(-2, 40)], { v: .05 }); g.line('#3c4551', [at(.4, 2), at(.4, 38)]); g.limb(m, [at(-7, 0), at(7, 0)], 1.5); g.limb(M.leather, [at(0, -1), at(0, -9)], 1.6); g.blob(pommel, ...at(0, -11), 2.3, 2.3, { rag: 0 }); };
    g.limb(M.oak, [[40, 58], [44, 14]], 1.6, 1.5); g.limb(M.plate, [[41, 15], [46, 12]], 1.6); g.slab(M.ice, [[44.6, 1], [49, 7], [45, 15], [40.6, 8]]); g.line('#dcf6fc', [[44, 2], [41.6, 8]]);
    g.limb(M.leather, [[8, 60], [3, 44], [5, 26], [12, 14]], 1.5, 1.3); g.line('#a89c80', [[9, 58], [12, 15]]); hilt(32, 28, .12, M.iron, M.iron); hilt(20, 24, -.1, M.gold, M.gold); };
  const rolls = clay(66, 40, g => { // bolts of cloth, their ends wound round
    for (const [x, y, m, v] of [[12, 28, M.silk, .1], [32, 29, M.green, 0], [22, 14, M.red, .1]]) { g.limb(m, [[x, y], [x + 24, y - 3]], 8.4, 8, { v }); g.blob(m, x - 1, y, 7.4, 8.4, { rag: 0, v: v + .12 }); for (const r of [5.4, 2.6]) for (let a = 0; a < 6.3; a += .2) g.px(m.p[1], x - 1 + Math.cos(a) * r * .86, y + Math.sin(a) * r); g.line(M.gold.p[3], [[x + 20, y - 10.6], [x + 21.6, y + 4.6]]); } });
  const shield = clay(46, 46, g => { g.blob(M.iron, 23, 23, 20, 20, { rag: 0 }); g.blob(M.red, 23, 23, 16.6, 16.6, { rag: 0 }); g.slab(M.bone, [[20, 7.6], [26, 7.6], [26, 38.4], [20, 38.4]], { v: -.14 }); g.slab(M.bone, [[7.6, 20], [38.4, 20], [38.4, 26], [7.6, 26]], { v: -.14 }); g.blob(M.gold, 23, 23, 5.4, 5.4, { rag: 0 });
    for (let i = 0; i < 12; i++) g.px('#b8c2d0', 23 + Math.cos(i * .524) * 18.2, 23 + Math.sin(i * .524) * 18.2); g.line(M.iron.p[0], [[32, 11], [35, 17]]); });
  const garlic = clay(20, 50, g => { g.limb(M.rag, [[10, 0], [10, 44]], 1.2); for (const [i, [x, y]] of [[5, 12], [14, 15], [6, 21], [14, 25], [6, 31], [13, 35], [9, 42]].entries()) { g.slab(M.linen, [[x, y - 7], [x + 2, y - 2], [x - 2, y - 2]], { s: i }); g.blob(M.linen, x, y, 4.4, 4, { rag: 0, v: .08, s: i }); g.line(M.linen.p[1], [[x, y - 3], [x + .6, y + 2]]); } });
  const herbs = m => clay(30, 46, g => { for (let i = 0; i < 7; i++) { const at = hang(15, 9, (3 - i) * .16), l = 25 + rnd(i, 4) * 8; g.line(m.p[1], [at(0, 0), at(0, l)]); for (let k = 10; k < l + 2; k += 5) for (const d of [-1, 1]) g.slab(m, [at(0, k), at(d * 3.4, k + 1.4), at(d * 3, k + 4.4), at(0, k + 3)], { v: .14 - Math.abs(i - 2) * .05, s: i + k, rag: 0 }); } g.limb(M.linen, [[11.4, 10], [18.6, 10]], 1.5); g.line('#5a4028', [[15, 0], [15, 9]]); });
  const pan = clay(36, 60, g => { const m = M.rust; g.line('#1c120e', [[18, 0], [18, 5]]); g.limb(M.iron, [[18, 5], [18, 30]], 1.7); g.blob(m, 18, 42, 15, 15, { rag: 0 }); g.blob(m, 18, 42.6, 11.6, 11.6, { rag: 0, v: -.18 }); g.line('#c8926a', [[8, 36], [13, 30]]); });
  const satchel = clay(36, 54, g => { g.limb(M.leather, [[8, 26], [16, 2], [18, 1], [20, 2], [28, 26]], 1.1); g.slab(M.leather, [[4, 25], [32, 25], [33, 49], [3, 49]], { rag: .3 }); g.slab(M.leather, [[3, 24], [33, 24], [30, 38], [6, 38]], { v: .16 }); g.line('#1c120e', [[6, 38.6], [30, 38.6]]); g.slab(M.gold, [[15.6, 34], [20.6, 34], [20.6, 41], [15.6, 41]]); });
  const scales = clay(48, 44, g => { g.slab(M.gold, [[15, 38], [33, 38], [36, 42], [12, 42]]); g.limb(M.gold, [[24, 39], [24, 6]], 1.5); g.blob(M.gold, 24, 5, 2.6, 2.6, { rag: 0 }); g.limb(M.gold, [[7, 12], [24, 9], [41, 6]], 1.2);
    for (const [x, y] of [[7, 12], [41, 6]]) { g.line('#8a7a50', [[x, y], [x - 5, y + 14]]); g.line('#8a7a50', [[x, y], [x + 5, y + 14]]); g.blob(M.gold, x, y + 14, 6.6, 4.4, { rag: 0, cut: y + 14 }); } for (const [x, y] of [[5, 24], [8, 24], [6.6, 22]]) g.blob(M.silver, x, y, 1.8, 1.4, { rag: 0, v: .1 }); });
  const basket = clay(48, 38, g => { const cap = { ...M.hide, p: ['#1c0e20', '#3e1e36', '#64324e', '#8c5068', '#b88494'] };
    for (const [x, y, r] of [[13, 15, 6.4], [34, 15, 6.8], [24, 11, 8]]) { g.limb(M.linen, [[x, y], [x, y + 8]], 2.4); g.blob(cap, x, y, r, r * .74, { rag: 0, end: y + 2 }); g.px('#dcc0c8', x - 3, y - 2, 2, 1); g.px('#dcc0c8', x + 2, y - 1); }
    g.slab(M.leather, [[4, 18], [44, 18], [39, 35], [9, 35]]); for (let r = 0; r < 4; r++) for (let x = 6 + r; x < 42 - r; x += 4) { g.px(M.leather.p[4], x + (r % 2) * 2, 20 + r * 4, 2, 2); g.px(M.leather.p[0], x + 2 + (r % 2) * 2, 20 + r * 4, 1, 3); } g.limb(M.leather, [[3.6, 18], [24, 19.4], [44.4, 18]], 1.9, 1.9, { v: .18 }); });
  const lantern = (x, y, k = 1) => { const w = Math.round(6 * k), h = Math.round(15 * k); P.rect('#0a0c10', x, y - 9 * k, 1, Math.ceil(9 * k)); P.rect('#3a2a20', x - w + 2, y - 2, w * 2 - 3, 2);
        P.rect('#0e0c10', x - w, y, w * 2 + 1, h); for (let j = 1; j < h - 2; j++) for (let i = -w + 1; i < w; i++) { const q = 1.15 - Math.hypot(i / w, (j - h * .55) / h * 1.5);
          P.set(x + i, y + j, pick(['#a83c1c', '#e8742a', '#ffb648', '#ffe89a', '#fffbe4'], q, x + i, y + j)); } P.rect('#1a1216', x - Math.round(w * .4), y + 1, 1, h - 2);
        P.rect('#1a1216', x + Math.round(w * .4), y + 1, 1, h - 2); P.rect('#7a5230', x - w, y + h - 2, w * 2 + 1, 2); P.rect('#e8a850', x - w, y + h - 2, w, 1);
        P.rect('#e8a850', x - w + 2, y - 2, 4, 1); };
  const halo = () => { for (let y = 0; y < 198; y++) for (let x = -OX; x < W + OX; x++) { const q = 1 - Math.hypot(x - lx, y - ly + 14) / 62; if (q <= 0) continue;
      const k = y * full.w + x + OX, c = full.d[k], f = Math.floor(q * q * 7 + dith(x + OX, y)) / 7; full.d[k] = (255 << 24 | Math.min(255, (c >> 16 & 255) + f * 14) << 16 | Math.min(255, (c >> 8 & 255) + f * 52) << 8 | Math.min(255, (c & 255) + f * 96)) >>> 0; } };
  // the wood at night: pale air low down between the trunks, each row of them darker as it comes nearer
  const NIGHT = ['#050b10', '#081419', '#0c2024', '#123030', '#1b443e', '#2a5c4e'];
  for (let y = 0; y < 212; y++) for (let x = -OX; x < W + OX; x++) P.set(x, y, pick(NIGHT, .2 + Math.exp(-(((y - 138) / 46) ** 2)) * .5 + (N(x * .35, y * .5, 2) - .5) * .34 + Math.exp(-(((x - 64) / 62) ** 2)) * .16, x, y, .9));
  for (const [far, n, seed] of [[1, 15, 3], [0, 9, 8]]) for (let i = 0; i < n; i++) {
    const x0 = -OX + (i + rnd(i, seed) * .8) * (W + 2 * OX) / n, near = !far && x0 > 0 && x0 < 126, w = (far ? 3 : 6) + rnd(seed, i) * (far ? 3 : 5), lean = (rnd(i, seed + 2) - .5) * .09;
    if (near) continue; // nothing dark right behind her
    for (let y = 0; y < 212; y++) { const c = x0 + (y - 100) * lean + (N(i * 9, y * .25, seed) - .5) * 4, r = w * (1 + Math.max(0, y - 168) * .012); for (let x = Math.ceil(c - r); x <= c + r; x++) P.set(x, y, pick(NIGHT, (far ? .3 : .1) + (x - c) / r * .07 + (N(x * 1.4, y * .25, seed) - .5) * .16, x, y)); }
  }
  for (const [x, y] of [[-96, 118], [-22, 104], [-8, 140], [132, 122], [150, 96], [214, 128], [236, 108], [-120, 150]]) { P.set(x, y, '#c8dc80'); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P.set(x + a, y + b, '#3e5c3c'); }

  // ---- behind the counter: what is too big for it ----
  put(plankBox(62, 44, true), -98, 200); put(rolls, -100, 156); put(barrel(armsIn), -34, 204);
  put(plankBox(58, 40), 168, 200); put(plankBox(46, 30, true), 172, 158, .95); put(shield, 128, 199); put(barrel(), 232, 204);

  // ---- the frame: two posts, a beam, and the awning over everything ----
  const post = x0 => { for (let y = 40; y < 200; y++) for (let x = -6; x <= 6; x++) { const X = x0 + x, e = Math.abs(x) === 6; P.set(X, y, e ? '#07080c' : pick(WOODR, .2 + warm(X, y) * .62 + (x0 < 60 ? x : -x) * .022 + (N(X * 1.6, y * .22, 4) - .5) * .4, X, y)); } for (const y of [78, 80, 82, 84]) for (let x = -7; x <= 7; x++) P.set(x0 + x, y + (x > 0 ? 1 : 0), pick(LINEN, .1 + warm(x0 + x, y) * .5 + (y % 4 ? .1 : 0), x0 + x, y)); };
  post(-66); post(188);
  for (let x = -OX; x < W + OX; x++) for (let y = 60; y < 69; y++) P.set(x, y, y === 68 ? '#07080c' : pick(WOODR, .2 + warm(x, y) * .6 - (y - 60) * .03 + (N(x * .25, y * 1.6, 6) - .5) * .4, x, y));
  const AWN = [['#100c1c', '#221a38', '#3a2c58', '#584478', '#80649a'], ['#201c20', '#443a38', '#74624e', '#a88e68', '#d8bc88']];
  for (let x = -OX; x < W + OX; x++) { const u = (x + 264) % 22, k = Math.floor((x + 264) / 22) % 2, hem = 62 + Math.sin(u / 22 * Math.PI) * 5.4; for (let y = 0; y <= hem; y++) P.set(x, y, y > hem - 1 ? '#07080c' : u < 1 ? AWN[k][0] : pick(AWN[k], .16 + warm(x, y) * .6 + Math.sin(u / 22 * Math.PI) * .12 + (y > 52 ? .1 : y > 50 ? -.14 : 0) + (N(x * 1.2, y * .3, 9) - .5) * .22, x, y)); }
  // hung from the beam, with air between one thing and the next
  put(herbs(M.moss), -122, 108); put(pan, -94, 124); put(herbs(M.green), -12, 106); put(garlic, 146, 115); put(satchel, 218, 120); put(herbs(M.moss), 250, 106);
  halo();
  // shoulders under the cloak
  P.area([[38, 136], [24, 144], [13, 160], [8, 200], [106, 200], [102, 164], [92, 148], [78, 137]], tones(CLOAK, 1.2, 1.7, .3, 11), 1.3, 9);
  P.area([[48, 140], [76, 140], [72, 168], [66, 200], [52, 200], [50, 168]], tones(LINEN, .8, 2, .3, 4), .8, 3);
    P.area([[50, 168], [74, 166], [74, 200], [48, 200]], tones(DARKCLOTH, .8, 2, .4, 3), .6, 2); for (const y of [172, 179, 186]) for (let k = 0; k < 8; k++) P.set(57 + k, y + (k >> 2), '#c88a40');
  P.area([[54, 122], [72, 122], [74, 142], [64, 150], [52, 142]], (x, y) => pick(SKIN, warm(x, y) * .7 - (y < 132 ? .2 : 0) + .05, x, y), .5);
  // hood thrown wide round the face
  P.area([[36, 142], [28, 124], [28, 96], [36, 74], [50, 62], [64, 59], [78, 64], [89, 78], [93, 98], [90, 122], [82, 142], [70, 150], [50, 150]], tones(CLOAK, .9, 1.1, .55, 14), 1.6, 12);
  P.area([[43, 128], [39, 106], [43, 86], [54, 75], [68, 74], [79, 84], [84, 100], [81, 120], [74, 134], [52, 138]], '#120810', .8);
  P.area([[45, 108], [47, 90], [57, 80], [70, 81], [78, 90], [80, 104], [78, 116], [71, 126], [64, 131], [57, 128], [49, 119]],
      (x, y) => { const side = (x - 45) / 36; let q = side * .8 + .1 + (N(x * 1.3, y * 1.3, 5) - .5) * .1; if (y < 96) q -= (96 - y) * .022; if (x > 60 && x < 63 && y > 106 && y < 115) q -= .16;
          if (Math.hypot((x - 54) / 6, (y - 104) / 4) < 1 || Math.hypot((x - 71) / 6, (y - 104) / 4) < 1) q -= .1; if (x >= 63 && x < 66 && y > 99 && y < 114) q += .1; if (y > 124) q -= .15;
          return pick(SKIN, q, x, y, .55); }, .4);
  P.area([[55, 127], [64, 132], [73, 126], [75, 140], [64, 146], [53, 140]], (x, y) => pick(['#3a1a22', '#5a2a2c', '#96503a', '#b86c44'], (x - 52) / 26 + (y - 136) * .03, x, y), .3);
  // eyes half shut, a knowing smile
  for (const [x, l] of [[50, 8], [67, 9]]) { P.rect('#1c0c14', x, 103, l, 1); P.rect('#1c0c14', x + 1, 102, l - 2, 1); P.rect('#1c0c14', x + 2, 104, 4, 3); P.rect('#2c7868', x + 3, 104, 3, 3);
      P.rect('#120810', x + 4, 104, 1, 3); P.rect('#fff0b8', x + 5, 104, 1, 1); P.set(x + 1, 104, '#c89870'); P.set(x + l - 1, 104, '#c89870'); P.rect('#96503a', x + 2, 108, 4, 1);
      for (let k = 0; k < l; k++) P.set(x + k, 98 - (k > 1 && k < l - 2 ? 1 : 0) + (x < 60 ? k > 5 : k < 2), '#45181c'); }
  P.rect('#5a2a2c', 61, 114, 2, 1); P.rect('#96503a', 64, 115, 2, 1); for (const [x, y, w] of [[56, 120, 2], [58, 121, 10], [68, 120, 2], [70, 119, 1]]) P.rect('#4a1820', x, y, w, 1); P.rect('#b84838', 60, 122, 7, 1); P.rect('#d86a48', 62, 123, 4, 1);
  // hair from under the hood, and the braid down one shoulder
  P.area([[40, 128], [39, 104], [43, 86], [54, 75], [68, 74], [79, 84], [84, 100], [83, 122], [79, 132], [77, 118], [79, 106], [76, 95], [69, 84], [65, 90], [57, 96], [50, 99], [47, 106],
        [47, 118], [50, 130]], tones(HAIR, 1, 2.6, .4, 7), .9, 5); for (const [x0, y0, x1, y1] of [[66, 77, 52, 96], [67, 78, 77, 94],
      [62, 76, 46, 92]]) for (let t = 0; t <= 1; t += .04) P.set(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * 3) * -3, '#45181c');
  for (let i = 0; i < 8; i++) { const y = 124 + i * 8, x = 42 - Math.sin(i * .5) * 3, w = 7.5 - i * .5;
      P.area([[x - w, y], [x, y + 3], [x + w, y - 2], [x + w - 1, y + 5], [x + 1, y + 11], [x - w + 1, y + 6]],
        (a, b) => pick(HAIR, warm(a, b) * .55 + .3 + (b - y < 3 ? .18 : -.08) + (N(a * 2.5, b * 1.2, i) - .5) * .25, a, b), .4, i); P.set(x, y + 4, '#1c0c14'); P.set(x + 1, y + 5, '#1c0c14'); }
    P.area([[34, 186], [45, 186], [44, 191], [35, 191]], tones(LINEN, .4), .4);
  P.area([[60, 146], [67, 146], [69, 152], [64, 158], [59, 152]], tones(['#5a3018', '#a86828', '#f0b848', '#fff0b0'], .5), .3); P.rect('#3c9c90', 62, 150, 4, 4); P.rect('#c8fff0', 63, 150, 1, 1);
  // the counter: worn planks, hands at rest, coins, a skull with a candle
  for (let y = 198; y < H; y++) for (let x = -OX; x < W + OX; x++) { const top = y < 212;
      P.set(x, y, top ? pick(WOODR, warm(x, y - 24) * .8 + .34 + (N(x * .5, y * 4, 8) - .5) * .4, x, y) : (x + 240) % 24 < 1 || y === 212 ? '#080a10' : pick(WOODR,
          .3 - (y - 212) * .004 + (N(x * 2.6, y * .4, 3) - .5) * .5, x, y)); }
  for (let x = -OX; x < W + OX; x++) P.set(x, 198, pick(WOODR, warm(x, 180) + .55, x, 198));
  // on the counter: what she sells, big enough to be known at a glance
  put(basket, -42, 212); put(icon('life'), 142, 212); put(icon('mana'), 168, 211); put(icon('elixir'), 234, 212); put(icon('bell'), 204, 211); put(icon('ash'), -112, 212); put(icon('hourglass'), -80, 211);
  P.area([[22, 196], [34, 184], [50, 186], [60, 194], [58, 203], [30, 205]], tones(CLOAK, .9, 1, .6, 21), 1, 3);
    P.area([[98, 196], [88, 184], [74, 186], [62, 195], [66, 204], [92, 205]], tones(CLOAK, .9, 1, .6, 22), 1, 4);
    P.area([[52, 195], [60, 192], [70, 194], [72, 200], [64, 204], [53, 202]], tones(SKIN, .4, 2, 2, 2), .4); for (const x of [57, 61, 65]) P.rect('#96503a', x, 199, 1, 4);
  for (const [x, n] of [[84, 3], [93, 6], [102, 2]]) for (let k = 0; k < n; k++) { P.rect('#6a3c10', x, 207 - k * 2, 8, 1); P.rect('#d89a34', x, 206 - k * 2, 8, 1); P.rect('#fff0b0', x + 5, 206 - k * 2, 2, 1); }
  P.area([[28, 212], [92, 212], [92, 244], [84, 250], [76, 243], [68, 252], [60, 244], [52, 252], [44, 243], [36, 250], [28, 244]],
      (x, y) => pick(CLOAK, .42 - (y - 212) * .005 + (N(x * 2, y * .3, 31) - .5) * .5, x, y), .8, 4);
    for (const [x, y, w, h] of [[59, 220, 2, 20], [54, 240, 12, 1], [47, 223, 26, 1], [47, 224, 1, 6], [72, 224, 1, 6], [43, 230, 9, 1], [45, 231, 5, 1], [68, 230, 9, 1],
      [70, 231, 5, 1]]) P.rect('#d89a44', x, y, w, h);
  put(scales, 0, 211);
  lantern(lx, ly - 24, 1.35);
  return full.done();
}
function drawMerchantPortrait(canvas) {
  canvas.width = 400; canvas.height = 180; // from above her hood down to the counter
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(sprite('portrait:miriel', mirielScene), 0, -48);
}
