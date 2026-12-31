'use strict';
// How monsters and bosses look. Everything is drawn around the feet at (sx, sy);
// `col` is the body colour (white when hit, pale blue when frozen).

const path = (color, width, pts) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineCap = 'butt'; };
const shade = (pts, a = .28) => shape(`rgba(0,0,0,${a})`, pts);
const eyes = (color, x, y, gap, r = 2) => { for (const s of [-1, 1]) { blob(color, x + s * gap, y, r + 1.5, r + 1); blob('#fff', x + s * gap, y, r * .6); } };

const MOB_ART = {
  // hooded looter with an axe
  raider(col, h, w, t, m) {
    const swing = m.wind > 0 ? -1 : Math.sin(t * 3) * .08;
    path('#3a2416', 4, [[-w * .2, -h * .3], [-w * .3, 0]]); path('#3a2416', 4, [[w * .2, -h * .3], [w * .3, 0]]);
    shape(col, [[-w * .5, -h * .25], [-w * .42, -h * .7], [w * .42, -h * .7], [w * .5, -h * .25]]);
    shade([[0, -h * .7], [w * .42, -h * .7], [w * .5, -h * .25], [0, -h * .25]]);
    ctx.fillStyle = '#d9a441'; ctx.fillRect(-w * .45, -h * .38, w * .9, 3);
    blob('#e0b48c', 0, -h * .8, w * .26);
    shape('#5a2f24', [[-w * .34, -h * .76], [-w * .25, -h * 1.02], [w * .1, -h * 1.08], [w * .34, -h * .8], [w * .18, -h * .86], [-w * .2, -h * .86]]);
    eyes('#2a120a', w * .06, -h * .8, w * .1, 1.2);
    ctx.save(); ctx.translate(w * .52, -h * .5); ctx.rotate(swing);
    path('#7a5230', 3, [[0, 8], [2, -16]]); shape('#cfd6de', [[2, -18], [12, -22], [13, -10], [2, -11]]);
    ctx.restore();
  },
  // eight-legged crawler
  skitter(col, h, w, t) {
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const k = Math.sin(t * 16 + i * 1.7 + (s > 0 ? 0 : 3)) * 2.5, x = (i - 1.5) * w * .22;
      path('#3d4320', 1.8, [[x * .6, -h * .45], [x + s * w * .75, -h * .8 + k], [x + s * w * .95, k > 0 ? -k : 0]]);
    }
    blob(col, -w * .18, -h * .48, w * .52, h * .34); blob('rgba(0,0,0,.25)', -w * .18, -h * .52, w * .18, h * .26);
    blob(col, w * .38, -h * .46, w * .28, h * .24);
    eyes('#ff3b2a', w * .46, -h * .52, w * .09, 1.3);
    path('#e8dcc0', 1.5, [[w * .55, -h * .36], [w * .68, -h * .18]]);
  },
  // skeleton with a bow
  archer(col, h, w, t, m) {
    for (const s of [-1, 1]) path(col, 3, [[s * w * .12, -h * .36], [s * w * .22, -h * .18], [s * w * .18, 0]]);
    path(col, 3, [[0, -h * .38], [0, -h * .72]]);
    for (let i = 0; i < 3; i++) path(col, 2, [[-w * .32 + i * 2, -h * (.66 - i * .09)], [0, -h * (.6 - i * .09)], [w * .32 - i * 2, -h * (.66 - i * .09)]]);
    path(col, 2.5, [[-w * .34, -h * .7], [w * .34, -h * .7]]);
    blob(col, 0, -h * .86, w * .3, w * .28); ctx.fillStyle = col; ctx.fillRect(-w * .14, -h * .8, w * .28, 5);
    for (const s of [-1, 1]) blob('#1a0f08', s * w * .11, -h * .87, 2.6);
    blob('#ff7a3a', -w * .11, -h * .87, 1); blob('#ff7a3a', w * .11, -h * .87, 1);
    const pull = m.wind > 0 ? 6 : 0;
    ctx.strokeStyle = '#9a6a35'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(w * .4, -h * .88); ctx.quadraticCurveTo(w * .92, -h * .55, w * .4, -h * .22); ctx.stroke();
    path('#ddd5c0', 1, [[w * .4, -h * .88], [w * .4 - pull, -h * .55], [w * .4, -h * .22]]);
    path(col, 2.5, [[0, -h * .68], [w * .55, -h * .55]]);
  },
  // robed caster with a floating orb
  cultist(col, h, w, t, m) {
    shape(col, [[-w * .55, 0], [-w * .3, -h * .68], [w * .3, -h * .68], [w * .55, 0], [w * .25, -3], [0, 2], [-w * .25, -3]]);
    shade([[0, -h * .68], [w * .3, -h * .68], [w * .55, 0], [0, 2]]);
    path('#e0b866', 2, [[0, -h * .62], [0, -h * .08]]);
    shape(col, [[-w * .38, -h * .66], [-w * .3, -h * .96], [0, -h * 1.12], [w * .3, -h * .96], [w * .38, -h * .66]]);
    blob('#120818', 0, -h * .82, w * .22, h * .13);
    eyes('#ff5ad0', 0, -h * .82, w * .09, 1.2);
    const y = -h * .55 + Math.sin(t * 4) * 3, big = m.wind > 0 ? 1.7 : 1;
    blob('rgba(255,120,40,.3)', w * .68, y, 8 * big); blob('#ff9a3c', w * .68, y, 4 * big); blob('#ffe7a0', w * .68, y, 2 * big);
  },
  // huge horned brute
  brute(col, h, w, t, m) {
    const lift = m.wind > 0 ? -h * .3 : Math.sin(t * 2) * 1.5;
    for (const s of [-1, 1]) { ctx.fillStyle = '#3f2c20'; ctx.fillRect(s * w * .2 - 5, -h * .26, 10, h * .26); }
    shape(col, [[-w * .36, -h * .22], [-w * .6, -h * .68], [-w * .3, -h * .84], [w * .3, -h * .84], [w * .6, -h * .68], [w * .36, -h * .22]]);
    shade([[0, -h * .84], [w * .3, -h * .84], [w * .6, -h * .68], [w * .36, -h * .22], [0, -h * .22]]);
    path('#2a1a10', 3, [[-w * .4, -h * .74], [w * .3, -h * .3]]);
    for (const s of [-1, 1]) { path(col, w * .22, [[s * w * .52, -h * .66], [s * w * .68, -h * .36 + lift]]); blob(col, s * w * .7, -h * .3 + lift, w * .19); blob('rgba(0,0,0,.2)', s * w * .7, -h * .27 + lift, w * .13); }
    blob(col, 0, -h * .88, w * .2);
    for (const s of [-1, 1]) shape('#e8dcc0', [[s * w * .14, -h * .94], [s * w * .42, -h * 1.1], [s * w * .2, -h * .86]]);
    eyes('#ffb02a', 0, -h * .89, w * .08, 1.4);
  },
  // bloated sack about to burst
  bloat(col, h, w, t, m) {
    const k = (m.wind > 0 ? 1 + (1 - m.wind / m.def.wind) * .5 : 1) + Math.sin(t * 5) * .04;
    for (const s of [-1, 1]) blob('#4a5a20', s * w * .28, -2, 5, 4);
    blob(col, 0, -h * .5 * k, w * .58 * k, h * .48 * k);
    blob('rgba(255,255,255,.18)', -w * .2, -h * .68 * k, w * .16, h * .12);
    for (const [x, y, r] of [[.3, .42, 4], [-.32, .34, 3], [.12, .76, 3.5], [-.08, .22, 2.5]]) { blob('#ffd23a', x * w * k, -y * h * k, r * k); blob('#a85a10', x * w * k, -y * h * k, r * .4 * k); }
    eyes('#3a1205', 0, -h * .56 * k, w * .14, 1.6);
    path('#2a3008', 2, [[-w * .16, -h * .4 * k], [-w * .04, -h * .36 * k], [w * .06, -h * .41 * k], [w * .18, -h * .37 * k]]);
  },
  // four-legged hunting beast
  hound(col, h, w, t, m) {
    for (const [x, o] of [[-.55, 0], [-.3, 3], [.25, 1.5], [.5, 4.5]]) { const k = Math.sin(t * 14 + o) * 4; path('#2c354a', 3.5, [[x * w, -h * .55], [x * w + k, -h * .25], [x * w + k * 1.4, 0]]); }
    path(col, 4, [[-w * .62, -h * .66], [-w * .95, -h * (.95 + Math.sin(t * 6) * .08)]]);
    blob(col, -w * .08, -h * .62, w * .62, h * .3); blob('rgba(0,0,0,.22)', -w * .08, -h * .55, w * .5, h * .18);
    for (let i = 0; i < 4; i++) shape('#c8d2ee', [[-w * .4 + i * w * .2, -h * .86], [-w * .34 + i * w * .2, -h * 1.05], [-w * .26 + i * w * .2, -h * .86]]);
    blob(col, w * .58, -h * .78, w * .28, h * .24);
    shape(col, [[w * .48, -h * .96], [w * .5, -h * 1.22], [w * .66, -h * .98]]);
    shape(col, [[w * .72, -h * .86], [w * 1.04, -h * .7], [w * .7, -h * .62]]);
    path('#f4efe6', 1.4, [[w * .8, -h * .66], [w * .83, -h * .57]]); path('#f4efe6', 1.4, [[w * .92, -h * .68], [w * .93, -h * .6]]);
    blob('#ffd23a', w * .66, -h * .82, 2.4);
  },
};

