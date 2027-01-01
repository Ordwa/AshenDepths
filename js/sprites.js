'use strict';
// Heroes, weapons, scenery, tiles and item icons.

// ---------- Heroes ----------
const HERO_PAL = { e: '#241418', s: '#f2c29a', S: '#d89c74', B: '#3a2418', b: '#6a4426', m: '#e8eef8' };
// The hero is put together from what is worn: the head from the helmet, the body from the armour.
// Keys are the ones of the item pictures (artKey); with nothing on, plain hair and plain clothes.
const HAIR = '#6a4024';
const plate = (top, mid) => ({
  front: ['..AAACTTCAAA..', '.AaA' + top + 'AaA.', '..s' + mid + 's..', '..a.CCTTCC.a..', '..s.bbTTbb.s..', '....CCccCC....'],
  back: ['..AAAccccAAA..', '.AaAccccccAaA.', '..sccccccccs..', '..a.cccccc.a..', '..s.cccccc.s..', '....cccccc....'],
});
const HEADS = {
  none: { pal: { H: HAIR },
    front: ['....HHHHHH....', '...HHHHHHHH...', '...HHssssHH...', '...HsessesH...', '....ssSSss....'],
    back: ['....HHHHHH....', '...HHHHHHHH...', '...HHHHHHHH...', '...HHHHHHHH...', '....HHHHHH....'] },
  helmet0: { pal: { H: '#8d96aa', A: '#b8c0d0', a: '#7c869a', T: '#f0c850' },
    front: ['......TT......', '...AAAAAAAA...', '..AAAAAAAAAA..', '..AasessesaA..', '...a.sSSs.a...'],
    back: ['......TT......', '...AAAAAAAA...', '..AAAAAAAAAA..', '..AaaaaaaaaA..', '...aaaaaaaa...'] },
  helmet1: { pal: { H: '#9a6236', L: '#9a6236', D: '#5a331b' },
    front: ['.....LLLL.....', '...LLLLLLLL...', '..LLDssssDLL..', '..LDsessesDL..', '..LDDsSSsDDL..'],
    back: ['.....LLLL.....', '...LLLLLLLL...', '..LLLLLLLLLL..', '..LLLDLLDLLL..', '..LLLLDDLLLL..'] },
  helmet2: { pal: { H: '#8a74c4', h: HAIR, V: '#8a74c4', W: '#eef4ff', F: '#79c8ee' },
    front: ['......WW......', '...WWWFFWWW...', '..VVhsssshVV..', '..VVsessesVV..', '..VV.sSSs.VV..'],
    back: ['......WW......', '...WWWWWWWW...', '..VVVVVVVVVV..', '..VVVVVVVVVV..', '..VVVVVVVVVV..'] },
  u_corona: { pal: { H: '#3f968c', h: HAIR, D: '#3f968c', l: '#9ae0d0', G: '#647c38' },
    front: ['..l...ll...l..', '..DD.DDDD.DD..', '..DDDDlDDDDD..', '..GhsessesHG..', '..G.ssSSss.G..'],
    back: ['..l...ll...l..', '..DD.DDDD.DD..', '..DDDDlDDDDD..', '..GhhhhhhhhG..', '..G.hhhhhh.G..'] },
  relic_ossan: { pal: { H: '#d8d0b4', h: HAIR, O: '#f7f2e0', o: '#d8d0b4', k: '#1c1418' },
    front: ['..O...OO...O..', '..oO.OOOO.Oo..', '..oOOkOOkOOo..', '...hsessesh...', '....ssSSss....'],
    back: ['..O...OO...O..', '..oO.OOOO.Oo..', '..oOOOOOOOOo..', '...hhhhhhhh...', '....hhhhhh....'] },
};
const BODIES = {
  none: { pal: { C: '#9a907c', c: '#6e6656', L: '#b8ae98', T: '#8a6a3c', P: '#4a4258' },
    front: ['...LCCTTCCL...', '..LLCCCCCCLL..', '..sCCCCCCCCs..', '..s.CCCCCC.s..', '..s.TTTTTT.s..', '....CCCCCC....'],
    back: ['...LCCCCCCL...', '..LLccccccLL..', '..scccccccCs..', '..s.cccccc.s..', '..s.TTTTTT.s..', '....cccccc....'] },
  chest0: { pal: { C: '#a9b7d1', c: '#6b7690', A: '#eef4ff', a: '#8d99b4', T: '#f0c850', P: '#44384e' }, ...plate('CCCCCC', 'CCCTTCCC') },
  chest1: { pal: { C: '#9a6236', c: '#5a331b', L: '#cf9458', G: '#647c38', T: '#e8b42c', P: '#3a4a22' },
    front: ['..GGLCCCCLGG..', '..LGCCccCCCL..', '..sCGCccCCCs..', '..s.CGccCC.s..', '..s.cccTcc.s..', '....CCccCC....'],
    back: ['..GGLCCCCLGG..', '..LGCCCCCCCL..', '..sCGCCCCCCs..', '..s.CGCCCC.s..', '..s.cccccc.s..', '....CCccCC....'] },
  chest2: { robe: true, pal: { C: '#8a74c4', c: '#4a3a7a', L: '#d0c0f4', T: '#f0d060', P: '#2c2450' },
    front: ['...LCCTTCCL...', '..LCCCTTCCCL..', '..sCCCTTCCCs..', '...CCCTTCCC...', '..cCCCTTCCCc..', '..cCCCTTCCCc..', '..cCCCTTCCCc..'],
    back: ['...LCccccCL...', '..LCccccccCL..', '..scccccccCs..', '...cccccccc...', '..cccccccccc..', '..cccccccccc..', '..cccccccccc..'] },
  u_fornace: { pal: { C: '#54464a', c: '#2a2228', A: '#8a767a', a: '#54464a', T: '#ff8a2a', O: '#ffd24a', P: '#2a2228' }, ...plate('CCTTCC', 'CCTOOTCC') },
  relic_brina: { pal: { C: '#79c8ee', c: '#2f86bd', A: '#eefaff', a: '#bfefff', T: '#ffffff', P: '#1d4f7a' }, ...plate('CCTTCC', 'CCCTTCCC') },
};
// what someone looks like: [head, body]. The other player only sends these two keys.
const worn = (it, looks) => { const key = it ? artKey(it) : 'none'; return looks[key] ? key : 'none'; };
const lookOf = p => p.look || [worn(p.equip.helmet, HEADS), worn(p.equip.chest, BODIES)];
// legs: standing, one foot up, the other
const LEGS = [
  ['....PP..PP....', '....PP..PP....', '...BBB..BBB...'],
  ['....PP..PP....', '....PP..BBB...', '...BBB........'],
  ['....PP..PP....', '...BBB..PP....', '........BBB...'],
];
const ROBE_LEGS = [
  ['..cCCCTTCCCc..', '...BB....BB...'],
  ['.cCCCCTTCCCc..', '..BB.....BB...'],
  ['..cCCCTTCCCCc.', '...BB.....BB..'],
];
function heroSprite([head, body], back, legs) {
  return sprite(`hero:${head}:${body}:${back}:${legs}`, () => {
    const h = HEADS[head] || HEADS.none, b = BODIES[body] || BODIES.none, side = back ? 'back' : 'front';
    const top = h[side], rest = b[side].concat((b.robe ? ROBE_LEGS : LEGS)[legs]);
    // head and body each keep their own colours
    return paint(14, top.length + rest.length, g => [[top, h.pal, 0], [rest, b.pal, top.length]].forEach(([rows, pal, at]) =>
      rows.forEach((row, y) => [...row].forEach((ch, x) => { const color = pal[ch] || HERO_PAL[ch]; if (color) g.r(color, x, at + y); }))));
  });
}
// the tucked ball of the tumble, in eight turns
function rollSprite([head, body], step) {
  return sprite(`roll:${head}:${body}:${step}`, () => {
    const pal = (BODIES[body] || BODIES.none).pal, hair = (HEADS[head] || HEADS.none).pal.H;
    const ball = paint(12, 12, g => { g.e(pal.C, 5.5, 5.5, 5.5, 5.5); g.e(pal.c, 5.5, 8, 4, 2); g.e(hair, 5.5, 2.5, 3.5, 2.5); g.r(HERO_PAL.s, 8, 4, 2, 2); g.r(HERO_PAL.B, 1, 6, 3, 2); g.r(pal.T, 3, 6, 6, 1); });
    return rotated(ball, step * Math.PI / 4, ball.width / 2, ball.height / 2);
  });
}

