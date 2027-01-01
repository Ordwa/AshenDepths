'use strict';
// The guardians: same hand as the hero and the monsters (big head, three tones, light from the left),
// four times as tall. f: 0-3 breathing; up: attacking, arms thrown up; step: 0-2 the heavy walk.
const sway = (f, a) => [0, a, 0, -a][f];
const poly = (g, [d, m, l], pts, cut) => { // a shape lit on its left third and dark on its right
  const xs = pts.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), k = cut || .62; g.p(m, pts);
  const clip = (a, b) => { const out = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], inP = p[0] >= a && p[0] <= b, t = v => (v - p[0]) / (q[0] - p[0]); if (inP) out.push(p); const hits = [a, b].filter(v => (p[0] < v) !== (q[0] < v)).sort((u, v) => t(u) - t(v)); for (const v of hits) out.push([v, p[1] + (q[1] - p[1]) * t(v)]); }); return out; };
  const right = clip(x0 + (x1 - x0) * k, x1), left = clip(x0, x0 + (x1 - x0) * .16); if (right.length > 2) g.p(d, right); if (left.length > 2) g.p(l, left);
};
const BONE3 = ['#a0957a', '#d8ceb0', '#f6f0da'], IRON3 = ['#3e4250', '#747a8c', '#b4bccc'];

