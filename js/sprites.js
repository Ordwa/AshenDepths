'use strict';
// Heroes, weapons, scenery, tiles and item icons.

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
  // a fir in three skirts of branches, each lit from the left
  tree: v => paint(32, 46, g => {
    g.r('#3a2214', 13, 36, 6, 9); g.r('#6a4228', 13, 36, 4, 9); g.r('#96603a', 13, 36, 1, 8); g.r('#3a2214', 11, 44, 3, 1); g.r('#3a2214', 18, 44, 3, 1);
    const T = [['#123a30', '#1e5a40', '#348058'], ['#16443a', '#246a4a', '#3e9266'], ['#1a4e40', '#2c7a54', '#54ac78']];
    [[38, 15, 17], [28, 12, 16], [18, 9, 15]].forEach(([y, r, h], k) => {
      const [d, m, l] = T[k], x = 16;
      g.p(m, [[x - r, y], [x - r * .45, y - h * .6], [x, y - h], [x + r * .45, y - h * .6], [x + r, y]]); g.p(d, [[x + r * .2, y], [x + 1, y - h], [x + r * .45, y - h * .6], [x + r, y]]);
      g.p(l, [[x - r + 1, y - 1], [x - r * .45, y - h * .6], [x - 1, y - h + 2], [x - r * .35, y - h * .4], [x - r * .5, y - 1]]);
      for (let i = 0; i < 4; i++) g.p(i < 2 ? m : d, [[x - r + i * r * .5, y - 1], [x - r + i * r * .5 + r * .5, y - 1], [x - r + i * r * .5 + r * .25, y + 2]]); // the fringe
      if (!v && k === 1) { g.r('#a8653a', x + r * .3, y - 3, 2, 3); g.r('#d8965a', x + r * .3, y - 3, 1, 2); } // a cone
    });
    g.r('#86d0a0', 14, 5, 1, 3);
  }),
  tent: colors => paint(40, 32, g => {
    g.p(colors[0], [[1, 24], [16, 2], [23, 30]]); g.p(colors[1], [[23, 30], [16, 2], [39, 21]]);
    g.l(colors[2], [[16, 2], [2, 24]]); g.l(colors[2], [[16, 2], [38, 21]]);
    g.p('#160e0c', [[7, 26], [14, 10], [19, 29]]); g.p('#3a2418', [[14, 10], [19, 29], [21, 29]]);
    g.r('#e8c050', 15, 0, 3, 2); g.l('#8a6a40', [[23, 30], [27, 31]]);
  }),
  // a bench hewn from a trunk, lying along the floor's own y axis: bark below, the top planed flat to sit on
  log: v => paint(40, 29, g => {
    const r = 5.5, cut = r * .5, L = 23, bark = ['#3a2014', '#5a3420', '#7a4c30', '#98643c'], wood = ['#b07c46', '#d8a868', '#f0cc90'];
    // (x, h) across the trunk, t along it: 0 the far end, 1 the near one
    const at = (x, h, t) => [30 - t * L + x, 6 + t * L / 2 + x / 2 - h + r];
    const put = (c, x, h, t, w = 1) => { const [a, b] = at(x, h, t); g.r(c, a, b, w, 1); };
    for (const t of [.16, .84]) for (const x of [-4, 3]) { const [a, b] = at(x, -r, t); g.r('#3a2014', a - 1, b - 1, 3, 3); } // the wedges that keep it still
    for (let n = 0; n <= 60; n++) {
      const t = n / 60;
      for (let k = -30; k <= 60; k++) { // the bark, darker the further down the side
        const a = k / 60 * Math.PI, x = Math.cos(a) * r, h = Math.sin(a) * r;
        if (h > cut) continue;
        const furrow = (Math.floor((k + 30) / 9) + Math.floor(t * 5 + v)) % 4 === 0 && noise(Math.floor(t * 12), Math.floor((k + 30) / 9) + v) > .35;
        put(furrow ? bark[0] : h < -r * .55 ? bark[0] : h < -r * .05 ? bark[1] : h < cut - 1.3 ? bark[2] : bark[3], x, h, t);
      }
      const half = Math.sqrt(r * r - cut * cut); // the seat, with its grain
      for (let x = -half; x <= half; x += .5) put(Math.abs(x + 2.2 + Math.sin(t * 7 + v) * .6) < .3 || Math.abs(x - 2) < .3 ? wood[0] : x < -half + 1.2 ? wood[2] : wood[1], x, cut, t);
    }
    // the sawn end, ring by ring
    for (let x = -r; x <= r; x += .5) for (let h = -r; h <= cut; h += .5) { const d = Math.hypot(x, h) / r; if (d <= 1) put(d > .84 ? bark[1] : d > .62 ? wood[0] : d > .46 ? wood[1] : d > .28 ? wood[0] : wood[2], x, h, 1); }
    // a stub of branch and some moss, never in the same place on the two benches
    const [bx, by] = at(r * .9, 0, v ? .3 : .55); g.r(bark[1], bx - 1, by - 2, 4, 4); g.r(wood[1], bx + 1, by - 1, 2, 2);
    const [mx, my] = at(r - 1, -2, v ? .72 : .8).map(Math.round); g.r('#4c7a2c', mx - 3, my, 6, 2); g.r('#4c7a2c', mx - 2, my - 1, 4, 4); g.r('#86b84c', mx - 2, my - 1, 3, 1); g.r('#86b84c', mx - 3, my, 2, 1);
  }),
  fire: f => paint(32, 31, g => {
    for (let i = 0; i < 10; i++) { const a = i * .628 - 1.6, x = 16 + Math.cos(a) * 12.5, y = 23 + Math.sin(a) * 5; if (Math.sin(a) < .2) ball(g, ['#4c4856', '#7c7888', '#b0acba'], x, y, 3, 2.3); }
    g.e('#241410', 16, 24, 9, 3); limb(g, ['#3a2014', '#6a3c24', '#96603a'], [[7, 26], [24, 20]], 4); limb(g, ['#3a2014', '#6a3c24', '#96603a'], [[8, 20], [25, 26]], 4); g.r('#ff9a3a', 11, 24, 3, 1); g.r('#ff9a3a', 19, 24, 2, 1);
    const t = [[0, 2, -1, 1], [2, -1, 1, 0], [-1, 1, 2, -2], [1, -2, 0, 2]][f];
    g.p('#d8401a', [[7, 24], [8, 15], [11, 9 + t[0]], [13, 13], [15 + t[1], 1 + t[2]], [19, 10], [21, 7 + t[3]], [24, 15], [25, 24], [20, 27], [12, 27]]);
    g.p('#ff8a22', [[10, 24], [11, 15 + t[1]], [14, 16], [16, 7 + t[0]], [19, 14], [21, 13 + t[2]], [22, 24], [16, 27]]);
    g.p('#ffd24a', [[12, 24], [14, 17 + t[3] * .5], [16, 13 + t[1]], [18, 18], [20, 24], [16, 26]]); g.e('#fff8d0', 16, 23, 2, 2.5); g.r('#ffd24a', 9 + t[1], 4 + t[3] + 2); g.r('#ff8a22', 23 + t[2], 3 + t[0] + 1);
    for (let i = 0; i < 10; i++) { const a = i * .628 - 1.6, x = 16 + Math.cos(a) * 12.5, y = 23 + Math.sin(a) * 5; if (Math.sin(a) >= .2) ball(g, ['#4c4856', '#8a8696', '#c8c4d0'], x, y, 3, 2.3); }
  }),
  stand: kind => paint(14, 22, g => {
    g.r('#7a4e2c', 2, 18, 10, 3); g.r('#5a3820', 2, 20, 10, 1); g.r('#5a3820', 3, 14, 1, 5); g.r('#5a3820', 10, 14, 1, 5);
    if (kind === 'sword') { g.r('#e8eef8', 6, 1, 1, 12); g.r('#98a8c0', 7, 2, 1, 11); g.r('#e8c050', 4, 13, 6, 1); g.r('#6a4228', 6, 14, 2, 3); g.r('#e8c050', 6, 17, 2, 1); }
    if (kind === 'staff') { g.r('#8a5a30', 6, 6, 1, 13); g.r('#e8c050', 5, 8, 3, 1); g.p('#ffe66b', [[6.5, 0], [10, 3.5], [6.5, 7], [3, 3.5]]); g.r('#fffbe0', 6, 3, 1, 1); }
    if (kind === 'bow') { g.l('#b07c48', [[4, 1], [8, 4], [10, 9], [8, 14], [4, 17]], 2); g.l('#e8e2d0', [[4, 1], [4, 17]]); }
  }),
  // a strongbox with a rounded lid; open, it shines from inside
  chest: open => paint(22, 20, g => {
    const W = ['#5a3018', '#96582c', '#c88a4c'], I = ['#8a5a14', '#e0a830', '#ffe08a'];
    const planks = (y, h) => { g.r(W[1], 1, y, 20, h); g.r(W[2], 1, y, 3, h); g.r(W[0], 16, y, 5, h); };
    planks(10, 9); g.r(W[0], 1, 14, 20, 1); g.r('#3a1c0e', 1, 18, 20, 1);
    for (const x of [1, 17]) { g.r(I[1], x, 10, 3, 9); g.r(I[x < 9 ? 2 : 0], x < 9 ? x : x + 2, 10, 1, 9); g.r(I[0], x + 1, 12); g.r(I[0], x + 1, 16); }
    if (open) {
      g.r(W[0], 2, 0, 18, 6); g.r('#3a1c0e', 3, 1, 16, 5); for (const x of [1, 18]) { g.r(I[1], x, 0, 3, 6); } g.r(I[0], 1, 0, 20, 1);
      g.r('#2a140a', 2, 6, 18, 4); g.e('#c8860c', 11, 9, 8, 2.5); g.e('#f2c230', 10, 8.5, 7, 2); for (const [x, y] of [[6, 7], [11, 6], [15, 8]]) g.r('#fff2b0', x, y, 2, 1); g.r('#e0364a', 13, 7, 2, 2); g.r('#48d8c0', 8, 8, 2, 1); g.r(I[1], 1, 10, 20, 1);
    } else {
      g.r(W[1], 1, 4, 20, 6); g.r(W[1], 2, 2, 18, 2); g.r(W[1], 4, 1, 14, 1); g.r(W[2], 2, 3, 6, 2); g.r(W[2], 4, 2, 5, 1); g.r(W[0], 16, 3, 5, 7); g.r(W[0], 1, 7, 20, 1);
      for (const x of [1, 17]) { g.r(I[1], x, 3, 3, 7); g.r(I[x < 9 ? 2 : 0], x < 9 ? x : x + 2, 4, 1, 6); } g.r(I[1], 1, 9, 20, 2); g.r(I[2], 1, 9, 9, 1); g.r(I[0], 15, 10, 6, 1);
      g.r(I[1], 8, 7, 6, 7); g.r(I[2], 8, 7, 2, 6); g.r(I[0], 13, 8, 1, 6); g.r('#2a140a', 10, 9, 2, 2); g.r('#2a140a', 10, 11, 1, 2);
    }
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
  // the Travel Stone: a stepped dais, two carved fangs leaning over it and, between them, the gem
  menhirs: lit => paint(66, 74, g => {
    const S = ['#4a4862', '#77748f', '#aaa8c2'], rune = lit ? '#d8c0ff' : '#565270', core = lit ? '#9a70ff' : '#413e58', gold = ['#8a6420', '#d0a040', '#ffe08a'], X = 33;
    const slab = (y, w, h, top) => { g.p(S[1], [[X - w, y], [X, y + w / 2], [X, y + w / 2 + h], [X - w, y + h]]); g.p(S[0], [[X + w, y], [X, y + w / 2], [X, y + w / 2 + h], [X + w, y + h]]);
          g.p(top, [[X - w, y], [X, y - w / 2], [X + w, y], [X, y + w / 2]]); g.l(S[2], [[X - w, y], [X, y + w / 2]]); };
    slab(53, 31, 4, '#8b88a4'); slab(49, 22, 4, '#9a97b2');
    // the ring of signs on the upper step
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; g.r(i % 2 ? rune : core, X + Math.cos(a) * 14 - 1, 49 + Math.sin(a) * 6.5, 2, 1); } g.e(core, X, 49, 5, 2.5); g.e(rune, X, 49, 3, 1.2);
    for (const d of [-1, 1]) {
      const at = (x, y) => [X + d * x, y];
      g.p(S[1], [at(17, 54), at(27, 51), at(29, 30), at(25, 13), at(16, 1), at(18, 18), at(17, 34)]);
      g.p(d < 0 ? S[2] : S[0], [at(23, 52), at(27, 51), at(29, 30), at(25, 13), at(16, 1), at(22, 18), at(24, 34)]); g.p(d < 0 ? S[0] : S[2], [at(17, 54), at(19, 53), at(19, 34), at(20, 18), at(16, 1), at(18, 18), at(17, 34)]);
      g.p(gold[1], [at(16, 40), at(29, 36), at(29, 40), at(16, 44)]); g.p(gold[d < 0 ? 2 : 0], [at(25, 37), at(29, 36), at(29, 40), at(25, 41)]);
      for (const [y, k] of [[14, 0], [22, 1], [30, 2]]) { const x = X + d * 22 - 1; g.r(rune, x, y, 2, 5); g.r(rune, x + (k % 2 ? -1 : 1), y + 1 + k % 2, 2, 1); g.r(core, x, y + 4, 2, 1); }
      g.e('#5a8a34', X + d * 24, 52, 4, 2); g.e('#8cba50', X + d * 24 - 1, 51, 2, 1); // moss at the foot
    }
    g.e('#5a8a34', 12, 28, 2, 2); g.r('#8cba50', 11, 27, 2, 1); g.l('#3a3850', [[52, 25], [55, 29], [54, 33]]);
  }),
  // a cut gem, six faces, in a hoop of gold
  crystal: () => paint(17, 25, g => {
    const P = ['#4c2cae', '#8a62f4', '#c8b0ff'];
    g.p(P[1], [[8, 0], [14, 8], [14, 15], [8, 24], [2, 15], [2, 8]]); g.p(P[0], [[10, 8], [14, 8], [14, 15], [8, 24], [10, 15]]); g.p(P[2], [[8, 0], [10, 8], [6, 8]]);
      g.p(P[2], [[2, 8], [6, 8], [6, 15], [2, 15]]); g.p('#6a44d4', [[8, 0], [14, 8], [10, 8]]); g.p('#a888fa', [[6, 15], [10, 15], [8, 24]]);
    g.r('#ffffff', 3, 9, 1, 4); g.r('#ffffff', 7, 4, 1, 2); g.r('#8a6420', 1, 12, 15, 2); g.r('#e8b840', 1, 12, 10, 1); g.r('#ffe08a', 1, 12, 4, 1);
  }),
  // a whirl of light with a torn edge, turning
  portal: ([camp, f]) => paint(32, 42, g => {
    const C = camp ? ['#7a2c0c', '#d0601c', '#ff9a3a', '#ffd9a0'] : ['#123c78', '#2a78c8', '#58c0ff', '#d0f4ff'], turn = f / 12 * 6.283;
    for (let y = 0; y < 42; y++) for (let x = 0; x < 32; x++) {
      const dx = (x - 15.5) / 14, dy = (y - 20.5) / 19.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      if (r > .93 + .07 * Math.sin(a * 7 + turn * 2)) continue;
      const w = Math.sin(a * 3 + r * 9 - turn * 3); // three arms
      g.r(r > .84 ? C[1] : r < .2 ? '#ffffff' : w > .55 ? C[3] : w > -.15 ? C[2] : w > -.7 ? C[1] : C[0], x, y);
    }
    for (let i = 0; i < 6; i++) { const a = -turn + i * 1.05, d = .45 + (i % 3) * .2; g.r('#ffffff', 15.5 + Math.cos(a) * 14 * d, 20.5 + Math.sin(a) * 19 * d, i % 2 + 1, 1); }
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
  g.p('#cfd8e6', [[9, 9], [15, 9], [20, 14], [20, 20], [17, 23], [7, 23], [4, 20], [4, 14]]); g.p(mid, [[6, 13], [18, 13], [19, 15], [19, 20], [16, 22], [8, 22], [5, 20], [5, 15]]); g.p(dark, [[14, 14], [19, 15], [19, 20], [16, 22], [11, 22], [14, 19]]); g.r(light, 6, 13, 12, 1);
  g.r('#ffffff', 7, 14, 2, 4); g.r('#ffffff', 8, 19, 1, 1); g.r(light, 12, 15, 1, 1); g.r(light, 14, 17, 1, 1);
};
const gemstone = (g, x, y, rx, ry, [dark, mid, light]) => {
  g.p(mid, [[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]]); g.p(dark, [[x, y - ry], [x + rx, y], [x, y + ry]]);
  g.p(light, [[x, y - ry], [x, y], [x - rx, y]]); g.r('#ffffff', x - 2, y - Math.round(ry / 2), 2, 2);
};
// A bow and its arrow, laid one over the other like an X: the wood and the string run down to the right,
// the arrow crosses them right in the middle of the picture.
const crossed = (g, wood, tips, { string = '#e8e2d0', grip = LEATHER[0], head = STEEL, shaft = WOOD[2], feather = '#d8d0b4', curl = 0 } = {}) => {
  g.l(string, [[3, 4], [19, 20]]);
  const limb = [[curl ? 5 : 2, curl ? 1 : 3], [3, 3], [9, 3], [15, 8], [20, 14], [20, 20], [curl ? 22 : 20, curl ? 18 : 21]];
  g.l(wood[0], limb.map(([x, y]) => [x + 1, y]), 3); g.l(wood[1], limb, 3); g.l(wood[2], [[3, 2], [9, 2], [15, 7], [19, 13]]);
  g.l(tips[1], [[2, 2], [4, 4]], 2); g.l(tips[1], [[19, 19], [21, 21]], 2); g.l(grip, [[13, 7], [17, 11]], 4);
  g.l(shaft, [[3, 20], [19, 4]], 2); g.l('#3a2414', [[5, 20], [19, 6]]);
  g.p(head[1], [[16, 3], [23, 0], [20, 7]]); g.p(head[0], [[19, 4], [23, 0], [20, 7]]); g.r(head[2], 18, 2, 2, 1);
  g.l(feather, [[1, 19], [4, 16]], 2); g.l(feather, [[4, 22], [7, 19]], 2);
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
  ash: g => { // a pouch of the camp's ash, open, the embers still awake
    g.p('#2a1a12', [[4, 11], [20, 11], [22, 19], [18, 23], [6, 23], [2, 19]]); g.p('#6a4426', [[5, 12], [19, 12], [21, 19], [17, 22], [7, 22], [3, 19]]); g.p('#8f6238', [[5, 12], [10, 12], [8, 20], [6, 20], [4, 18]]); g.p('#4a2c18', [[16, 12], [19, 12], [21, 19], [17, 22], [14, 22], [17, 18]]);
    g.p('#2a1a12', [[3, 11], [6, 6], [18, 6], [21, 11]]); g.p('#6e6870', [[5, 10], [8, 6], [12, 4], [16, 6], [19, 10]]); g.p('#a8a2a6', [[7, 8], [9, 6], [12, 5], [13, 7], [10, 9]]);
      g.r('#e0561a', 8, 9, 2, 1); g.r('#e0561a', 14, 7, 2, 2); g.r('#ffc24a', 14, 7); g.r('#ffc24a', 11, 8); g.r('#e0561a', 16, 9, 1, 1);
    g.r('#c8a050', 4, 12, 16, 1); g.r('#f0d080', 5, 12, 5, 1); g.r('#c8362a', 11, 13, 2, 4); g.r('#ff9a3c', 7, 2, 1, 2); g.r('#ffd76a', 15, 1, 1, 2); g.r('#e0561a', 19, 4, 1, 1); g.r('#ffd76a', 4, 5, 1, 1);
  },

  coins: g => { // three piles of coins, one edge over the other: you read them at a glance even in numbers
    const pile = (x, base, n) => {
      for (let k = 0; k < n; k++) { const y = base - k * 3, o = (k * 7 + x) % 3 === 0 ? 1 : 0; g.r(GOLD[0], x + o, y, 8, 3); g.r(GOLD[1], x + o, y, 6, 2); g.r(GOLD[2], x + o, y, 2, 1); g.r('#4a2f08', x + o, y + 2, 8, 1); }
      const y = base - n * 3; g.r(GOLD[1], x, y, 8, 3); g.r(GOLD[2], x + 1, y - 1, 6, 1); g.r(GOLD[2], x, y, 5, 1); g.r(GOLD[0], x + 3, y, 3, 2); g.r('#4a2f08', x, y + 2, 8, 1);
    };
    pile(8, 15, 4); pile(1, 20, 3); pile(14, 20, 2);
    g.r(GOLD[1], 10, 21, 4, 2); g.r(GOLD[2], 10, 21, 2, 1);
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
  bow: g => crossed(g, WOOD, GOLD),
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
// The light of the place on every picture: muted colours, cold in the shade, warm where the light falls,
// worn by a dither. The dark outline is left alone.
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function patina(c) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data, w = c.width, h = c.height, src = d.slice();
  const solid = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return false; const i = (y * w + x) * 4; return src[i + 3] > 100 && src[i] + src[i + 1] + src[i + 2] > 110; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (!solid(x, y)) continue;
    const [r, gr, b] = [src[i], src[i + 1], src[i + 2]], lum = r * .3 + gr * .59 + b * .11, bay = BAYER4[(y & 3) * 4 + (x & 3)] / 16 - .5;
    // three steps of light from the upper left, broken by the dither; the edges turned away from it are darker
    let t = 1 - (x + y) / (w + h) + bay * .2 + ((Math.imul(x * 73 + 11, y * 151 + 7) >>> 3) % 97 / 97 - .5) * .2;
    if (!solid(x + 1, y) || !solid(x, y + 1)) t -= .3; else if (!solid(x - 1, y) || !solid(x, y - 1)) t += .16;
    const k = t < .28 ? .66 : t < .5 ? .84 : t < .8 ? .98 : 1.1, sat = lum > 225 ? 1 : .84, cold = t < .5 ? 1 : 0;
    const put = (v, o) => clamp(Math.round((lum + (v - lum) * sat) * k + o), 0, 255);
    d[i] = put(r, cold ? -5 : 3); d[i + 1] = put(gr, 0); d[i + 2] = put(b, cold ? 7 : -6);
  }
  g.putImageData(im, 0, 0);
  return c;
}
const icon = name => sprite(`icon:${name}`, () => patina(paint(24, 24, ICONS[name])));
const iconImg = name => `<img class="px" alt="" src="${sprite(`url:${name}`, () => icon(name).toDataURL())}">`;
// the same pictures replace the symbols of the consumables everywhere in the menus
for (const kind in SUPPLIES) if (ICONS[kind]) SUPPLIES[kind].icon = iconImg(kind);