// ---------- Weapons: drawn pointing right, turned around the grip ----------
const WEAPON_ART = {
  sword: { px: 3, py: 3, make: () => paint(13, 5, g => { g.r('#c9a45c', 0, 2); g.r('#6a4228', 1, 2, 2, 1); g.r('#e8c050', 3, 0, 1, 5); g.r('#e8eef8', 4, 1, 7, 2); g.r('#98a8c0', 4, 3, 7, 1); g.r('#e8eef8', 11, 2, 2, 1); g.r('#ffffff', 5, 1, 4, 1); }) },
  staff: { px: 5, py: 3, make: () => paint(16, 5, g => { g.r('#8a5a30', 0, 2, 12, 1); g.r('#5a3a1c', 0, 3, 12, 1); g.r('#e8c050', 10, 2, 1, 2); g.p('#ffe66b', [[11, 2.5], [13.5, 0], [16, 2.5], [13.5, 5]]); g.r('#fffbe0', 13, 2, 1, 1); }) },
  bow: { px: 3, py: 7, make: () => paint(7, 13, g => { g.l('#a87040', [[1, 0], [4, 2], [5, 6], [4, 10], [1, 12]], 2); g.l('#e8e2d0', [[1, 0], [1, 12]]); }) },
};
const weaponSprite = (slot, angle) => {
  const step = (Math.round(angle / (Math.PI / 16)) % 32 + 32) % 32;
  return sprite(`weapon:${slot}:${step}`, () => { const w = WEAPON_ART[slot]; return rotated(w.make(), step * Math.PI / 16, w.px, w.py); });
};

// ---------- Camp and dungeon objects ----------
const speck = (g, col, x, y, w, h, n, seed) => { for (let i = 0; i < n; i++) g.r(col, x + noise(i, seed) * w, y + noise(seed, i) * h); };

