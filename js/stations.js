'use strict';
// What stands in the event rooms: the tanner's bench, the cauldron, the forge,
// the enchanting table, the king's altar. Same isometric kit as the camp. f is the frame.
const STATIONS = {};
{
  const W = ['#2e1c12', '#4e3220', '#74502f', '#9c7044', '#c89a64'], S = ['#1e1e26', '#34343e', '#50505c', '#72727e', '#a0a0a8'], B = ['#4a300e', '#86601e', '#b88e36', '#e8ca72', '#fff2b0'],
      I = ['#14151c', '#2a2d38', '#474c5a', '#737a8a', '#b4bcc8'], N = ['#4a4030', '#8e8060', '#c4b48a', '#e8dcb8', '#fffbe8'], K = '#100c14';
  const box = (k, u0, v0, u1, v1, h0, h1, p) => { k.box(u0, v0, u1, v1, h0, h1, p[3], p[2], p[1]); k.line(p[4], [u0, v1, h1], [u1, v1, h1]); k.line(p[4], [u1, v0, h1], [u1, v1, h1]); };
  const R = (a, b) => WILD.rnd(a, b);
  const skull = (g, x, y) => { g.r(N[1], x, y, 7, 6); g.r(N[3], x, y, 6, 5); g.r(N[4], x + 1, y, 3, 1); g.r(K, x + 1, y + 2, 2, 2); g.r(K, x + 4, y + 2, 2, 2); g.r(N[2], x + 1, y + 6, 5, 2); for (const i of [1, 3, 5]) g.r(K, x + i, y + 7, 1, 1); };
  const candle = (g, x, y, h, f, c = ['#ec6a1c', '#ffb43c', '#fff0b0']) => { g.r(N[2], x - 1, y - h, 3, h); g.r(N[4], x - 1, y - h, 1, h); g.r(N[1], x - 2, y - 1, 5, 2); g.r(c[0], x - 1, y - h - 3, 3, 3); g.r(c[1], x - (f % 2 ? 1 : 0), y - h - 5, 2, 4); g.r(c[2], x, y - h - 2, 1, 2); };
  const stones = (k, r, h, p) => { box(k, -r, -r, r, r, 0, h, p); for (let t = -r + .5; t < r; t += .55) { k.line(p[0], [t, r, h - 1], [t, r, 0]); k.line(p[0], [r, t, h - 1], [r, t, 0]); } };
  const add = (id, name, w, h, x, y, draw, o = {}) => STATIONS[id] = { name, w, h, x, y, draw, frames: 1, ...o };

  // a hide stretched on its frame, the beam with a pelt over it, the vat where leather steeps
  add('tanner', 'Conciatore', 108, 88, 54, 62, (g, k, f) => {
    // the frame, standing at the back
    const A = [-1.5, -1.3], C = [1.35, -1.3], P = (u, h) => k.at(u, -1.3, h);
    for (const u of [A[0], C[0]]) { k.line(W[0], [u, -1.3, 0], [u, -1.3, 46], 5); k.line(W[2], [u, -1.3, 0], [u, -1.3, 46], 3); k.line(W[4], [u - .05, -1.3, 2], [u - .05, -1.3, 45]); }
      for (const h of [44, 7]) { k.line(W[0], [-1.7, -1.3, h - 1], [1.55, -1.3, h - 1], 4); k.line(W[3], [-1.7, -1.3, h], [1.55, -1.3, h], 2); }
    const hide = [P(-1.0, 40), P(-.55, 36), P(-.1, 38), P(.4, 36), P(.9, 40), P(.75, 30), P(1.0, 17), P(.55, 15), P(.1, 11), P(-.45, 15), P(-1.0, 13), P(-.8, 24)];
    g.p('#3e2416', hide.map(([x, y]) => [x + 1, y + 1])); g.p('#a06c40', hide); g.p('#c08a58', [P(-.8, 36), P(-.1, 36), P(.1, 24), P(-.2, 15), P(-.7, 17), P(-.65, 26)]); g.p('#dcae78', [P(-.6, 33), P(-.25, 33), P(-.2, 24), P(-.5, 22)]); k.line('#845630', [0, -1.3, 35], [.05, -1.3, 14]);
    for (const [u, h, a, b] of [[-1.0, 40, -1.45, 43], [-.1, 38, -.1, 43], [.9, 40, 1.3, 43], [-.8, 24, -1.45, 25], [.85, 24, 1.3, 25], [-1.0, 13, -1.45, 9], [.1, 11, .1, 8], [1.0, 17, 1.3, 9]]) g.l(N[2], [P(u, h), P(a, b)]);
    // the vat, full of bark and water
    { const [x, y] = k.at(-1.05, 1.0); g.e(W[0], x, y - 2, 13, 7); g.r(W[1], x - 13, y - 15, 26, 13); g.r(W[2], x - 13, y - 15, 10, 13); g.e(W[2], x - 2, y - 3, 10, 6);
        for (const d of [-9, -4, 2, 7]) g.r(W[0], x + d, y - 13, 1, 15); for (const h of [12, 4]) { g.r(I[1], x - 13, y - h, 26, 2); g.r(I[3], x - 12, y - h, 9, 1); } g.e(W[4], x, y - 15, 13, 7);
        g.e('#3a2010', x, y - 15, 11, 5); g.e('#6a3c1c', x, y - 14, 10, 4); g.r('#9a6434', x - 6, y - 16 + f, 5, 1); g.r('#9a6434', x + 2, y - 13 - f, 4, 1);
        g.p('#b88050', [[x + 1, y - 17], [x + 8, y - 20], [x + 14, y - 15], [x + 14, y - 6], [x + 10, y - 8], [x + 8, y - 14]]); g.l('#dcae78', [[x + 2, y - 17], [x + 8, y - 19], [x + 12, y - 15]]); }
    // the beam with its pelt and the two-handled knife
    { k.line(W[0], [.55, 1.35, 0], [.75, 1.15, 13], 3); k.line(W[0], [1.6, .75, 0], [1.45, .8, 13], 3); const a = k.at(.35, 1.2, 15), b = k.at(1.9, .7, 15);
        g.l(W[0], [[a[0], a[1] + 2], [b[0], b[1] + 2]], 8); g.l(W[2], [a, b], 6); g.l(W[4], [[a[0], a[1] - 3], [b[0], b[1] - 3]]);
        g.p('#4a4650', [[a[0] + 5, a[1] - 4], [b[0] - 6, b[1] - 5], [b[0] - 4, b[1] + 12], [b[0] - 9, b[1] + 9], [a[0] + 12, a[1] + 14], [a[0] + 7, a[1] + 11]]);
        g.p('#6c6672', [[a[0] + 6, a[1] - 4], [a[0] + 15, a[1] - 4], [a[0] + 14, a[1] + 10], [a[0] + 8, a[1] + 9]]);
        for (let i = 0; i < 14; i++) g.r(i % 2 ? '#8c8692' : '#3a3640', a[0] + 7 + R(i, 1) * 13, a[1] - 2 + R(i, 2) * 11, 1, 2); g.l(I[4], [[a[0] + 8, a[1] - 6], [a[0] + 22, a[1] - 5]], 2);
        g.r(W[3], a[0] + 5, a[1] - 7, 3, 3); g.r(W[3], a[0] + 22, a[1] - 7, 3, 3); }
  }, { frames: 2, slow: true });

  // black iron on three legs over a green fire, a bubbling potion, shelves of phials
  add('cauldron', 'Calderone', 92, 92, 46, 66, (g, k, f) => {
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28, x = 46 + Math.cos(a) * 29, y = 66 + Math.sin(a) * 14.5, r = 4 + R(i, 3) * 2;
        g.p(S[1], [[x - r, y + 2], [x - r + 1, y - 4], [x + r - 1, y - 4], [x + r, y + 2]]); g.p(S[3], [[x - r + 1, y - 1], [x - r + 2, y - 4], [x + r - 3, y - 4], [x, y - 1]]); }
    for (const [a, b] of [[[34, 70], [56, 62]], [[36, 62], [58, 70]], [[46, 74], [46, 60]]]) { g.l(W[0], [a, b], 5); g.l(W[2], [[a[0], a[1] - 1], [b[0], b[1] - 1]], 2); }
    for (let i = 0; i < 9; i++) { const x = 32 + i * 3.5, h = 7 + R(i, f + 5) * 12; g.p('#2c8a3c', [[x - 3, 70], [x, 70 - h], [x + 3, 70]]); g.p('#8ae04a', [[x - 2, 70], [x, 73 - h], [x + 2, 70]]); g.r('#eaffb0', x, 67, 1, 3); }
    for (const [x, y] of [[30, 73], [62, 73], [46, 78]]) { g.l(I[0], [[x < 46 ? x + 4 : x > 46 ? x - 4 : x, y - 18], [x, y]], 5); g.l(I[2], [[x < 46 ? x + 3 : x > 46 ? x - 5 : x - 1, y - 18], [x - 1, y - 1]], 2); }
    g.e(K, 46, 51, 25, 19); g.e(I[1], 46, 50, 24, 18); g.e(I[2], 41, 48, 16, 13); g.e(I[1], 44, 51, 15, 12); g.l(I[3], [[26, 44], [25, 51], [29, 59]], 2); g.l('#4c8a3c', [[30, 64], [40, 68], [52, 68], [62, 63]], 2);
    g.e(K, 46, 37, 27, 11); g.e(I[2], 46, 36, 27, 10.5); g.e(I[4], 43, 35, 23, 9); g.e(I[2], 46, 36, 24, 9); g.e('#1c4a28', 46, 37, 22, 7.5); g.e('#3c9a3c', 46, 38, 21, 6.5); g.e('#8ae04a', 41, 37, 12, 3);
    for (const [x, y, r, n] of [[34, 38, 3, 0], [55, 36, 4, 1], [44, 41, 3, 2], [61, 39, 2, 3], [49, 34, 2, 0]]) if ((n + f) % 4 < 3) { const q = r - ((n + f) % 4 === 0 ? 1 : 0);
        g.r('#1c4a28', x - q, y - q - 1, q * 2 + 1, q * 2); g.r('#b8f06a', x - q + 1, y - q - 1, q * 2 - 1, q * 2 - 1); g.r('#f4ffd0', x - q + 1, y - q - 1, 1, 1); }
    g.r('#8ae04a', 27, 43, 3, 7 + f); g.r('#8ae04a', 60, 45, 2, 5); g.l(W[0], [[56, 37], [72, 14]], 4); g.l(W[3], [[56, 37], [72, 14]], 2); g.r(W[4], 71, 12, 3, 3);
    for (const s of [-1, 1]) { g.r(I[0], 46 + s * 27 - 2, 38, 5, 9); g.r(I[3], 46 + s * 27 - 1, 39, 3, 6); g.r(K, 46 + s * 27, 41, 1, 3); }
    // phials at its foot, and what goes in
    for (const [x, y, c, d] of [[12, 76, '#c0384c', '#f4788a'], [20, 80, '#3a7ac8', '#a0d0ff'], [76, 78, '#9a62f0', '#e0c4ff']]) { g.r(K, x - 4, y - 8, 9, 9); g.r(c, x - 3, y - 7, 7, 7); g.r(d, x - 3, y - 7, 2, 4); g.r('#c8dce0', x - 1, y - 12, 3, 5); g.r(W[3], x - 1, y - 13, 3, 2); }
    g.r(N[2], 69, 76, 3, 6); g.p('#9a4cae', [[64, 77], [67, 72], [73, 72], [76, 77]]); g.r('#e0b0f0', 67, 73, 2, 1); g.r('#e0b0f0', 71, 75, 2, 1);
  }, { frames: 4, light: '#8ae04a' });

  // the hearth with its chimney, the anvil in front, the tongs, the water
  add('forge', 'Forgia', 120, 122, 62, 90, (g, k, f) => {
    box(k, -2, -2, .9, .9, 0, 4, S); box(k, -1.85, -1.85, .7, .7, 4, 22, S);
    for (const h of [10, 16]) { k.line(S[0], [-1.85, .7, h], [.7, .7, h]); k.line(S[0], [.7, -1.85, h], [.7, .7, h]); } for (let i = 0; i < 9; i++) { const h = 4 + (i % 3) * 6, t = -1.7 + R(i, 1) * 2.2; k.line(S[0], [t, .7, h], [t, .7, h + 6]); k.line(S[0], [.7, t, h], [.7, t, h + 6]); }
    // the mouth of the fire, and the coals on top
    k.quad(K, [[-1.3, .7, 5], [.1, .7, 5], [.1, .7, 15], [-.3, .7, 18], [-.9, .7, 18], [-1.3, .7, 15]]);
      k.quad('#a8341a', [[-1.15, .7, 5], [-.05, .7, 5], [-.05, .7, 12 + f % 2], [-.6, .7, 15], [-1.15, .7, 11]]);
      k.quad('#ff8a1e', [[-1, .7, 5], [-.2, .7, 5], [-.3, .7, 10], [-.65, .7, 12 + f % 2], [-.95, .7, 9]]); k.quad('#ffe08a', [[-.85, .7, 5], [-.35, .7, 5], [-.6, .7, 9]]);
    k.quad(K, [[-1.55, -1.55, 22], [.4, -1.55, 22], [.4, .4, 22], [-1.55, .4, 22]]); k.quad('#8a2a14', [[-1.4, -1.4, 22], [.25, -1.4, 22], [.25, .25, 22], [-1.4, .25, 22]]);
      for (let i = 0; i < 46; i++) { const [x, y] = k.at(-1.3 + R(i, 1) * 1.5, -1.3 + R(i, 2) * 1.5, 22);
        g.r(['#3a1410', '#d84c1a', '#ff9a2e', '#ffe08a'][Math.floor(R(i, 9 + f) * 4)], x - 1, y - 1, 3, 2); }
    for (let i = 0; i < 7; i++) { const [x, y] = k.at(-1.1 + R(i, 4) * 1.1, -.9 + R(i, 6) * .9, 22), h = 6 + R(i, f + 11) * 11; g.p('#ff7a1e', [[x - 2, y], [x, y - h], [x + 2, y]]); g.r('#ffe08a', x, y - h * .5, 1, h * .5); }
    // the hood on two posts, and the chimney
    for (const [u, v] of [[-1.75, .6], [.6, .6], [.6, -1.75]]) { const [x, y] = k.at(u, v, 22); g.r(I[0], x - 2, y - 20, 4, 20); g.r(I[3], x - 1, y - 20, 1, 20); }
    { const at = k.at, t = [[-1.95, .8, 42], [.8, .8, 42], [.8, -1.95, 42]], u = [[-1.1, 0, 60], [0, 0, 60], [0, -1.1, 60]]; g.p(S[2], [at(...t[0]), at(...t[1]), at(...u[1]), at(...u[0])]);
        g.p(S[1], [at(...t[1]), at(...t[2]), at(...u[2]), at(...u[1])]); g.l(S[4], [at(...t[0]), at(...t[1]), at(...t[2])]); g.l(B[2], [at(-1.95, .8, 41), at(.8, .8, 41), at(.8, -1.95, 41)], 2);
        g.l(S[3], [at(...t[1]), at(...u[1])]); for (const q of [.33, .66]) { const m = (a, b) => a.map((v, i) => v + (b[i] - v) * q);
          g.l(S[0], [at(...m(t[0], u[0])), at(...m(t[1], u[1])), at(...m(t[2], u[2]))]); } }
    box(k, -1.1, -1.1, 0, 0, 60, 80, S); for (const h of [66, 73]) { k.line(S[0], [-1.1, 0, h], [0, 0, h]); k.line(S[0], [0, -1.1, h], [0, 0, h]); } k.quad(K, [[-.9, -.9, 80], [-.2, -.9, 80], [-.2, -.2, 80], [-.9, -.2, 80]]);
    // the anvil on its stump, hammer and hot iron on it
    { const [x, y] = k.at(1.75, 1.75); g.e(K, x, y + 1, 11, 6); g.r(W[1], x - 10, y - 9, 20, 10); g.r(W[2], x - 10, y - 9, 8, 10); g.e(W[2], x - 1, y, 8, 4); g.e(W[4], x, y - 9, 10, 5);
        g.e(W[3], x, y - 9, 7, 3); g.p(K, [[x - 17, y - 24], [x + 15, y - 24], [x + 12, y - 17], [x + 5, y - 15], [x + 8, y - 8], [x - 8, y - 8], [x - 5, y - 15], [x - 11, y - 18]]);
        g.p(I[2], [[x - 16, y - 23], [x + 13, y - 23], [x + 11, y - 18], [x + 3, y - 16], [x + 6, y - 9], [x - 6, y - 9], [x - 3, y - 16], [x - 10, y - 19]]); g.r(I[4], x - 15, y - 24, 28, 2);
        g.r(I[3], x - 9, y - 21, 17, 1); g.r('#d8481a', x - 8, y - 27, 15, 3); g.r('#ffb43c', x - 7, y - 27, 11, 1); g.l(W[3], [[x + 6, y - 27], [x + 16, y - 33]], 2); g.r(I[0], x + 2, y - 31, 7, 6);
        g.r(I[3], x + 2, y - 31, 6, 2); }
    // the quenching tub
    { const [x, y] = k.at(-.9, 2.1); g.r(W[0], x - 8, y - 11, 17, 12); g.r(W[2], x - 8, y - 11, 7, 11); g.r(I[2], x - 8, y - 8, 17, 2); g.r(I[2], x - 8, y - 2, 17, 2); g.e(W[4], x, y - 11, 8, 4);
        g.e('#1c4a6c', x, y - 11, 7, 3); g.r('#8ad0f0', x - 4, y - 12, 4, 1); g.l(I[3], [[x + 3, y - 10], [x + 7, y - 24]], 2); }
  }, { frames: 4, light: '#ff8a1e' });

  // a dark slab on crystal legs, an open book, runes that light in turn, crystals floating
  add('enchant', 'Tavolo degli incantamenti', 96, 104, 48, 78, (g, k, f) => {
    const V = ['#140c28', '#2c1c54', '#4a3488', '#7a5cc8', '#c0a4ff'];
    box(k, -1.9, -1.9, 1.9, 1.9, 0, 3, ['#14141e', '#26263a', '#343450', '#44446a', '#6a6a98']);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, [x, y] = k.at(Math.cos(a) * 1.55, Math.sin(a) * 1.55, 3), on = (i + f * 3) % 12 < 4; g.r(on ? V[4] : V[2], x - 1, y - 1, 3, 2); if (on) g.r('#fff4ff', x, y - 1, 1, 1); }
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const [x, y] = k.at(u, v, 3); g.p(K, [[x - 5, y - 15], [x + 5, y - 15], [x + 2, y + 1], [x - 2, y + 1]]);
        g.p(V[3], [[x - 4, y - 15], [x, y - 15], [x, y], [x - 1, y]]); g.p(V[2], [[x, y - 15], [x + 4, y - 15], [x + 1, y], [x, y]]); g.l(V[4], [[x - 3, y - 14], [x - 1, y - 2]]); }
    box(k, -1.35, -1.35, 1.35, 1.35, 17, 23, V); k.line(B[2], [-1.35, 1.35, 20], [1.35, 1.35, 20]); k.line(B[1], [1.35, 1.35, 20], [1.35, -1.35, 20]);
      k.quad('#1c1236', [[-1.1, -1.1, 23], [1.1, -1.1, 23], [1.1, 1.1, 23], [-1.1, 1.1, 23]]); k.line(V[3], [-1.1, 1.1, 23], [1.1, 1.1, 23]); k.line(V[3], [1.1, -1.1, 23], [1.1, 1.1, 23]);
    // the book, open on both sides of its spine
    { const q = (c, pts) => k.quad(c, pts); q('#5a1c34', [[-.8, -.62, 24], [.8, -.62, 24], [.8, .62, 24], [-.8, .62, 24]]); q(N[3], [[-.7, -.5, 27], [0, -.5, 25], [0, .5, 25], [-.7, .5, 27]]);
        q(N[4], [[0, -.5, 25], [.7, -.5, 27], [.7, .5, 27], [0, .5, 25]]); k.line(N[1], [0, -.5, 25], [0, .5, 25]);
        for (const v of [-.3, -.08, .14, .34]) { k.line('#8a7aa8', [-.58, v, 27], [-.14, v, 26]); k.line('#8a7aa8', [.14, v, 26], [.56, v, 27]); } k.line('#c0384c', [0, .5, 25], [.05, .95, 22], 2); }
    for (const [u, v, h, n] of [[-1.05, -.9, 42, 0], [.95, -1.05, 50, 1], [-.1, -1.2, 58, 2]]) { const [x, y0] = k.at(u, v, h), y = y0 + [0, 1, 2, 1][(f + n) % 4];
        g.p(K, [[x, y - 9], [x + 5, y], [x, y + 9], [x - 5, y]]); g.p(V[4], [[x, y - 8], [x, y + 8], [x - 4, y]]); g.p(V[3], [[x, y - 8], [x + 4, y], [x, y + 8]]);
        g.r('#ffffff', x - 2, y - 3, 1, 3); }
    { const [x, y] = k.at(-.95, .95, 23); candle(g, x, y, 8, f, ['#7a3ce0', '#c0a4ff', '#ffffff']); }
      { const [x, y] = k.at(1, 1, 23); g.r(K, x - 3, y - 8, 7, 8); g.r('#2c1c54', x - 2, y - 7, 5, 6); g.r('#7a5cc8', x - 2, y - 7, 1, 5); g.l(N[4], [[x + 1, y - 7], [x + 6, y - 17]], 2);
        g.r(N[2], x + 5, y - 15, 2, 4); }
  }, { frames: 4, light: '#9a62f0' });

  // a tomb of pale stone with three hollows, the king's mask behind, bones and candles
  add('altar', 'Altare del Re', 112, 108, 56, 78, (g, k, f) => {
    const P = ['#2a261e', '#564e3e', '#7c725a', '#a89c7e', '#dcd0ac'];
    box(k, -2.2, -2, 2.2, 2, 0, 4, S); box(k, -1.9, -1.7, 1.9, 1.7, 4, 7, P);
    // the slab behind, with the crowned skull of a king far too big
    k.box(-1.5, -1.6, 1.5, -1.15, 7, 44, P[4], P[2], P[1]); { const at = (u, h) => k.at(u, -1.15, h); g.p(P[3], [at(-1.5, 44), at(-.9, 54), at(0, 59), at(.9, 54), at(1.5, 44)]);
        g.l(P[4], [at(-1.5, 44), at(-.9, 54), at(0, 59), at(.9, 54), at(1.5, 44)]); g.p(P[1], [at(-1.15, 12), at(1.15, 12), at(1.15, 42), at(-1.15, 42)]);
      const m = (u, h) => at(u, h); g.p(N[1], [m(-.72, 38), m(.72, 38), m(.78, 28), m(.5, 22), m(.42, 15), m(-.42, 15), m(-.5, 22), m(-.78, 28)]);
        g.p(N[3], [m(-.66, 38), m(.6, 38), m(.64, 28), m(.38, 23), m(.3, 16), m(-.38, 16), m(-.44, 23), m(-.7, 28)]); g.p(K, [m(-.52, 32), m(-.14, 32), m(-.16, 26), m(-.46, 26)]);
        g.p(K, [m(.14, 32), m(.52, 32), m(.46, 26), m(.16, 26)]); const e = f % 4 < 2 ? '#8ae0d0' : '#c8fff0'; for (const u of [-.34, .32]) { const [x, y] = m(u, 29); g.r(e, x - 1, y - 1, 2, 2); }
        g.p(K, [m(-.08, 25), m(.08, 25), m(0, 21)]); for (const u of [-.26, -.08, .1, .26]) g.l(K, [m(u, 19), m(u, 15)]);
      g.p(B[1], [m(-.8, 37), m(.8, 37), m(.84, 46), m(.42, 41), m(0, 50), m(-.42, 41), m(-.84, 46)]);
        g.p(B[2], [m(-.74, 38), m(.7, 38), m(.74, 44), m(.4, 40), m(0, 48), m(-.42, 40), m(-.78, 44)]); g.l(B[4], [m(-.76, 38), m(.72, 38)]);
        for (const [u, c] of [[-.4, '#e84838'], [0, '#8ae0d0'], [.4, '#e84838']]) { const [x, y] = m(u, 40); g.r(c, x - 1, y - 1, 2, 2); } }
    // the table: three hollows, each waiting for a thing
    box(k, -1.6, -.55, 1.6, .95, 7, 20, P); for (const u of [-1.1, 0, 1.1]) k.line(P[0], [u - .5, .95, 8], [u - .5, .95, 18]);
      for (const u of [-1.05, 0, 1.05]) { const [x, y] = k.at(u, .95, 15); g.r(P[0], x - 2, y - 1, 5, 5); g.r(N[3], x - 1, y - 1, 3, 3); g.r(K, x - 1, y, 1, 1); g.r(K, x + 1, y, 1, 1); }
    for (const [i, u] of [-1, 0, 1].entries()) { k.quad(P[0], [[u - .38, -.2, 20], [u + .38, -.2, 20], [u + .38, .6, 20], [u - .38, .6, 20]]);
        k.quad((f + i) % 4 < 2 ? '#2c6a62' : '#1c4a46', [[u - .28, -.08, 20], [u + .3, -.08, 20], [u + .3, .52, 20], [u - .28, .52, 20]]); k.line(P[4], [u - .38, .6, 20], [u + .38, .6, 20]); }
    for (const [u, v, h] of [[-1.75, 1.45, 11], [-1.35, 1.55, 7], [1.75, -.9, 12], [1.7, 1.4, 8]]) { const [x, y] = k.at(u, v, 7); candle(g, x, y, h, f); }
      { const [x, y] = k.at(.3, 1.55, 7); skull(g, x - 3, y - 6); } { const [x, y] = k.at(1, 1.75, 4); g.l(N[3], [[x - 6, y], [x + 5, y + 3]], 2); g.r(N[4], x - 8, y - 2, 3, 2);
        g.r(N[4], x + 4, y + 2, 3, 2); }
  }, { frames: 4, light: '#8ae0d0' });
}
const stationSprite = (id, f = 0) => sprite(`station:${id}:${f}`, () => { const o = STATIONS[id]; return WILD.aged(paint(o.w, o.h, g => o.draw(g, { g, ...isoKit(g, o.x, o.y) }, f)), { moss: 0, grain: .6, cool: .1 }); });
// how high its name floats
const stationTop = n => ({ bolt: 176, ice: 96, fire: 92 })[n.station] || (STATIONS[n.station].y - (STATIONS[n.station].low || 0)) * U + 6;
function drawStation(n) {
  if (INFUSE[n.station]) {
    const r = G.p.rite, sky = n.station === 'bolt', [x, y] = scr(n.x, n.y); shadow(n.x, n.y, 1);
    if (r?.n === n) return drawRite(r);
    glow(n.x, n.y, sky ? 40 : 22, 4.2 * flicker(3), INFUSE[n.station].mid, .26, .8); blit(riteSprite(n.station), x, y, { lift: sky ? 33 : 22 }); if (n.station === 'fire') embers(x, y - 21, 10, 34, 80);
    return say(n.name, x, y - stationTop(n), '#e8dcb8');
  }
  const o = STATIONS[n.station], [sx, sy] = scr(n.x, n.y), f = Math.floor(G.t * (o.slow ? 1.4 : 5)) % o.frames;
  shadow(n.x, n.y, 1.5); if (o.light) glow(n.x, n.y, 34, 4.4 * flicker(4), o.light, .24, .8);
  blitScenery(stationSprite(n.station, f), sx + (o.w / 2 - o.x) * U, sy, n.x + n.y, { lift: o.h - o.y + 1 });
  say(n.name, sx, sy - stationTop(n), '#e8dcb8');
}