const BOSS_ART = {
  hammer(col, h, w, t) {
    for (const s of [-1, 1]) { ctx.fillStyle = '#3a2618'; ctx.fillRect(s * w * .2 - 7, -h * .24, 14, h * .24); }
    shape(col, [[-w * .4, -h * .2], [-w * .56, -h * .7], [w * .56, -h * .7], [w * .4, -h * .2]]);
    shape('#4b3626', [[-w * .24, -h * .62], [w * .24, -h * .62], [w * .3, -h * .18], [-w * .3, -h * .18]]);
    for (const s of [-1, 1]) { blob('#8d929c', s * w * .5, -h * .68, w * .22, w * .18); blob('#c9cfd8', s * w * .48, -h * .72, w * .07); }
    blob('#e0b48c', 0, -h * .8, w * .2);
    shape('#6b6f78', [[-w * .24, -h * .84], [-w * .18, -h], [w * .18, -h], [w * .24, -h * .84]]);
    eyes('#ff7a1a', 0, -h * .8, w * .08, 1.8);
    shape('#d8cbb8', [[-w * .16, -h * .72], [0, -h * .5], [w * .16, -h * .72]]);
    ctx.save(); ctx.translate(w * .66, -h * .42); ctx.rotate(Math.sin(t * 2) * .12);
    path('#6b4a2b', 6, [[0, 14], [0, -h * .56]]);
    ctx.fillStyle = '#80868f'; ctx.fillRect(-17, -h * .56 - 20, 34, 22);
    blob(`rgba(255,120,30,${.35 + .25 * Math.sin(t * 6)})`, 0, -h * .56 - 9, 14, 7);
    ctx.restore();
  },
  worm(col, h, w, t) {
    for (let i = 0; i < 5; i++) {
      const x = Math.sin(t * 2.6 + i * .8) * (3 + i * 1.5), y = -10 - i * h * .19;
      blob(col, x, y, w * (.66 - i * .07), h * .15); blob('rgba(0,0,0,.2)', x, y + 5, w * (.5 - i * .06), h * .05);
      for (const s of [-1, 1]) path('#5d7326', 2, [[x + s * w * (.55 - i * .07), y], [x + s * w * (.76 - i * .07), y - 8]]);
    }
    const x = Math.sin(t * 2.6 + 4) * 10, y = -h * 1.02;
    blob(col, x, y, w * .4); blob('#3a0d14', x, y + 3, w * .27);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; shape('#f4efe6', [[x + Math.cos(a) * w * .27, y + 3 + Math.sin(a) * w * .27], [x + Math.cos(a) * w * .14, y + 3 + Math.sin(a) * w * .14], [x + Math.cos(a + .35) * w * .27, y + 3 + Math.sin(a + .35) * w * .27]]); }
    for (let i = 0; i < 3; i++) blob('#cfe36a', Math.cos(t * 3 + i * 2.1) * w * .8, -6 + Math.sin(t * 3 + i * 2.1) * 5, 5, 3);
  },
  halo(col, h, w, t) {
    const up = Math.sin(t * 2.2) * 4 - 8;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) shape(`rgba(154,92,255,${.7 - i * .18})`, [[s * w * .3, -h * (.66 - i * .12) + up], [s * w * (1.35 - i * .16), -h * (1.02 - i * .24) + up + Math.sin(t * 3 + i) * 3], [s * w * (.7 - i * .08), -h * (.5 - i * .14) + up]]);
    shape(col, [[-w * .5, up], [-w * .28, -h * .7 + up], [w * .28, -h * .7 + up], [w * .5, up], [w * .18, -12 + up], [0, 6 + up], [-w * .18, -12 + up]]);
    shade([[0, -h * .7 + up], [w * .28, -h * .7 + up], [w * .5, up], [0, 6 + up]]);
    blob('#14081f', 0, -h * .84 + up, w * .22, w * .26);
    blob('#c9a5ff', 0, -h * .85 + up, 5); blob('#fff', 0, -h * .85 + up, 2);
    ctx.strokeStyle = '#e7d4ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -h * 1.1 + up, w * .46, w * .15, 0, 0, 7); ctx.stroke();
  },
  crown(col, h, w, t) {
    shape('#5a1626', [[-w * .66, 0], [-w * .42, -h * .74], [w * .42, -h * .74], [w * .66 + Math.sin(t * 3) * 3, 0], [w * .2, -8], [-w * .2, 0]]);
    for (const s of [-1, 1]) path(col, 6, [[s * w * .14, -h * .34], [s * w * .24, 0]]);
    path(col, 5, [[0, -h * .34], [0, -h * .72]]);
    for (let i = 0; i < 4; i++) path(col, 3.5, [[-w * .34 + i * 3, -h * (.68 - i * .085)], [0, -h * (.6 - i * .085)], [w * .34 - i * 3, -h * (.68 - i * .085)]]);
    for (const s of [-1, 1]) { blob(col, s * w * .42, -h * .72, w * .14); path(col, 5, [[s * w * .42, -h * .7], [s * w * .6, -h * .42]]); }
    blob(col, 0, -h * .9, w * .26, w * .25);
    for (const s of [-1, 1]) blob('#140a05', s * w * .1, -h * .91, 4);
    eyes('#59ff9a', 0, -h * .91, w * .1, 1.4);
    shape('#f2c94c', [[-w * .28, -h], [-w * .3, -h * 1.22], [-w * .14, -h * 1.08], [0, -h * 1.28], [w * .14, -h * 1.08], [w * .3, -h * 1.22], [w * .28, -h]]);
    blob('#e0364a', 0, -h * 1.08, 3); blob('#3f9fe0', -w * .18, -h * 1.04, 2); blob('#3f9fe0', w * .18, -h * 1.04, 2);
    path('#c9a45c', 4, [[w * .62, 0], [w * .62, -h * .8]]); blob('#59ff9a', w * .62, -h * .86, 6 + Math.sin(t * 5));
  },
  spikes(col, h, w, t) {
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const k = Math.sin(t * 5 + i + s) * 3; path('#bfe9ff', 3, [[s * w * .2, -h * .4], [s * w * (.7 + i * .16), -h * (.66 - i * .1) + k], [s * w * (.95 + i * .14), -i * 3]]); }
    shape(col, [[-w * .56, 0], [-w * .2, -h * .66], [w * .2, -h * .66], [w * .56, 0]]);
    for (let i = 0; i < 5; i++) shape('#e8f8ff', [[-w * .5 + i * w * .22, 0], [-w * .4 + i * w * .22, -h * .24], [-w * .3 + i * w * .22, 0]]);
    blob('#d5efff', 0, -h * .84, w * .2, w * .23);
    shape('#5c94b8', [[-w * .24, -h * .84], [-w * .34, -h * .5], [-w * .14, -h * .74]]); shape('#5c94b8', [[w * .24, -h * .84], [w * .34, -h * .5], [w * .14, -h * .74]]);
    eyes('#2a6cff', 0, -h * .85, w * .09, 1.6);
    for (let i = -2; i <= 2; i++) shape('#f2fbff', [[i * w * .12 - 4, -h * .98], [i * w * .16, -h * (1.24 - Math.abs(i) * .07)], [i * w * .12 + 4, -h * .98]]);
  },
  horns(col, h, w, t) {
    for (const s of [-1, 1]) { ctx.fillStyle = '#4a1d18'; ctx.fillRect(s * w * .22 - 7, -h * .24, 14, h * .24); }
    blob(col, 0, -h * .5, w * .56, h * .32);
    shape('#d8cbb8', [[-w * .3, -h * .66], [w * .3, -h * .66], [w * .36, -h * .14], [-w * .36, -h * .14]]);
    for (const [x, y, r] of [[-.12, .42, 5], [.16, .3, 7], [.04, .55, 3]]) blob('#8a1410', x * w, -y * h, r);
    blob(col, 0, -h * .86, w * .24);
    for (const s of [-1, 1]) shape('#f0e6d0', [[s * w * .16, -h * .94], [s * w * .66, -h * 1.02], [s * w * .72, -h * 1.26], [s * w * .5, -h * 1.1], [s * w * .2, -h * .84]]);
    eyes('#ffd23a', 0, -h * .87, w * .09, 1.6);
    path('#f4efe6', 2, [[-w * .1, -h * .77], [-w * .06, -h * .72]]); path('#f4efe6', 2, [[w * .1, -h * .77], [w * .06, -h * .72]]);
    ctx.save(); ctx.translate(w * .6, -h * .46); ctx.rotate(-.3 + Math.sin(t * 2.4) * .18);
    path('#3a2416', 6, [[0, 8], [0, -12]]); shape('#c3c9d2', [[-2, -12], [24, -16], [26, -46], [-2, -42]]); blob('#8a1410', 18, -24, 6);
    ctx.restore();
  },
  flame(col, h, w, t) {
    for (const [dx, k, c, o] of [[-.45, .82, '#b32d12', 0], [.45, .9, '#b32d12', 2], [-.2, 1.05, '#e0551a', 4], [.2, 1.12, '#e0551a', 1], [0, 1.3, col, 3], [0, .76, '#ffe07a', 5]]) {
      const f = Math.sin(t * 7 + o) * 5;
      shape(c, [[(dx - .42) * w, 0], [(dx - .28) * w + f * .4, -h * k * .5], [dx * w + f, -h * k], [(dx + .3) * w - f * .4, -h * k * .46], [(dx + .42) * w, 0]]);
    }
    blob('#3a1205', 0, -h * .36, w * .3, h * .18);
    eyes('#fff2a0', 0, -h * .4, w * .12, 2);
    path('#ffb12a', 2.5, [[-w * .14, -h * .28], [-w * .05, -h * .32], [w * .05, -h * .26], [w * .15, -h * .31]]);
    for (let i = 0; i < 4; i++) { const a = t * 1.8 + i * 1.57; blob('#3a2018', Math.cos(a) * w * .95, -h * .52 + Math.sin(a) * w * .35, 7, 6); blob('#ff7a1a', Math.cos(a) * w * .95, -h * .52 + Math.sin(a) * w * .35, 2); }
  },
  eye(col, h, w, t) {
    const y = -h * .72 + Math.sin(t * 2.5) * 4;
    for (let i = 0; i < 5; i++) { const x = (i - 2) * w * .26; path(i % 2 ? '#a9c4ff' : '#ffe95c', 2.5, [[x * .6, y + w * .45], [x + Math.sin(t * 9 + i) * 7, y + w * .8], [x + Math.sin(t * 7 + i * 2) * 9, -4]]); }
    ctx.strokeStyle = '#8793b5'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, y, w * .96, w * .34, Math.sin(t) * .4, 0, 7); ctx.stroke();
    blob(col, 0, y, w * .62); blob('#fffdf0', 0, y, w * .48, w * .36); blob('#3f6cff', 0, y, w * .24); blob('#0a0a20', 0, y, w * .11, w * .2); blob('#fff', -w * .08, y - w * .09, 3);
    path('#59648a', 6, [[-w * .6, y - 4], [-w * .2, y - w * .5], [w * .3, y - w * .5], [w * .6, y - 4]]);
    for (let i = 0; i < 6; i++) { const a = t * 2 + i; blob('#fff6b0', Math.cos(a) * w * 1.05, y + Math.sin(a) * w * .42, 3); }
  },
};

// Draws a monster or a boss with its feet on (sx, sy).
function drawCreature(m, sx, sy, col, t = G.t) {
  const boss = m.rank === 'boss';
  const h = boss ? m.h * 1.05 : m.h, w = m.r * (boss ? 54 : 50);
  const side = Math.cos(m.face) - Math.sin(m.face) >= 0 ? 1 : -1; // looks left or right on screen
  ctx.save();
  ctx.translate(sx, sy);
  if (boss) {
    blob(m.color + '22', 0, -h * .5, w * (1.05 + Math.sin(t * 3) * .05), h * .66);
    BOSS_ART[m.def.shape](col, h, w, t, m);
  } else {
    ctx.scale(side, 1);
    MOB_ART[m.type](col, h, w, t + (m.id || 0), m);
    if (m.mods && m.mods.length) for (let i = 0; i < 3; i++) blob(m.rank === 'rare' ? 'rgba(240,222,99,.8)' : 'rgba(127,144,255,.8)', Math.cos(t * 3 + i * 2.1) * w * .7, -h * .5 + Math.sin(t * 3 + i * 2.1) * h * .4, 1.8);
  }
  ctx.restore();
}