const PROPS = {
  tree: v => paint(30, 44, g => {
    g.r('#4a2e1c', 13, 34, 4, 9); g.r('#6a4228', 13, 34, 1, 9);
    [['#12302a', '#1c4434', 36, 14], ['#183c30', '#245440', 27, 12], ['#1f4c38', '#2f664a', 18, 9]].forEach(([dark, light, y, r], k) => {
      g.p(dark, [[15 - r, y], [15, y - 17], [15 + r, y]]);
      g.p(light, [[15 - r + 2, y - 1], [15, y - 16], [15, y - 1]]);
      speck(g, '#4a8a5a', 15 - r * .6, y - 8, r * .9, 7, 9, v * 7 + k);
    });
  }),
  site: () => paint(48, 40, g => {
    // stones and a stack of planks
    for (const [x, y, r] of [[6, 33, 4], [11, 35, 3], [3, 36, 2]]) { g.e('#6d6a74', x, y, r, r * .8); g.e('#97949e', x - 1, y - 1, r * .5); }
    for (let i = 0; i < 3; i++) { g.p('#9a6a3c', [[28, 34 - i * 4], [44, 26 - i * 4], [47, 28 - i * 4], [31, 36 - i * 4]]); g.l('#c99a60', [[28, 34 - i * 4], [44, 26 - i * 4]]); g.r('#6a4426', 30, 34 - i * 4, 2, 2); }
    // a sawhorse with a plank across
    for (const x of [8, 20]) { g.l('#6a4426', [[x, 26], [x - 3, 34]], 2); g.l('#6a4426', [[x, 26], [x + 3, 34]], 2); }
    g.p('#b07c48', [[4, 24], [24, 24], [25, 27], [5, 27]]); g.r('#d9a86a', 5, 24, 18, 1);
    // the sign
    g.r('#5a3a20', 22, 16, 3, 22); g.r('#8a5a30', 9, 2, 30, 16); g.r('#e8c46a', 11, 4, 26, 12);
    const ink = '#3a2410';
    g.l(ink, [[13, 6], [15, 13], [17, 8], [19, 13], [21, 6]], 2); g.r(ink, 24, 6, 2, 8); g.r(ink, 29, 6, 2, 8); g.r(ink, 29, 6, 6, 2); g.r(ink, 33, 6, 2, 5); g.r(ink, 29, 10, 6, 2);
    for (const x of [10, 37]) g.r('#3a3940', x, 3, 1, 1);
  }),
  tent: colors => paint(40, 32, g => {
    g.p(colors[0], [[1, 24], [16, 2], [23, 30]]); g.p(colors[1], [[23, 30], [16, 2], [39, 21]]);
    g.l(colors[2], [[16, 2], [2, 24]]); g.l(colors[2], [[16, 2], [38, 21]]);
    g.p('#160e0c', [[7, 26], [14, 10], [19, 29]]); g.p('#3a2418', [[14, 10], [19, 29], [21, 29]]);
    g.r('#e8c050', 15, 0, 3, 2); g.l('#8a6a40', [[23, 30], [27, 31]]);
  }),
  hut: () => paint(54, 52, g => {
    g.p('#7a5230', [[6, 30], [27, 40], [27, 24], [6, 14]]); g.p('#5a3c22', [[27, 40], [48, 30], [48, 14], [27, 24]]);
    for (let i = 1; i < 4; i++) { g.l('#3a2616', [[6, 14 + i * 4], [27, 24 + i * 4]]); g.l('#2e1e12', [[27, 24 + i * 4], [48, 14 + i * 4]]); }
    g.p('#c0973f', [[1, 16], [15, 1], [36, 9], [27, 26]]); g.p('#94732c', [[27, 26], [36, 9], [15, 1], [53, 16]]);
    speck(g, '#e8c468', 8, 6, 24, 16, 26, 4); speck(g, '#6a5220', 30, 8, 18, 12, 18, 9);
    g.p('#24160c', [[12, 33], [21, 37], [21, 25], [12, 21]]); g.r('#e8c050', 19, 30, 1, 2);
    for (const [x, y] of [[36, 36], [45, 33]]) { g.r('#8a5a30', x, y, 8, 10); g.r('#3a2616', x, y + 2, 8, 1); g.r('#3a2616', x, y + 7, 8, 1); g.e('#a8754a', x + 3.5, y, 3.5, 1.5); }
    g.r('#a8754a', 1, 37, 8, 7); g.l('#5a3c22', [[1, 37], [8, 43]]);
  }),
  log: () => paint(18, 9, g => { g.p('#6a4228', [[0, 4], [14, 0], [16, 5], [2, 9]]); g.l('#8a5a30', [[1, 4], [13, 1]]); g.e('#d0a468', 15, 3, 2, 2.5); g.r('#8a5a30', 15, 3); }),
  fire: f => paint(26, 26, g => {
    for (let i = 0; i < 9; i++) g.e(i % 2 ? '#8a8690' : '#66626e', 13 + Math.cos(i * .7) * 10, 20 + Math.sin(i * .7) * 4.5, 2.5, 1.5);
    g.l('#5a3420', [[6, 22], [20, 18]], 2); g.l('#4a2818', [[6, 18], [20, 22]], 2);
    const t = [[0, 2, -1, 1], [2, -1, 1, 0], [-1, 1, 2, -2], [1, -2, 0, 2]][f];
    g.p('#e0481a', [[6, 20], [9, 9 + t[0]], [11, 13], [13 + t[1], 1 + t[2]], [16, 12], [18, 7 + t[3]], [20, 20]]);
    g.p('#ff9a22', [[9, 20], [11, 12 + t[1]], [13, 7 + t[0]], [15, 14], [17, 13 + t[2]], [17, 20]]);
    g.p('#ffe27a', [[10, 20], [13, 12 + t[3]], [16, 20]]); g.r('#fff8d0', 12, 17, 2, 3);
  }),
  stand: kind => paint(14, 22, g => {
    g.r('#7a4e2c', 2, 18, 10, 3); g.r('#5a3820', 2, 20, 10, 1); g.r('#5a3820', 3, 14, 1, 5); g.r('#5a3820', 10, 14, 1, 5);
    if (kind === 'sword') { g.r('#e8eef8', 6, 1, 1, 12); g.r('#98a8c0', 7, 2, 1, 11); g.r('#e8c050', 4, 13, 6, 1); g.r('#6a4228', 6, 14, 2, 3); g.r('#e8c050', 6, 17, 2, 1); }
    if (kind === 'staff') { g.r('#8a5a30', 6, 6, 1, 13); g.r('#e8c050', 5, 8, 3, 1); g.p('#ffe66b', [[6.5, 0], [10, 3.5], [6.5, 7], [3, 3.5]]); g.r('#fffbe0', 6, 3, 1, 1); }
    if (kind === 'bow') { g.l('#b07c48', [[4, 1], [8, 4], [10, 9], [8, 14], [4, 17]], 2); g.l('#e8e2d0', [[4, 1], [4, 17]]); }
  }),
  chest: open => paint(20, 18, g => {
    g.r('#8a5a30', 2, 8, 16, 9); g.r('#5a3820', 2, 14, 16, 3); g.r('#e8c050', 2, 8, 1, 9); g.r('#e8c050', 17, 8, 1, 9);
    if (open) { g.r('#24160c', 3, 7, 14, 2); g.r('#a8703c', 2, 1, 16, 3); g.r('#5a3820', 3, 4, 14, 1); }
    else { g.r('#b07a40', 2, 4, 16, 4); g.r('#d09850', 3, 4, 14, 1); g.r('#e8c050', 9, 7, 3, 4); g.r('#24160c', 10, 8, 1, 2); }
  }),
  merchant: f => paint(46, 34, g => {
    // lantern on a pole
    g.r('#5a3c22', 4, 6, 2, 26); g.r('#5a3c22', 4, 6, 8, 2); g.r('#3a2616', 11, 8, 1, 2); g.r('#ffd34a', 9, 10, 5, 6); g.r(f % 2 ? '#fff3b0' : '#ffe680', 10, 11, 2, 3); g.r('#3a2616', 9, 16, 5, 1);
    // backpack and bedroll
    g.r('#7a5230', 12, 14, 7, 13); g.r('#a8754a', 11, 11, 9, 4); g.r('#d0a468', 11, 11, 2, 4);
    // cloak and hood
    g.p('#5b3f9c', [[14, 32], [18, 17], [28, 17], [32, 32]]); g.p('#432e78', [[14, 32], [18, 17], [20, 32]]);
    g.e('#6a4ab0', 23, 12, 6, 6); g.r('#24142e', 20, 10, 7, 7); g.r('#f2c29a', 21, 11, 6, 6); g.r('#241418', 22, 13); g.r('#241418', 25, 13); g.r('#a85040', 23, 15, 2, 1);
    g.p('#6a4ab0', [[18, 10], [23, 3], [29, 9], [28, 11], [23, 8], [19, 12]]);
    g.l('#e8c050', [[20, 19], [23, 23], [26, 19]]); g.r('#48d8c0', 22, 23, 3, 2); g.r('#e8c050', 17, 26, 13, 1);
    // coin chest, sacks, potions
    g.r('#8a5a30', 31, 22, 12, 8); g.r('#5a3820', 31, 27, 12, 1); g.r('#e8c050', 36, 23, 2, 3);
    for (const [x, y] of [[32, 20], [35, 19], [38, 20], [41, 19], [34, 21], [39, 21]]) { g.r('#f2c230', x, y, 3, 2); g.r('#fff2b0', x, y); }
    g.e('#b39566', 36, 31, 3, 2.5); g.e('#96784a', 43, 31, 2.5, 2); g.r('#5a4326', 35, 28, 3, 1);
    g.r('#d8453a', 7, 28, 4, 4); g.r('#cfd6dd', 8, 26, 2, 2); g.r('#3f7fe0', 1, 29, 4, 3); g.r('#cfd6dd', 2, 27, 2, 2);
  }),
  statue: used => paint(34, 62, g => {
    // a box seen from above: centre of its base, half width, height
    const box = (y, w, h, top, left, right) => {
      g.p(left, [[17 - w, y - h], [17, y - h + w / 2], [17, y + w / 2], [17 - w, y]]);
      g.p(right, [[17 + w, y - h], [17, y - h + w / 2], [17, y + w / 2], [17 + w, y]]);
      g.p(top, [[17 - w, y - h], [17, y - h - w / 2], [17 + w, y - h], [17, y - h + w / 2]]);
    };
    box(52, 16, 4, '#8a8798', '#6f6d7d', '#53515f');
    box(48, 11, 4, '#a5a2b6', '#85829a', '#64627a');
    // the shaft narrows as it rises
    g.p('#c2bfd2', [[11, 42], [13, 14], [17, 16], [17, 47]]); g.p('#807d94', [[23, 42], [21, 14], [17, 16], [17, 47]]);
    g.l('#e2e0ee', [[17, 17], [17, 46]]);
    // the point
    g.p('#dcd9ea', [[13, 14], [17, 3], [17, 16]]); g.p('#9a97ae', [[21, 14], [17, 3], [17, 16]]);
    if (!used) { g.p('#ffe9a0', [[15, 9], [17, 3], [17, 10]]); g.p('#f2c230', [[19, 9], [17, 3], [17, 10]]); }
    // carved signs, lit until the prayer is spent
    const ink = used ? '#5c5a70' : '#ffe9a0', dim = used ? '#4a4860' : '#f2c230';
    for (const y of [22, 29, 36]) { g.l(ink, [[13, y], [15, y + 2]]); g.l(ink, [[15, y - 1], [13, y + 3]]); g.l(dim, [[19, y + 2], [21, y]]); g.l(dim, [[20, y - 1], [20, y + 4]]); }
    for (const [x, y] of [[3, 45], [30, 45]]) { g.r('#e8e2d0', x, y, 2, 6); if (!used) { g.r('#ffb03a', x, y - 3, 2, 3); g.r('#ffe680', x, y - 2); } }
  }),
  goblin: f => paint(18, 14, g => {
    const y = f ? 1 : 0;
    // the sack on his back
    g.e('#8a6a42', 3.5, 9, 3.5, 4); g.e('#b39566', 3, 8, 2, 2.5); g.r('#5a4326', 3, 4, 3, 2); g.r('#f2c230', 2, 10);
    // legs, tunic, belt
    g.r('#4f7a2c', 7, 11, 2, 2); g.r('#4f7a2c', 11, 11, 2, 2); g.r('#3a2a1c', 6, 13, 3, 1); g.r('#3a2a1c', 11, 13, 3, 1);
    g.r('#8a3f2c', 7, 7 + y, 6, 5 - y); g.r('#3a2a1c', 7, 10, 6, 1); g.r('#f2c230', 9, 10);
    // head, long ears, nose
    g.p('#6fa03c', [[7, 2 + y], [3, y], [7, 5 + y]]); g.p('#6fa03c', [[13, 2 + y], [17, y], [13, 5 + y]]);
    g.r('#7fb847', 7, 1 + y, 6, 6); g.r('#7fb847', 8, y, 4, 1); g.r('#ffe95c', 8, 2 + y); g.r('#ffe95c', 11, 2 + y); g.r('#5c8a30', 9, 3 + y, 2, 2); g.r('#2a1c10', 8, 5 + y, 4, 1);
    // hand holding up a coin
    g.r('#7fb847', 13, 8 + y, 2, 2); g.e('#f2c230', 15, 7 + y, 1.5, 1.5);
  }),
  menhirs: () => paint(40, 34, g => {
    for (const [x, c] of [[2, '#807e98'], [29, '#64627a']]) { g.p(c, [[x, 33], [x + 1, 11], [x + 5, 2], [x + 9, 12], [x + 8, 33]]); g.r('#c8b0ff', x + 4, 13, 2, 8); g.r('#c8b0ff', x + 3, 24, 4, 1); speck(g, '#a8a6c0', x + 1, 8, 6, 22, 8, x); }
  }),
  crystal: () => paint(11, 19, g => { g.p('#cbb9ff', [[5.5, 0], [11, 9], [5.5, 19], [0, 9]]); g.p('#8f6cff', [[5.5, 0], [11, 9], [5.5, 19]]); g.l('#ffffff', [[5, 3], [3, 8]]); }),
  portal: ([camp, f]) => paint(26, 36, g => {
    const c = camp ? ['#c8601c', '#ff9a3a', '#ffd9a0', '#3c1c08'] : ['#2a78c8', '#58c0ff', '#c8f0ff', '#10243c'];
    g.e(c[0], 12.5, 17.5, 11.5, 17); g.e(c[1], 12.5, 17.5, 9, 14); g.e(c[2], 12.5, 17.5, 6, 10); g.e(c[3], 12.5, 18, 3.5, 7);
    for (let i = 0; i < 9; i++) { const a = f * .55 + i * .7, d = 3 + (i % 3) * 2.6; g.r('#ffffff', 12.5 + Math.cos(a) * d, 17.5 + Math.sin(a) * d * 1.5); }
  }),
  bubble: () => paint(17, 13, g => { g.r('#f7f2e6', 2, 0, 13, 9); g.r('#f7f2e6', 0, 2, 17, 5); g.r('#f7f2e6', 1, 1, 15, 7); g.p('#f7f2e6', [[5, 9], [10, 9], [6, 13]]); for (const x of [4, 8, 12]) g.r('#3a2f20', x, 4, 2, 2); }),
};
const prop = (name, arg) => sprite(`prop:${name}:${arg}`, () => PROPS[name](arg));

