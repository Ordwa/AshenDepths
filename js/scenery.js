'use strict';
// The look of every biome: what borders the rooms and what lies on the floor.
const sceneNoise = (a, b) => noise(a * 3.1 + 7, b * 5.7 + 3);
const block = (g, w, h, top, left, right, lift) => { // irregular block standing on a tile
  g.p(left, [[0, h - 6 - lift], [12, h - lift], [12, h], [0, h - 6]]);
  g.p(right, [[24, h - 6 - lift], [12, h - lift], [12, h], [24, h - 6]]);
  g.p(top, [[0, h - 6 - lift], [12, h - 12 - lift], [24, h - 6 - lift], [12, h - lift]]);
};
const shard = (g, x, base, height, wide, c1, c2, c3) => {
  g.p(c1, [[x - wide, base], [x, base - height], [x, base + 2]]);
  g.p(c2, [[x, base - height], [x + wide, base], [x, base + 2]]);
  g.l(c3, [[x - 1, base - 2], [x - 1, base - height + 3]]);
};
let seedR = 0;
function rocks(g, h, hs, cols, cap) { // boulders of uneven shape, so no straight wall line is left
  const [top, mid, dark] = cols, v = seedR, j = k => Math.floor(noise(v + k, k * 7) * 5) - 2;
  const peak = h - 12 - hs;
  g.p(mid, [[0, h - 6], [1, h - 10 - hs / 2 + j(1)], [6 + j(2), peak + j(3)], [13 + j(4), peak - 4 + j(5)], [19 + j(6), peak + 2 + j(7)], [23, h - 9 - hs / 2 + j(8)], [24, h - 6], [12, h]]);
  g.p(top, [[2, h - 10 - hs / 2 + j(1)], [6 + j(2), peak + j(3)], [13 + j(4), peak - 4 + j(5)], [11 + j(9), peak + 6], [6, h - 7 - hs / 3]]);
  g.p(dark, [[13 + j(4), peak - 4 + j(5)], [19 + j(6), peak + 2 + j(7)], [23, h - 9 - hs / 2 + j(8)], [24, h - 6], [12, h], [15 + j(10), h - 8 - hs / 3]]);
  g.e(mid, 6 + j(11), h - 5, 5, 3); g.e(dark, 18 + j(12), h - 4, 4, 2); g.e(top, 5 + j(11), h - 6, 2, 1);
  if (cap) g.p(cap, [[6 + j(2) - 2, peak + 4 + j(3)], [6 + j(2), peak + j(3)], [13 + j(4), peak - 4 + j(5)], [19 + j(6), peak + 2 + j(7)], [16, peak + 3], [13, peak + 1], [10, peak + 4]]);
}
const ICE = ['#8fc3de', '#5e90b4', '#3f6c92'], SNOW = '#eef9ff';
const KIT = {
  ice: {
    back(g, h, v) {
      rocks(g, h, 9 + v % 3 * 4, ICE, SNOW);
      if (v % 4 === 1) { shard(g, 8, h - 14, 20, 4, '#bfefff', '#6fc4ee', SNOW); shard(g, 16, h - 12, 13, 3, '#bfefff', '#6fc4ee', SNOW); }
      if (v % 3 === 0) [4, 8, 15, 20].forEach((x, i) => g.p(SNOW, [[x - 1, h - 13 + (x > 12 ? 12 - x : x - 12) / 2], [x + 1, h - 13 + (x > 12 ? 12 - x : x - 12) / 2], [x, h - 6 + i % 2 * 3]]));
    },
    front(g, h, v) { rocks(g, h, 2 + v % 2, ['#d8f0fb', '#7fb0cc', '#5a86a8']); g.e(SNOW, 7 + v % 3 * 4, h - 9, 5, 2); if (v % 5 === 2) shard(g, 15, h - 7, 9, 2, '#bfefff', '#6fc4ee', SNOW); },
    tall(g, h) { rocks(g, h, 12, ICE, SNOW); shard(g, 12, h - 14, 40, 6, '#cdf4ff', '#62b6e6', '#ffffff'); shard(g, 5, h - 11, 22, 4, '#bfefff', '#5aa8da', SNOW); shard(g, 19, h - 11, 27, 4, '#bfefff', '#5aa8da', SNOW); },
    floor(sx, sy, r) { if (r < .16) { ctx.fillStyle = 'rgba(238,249,255,.75)'; for (const [dx, dy, w] of [[-14, -3, 22], [-8, 2, 26],
            [-2, -8, 14]]) ctx.fillRect(snap(sx + dx), snap(sy + dy), w, U * 2); } else if (r < .24) { ctx.fillStyle = 'rgba(190,240,255,.45)'; diamond(sx, sy, TW * .8, TH * .8); ctx.fill();
            ctx.strokeStyle = '#eafcff'; ctx.lineWidth = U; ctx.beginPath(); ctx.moveTo(sx - 12, sy + 2); ctx.lineTo(sx - 1, sy - 4); ctx.lineTo(sx + 11, sy - 1); ctx.stroke(); } },
  },
  forge: {
    back(g, h, v) {
      const hh = [6, 20, 11, 15][v % 4];
      block(g, 24, h, '#6d5443', '#54382a', '#3c271d', hh);
      for (let y = h - 6; y > h - 4 - hh; y -= 4) { g.l('#2a1a12', [[0, y - 4], [12, y + 1]]); g.l('#2a1a12', [[12, y + 1], [24, y - 4]]); }
      if (v % 5 === 1) { g.r('#1a0f0a', 4, h - 16, 8, 9); g.r('#ff7a1a', 5, h - 13, 6, 5); g.r('#ffd24a', 7, h - 11, 2, 3); }
      if (v % 4 === 2) { g.r('#3c3a40', 9, h - 46, 7, 20); g.r('#57545e', 9, h - 46, 3, 20); g.r('#2a282e', 8, h - 48, 9, 3); }
      if (v % 4 === 0) { g.e('#232025', 11, h - 14, 8, 4); g.e('#3a363f', 9, h - 17, 4, 3); g.r('#ff7a1a', 13, h - 15, 2, 2); }
      if (v % 6 === 3) for (let y = h - 26; y < h - 8; y += 3) g.r(y % 2 ? '#8a8894' : '#5a5862', 18, y, 2, 2);
    },
    front(g, h, v) { if (v % 2) { block(g, 24, h, '#4a4650', '#34313a', '#26232b', 4); g.r('#8a8894', 4, h - 11, 16, 1); } else { g.e('#232025', 12, h - 5, 10, 4); g.e('#34313a', 9, h - 8, 4, 2); g.r('#ff7a1a', 14, h - 7, 2, 2); g.r('#4a4650', 6, h - 9, 2, 2); } },
    tall(g, h) { block(g, 24, h, '#6d5443', '#54382a', '#3c271d', 16); g.r('#4a4650', 7, h - 52, 11, 30); g.r('#6b6773', 7, h - 52, 4, 30); g.r('#2a282e', 5, h - 55, 15, 4); g.r('#ff7a1a', 9, h - 45, 7, 6); g.r('#ffd24a', 11, h - 43, 3, 3); g.e('#8d8794', 12, h - 58, 4, 3); },
    floor(sx, sy, r) { if (r < .05) { ctx.fillStyle = 'rgba(20,14,10,.4)'; diamond(sx, sy, TW * .7, TH * .7); ctx.fill();
            stroke('rgba(150,130,115,.35)', sx, sy, [[-18, 0], [0, -9], [18, 0], [0, 9], [-18, 0]]); stroke('rgba(10,6,4,.45)', sx, sy, [[-8, -4], [9, 4.5]]);
            stroke('rgba(10,6,4,.45)', sx, sy, [[-9, 4.5], [8, -4]]); } else if (r < .12) { ctx.fillStyle = 'rgba(255,122,26,.55)';
            for (const [dx, dy] of [[-8, 0], [2, 3], [9, -4], [-2, -6]]) ctx.fillRect(snap(sx + dx), snap(sy + dy), U * 1.5, U); } else if (r < .2) { ctx.fillStyle = 'rgba(0,0,0,.45)';
            groundBlob(sx, sy, 17, 7); } },
  },
  swamp: {
    back(g, h, v) {
      rocks(g, h, 5 + v % 3 * 2, ['#4c6b3c', '#34462a', '#26331f']);
      const k = v % 4;
      if (k === 0) { g.l('#33261a', [[12, h - 10], [11, h - 26], [14, h - 38]], 4); g.l('#33261a', [[11, h - 24], [4, h - 34]], 2); g.l('#33261a', [[13, h - 30], [21, h - 40]], 2);
          [[5, -36, 6], [14, -44, 8], [20, -40, 5]].forEach(([x, y, r]) => { g.e('#3d6b2c', x, h + y, r, r * .7); g.e('#5c9240', x - 2, h + y - 2, r * .5, r * .35); });
          g.l('#6d9a48', [[6, h - 31], [6, h - 20]]); g.l('#6d9a48', [[19, h - 37], [19, h - 27]]); }
      else if (k === 2) { g.r('#cfc6a0', 10, h - 24, 4, 12); g.e('#8a3f9c', 12, h - 26, 9, 4); g.e('#b463c6', 9, h - 28, 4, 2); g.r('#f0d8ff', 14, h - 27, 2, 2); g.r('#cfc6a0', 4, h - 17, 2, 6); g.e('#8a3f9c', 5, h - 18, 4, 2); }
      else [4, 7, 11, 16, 19].forEach((x, i) => { g.l('#7fa84a', [[x, h - 10], [x + i % 3 - 1, h - 22 - i % 2 * 5]]); if (i % 2 === 0) g.r('#6a4426', x + i % 3 - 2, h - 26 - i % 2 * 5, 2, 5); });
    },
    front(g, h, v) { g.e('#2b3a20', 12, h - 5, 11, 4); g.e('#45602f', 9 + v % 3 * 2, h - 7, 6, 2); [6, 9, 17].forEach((x, i) => g.l('#8fb455', [[x, h - 7], [x + i - 1, h - 13 - i * 2]])); },
    tall(g, h) { rocks(g, h, 6, ['#4c6b3c', '#34462a', '#26331f']); g.l('#2e2217', [[12, h - 10], [10, h - 34], [15, h - 52]], 6); g.l('#2e2217', [[10, h - 30], [2, h - 46]], 3);
          g.l('#2e2217', [[14, h - 42], [22, h - 56]], 3); [[4, -50, 8], [14, -60, 11], [21, -54, 7],
            [9, -44, 6]].forEach(([x, y, r]) => { g.e('#335c26', x, h + y, r, r * .7); g.e('#57893c', x - 2, h + y - 2, r * .55, r * .35); }); },
    floor(sx, sy, r) { if (r < .12) { ctx.fillStyle = 'rgba(120,170,50,.55)'; groundBlob(sx, sy, 22, 10); ctx.fillStyle = 'rgba(190,230,90,.7)';
            ctx.fillRect(snap(sx - 6), snap(sy - 2), U, U); } else if (r < .19) { ctx.fillStyle = '#4f8a3a'; groundBlob(sx, sy, 10, 5); ctx.fillStyle = '#f4b8d8';
            ctx.fillRect(snap(sx), snap(sy - 4), U * 2, U); } },
  },
};

