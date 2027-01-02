'use strict';
// Miriel in her wagon, for the shop: 400 x 260, in the hand of the title picture. She stands in the middle,
// and is drawn with x counted from OX, where her own 120 columns begin.
// The dark comes first, and only what the lantern reaches is told.
function mirielScene() {
  const { N, rnd, pick, board, dith } = WILD, W = 120, H = 260, OX = 140, full = board(W + 2 * OX, H), lx = 126, ly = 86, R = 84;
  const P = { set: (x, y, c) => full.set(x + OX, y, c), rect: (c, x, y, w, h) => full.rect(c, x + OX, y, w, h),
    tint: (x, y, r, g, b) => { const k = y * full.w + x + OX, c = full.d[k]; full.d[k] = (255 << 24 | Math.min(255, (c >> 16 & 255) + b) << 16 | Math.min(255, (c >> 8 & 255) + g) << 8 | Math.min(255, (c & 255) + r)) >>> 0; },
    area: (pts, fill, rag, seed) => full.area(pts.map(([x, y]) => [x + OX, y]), typeof fill === 'function' ? (x, y) => fill(x - OX, y) : fill, rag, seed) };
  // the lantern at her side, and two candles far off that just tell the ends of the shelves
  const warm = (x, y) => Math.max(0, 1.12 - Math.hypot(x - lx, (y - ly) * .92) / R, .8 - Math.hypot(x + 62, y - 104) / 52, .72 - Math.hypot(x - 186, y - 100) / 50), tones = (ramp, fold = 1, sx = 2, sy = .32, s = 1) => (x, y) => pick(ramp, warm(x, y) * .82 + .1 + (N(x * sx, y * sy, s) - .5) * .5 * fold, x, y, .7);
  const CLOAK = ['#0a1018', '#1a1628', '#33203a', '#5e2f3c', '#984a34', '#d87a36', '#ffb860'], DARKCLOTH = ['#080d14', '#121522', '#241a2c', '#46242e', '#74382c', '#b05c30'],
      SKIN = ['#2a1420', '#5a2a2c', '#96503a', '#d48450', '#ffbc78', '#ffe0a4'], HAIR = ['#1c0c14', '#45181c', '#7c2c20', '#b84e24', '#ee8a34', '#ffc868'],
      WOODR = ['#0c0c12', '#20161a', '#3c2420', '#643a26', '#9a6030', '#dc9a48'], LINEN = ['#1a2028', '#38383c', '#6a5c4c', '#a88c60', '#e4c080', '#fff0b8'];
  const RED = ['#4a1018', '#8c1e24', '#d8402c', '#ffa070'], BLU = ['#102a50', '#1f5890', '#3c9cc8', '#a8f0f0'], GRN = ['#16381c', '#2f6a2c', '#74a838', '#dcf088'], VIO = ['#2a1648', '#54308c', '#9060d0', '#dcb8ff'];
  const GLASS = '#3a5a5c', DARK = '#06080c', CORK = '#9a7a4a';
  // a round flask standing on y: r is its belly
  const flask = (x, y, c, r = 5) => {
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) { const q = Math.hypot(i, j); if (q > r + 1) continue;
      P.set(x + i, y - r - 1 + j, q > r ? DARK : j < -r * .35 ? '#12262a' : c[i > r * .45 || j > r * .6 ? 1 : i < -r * .2 && j < r * .3 ? 3 : 2]); }
    P.rect(DARK, x - 2, y - 2 * r - 6, 5, 6); P.rect(GLASS, x - 1, y - 2 * r - 5, 3, 5); P.rect(CORK, x - 1, y - 2 * r - 7, 3, 2);
    P.rect('#f4fffa', x - Math.round(r * .5), y - r - 2, 1, 3); P.set(x - Math.round(r * .5) + 1, y - r - 4, '#f4fffa');
  };
  const bottle = (x, y, c, h = 16) => {
    P.rect(DARK, x - 4, y - h, 9, h); P.rect(c[2], x - 3, y - h + 5, 7, h - 6); P.rect(c[1], x + 1, y - h + 5, 3, h - 6); P.rect('#12262a', x - 3, y - h + 1, 7, 4);
    P.rect(DARK, x - 2, y - h - 5, 5, 6); P.rect(GLASS, x - 1, y - h - 4, 3, 5); P.rect(CORK, x - 1, y - h - 6, 3, 2); P.rect(c[3], x - 2, y - h + 5, 1, h - 7);
    P.rect('#c8b890', x - 3, y - h + 8, 7, 4); P.rect('#6a5c4c', x - 2, y - h + 9, 5, 1);
  };
  const jar = (x, y, c) => {
    P.rect(DARK, x - 6, y - 13, 13, 13); P.rect('#1c3034', x - 5, y - 12, 11, 11); P.rect(c[1], x - 5, y - 7, 11, 6); P.rect(c[2], x - 5, y - 7, 7, 5);
    P.rect(DARK, x - 5, y - 17, 11, 4); P.rect('#6a4a30', x - 4, y - 16, 9, 3); P.rect('#9a7a4a', x - 4, y - 16, 5, 1); P.rect('#8ab0a8', x - 4, y - 11, 1, 8);
  };
  const books = (x, y, n) => { let at = x; for (let k = 0; k < n; k++) { const w = 3 + (k * 5 + 1) % 3, h = 13 + (k * 7) % 6, c = [RED, BLU, GRN, VIO][(k + x + 400) % 4];
        P.rect(DARK, at - 1, y - h - 1, w + 2, h + 1); P.rect(c[1], at, y - h, w, h); P.rect(c[2], at, y - h, 1, h); P.rect('#d89a44', at, y - h + 3, w, 1); at += w + 2; } };
  const herbs = (x, y) => { P.rect('#5a4028', x, y, 1, 8); for (let k = 0; k < 26; k++) { const t = k / 26, i = Math.round((rnd(k, x) - .5) * 12 * t), j = 8 + Math.round(t * 16 + rnd(x, k) * 5);
        P.rect(k % 3 ? '#3a5a2c' : k % 2 ? '#74a838' : '#8a6a34', x + i, y + j, 2, 3); } P.rect('#c8a060', x - 1, y + 7, 3, 2); };
  // what stands on the two shelves, from one end of the wagon to the other, around her
  const stock = () => {
    const A = 88, B = 136;
    bottle(-94, A, VIO, 15); flask(-81, A, BLU, 5); books(-71, A, 4); jar(-42, A, GRN); flask(-27, A, RED, 6); bottle(-11, A, GRN, 13); flask(3, A, RED, 4); bottle(16, A, BLU, 14);
    bottle(143, A, RED, 17); flask(157, A, BLU, 4); books(166, A, 4); flask(197, A, VIO, 6); bottle(212, A, GRN, 14);
    books(-101, B, 3); jar(-76, B, RED); flask(-60, B, GRN, 6); bottle(-45, B, BLU, 16); flask(-32, B, VIO, 4); jar(-15, B, BLU); flask(2, B, VIO, 5); bottle(17, B, RED, 12);
    flask(121, B, RED, 5); books(131, B, 5); flask(166, B, GRN, 6); jar(182, B, RED); bottle(197, B, BLU, 16); flask(211, B, RED, 4);
    flask(-112, A, RED, 5); jar(-128, A, BLU); flask(226, A, BLU, 5); books(238, A, 4); bottle(-113, B, GRN, 14); flask(-128, B, VIO, 5); jar(226, B, VIO); bottle(241, B, GRN, 15); flask(254, B, BLU, 4);
    for (const [x, y] of [[-116, 36], [226, 37], [-66, 36], [-52, 38], [140, 37], [172, 35]]) herbs(x, y);
    for (const x of [-62, 186]) { P.rect('#d8c090', x - 2, 127, 4, 9); P.rect('#ffd070', x - 1, 122, 2, 5); P.rect('#fffbe4', x - 1, 125, 1, 2); P.rect('#4a2410', x - 4, 135, 8, 2); }
  };
  const lantern = (x, y, k = 1) => { const w = Math.round(6 * k), h = Math.round(15 * k); P.rect('#0a0c10', x, y - 9 * k, 1, Math.ceil(9 * k)); P.rect('#3a2a20', x - w + 2, y - 2, w * 2 - 3, 2);
        P.rect('#0e0c10', x - w, y, w * 2 + 1, h); for (let j = 1; j < h - 2; j++) for (let i = -w + 1; i < w; i++) { const q = 1.15 - Math.hypot(i / w, (j - h * .55) / h * 1.5);
          P.set(x + i, y + j, pick(['#a83c1c', '#e8742a', '#ffb648', '#ffe89a', '#fffbe4'], q, x + i, y + j)); } P.rect('#1a1216', x - Math.round(w * .4), y + 1, 1, h - 2);
        P.rect('#1a1216', x + Math.round(w * .4), y + 1, 1, h - 2); P.rect('#7a5230', x - w, y + h - 2, w * 2 + 1, 2); P.rect('#e8a850', x - w, y + h - 2, w, 1);
        P.rect('#e8a850', x - w + 2, y - 2, 4, 1); };
  const halo = () => { for (let y = 0; y < H; y++) for (let x = -OX; x < W + OX; x++) { const q = 1 - Math.hypot(x - lx, y - ly) / (R * .72);
          if (q > 0 && q * .5 > dith(x + OX, y)) { const k = y * full.w + x + OX, c = full.d[k], r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255;
          full.d[k] = (255 << 24 | Math.min(255, b + 6) << 16 | Math.min(255, g + 26) << 8 | Math.min(255, r + 52)) >>> 0; } } };
  // behind the counter of her wagon: planks in the dark, two long shelves on their brackets
  for (let y = 34; y < 200; y++) for (let x = -OX; x < W + OX; x++) { const q = warm(x, y) * .62 + (N(x * .7, y * 2.6, 3) - .5) * .28; P.set(x, y, (x + 400) % 20 < 1 ? '#080a10' : pick(WOODR, q, x, y)); }
  for (const y of [88, 136]) { for (let x = -OX; x < W + OX; x++) { P.set(x, y, pick(WOODR, warm(x, y) + .34, x, y)); for (let k = 1; k < 5; k++) P.set(x, y + k, k === 4 ? '#06080c' : pick(WOODR, warm(x, y) * .5 + .08, x, y)); }
    for (const x of [-136, -88, -38, 8, 118, 176, 234]) for (let k = 0; k < 9; k++) P.rect(k < 2 ? '#3c2420' : '#14100f', x, y + 5 + k, Math.max(1, 6 - k), 1); }
  stock();
  halo();
  // awning: cloth heavy with night, lit from below
  for (let x = -OX; x < W + OX; x++) { const fold = (x + 240) % 24, band = Math.floor((x + 240) / 24) % 2, end = 36 + Math.sin(fold / 24 * Math.PI) * 7 + N(x * 1.5, 2) * 3;
      for (let y = 0; y < end; y++) P.set(x, y, pick(band ? LINEN : CLOAK, warm(x, y) * .75 + (band ? .12 : .06) + (y / 40) * .12 + (N(x * 1.8, y * .3, 9) - .5) * .4, x, y));
      P.set(x, end, '#05080c'); }
  const counter = () => {
  // the counter: worn planks, hands at rest, coins, a skull with a candle
    for (let y = 198; y < H; y++) for (let x = -OX; x < W + OX; x++) { const top = y < 212;
        P.set(x, y, top ? pick(WOODR, warm(x, y - 24) * .8 + .34 + (N(x * .5, y * 4, 8) - .5) * .4, x, y) : (x + 240) % 24 < 1 || y === 212 ? '#080a10' : pick(WOODR,
            .3 - (y - 212) * .004 + (N(x * 2.6, y * .4, 3) - .5) * .5, x, y)); }
    for (let x = -OX; x < W + OX; x++) P.set(x, 198, pick(WOODR, warm(x, 180) + .55, x, 198));
    // and her wares go on along the counter
    flask(-74, 206, RED, 6); flask(-58, 208, BLU, 4); books(-42, 207, 3); jar(132, 208, GRN); flask(150, 206, VIO, 6); bottle(166, 207, BLU, 12); flask(-92, 207, GRN, 5); jar(190, 208, RED); bottle(-110, 207, VIO, 13); jar(-127, 208, BLU); flask(210, 206, GRN, 5); books(224, 207, 4);
  };
  const clutter = () => {
  for (const [x, n] of [[84, 3], [93, 6], [102, 2]]) for (let k = 0; k < n; k++) { P.rect('#6a3c10', x, 207 - k * 2, 9, 1); P.rect('#d89a34', x, 206 - k * 2, 9, 1); P.rect('#fff0b0', x + 5, 206 - k * 2, 2, 1); }
    P.area([[6, 206], [6, 197], [11, 193], [17, 194], [20, 199], [18, 206]], tones(LINEN, .5), .4); P.rect('#0e0c10', 9, 198, 3, 3); P.rect('#0e0c10', 14, 198, 3, 3); P.rect('#d8c090', 11, 187, 4, 6); P.rect('#ffd070', 12, 183, 2, 4); P.rect('#fffbe4', 12, 185, 1, 2);
    P.area([[28, 212], [92, 212], [92, 244], [84, 250], [76, 243], [68, 252], [60, 244], [52, 252], [44, 243], [36, 250], [28, 244]],
        (x, y) => pick(CLOAK, .42 - (y - 212) * .005 + (N(x * 2, y * .3, 31) - .5) * .5, x, y), .8, 4);
      for (const [x, y, w, h] of [[59, 220, 2, 20], [54, 240, 12, 1], [47, 223, 26, 1], [47, 224, 1, 6], [72, 224, 1, 6], [43, 230, 9, 1], [45, 231, 5, 1], [68, 230, 9, 1],
        [70, 231, 5, 1]]) P.rect('#d89a44', x, y, w, h);
  };
  lantern(lx, ly - 24, 1.35);
  counter();
  miriel(P, { N, rnd, pick });
  clutter();
  return full.done();
}