// ---------- Ground tiles ----------
// 24 x 12 diamonds that fit together without seams.
const inDiamond = (x, y) => { const half = y < 6 ? (y + 1) * 2 : (11 - y) * 2; return x >= 12 - half && x < 12 + half; };
const lighten = (hex, k) => '#' + [1, 3, 5].map(i => clamp(Math.round(parseInt(hex.slice(i, i + 2), 16) * k), 0, 255).toString(16).padStart(2, '0')).join('');

// variants 0..11: most tiles are plain, only the last ones carry the theme's detail
function floorTile(key, theme, base, variant) {
  return sprite(`floor:${key}:${base}:${variant}`, () => paint(24, 12, g => {
    for (let y = 0; y < 12; y++) for (let x = 0; x < 24; x++) if (inDiamond(x, y)) {
      const n = noise(x * 3 + variant * 31, y * 7 + variant);
      g.r(lighten(base, n < .09 ? .84 : n > .93 ? 1.14 : 1), x, y);
    }
    const mark = theme.mark, dot = (c, x, y, w = 1, h = 1) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (inDiamond(Math.round(x) + i, Math.round(y) + j)) g.r(c, x + i, y + j); };
    const at = k => [6 + noise(variant, k) * 10, 3 + noise(k, variant) * 5];
    const [x, y] = at(1), [x2, y2] = at(2);
    switch (theme.deco) {
      case 'grass':
        for (let i = 0; i < (variant < 2 ? 2 : 6); i++) { const [a, b] = at(i + 3); dot(mark, a, b, 1, 2); dot(lighten(mark, .75), a + 2, b + 1); }
        if (variant === 11) { dot('#f0d860', x, y); dot('#e8e0f0', x2, y2); }
        break;
      case 'bricks': dot(mark, 6, 3, 1, 1); for (let i = 0; i < 6; i++) { dot(mark, 6 + i * 2, 3 + i, 2); if (variant % 2) dot(mark, 14 - i * 2, 3 + i, 2); } break;
      case 'puddles': if (variant > 9) { dot(mark, x - 4, y, 9, 2); dot(mark, x - 2, y - 1, 5, 4); dot(lighten(mark, 1.5), x - 2, y, 3); } break;
      case 'runes': if (variant === 11) { dot(mark, 10, 3, 4); dot(mark, 8, 5, 2, 2); dot(mark, 14, 5, 2, 2); dot(mark, 10, 8, 4); dot('#e8dcff', 11, 5, 2, 2); } break;
      case 'bones': if (variant > 9) { dot(mark, x - 3, y, 7); dot(mark, x - 4, y - 1); dot(mark, x - 4, y + 1); dot(mark, x + 4, y - 1); dot(mark, x + 4, y + 1); } break;
      case 'cracks': if (variant > 8) { dot(mark, x - 4, y, 4); dot(mark, x, y - 1, 3); dot(mark, x + 3, y, 3); dot(lighten(mark, .8), x, y + 1, 1, 2); } break;
      case 'stains': if (variant > 9) { dot(mark, x - 3, y, 6, 2); dot(mark, x - 1, y - 1, 3, 4); dot(mark, x2 + 4, y2); dot(lighten(mark, 1.4), x - 1, y, 2); } break;
      case 'lava': if (variant > 9) { dot(mark, x - 5, y, 4, 2); dot(mark, x - 1, y - 1, 4, 2); dot(mark, x + 3, y, 4, 2); dot('#ffc040', x, y - 1, 3); dot('#ffc040', x + 4, y, 2); } break;
      case 'bolts': if (variant === 11) { dot(mark, x - 3, y - 1, 3); dot(mark, x, y, 2); dot(mark, x - 1, y + 1, 3); dot(mark, x + 2, y + 2, 3); } break;
    }
  }, false));
}