// ---------- The other biomes ----------
const skull = (g, x, y) => { g.e('#e6dfc6', x, y, 4, 3); g.r('#e6dfc6', x - 2, y + 2, 5, 3); g.r('#2a2418', x - 2, y - 1, 2, 2); g.r('#2a2418', x + 1, y - 1, 2, 2); g.r('#8a8268', x - 1, y + 4, 1, 1); g.r('#8a8268', x + 1, y + 4, 1, 1); };
const spot = (color, sx, sy, w = 2, h = 1) => { ctx.fillStyle = color; ctx.fillRect(snap(sx), snap(sy), U * w, U * h); };
const stroke = (color, sx, sy, pts) => { ctx.strokeStyle = color; ctx.lineWidth = U; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](sx + x, sy + y)); ctx.stroke(); };

Object.assign(KIT, {
  void: {
    back(g, h, v) {
      rocks(g, h, 5 + v % 3 * 3, ['#4b3d80', '#332a5c', '#231d42']);
      const k = v % 4;
      if (k === 0) { shard(g, 12, h - 16, 24, 4, '#c9a8ff', '#7d52d8', '#f0e4ff'); g.r('#c9a8ff', 4, h - 34, 2, 3); g.r('#7d52d8', 20, h - 40, 2, 4); }
      if (k === 2) { g.p('#2c2450', [[9, h - 10], [10, h - 40], [12, h - 46], [15, h - 40], [16, h - 10]]); g.r('#b98cff', 12, h - 36, 1, 3); g.r('#b98cff', 11, h - 29, 3, 1); g.r('#b98cff', 12, h - 23, 1, 4); }
      if (k === 3) { g.p('#5a4a96', [[7, h - 30], [12, h - 40], [18, h - 33], [13, h - 24]]); g.p('#3a3068', [[12, h - 40], [18, h - 33], [13, h - 24]]); g.r('#b98cff', 12, h - 18, 1, 2); }
    },
    front(g, h, v) { rocks(g, h, 1 + v % 2, ['#5a4a96', '#3a3068', '#231d42']); if (v % 3 === 0) shard(g, 12, h - 7, 9, 2, '#c9a8ff', '#7d52d8', '#f0e4ff'); },
    tall(g, h) { rocks(g, h, 8, ['#4b3d80', '#332a5c', '#231d42']); g.p('#3a3068', [[6, h - 12], [8, h - 54], [12, h - 64], [17, h - 54], [19, h - 12]]);
          g.p('#231d42', [[12, h - 64], [17, h - 54], [19, h - 12], [12, h - 8]]); [48, 39, 30, 21].forEach((y, i) => g.r('#d6bcff', 8 + i % 2 * 2, h - y, 4, 2));
          shard(g, 12, h - 62, 9, 3, '#e8d8ff', '#9a6cf0', '#ffffff'); },
    floor(sx, sy, r) { if (r < .06) { ctx.strokeStyle = 'rgba(170,130,255,.55)'; ctx.lineWidth = U; pixelOval(sx, sy, 20, 10, 0, 0, 7); ctx.stroke();
            stroke('rgba(200,170,255,.7)', sx, sy, [[-8, 0], [0, -5], [8, 0], [0, 5], [-8, 0]]); } else if (r < .16) { spot('#cbb6ff', sx - 9, sy + 1, 1); spot('#8f6cff', sx + 7, sy - 4, 1); } },
  },
  bones: {
    back(g, h, v) {
      rocks(g, h, 4 + v % 3 * 3, ['#8d846c', '#6b6350', '#4b4536']);
      const k = v % 4;
      if (k === 0) { skull(g, 8, h - 17); skull(g, 16, h - 16); skull(g, 12, h - 23); }
      if (k === 1) { g.r('#9a9484', 7, h - 32, 11, 20); g.e('#9a9484', 12, h - 32, 5, 5); g.r('#6f6a5c', 15, h - 34, 3, 22); g.r('#3c382e', 11, h - 30, 2, 9); g.r('#3c382e', 9, h - 27, 6, 2); }
      if (k === 2) [0, 1, 2].forEach(i => { g.l('#ded6bd', [[5 + i * 6, h - 10], [3 + i * 6, h - 24], [8 + i * 6, h - 32 - i % 2 * 3]], 2); });
    },
    front(g, h, v) { rocks(g, h, 1, ['#8d846c', '#6b6350', '#4b4536']); if (v % 2) skull(g, 8 + v % 3 * 4, h - 10); else g.l('#ded6bd', [[5, h - 9], [18, h - 7]], 2); },
    tall(g, h) { block(g, 24, h, '#b3a98c', '#7d745c', '#5a533f', 4); g.r('#9a9178', 7, h - 52, 11, 42); g.r('#c4bba0', 7, h - 52, 4, 42); g.r('#c4bba0', 4, h - 57, 17, 6);
          g.r('#6f684f', 4, h - 52, 17, 2); skull(g, 12, h - 63); g.r('#5a533f', 12, h - 42, 1, 18); g.r('#ffb347', 3, h - 34, 2, 3); g.r('#d8d0b4', 3, h - 31, 2, 6); },
    floor(sx, sy, r) { if (r < .1) { stroke('#d8d0b4', sx, sy, [[-10, 1], [-1, -3]]); stroke('#b3a98c', sx, sy, [[2, 4], [9, 1]]); } else if (r < .13) blit(sprite('floorSkull', () => paint(11, 10, g => skull(g, 5, 4))), sx + 6, sy + 8); else if (r < .2) spot('rgba(0,0,0,.35)', sx - 7, sy, 5, 2); },
  },
  blood: {
    back(g, h, v) {
      rocks(g, h, 2 + v % 2 * 3, ['#6a2e2a', '#4a1f1d', '#331514']);
      const k = v % 4;
      if (k === 0 || k === 3) { [4, 9, 14, 19].forEach(x => { g.r('#8a6a58', x, h - 34, 2, 24); g.r('#b9958a', x, h - 34, 1, 24); }); g.r('#5a4438', 3, h - 36, 19, 3); g.r('#5a4438', 3, h - 22, 19, 2); }
      if (k === 1) { g.r('#4a2e1e', 11, h - 42, 3, 32); g.r('#4a2e1e', 5, h - 42, 15, 3);
          [6, 18].forEach(x => { for (let y = 39; y > 29; y -= 2) g.r('#8a8894', x, h - y, 1, 1); g.l('#b9b6c2', [[x, h - 29], [x, h - 25], [x + 2, h - 24], [x + 3, h - 26]]); });
          g.e('#8c2a22', 7, h - 20, 3, 5); g.r('#c8645a', 6, h - 23, 1, 4); }
    },
    front(g, h, v) { block(g, 24, h, '#4a1f1d', '#38181a', '#271012', 1); [5, 12, 19].forEach((x, i) => { g.p('#8a6248', [[x - 2, h - 6], [x, h - 17 - (v + i) % 3 * 2], [x + 2, h - 6]]); g.r('#c49a7a', x, h - 14, 1, 5); }); },
    tall(g, h) { rocks(g, h, 6, ['#6a2e2a', '#4a1f1d', '#331514']); g.r('#4a2e1e', 9, h - 56, 6, 46); g.r('#6b4830', 9, h - 56, 2, 46); g.r('#3a2416', 2, h - 56, 20, 4);
          g.e('#e6dfc6', 12, h - 60, 6, 4); g.r('#e6dfc6', 9, h - 57, 7, 4); g.r('#2a0c0c', 9, h - 61, 2, 2); g.r('#2a0c0c', 14, h - 61, 2, 2); g.l('#d8d0b4', [[6, h - 62], [2, h - 68]], 2);
          g.l('#d8d0b4', [[18, h - 62], [22, h - 68]], 2); [4, 20].forEach(x => { g.r('#8a8894', x, h - 52, 1, 14); g.r('#8c2a22', x - 1, h - 38, 3, 6); }); },
    floor(sx, sy, r) { if (r < .09) { ctx.fillStyle = 'rgba(125,20,16,.7)'; groundBlob(sx - 2, sy, 15, 7); ctx.fillStyle = 'rgba(125,20,16,.7)';
            groundBlob(sx + 14, sy + 4, 5, 3); } else if (r < .14) for (let i = 0; i < 6; i++) spot(i % 2 ? '#8a8894' : '#5a5862', sx - 12 + i * 4, sy - 4 + i * 1.6,
            1.5); else if (r < .17) stroke('#d8d0b4', sx, sy, [[-6, 2], [5, -2]]); },
  },
  lava: {
    back(g, h, v) {
      const col = (x, top, w) => { g.r('#3a241e', x, h - top, w, top - 8); g.r('#58362a', x, h - top, 2, top - 8); g.r('#221410', x + w - 2, h - top, 2, top - 8); g.e('#6a4434', x + w / 2, h - top, w / 2, 2); };
      rocks(g, h, 3, ['#4a2418', '#33170f', '#221009']);
      col(3, 20 + v % 3 * 6, 7); col(10, 30 + v % 4 * 4, 8); col(17, 16 + v % 2 * 8, 6);
      if (v % 3 === 0) { g.l('#ff6a14', [[13, h - 28], [12, h - 22], [15, h - 16], [13, h - 9]]); g.r('#ffd24a', 12, h - 22, 1, 3); }
      if (v % 5 === 2) { g.e('#ff6a14', 7, h - 12, 4, 2); g.r('#ffd24a', 6, h - 12, 3, 1); }
    },
    front(g, h, v) { rocks(g, h, 1 + v % 2, ['#4a2418', '#33170f', '#221009']); if (v % 2) g.l('#ff6a14', [[6, h - 8], [11, h - 6], [16, h - 9]]); else { g.e('#ff6a14', 12, h - 7, 5, 2); g.r('#ffd24a', 11, h - 8, 3, 1); } },
    tall(g, h) { rocks(g, h, 8, ['#4a2418', '#33170f', '#221009']); g.p('#2c130d', [[2, h - 10], [7, h - 42], [10, h - 56], [15, h - 56], [18, h - 40], [23, h - 10]]);
          g.p('#4a2418', [[7, h - 42], [10, h - 56], [12, h - 56], [10, h - 12], [2, h - 10]]); g.e('#ff6a14', 12, h - 56, 4, 2); g.r('#ffd24a', 10, h - 57, 4, 1);
          g.l('#ff6a14', [[12, h - 55], [11, h - 44], [14, h - 34], [12, h - 20]]); g.r('#ffb12a', 8, h - 64, 2, 2); g.r('#ff6a14', 16, h - 68, 2, 2); },
    floor(sx, sy, r) { if (r < .1) stroke('#ff6a14', sx, sy, [[-16, 1], [-6, -3], [1, 3], [12, 0]]); else if (r < .15) { ctx.fillStyle = 'rgba(255,106,20,.75)'; groundBlob(sx, sy, 13, 6);
            ctx.fillStyle = '#ffd24a'; groundBlob(sx, sy, 6, 3); } else if (r < .22) { ctx.fillStyle = 'rgba(0,0,0,.45)'; groundBlob(sx, sy, 16, 7); } },
  },
  storm: {
    back(g, h, v) {
      rocks(g, h, 4 + v % 3 * 3, ['#8793b5', '#59648a', '#3d466a']);
      const k = v % 4;
      if (k === 0) { g.r('#4a4f66', 11, h - 46, 2, 34); g.l('#4a4f66', [[6, h - 36], [18, h - 36]]); g.l('#4a4f66', [[8, h - 41], [16, h - 41]]); g.r('#ffe95c', 11, h - 49, 2, 3); }
      if (k === 2) { g.r('#8793b5', 8, h - 30, 8, 18); g.r('#aab6d8', 8, h - 30, 3, 18); g.p('#59648a', [[8, h - 30], [11, h - 37], [13, h - 32], [16, h - 35], [16, h - 30]]); g.l('#ffe95c', [[13, h - 28], [10, h - 23], [13, h - 21], [11, h - 15]]); }
    },
    front(g, h, v) { rocks(g, h, 1, ['#8793b5', '#59648a', '#3d466a']); g.r('#4a4f66', 11, h - 16, 2, 9); g.r(v % 3 ? '#aab6d8' : '#ffe95c', 10, h - 18, 4, 3); },
    tall(g, h) { rocks(g, h, 9, ['#8793b5', '#59648a', '#3d466a']); g.p('#4a4f66', [[6, h - 14], [11, h - 58], [13, h - 58], [18, h - 14], [15, h - 14], [12, h - 46], [9, h - 14]]);
          [24, 34, 44].forEach(y => g.l('#6a7090', [[8, h - y], [16, h - y]])); g.r('#aab6d8', 11, h - 66, 2, 9); g.l('#ffe95c', [[12, h - 66], [6, h - 60], [9, h - 59], [3, h - 50]]);
          g.l('#fff7b0', [[12, h - 66], [18, h - 62], [16, h - 58], [21, h - 54]]); },
    floor(sx, sy, r) { if (r < .09) { ctx.fillStyle = 'rgba(150,180,255,.35)'; groundBlob(sx, sy, 18, 8); spot('rgba(230,240,255,.8)', sx - 8, sy - 2, 4); } else if (r < .13) stroke('#ffe95c', sx, sy, [[-10, -2], [-1, 0], [-5, 3], [8, 4]]); },
  },
});

