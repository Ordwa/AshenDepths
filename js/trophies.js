'use strict';
// NOT LOADED YET: a proposal. What each achievement gives: a thing to stand in the camp. Drawn with the
// same isometric kit as the rest of it. f is the frame, for those that move.
const TROPHIES = {};
{
  const W = ['#3a2418', '#5c3c26', '#845a38', '#b0825a', '#d8b080'], S = ['#26242c', '#3e3c48', '#5c5a68', '#82808e', '#b4b2bc'], B = ['#5a3c12', '#8c6420', '#bc9238', '#ecd078', '#fff2b0'], N = ['#4a4030', '#8e8060', '#c4b48a', '#e8dcb8', '#fffbe8'], K = '#14101a';
  const kit = (g, x, y) => ({ g, ...isoKit(g, x, y) });
  const box = (k, u, v, w, d, h0, h1, p) => { k.box(u - w, v - d, u + w, v + d, h0, h1, p[3], p[2], p[1]); k.line(p[4], [u - w, v + d, h1], [u + w, v + d, h1]); };
  const post = (k, u, v, h0, h1, p, w = 2) => { const [x, y] = k.at(u, v); k.g.r(p[1], x - (w >> 1), y - h1, w, h1 - h0); k.g.r(p[3], x - (w >> 1), y - h1, 1, h1 - h0); };
  const skull = (g, x, y, s = 1) => { const w = s > 1 ? 9 : 6; g.r(N[1], x, y, w, w - 2); g.r(N[3], x, y, w - 1, w - 3); g.r(N[4], x + 1, y, w - 4, 1); g.r(K, x + 1, y + (s > 1 ? 3 : 2), s + 1 - (s > 1 ? 0 : 1), s); g.r(K, x + w - 2 - s, y + (s > 1 ? 3 : 2), s + (s > 1 ? 0 : 0), s); g.r(N[2], x + 1, y + w - 2, w - 2, 2); for (let i = 1; i < w - 1; i += 2) g.r(N[0], x + i, y + w - 2, 1, 2); };
  const flame = (g, x, y, f, c = ['#ec6a1c', '#ffb43c', '#fff0b0']) => { g.r(c[0], x - 1, y - 3, 3, 3); g.r(c[1], x - (f ? 0 : 1), y - 5, 2, 4); g.r(c[2], x, y - 2, 1, 2); g.r(c[0], x + (f ? 0 : 1), y - 6, 1, 1); };
  const add = (id, name, w, h, x, y, draw, o = {}) => TROPHIES[id] = { name, w, h, x, y, draw, frames: 1, ...o };

  add('first', 'Ceppo col coltello', 34, 34, 17, 25, (g, k) => {
    for (const [u, v] of [[-.75, .35], [.5, .75], [.8, -.1]]) k.line(W[1], [0, 0, 1], [u, v, 0], 3);
    g.p(W[1], [[8, 15], [26, 15], [27, 26], [22, 29], [12, 29], [7, 26]]); g.p(W[2], [[8, 15], [17, 15], [17, 29], [12, 29], [7, 26]]); for (const [x, a, b] of [[10, 18, 26], [14, 20, 28], [20, 19, 27], [24, 18, 25]]) g.l(W[0], [[x, a], [x, b]]);
    g.p(W[3], [[8, 15], [12, 11], [22, 11], [26, 15], [22, 18], [12, 18]]); g.p(W[4], [[11, 15], [14, 12], [20, 12], [23, 15], [20, 17], [14, 17]]); g.p(W[3], [[14, 15], [16, 13], [19, 13], [20, 15], [18, 16], [15, 16]]); g.r('#7a2018', 17, 15, 4, 1); g.r('#7a2018', 20, 16, 1, 4);
    g.l('#4e5668', [[18, 14], [21, 6]], 3); g.l('#dfe8f0', [[18, 14], [20, 7]]); g.l(B[2], [[18, 5], [25, 7]], 2); g.l('#5a2420', [[22, 6], [23, 1]], 3); g.r(B[3], 22, 0, 3, 1); });
  add('hundred', 'Rastrelliera dei trofei', 50, 46, 25, 38, (g, k) => {
    for (const u of [-1.3, 1.3]) { k.line(W[1], [u, -.45, 0], [u, 0, 30], 3); k.line(W[2], [u, .45, 0], [u, 0, 30], 3); k.line(W[3], [u, .45, 0], [u, 0, 30]); } for (const h of [29, 17]) { k.line(W[0], [-1.5, 0, h - 2], [1.5, 0, h - 2], 2); k.line(W[2], [-1.5, 0, h], [1.5, 0, h], 2); k.line(W[4], [-1.5, 0, h + 1], [1.5, 0, h + 1]); }
    { const [x, y] = k.at(-.85, 0, 30); g.l(N[1], [[x - 1, y], [x - 6, y - 3], [x - 7, y - 9]], 2); g.l(N[3], [[x + 2, y], [x + 7, y - 3], [x + 7, y - 9]], 2); g.r(N[2], x - 1, y - 1, 4, 5); }
    { const [x, y] = k.at(.1, 0, 28); g.l('#a8443a', [[x, y], [x, y + 3]]); for (const [i, d] of [[-3, 5], [0, 7], [3, 4]]) g.p(N[3], [[x + i - 1, y + 2], [x + i + 2, y + 2], [x + i, y + 2 + d]]); }
    { const [x, y] = k.at(.9, 0, 28); g.l('#40547a', [[x, y], [x + 1, y + 6], [x - 1, y + 12]], 4); g.l('#6b82a8', [[x - 1, y], [x, y + 6], [x - 2, y + 11]]); g.r('#a9bdd8', x - 2, y + 12, 3, 2); }
    { const [x, y] = k.at(-.9, 0, 16); g.p('#4c6630', [[x - 3, y], [x + 4, y], [x + 3, y + 8], [x, y + 6], [x - 2, y + 9]]); g.l('#748c44', [[x - 2, y], [x - 1, y + 7]]); } { const [x, y] = k.at(.55, 0, 16); skull(g, x - 3, y + 1); } });
  add('thousand', 'Totem di teschi', 40, 64, 20, 54, (g, k, f) => {
    box(k, 0, 0, .95, .95, 0, 4, S); box(k, 0, 0, .65, .65, 4, 8, S); g.r(W[1], 18, 6, 4, 42); g.r(W[3], 18, 6, 1, 42);
    for (const [y, d] of [[37, 0], [27, 1], [17, -1]]) { skull(g, 15 + d, y, 2); g.r('#a8443a', 14 + d, y + 9, 11, 1); } g.l(N[2], [[15, 19], [9, 16], [8, 9]], 2); g.l(N[2], [[24, 19], [30, 16], [31, 9]], 2); skull(g, 17, 6); g.p('#742422', [[24, 28], [32, 30], [30, 38], [27, 36], [24, 39]]); g.l('#a03c30', [[24, 28], [31, 30]]);
    for (const [u, v, h] of [[-.8, .75, 6], [.75, .8, 8], [.8, -.7, 5]]) { const [x, y] = k.at(u, v, 4); g.r('#c4b694', x - 1, y - h, 3, h); g.r('#fff8e4', x - 1, y - h, 1, h); flame(g, x, y - h, f); } }, { frames: 2, light: '#ffb43c' });
  add('guardian', 'Trono spezzato', 50, 60, 24, 48, (g, k) => {
    box(k, 0, 0, 1.15, 1.15, 0, 4, S); k.quad('#742422', [[-.5, 1.15, 4], [.45, 1.15, 4], [.45, 1.6, 0], [-.5, 1.7, 0]]);
    g.p(S[1], [[...k.at(-.8, -.8, 4)], [...k.at(.8, -.8, 4)], [...k.at(.8, -.8, 20)], [...k.at(.45, -.8, 27)], [...k.at(.2, -.8, 22)], [...k.at(-.2, -.8, 38)], [...k.at(-.8, -.8, 42)]]); g.p('#742422', [[...k.at(-.55, -.8, 10)], [...k.at(.5, -.8, 10)], [...k.at(.5, -.8, 17)], [...k.at(.1, -.8, 19)], [...k.at(-.25, -.8, 31)], [...k.at(-.55, -.8, 35)]]); k.line(S[4], [-.8, -.8, 4], [-.8, -.8, 42]); k.line(B[2], [-.8, -.8, 42], [-.2, -.8, 38], 2); { const [x, y] = k.at(-.8, -.8, 42); g.r(B[3], x - 1, y - 4, 3, 4); }
    box(k, 0, 0, .8, .75, 4, 14, S); k.quad('#a03c30', [[-.6, -.55, 14], [.6, -.55, 14], [.6, .6, 14], [-.6, .6, 14]]); k.line('#cc6a4c', [-.6, .6, 14], [.6, .6, 14]); box(k, -.72, .05, .16, .75, 14, 21, S); k.line(K, [.2, .75, 13], [.35, .75, 6]); box(k, .74, -.35, .14, .35, 14, 19, S);
    { const [x, y] = k.at(1.35, .9, 1); g.p(S[2], [[x - 5, y], [x - 3, y - 5], [x + 3, y - 4], [x + 5, y], [x, y + 2]]); g.l(S[4], [[x - 3, y - 5], [x + 2, y - 4]]); } { const [x, y] = k.at(.25, 1.7, 2); g.r(B[1], x - 4, y - 3, 9, 4); g.r(B[3], x - 4, y - 3, 8, 1); for (const i of [-4, 0, 4]) g.r(B[3], x + i, y - 6, 1, 3); g.r('#e84838', x, y - 2, 2, 2); } });
  add('guardians', 'Obelisco degli otto', 48, 86, 24, 72, (g, k, f) => {
    box(k, 0, 0, 1.25, 1.25, 0, 4, S); box(k, 0, 0, .95, .95, 4, 9, S); k.box(-.62, -.62, .62, .62, 9, 12, S[4], S[2], S[1]);
    const q = (u, v, h) => k.at(u, v, h); g.p('#4a4858', [q(-.58, .58, 12), q(.58, .58, 12), q(.36, .36, 60), q(-.36, .36, 60)]); g.p('#2e2c3a', [q(.58, -.58, 12), q(.58, .58, 12), q(.36, .36, 60), q(.36, -.36, 60)]); g.p(B[2], [q(-.36, .36, 60), q(.36, .36, 60), q(0, 0, 70)]); g.p(B[1], [q(.36, -.36, 60), q(.36, .36, 60), q(0, 0, 70)]); g.l('#82808e', [q(.58, .58, 12), q(.36, .36, 60)]); g.l(B[3], [q(-.36, .36, 60), q(0, 0, 70)]);
    const C = ['#8ae04a', '#b884ff', '#ffc860', '#ff8a2a', '#8fdcff', '#e84838', '#ffd060', '#ffe95c']; C.forEach((c, i) => { const h = 18 + (i >> 1) * 11, side = i % 2, [x, y] = side ? q(.52 - h * .003, 0, h) : q(0, .52 - h * .003, h), on = (i + f) % 4; g.r(K, x - 2, y - 3, 5, 6); g.r(c, x - 1, y - 2, 3, 4); g.r('#ffffff', x - 1, y - 2, on ? 1 : 2, on ? 1 : 2); }); }, { frames: 4, light: '#b884ff' });
  add('biomes3', 'Cartello dei viandanti', 44, 52, 21, 45, (g, k) => {
    for (const [x, y, w] of [[13, 44, 7], [24, 45, 6], [18, 47, 7]]) { g.r(S[1], x, y - 3, w, 4); g.r(S[3], x, y - 4, w - 1, 2); } g.r(W[1], 19, 6, 4, 40); g.r(W[3], 19, 6, 1, 40); g.r(W[4], 19, 5, 4, 1);
    const sign = (x, y, w, dir, tilt, c, mark) => { const a = dir > 0 ? [[x, y], [x + w, y + tilt], [x + w + 4, y + tilt + 4], [x + w, y + tilt + 8], [x, y + 8]] : [[x, y], [x - w, y + tilt], [x - w - 4, y + tilt + 4], [x - w, y + tilt + 8], [x, y + 8]]; g.p(W[0], a.map(([i, j]) => [i, j + 1])); g.p(W[2], a); g.l(W[4], a.slice(0, 2)); const m = x + dir * w * .45; g.r(c, m, y + 2 + tilt / 2, 4, 4); g.r(mark, m + 1, y + 2 + tilt / 2, 2, 2); g.r(S[0], x - (dir > 0 ? -2 : 3), y + 3, 1, 1); };
    sign(16, 9, 18, 1, -3, '#4c7c34', '#a8d860'); sign(26, 18, 18, -1, -2, '#3c7cac', '#dff6fc'); sign(17, 28, 14, 1, 3, '#a8381c', '#ffd060'); });
  add('biomes6', 'Tenda da viaggio', 66, 52, 34, 36, (g, k) => {
    k.quad('#3a2c22', [[-1.4, -1.1, 0], [1.3, -1.1, 0], [1.3, 1.2, 0], [-1.4, 1.2, 0]]); const q = k.at;
    g.p('#6a5e4c', [q(-1.3, -1, 0), q(1.1, -1, 0), q(1.1, 0, 27), q(-1.3, 0, 27)]); g.p('#c4b694', [q(-1.3, 1, 0), q(1.1, 1, 0), q(1.1, 0, 27), q(-1.3, 0, 27)]); for (const u of [-.7, -.1, .5]) k.line('#9a8c70', [u, 1, 0], [u, 0, 27]); g.p('#8a3a2c', [q(-.5, 1, 0), q(-.15, 1, 0), q(-.15, 0, 27), q(-.5, 0, 27)]);
    g.p('#2a1c18', [q(1.1, -1, 0), q(1.1, 1, 0), q(1.1, 0, 27)]); g.p('#e4dabc', [q(1.1, 1, 0), q(1.1, .45, 0), q(1.1, 0, 27)]); g.p('#9a8c70', [q(1.1, -1, 0), q(1.1, -.5, 0), q(1.1, 0, 27)]); k.line(W[3], [1.14, 0, 0], [1.14, 0, 30], 2); k.line('#fff8e4', [-1.3, 0, 27], [1.1, 0, 27], 2); k.line('#d8b070', [-1.3, 1, 0], [-1.6, 1.4, 0]); k.line('#d8b070', [1.1, 0, 29], [1.9, 0, 0]);
    { const [x, y] = q(1.1, 1.75, 0); g.r('#3a2418', x - 5, y - 13, 12, 13); g.r('#845a38', x - 5, y - 13, 9, 12); g.r('#b0825a', x - 4, y - 12, 7, 5); g.r(B[3], x - 1, y - 8, 2, 2); g.r('#3c5a70', x - 7, y - 17, 15, 5); g.r('#6890a8', x - 7, y - 17, 13, 2); g.r('#3a2418', x - 4, y - 17, 1, 5); g.r('#3a2418', x + 3, y - 17, 1, 5); } });
  add('biomes9', 'Mappamondo d\'ottone', 36, 50, 18, 41, (g, k, f) => {
    for (const [u, v] of [[-.7, .5], [.6, .6], [.5, -.7]]) { k.line(W[1], [0, 0, 11], [u, v, 0], 3); k.line(W[3], [0, 0, 11], [u, v, 0]); } g.r(B[1], 16, 28, 5, 5); g.r(B[3], 16, 28, 2, 4);
    g.p('#1c4058', [[11, 8], [24, 8], [29, 13], [29, 22], [24, 27], [11, 27], [6, 22], [6, 13]]); g.p('#2c6c88', [[11, 9], [21, 9], [26, 13], [25, 20], [20, 25], [11, 25], [7, 21], [7, 13]]);
    const LAND = [[2, 2, 7, 4], [5, 6, 4, 4], [14, 4, 6, 5], [16, 9, 3, 4], [26, 3, 8, 4], [28, 8, 5, 5], [10, 13, 5, 3], [22, 14, 7, 2]]; for (const [a, b, w, h] of LAND) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const X = ((a + i - f * 4) % 36 + 36) % 36, Y = 9 + b + j, e = Y < 12 ? 12 - Y : Y > 22 ? Y - 22 : 0; if (X < 23 && X >= e && X < 23 - e) g.r(X < 12 ? '#98a848' : '#64803a', 7 + X, Y, 1, 1); }
    g.r('#86c2dc', 10, 11, 4, 1); g.r('#86c2dc', 9, 12, 1, 3); g.l(B[2], [[14, 4], [24, 5], [31, 11], [31, 23], [25, 30], [16, 31]], 2); g.l(B[4], [[14, 4], [24, 5], [31, 11]]); g.r(B[3], 13, 3, 3, 4); }, { frames: 9 });
  add('floor10', 'Pozzo', 52, 64, 26, 48, (g, k, f) => {
    box(k, 0, 0, 1.15, 1.15, 0, 12, S); for (const h of [4, 8]) { k.line(S[0], [-1.15, 1.15, h], [1.15, 1.15, h]); k.line(S[0], [1.15, -1.15, h], [1.15, 1.15, h]); } for (const [t, h] of [[-.6, 0], [.1, 0], [.7, 0], [-.2, 4], [.45, 4], [-.7, 8], [.1, 8], [.7, 8]]) { k.line(S[0], [t, 1.15, h], [t, 1.15, h + 4]); k.line(S[0], [1.15, -t, h], [1.15, -t, h + 4]); }
    k.quad(K, [[-.8, -.8, 12], [.8, -.8, 12], [.8, .8, 12], [-.8, .8, 12]]); k.quad(f ? '#2c8c84' : '#1f6c6c', [[-.35, -.2, 12], [.8, -.2, 12], [.8, .8, 12], [-.35, .8, 12]]); k.quad(f ? '#9ff0e0' : '#5cc8b8', [[.15, .2, 12], [.7, .2, 12], [.7, .7, 12], [.15, .7, 12]]);
    for (const u of [-1, 1]) { k.line(W[1], [u, 0, 12], [u, 0, 37], 3); k.line(W[3], [u, 0, 12], [u, 0, 37]); } k.line(W[2], [-1, 0, 29], [1, 0, 29], 3); k.line('#d8b070', [-.2, 0, 31], [.3, 0, 31], 3); { const [x, y] = k.at(.05, 0, 28); g.r('#d8b070', x, y, 1, 7); g.r(W[1], x - 3, y + 7, 7, 6); g.r(W[3], x - 3, y + 7, 3, 6); g.r(S[3], x - 3, y + 8, 7, 1); }
    k.quad('#9a5236', [[-1.35, .95, 31], [1.35, .95, 31], [1.35, 0, 42], [-1.35, 0, 42]]); for (const q of [.35, .68]) k.line('#6a3424', [-1.35, .95 * q, 42 - 11 * q], [1.35, .95 * q, 42 - 11 * q]); k.line('#c87a50', [-1.35, 0, 42], [1.35, 0, 42], 2); }, { frames: 2, light: '#5cc8b8' });
  add('floor25', 'Lanterna eterna', 34, 62, 17, 53, (g, k, f) => {
    box(k, 0, 0, .8, .8, 0, 4, S); g.r('#1c1a26', 15, 14, 4, 36); g.r('#5c5a68', 15, 14, 1, 36); for (const y of [22, 34, 44]) g.r('#3e3c48', 14, y, 6, 2); g.r('#1c1a26', 9, 31, 16, 1);
    g.p('#26242c', [[7, 9], [17, 3], [27, 9]]); g.l(S[3], [[7, 9], [17, 3]]); g.r(S[3], 16, 0, 2, 4); g.r('#26242c', 8, 9, 18, 2); g.r('#0c2c50', 9, 11, 16, 14); g.r('#1c5c94', 10, 12, 14, 12); const s = [0, 1, 0, -1][f]; g.p('#3c9ce0', [[12, 24], [11, 18], [15 + s, 14], [17 + s, 11], [19, 16], [22, 19], [21, 24]]); g.p('#9fe4ff', [[14, 24], [14, 19], [17 + s, 15], [19, 20], [19, 24]]); g.r('#ffffff', 16, 20, 2, 4); for (const x of [8, 25]) g.r('#26242c', x, 10, 1, 16); g.r('#3e3c48', 13, 11, 1, 14); g.r('#3e3c48', 20, 11, 1, 14); g.r('#26242c', 8, 25, 18, 3); g.r(S[3], 8, 25, 15, 1); }, { frames: 4, light: '#58b8ff' });
  add('gather', 'Carriola fiorita', 54, 44, 25, 33, (g, k) => {
    k.line(W[1], [-.9, -.55, 8], [-2, -.55, 12], 2); k.line(W[3], [-.9, .6, 8], [-2, .6, 12], 2); for (const v of [-.45, .5]) k.line(W[1], [-.6, v, 0], [-.6, v, 7], 2);
    { const [x, y] = k.at(1.35, 0, 0); g.p(W[0], [[x - 2, y - 11], [x + 3, y - 10], [x + 5, y - 5], [x + 3, y], [x - 1, y + 1], [x - 4, y - 4]]); g.p(W[3], [[x - 1, y - 9], [x + 2, y - 8], [x + 3, y - 5], [x + 1, y - 2], [x - 1, y - 2], [x - 2, y - 5]]); g.r(S[3], x, y - 6, 2, 2); }
    const q = k.at; g.p(W[1], [q(1, -.75, 16), q(1, .75, 16), q(.75, .5, 5), q(.75, -.5, 5)]); g.p(W[2], [q(-1, .75, 16), q(1, .75, 16), q(.75, .5, 5), q(-.8, .5, 5)]); k.line(W[0], [-.9, .62, 10], [.88, .62, 10]); k.quad('#2e2018', [[-1, -.75, 16], [1, -.75, 16], [1, .75, 16], [-1, .75, 16]]); k.line(W[4], [-1, .75, 16], [1, .75, 16]); k.line(W[3], [1, -.75, 16], [1, .75, 16]);
    const F = [['#e84858', '#ffc0b0'], ['#f4c83c', '#fff6c0'], ['#a878f0', '#f0e0ff'], ['#f4f0e4', '#ffd060'], ['#58a8e8', '#dff6fc']]; let i = 0; for (const v of [-.5, 0, .5]) for (const u of [-.75, -.25, .25, .75]) { const [x, y] = q(u, v, 16), h = 4 + WILD.rnd(i, 7) * 6 | 0, [a, b] = F[i % 5]; g.r('#2e4a20', x - 2, y - 3, 6, 4); g.r('#64803a', x - 2, y - 4, 3, 2); g.r('#4c6630', x, y - h, 1, h); g.r(a, x - 1, y - h - 2, 3, 3); g.r(a, x - 2, y - h - 1, 5, 1); g.r(b, x, y - h - 1, 1, 1); i++; } });
  add('bench', 'Gufo a molla', 32, 44, 16, 36, (g, k, f) => {
    box(k, 0, 0, .75, .75, 0, 4, W); for (const y of [30, 28]) { g.l(B[1], [[13, y + 1], [19, y]], 2); g.l(B[3], [[13, y], [18, y]]); }
    g.p(W[1], [[10, 13], [22, 13], [24, 20], [22, 27], [18, 29], [13, 29], [9, 26], [8, 20]]); g.p(W[2], [[10, 13], [17, 13], [17, 28], [13, 28], [10, 25], [9, 20]]); g.p(B[2], [[12, 16], [20, 16], [20, 24], [16, 27], [12, 24]]); for (const y of [18, 21, 24]) for (let x = 13 + y % 2; x < 20; x += 2) g.r(B[1], x, y, 1, 1); g.p(W[0], [[8, 15], [11, 15], [11, 25], [8, 23]]); g.p(W[0], [[21, 15], [24, 15], [24, 23], [21, 25]]); g.l(W[3], [[8, 15], [8, 22]]);
    g.r(B[1], 25, 18, 4, 2); g.r(B[2], 28, 15, 2, 3); g.r(B[2], 28, 20, 2, 3); const d = [0, 2, 0, -2][f]; g.p(W[2], [[8, 2], [12, 5], [20, 5], [24, 2], [24, 11], [21, 14], [11, 14], [8, 11]]); g.p(W[3], [[8, 2], [12, 5], [16, 5], [16, 7], [9, 8]]); for (const x of [10 + d, 17 + d]) { g.r(B[1], x, 6, 6, 6); g.r(B[3], x, 6, 5, 5); g.r('#2c6c88', x + 1, 7, 4, 4); g.r(K, x + 2, 8, 2, 2); g.r('#ffffff', x + 1, 7, 1, 1); } g.p(B[3], [[15 + d, 10], [18 + d, 10], [16.5 + d, 14]]); }, { frames: 4, slow: true });
  add('rich', 'Mimic addormentato', 50, 42, 24, 30, (g, k, f) => {
    for (let i = 0; i < 60; i++) { const a = WILD.rnd(i, 1) * 6.28, d = 1.15 + WILD.rnd(i, 2) * .55, [x, y] = k.at(Math.cos(a) * d, Math.sin(a) * d * .9, WILD.rnd(i, 3) * 3); g.r(B[1], x - 1, y, 4, 2); g.r(B[3], x - 1, y - 1, 3, 1); if (i % 7 === 0) g.r(B[4], x, y - 1, 1, 1); }
    box(k, 0, 0, 1, .75, 0, 10, W); for (const u of [-.7, .7]) k.quad(B[1], [[u - .1, .75, 0], [u + .1, .75, 0], [u + .1, .75, 10], [u - .1, .75, 10]]); const o = f; k.quad('#4a1418', [[-1, .75, 10], [1, .75, 10], [1, .75, 12 + o], [-1, .75, 12 + o]]); k.quad('#2a0c10', [[1, -.75, 10], [1, .75, 10], [1, .75, 12 + o], [1, -.75, 12 + o]]);
    k.box(-1, -.75, 1, .75, 12 + o, 17 + o, W[3], W[2], W[1]); k.quad(W[4], [[-.85, -.45, 19 + o], [.85, -.45, 19 + o], [.85, .35, 19 + o], [-.85, .35, 19 + o]]); k.line(B[3], [-1, .75, 17 + o], [1, .75, 17 + o]); for (const u of [-.7, .7]) k.quad(B[2], [[u - .1, .75, 12 + o], [u + .1, .75, 12 + o], [u + .1, .75, 17 + o], [u - .1, .75, 17 + o]]);
    for (let u = -.85; u < 1; u += .28) { const [x, y] = k.at(u, .75, 12 + o); g.r(N[3], x, y, 2, 2); g.r(N[4], x, y, 1, 3); } for (const u of [-.35, .35]) { const [x, y] = k.at(u, .76, 15 + o); g.r(K, x - 2, y, 2, 1); g.r(K, x, y + 1, 2, 1); } { const [x, y] = k.at(.1, .8, 10); g.p('#b84858', [[x - 3, y], [x + 4, y + 2], [x + 4, y + 9], [x, y + 9], [x - 2, y + 5]]); g.r('#e88090', x - 1, y + 2, 2, 5); }
    if (f) { g.r('#dfe8f0', 36, 6, 5, 1); g.r('#dfe8f0', 39, 7, 1, 1); g.r('#dfe8f0', 38, 8, 1, 1); g.r('#dfe8f0', 36, 9, 5, 1); } else { g.r('#dfe8f0', 41, 1, 4, 1); g.r('#dfe8f0', 43, 2, 1, 1); g.r('#dfe8f0', 42, 3, 1, 1); g.r('#dfe8f0', 41, 4, 4, 1); } }, { frames: 2, slow: true });
}
// k: the same drawing on a smaller sheet. Shapes are drawn again, not shrunk, so a pixel stays as big as the others
const smallPen = (g, k) => k === 1 ? g : { r: (c, x, y, w = 1, h = 1) => { const X = Math.round(x * k), Y = Math.round(y * k); g.r(c, X, Y, Math.max(1, Math.round((x + w) * k) - X), Math.max(1, Math.round((y + h) * k) - Y)); },
  p: (c, pts) => g.p(c, pts.map(([x, y]) => [x * k, y * k])), l: (c, pts, w = 1) => g.l(c, pts.map(([x, y]) => [x * k, y * k]), Math.max(1, Math.round(w * k))), e: (c, x, y, a, b) => g.e(c, x * k, y * k, a * k, b * k) };