// Her, from the hood down to the hands on the counter. Everything is a stroke with a round back: the light
// comes from the lantern at her left hand (our right), a cold edge tells the other side.
function miriel(P, { N, rnd, pick }) {
  const HAIR = ['#1a0a10', '#3c1418', '#6c2420', '#a04022', '#d46c2c', '#f4a04c', '#ffd490'], SKIN = ['#3a1a20', '#6a3430', '#9c5840', '#c8845a', '#e8b080', '#f8d4a4', '#ffeaca'], HOOD = ['#0c0a16', '#1c1630', '#33264e', '#50386a', '#7a5078', '#b07a78', '#e8b084'],
    DRESS = ['#0a1014', '#16242a', '#24404a', '#3a6068', '#5e8a86', '#9cc0a8'], LINEN = ['#2c2830', '#57504e', '#8c7f6c', '#beac88', '#e8d6a8', '#fff2cc'], GOLD = ['#3c2208', '#7a4a14', '#b87c24', '#e8b448', '#fff0b0'];
  const ease = t => t * t * (3 - 2 * t), curve = pts => t => { const n = pts.length - 1, a = pts.slice(); for (let k = n; k > 0; k--) for (let i = 0; i < k; i++) a[i] = [a[i][0] + (a[i + 1][0] - a[i][0]) * t, a[i][1] + (a[i + 1][1] - a[i][1]) * t]; return a[0]; };
  // a rope of colour along a curve: thick `w0` at the start, `w1` in the middle, `w2` at the end
  const rope = (ramp, pts, [w0, w1, w2], o = {}) => {
    const at = curve(pts), n = Math.ceil(pts.reduce((l, p, i) => i ? l + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0) * 1.6), done = new Map();
    for (let i = 0; i <= n; i++) {
      const t = i / n, [x, y] = at(t), w = t < .5 ? w0 + (w1 - w0) * ease(t * 2) : w1 + (w2 - w1) * ease(t * 2 - 1);
      for (let b = Math.floor(y - w); b <= y + w; b++) for (let a = Math.floor(x - w); a <= x + w; a++) {
        const nx = (a - x) / (w + .01), ny = (b - y) / (w + .01), d = nx * nx + ny * ny; if (d > 1) continue;
        const key = a * 1000 + b, q = (o.v || 0) + .44 + nx * .3 - ny * .2 - d * .12 + (o.shine ? Math.exp(-(((t - o.shine) / .13) ** 2)) * .3 : 0);
        const old = done.get(key); if (old === undefined || d < old[1]) done.set(key, [q, d]);
      }
    }
    for (const [key, [q]] of done) { const a = Math.floor((key + 500) / 1000), b = key - a * 1000; if (o.clip && !o.clip(a, b)) continue; P.set(a, b, pick(ramp, q + (N(a * .9, b * .9, 5) - .5) * (o.grain ?? .12), a, b, .45)); }
  };
  const fill = (ramp, pts, q, seed = 3, rag = .4) => P.area(pts, (x, y) => pick(ramp, q(x, y) + (N(x * .8, y * .5, seed) - .5) * .14, x, y, .45), rag, seed);

  // the hood, pushed back: its inside dark, its rim a thick roll of cloth
  fill(HOOD, [[20, 150], [24, 118], [30, 88], [42, 64], [58, 53], [72, 53], [90, 64], [102, 88], [107, 118], [112, 150]], (x, y) => .1 + Math.max(0, (x - 64) / 52) * .34 + (y < 66 ? .08 : 0), 7, 1);
  fill(['#07060c', '#0e0a14', '#180f1c', '#241420'], [[32, 150], [33, 112], [40, 84], [52, 68], [66, 64], [80, 69], [92, 86], [97, 112], [98, 150]], (x, y) => .2 + (x - 64) * .008, 2);
  // shoulders and cloak, falling in long folds
  fill(HOOD, [[40, 134], [24, 142], [10, 156], [2, 178], [-2, 204], [130, 204], [126, 178], [118, 156], [104, 142], [88, 134]], (x, y) => .16 + Math.max(0, x - 56) / 74 * .38 - (y - 140) * .002, 11, 1);
  for (const [a, b, c, v] of [[30, 18, 8, -.1], [38, 30, 22, -.04], [22, 10, 2, -.14], [92, 104, 112, .12], [100, 114, 123, .2], [86, 94, 98, .04]]) rope(HOOD, [[a, 142], [b, 164], [c, 203]], [1.5, 4, 5], { v: v - .06, grain: .16 });
  // the dress between the folds: linen at the neck, a laced bodice
  fill(LINEN, [[46, 136], [84, 136], [82, 154], [66, 164], [48, 154]], (x, y) => .24 + (x - 46) / 38 * .5 - (y > 156 ? .1 : 0), 4);
  fill(DRESS, [[46, 152], [56, 159], [66, 162], [76, 159], [86, 152], [88, 178], [92, 204], [40, 204], [44, 178]], (x, y) => .14 + Math.max(0, x - 46) / 44 * .5 - Math.abs(y - 172) * .002, 9);
  for (let i = 0; i < 6; i++) { const y = 165 + i * 6; for (let k = 0; k <= 10; k++) { P.set(61 + k, y + Math.round(k * .4), '#c89048'); P.set(71 - k, y + Math.round(k * .4), k > 3 && k < 7 ? '#c89048' : '#8a5a2c'); } P.rect('#f0c878', 60, y, 2, 2); P.rect('#f0c878', 71, y, 2, 2); }
  // neck, in the shade of the chin
  fill(SKIN, [[58, 120], [75, 120], [75.6, 136], [84, 146], [66, 156], [48, 146], [57, 136]], (x, y) => (y < 133 ? .12 : .3) + (x - 50) / 34 * .34, 6);
  for (const [a, b] of [[[52, 146], [62, 149]], [[80, 145], [70, 149]]]) for (let t = 0; t <= 1; t += .08) P.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, '#9c5840');

  // the hair behind the neck
  for (let i = 0; i < 9; i++) { const s = i / 8; rope(HAIR, [[46 - s * 4, 84], [38 + s * 2, 110], [40 + s * 7, 142 - s * 6]], [3, 5, 3], { v: -.2 }); rope(HAIR, [[86, 84], [95 - s * 3, 108], [92 - s * 8, 140 - s * 3]], [3, 5, 2], { v: -.1 }); }

  // ---- the face: half its width at each height, then light as on a round thing ----
  const CX = 66, W = [[72, 13], [80, 18.5], [90, 20.4], [98, 20.6], [106, 19.6], [113, 17], [119, 12.6], [124, 7.6], [127, 3.4]], half = y => { for (let i = 1; i < W.length; i++) if (y <= W[i][0]) { const [a, b] = W[i - 1], [c, d] = W[i]; return b + (d - b) * (y - a) / (c - a); } return 0; };
  const spot = (x, y, cx, cy, rx, ry) => Math.max(0, 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2);
  const inFace = (x, y) => y >= 72 && y <= 127 && Math.abs(x - CX) <= half(y);
  for (let y = 72; y <= 127; y++) for (let x = CX - 21; x <= CX + 21; x++) {
    if (!inFace(x, y)) continue;
    const nx = (x - CX) / (half(y) + .5), nz = Math.sqrt(Math.max(0, 1 - nx * nx)), ny = (y - 98) / 30;
    let q = .2 + nz * .36 + nx * .2 - ny * .1;
    q -= spot(x, y, 57, 99, 8, 6) * .16 + spot(x, y, 76, 99, 8, 6) * .12; // the sockets
    q += spot(x, y, 80, 108, 7, 6) * .14 + spot(x, y, 54, 109, 7, 5) * .05 + spot(x, y, 67, 121, 5, 3) * .1 + spot(x, y, 69, 90, 12, 6) * .06; // cheeks, chin, brow
    if (x >= 64 && x <= 65 && y > 96 && y < 112) q -= .11; if (x >= 67 && x <= 69 && y > 95 && y < 111) q += .12; // the nose: one side dark, the other lit
    if (y > 112 && y < 115 && Math.abs(x - 67) < 4) q -= .14; if (y > 121 && Math.abs(nx) > .5) q -= .1;
    q -= Math.max(0, 84 - y) * .02; // what the hair shades
    P.set(x, y, pick(SKIN, q + (N(x * .6, y * .6, 5) - .5) * .05, x, y, .3));
  }
  for (const [x, y, k] of [[50, 109, 0], [53, 111, 0], [56, 109, 0], [80, 109, 1], [83, 110, 1], [78, 111, 1], [76, 109, 1], [64, 105, 0], [70, 106, 1]]) P.set(x, y, k ? '#d08a5c' : '#9c5840'); // freckles
  // eyes: a heavy lid, an iris of sea green, light in it
  for (const [cx, near] of [[57, 0], [76, 1]]) {
    const dir = near ? 1 : -1, skin = near ? '#9c5840' : '#6a3430';
    for (let i = -5; i <= 5; i++) { const top = 99 + Math.round((i * i) * .06 - (i * dir > 2 ? 1 : 0)), low = 103 - Math.round((i * i) * .07);
      for (let y = top; y <= low; y++) P.set(cx + i, y, y === top ? '#1a0a10' : Math.abs(i) === 5 ? '#6a3430' : near ? '#e6dcc4' : '#c4b6a4'); P.set(cx + i, top - 1, Math.abs(i) < 5 ? '#3c1418' : '#1a0a10'); if (Math.abs(i) < 5) { P.set(cx + i, top - 2, near ? '#c8845a' : '#9c5840'); P.set(cx + i, top - 3, skin); P.set(cx + i, low + 1, skin); } }
    for (const k of [5, 6, 7]) P.set(cx + dir * k, 99 - (k - 5), '#1a0a10');
    for (let y = 100; y <= 103; y++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(y - 101) < 4) P.set(cx + i, y, y < 101 ? '#123c3c' : Math.abs(i) === 2 || y === 103 ? '#1c6660' : '#3ca890');
    P.rect('#08100f', cx, 100, 1, 3); P.set(cx + 1, 100, '#f8fff4'); P.set(cx - 1, 102, '#8ae8c8');
    for (let i = -6; i <= 6; i++) { const u = i * dir, y = 94 - Math.round(2.6 * Math.cos((u - 2) / 5)) - near; P.set(cx + i, y, '#5a201c'); if (u < 4) P.set(cx + i, y + 1, '#7c3424'); }
  }
  // the tip of the nose, a smile that knows the price
  P.rect('#6a3430', 63, 112, 2, 1); P.rect('#6a3430', 69, 112, 2, 1); P.rect('#ffeaca', 68, 109, 2, 2); P.rect('#c8845a', 65, 112, 4, 1);
  for (let i = -7; i <= 8; i++) { const y = 117 - Math.round(i * i * .034 + (i > 5 ? .8 : 0)); P.set(67 + i, y, '#5a1c20'); if (i > -6 && i < 7) { if (Math.abs(i) < 6) P.set(67 + i, y - 1, Math.abs(i) < 2 ? '#a84840' : '#98403a'); if (Math.abs(i) < 5) { P.set(67 + i, y + 1, i > 0 ? '#d87a60' : '#b85a4c'); if (Math.abs(i) < 4) P.set(67 + i, y + 2, i > 0 && i < 3 ? '#f0a488' : '#a84c42'); } } }
  P.set(59, 114, '#9c5840'); P.set(76, 112, '#9c5840'); P.rect('#9c5840', 64, 121, 6, 1);

  // ---- the hair: many locks from one parting, over the brow and down past the cheeks ----
  const locks = (from, mid, to, n, w, v, shine, seed) => { for (let i = 0; i < n; i++) { const s = n > 1 ? i / (n - 1) : 0, mix = (a, b) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s], j = (rnd(i, seed) - .5) * 3; rope(HAIR, [mix(...from), mix(...mid).map((c, k) => k ? c : c + j), mix(...to).map((c, k) => k ? c + j * 2 : c)], w, { v: v + (rnd(seed, i) - .5) * .22, shine }); } };
  locks([[58, 68], [72, 66]], [[44, 62], [40, 72]], [[38, 104], [44, 96]], 9, [3, 4, 2.6], -.06, .3, 3); // the crown, far side
  locks([[72, 66], [64, 66]], [[92, 62], [92, 74]], [[93, 104], [88, 98]], 9, [3, 4, 2.6], .08, .34, 8); // and the side of the light
  locks([[72, 69], [71, 71]], [[56, 72], [60, 78]], [[43, 96], [48, 90]], 6, [1.6, 3, 1], .06, .4, 5); // the fringe, swept aside
  locks([[72, 69], [74, 71]], [[84, 72], [82, 78]], [[89, 98], [86, 92]], 5, [1.6, 2.6, 1], .16, .4, 6);
  locks([[43, 92], [46, 94]], [[39, 110], [44, 110]], [[44, 130], [47, 126]], 4, [2, 2.8, .8], -.04, .4, 12); locks([[89, 92], [87, 94]], [[93, 110], [88, 110]], [[90, 132], [86, 124]], 4, [2, 2.8, .8], .14, .4, 14);
  locks([[73, 70], [70, 72]], [[62, 74], [64, 82]], [[45, 92], [51, 84]], 6, [1.8, 3, .8], .04, .45, 21); locks([[73, 70], [74, 73]], [[80, 74], [80, 80]], [[88, 92], [83, 84]], 4, [1.8, 2.6, .8], .16, .45, 23); // lower on the brow
  for (const p of [[[70, 69], [54, 74], [47, 100], [50, 112]], [[74, 69], [86, 78], [85, 100], [82, 110]]]) rope(HAIR, p, [.8, 1, .5], { v: .14, grain: .05 }); // two loose threads

  // the hood's rim comes back over, lit where the lantern finds it
  rope(HOOD, [[30, 148], [24, 104], [42, 62], [64, 57]], [5, 5.4, 4], { v: -.12 }); rope(HOOD, [[102, 148], [110, 104], [90, 62], [64, 57]], [5.4, 5.8, 4], { v: .14 });
  for (const [p, c] of [[[[36, 146], [30, 106], [46, 69], [64, 62]], '#0c0a16'], [[[96, 146], [103, 106], [86, 69], [64, 62]], '#1c1630']]) { const at = curve(p); for (let t = 0; t <= 1; t += .008) P.set(...at(t), c); }

  // the braid over her shoulder: each turn laid on the one before
  for (let i = 0; i < 9; i++) { const y = 128 + i * 6.4, x = 40 - Math.sin(i * .36) * 5 + i * .5, w = 6.6 - i * .34, s = i % 2 ? 1 : -1; rope(HAIR, [[x + s * w, y - 2.5], [x + s * w * .5, y + 4.5], [x - s * w * .7, y + 8]], [2, 3.6 - i * .14, 1.4], { v: .04 + (s > 0 ? .08 : -.04), shine: .35 }); }
  rope(GOLD, [[37.5, 187], [43.5, 187]], [1.8, 2, 1.8]); for (const d of [-2, 0, 2.4]) rope(HAIR, [[40.5, 189], [40.5 + d, 193], [40 + d * 1.6, 197]], [1.6, 1.8, .6], { v: .06 });
  // the clasp of the cloak
  rope(GOLD, [[50, 149], [58, 155], [66, 156]], [1, 1, 1], { v: -.1 }); rope(GOLD, [[84, 148], [76, 154], [66, 156]], [1, 1, 1], { v: .1 }); rope(GOLD, [[66, 156], [66.1, 156]], [5, 5, 5]); rope(['#06201e', '#0f4640', '#228074', '#48c0a4', '#c8ffe8'], [[66, 156], [66.1, 156]], [3, 3, 3], { v: .06, grain: 0 }); P.rect('#f0fff8', 65, 154, 1, 1);

  // ---- hands: one rests on the wood, the other holds up what she would sell you ----
  const finger = (pts, v) => rope(SKIN, pts, [1.7, 1.7, 1.2], { v, grain: .04 });
  rope(HOOD, [[14, 168], [8, 196], [26, 201], [42, 200]], [8, 8, 6], { v: -.1 }); rope(LINEN, [[42, 196], [43, 204]], [2.4, 2.6, 2.4], { v: -.12 });
  rope(SKIN, [[45, 200], [52, 201]], [3.6, 4, 3], { v: -.02, grain: .04 }); for (const [i, l] of [[0, 8], [1, 9.5], [2, 9], [3, 7]]) finger([[52, 197.6 + i * 2.5], [55 + l * .4, 197 + i * 2.5], [53 + l, 199.6 + i * 2.3]], .04 - i * .05);
  rope(HOOD, [[116, 166], [126, 192], [112, 200]], [8, 9, 8], { v: .1 }); rope(HOOD, [[112, 200], [110, 186], [105, 176]], [8, 7.4, 6.6], { v: .14 }); rope(LINEN, [[100, 176], [108, 172]], [2.2, 2.4, 2.2], { v: .12 });
  rope(SKIN, [[104, 172], [102, 166]], [4, 4.4, 4], { v: .06, grain: .04 });
  const cx = 98, cy = 160, AQUA = ['#062a2c', '#0e5450', '#1f9484', '#5ce0b8', '#d8fff0'];
  for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const d = Math.hypot(i, j); if (d > 8.6) continue; P.set(cx + i, cy + j, d > 7.7 ? '#0a1416' : j < -3 ? (i < -3 && j < -4 ? '#8ab4ac' : '#1c3436') : pick(AQUA, .74 - d * .05 + (N(i * .8, j * .8, 2) - .5) * .3 - (i < -3 ? .1 : 0), cx + i, cy + j, .4)); }
  P.rect('#0a1416', cx - 3, cy - 16, 7, 8); P.rect('#35504f', cx - 2, cy - 15, 5, 7); P.rect('#8ab4ac', cx - 1, cy - 15, 1, 7); P.rect('#3a2414', cx - 2, cy - 19, 5, 4); P.rect('#8a5e38', cx - 2, cy - 19, 3, 3); P.rect('#e8fff8', cx - 5, cy - 2, 1, 4); P.rect('#e8fff8', cx - 4, cy - 4, 1, 2);
  for (const [i, v] of [[0, .12], [1, .08], [2, .02]]) finger([[104, 158 + i * 4], [100, 160.4 + i * 3.6], [95.4 + i, 161.6 + i * 3.2]], v); finger([[105, 164], [106, 156], [102.6, 151.6]], .16);
  // its glow on the cloth and on her chin
  for (let y = 138; y < 182; y++) for (let x = 74; x < 122; x++) { const q = 1 - Math.hypot(x - cx, y - cy) / 24; if (q > .1 && Math.hypot(x - cx, y - cy) > 9 && q * .5 > N(x * 7, y * 7, 1) - .12 && (x + y) % 2) P.tint?.(x, y, 8, 34, 28); }
}
function drawMerchantPortrait(canvas) {
  canvas.width = 400; canvas.height = 180; // from above her hood down to the counter
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(sprite('portrait:miriel', mirielScene), 0, -48);
}