function groundBlob(sx, sy, rx, ry) { pixelOval(sx, sy, rx, ry, 0, 0, 7); ctx.fill(); }
const SCENE_H = 72;
// the colour of whatever shines in each biome
const BIOME_GLOW = { forest: '#d8e070', forge: '#ff9a3c', swamp: '#b0e060', void: '#9a6cf0', bones: '#ffcf80', ice: '#8fdcff', blood: '#e04838', lava: '#ff6a14', storm: '#ffe95c' };
const floorAt = (z, x, y) => x >= 0 && y >= 0 && x < z.w && y < z.h && z.map[y * z.w + x] > 0;
// what borders a room: low in front of it so the hero stays visible, high behind, spires in the corners
function drawWall(tx, ty, z) {
  const kit = KIT[z.themeKey], [sx, sy] = scr(tx + .5, ty + .5), f = (dx, dy) => floorAt(z, tx + dx, ty + dy);
  const front = f(-1, 0) || f(0, -1) || f(-1, -1) || f(-2, -1) || f(-1, -2) || f(-2, -2);
  const corner = !f(1, 0) && !f(0, 1) && f(1, 1), scattered = (tx * 5 + ty * 3) % 11 === 0;
  const kind = front ? 'front' : corner || scattered ? 'tall' : 'back', v = Math.floor(sceneNoise(tx, ty) * 60);
  const img = sprite(`scene|${z.themeKey}|${kind}|${v}`, () => paint(24, SCENE_H, g => { seedR = v; kit[kind](g, SCENE_H - 1, v); }));
  if (kind === 'tall' && !(z.themeKey === 'storm' && noise(tx, Math.floor(G.t * 3)) < .6)) glow(tx, ty, 50, 2.6 * flicker(tx), BIOME_GLOW[z.themeKey], .13, .6);
  blitScenery(z.themeKey === 'forest' && !front ? swayed(img, tx, ty) : img, sx, sy + TH / 2 + U, tx + ty + 1);
}
function drawFloorScenery(z, tiles) {
  const kit = KIT[z.themeKey];
  if (kit) for (const [tx, ty, sx, sy] of tiles) kit.floor(sx, sy, sceneNoise(tx + 11, ty + 4));
}