const TROPHY_K = { guardian: .85, guardians: .85, biomes9: .68, floor10: .85, floor25: .85, gather: .8, bench: .66, rich: .72, biomes6: .9 };
for (const id in TROPHIES) { const o = TROPHIES[id], k = TROPHY_K[id] || 1; Object.assign(o, { k, w: Math.ceil(o.w * k), h: Math.ceil(o.h * k), x: o.x * k, y: o.y * k }); }
const trophySprite = (id, f = 0) => sprite(`trophy:${id}:${f}`, () => { const o = TROPHIES[id], k = o.k; return WILD.aged(paint(o.w, o.h, b => { const g = smallPen(b, k); o.draw(g, { g, ...isoKit(g, o.x / k, o.y / k) }, f); }), { moss: 0, grain: .6, cool: .1 }); });
// not won yet: only its shape
const trophyShade = id => sprite('trophy:dark:' + id, () => { const a = trophySprite(id), c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const x = c.getContext('2d'); x.drawImage(a, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#0a070c'; x.fillRect(0, 0, c.width, c.height); return c; });

// ---------- Where they stand ----------
// each has its own place, grouped by what it tells of; nothing closes a path; r is half of the ground it takes
const TROPHY_AT = {
  // the hunt, below the storehouse
  hundred: [14.9, 32.1, 1], first: [16.6, 30.4, .5], thousand: [18.6, 29.2, .9],
  // work and trade, between the bench and Miriel
  bench: [11.2, 28.3, .5], gather: [13.7, 27.3, .85], rich: [15.7, 22.9, .75],
  // the fallen guardians, beside the way down
  guardians: [27.9, 10.7, 1.05], guardian: [29.8, 15.2, .95],
  // the journeys
  biomes3: [27, 24.2, .35], biomes6: [28.4, 22.2, 1.1], biomes9: [30.6, 20.9, .45],
  // the deep
  floor10: [22.2, 28, 1], floor25: [23.6, 26, .65],
};
// what is standing in the camp one is in: a guest sees the host's
const trophiesOut = () => NET.home ? NET.hostThings || {} : G.self.campThings || (G.self.campThings = {});
const trophyPaid = id => TROPHIES[id] && achieved(id, G.self);
function placeTrophies(z) {
  z.decor = z.decor.filter(d => d.type !== 'trophy'); z.blocks = z.blocks.filter(b => !b.trophy);
  for (const id in TROPHY_AT) if (trophiesOut()[id]) {
    const [x, y, r] = TROPHY_AT[id], b = [x - r, y - r, x + r, y + r]; b.trophy = id;
    z.decor.push({ type: 'trophy', id, x, y }); z.blocks.push(b);
  }
  return z;
}
function drawTrophy(d) {
  const o = TROPHIES[d.id], [sx, sy] = scr(d.x, d.y), t = d.born === undefined ? 1 : clamp((G.t - d.born) / .35, 0, 1), f = Math.floor(G.t * (o.slow ? 1.1 : o.frames === 9 ? 3 : 6)) % o.frames;
  shadow(d.x, d.y, TROPHY_AT[d.id][2] * .9); if (o.light) glow(d.x, d.y, 30, 3.2 * flicker(4), o.light, .22, .7);
  const img = trophySprite(d.id, f), draw = () => blitScenery(img, sx + (o.w / 2 - o.x) * U, sy, d.x + d.y, { lift: o.h - o.y + 1 });
  if (t < 1) squashed(sx, sy, 1 + (1 - t) * .25, t * (1 + Math.sin(t * 3.14) * .2), draw); else draw();
}
function toggleTrophy(id) {
  const out = trophiesOut(), z = G.zone, p = G.p; if (!trophyPaid(id)) return;
  if (out[id]) delete out[id]; else out[id] = true;
  placeTrophies(z); const d = z.decor.find(d => d.id === id); if (d) { d.born = G.t; burst(d.x, d.y, '#e8dcb8', 14); }
  // standing right where it lands, the hero is set beside it
  if (d && inBlock(z, p.x, p.y, .4)) { const [x, y, r] = TROPHY_AT[id]; for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const X = x + a * (r + .6), Y = y + b * (r + .6); if (!inBlock(z, X, Y, .4) && walkable(X, Y)) { p.x = X; p.y = Y; break; } } }
  sfx(d ? 'loot' : 'ok'); save();
}
function showTrophies(at) {
  const mine = Object.keys(TROPHIES).filter(trophyPaid), out = trophiesOut();
  screen(`<h2>Decorazioni</h2><div class="menu things">${mine.map(id => `<button data-thing="${id}" class="thing"><i>${out[id] ? '✓' : ''}</i>${TROPHIES[id].name}</button>`).join('')}<button id="back">Indietro</button></div>`);
  $('back').onclick = useFire;
  $('screen').querySelectorAll('[data-thing]').forEach(b => b.onclick = () => { toggleTrophy(b.dataset.thing); showTrophies(b.dataset.thing); });
  if (at) $('screen').querySelector(`[data-thing="${at}"]`)?.focus();
}