const BOSS_ART = {
  // Gorran: a dwarf as wide as his anvil, all beard, with a furnace in his hammer
  hammer: (f, { up, step }) => paint(74, 78, g => {
    const b = sway(f, 1), X = 33, Y = 14, S = ['#a8623e', '#dc9c70', '#f4c49a'], shirt = ['#6e2c16', '#b4512a', '#dd7c48'], lea = ['#2e1e14', '#573a26', '#7e5a3c'], beard = ['#9a4a14', '#d87828', '#f6a848'];
    for (const [x, l] of [[-15, step === 1], [3, step === 2]]) { const d = l ? 3 : 0; g.r(lea[0], X + x, Y + 46, 12, 10 - d); g.r(IRON3[0], X + x - 2, Y + 55 - d, 15, 8); g.r(IRON3[1], X + x - 2, Y + 55 - d, 11, 6); g.r(IRON3[2], X + x - 1, Y + 55 - d, 5, 2); }
    const hand = up ? [X + 25, Y + 7] : [X + 27, Y + 37 + b], head = up ? [X + 25, Y - 4] : [X + 29, Y + 11 + b];
    const hammer = () => { const [hx, hy] = head; g.l('#4a2c18', [[hand[0], up ? Y + 22 : Y + 54], [hx, hy + 4]], 4); g.l('#8a5a30', [[hand[0] - 1, up ? Y + 22 : Y + 54], [hx - 1, hy + 4]], 2);
      g.r(IRON3[0], hx - 11, hy - 7, 23, 15); g.r(IRON3[1], hx - 11, hy - 7, 17, 13); g.r(IRON3[2], hx - 11, hy - 7, 17, 2); g.r('#c8a050', hx - 8, hy - 7, 3, 15); g.r('#8a6a20', hx + 6, hy - 7, 3, 15); g.e('#ff6a18', hx, hy + .5, 4, 4); g.e(f % 2 ? '#ffc040' : '#ffe080', hx, hy + .5, 2, 2); };
    if (up) hammer();
    limb(g, shirt, [[X - 18, Y + 28 + b], [X - 25, Y + (up ? 22 : 36) + b], [X - 24, Y + (up ? 14 : 44) + b]], 10); ball(g, lea, X - 24, Y + (up ? 11 : 47) + b, 6, 5.5); g.r(S[1], X - 27, Y + (up ? 6 : 50) + b, 6, 3);
    ball(g, shirt, X, Y + 37 + b, 21, 16); g.p(lea[1], [[X - 12, Y + 26 + b], [X + 12, Y + 26 + b], [X + 15, Y + 55], [X - 15, Y + 55]]); g.p(lea[0], [[X + 6, Y + 26 + b], [X + 12, Y + 26 + b], [X + 15, Y + 55], [X + 7, Y + 55]]); g.r('#2e1e14', X - 19, Y + 46, 38, 4); g.r('#e8c050', X - 5, Y + 45, 10, 6); g.r('#fff0a8', X - 5, Y + 45, 4, 2); g.r('#2e1e14', X - 2, Y + 47, 4, 2);
    for (const d of [-1, 1]) { ball(g, IRON3, X + d * 18, Y + 24 + b, 8, 7); g.r('#e8c050', X + d * 18 - 1, Y + 22 + b, 3, 3); }
    // head: helmet, a glowing slit, the beard in three braids
    const y = Y + b; ball(g, S, X, y + 15, 13, 11);
    g.p(IRON3[1], [[X - 14, y + 13], [X - 12, y + 3], [X - 6, y - 2], [X + 6, y - 2], [X + 12, y + 3], [X + 14, y + 13]]); g.p(IRON3[0], [[X + 5, y - 2], [X + 12, y + 3], [X + 14, y + 13], [X + 6, y + 13]]); g.p(IRON3[2], [[X - 12, y + 9], [X - 10, y + 3], [X - 5, y - 1], [X - 4, y + 2], [X - 8, y + 9]]); g.r('#c8a050', X - 15, y + 11, 31, 3); g.r('#8a6a20', X + 6, y + 11, 10, 3); g.r('#c8a050', X - 2, y - 4, 5, 20);
    for (const x of [-9, 4]) { g.r('#2a1008', X + x, y + 14, 6, 4); g.r('#ff8a1a', X + x + 1, y + 15, 4, 3); g.r('#ffe890', X + x + 1, y + 15, 2, 2); }
    g.p(beard[1], [[X - 13, y + 19], [X + 13, y + 19], [X + 12, y + 32], [X + 5, y + 42], [X, y + 46], [X - 5, y + 42], [X - 12, y + 32]]); g.p(beard[0], [[X + 5, y + 19], [X + 13, y + 19], [X + 12, y + 32], [X + 5, y + 42], [X + 3, y + 40]]); g.p(beard[2], [[X - 13, y + 19], [X - 8, y + 19], [X - 8, y + 34], [X - 12, y + 31]]);
    for (const x of [-4, 1]) g.l(beard[0], [[X + x, y + 24], [X + x + 1, y + 38]]); g.r(beard[2], X - 7, y + 18, 14, 2); g.r('#4a1c10', X - 3, y + 21, 7, up ? 4 : 2); g.r('#e8c050', X - 2, y + 40, 5, 3);
    if (!up) hammer();
    limb(g, shirt, [[X + 18, Y + 28 + b], [X + 25, Y + (up ? 20 : 32) + b], hand], 9); ball(g, lea, hand[0], hand[1] + (up ? 6 : 0), 5.5, 5);
  }),
  // the Mother of Worms: a fat queen on her own coils, a ring of teeth for a face, her young around her
  worm: (f, { up, step }) => paint(74, 72, g => {
    const W = ['#5a7020', '#93b33c', '#cbe068'], belly = ['#a89a58', '#dccb86', '#f6eab4'], k = i => Math.round(Math.sin(f * Math.PI / 2 + i * .9 + step) * (1 + i * .5)), rise = up ? -4 : 0;
    g.e('#3c4a16', 37, 66, 32, 4);
    const ringAt = (x, y, rx, ry) => { ball(g, W, x, y, rx, ry); g.e(belly[0], x + 1, y + 1, rx * .5, ry * .72); g.e(belly[1], x, y + .5, rx * .44, ry * .6); };
    ringAt(37 + k(0), 58, 29, 9); ringAt(37 + k(1), 48, 24, 9); ringAt(37 + k(2), 39 + rise * .5, 20, 8);
    for (const [i, x, y] of [[0, 28, 57], [1, 23, 47], [2, 19, 38]]) for (const d of [-1, 1]) { const px = 37 + k(i) + d * x, l = up ? -6 : -2; g.p(d < 0 ? BONE3[2] : BONE3[0], [[px - d * 3, y - 2], [px + d * 7, y + l - 3], [px - d * 3, y + 3]]); }
    const x = 37 + k(3), y = 21 + rise;
    ball(g, W, x, y, 19, 17); for (const [dx, dy] of [[-12, -9], [11, -10], [14, 3], [-14, 5]]) { g.e(W[0], x + dx, y + dy, 2, 2); g.r(W[2], x + dx - 1, y + dy - 1, 2, 1); }
    // eyes in two rows, small ones above
    for (const [dx, dy, r] of [[-10, -6, 3], [10, -6, 3], [-5, -11, 2], [5, -11, 2]]) { g.e('#3a1208', x + dx, y + dy, r, r); g.e('#ffb020', x + dx, y + dy, r - 1, r - 1); g.r('#fff2a0', x + dx - 1, y + dy - 1, 1, 1); g.r(EYE, x + dx, y + dy, 1, 2); }
    const r = up ? 11 : 9; g.e('#6a8028', x, y + 5, r + 2, r * .85 + 2); g.e('#3a0a14', x, y + 5, r, r * .85); g.e('#8a1c34', x, y + 7, r * .6, r * .45); g.e('#c84a60', x - 1, y + 8, r * .3, r * .2);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + .3, P = (q, o) => [x + Math.cos(a + o) * r * q, y + 5 + Math.sin(a + o) * r * .85 * q]; g.p(i > 4 ? '#fffbe8' : '#d8ceb0', [P(1.08, -.2), P(1.08, .2), P(.58, 0)]); }
    // her young
    for (const [wx, h, i] of [[8, 9, 0], [18, 6, 2], [57, 7, 1], [67, 10, 3]]) { const t = (f + i) % 4 === 0 ? 1 : 0; limb(g, W, [[wx, 68], [wx + 1, 68 - h * .5], [wx + (i % 2 ? -2 : 2), 68 - h + t]], 4); g.r('#fff2a0', wx + (i % 2 ? -3 : 1), 67 - h + t, 1, 1); g.r('#fff2a0', wx + (i % 2 ? -1 : 3), 67 - h + t, 1, 1); }
  }),
  // Vaelith: an empty hood between six wings, a broken halo, one eye of light
  halo: (f, { up }) => paint(84, 74, g => {
    const b = sway(f, 1) + 1, X = 42, V = ['#3e1f78', '#6c3cc0', '#a67cf0'], F = ['#553098', '#8a58dc', '#cdb0ff'], lift = (up ? -7 : 0) + sway(f, 2);
    const wing = (d, x, y, tx, ty, tone) => { // feathers fan out from the shoulder
      for (let i = 4; i >= 0; i--) { const k = i / 4, ex = x + d * (tx - k * 7), ey = y + ty + k * 17; g.p(i % 2 ? tone[0] : tone[1], [[x, y], [ex, ey - 2], [ex + d * 1, ey + 3], [ex - d * 6, ey + 5], [x - d * 1, y + 7]]); if (!(i % 2)) g.l(tone[2], [[x + d * 5, y + (ty + k * 17) * .25], [ex, ey]]); }
    };
    for (const d of [-1, 1]) { wing(d, X + d * 7, 34 + b, 29, 12 - lift * .3, F); wing(d, X + d * 8, 27 + b, 36, -16 + lift, F); }
    poly(g, V, [[X - 10, 26 + b], [X + 10, 26 + b], [X + 14, 52 + b], [X + 18 + sway(f, 1), 68 + b], [X + 11, 63 + b], [X + 6, 71 + b], [X, 64 + b], [X - 6, 71 + b], [X - 11, 63 + b], [X - 18 + sway(f, 1), 68 + b], [X - 14, 52 + b]]);
    g.r('#e8c050', X - 9, 41 + b, 19, 3); g.r('#fff0a8', X - 9, 41 + b, 7, 1); g.r('#e8c050', X - 2, 44 + b, 4, 18); g.r('#a8720c', X + 1, 44 + b, 1, 18); for (const y of [48, 54]) g.r(V[0], X - 1, y + b, 2, 2);
    for (const d of [-1, 1]) { const h = up ? [X + d * 21, 18 + b] : [X + d * 15, 45 + b]; limb(g, V, [[X + d * 9, 30 + b], [X + d * 15, (up ? 30 : 37) + b], h], 6); g.e('#e8dcff', h[0], h[1], 2, 2); if (up) { g.e('#b47cff', h[0], h[1] - 6, 4, 4); g.e('#ffffff', h[0], h[1] - 6, 2, 2); } }
    // hood
    poly(g, V, [[X - 14, 30 + b], [X - 14, 17 + b], [X - 8, 8 + b], [X, 4 + b], [X + 8, 8 + b], [X + 14, 17 + b], [X + 14, 30 + b], [X + 7, 27 + b], [X, 32 + b], [X - 7, 27 + b]]);
    g.l('#e8c050', [[X - 10, 27 + b], [X - 10, 17 + b], [X - 5, 11 + b], [X, 9 + b], [X + 5, 11 + b], [X + 10, 17 + b], [X + 10, 27 + b]]); g.e('#0c0418', X, 19 + b, 8, 8); g.e('#8a5cff', X, 19 + b, up ? 5 : 4, up ? 5 : 3); g.e('#e6d8ff', X, 19 + b, up ? 3 : 2.5, up ? 3 : 1.5); g.r('#ffffff', X - 1, 18 + b, 2, 2);
    for (let i = 0; i < 22; i++) { if (i === 4 || i === 5) continue; const a = i / 22 * 6.283, px = X + Math.cos(a) * 15, py = 4 + b * .5 + Math.sin(a) * 3.5; g.r(Math.sin(a) > 0 ? '#fff6d0' : '#d8a840', px, py, 2, 2); }
  }),
  // Ossan: a skull too big for its crown, ragged royal cloak, the green flame staff
  crown: (f, { up, step }) => paint(70, 74, g => {
    const b = sway(f, 1), X = 31, C = ['#4a1020', '#861f36', '#b8405a'], gold = ['#a8720c', '#f0c040', '#fff0a8'], Y = 6;
    g.p(C[0], [[X - 15, Y + 30 + b], [X + 15, Y + 30 + b], [X + 23 + sway(f, 1), Y + 66], [X + 15, Y + 60], [X + 8, Y + 67], [X, Y + 60], [X - 8, Y + 67], [X - 15, Y + 60], [X - 23 + sway(f, 1), Y + 66]]); g.p(C[1], [[X - 15, Y + 30 + b], [X - 6, Y + 30 + b], [X - 12, Y + 62], [X - 23 + sway(f, 1), Y + 66]]);
    for (const [x, l] of [[-9, step === 1], [5, step === 2]]) { const d = l ? 3 : 0; limb(g, BONE3, [[X + x + 2, Y + 48], [X + x + 2, Y + 62 - d]], 4); g.r(BONE3[1], X + x - 2, Y + 63 - d, 9, 4); g.r(BONE3[2], X + x - 2, Y + 63 - d, 5, 1); g.r(BONE3[0], X + x + 1, Y + 65 - d, 1, 2); g.r(BONE3[0], X + x + 4, Y + 65 - d, 1, 2); }
    g.r('#1c0a10', X - 10, Y + 32 + b, 20, 17); limb(g, BONE3, [[X, Y + 30 + b], [X, Y + 50]], 4);
    for (let i = 0; i < 4; i++) { const w = 11 - i, y = Y + 33 + i * 4 + b; g.l(BONE3[1], [[X - w, y], [X - w + 2, y + 2], [X - 1, y + 2]], 2); g.l(BONE3[0], [[X + w, y], [X + w - 2, y + 2], [X + 2, y + 2]], 2); g.r(BONE3[2], X - w, y - 1, 3, 1); }
    poly(g, BONE3, [[X - 9, Y + 48], [X + 9, Y + 48], [X + 5, Y + 54], [X - 5, Y + 54]]);
    for (const d of [-1, 1]) { ball(g, C, X + d * 15, Y + 30 + b, 8, 6); g.r('#f4f0e4', X + d * 15 - 7, Y + 34 + b, 15, 3); for (const x of [-4, 0, 4]) g.r('#1c1418', X + d * 15 + x, Y + 35 + b, 1, 1); }
    // staff
    const sx = X + 27, sy = Y + (up ? 11 : 14) + b; g.l('#6a4420', [[sx, Y + (up ? 48 : 66)], [sx, sy]], 3); g.l('#c9964c', [[sx - 1, Y + (up ? 48 : 66)], [sx - 1, sy]]); g.r(gold[1], sx - 4, sy - 1, 8, 3); g.r(gold[0], sx + 1, sy - 1, 3, 3);
    const r = up ? 7 : 5; g.p('#2fd07a', [[sx - r, sy - 2], [sx - r + 1, sy - r - 2], [sx - 1, sy - r * 2 - 1 - (f % 2)], [sx + r - 2, sy - r - 3], [sx + r, sy - 2]]); g.e('#a8ffd0', sx, sy - r * .8, r * .5, r * .6); g.r('#ffffff', sx - 1, sy - r, 2, 3);
    limb(g, BONE3, [[X + 14, Y + 34 + b], [X + 19, Y + (up ? 32 : 42) + b], [sx - 1, Y + (up ? 24 : 38) + b]], 4); g.r(BONE3[2], sx - 3, Y + (up ? 22 : 36) + b, 6, 5); limb(g, BONE3, up ? [[X - 15, Y + 34 + b], [X - 22, Y + 30 + b], [X - 25, Y + 20 + b]] : [[X - 15, Y + 34 + b], [X - 20, Y + 44 + b], [X - 18, Y + 52 + b]], 4);
    for (let i = -1; i < 2; i++) g.r(BONE3[2], X + (up ? -25 : -18) + i * 3, Y + (up ? 15 : 54) + b, 2, 4);
    // the skull
    const y = Y + b; ball(g, BONE3, X, y + 16, 15, 12); g.r(BONE3[1], X - 9, y + 25, 18, 5 + (up ? 2 : 0)); g.r(BONE3[0], X + 4, y + 25, 5, 5 + (up ? 2 : 0)); g.r('#1c0a10', X - 7, y + 27, 14, up ? 3 : 1); for (let x = -6; x < 7; x += 3) { g.r('#1c0a10', X + x, y + 26, 1, 3); }
    for (const x of [-7, 7]) { g.e('#140a05', X + x, y + 17, 4.5, 5); g.e(f % 2 ? '#3fe08a' : '#7affb8', X + x, y + 17, 2, 2.5); g.r('#f0fff6', X + x - 1, y + 16, 2, 2); } g.p('#140a05', [[X - 2, y + 24], [X, y + 20], [X + 2, y + 24]]); g.l(BONE3[0], [[X + 9, y + 6], [X + 7, y + 9], [X + 10, y + 11]]);
    g.p(gold[1], [[X - 14, y + 9], [X - 16, y - 4], [X - 9, y + 2], [X - 6, y - 6], [X, y + 1], [X + 6, y - 6], [X + 9, y + 2], [X + 16, y - 4], [X + 14, y + 9]]); g.p(gold[0], [[X + 6, y - 6], [X + 9, y + 2], [X + 16, y - 4], [X + 14, y + 9], [X + 6, y + 9]]); g.r(gold[2], X - 13, y + 5, 11, 1); g.r('#e0364a', X - 2, y + 2, 5, 5); g.r('#ff9aa8', X - 2, y + 2, 2, 2); g.r('#3f9fe0', X - 10, y + 4, 3, 3); g.r('#3f9fe0', X + 8, y + 4, 3, 3);
  }),
  // Brina: a pale widow rising from the body of a spider of ice
  spikes: (f, { up, step }) => paint(84, 74, g => {
    const b = sway(f, 1), X = 42, I = ['#3f86b8', '#84cdf2', '#e6f8ff'], skin = ['#8fb4d4', '#cfe6f6', '#f6fcff'], hair = ['#9ab8d8', '#dcecfa', '#ffffff'], k = i => ((f + i + step) % 2 ? 1 : -1);
    for (let i = 2; i >= 0; i--) for (const d of [-1, 1]) { const kx = X + d * (22 + i * 6), ky = 40 - i * 6 + k(i) - (up && i === 2 ? 8 : 0), ex = X + d * (24 + i * 7), ey = 71 - i * 3 - (up && i === 2 ? 20 : 0); limb(g, I, [[X + d * 10, 54], [kx, ky]], 4); g.p(d < 0 ? I[1] : I[0], [[kx - 2, ky - 1], [kx + 2, ky - 1], [ex, ey]]); g.l(I[2], [[kx - 1, ky], [ex - 1, ey - 3]]); g.p(I[2], [[kx - 2, ky], [kx, ky - 6], [kx + 2, ky]]); }
    ball(g, I, X, 57, 17, 11); for (const [x, y, h] of [[-10, 52, 8], [-3, 49, 6], [10, 52, 8]]) g.p(I[2], [[X + x - 2, y], [X + x, y - h], [X + x + 2, y]]); g.p('#ffffff', [[X - 4, 58], [X, 54], [X + 4, 58], [X, 64]]); g.p('#c8e8fa', [[X, 54], [X + 4, 58], [X, 64]]);
    // gown
    poly(g, I, [[X - 7, 27 + b], [X + 7, 27 + b], [X + 6, 37 + b], [X + 13, 52], [X + 5, 50], [X, 54], [X - 5, 50], [X - 13, 52], [X - 6, 37 + b]]); g.r('#ffffff', X - 6, 36 + b, 12, 1); g.p(skin[1], [[X - 5, 26 + b], [X + 5, 26 + b], [X, 32 + b]]);
    // long hair behind, then head
    g.p(hair[1], [[X - 13, 10 + b], [X + 13, 10 + b], [X + 15, 34 + b], [X + 11, 42 + b], [X + 9, 28 + b], [X - 9, 28 + b], [X - 11, 42 + b], [X - 15, 34 + b]]); g.p(hair[0], [[X + 8, 10 + b], [X + 13, 10 + b], [X + 15, 34 + b], [X + 11, 42 + b], [X + 9, 28 + b]]);
    for (const d of [-1, 1]) { const h = up ? [X + d * 18, 10 + b] : [X + d * 15, 40 + b]; limb(g, skin, [[X + d * 7, 29 + b], [X + d * 14, (up ? 27 : 33) + b], h], 4); g.p(I[2], [[h[0] - 2, h[1]], [h[0] + d * 2, h[1] + (up ? -8 : 6)], [h[0] + 2, h[1]]]); if (up) { g.e('#a8e4ff', h[0], h[1] - 6, 3, 3); g.r('#fff', h[0] - 1, h[1] - 7, 2, 2); } }
    ball(g, skin, X, 17 + b, 11, 10); g.p(hair[1], [[X - 12, 18 + b], [X - 11, 8 + b], [X, 5 + b], [X + 11, 8 + b], [X + 12, 18 + b], [X + 8, 12 + b], [X + 2, 9 + b], [X - 6, 13 + b]]); g.p(hair[0], [[X + 5, 6 + b], [X + 11, 8 + b], [X + 12, 18 + b], [X + 8, 12 + b]]);
    for (const x of [-6, 4]) { g.r('#1c4a88', X + x, 15 + b, 3, 5); g.r('#58b8ff', X + x, 17 + b, 3, 2); g.r('#fff', X + x, 15 + b, 1, 2); g.r('#5a84ac', X + x - (x < 0 ? 1 : 0), 14 + b, 4, 1); } g.r('#4a78a8', X - 2, 23 + b, 4, up ? 3 : 1); g.r('#a8d8f4', X - 8, 21 + b, 2, 1); g.r('#a8d8f4', X + 7, 21 + b, 2, 1);
    for (const [x, h] of [[-10, 6], [-5, 9], [0, 13], [5, 9], [10, 6]]) { g.p(I[1], [[X + x - 3, 9 + b], [X + x, 9 - h + b], [X + x + 3, 9 + b]]); g.p(I[2], [[X + x - 3, 9 + b], [X + x, 9 - h + b], [X + x, 9 + b]]); }
  }),
  // Karg: a bull in a filthy apron, cleaver as big as his chest
  horns: (f, { up, step }) => paint(82, 82, g => {
    const b = sway(f, 1), X = 36, Y = 16, R = ['#6a1c1c', '#a83834', '#d8685a'], apr = ['#9a8a70', '#d8ccb4', '#f4ecda'], hoof = ['#140a08', '#33201a', '#5a3c30'], blood = '#8a1410';
    for (const [x, l] of [[-15, step === 1], [4, step === 2]]) { const d = l ? 3 : 0; limb(g, R, [[X + x + 5, Y + 46], [X + x + 5, Y + 56 - d]], 10); g.r(hoof[1], X + x - 2, Y + 58 - d, 14, 7); g.r(hoof[2], X + x - 2, Y + 58 - d, 7, 2); g.r(hoof[0], X + x + 5, Y + 60 - d, 2, 5); }
    const hand = up ? [X + 26, Y + 12 + b] : [X + 26, Y + 42 + b];
    const cleaver = () => { const [x, y] = hand, t = y - (up ? 4 : 4); g.l('#3a2416', [[x, y + 7], [x, t - 3]], 4); g.l('#7a5030', [[x - 1, y + 7], [x - 1, t - 3]]); const w = up ? -1 : 1; g.p(IRON3[1], [[x - 5, t - 2], [x - 5, t - 24], [x + 15, t - 27], [x + 15, t - 6]].map(([a, c]) => [a, Math.max(0, c)])); g.p(IRON3[2], [[x + 11, t - 6], [x + 11, t - 26], [x + 15, t - 27], [x + 15, t - 6]].map(([a, c]) => [a, Math.max(0, c)])); g.r(IRON3[0], x - 5, Math.max(1, t - 24), 3, 21 - (up ? 6 : 0)); g.e('#1c1418', x + 1, Math.max(4, t - 19), 1.5, 1.5); g.r(blood, x + 12, t - 16, 3, 8); g.r(blood, x + 9, t - 12, 3, 3); };
    if (up) cleaver();
    limb(g, R, up ? [[X - 18, Y + 28 + b], [X - 28, Y + 24 + b], [X - 28, Y + 13 + b]] : [[X - 18, Y + 28 + b], [X - 26, Y + 38 + b], [X - 23, Y + 48 + b]], 11); ball(g, R, X + (up ? -28 : -23), Y + (up ? 11 : 50) + b, 6.5, 6);
    ball(g, R, X, Y + 37 + b, 22, 16); ball(g, R, X - 16, Y + 27 + b, 9, 8); ball(g, R, X + 16, Y + 27 + b, 9, 8);
    poly(g, apr, [[X - 11, Y + 28 + b], [X + 11, Y + 28 + b], [X + 15, Y + 56], [X + 6, Y + 58], [X, Y + 55], [X - 7, Y + 58], [X - 15, Y + 56]]); g.r('#5a3820', X - 20, Y + 45, 40, 3); g.r('#3a2416', X + 6, Y + 45, 14, 3);
    for (const [x, y, r] of [[-5, 36, 4], [5, 41, 3], [-8, 51, 3], [7, 52, 4], [1, 33, 2]]) g.e(blood, X + x, Y + y + b * .5, r, r * .9); g.r(blood, X - 5, Y + 40, 2, 7); g.r(blood, X + 6, Y + 53, 2, 4); g.e('#c03428', X - 6, Y + 35, 1, 1);
    // head: horns, ears, snout with a ring
    const y = Y + b;
    for (const d of [-1, 1]) { g.p(d < 0 ? BONE3[1] : BONE3[0], [[X + d * 9, y + 6], [X + d * 21, y + 6], [X + d * 27, y - 5], [X + d * 25, y + 8], [X + d * 20, y + 13], [X + d * 9, y + 13]]); g.p(BONE3[2], [[X + d * 21, y + 4], [X + d * 27, y - 5], [X + d * 25, y + 4]]); g.r('#6a4a2c', X + d * 12 - 1, y + 6, 3, 7); g.p(R[d < 0 ? 1 : 0], [[X + d * 11, y + 14], [X + d * 18, y + 17], [X + d * 11, y + 19]]); }
    ball(g, R, X, y + 13, 13, 12); g.p('#3a1210', [[X - 8, y + 3], [X - 2, y - 2], [X + 1, y + 1], [X + 5, y - 2], [X + 8, y + 4], [X, y + 7]]);
    ball(g, ['#a85a4c', '#d88c78', '#f4b8a2'], X, y + 21, 9, 6); g.r('#3a1210', X - 5, y + 19, 2, 3); g.r('#3a1210', X + 4, y + 19, 2, 3); g.r('#3a1210', X - 5, y + 25, 11, up ? 4 : 1); if (up) { g.r('#f4efe6', X - 4, y + 25, 2, 2); g.r('#f4efe6', X + 3, y + 25, 2, 2); } g.l('#e8c050', [[X - 3, y + 23], [X - 3, y + 26], [X, y + 28], [X + 3, y + 26], [X + 3, y + 23]], 1);
    for (const x of [-8, 4]) { g.r('#2a0a08', X + x, y + 11, 5, 4); g.r('#ffd23a', X + x + 1, y + 12, 3, 2); g.r('#ffffff', X + x + 1, y + 12); } g.l('#4a1210', [[X - 9, y + 9], [X - 3, y + 12]], 2); g.l('#4a1210', [[X + 9, y + 9], [X + 3, y + 12]], 2);
    limb(g, R, [[X + 18, Y + 28 + b], [X + (up ? 29 : 28), Y + (up ? 24 : 34) + b], hand], 10); if (!up) cleaver(); ball(g, R, hand[0], hand[1] + 1, 6, 5);
  }),
  // Ignar: slabs of black rock held together by what burns inside
  flame: (f, { up, step }) => paint(78, 74, g => {
    const b = sway(f, 1), X = 39, rock = ['#241318', '#48282a', '#74443c'], k = [0, 3, -2, 2][f], q = [2, -2, 3, -1][f], hot = '#ff7a1a', lit = '#ffd24a';
    for (const [x, l] of [[-16, step === 1], [5, step === 2]]) { const d = l ? 3 : 0; g.r(hot, X + x + 3, 54, 6, 8 - d); g.r(lit, X + x + 4, 54, 2, 8 - d); poly(g, rock, [[X + x, 60 - d], [X + x + 11, 60 - d], [X + x + 14, 73 - d], [X + x - 3, 73 - d]]); g.l(hot, [[X + x + 4, 64 - d], [X + x + 7, 67 - d], [X + x + 6, 71 - d]]); }
    // flames on the back and the head
    g.p('#b32d12', [[X - 22, 40], [X - 26, 22 + q], [X - 15, 28], [X - 14, 6 + k], [X - 6, 14], [X, 0 + Math.abs(q)], [X + 7, 13], [X + 15, 5 - k + 3], [X + 15, 28], [X + 26, 21 - q], [X + 22, 40]]); g.p(hot, [[X - 16, 36], [X - 12, 13 + k], [X - 5, 19], [X, 6 + q], [X + 6, 18], [X + 12, 12 - k], [X + 16, 36]]); g.p(lit, [[X - 9, 32], [X - 6, 18 + q], [X, 12 + k], [X + 6, 18 - q], [X + 9, 32]]);
    for (const d of [-1, 1]) { const el = up ? [X + d * 29, 32 + b] : [X + d * 26, 42 + b], h = up ? [X + d * 29, 15 + b] : [X + d * 25, 55 + b]; g.l(hot, [[X + d * 15, 34 + b], el, h], 6); g.l(lit, [[X + d * 15, 34 + b], el, h], 2); ball(g, rock, X + d * 20, 32 + b, 8, 7); ball(g, rock, (el[0] + h[0]) / 2, (el[1] + h[1]) / 2, 5, 5); ball(g, rock, h[0], h[1], 7.5, 7); g.l(hot, [[h[0] - 3, h[1]], [h[0], h[1] + 2], [h[0] + 3, h[1] - 1]]); if (up) { g.p(hot, [[h[0] - 5, h[1] - 6], [h[0] - 1, h[1] - 15 + Math.abs(k)], [h[0] + 5, h[1] - 6]]); g.p(lit, [[h[0] - 2, h[1] - 6], [h[0], h[1] - 11 + Math.abs(k)], [h[0] + 3, h[1] - 6]]); } }
    g.e(hot, X, 43 + b, 15, 13); poly(g, rock, [[X - 18, 30 + b], [X - 4, 30 + b], [X - 7, 41 + b], [X - 9, 54], [X - 15, 54]]); poly(g, rock, [[X + 4, 30 + b], [X + 18, 30 + b], [X + 15, 54], [X + 9, 54], [X + 7, 41 + b]]); poly(g, rock, [[X - 10, 50], [X + 10, 50], [X + 12, 57], [X - 12, 57]]);
    g.e(lit, X, 42 + b, 5, 6); g.e('#fffbe0', X, 41 + b, 3, up ? 5 : 3);
    // head: a cracked helm of stone
    const y = 14 + b; poly(g, rock, [[X - 12, y + 6], [X - 9, y], [X + 9, y], [X + 12, y + 6], [X + 11, y + 18], [X + 5, y + 21], [X - 5, y + 21], [X - 11, y + 18]]); g.l(hot, [[X + 3, y], [X + 1, y + 4], [X + 4, y + 6]]);
    for (const x of [-8, 3]) { g.r(hot, X + x, y + 7, 6, 4); g.r(lit, X + x + 1, y + 8, 4, 3); g.r('#fffbe0', X + x + 1, y + 8, 2, 2); } g.l(rock[0], [[X - 9, y + 5], [X - 2, y + 8]], 2); g.l(rock[0], [[X + 9, y + 5], [X + 2, y + 8]], 2); g.p(hot, [[X - 7, y + 14], [X - 3, y + 16], [X, y + 14], [X + 3, y + 16], [X + 7, y + 14], [X + 5, y + (up ? 20 : 18)], [X - 5, y + (up ? 20 : 18)]]); g.r(lit, X - 4, y + 16, 9, 1);
  }),
  // the Eye of the Storm: one great eye in a shell of bronze, riding its own cloud
  eye: (f, { up }) => paint(78, 72, g => {
    const b = sway(f, 2) + 2, X = 39, Y = 29, cloud = ['#39415f', '#66729a', '#a4b2d4'], br = ['#6a4a14', '#b8862c', '#f0cc68'], bolt = '#ffe95c';
    for (let i = 0; i < 4; i++) { const x = X - 19 + i * 13, d = (f + i) % 2 ? 1 : -1; if (up || (f + i) % 3) { g.l('#fff8c0', [[x, 56 + b], [x + d * 3, 60 + b], [x - d, 63 + b], [x + d * 2, 70]], 2); } }
    for (const [x, y, r] of [[-22, 53, 9], [21, 53, 10], [-10, 57, 9], [9, 58, 9], [0, 54, 11]]) ball(g, cloud, X + x + sway((f + 1) % 4, 1), y + b * .5, r, r * .6);
    // rays of the shell
    for (const [a, l] of [[-2.7, 11], [-2.15, 13], [-1.57, 9], [-1, 13], [-.45, 11]]) { const P = (r, o = 0) => [X + Math.cos(a + o) * r, Y + b + Math.sin(a + o) * r * .95]; g.p(a < -1.57 ? br[2] : br[1], [P(20, -.17), P(20 + l + (up ? 2 : 0)), P(20, .17)]); g.p(br[0], [P(20, 0), P(20 + l + (up ? 2 : 0)), P(20, .17)]); }
    ball(g, br, X, Y + b, 23, 22); g.e(br[0], X, Y + b, 19, 17);
    g.e('#c8c0b0', X, Y + b, 17, 15); g.e('#fffdf2', X - 1, Y - 1 + b, 15, 13); for (const [x0, y0, x1, y1] of [[-15, 3, -9, 2], [-13, -6, -8, -4], [15, 4, 10, 3], [12, -7, 8, -4]]) g.l('#e07a6a', [[X + x0, Y + y0 + b], [X + x1, Y + y1 + b]]);
    g.e('#18308a', X + 1, Y + b, 9, 9); g.e('#3f6cff', X + 1, Y + b, 8, 8); g.e('#8fb4ff', X - 1, Y + 3 + b, 4, 3); if (up) { g.e(bolt, X + 1, Y + b, 6, 6); g.e('#ffffff', X + 1, Y + b, 3, 3); } else { g.e('#080818', X + 1, Y + b, 3, 6); } g.r('#ffffff', X - 5, Y - 6 + b, 4, 4); g.r('#ffffff', X + 5, Y + 4 + b, 2, 2);
    // lids: heavy above, lower when calm
    const lid = up ? -13 : -8; g.p(br[1], [[X - 20, Y - 2 + b], [X - 15, Y - 14 + b], [X, Y - 20 + b], [X + 15, Y - 14 + b], [X + 20, Y - 2 + b], [X + 12, Y + lid + b], [X, Y + lid - 2 + b], [X - 12, Y + lid + b]]); g.p(br[0], [[X + 6, Y - 18 + b], [X + 15, Y - 14 + b], [X + 20, Y - 2 + b], [X + 12, Y + lid + b], [X + 6, Y + lid - 1 + b]]); g.l(br[2], [[X - 16, Y - 11 + b], [X - 9, Y - 17 + b], [X, Y - 19 + b]], 2); g.r('#48d8c0', X - 3, Y - 19 + b, 6, 5); g.r('#d0fff4', X - 3, Y - 19 + b, 2, 2);
    for (let i = 0; i < 5; i++) { const a = f * .5 + i * 1.257; g.r(i % 2 ? '#fff6b0' : bolt, X + Math.cos(a) * 34, Y + b + Math.sin(a) * 15, 3, 3); }
  }),
  // the Old Stump: bark, a mossy beard, a crown in leaf
  stump: (f, { up, step }) => paint(82, 76, g => {
    const b = sway(f, 1), X = 41, B = ['#4a301c', '#7c5632', '#aa8050'], leaf = ['#2c5a26', '#4c8a38', '#86bc54'], moss = ['#486a24', '#7ca03c', '#b4d468'];
    for (const [x, l, d] of [[-9, step === 1, -1], [9, step === 2, 1]]) { const u = l ? 3 : 0; poly(g, B, [[X + x - 6, 54], [X + x + 6, 54], [X + x + 8 + d * 3, 75 - u], [X + x + 2, 72 - u], [X + x - 2, 75 - u], [X + x - 8 + d * 3, 74 - u]]); }
    for (const d of [-1, 1]) { const el = up ? [X + d * 28, 38 + b] : [X + d * 26, 46 + b], h = up ? [X + d * 30, 23 + b] : [X + d * 28, 58 + b]; limb(g, B, [[X + d * 13, 38 + b], el, h], 8); for (const [dx, dy] of [[-5, 6], [0, 8], [5, 6]]) limb(g, B, [h, [h[0] + dx, h[1] + dy * (up ? -1 : 1)]], 3); ball(g, leaf, el[0], el[1] - 3, 5, 3); }
    poly(g, B, [[X - 16, 62], [X - 15, 28 + b], [X + 15, 28 + b], [X + 16, 62], [X + 8, 65], [X, 63], [X - 8, 65]]); for (const [x, y0, y1] of [[-11, 50, 60], [-4, 56, 63], [10, 46, 60]]) g.l(B[0], [[X + x, y0], [X + x + 1, y1]]);
    g.e(B[0], X + 9, 57, 3, 3.5); g.e('#e0b070', X + 9, 57, 1.5, 2);
    // face
    const y = 38 + b; for (const x of [-8, 7]) { g.e('#1c1008', X + x, y, 5, 5); g.e(f % 2 ? '#c8ec6a' : '#eaff9a', X + x, y + .5, 2.5, 2.5); g.r('#ffffff', X + x - 1, y - 1, 2, 2); } g.l(B[0], [[X - 14, y - 7], [X - 4, y - 3]], 3); g.l(B[0], [[X + 13, y - 7], [X + 3, y - 3]], 3); g.p(B[2], [[X - 2, y + 1], [X + 2, y + 1], [X + 3, y + 8], [X - 3, y + 8]]); g.r(B[0], X + 1, y + 2, 2, 6);
    g.p(moss[1], [[X - 13, y + 9], [X + 13, y + 9], [X + 10, y + 18], [X + 5, y + 16], [X + 1, y + 24], [X - 4, y + 17], [X - 9, y + 20]]); g.p(moss[0], [[X + 5, y + 9], [X + 13, y + 9], [X + 10, y + 18], [X + 5, y + 16]]); g.p(moss[2], [[X - 13, y + 9], [X - 7, y + 9], [X - 9, y + 17]]); g.r('#1c1008', X - 6, y + 10, 12, up ? 6 : 2); g.r('#e8d4a0', X - 4, y + 10, 2, 2); g.r('#e8d4a0', X + 3, y + 10, 2, 2);
    // the crown
    for (const [x, dy, r] of [[-21, 23, 10], [21, 23, 10], [-9, 24, 10], [10, 24, 10], [-13, 13, 12], [13, 13, 12], [0, 9, 13]]) ball(g, leaf, X + x, dy + b, r, r * .68);
    for (const [x, dy] of [[-18, 12], [14, 7], [3, 17], [-6, 5]]) { g.r('#f8a8cc', X + x - 1, dy + b, 3, 1); g.r('#f8a8cc', X + x, dy - 1 + b, 1, 3); g.r('#ffe27a', X + x, dy + b); } g.r('#d8402e', X - 24, 24 + b, 3, 3); g.r('#d8402e', X + 22, 20 + b, 3, 3); g.r('#ffb0a0', X - 24, 24 + b); g.r('#ffb0a0', X + 22, 20 + b);
  }),
};