const WALL_H = 14;
function wallTile(key, theme, variant) {
  return sprite(`wall:${key}:${variant}`, () => paint(24, 12 + WALL_H, g => {
    const [top, left, right] = theme.wall;
    for (let x = 0; x < 24; x++) {
      const edge = x < 12 ? 6 + Math.floor(x / 2) : 11 - Math.floor((x - 12) / 2); // lower edge of the top face
      for (let y = 0; y <= WALL_H; y++) {
        const course = Math.floor(y / 5), joint = y % 5 === 0 || (x + course * 5 + variant * 3) % 8 === 0;
        const col = x < 12 ? left : right, n = noise(x + variant * 17, y);
        g.r(lighten(col, joint ? .68 : n > .88 ? 1.12 : 1), x, edge + y, 1, 1);
      }
    }
    for (let y = 0; y < 12; y++) for (let x = 0; x < 24; x++) if (inDiamond(x, y)) {
      const n = noise(x + variant, y * 5);
      g.r(lighten(top, !inDiamond(x, y - 1) ? 1.18 : n < .1 ? .88 : 1), x, y);
    }
  }, false));
}

// ---------- Item icons, for the ground and for the menus ----------
// Item pictures, 24 x 24: light comes from the upper left, three tones per material.
const GOLD = ['#a8720c', '#e8b42c', '#ffe58a'], STEEL = ['#5f6b86', '#a9b7d1', '#eef4ff'], LEATHER = ['#5a331b', '#9a6236', '#cf9458'], WOOD = ['#4a2c16', '#8a5a30', '#bd8752'];
const bottle = (g, [dark, mid, light]) => {
  g.r(WOOD[1], 9, 1, 6, 3); g.r(WOOD[2], 9, 1, 2, 3); g.r('#cfd8e6', 9, 4, 6, 5); g.r('#f2f6ff', 10, 4, 1, 5); g.r(GOLD[1], 8, 8, 8, 2); g.r(GOLD[2], 8, 8, 3, 1);
  g.e('#cfd8e6', 12, 16, 8, 7); g.e(mid, 12, 17, 7, 6); g.r(light, 6, 13, 12, 1); g.e(dark, 14, 19, 4, 3); g.e(mid, 12, 18, 4, 3);
  g.r('#ffffff', 7, 14, 2, 4); g.r('#ffffff', 8, 19, 1, 1); g.r(light, 12, 15, 1, 1); g.r(light, 14, 17, 1, 1);
};
const gemstone = (g, x, y, rx, ry, [dark, mid, light]) => {
  g.p(mid, [[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]]); g.p(dark, [[x, y - ry], [x + rx, y], [x, y + ry]]);
  g.p(light, [[x, y - ry], [x, y], [x - rx, y]]); g.r('#ffffff', x - 2, y - Math.round(ry / 2), 2, 2);
};
const ICONS = {
  bandage: g => {
    g.e('#d8ccb0', 8, 12, 6, 8); g.r('#f4ecdc', 8, 4, 10, 17); g.e('#f4ecdc', 17, 12, 4, 8); g.e('#cbbd9c', 17, 12, 3, 6); g.e('#f4ecdc', 17, 12, 2, 4); g.e('#cbbd9c', 17, 12, 1, 2);
    g.r('#fffaf0', 6, 5, 9, 2); g.r('#d8ccb0', 6, 18, 9, 2); g.r('#d8ccb0', 9, 4, 1, 17);
    g.r('#c8352c', 4, 11, 8, 3); g.r('#c8352c', 6, 9, 3, 7); g.r('#ff7a6a', 6, 9, 1, 3);
  },
  life: g => bottle(g, ['#8c1c1c', '#d8453a', '#ff9a8a']),
  mana: g => bottle(g, ['#1c3f8c', '#3f7fe0', '#9accff']),
  elixir: g => { bottle(g, ['#4a1f8c', '#9a5cff', '#d8c0ff']); for (const [x, y] of [[3, 6], [20, 4], [21, 12]]) { g.r('#ffe680', x, y - 1, 1, 3); g.r('#ffe680', x - 1, y, 3, 1); } },
  bell: g => {
    g.r(GOLD[0], 10, 1, 4, 4); g.r('#241418', 11, 2, 2, 2);
    g.p(GOLD[1], [[5, 17], [6, 9], [9, 4], [15, 4], [18, 9], [19, 17]]); g.p(GOLD[0], [[13, 4], [15, 4], [18, 9], [19, 17], [14, 17]]);
    g.r(GOLD[2], 8, 7, 2, 8); g.r(GOLD[2], 9, 5, 3, 2);
    g.r(GOLD[1], 3, 17, 18, 3); g.r(GOLD[2], 3, 17, 9, 1); g.r(GOLD[0], 3, 19, 18, 1); g.e(GOLD[0], 12, 21, 3, 2); g.r(GOLD[2], 11, 20, 1, 2);
  },
  hourglass: g => {
    for (const y of [1, 20]) { g.r(WOOD[1], 4, y, 16, 3); g.r(WOOD[2], 4, y, 16, 1); g.r(WOOD[0], 4, y + 2, 16, 1); }
    g.p('#cfe8ff', [[6, 4], [18, 4], [13, 12], [18, 20], [6, 20], [11, 12]]);
    g.p('#e8b42c', [[8, 7], [16, 7], [12, 11]]); g.r('#e8b42c', 12, 11, 1, 6); g.p('#e8b42c', [[7, 20], [12, 15], [17, 20]]); g.r('#ffe58a', 10, 18, 3, 2);
    g.r('#ffffff', 8, 5, 1, 2); g.r('#ffffff', 8, 17, 1, 2); g.r(WOOD[1], 4, 4, 1, 16); g.r(WOOD[1], 19, 4, 1, 16);
  },
  gem: g => {
    gemstone(g, 12, 12, 9, 11, ['#1d6fb4', '#45c4ff', '#b8ecff']);
    g.p('#8fdcff', [[12, 5], [16, 12], [12, 19], [8, 12]]); g.p('#2f9be0', [[12, 5], [16, 12], [12, 19]]); g.r('#ffffff', 10, 9, 2, 3);
    for (const [x, y] of [[3, 4], [20, 6], [19, 19]]) { g.r('#e8fbff', x, y - 1, 1, 3); g.r('#e8fbff', x - 1, y, 3, 1); }
  },
  coins: g => { // three coins, nothing more: they must read at a glance even in numbers
    const coin = (x, y) => { g.e('#3a2606', x, y, 7, 6); g.e(GOLD[0], x, y, 6, 5); g.e(GOLD[1], x - 1, y - 1, 5, 4); g.r(GOLD[2], x - 4, y - 3, 3, 1); g.r(GOLD[2], x - 4, y - 2, 1, 2); g.r(GOLD[0], x, y - 2, 2, 5); };
    coin(12, 9); coin(7, 16); coin(17, 16);
  },
  sword: g => {
    g.p(STEEL[1], [[18, 1], [23, 1], [23, 6], [11, 18], [6, 13]]); g.p(STEEL[0], [[23, 3], [23, 6], [11, 18], [9, 16]]); g.l(STEEL[2], [[19, 2], [7, 13]]); g.l(STEEL[0], [[21, 3], [10, 14]]);
    g.l(GOLD[1], [[3, 11], [13, 21]], 3); g.l(GOLD[2], [[3, 10], [8, 15]]); g.r(GOLD[0], 12, 21, 2, 2);
    g.l(LEATHER[1], [[7, 17], [4, 20]], 3); g.l(LEATHER[2], [[6, 17], [3, 20]]); g.l(LEATHER[0], [[5, 18], [7, 20]]);
    g.e(GOLD[1], 2, 21, 2); g.r(GOLD[2], 1, 20, 1, 1);
  },
  staff: g => {
    g.l(WOOD[1], [[3, 22], [14, 9]], 3); g.l(WOOD[2], [[2, 22], [13, 9]]); g.l(WOOD[0], [[5, 22], [15, 11]]);
    for (const [x, y] of [[6, 18], [10, 13]]) g.l(GOLD[1], [[x - 2, y - 1], [x + 1, y + 2]], 2);
    g.l(GOLD[1], [[13, 10], [11, 5], [14, 2]], 2); g.l(GOLD[0], [[13, 10], [19, 11], [22, 8]], 2);
    g.e('#1d6fb4', 17, 6, 5); g.e('#45c4ff', 16, 5, 4); g.e('#b8ecff', 15, 4, 2); g.r('#ffffff', 14, 3, 1, 1);
    for (const [x, y] of [[9, 2], [22, 2], [22, 15]]) { g.r('#e8fbff', x, y - 1, 1, 3); g.r('#e8fbff', x - 1, y, 3, 1); }
  },
  bow: g => {
    g.l('#e8e2d0', [[4, 2], [21, 19]]);
    g.l(WOOD[1], [[4, 2], [12, 2], [19, 6], [21, 12], [21, 19]], 3); g.l(WOOD[2], [[5, 1], [12, 1], [19, 5]]); g.l(WOOD[0], [[18, 9], [20, 13], [20, 18]]);
    g.l(LEATHER[0], [[16, 4], [19, 8]], 3); g.l(GOLD[1], [[3, 1], [6, 3]], 2); g.l(GOLD[1], [[20, 18], [22, 21]], 2);
    g.l(WOOD[2], [[4, 20], [14, 10]], 2); g.p(STEEL[1], [[13, 7], [18, 6], [17, 11]]); g.r(STEEL[2], 15, 7, 2, 1);
    g.p('#c8453a', [[1, 19], [4, 18], [5, 21], [2, 23]]); g.p('#e8e2d0', [[2, 17], [5, 17], [4, 20]]);
  },
  helmet: g => {
    g.e(STEEL[1], 12, 11, 9, 9); g.r(STEEL[1], 3, 11, 19, 8); g.e(STEEL[0], 16, 13, 4, 7); g.r(STEEL[0], 17, 11, 5, 8);
    g.e(STEEL[2], 8, 7, 3, 3); g.r(GOLD[1], 3, 12, 19, 2); g.r(GOLD[2], 3, 12, 8, 1);
    g.r(GOLD[1], 11, 0, 3, 12); g.r(GOLD[2], 11, 0, 1, 12);
    g.r('#1a0f14', 5, 15, 5, 2); g.r('#1a0f14', 15, 15, 5, 2); g.r('#1a0f14', 11, 15, 3, 8);
    g.r(STEEL[1], 3, 19, 7, 3); g.r(STEEL[0], 15, 19, 7, 3); g.r(STEEL[2], 4, 18, 4, 1); for (const x of [5, 8, 16, 19]) g.r(STEEL[2], x, 20, 1, 1);
  },
  chest: g => {
    g.p(STEEL[1], [[5, 2], [9, 1], [12, 5], [15, 1], [19, 2], [23, 7], [20, 11], [18, 9], [18, 22], [6, 22], [6, 9], [4, 11], [1, 7]]);
    g.p(STEEL[0], [[13, 5], [15, 1], [19, 2], [23, 7], [20, 11], [18, 9], [18, 22], [13, 22]]);
    g.r(STEEL[2], 3, 5, 4, 2); g.r(STEEL[2], 7, 8, 2, 7); g.l(STEEL[0], [[12, 6], [12, 21]]); g.l(GOLD[1], [[9, 1], [12, 5], [15, 1]], 2);
    g.r(GOLD[1], 6, 16, 12, 3); g.r(GOLD[2], 6, 16, 6, 1); g.r(GOLD[0], 6, 18, 12, 1); g.r(GOLD[2], 11, 16, 3, 3);
    g.r(GOLD[1], 2, 8, 3, 2); g.r(GOLD[1], 20, 8, 3, 2); for (const [x, y] of [[8, 20], [15, 20], [15, 9], [8, 6]]) g.r(STEEL[2], x, y, 1, 1);
  },
  gloves: g => {
    for (const [x, top] of [[5, 4], [9, 1], [13, 2], [17, 5]]) { g.r(LEATHER[1], x, top + 1, 4, 13 - top); g.r(LEATHER[1], x + 1, top, 2, 1); g.r(LEATHER[2], x, top + 1, 1, 10 - top); g.r(LEATHER[0], x + 3, top + 1, 1, 12 - top); }
    g.p(LEATHER[1], [[5, 11], [21, 11], [20, 18], [7, 18]]); g.p(LEATHER[1], [[7, 12], [2, 9], [1, 12], [7, 18]]); g.r(LEATHER[2], 2, 10, 2, 2);
    g.r(LEATHER[2], 7, 12, 4, 2); g.p(LEATHER[0], [[16, 12], [21, 11], [20, 18], [15, 18]]);
    g.r(STEEL[0], 6, 18, 15, 5); g.r(STEEL[1], 6, 18, 11, 4); g.r(STEEL[2], 7, 18, 5, 1); for (const x of [8, 12, 16]) g.r(GOLD[1], x, 20, 2, 2);
  },
  boots: g => {
    g.p(LEATHER[1], [[6, 3], [15, 3], [15, 12], [22, 16], [22, 20], [5, 20]]); g.p(LEATHER[0], [[12, 3], [15, 3], [15, 12], [22, 16], [22, 20], [16, 20], [12, 13]]);
    g.r(LEATHER[2], 7, 5, 2, 12); g.r(LEATHER[2], 17, 15, 3, 1);
    g.r(STEEL[1], 5, 1, 11, 4); g.r(STEEL[2], 5, 1, 6, 1); g.r(STEEL[0], 12, 1, 4, 4);
    for (const y of [8, 11, 14]) { g.r(GOLD[1], 9, y, 6, 1); g.r(GOLD[2], 9, y, 2, 1); }
    g.r('#2a1a10', 4, 20, 19, 3); g.r(STEEL[0], 19, 16, 4, 4); g.r(STEEL[2], 19, 16, 2, 1); g.r(LEATHER[0], 4, 19, 19, 1);
  },
  amulet: g => {
    g.l(GOLD[1], [[4, 1], [5, 7], [9, 11], [12, 12]], 2); g.l(GOLD[0], [[20, 1], [19, 7], [15, 11], [12, 12]], 2);
    for (const [x, y] of [[4, 4], [7, 9], [17, 9], [20, 4]]) g.r(GOLD[2], x, y, 1, 1);
    g.e(GOLD[0], 12, 17, 7, 6); g.e(GOLD[1], 11, 16, 6, 5); g.r(GOLD[2], 7, 13, 4, 1);
    gemstone(g, 12, 17, 4, 5, ['#1b8a78', '#48d8c0', '#c8fff0']);
  },
  ring: g => {
    g.e(GOLD[1], 12, 15, 9, 8); g.e(GOLD[0], 13, 16, 7, 6); g.e('#1a0f14', 12, 15, 5, 4); g.r(GOLD[2], 4, 12, 2, 6); g.r(GOLD[2], 7, 9, 3, 1); g.r(GOLD[2], 7, 21, 4, 1);
    g.r(GOLD[1], 7, 7, 11, 3); g.r(GOLD[2], 7, 7, 5, 1);
    gemstone(g, 12, 6, 5, 6, ['#a81c48', '#ff4f78', '#ffc0d0']);
  },
  belt: g => {
    g.r(LEATHER[1], 1, 8, 22, 9); g.r(LEATHER[2], 1, 8, 22, 1); g.r(LEATHER[0], 1, 15, 22, 2);
    for (let x = 2; x < 23; x += 3) { g.r(LEATHER[2], x, 10, 1, 1); g.r(LEATHER[2], x, 13, 1, 1); }
    g.r(GOLD[1], 7, 5, 11, 15); g.r(GOLD[2], 7, 5, 11, 2); g.r(GOLD[2], 7, 5, 2, 15); g.r(GOLD[0], 16, 7, 2, 13); g.r(GOLD[0], 9, 18, 9, 2);
    g.r(LEATHER[0], 10, 9, 5, 7); g.r(GOLD[1], 12, 11, 7, 2); g.r(GOLD[2], 12, 11, 7, 1);
    for (const x of [2, 20]) g.r(STEEL[1], x, 11, 2, 3);
  },
};
const icon = name => sprite(`icon:${name}`, () => paint(24, 24, ICONS[name]));
const iconImg = name => `<img class="px" alt="" src="${sprite(`url:${name}`, () => icon(name).toDataURL())}">`;
// the same pictures replace the symbols of the consumables everywhere in the menus
for (const kind in SUPPLIES) if (ICONS[kind]) SUPPLIES[kind].icon = iconImg(kind);
