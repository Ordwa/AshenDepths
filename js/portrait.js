'use strict';
// Miriel at her counter, for the shop: 120 x 260, in the hand of the title picture.
// The dark comes first, and only what the lantern reaches is told.
function mirielScene() {
  const { N, rnd, pick, board, dith } = WILD, W = 120, H = 260, P = board(W, H), lx = 96, ly = 84, R = 74;
  const warm = (x, y) => Math.max(0, 1.12 - Math.hypot(x - lx, (y - ly) * .92) / R), tones = (ramp, fold = 1, sx = 2, sy = .32, s = 1) => (x, y) => pick(ramp, warm(x, y) * .82 + .1 + (N(x * sx, y * sy, s) - .5) * .5 * fold, x, y, .7);
  const CLOAK = ['#0a1018', '#1a1628', '#33203a', '#5e2f3c', '#984a34', '#d87a36', '#ffb860'], DARKCLOTH = ['#080d14', '#121522', '#241a2c', '#46242e', '#74382c', '#b05c30'],
      SKIN = ['#2a1420', '#5a2a2c', '#96503a', '#d48450', '#ffbc78', '#ffe0a4'], HAIR = ['#1c0c14', '#45181c', '#7c2c20', '#b84e24', '#ee8a34', '#ffc868'],
      WOODR = ['#0c0c12', '#20161a', '#3c2420', '#643a26', '#9a6030', '#dc9a48'], LINEN = ['#1a2028', '#38383c', '#6a5c4c', '#a88c60', '#e4c080', '#fff0b8'];
  const flask = (x, y, c, big = 0) => { const w = 5 + big; P.rect('#9a7a4a', x + 1, y - 2, w - 2, 2); P.rect('#1a2a30', x + 1, y, w - 2, 2);
        for (let j = 0; j < 6 + big; j++) for (let i = 0; i < w; i++) { if ((j === 0 || j === 5 + big) && (i === 0 || i === w - 1)) continue;
          P.set(x + i, y + 2 + j, j < 2 ? '#2c4448' : i === w - 1 ? c[0] : i > w - 3 && j < 4 ? c[3] : c[1 + (i + j > 4)]); } };
  const RED = ['#4a1018', '#8c1e24', '#d8402c', '#ffa070'], BLU = ['#102a50', '#1f5890', '#3c9cc8', '#a8f0f0'], GRN = ['#16381c', '#2f6a2c', '#74a838', '#dcf088'], VIO = ['#2a1648', '#54308c', '#9060d0', '#dcb8ff'];
  const lantern = (x, y, k = 1) => { const w = Math.round(6 * k), h = Math.round(15 * k); P.rect('#0a0c10', x, y - 9 * k, 1, Math.ceil(9 * k)); P.rect('#3a2a20', x - w + 2, y - 2, w * 2 - 3, 2);
        P.rect('#0e0c10', x - w, y, w * 2 + 1, h); for (let j = 1; j < h - 2; j++) for (let i = -w + 1; i < w; i++) { const q = 1.15 - Math.hypot(i / w, (j - h * .55) / h * 1.5);
          P.set(x + i, y + j, pick(['#a83c1c', '#e8742a', '#ffb648', '#ffe89a', '#fffbe4'], q, x + i, y + j)); } P.rect('#1a1216', x - Math.round(w * .4), y + 1, 1, h - 2);
        P.rect('#1a1216', x + Math.round(w * .4), y + 1, 1, h - 2); P.rect('#7a5230', x - w, y + h - 2, w * 2 + 1, 2); P.rect('#e8a850', x - w, y + h - 2, w, 1);
        P.rect('#e8a850', x - w + 2, y - 2, 4, 1); };
  const halo = () => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = 1 - Math.hypot(x - lx, y - ly) / (R * .72);
          if (q > 0 && q * .5 > dith(x, y)) { const k = y * W + x, c = P.d[k], r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255;
          P.d[k] = (255 << 24 | Math.min(255, b + 6) << 16 | Math.min(255, g + 26) << 8 | Math.min(255, r + 52)) >>> 0; } } };
  // behind the counter of her wagon: shelves in the dark, the lantern hanging, hood and braid
  for (let y = 34; y < 200; y++) for (let x = 0; x < W; x++) { const q = warm(x, y) * .72 + (N(x * .7, y * 2.6, 3) - .5) * .28; P.set(x, y, x % 20 < 1 ? '#080a10' : pick(WOODR, q, x, y)); }
  for (const y of [88, 136]) { const row = y < 100 ? [[6, RED, 2], [17, GRN, 1], [30, BLU, 3]] : [[3, VIO, 3], [15, BLU, 1], [108, RED, 2]]; for (const [x, c, b] of row) flask(x, y - 8 - b, c, b);
      for (let x = 0; x < W; x++) { P.set(x, y, pick(WOODR, warm(x, y) + .3, x, y)); for (let k = 1; k < 4; k++) P.set(x, y + k, pick(WOODR, warm(x, y) * .5, x, y)); } }
  halo();
  // awning: cloth heavy with night, lit from below
  for (let x = 0; x < W; x++) { const fold = x % 24, band = Math.floor(x / 24) % 2, end = 36 + Math.sin(fold / 24 * Math.PI) * 7 + N(x * 1.5, 2) * 3;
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
  for (let y = 198; y < H; y++) for (let x = 0; x < W; x++) { const top = y < 212;
      P.set(x, y, top ? pick(WOODR, warm(x, y - 24) * .8 + .34 + (N(x * .5, y * 4, 8) - .5) * .4, x, y) : x % 24 < 1 || y === 212 ? '#080a10' : pick(WOODR,
          .3 - (y - 212) * .004 + (N(x * 2.6, y * .4, 3) - .5) * .5, x, y)); }
  for (let x = 0; x < W; x++) P.set(x, 198, pick(WOODR, warm(x, 180) + .55, x, 198));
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
  return P.done();
}
function drawMerchantPortrait(canvas) {
  canvas.width = 220; canvas.height = 130;
  const art = sprite('portrait:miriel', mirielScene), g = canvas.getContext('2d'), side = (canvas.width - art.width) / 2, top = -48;
  g.imageSmoothingEnabled = false;
  g.drawImage(art, side, top);
  // beyond her, the shelves of her left go on, turned back and forth: a strip narrow enough to leave her out
  const strip = 22, tile = (x, turned) => { g.save(); g.translate(turned ? x + strip : x, top); g.scale(turned ? -1 : 1, 1); g.drawImage(art, 0, 0, strip, art.height, 0, 0, strip, art.height); g.restore(); };
  for (let i = 0; i * strip < side; i++) { tile(side - (i + 1) * strip, i % 2 === 0); tile(side + art.width + i * strip, i % 2 === 0); }
}
