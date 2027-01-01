'use strict';
// The creatures that live in one biome only, in the same hand as the others (see CLAY in beasts.js).
// Who is at home everywhere is in data.js.
{
  const { M, clay, hang, N } = CLAY;
  const walk = q => q.step === 1 ? [2, -1, 1, 0] : q.step === 2 ? [-1, 2, 0, 1] : [0, 0, 0, 0];
  const NATIVES = {
    // the wood: a knot of roots that got up, thorns for fingers, a wren's nest of leaves on top
    bramble: [48, 38, (g, q, back) => {
      const X = 21, b = q.f, [fa, fb, ua, ub] = walk(q), lean = q.hit ? 3 : q.wind ? -2 : 0;
      const thorns = (pts, n) => { for (let i = 1; i < pts.length; i++) for (let k = 0; k < n; k++) { const t = k / n, x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t; g.px(M.bone.p[2], x + (k % 2 ? 2 : -2), y - 1, 1, 2); } };
      for (const [x, f, u, v] of [[X - 4, fa, ua, .04], [X + 1, 0, 0, -.2], [X + 5, fb, ub, -.06]]) { g.limb(M.bark, [[X + (x - X) * .5, 25], [x + f * .5, 30], [x + f, 35 - u]], 2.6, 1.3, { v }); g.limb(M.bark, [[x + f, 34 - u], [x + f + (x < X ? -4 : 4), 36 - u]], 1.3, .6, { v }); }
      const arm = (pts, v) => { g.limb(M.bark, pts, 2.1, 1, { v }); thorns(pts, 3); const [x, y] = pts[pts.length - 1]; for (const d of [-2, 0, 2]) g.line(M.bark.p[3], [[x, y], [x + 3, y + d]]); };
      arm(q.wind ? [[X - 6, 17], [X - 12, 10], [X - 8, 3]] : [[X - 6, 17 + b], [X - 12, 22 + b], [X - 11, 29 + b]], .06);
      g.slab(M.bark, [[X - 6 + lean, 13 + b], [X + 6 + lean, 12 + b], [X + 8, 21 + b], [X + 5, 28], [X - 5, 28], [X - 8, 21 + b]], { rag: 1.4, v: .06 });
      for (const x of [-4, 1, 5]) g.line(M.bark.p[0], [[X + x + lean, 16 + b], [X + x * .8 + 1, 21 + b], [X + x * .7, 27]]);
      g.blob(M.moss, X - 5 + lean, 14 + b, 5, 2.8); g.blob(M.moss, X + 6 + lean, 14 + b, 4.4, 2.6, { v: -.1 });
      g.blob(M.leaf, X - 4 + lean, 7 + b, 7, 5, { v: .05 }); g.blob(M.leaf, X + 5 + lean, 7 + b, 6.4, 5, { v: -.06 }); g.blob(M.leaf, X + lean, 4 + b, 6, 4, { v: .1 });
      if (!back) { g.slab(M.soot, [[X - 2 + lean, 10 + b], [X + 8 + lean, 10 + b], [X + 7 + lean, 17 + b], [X + 1 + lean, 18 + b]], { v: -.7, rag: 1 }); for (const x of [1, 4, 6]) g.slab(M.bone, [[X + x - .8 + lean, 15 + b], [X + x + .9 + lean, 15 + b], [X + x + lean, 18 + b]], { v: -.05 }); g.glow(() => { for (const x of [0, 5]) { g.px('#5a8a1c', X + x + lean, 12 + b, 2, 2); g.px('#dcf870', X + x + lean, 12 + b); } }); }
      for (const [x, y] of [[-7, 5], [2, 2], [8, 8]]) { g.px('#a02c22', X + x + lean, y + b, 2, 2); g.px('#e8685a', X + x + lean, y + b); }
      arm(q.wind ? [[X + 6, 16], [X + 13, 9], [X + 12, 2]] : q.hit ? [[X + 7, 17], [X + 13, 18], [X + 20, 20]] : [[X + 6, 17 + b], [X + 13, 20 + b], [X + 14, 27 + b]], -.02);
      if (q.step) g.fringe(M.moss, X - 6, X + 6, 27, 3, q.step);
    }],
    // the forge: a suit of armour that was never collected, and what kept it warm is still inside
    cinder: [50, 38, (g, q, back) => {
      const X = 20, b = q.f, [fa, fb, ua, ub] = walk(q), lean = q.hit ? 2 : q.wind ? -1 : 0, [hx, hy, a] = q.wind ? [X + 12, 17, -1.7] : q.hit ? [X + 13, 22, .3] : [X + 11, 23 + b, -1.1];
      const maul = () => { const P = hang(hx, hy, a); g.line('#1e140e', [P(-6, 1), P(12, 1)], 2); g.line('#86623e', [P(-6, 0), P(11, 0)]); g.slab(M.iron, [P(8, -5), P(15, -5), P(15, 5), P(8, 5)], { v: .05 }); g.line(M.iron.p[4], [P(8, -5), P(15, -5)]); g.glow(() => { for (const v of [-2, 0, 2]) g.px(v ? '#e0561a' : '#ffc24a', ...P(14, v)); }); };
      if (back || q.wind) maul();
      for (const [x, f, u] of [[X - 4, fa, ua], [X + 4, fb, ub]]) { g.limb(M.iron, [[x, 25], [x + f * .5, 29], [x + f, 33 - u]], 2.8, 2.4, { v: -.05 }); g.px('#0c0808', x + f * .5 - 2, 29, 5, 1); g.slab(M.iron, [[x + f - 3, 33 - u], [x + f + 3, 33 - u], [x + f + 5, 36 - u], [x + f - 3, 36 - u]], { v: .05 }); g.glow(() => g.px('#d84a12', x + f * .5 - 1, 29, 3, 1)); }
      g.limb(M.iron, [[X - 7, 15 + b], [X - 10, 20 + b], [X - 8, 25 + b]], 2.6, 2.2, { v: -.02 }); g.blob(M.iron, X - 8, 26 + b, 2.4, 2.4, { v: .05 });
      g.slab(M.iron, [[X - 8 + lean, 13 + b], [X + 8 + lean, 13 + b], [X + 7, 22 + b], [X + 5, 26], [X - 5, 26], [X - 7, 22 + b]], { v: .04 }); g.px('#0c0808', X - 7, 24, 15, 2); g.slab(M.rust, [[X - 6, 26], [X + 6, 26], [X + 7, 30], [X + 2, 29], [X - 2, 31], [X - 7, 29]], { rag: .8 });
      if (!back) { // the breastplate is split, and there is fire behind it
        g.px('#0c0808', X - 2 + lean, 14 + b, 6, 9); g.glow(() => { for (let y = 0; y < 9; y++) for (let x = 0; x < 6; x++) { const n = N(x * 1.3 + q.f, y * .9 + q.step * 2, 5) + y * .035; if (Math.abs(x - 2.5) < 3.2 - y * .12) g.px(n > .72 ? '#fff0b0' : n > .55 ? '#ffb43c' : n > .38 ? '#ec6a1c' : '#8a260c', X - 2 + lean + x, 14 + b + y); } for (const y of [1, 4, 7]) g.px(M.iron.p[2], X - 2 + lean, 14 + b + y, 6, 1); });
      } else for (const y of [16, 19, 22]) g.px(M.iron.p[0], X - 6 + lean, y + b, 13, 1);
      for (const d of [-1, 1]) { g.blob(M.iron, X + d * 8 + lean, 13 + b, 4.6, 3.8, { v: d < 0 ? .1 : -.04 }); g.slab(M.rust, [[X + d * 8 - 1 + lean, 10 + b], [X + d * 8 + 2 + lean, 10 + b], [X + d * 10 + lean, 6 + b]]); g.px(M.iron.p[4], X + d * 8 - 2 + lean, 11 + b, 2, 1); }
      g.slab(M.iron, [[X - 5 + lean, 2 + b], [X + 1 + lean, b], [X + 7 + lean, 3 + b], [X + 7 + lean, 10 + b], [X + 3 + lean, 12 + b], [X - 4 + lean, 11 + b]], { v: .1 }); g.slab(M.rust, [[X + lean, -1 + b], [X + 3 + lean, -1 + b], [X + 3 + lean, 5 + b], [X + lean, 5 + b]], { v: .08 });
      if (!back) { g.px('#0c0808', X - 1 + lean, 5 + b, 8, 3); g.px('#0c0808', X + 3 + lean, 8 + b, 1, 3); g.glow(() => { g.px('#ff8a2c', X + lean, 6 + b, 2, 1); g.px('#ff8a2c', X + 4 + lean, 6 + b, 2, 1); g.px('#fff0b0', X + 1 + lean, 6 + b); g.px('#fff0b0', X + 5 + lean, 6 + b); }); }
      g.glow(() => g.flame(X - 2 + lean, -1 + b, 1.6, undefined, q.f + q.step * 2));
      if (!back && !q.wind) maul();
      g.limb(M.iron, [[X + 8, 15 + b], [(X + 8 + hx) / 2 + 1, (15 + hy) / 2 + 2], [hx, hy]], 2.7, 2.1, { v: .04 }); g.blob(M.iron, hx, hy, 2.4, 2.4, { v: .1, rag: 0 });
    }],
    // the ice: one who was crossing the lake the night it froze, and has not stopped walking
    rime: [38, 40, (g, q, back) => {
      const X = 15, b = q.f, sw = q.step === 1 ? -1 : q.step === 2 ? 1 : 0, [hx, hy, big] = q.wind ? [X + 12, 9, 1.5] : q.hit ? [X + 16, 20, 1] : [X + 12, 21 + b, 0];
      const coat = { ...M.cloud, p: ['#14233a', '#26405e', '#416486', '#6c93b2', '#a8cade'] };
      for (const [x, y, l] of [[-7, 13, 9], [-3, 11, 12], [1, 11, 8]]) g.slab(M.ice, [[X + x - 1.6, y + 3 + b], [X + x - 4, y - l + 3 + b], [X + x + 1.8, y + 3 + b]], { v: .12 });
      g.slab(coat, [[X - 5, 16], [X + 6, 16], [X + 8, 26], [X + 9 + sw, 37], [X + 4 + sw, 36], [X + 1 + sw, 38], [X - 4 + sw, 36], [X - 9 + sw, 37], [X - 7, 26]], { rag: .6 });
      for (const x of [-4, 0, 5]) g.line(coat.p[0], [[X + x, 24], [X + x * 1.3 + sw, 35]]); for (let i = 0; i < 7; i++) g.slab(M.ice, [[X - 8 + i * 2.7 + sw, 35], [X - 6.2 + i * 2.7 + sw, 35], [X - 7 + i * 2.7 + sw, 38 + i % 2]], { v: .15 });
      g.limb(coat, [[X - 6, 17 + b], [X - 9, 22 + b], [X - 6, 27 + b]], 2.7, 2.1); g.px(M.pale.p[3], X - 7, 28 + b, 3, 2);
      g.blob(M.linen, X + .5, 15.5 + b, 8, 4.4, { rag: .5, v: .1 }); g.blob(coat, X + 1, 9.5 + b, 6, 6.4); g.slab(M.ice, [[X - 4, 4 + b], [X + 1, 2 + b], [X + 6, 5 + b], [X + 3, 7 + b], [X - 2, 7 + b]], { v: .18, rag: .8 });
      if (!back) { g.slab(M.soot, [[X - 1, 6 + b], [X + 6, 6 + b], [X + 7, 13 + b], [X, 14 + b]], { v: -.6 }); g.slab(M.pale, [[X, 7 + b], [X + 6, 7 + b], [X + 6, 11 + b], [X + 4, 13 + b], [X + 1, 13 + b]], { v: -.05 }); g.px('#0a1420', X + 1, 9 + b, 2, 2); g.px('#0a1420', X + 4, 9 + b, 2, 2); g.px('#1c3a52', X + 2, 12 + b, 3, 1); g.slab(M.ice, [[X + 1, 13 + b], [X + 6, 13 + b], [X + 4, 19 + b], [X + 3, 16 + b]], { v: .2 }); g.glow(() => { g.px('#a8f0ff', X + 2, 9 + b); g.px('#a8f0ff', X + 5, 9 + b); }); }
      // a lantern with no flame in it, only cold
      g.limb(coat, [[X + 6, 17 + b], [(X + 6 + hx) / 2, (17 + hy) / 2 + 2], [hx - 1, hy]], 2.5, 2.3, { v: .05 }); g.px(M.pale.p[3], hx - 1, hy - 1, 3, 2);
      const ly = hy + (q.wind ? -7 : 2); g.px(M.iron.p[1], hx, ly, 1, 2); g.slab(M.iron, [[hx - 2, ly + 1], [hx + 3, ly + 1], [hx + 4, ly + 3], [hx - 3, ly + 3]]); g.px('#12304e', hx - 2, ly + 3, 6, 5); g.px(M.iron.p[2], hx - 3, ly + 8, 7, 1);
      g.glow(() => { g.px('#7fd8f4', hx - 1, ly + 3, 4, 5); g.px('#e8fcff', hx, ly + 4, 2, 3); if (big) for (const [x, y] of [[-4, 2], [5, 1], [-3, 9], [6, 8], [1, -2]]) g.px('#c8f4ff', hx + x * big, ly + y * big, 1, 2); });
    }],
    // the cages: he kept the keys, and when the masters left he stayed on the wrong side of the bars
    warden: [52, 38, (g, q, back) => {
      const X = 21, b = q.f, [fa, fb, ua, ub] = walk(q), lean = q.hit ? 3 : q.wind ? -2 : 0;
      for (const [x, f, u] of [[X - 4, fa, ua], [X + 4, fb, ub]]) { g.limb(M.soot, [[x, 25], [x + f * .5, 29], [x + f, 33 - u]], 2.8, 2.2); g.slab(M.leather, [[x + f - 3, 32 - u], [x + f + 3, 32 - u], [x + f + 5, 36 - u], [x + f - 3, 36 - u]], { v: -.08 }); }
      const hand = q.wind ? [X + 10, 7] : q.hit ? [X + 17, 20] : [X + 12, 24 + b];
      // the chain and its hook
      const chain = () => { const [x, y] = hand, end = q.wind ? [x - 22, y] : q.hit ? [x + 7, y + 2] : [x + 3, y + 8], pts = [[x, y], [(x + end[0]) / 2, (y + end[1]) / 2 + (q.hit ? 1 : 3)], end]; for (let i = 0; i <= 8; i++) { const t = i / 8, px = (1 - t) ** 2 * x + 2 * t * (1 - t) * pts[1][0] + t * t * end[0], py = (1 - t) ** 2 * y + 2 * t * (1 - t) * pts[1][1] + t * t * end[1]; g.px(i % 2 ? M.iron.p[3] : M.iron.p[1], px, py, 2, 1); } const [ex, ey] = end, d = q.wind ? -1 : 1; g.line(M.steel.p[1], [[ex, ey], [ex + 3 * d, ey + 1], [ex + 4 * d, ey + 4], [ex + 1 * d, ey + 5], [ex - 1 * d, ey + 3]], 2); g.px(M.steel.p[4], ex + 3 * d, ey + 1, 1, 2); g.px('#8a1c16', ex + d, ey + 5, 2, 1); };
      if (q.wind || back) chain();
      g.limb(M.flesh, [[X - 7, 15 + b], [X - 11, 20 + b], [X - 9, 26 + b]], 3, 2.2, { v: -.03 }); g.slab(M.iron, [[X - 12, 22 + b], [X - 7, 22 + b], [X - 7, 25 + b], [X - 12, 25 + b]]);
      g.px(M.brass.p[3], X - 11, 28 + b, 4, 1); for (const [x, l] of [[-12, 4], [-10, 5], [-8, 3]]) { g.px(M.brass.p[3], X + x, 29 + b, 1, l); g.px(M.brass.p[1], X + x + 1, 28 + l + b); } // the ring of keys
      g.blob(M.flesh, X + lean * .5, 19 + b, 9, 7.6, { v: .04 }); g.slab(M.leather, [[X - 7 + lean, 13 + b], [X + 7 + lean, 13 + b], [X + 9, 24], [X + 7, 32], [X + 3, 30], [X - 1, 33], [X - 5, 30], [X - 9, 31], [X - 9, 24]], { rag: .8, v: .04 }); g.px('#120c0a', X - 9, 24, 19, 2); g.slab(M.iron, [[X - 1, 23], [X + 4, 23], [X + 4, 27], [X - 1, 27]], { v: .1 });
      for (const [x, y, w] of [[-4, 27, 3], [3, 29, 3], [1, 18, 2]]) g.blob(M.red, X + x + lean * .3, y, w, 1.6, { v: -.16 }); g.line(M.leather.p[0], [[X - 6 + lean, 14 + b], [X + 6, 23 + b]]);
      g.blob(M.red, X + 1 + lean, 8 + b, 6, 6.4, { v: -.06 }); g.slab(M.red, [[X - 6 + lean, 10 + b], [X + 8 + lean, 10 + b], [X + 9 + lean, 15 + b], [X + 1 + lean, 17 + b], [X - 8 + lean, 15 + b]], { rag: .7 }); g.slab(M.red, [[X - 2 + lean, 3 + b], [X + 3 + lean, 3 + b], [X - 3 + lean, -1 + b]]);
      if (!back) { g.px('#0c0606', X + 1 + lean, 7 + b, 2, 2); g.px('#0c0606', X + 5 + lean, 7 + b, 2, 2); for (const y of [11, 13]) for (const x of [1, 3, 5]) g.px('#1a0808', X + x + lean, y + b); g.glow(() => { g.px('#ffe08a', X + 2 + lean, 8 + b); g.px('#ffe08a', X + 5 + lean, 8 + b); }); } else g.line(M.red.p[0], [[X + 1 + lean, 3 + b], [X + 1 + lean, 15 + b]]);
      if (!q.wind && !back) chain();
      g.limb(M.flesh, [[X + 7, 15 + b], [(X + 8 + hand[0]) / 2 + 1, (15 + hand[1]) / 2 + 1], hand], 3, 2.1, { v: .03 }); g.blob(M.flesh, hand[0], hand[1], 2.2, 2.1, { rag: 0, v: .08 });
    }],
    // the volcano: a lizard with cooled stone for a back; the cracks tell how angry it is
    salamander: [52, 26, (g, q) => {
      const b = q.f * .5, r = q.run, low = q.wind ? 2 : 0, fly = q.hit ? 3 : 0, y = 15 + b + low * .5 - fly, k = r < 0 ? 0 : r % 2 ? 1 : -1, hot = q.wind || q.hit;
      const belly = { ...M.flesh, p: ['#3a1408', '#7a2c10', '#b84c18', '#e07c2c', '#ffb454'] };
      const leg = (x, d, dark) => { g.limb(dark ? M.soot : M.rock, [[x, y + 1], [x + (d > 0 ? 3 : -3), y + 3 - (fly ? 1 : 0)], [x + (d > 0 ? 4 : -4) + k * (dark ? -1.6 : 1.6), 23 - fly]], 1.9, 1.1, { v: dark ? -.1 : .1 }); g.px(dark ? M.rock.p[1] : M.rock.p[4], x + (d > 0 ? 3 : -5) + k * (dark ? -1.6 : 1.6), 23 - fly, 4, 1); };
      leg(15, -1, true); leg(29, 1, true);
      const t = q.step ? Math.sin(r * 1.57) * 2 : 0; g.limb(M.rock, [[13, y], [7, y + 1 + t], [3, y - 2 - t], [1, y - 7 + t * .5]], 3.4, .9); 
      g.limb(M.rock, [[12, y], [21, y - 1], [30, y]], 4.2, 4.6, { v: .04 }); g.limb(belly, [[13, y + 3], [21, y + 3], [31, y + 3]], 1.6, 1.8, { v: -.05 });
      for (let i = 0; i < 7; i++) { const x = 9 + i * 3.4, h = 4 + (i % 2) * 2; g.slab(M.rock, [[x - 1.8, y - 3], [x - 2, y - 3 - h], [x + 2, y - 3]], { v: .2 }); }
      leg(14, -1); leg(30, 1);
      const hx = 35 + fly * .6, hy = y - 1 - low; g.blob(M.rock, hx, hy, 4.6, 4, { v: .08 }); g.slab(M.rock, [[hx, hy - 3], [hx + 8, hy - 1], [hx + 9, hy + 1], [hx, hy + 2]], { v: .1, rag: .3 }); g.slab(belly, hot ? [[hx, hy + 3], [hx + 7, hy + 5], [hx + 5, hy + 7], [hx - 1, hy + 5]] : [[hx, hy + 1.6], [hx + 8, hy + 1.6], [hx + 6, hy + 4], [hx, hy + 4]], { rag: 0 }); for (const x of [3, 5, 7]) g.px('#f2ead0', hx + x, hy + 2);
      for (const d of [-1, 2]) g.slab(M.rock, [[hx + d - 1, hy - 3], [hx + d - 5, hy - 7], [hx + d + 1.4, hy - 3]], { v: .1 });
      g.glow(() => { const c = hot ? ['#ff9a2c', '#fff0b0'] : ['#c83c0e', '#ff9a3c']; for (const [pts, u] of [[[[11, 0], [14, -2], [16, 1]], 0], [[[18, -3], [20, 0], [19, 2]], 1], [[[24, -1], [27, -3], [28, 1]], 2]]) { g.line(c[0], pts.map(([x, v]) => [x, y + v])); g.px(c[1], pts[1][0], y + pts[1][1]); } g.px('#ffe08a', hx + 2, hy - 1, 2, 1); g.px('#ffffff', hx + 3, hy - 1); if (hot) g.flame(hx + 9, hy + 2, 2, undefined, q.hit ? 3 : 1); g.flame(1, y - 8 + t * .5, 1.5, undefined, q.f + r); });
    }],
    // the peak: half a storm crow, half something that used to sing from the rigging
    harpy: [54, 42, (g, q) => {
      const X = 27, b = q.f * 2, flap = q.wind ? -1 : q.hit ? 1 : q.step === 1 ? -.7 : q.step === 2 ? .8 : q.f ? .3 : -.2, Y = b - 1, feather = { ...M.plume, p: ['#0e1224', '#1e2748', '#344472', '#5a74a4', '#9cb8dc'] };
      const wing = (d, v) => { const up = flap * 9, tip = [X + d * 20, 15 + up + Y]; g.limb(feather, [[X + d * 4, 14 + Y], [X + d * 11, 9 + up * .5 + Y], tip], 2.8, 1.4, { v: v + .1 }); for (let i = 0; i < 6; i++) { const t = i / 5, x = X + d * (6 + 14 * t), y = 12 + up * (.25 + t * .75) + Y, l = 11 - Math.abs(t - .55) * 7; g.slab(feather, [[x - 1.9, y - 1], [x + 1.9, y - 1], [x + d * 2.6 + .6, y + l], [x + d * 2.6 - .8, y + l]], { v: v + (i % 2 ? .07 : -.07) }); } };
      wing(-1, .02); wing(1, -.1);
      for (let i = -1; i < 2; i++) g.slab(feather, [[X + i * 2 - 1.6, 24 + Y], [X + i * 2 + 1.6, 24 + Y], [X + i * 4.5, 35 + Y]], { v: i * -.06 });
      for (const [d, f] of [[-1, 0], [1, q.hit ? 4 : 0]]) { g.limb(M.brass, [[X + d * 2.5, 25 + Y], [X + d * 3 + f, 30 + Y]], 1.4, 1); for (const c of [-2, 0, 2]) g.line(M.brass.p[3], [[X + d * 3 + f, 30 + Y], [X + d * 3 + f + c, 33 + Y]]); }
      g.blob(feather, X, 19 + Y, 5.6, 7.4, { v: -.02 }); g.blob(M.pale, X + .5, 16 + Y, 4, 3.8, { v: -.04 }); g.fringe(feather, X - 4, X + 5, 18 + Y, 4, 3);
      g.blob(M.cloud, X - 2, 9 + Y, 5.4, 5.6, { v: .2, rag: .8 }); g.limb(M.cloud, [[X - 3, 7 + Y], [X - 9, 9 + Y - flap * 2], [X - 13, 6 + Y - flap * 3]], 2.6, .8, { v: .2, rag: .8 });
      g.blob(M.pale, X + 2, 9 + Y, 4.2, 4.4); g.slab(M.cloud, [[X - 2, 4 + Y], [X + 5, 4 + Y], [X + 6, 7 + Y], [X, 7 + Y]], { v: .24, rag: .8 }); g.px('#0a1020', X + 1, 8 + Y, 2, 2); g.px('#0a1020', X + 4, 8 + Y, 2, 2); g.px('#2c3a50', X + 2, 12 + Y, 3, q.wind || q.hit ? 3 : 1);
      g.glow(() => { g.px('#ffe95c', X + 2, 8 + Y); g.px('#ffe95c', X + 5, 8 + Y); if (q.wind || q.hit) { let x = X + 7, y = 13 + Y; for (let k = 0; k < 4; k++) { const u = x + 2, w = y + (k % 2 ? -3 : 3); g.line('#ffe14a', [[x, y], [u, w]]); g.px('#ffffff', u, w); x = u; y = w; } } });
    }],
  };
  for (const k in NATIVES) { const [w, h, art] = NATIVES[k]; MOB_SIZE[k] = [w, h]; MOB_ART[k] = art; }
  Object.assign(TWO_SIDED, { bramble: 1, cinder: 1, rime: 1, warden: 1 });
}
