'use strict';
// Miriel in her wagon, for the shop: 400 x 260, in the hand of the title picture. She stands in the middle,
// and is drawn with x counted from OX, where her own 120 columns begin.
// The dark comes first, and only what the lantern reaches is told.
function mirielScene() {
  const { N, rnd, pick, board, dith } = WILD, W = 120, H = 260, OX = 140, full = board(W + 2 * OX, H), lx = 96, ly = 84, R = 74;
  const P = { set: (x, y, c) => full.set(x + OX, y, c), rect: (c, x, y, w, h) => full.rect(c, x + OX, y, w, h),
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
    flask(112, A, GRN, 5); jar(128, A, VIO); bottle(143, A, RED, 17); flask(157, A, BLU, 4); books(166, A, 4); flask(197, A, VIO, 6); bottle(212, A, GRN, 14);
    books(-101, B, 3); jar(-76, B, RED); flask(-60, B, GRN, 6); bottle(-45, B, BLU, 16); flask(-32, B, VIO, 4); jar(-15, B, BLU); flask(2, B, VIO, 5); bottle(17, B, RED, 12);
    bottle(108, B, VIO, 13); flask(121, B, RED, 5); books(131, B, 5); flask(166, B, GRN, 6); jar(182, B, RED); bottle(197, B, BLU, 16); flask(211, B, RED, 4);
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
  // and her wares go on along the counter
  flask(-74, 206, RED, 6); flask(-58, 208, BLU, 4); books(-42, 207, 3); jar(132, 208, GRN); flask(150, 206, VIO, 6); bottle(166, 207, BLU, 12); flask(-92, 207, GRN, 5); jar(190, 208, RED); bottle(-110, 207, VIO, 13); jar(-127, 208, BLU); flask(210, 206, GRN, 5); books(224, 207, 4);
  P.area([[22, 196], [34, 184], [50, 186], [60, 194], [58, 203], [30, 205]], tones(CLOAK, .9, 1, .6, 21), 1, 3);
    P.area([[98, 196], [88, 184], [74, 186], [62, 195], [66, 204], [92, 205]], tones(CLOAK, .9, 1, .6, 22), 1, 4);
    P.area([[52, 195], [60, 192], [70, 194], [72, 200], [64, 204], [53, 202]], tones(SKIN, .4, 2, 2, 2), .4); for (const x of [57, 61, 65]) P.rect('#96503a', x, 199, 1, 4);
  for (const [x, n] of [[84, 3], [93, 6], [102, 2]]) for (let k = 0; k < n; k++) { P.rect('#4a2410', x, 207 - k * 2, 8, 2); P.rect('#f0b848', x, 206 - k * 2, 8, 1); P.rect('#fff0b0', x + 5, 206 - k * 2, 2, 1); }
  P.area([[6, 206], [6, 197], [11, 193], [17, 194], [20, 199], [18, 206]], tones(LINEN, .5), .4); P.rect('#0e0c10', 9, 198, 3, 3); P.rect('#0e0c10', 14, 198, 3, 3); P.rect('#d8c090', 11, 187, 4, 6); P.rect('#ffd070', 12, 183, 2, 4); P.rect('#fffbe4', 12, 185, 1, 2);
  P.area([[28, 212], [92, 212], [92, 244], [84, 250], [76, 243], [68, 252], [60, 244], [52, 252], [44, 243], [36, 250], [28, 244]],
      (x, y) => pick(CLOAK, .42 - (y - 212) * .005 + (N(x * 2, y * .3, 31) - .5) * .5, x, y), .8, 4);
    for (const [x, y, w, h] of [[59, 220, 2, 20], [54, 240, 12, 1], [47, 223, 26, 1], [47, 224, 1, 6], [72, 224, 1, 6], [43, 230, 9, 1], [45, 231, 5, 1], [68, 230, 9, 1],
      [70, 231, 5, 1]]) P.rect('#d89a44', x, y, w, h);
  lantern(lx, ly - 24, 1.35);
  return full.done();
}
function drawMerchantPortrait(canvas) {
  canvas.width = 400; canvas.height = 180; // from above her hood down to the counter
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(sprite('portrait:miriel', mirielScene), 0, -48);
}
