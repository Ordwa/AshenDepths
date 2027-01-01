'use strict';
// Mirel at her counter, for the shop: 120 x 260, in straight cuts and few tones.
// Each piece is an outline that gets lit from the left and reduced to the steps of its ramp.
const MIREL_ART = (() => {
// painter with volume: each shape is drawn as a path, inflated, lit, and reduced to a few tones
function Relief(W, Hh) {
  const w0 = W, h0 = Hh;
  const c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), t = document.createElement('canvas'); t.width = W; t.height = Hh; const tg = t.getContext('2d', { willReadFrequently: true });
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const maskOf = d => { tg.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, W, Hh); tg.setTransform(api.k, 0, 0, api.k, api.ox, api.oy); tg.fillStyle = '#fff'; tg.fill(typeof d === 'string' ? new Path2D(d) : d); const a = tg.getImageData(0, 0, W, Hh).data, m = new Uint8Array(W * Hh); for (let i = 0; i < m.length; i++) m[i] = a[i * 4 + 3] > 120; return m; };
  const api = { c, g, w: W, h: Hh, ox: 0, oy: 0, k: 1,
    at(x, y, k = 1) { api.ox = x; api.oy = y; api.k = k; return api; },
    // ramp: dark to light; R: how deep the roundness goes; lift: brightness; line: outline colour or null; clip: path to stay in
    shape(d, ramp, { R = 10, lift = 0, line = '#1a0f1c', clip, light = [-.5, -.68, .54], rim, rimDir = [.9, .1], gradY = 0, soft = 2 } = {}) {
      const M = maskOf(d); if (clip) { const k = maskOf(clip); for (let i = 0; i < M.length; i++) M[i] &= k[i]; }
      let bx0 = W, bx1 = -1, by0 = Hh, by1 = -1; for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) if (M[y * W + x]) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      if (bx1 < 0) return api; bx0 -= 2; by0 -= 2; const w = bx1 - bx0 + 3, h = by1 - by0 + 3, m = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x + bx0, Y = y + by0; if (X >= 0 && Y >= 0 && X < W && Y < Hh) m[y * w + x] = M[Y * W + X]; }
      // where the picture ends the shape goes on
      const cutL = bx0 < -1, cutT = by0 < -1, cutR = bx0 + w > W + 1, cutB = by0 + h > Hh + 1, out = (x, y) => (cutL && x + bx0 < 0) || (cutT && y + by0 < 0) || (cutR && x + bx0 >= W) || (cutB && y + by0 >= Hh);
      if (cutL || cutT || cutR || cutB) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (out(x, y)) { const X = Math.min(W - 1, Math.max(0, x + bx0)), Y = Math.min(Hh - 1, Math.max(0, y + by0)); m[y * w + x] = M[Y * W + X]; }
      g.save(); g.translate(bx0, by0);
      const D = new Float32Array(w * h); for (let i = 0; i < D.length; i++) D[i] = m[i] ? 1e3 : 0;
      const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 1e3 : D[y * w + x];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x]) D[y * w + x] = Math.min(D[y * w + x], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.41, at(x + 1, y - 1) + 1.41);
      for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) if (m[y * w + x]) D[y * w + x] = Math.min(D[y * w + x], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.41, at(x - 1, y + 1) + 1.41);
      let H = D.map(d => { const q = Math.min(d, R) / R; return Math.sqrt(Math.max(0, 1 - (1 - q) ** 2)) * R; });
      for (let n = 0; n < soft; n++) { const B = new Float32Array(H.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!m[i]) continue; let s = 0, k = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h) { s += H[Y * w + X]; k++; } } B[i] = s / k; } H = B; }
      if (line) { g.fillStyle = line; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!m[y * w + x] && ((x && m[y * w + x - 1]) || (x < w - 1 && m[y * w + x + 1]) || (y && m[y * w - w + x]) || (y < h - 1 && m[y * w + w + x]))) g.fillRect(x, y, 1, 1); }
      const hat = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : H[y * w + x];
      let y0 = h, y1 = 0; for (let i = 0; i < m.length; i++) if (m[i]) { y0 = Math.min(y0, i / w | 0); y1 = Math.max(y1, i / w | 0); }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!m[i]) continue;
        const nx = hat(x - 1, y) - hat(x + 1, y), ny = hat(x, y - 1) - hat(x, y + 1), nz = 1.6, l = Math.hypot(nx, ny, nz);
        let v = (nx * light[0] + ny * light[1] + nz * light[2]) / l * .5 + .42 + lift - gradY * (y - y0) / Math.max(1, y1 - y0);
        g.fillStyle = ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
        if (rim && D[i] <= 1.5 && (nx * rimDir[0] + ny * rimDir[1]) / l > .25) g.fillStyle = rim;
        g.fillRect(x, y, 1, 1); }
      g.restore(); return api; },
    r(col, x, y, a = 1, b = 1) { g.fillStyle = col; g.fillRect(Math.round(x * api.k + api.ox), Math.round(y * api.k + api.oy), Math.max(1, Math.round(a * api.k)), Math.max(1, Math.round(b * api.k))); return api; },
    dots(col, list) { g.fillStyle = col; for (const [x, y, a = 1, b = 1] of list) api.r(col, x, y, a, b); return api; },
    img(im, x, y, k = 1) { g.imageSmoothingEnabled = false; g.drawImage(im, x, y, im.width * k, im.height * k); return api; },
  };
  return api;
}
const RAMP = { skin: ['#a85a48', '#d88a68', '#f2b48c', '#ffd2aa', '#ffe4c4'], hair: ['#4a1622', '#7c2a26', '#b0442c', '#dc6e3a', '#f8a058'], cloak: ['#281a54', '#402c80', '#5e44ac', '#8062cc', '#a88ae8'], cream: ['#8a7058', '#c0a684', '#e4d2ae', '#f8ecd0', '#fffaea'], gold: ['#7a4410', '#b87818', '#e8ac34', '#ffd868', '#fff4b8'], leather: ['#3a1c14', '#5e3020', '#8a4a2c', '#b46c3e', '#d8945a'], teal: ['#105a58', '#1c8a84', '#40c8b8', '#90f0e0', '#eafffa'] };
const nz = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
// Mirel in straight cuts: planes and locks of hair, no compass work
const poly = (...p) => 'M' + p.map(q => q.join(' ')).join('L') + 'Z';
function paint(items) {
  const p = Relief(120, 260), C = RAMP.cloak, H = RAMP.hair, S = RAMP.skin, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const flat = (col, ...pts) => p.shape(poly(...pts), [col], { R: 1, line: null, soft: 0 });
  // the back of the shop, lit by the lantern in dithered steps
  const WALL = ['#1c0e14', '#2a151a', '#3c2020', '#54301f', '#744622', '#99632c'];
  for (let y = 0; y < 200; y++) for (let x = 0; x < 120; x++) { const d = Math.hypot(x - 100, (y - 68) * .9), v = Math.max(0, 1 - d / 105), plank = x % 17, g0 = nz(x, y >> 3) * .1, q = v * 4.2 + g0 + (plank === 1 ? .35 : 0), i = Math.floor(q), f = q - i; p.r(plank === 0 ? '#150a10' : WALL[Math.min(5, i + (f > (B[(y & 3) * 4 + (x & 3)] + .5) / 16 ? 1 : 0))], x, y); }
  for (const y of [88, 134]) { items.filter((_, i) => i % 2 === (y > 100 ? 1 : 0)).forEach((im, i) => { const x = [6, 88, 22, 74][i]; if (x !== undefined) p.img(im, x, y - 23); }); p.r('#1a0f12', 0, y - 1, 120, 7).r('#84522c', 0, y, 120, 2).r('#b47a40', 0, y, 120, 1).r('#5c3820', 0, y + 2, 120, 3); for (let x = 3; x < 120; x += 9 + (x * 7) % 11) p.r('#3a2014', x, y + 3, 4, 1); }
  const o = { R: 5, soft: 1, line: '#1a0c16' };
  // hair behind, falling in points
  p.shape(poly([45, 62], [60, 57], [76, 61], [88, 72], [93, 90], [91, 108], [97, 122], [91, 130], [96, 146], [88, 150], [89, 162], [78, 156], [44, 156], [34, 160], [35, 148], [27, 144], [31, 128], [25, 118], [30, 102], [29, 84], [35, 70]), H, { ...o, lift: -.22, R: 7 });
  for (const [x0, y0, x1, y1, c] of [[86, 84, 90, 124, 0], [82, 100, 86, 148, 0], [90, 96, 87, 116, 3], [33, 86, 31, 120, 3], [35, 112, 33, 146, 0], [80, 120, 79, 152, 0]]) for (let t = 0; t <= 1; t += .02) p.r(H[c], x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
  // shoulders: shirt with folds, bodice laced in front, shawl in two planes
  p.shape(poly([45, 141], [30, 147], [19, 158], [13, 176], [11, 204], [109, 204], [107, 176], [100, 158], [90, 147], [75, 141]), RAMP.cream, { ...o, R: 9, lift: -.04 });
  for (const a of [[[22, 168], [26, 178], [24, 190]], [[30, 160], [33, 172]], [[98, 166], [95, 178], [97, 188]], [[90, 158], [88, 170]], [[18, 184], [22, 192]], [[102, 180], [99, 190]]]) for (let i = 1; i < a.length; i++) for (let t = 0; t <= 1; t += .05) p.r('#c0a684', a[i - 1][0] + (a[i][0] - a[i - 1][0]) * t, a[i - 1][1] + (a[i][1] - a[i - 1][1]) * t);
  p.shape(poly([40, 158], [80, 158], [77, 178], [79, 204], [41, 204], [43, 178]), RAMP.leather, { ...o, R: 7, lift: -.04 }); flat('#e4d2ae', [55, 158], [65, 158], [62, 178], [58, 178]); for (const y of [162, 167, 172]) { p.r('#3a1c14', 54, y, 12, 1); p.r('#ffd868', 53, y - 1, 2, 2).r('#ffd868', 65, y - 1, 2, 2); } p.r('#3a1c14', 59, 178, 2, 24);
  p.shape(poly([54, 124], [67, 124], [67, 139], [72, 144], [60, 154], [49, 144], [54, 139]), S, { ...o, lift: -.1, line: '#5a2420' }); flat('#c87858', [54, 129], [67, 129], [66, 134], [58, 137]);
  p.shape(poly([48, 139], [37, 142], [23, 151], [20, 161], [33, 159], [44, 163], [58, 172], [60, 160], [55, 150]), C, { ...o, lift: .04 }); p.shape(poly([73, 139], [84, 142], [98, 151], [101, 161], [88, 159], [76, 163], [62, 172], [60, 160], [66, 150]), C, { ...o, lift: -.1 });
  for (const [x, y] of [[25, 159], [34, 157], [44, 160], [52, 166], [68, 166], [76, 160], [86, 157], [96, 159]]) p.r('#e8ac34', x, y, 2, 1); p.shape(poly([60, 155], [64, 160], [60, 166], [56, 160]), RAMP.gold, { R: 3, soft: 0 }); p.r('#40c8b8', 59, 159, 3, 3).r('#eafffa', 59, 159);
  // the face: broad forehead, cheekbones, a small chin
  p.shape(poly([41, 86], [80, 86], [82, 104], [80, 114], [74, 122], [66, 129], [58, 130], [50, 125], [43, 117], [40, 106]), S, { ...o, R: 4, lift: .12, line: '#5a2420' });
  flat('#d88a68', [80, 96], [82, 104], [80, 114], [74, 122], [66, 129], [60, 130], [68, 124], [75, 116], [78, 106]); flat('#d88a68', [43, 92], [78, 92], [78, 95], [60, 97], [43, 95]);
  // eyes: one open, green, one winking; brows, nose, a crooked smile
  p.dots('#2c1018', [[46, 101, 11, 2], [45, 103, 2, 2], [44, 101, 2, 1], [55, 103, 2, 7], [47, 110, 8, 1]]); p.r('#ffffff', 47, 103, 8, 7).r('#14524c', 49, 103, 6, 7).r('#2ca08c', 49, 106, 6, 4).r('#70e0c8', 50, 108, 3, 2).r('#120a14', 51, 104, 3, 4).r('#ffffff', 50, 103, 2, 2).r('#ffd2aa', 47, 109, 1, 1).r('#2c1018', 54, 109, 1, 1);
  p.dots('#2c1018', [[67, 107, 2, 1], [68, 106, 2, 1], [70, 105, 5, 1], [75, 106, 2, 1], [77, 107, 2, 2], [79, 106]]); p.dots('#8a3422', [[45, 97, 3, 1], [47, 96, 6, 1], [53, 97, 3, 1], [68, 99, 3, 1], [70, 98, 6, 1], [76, 99, 2, 1]]);
  p.dots('#c87858', [[62, 112, 2, 1], [63, 109, 1, 3]]); p.dots('#e88a74', [[44, 114, 6, 1], [45, 115, 5, 1], [72, 113, 6, 1], [72, 114, 5, 1]]); p.dots('#c87050', [[46, 112], [49, 113], [74, 111], [71, 112], [59, 114]]);
  p.dots('#6a1c26', [[54, 119, 2, 1], [56, 120, 11, 1], [67, 119, 2, 1], [69, 118], [57, 121, 9, 2], [59, 123, 5, 1]]); p.r('#ffffff', 57, 120, 9, 1).r('#d85a60', 60, 122, 4, 1); p.dots('#d88a68', [[59, 126, 5, 1]]);
  // fringe in locks
  p.shape(poly([60, 64], [44, 69], [36, 80], [35, 96], [38, 108], [40, 100], [43, 106], [45, 95], [49, 99], [52, 92], [56, 97], [62, 88], [66, 94], [70, 89], [75, 95], [78, 92], [81, 104], [83, 98], [85, 108], [87, 94], [85, 79], [77, 68]), H, { ...o, lift: .06, R: 6, line: '#4a1622' });
  for (const [x0, y0, x1, y1, c] of [[50, 72, 41, 92, 4], [56, 70, 47, 90, 1], [62, 70, 54, 91, 4], [66, 72, 64, 87, 1], [70, 72, 73, 88, 1], [76, 74, 81, 94, 0], [80, 80, 84, 98, 1], [46, 74, 38, 94, 3]]) for (let t = 0; t <= 1; t += .03) p.r(H[c], x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
  // kerchief, knotted on the side
  p.shape(poly([35, 84], [38, 73], [47, 65], [60, 62], [75, 65], [84, 73], [87, 84], [81, 78], [72, 74], [60, 72], [48, 74], [40, 79]), RAMP.teal, { ...o, R: 4, line: '#0c3038', lift: -.04 }); for (const [x, y] of [[43, 74], [50, 69], [58, 67], [67, 68], [75, 71], [81, 76]]) p.r('#ffd868', x, y, 2, 1).r('#ffd868', x, y + 1);
  p.shape(poly([35, 78], [26, 73], [24, 80], [30, 83], [22, 90], [27, 95], [36, 86]), RAMP.teal, { ...o, R: 3, line: '#0c3038' }); p.shape(poly([32, 79], [37, 78], [38, 84], [33, 85]), RAMP.teal, { R: 2, lift: .12, line: '#0c3038' });
  // the braid: plaits that cross, left over right
  for (let i = 0; i < 6; i++) { const y = 118 + i * 9, w = 8 - i * .7, x = 33 - (i > 3 ? 1 : 0); p.shape(poly([x - w, y], [x - w + 2, y - 4], [x + 1, y + 3], [x + w, y - 2], [x + w - 1, y + 5], [x + 1, y + 10], [x - w + 1, y + 6]), H, { R: 3, soft: 1, line: '#4a1622', lift: i % 2 ? -.02 : .06 }); p.r(H[0], x, y + 4, 1, 5).r(H[4], x - w + 2, y, 3, 1); }
  p.shape(poly([27, 172], [38, 172], [37, 177], [28, 177]), RAMP.teal, { R: 2, line: '#0c3038' }); p.shape(poly([28, 177], [37, 177], [39, 184], [34, 190], [32, 185], [28, 189], [27, 183]), H, { R: 3, soft: 1, line: '#4a1622' });
  for (const [x, y] of [[41, 117], [83, 116]]) { p.dots('#7a4410', [[x - 1, y - 1, 3, 6]]); p.r('#ffd868', x, y, 1, 4).r('#fff4b8', x, y, 1, 1); } // earrings
  // counter; forearms laid on it, elbows out
  p.r('#1a0f12', 0, 190, 120, 72); for (let i = 0; i < 7; i++) { const x = i * 18 - 3; p.r('#4a2a1a', x, 203, 17, 60).r('#6a4024', x, 203, 2, 60).r('#351c14', x + 14, 203, 3, 60); for (let k = 0; k < 7; k++) p.r('#3a2014', x + 3 + (k * 5) % 9, 207 + k * 8 + i * 3 % 5, 1, 3 + k % 4); }
  p.r('#1a0f12', 0, 191, 120, 12).r('#ac743e', 0, 192, 120, 7).r('#d8a060', 0, 192, 120, 1).r('#84522c', 0, 197, 120, 2).r('#5c3820', 0, 199, 120, 3); for (let i = 0; i < 14; i++) p.r(i % 2 ? '#84522c' : '#c08a4c', (i * 41) % 112, 194 + i % 3, 5 + i % 5, 1);
  p.shape(poly([10, 190], [12, 180], [24, 175], [48, 179], [74, 186], [74, 196], [30, 198], [14, 197]), RAMP.cream, { ...o, R: 6 }); p.shape(poly([110, 190], [108, 179], [95, 175], [74, 179], [52, 187], [53, 197], [88, 199], [106, 197]), RAMP.cream, { ...o, R: 6, lift: -.05 });
  for (const a of [[28, 181, 38, 185], [22, 186, 34, 190], [92, 180, 82, 185], [98, 185, 86, 190]]) for (let t = 0; t <= 1; t += .05) p.r('#c0a684', a[0] + (a[2] - a[0]) * t, a[1] + (a[3] - a[1]) * t);
  p.shape(poly([53, 186], [59, 184], [60, 196], [54, 198]), RAMP.teal, { R: 2, line: '#0c3038' }); p.shape(poly([53, 187], [44, 186], [37, 189], [36, 193], [40, 197], [53, 197]), S, { R: 3, soft: 1, line: '#5a2420' }); p.dots('#a85a48', [[37, 192, 6, 1], [38, 195, 6, 1]]);
  // the cloth with a pair of scales, and coins in stacks of slabs
  p.shape(poly([34, 203], [88, 203], [88, 244], [80, 239], [74, 248], [67, 242], [61, 251], [54, 242], [48, 248], [41, 239], [34, 244]), C, { ...o, R: 4, lift: -.1 }); p.r('#e8ac34', 37, 206, 48, 1).r('#e8ac34', 37, 206, 1, 31).r('#e8ac34', 84, 206, 1, 31);
  p.dots('#ffd868', [[60, 212, 2, 20], [55, 232, 12, 2], [47, 215, 28, 1], [60, 210, 2, 1], [47, 216, 1, 6], [74, 216, 1, 6], [43, 222, 9, 1], [44, 223, 7, 1], [45, 224, 5, 1], [70, 222, 9, 1], [71, 223, 7, 1], [72, 224, 5, 1]]);
  for (const [x, n] of [[90, 3], [101, 5]]) for (let k = 0; k < n; k++) { const y = 194 - k * 3; p.r('#4a2608', x - 1, y - 1, 11, 5).r('#b87818', x, y, 9, 3).r('#ffd868', x, y, 9, 1).r('#fff4b8', x + 1, y, 3, 1).r('#7a4410', x + 7, y + 1, 2, 2); }
  // posts, and an awning of cut cloth
  for (const x of [0, 113]) { p.r('#1a0f12', x - 1, 36, 9, 168).r('#84522c', x, 36, 7, 168).r('#ac743e', x + (x ? 0 : 1), 36, 2, 168).r('#5c3820', x + 5, 36, 2, 168); for (let y = 50; y < 200; y += 23) p.r('#3a2014', x + 2, y, 3, 1).r('#3a2014', x + 3, y + 1, 2, 4); }
  for (let i = 0; i < 8; i++) { const a = i * 15, c = i % 2 ? RAMP.cream : C; p.r('#1a0c16', a, 0, 15, 46); p.r(c[2], a, 0, 15, 40).r(c[3], a + 1, 0, 6, 38).r(c[1], a + 12, 0, 3, 40).r(c[1], a, 30, 15, 3).r(c[0], a, 33, 15, 1); const cut = [0, 1, 2, 4, 5, 6, 7, 7, 7, 6, 5, 4, 2, 1, 0]; cut.forEach((q, k) => { p.r(c[k > 11 ? 0 : k < 7 ? 2 : 1], a + k, 40, 1, q); p.r('#1a0c16', a + k, 40 + q, 1, 1); }); p.r('#1a0c16', a, 0, 1, 41); }
  // lantern
  p.r('#1a0c16', 101, 47, 1, 13); p.dots('#1a0c16', [[97, 60, 9, 1], [95, 62, 13, 21]]); p.r('#62667c', 97, 61, 9, 2).r('#9498ac', 98, 61, 3, 1).r('#ffb83c', 97, 64, 9, 16).r('#ffe27a', 98, 66, 6, 12).r('#fff8d0', 99, 69, 4, 8).r('#3c3e50', 96, 63, 1, 18).r('#3c3e50', 106, 63, 1, 18).r('#3c3e50', 101, 64, 1, 16).r('#62667c', 95, 80, 13, 2);
  return p.c;
}
return paint;
})();
function drawMerchantPortrait(canvas) {
  canvas.width = 120; canvas.height = 260;
  const shelf = ['life', 'mana', 'bandage', 'wood', 'crystal', 'sword', 'coins', 'staff'].filter(n => ICONS[n]).map(icon);
  canvas.getContext('2d').drawImage(sprite('portrait:mirel', () => MIREL_ART(shelf)), 0, 0);
}
