'use strict';
// The creatures that live in one biome only, in the same hand as the others (see CLAY in beasts.js).
// Who is at home everywhere is in data.js.
{
  const { M, clay, hang, N } = CLAY;
  const walk = q => q.step === 1 ? [2, -1, 1, 0] : q.step === 2 ? [-1, 2, 0, 1] : [0, 0, 0, 0];
  const NATIVES = {
    // the wood: a stump that got up, split where the mouth is; branches for a crown, moss for a mantle
    bramble: [52, 42, (g, q, back) => {
      const X = 23, B = 40, b = q.f, [fa, fb, ua, ub] = walk(q), lean = q.hit ? 3 : q.wind ? -2 : 0, L = X + lean;
      const tuft = (x, y, r, v = 0) => { g.blob(M.leaf, x, y + 1, r + .6, r * .8, { v: v - .22 }); g.blob(M.leaf, x - .5, y - .6, r, r * .72, { v: v + .12 }); };
      const arm = (pts, v) => {
        g.limb(M.bark, pts, 2.6, 2.2, { v }); const [x, y] = pts[2], [u, w] = pts[1], d = Math.atan2(y - w, x - u);
        for (const k of [-.7, -.1, .5]) { g.limb(M.bark, [[x, y], [x + Math.cos(d + k) * 5, y + Math.sin(d + k) * 5]], 1.3, .5, { v: v + .1 }); g.px(M.bone.p[3], x + Math.cos(d + k) * 6, y + Math.sin(d + k) * 6); }
        for (const t of [.25, .7]) g.px(M.bone.p[2], u + (x - u) * t + (v > 0 ? -2 : 2), w + (y - w) * t - 1, 1, 2);
      };
      // the crown: two branches, bare at the tip, leaves where they fork
      for (const [d, v] of [[-1, .1], [1, -.1]]) { g.limb(M.bark, [[L + d * 4, 12 + b], [L + d * 9, 8 + b], [L + d * 11, 2 + b]], 1.8, .7, { v }); g.limb(M.bark, [[L + d * 8, 9 + b], [L + d * 14, 7 + b], [L + d * 16, 3 + b]], 1.2, .5, { v }); }
      for (const [x, y, r] of [[-10, 5, 3.6], [-15, 8, 3], [-6, 8, 2.4], [-13, 2, 2.2], [14, 5, 2.6], [10, 9, 2]]) tuft(L + x, y + b, r, x < 0 ? .06 : -.1);
      for (const [x, y, l] of [[-16, 11, 5], [-11, 9, 3], [14, 8, 4]]) { g.px(M.leaf.p[1], L + x, y + b, 1, l); g.px(M.leaf.p[3], L + x - 1, y + b + l - 1, 2, 1); }
      for (const [x, f, u, v] of [[X - 5, fa, ua, .05], [X + 5, fb, ub, -.1]]) { g.limb(M.bark, [[X + (x - X) * .7, 29], [x + f * .5, 34], [x + f, 38 - u]], 3.6, 2.6, { v }); for (const k of [-4, 0, 4]) g.limb(M.bark, [[x + f, 37 - u], [x + f + k, B - u]], 1.5, .7, { v: v + .04 }); }
      arm(q.wind ? [[X - 7, 19], [X - 15, 15], [X - 17, 8]] : [[X - 7, 20 + b], [X - 14, 25 + b], [X - 13, 31 + b]], .05);
      // the trunk, broken off at the top
      g.slab(M.bark, [[L - 7, 13 + b], [L - 5, 7 + b], [L - 3, 11 + b], [L - 1, 5 + b], [L + 2, 10 + b], [L + 5, 7 + b], [L + 7, 13 + b], [X + 9, 24 + b], [X + 8, 32], [X - 8, 32], [X - 9, 24 + b]], { rag: .5, v: .1 });
      for (const [x, y] of [[-6, 25], [-2, 27], [4, 26], [7, 24]]) g.line(M.bark.p[0], [[X + x, y + b], [X + x * .9 + 1, 32]]); for (const [x, y] of [[-5, 25], [-1, 27], [5, 26]]) g.line(M.bark.p[4], [[X + x, y + b], [X + x * .9 + 1, 30]]);
      g.blob(M.moss, L - 7, 19 + b, 4.6, 3.2, { v: .05 }); g.blob(M.moss, L + 8, 19 + b, 4, 3, { v: -.12 }); g.fringe(M.moss, L - 10, L - 4, 21 + b, 4, 2); g.fringe(M.moss, L + 5, L + 11, 21 + b, 4, 5);
      for (const [x, y] of [[-12, 18], [-7, 17], [9, 18]]) { g.px('#8e221c', L + x + 1, y + b, 2, 2); g.px('#f07a62', L + x + 1, y + b); }
      if (!back) { // hollow eyes under a heavy brow, and a split full of splinters
        g.slab(M.bark, [[L - 4, 12 + b], [L + 1, 14 + b], [L + 7, 12 + b], [L + 7, 14 + b], [L + 1, 16 + b], [L - 4, 14 + b]], { v: .3, rag: 0 });
        for (const x of [-3, 3]) g.px('#0b0907', L + x, 15 + b, 4, 3); const open = q.wind || q.hit ? 5 : 3; g.px('#0b0907', L - 3, 20 + b, 10, open); g.px('#0b0907', L - 2, 19 + b, 8, 1);
          for (const x of [-2, 1, 4]) { g.px(M.bark.p[4], L + x, 20 + b, 1, 2); g.px(M.bark.p[3], L + x + 1, 18 + b + open); }
        g.glow(() => { for (const x of [-2, 4]) { g.px('#7cc42a', L + x, 15 + b, 2, 2); g.px('#f0ffa0', L + x + 1, 15 + b); } if (open > 3) g.px('#4c7a1c', L - 1, 22 + b, 6, 1); });
      }
      arm(q.wind ? [[X + 7, 19], [X + 15, 14], [X + 16, 7]] : q.hit ? [[X + 8, 20], [X + 14, 20], [X + 21, 23]] : [[X + 7, 20 + b], [X + 15, 24 + b], [X + 16, 30 + b]], -.02);
    }],
    // the forge: a suit of armour that was never collected, and what kept it warm is still inside
    cinder: [54, 42, (g, q, back) => {
      const X = 22, b = q.f, [fa, fb, ua, ub] = walk(q), lean = q.hit ? 2 : q.wind ? -1 : 0, L = X + lean, [hx, hy, a] = q.wind ? [X + 13, 15, -1.9] : q.hit ? [X + 14, 25, .35] : [X + 13, 27 + b, -1.15];
      const coal = { ...M.iron, p: ['#100d10', '#231e24', '#3c363e', '#605862', '#958b92'] },
          ember = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = N((x + i) * 1.1 + q.f * 3, (y + j) * .9 + q.step * 2, 5) * .7 + j / h * .5;
              g.px(n > .8 ? '#fff2b4' : n > .6 ? '#ffb83e' : n > .4 ? '#f0701c' : '#a8300c', x + i, y + j); } };
      const maul = () => { const P = hang(hx, hy, a); g.line('#1e140e', [P(-6, 1), P(12, 1)], 2); g.line('#86623e', [P(-6, 0), P(11, 0)]);
            g.slab(coal, [P(8, -6), P(16, -6), P(16, 6), P(8, 6)], { v: .12, rag: .2 }); g.line(M.brass.p[3], [P(8, -5), P(16, -5)]); g.line(M.brass.p[2], [P(8, 5), P(16, 5)]);
            g.glow(() => { g.line('#f0701c', [P(12, -3), P(11, 0), P(13, 3)]); g.px('#fff2b4', ...P(11, 0)); g.line('#ffb83e', [P(16, -3), P(16, 3)]); }); };
      if (back || q.wind) maul();
      for (const [x, f, u, v] of [[X - 5, fa, ua, .04], [X + 5, fb, ub, -.06]]) { g.limb(coal, [[x, 28], [x + f, 35 - u]], 3.4, 3, { v });
          g.slab(M.brass, [[x + f - 3, 32 - u], [x + f + 3, 32 - u], [x + f + 2, 35 - u], [x + f - 2, 35 - u]], { v: v - .05 });
          g.slab(coal, [[x + f - 4, 36 - u], [x + f + 3, 36 - u], [x + f + 6, 40 - u], [x + f - 4, 40 - u]], { v: v + .14 }); }
      g.limb(coal, [[X - 9, 18 + b], [X - 13, 23 + b], [X - 11, 28 + b]], 3.2, 2.8, { v: .05 }); g.slab(M.brass, [[X - 14, 25 + b], [X - 8, 25 + b], [X - 8, 27 + b], [X - 14, 27 + b]]); g.blob(coal, X - 11, 30 + b, 3, 2.8, { v: .14, rag: 0 });
      // the breastplate: a stove with its door of bars
      g.slab(coal, [[L - 10, 15 + b], [L + 10, 15 + b], [L + 9, 24 + b], [X + 7, 30], [X - 7, 30], [L - 9, 24 + b]], { v: .1, rag: .2 });
      if (!back) { g.px(M.brass.p[2], L - 4, 17 + b, 11, 10); g.px(M.brass.p[3], L - 4, 17 + b, 11, 1); g.px(M.brass.p[3], L - 4, 17 + b, 1, 10); g.px('#0c0808', L - 3, 18 + b, 9, 8);
          g.glow(() => { ember(L - 3, 18 + b, 9, 8); for (const x of [-1, 2, 5]) g.px(coal.p[0], L + x - (x > 2 ? 1 : 0), 18 + b, 1, 8); }); } else { g.line(coal.p[0], [[L, 16 + b], [X, 29]]);
          for (const y of [18, 22, 26]) { g.px(M.brass.p[2], L - 7, y + b); g.px(M.brass.p[2], L + 6, y + b); } }
      g.px('#0c0808', X - 8, 28, 17, 2); g.slab(M.rust, [[X - 7, 30], [X + 7, 30], [X + 7, 34], [X + 3, 33], [X, 36], [X - 3, 33], [X - 7, 34]], { rag: .6, v: .08 });
      for (const d of [-1, 1]) { const x = L + d * 10, v = d < 0 ? .2 : .02; g.blob(coal, x, 16 + b, 5.2, 4.4, { v, rag: .08 });
          g.line(M.brass.p[d < 0 ? 3 : 2], [[x - 5, 18 + b], [x, 20 + b], [x + 4, 18 + b]]); g.slab(M.bone, [[x - 1.5, 12 + b], [x + 1.5, 12 + b], [x + d * 3, 6 + b]], { v: -.08 }); }
      // a bucket helm with horns of iron, hot at the seams
      for (const d of [-1, 1]) g.limb(M.bone, [[L + 1 + d * 5, 6 + b], [L + 1 + d * 10, 5 + b], [L + 1 + d * 11, b]], 1.8, .6, { v: d < 0 ? .06 : -.1 });
      g.slab(coal, [[L - 5, 3 + b], [L + 1, 1 + b], [L + 7, 3 + b], [L + 8, 12 + b], [L + 4, 15 + b], [L - 2, 15 + b], [L - 6, 12 + b]], { v: .2, rag: 0 }); g.line(M.brass.p[3], [[L - 5, 5 + b], [L + 7, 5 + b]]);
      if (!back) { g.px(M.brass.p[3], L + 2, 5 + b, 1, 9); g.px('#0c0808', L - 3, 7 + b, 5, 3); g.px('#0c0808', L + 3, 7 + b, 5, 3);
          for (const x of [-2, 0, 4, 6]) g.px('#0c0808', L + x, 12 + b, 1, 2); g.glow(() => { for (const x of [-2, 4]) { g.px('#ff8a2c', L + x, 8 + b, 3, 1); g.px('#fff2b4', L + x + 1, 8 + b); }
              for (const x of [0, 4]) g.px('#d8501a', L + x, 13 + b); }); }
      if (!back && !q.wind) maul();
      g.limb(coal, [[L + 9, 18 + b], [(L + 10 + hx) / 2 + 1, (17 + hy) / 2 + 2], [hx, hy]], 3.2, 2.8, { v: .06 }); g.blob(coal, hx, hy, 3, 2.8, { v: .2, rag: 0 }); g.px(M.brass.p[3], hx - 2, hy - 2, 3, 1);
    }],
    // the ice: one who was crossing the lake the night it froze, and has not stopped walking
    rime: [44, 42, (g, q, back) => {
      const X = 18, b = q.f, sw = q.step === 1 ? -1 : q.step === 2 ? 1 : 0, [hx, hy] = q.wind ? [X + 12, 14] : q.hit ? [X + 16, 21] : [X + 12, 24 + b];
      const coat = { ...M.cloud, rag: .1, k: .7, p: ['#10182c', '#1e2c48', '#34486c', '#54709a', '#8aa8cc'] }, pelt = { ...M.wolf, rag: .5, p: ['#241e22', '#40363a', '#625450', '#8c7a6c', '#bca890'] };
      const icicle = (x, y, l, w = 1) => { for (let k = 0; k < l; k++) g.px(M.ice.p[k < 1 ? 2 : k < l - 2 ? 3 : 4], x, y + k, k < l * .5 ? w : 1, 1); };
      // the pack of ice he carries: it grew there
      for (const [x, y, l, w] of [[-10, 23, 10, 2], [-8, 19, 17, 2.6], [-3, 15, 15, 2]]) {
          g.slab(M.ice, [[X + x - w, y + b], [X + x - w * .8 - 1, y - l * .7 + b], [X + x - 3, y - l + b], [X + x + w, y + b]], { v: .05, rag: 0 });
          g.line(M.ice.p[4], [[X + x - w * .6 - 1, y - l * .7 + b], [X + x - w * .6, y - 2 + b]]); }
      g.slab(coat, [[X - 6, 18], [X + 7, 18], [X + 9, 28], [X + 10 + sw, 37], [X + 6 + sw, 36], [X + 3 + sw, 39], [X - 1 + sw, 36], [X - 5 + sw, 39], [X - 7 + sw, 36], [X - 10 + sw, 38], [X - 8, 28]], { rag: .5, v: .08 });
      for (const x of [-5, 0, 6]) { g.line(coat.p[0], [[X + x, 27], [X + x * 1.3 + sw, 36]]); g.line(coat.p[3], [[X + x - 1, 29], [X + x * 1.3 - 1 + sw, 35]]); }
      for (const [x, l] of [[-9, 3], [-6, 2], [-3, 3], [1, 4], [5, 3], [8, 3]]) icicle(X + x + sw, 37, l, 2);
      g.limb(coat, [[X - 7, 19 + b], [X - 11, 24 + b], [X - 8, 29 + b]], 3, 2.6, { v: .06 }); for (const x of [-11, -9, -7]) icicle(X + x, 30 + b, 3); g.blob(M.pale, X - 7, 31 + b, 1.7, 1.5, { rag: 0, v: -.1 });
      if (!back) { g.line('#8a7048', [[X - 7, 28], [X, 30], [X + 7, 28]]); g.px('#b89a64', X + 1, 30, 1, 5); g.px('#8a7048', X + 3, 30, 1, 3); }
      // the hood, white with frost where the wind hit it, and nothing in it but two lights
      g.slab(coat, [[X - 4, 4 + b], [X - 11, 7 + b], [X - 9, 11 + b], [X - 4, 15 + b]], { v: -.05 }); g.blob(coat, X + 1, 10.5 + b, 8, 8.4, { v: .06 });
      g.slab(M.ice, [[X - 6, 6 + b], [X - 2, 2 + b], [X + 4, 1 + b], [X + 7, 3 + b], [X + 1, 4 + b], [X - 3, 8 + b]], { v: .22, rag: .5 });
      if (!back) {
        g.slab(M.soot, [[X - 1, 6 + b], [X + 6, 5 + b], [X + 9, 9 + b], [X + 8, 17 + b], [X, 17 + b]], { v: -.9, rag: 0 }); g.line(coat.p[4], [[X - 2, 8 + b], [X - 1, 5 + b], [X + 6, 4 + b], [X + 8, 7 + b]]);
        g.px('#2c4c70', X + 3, 11 + b, 2, 2); g.px('#1c3452', X + 1, 12 + b, 6, 1);
        for (const [x, l] of [[-1, 6], [1, 9], [3, 11], [5, 8], [7, 5]]) icicle(X + x, 14 + b, l, 2);
        g.glow(() => { for (const x of [1, 5]) { g.px('#4cc8f4', X + x, 9 + b, 2, 2); g.px('#ffffff', X + x + 1, 9 + b); } });
      } else for (const x of [-4, 0, 4]) g.line(coat.p[1], [[X + x + 1, 5 + b], [X + x * 1.3 + 1, 16 + b]]);
      // a skin over the shoulders, stiff with cold
      g.blob(pelt, X - 7, 18 + b, 4.6, 3.6, { v: .1 }); g.fringe(pelt, X - 11, X - 3, 20 + b, 4, 3); g.blob(pelt, X + 8, 18 + b, 3.6, 3, { v: -.05 }); if (back) g.blob(pelt, X + 1, 18 + b, 8, 3.6, { v: .05 }); for (const [x, y] of [[-10, 16], [-7, 15], [-5, 17]]) g.px('#e4f4fa', X + x, y + b, 2, 1);
      // a crook, and a lantern on it with no flame, only cold
      const top = hy - 15, ex = hx + 6; g.limb(M.wood, [[hx - 1, q.wind || q.hit ? hy + 13 : 39], [hx, hy], [hx, top]], 1, 1, { v: .1 }); g.limb(M.wood, [[hx, top], [hx + 3, top - 2], [ex, top + 1]], 1, .8, { v: .14 }); icicle(hx + 2, top, 3);
      g.limb(coat, [[X + 7, 19 + b], [(X + 7 + hx) / 2, (19 + hy) / 2 + 2], [hx - 2, hy]], 3, 2.6, { v: .1 }); for (const x of [-5, -3]) icicle(hx + x, hy + 2, 3); g.blob(M.pale, hx, hy, 1.9, 1.9, { rag: 0, v: -.05 });
      const ly = top + 3; g.px(M.iron.p[2], ex, ly - 1); g.slab(M.iron, [[ex - 2, ly], [ex + 3, ly], [ex + 4, ly + 2], [ex - 3, ly + 2]], { v: .1, rag: 0 }); g.px(M.iron.p[2], ex - 3, ly + 7, 7, 1);
      g.glow(() => { g.px('#58c8f4', ex - 2, ly + 2, 5, 5); g.px('#d8faff', ex - 1, ly + 3, 3, 4); g.px('#ffffff', ex, ly + 4, 1, 2);
              for (const x of [-3, 3]) g.px(M.iron.p[3], ex + x, ly + 2, 1, 5); if (q.wind || q.hit) for (const [x, y] of [[-6, 1], [6, 0], [-5, 9], [6, 8], [1, -5]]) {
              g.px('#58c8f4', ex + x, ly + y, 1, 3); g.px('#58c8f4', ex + x - 1, ly + y + 1, 3, 1); g.px('#ffffff', ex + x, ly + y + 1); } });
    }],
    // the cages: he kept the keys, and when the masters left he stayed on the wrong side of the bars
    warden: [58, 42, (g, q, back) => {
      const X = 24, b = q.f, [fa, fb, ua, ub] = walk(q), lean = q.hit ? 3 : q.wind ? -2 : 0, L = X + lean, cloth = { ...M.rag, p: ['#14161f', '#262a3a', '#3e445a', '#5c647c', '#868ea4'] }, apron = { ...M.linen, p: ['#4a3626', '#7a5c3e', '#a88258', '#cba678', '#e6cba0'] };
      for (const [x, f, u, v] of [[X - 5, fa, ua, .08], [X + 5, fb, ub, -.06]]) { g.limb(cloth, [[x, 29], [x + f, 35 - u]], 3.8, 3.2, { v });
          g.slab(M.leather, [[x + f - 4, 35 - u], [x + f + 3, 35 - u], [x + f + 6, 40 - u], [x + f - 4, 40 - u]], { v: v - .1, rag: .2 }); g.px(M.iron.p[3], x + f - 3, 36 - u, 6, 1); }
      const hand = q.wind ? [X + 12, 9] : q.hit ? [X + 18, 22] : [X + 14, 26 + b];
      // the chain, and a hook made for carcasses
      const chain = () => {
        const [x, y] = hand, end = q.wind ? [x - 24, y - 2] : q.hit ? [x + 7, y + 1] : [x + 4, y + 4], mid = [(x + end[0]) / 2, (y + end[1]) / 2 + (q.wind ? -5 : q.hit ? 1 : 2)], n = q.wind ? 14 : 6;
        for (let i = 0; i <= n; i++) { const t = i / n, u = (1 - t) ** 2 * x + 2 * t * (1 - t) * mid[0] + t * t * end[0], v = (1 - t) ** 2 * y + 2 * t * (1 - t) * mid[1] + t * t * end[1]; g.px(i % 2 ? M.iron.p[4] : M.iron.p[2], u, v, 2, i % 2 ? 1 : 2); }
        const P = hang(end[0], end[1], q.wind ? Math.PI : q.hit ? 0 : Math.PI / 2); g.line(M.steel.p[1], [P(0, 0), P(5, 0), P(8, -2), P(8, -5), P(5, -7), P(3, -6)], 2); g.line(M.steel.p[4], [P(1, 0), P(5, 0), P(8, -2), P(8, -4)]); g.px('#b0281e', ...P(3, -6)); g.px('#b0281e', ...P(4, -7));
      };
      if (q.wind || back) chain();
      const A = [[X - 9, 18 + b], [X - 14, 23 + b], [X - 12, 29 + b]]; g.limb(M.flesh, A, 3.8, 3, { v: .08 }); g.slab(M.iron, [[X - 16, 25 + b], [X - 9, 25 + b], [X - 9, 28 + b], [X - 16, 28 + b]], { v: .16, rag: 0 }); g.blob(M.flesh, X - 12, 31 + b, 2.8, 2.6, { rag: 0, v: .14 });
      for (const [x, l] of [[-15, 4], [-12, 5], [-10, 3]]) { g.px(M.brass.p[3], X + x, 33 + b, 1, l); g.px(M.brass.p[4], X + x, 33 + b); g.px(M.brass.p[2], X + x + 1, 32 + l + b); } g.px(M.brass.p[3], X - 15, 32 + b, 7, 1); // the keys
      // a belly under an apron that was pale once
      g.blob(M.flesh, X + lean * .5, 23 + b, 11, 9, { v: .06 });
      if (!back) { g.slab(apron, [[L - 5, 15 + b], [L + 8, 15 + b], [X + 10, 24 + b], [X + 9, 35], [X + 4, 34], [X + 1, 36], [X - 4, 34], [X - 8, 35], [X - 8, 24 + b]], { rag: .4, v: .06 });
          for (const x of [-3, 6]) g.line(apron.p[1], [[X + x, 29], [X + x * 1.1, 34]]); for (const [x, y, w, h] of [[2, 22, 4, 2], [5, 24, 2, 3], [-5, 31, 3, 2], [-4, 20, 2, 1], [4, 32, 2, 2]]) {
            g.px('#7c1c18', X + x, y, w, h); g.px('#a83228', X + x, y, w - 1, 1); } } else { g.line(apron.p[2], [[L - 7, 16 + b], [X + 7, 27]]); g.line(apron.p[2], [[L + 7, 16 + b], [X - 7, 27]]); }
      g.px('#1c120c', X - 11, 27, 22, 2); g.px(M.brass.p[3], X, 26, 4, 4); g.px('#1c120c', X + 1, 27, 2, 2);
      // the hood of office
      g.slab(M.red, [[L - 9, 15 + b], [L + 10, 15 + b], [L + 11, 19 + b], [L + 5, 21 + b], [L, 19 + b], [L - 6, 21 + b], [L - 10, 19 + b]], { rag: .4, v: .12 });
      g.blob(M.red, L + 1, 10 + b, 7.4, 7.6, { v: .1, rag: 0 }); g.slab(M.red, [[L - 4, 5 + b], [L + 5, 4 + b], [L - 1, -2 + b], [L - 5, 0 + b]], { v: .1, rag: 0 });
      if (!back) { g.slab(M.red, [[L - 3, 7 + b], [L + 2, 8 + b], [L + 9, 7 + b], [L + 9, 8 + b], [L - 3, 8 + b]], { v: -.4, rag: 0 });
          for (const x of [-2, 4]) g.px('#120506', L + x, 9 + b, 4, 3); for (let x = 0; x < 7; x += 2) g.px('#2a0a0c', L - 1 + x, 15 + b, 1, 2); g.px('#4a1216', L + 2, 12 + b, 1, 5);
          g.glow(() => { for (const x of [-1, 5]) { g.px('#ffc83c', L + x, 10 + b, 2, 1); g.px('#fff8d0', L + x + 1, 10 + b); } }); } else g.line(M.red.p[1], [[L + 1, 4 + b], [L + 1, 18 + b]]);
      if (!q.wind && !back) chain();
      g.limb(M.flesh, [[L + 9, 18 + b], [(L + 12 + hand[0]) / 2 + 1, (18 + hand[1]) / 2 + 1], hand], 3.8, 2.8, { v: .05 }); g.blob(M.flesh, hand[0], hand[1], 2.8, 2.6, { rag: 0, v: .16 });
    }],
    // the volcano: embers in the shape of a lizard; the stone on its back is what has cooled
    salamander: [58, 34, (g, q) => {
      const b = q.f * .6, r = q.run, low = q.wind ? 3 : 0, fly = q.hit ? 3 : 0, y = 21 + b + low * .7 - fly, k = r < 0 ? 0 : r % 2 ? 1 : -1, hot = q.wind || q.hit, B = 31 - fly;
      const skin = { ...M.flesh, k: .4, p: ['#2c0a0c', '#5a1812', '#8c2f18', '#b9501f', '#e68a3a'] }, pale = { ...M.flesh, k: .3, p: ['#6a2a10', '#a04e18', '#cc7a2a', '#eaa64c', '#ffd88a'] }, slag = { ...M.rock, k: .6, p: ['#0d0a10', '#1e1820', '#352c36', '#564a54', '#8a7c84'] };
      const leg = (x, d, dark) => { const s = k * (dark ? -2 : 2), v = dark ? -.28 : .06, fx = x + d * (fly ? 6 : 2) + s;
            g.limb(skin, [[x, y + 1], [x + d * 3, y + 4], [fx, B - 1]], 2.9, 1.8, { v, rag: 0 }); g.px(skin.p[dark ? 1 : 3], fx - 1, B - 1, 5, 2);
            if (!dark) for (const c of [0, 2, 4]) g.px('#1e1820', fx - 1 + c, B); };
      const t = q.step ? Math.sin(r * 1.57) * 2 : q.f; // tail: round and up, a flame at its end
      g.limb(skin, [[14, y], [7, y + 3], [3, y - 2 - t * .4], [6, y - 9 + t * .4]], 4.4, 1.4, { rag: 0 }); for (const [x, v] of [[9, -2], [4, -3], [2, -7]]) g.slab(slag, [[x - 2, y + v + 2], [x - 1, y + v - 2], [x + 2, y + v + 1]], { v: .1, rag: 0 });
      leg(17, -1, true); leg(32, 1, true);
      g.limb(skin, [[14, y], [23, y - .5], [33, y - 1]], 5.6, 6.2, { v: .04, rag: 0 }); g.limb(pale, [[14, y + 4], [23, y + 4.4], [34, y + 4]], 1.6, 2, { rag: 0, v: -.05 }); for (let x = 15; x < 34; x += 3) g.px(pale.p[1], x, y + 4, 1, 2);
      // plates, each with its spine; the fire shows between them
      for (let i = 0; i < 6; i++) { const x = 10 + i * 4.8, h = 5 + (i % 2) * 2 + (hot ? 1 : 0); g.slab(slag, [[x - 2.4, y + .5], [x - 2, y - 4.5], [x - 3.4, y - 5 - h], [x + 2.2, y - 5], [x + 2.6, y + .5], [x + .2, y + 2.6]], { v: .14, rag: 0 }); g.px(slag.p[4], x - 1, y - 4 - h * .5, 1, 2); }
      leg(15, -1); leg(33, 1);
      const hx = 42 + fly * .6, hy = y - 5 + low * .5 - (q.hit ? 1 : 0);
      for (const [dx, dy, l] of [[-4, -5, 6], [-6, -1, 7], [-4, 3, 5]]) g.glow(() => { const w = (q.f + (r > 0 ? r : 0)) % 2;
              g.line('#c83c0e', [[hx + dx + 2, hy + dy + 1], [hx + dx - l * .6, hy + dy - l * .5 - w]], 2); g.line('#ff9a2c', [[hx + dx + 2, hy + dy + 1], [hx + dx - l * .4, hy + dy - l * .3]], 2);
              g.px('#fff0b0', hx + dx + 1, hy + dy); }); // gills of flame
      g.blob(skin, hx, hy, 6.4, 5.6, { v: .1, rag: 0 }); g.slab(skin, [[hx, hy - 4], [hx + 7, hy - 2], [hx + 10, hy], [hx + 10, hy + 2], [hx, hy + 2]], { v: .16, rag: 0 });
      if (hot) { g.px('#3a0808', hx, hy + 2, 9, 4); g.slab(pale, [[hx - 2, hy + 5], [hx + 8, hy + 6], [hx + 6, hy + 8], [hx - 2, hy + 8]], { rag: 0, v: -.05 });
          for (const x of [2, 5]) g.px('#fff6dc', hx + x, hy + 5); } else { g.slab(pale, [[hx - 2, hy + 3], [hx + 9, hy + 3], [hx + 7, hy + 6], [hx - 2, hy + 6]], { rag: 0, v: -.05 });
          g.px('#3a0808', hx, hy + 2, 10, 1); }
      for (const x of [3, 6, 9]) g.px('#fff6dc', hx + x, hy + 2, 1, hot ? 2 : 1); g.px('#3a0808', hx + 9, hy);
      g.slab(slag, [[hx - 6, hy - 2], [hx - 8, hy - 9], [hx - 1, hy - 6], [hx + 4, hy - 4], [hx + 10, hy - 1], [hx + 10, hy], [hx + 4, hy - 2], [hx - 2, hy - 1]], { v: .16, rag: 0 });
        g.slab(slag, [[hx - 1, hy - 5], [hx - 2, hy - 10], [hx + 3, hy - 4]], { v: .1, rag: 0 }); g.px('#1c0608', hx + 1, hy - 2, 4, 3);
      g.glow(() => { g.px('#fff06a', hx + 2, hy - 2, 3, 2); g.px('#1a0606', hx + 3, hy - 2, 1, 2);
              for (let i = 0; i < 5; i++) { const x = 12.8 + i * 4.8; g.line(hot ? '#ffc24a' : '#e0601c', [[x - .4, y - 4], [x, y + 1]]); if (hot) g.px('#fff4c0', x, y - 1, 1, 2); }
              g.flame(6, y - 11 + t * .4, 2.2, undefined, q.f + Math.max(r, 0)); if (hot) g.flame(hx + 11, hy + 4, 2.4, undefined, q.hit ? 3 : 1); });
    }],
    // the peak: half a storm crow, half something that used to sing from the rigging
    harpy: [70, 48, (g, q) => {
      const X = 33, Y = q.f * 1.5 - (q.step ? 1 : 0), A = q.wind ? 1.05 : q.hit ? -.15 : q.step === 1 ? .85 : q.step === 2 ? -.1 : q.f ? .38 : .55, lean = q.hit ? 2 : q.wind ? -1 : 0;
      const quill = { ...M.plume, k: .35, rag: 0, p: ['#0c1020', '#1c2440', '#323e62', '#54658c', '#92a6c4'] }, down = { ...M.linen, k: .5, rag: .35,
          p: ['#3c3a4c', '#68657a', '#96929e', '#c0bab8', '#e8e0d4'] }, hair = { ...M.red, k: .8, rag: .3, p: ['#200a14', '#44141e', '#702428', '#9c4434', '#cc7a50'] }, skinned = { ...M.flesh,
          k: .25, rag: 0, p: ['#3a3448', '#625868', '#948688', '#bcaaa0', '#e0d0bc'] };
      // a wing: the arm, long feathers fanned from the wrist, short ones along the arm, pale down over the joint
      const wing = (d, v) => {
        const at = (x, y, a, l) => [x + d * Math.cos(a) * l, y - Math.sin(a) * l], S = [X + lean + d * 4, 19 + Y], W = at(...S, A, 12);
        const feather = (x, y, a, l, w, u) => { const tip = at(x, y, a, l); g.limb(quill, [[x, y], at(x, y, a, l * .7), tip], w, w * .55, { v: v + u }); g.line(quill.p[v < 0 ? 2 : 4], [at(x, y, a, l * .35), at(x, y, a, l * .75)]); g.px(quill.p[0], ...tip); };
        for (let i = 4; i >= 0; i--) { const t = i / 4; feather(...W, A + .3 - t * 1.75, 15 - t * 4, 1.9, i % 2 ? -.06 : .08); }
        for (let i = 3; i >= 0; i--) { const t = .15 + i * .24; feather(S[0] + (W[0] - S[0]) * t, S[1] + (W[1] - S[1]) * t, A * .5 - 1.35, 10 - i * .4, 1.9, i % 2 ? .04 : -.08); }
        g.limb(quill, [S, W], 3, 2.6, { v: v + .22 }); for (let i = 0; i < 5; i++) g.px(quill.p[i % 2 ? 1 : 4], S[0] + (W[0] - S[0]) * i / 4 - 1, S[1] + (W[1] - S[1]) * i / 4 + (i % 2), 2, 1);
        g.slab(M.bone, [[W[0] - 1, W[1] - 2], [W[0] + 1, W[1] - 2], at(W[0], W[1] - 2, A + 1.1, 4)], { rag: 0, v: .1 });
      };
      wing(1, -.12); wing(-1, .04);
      for (const [x, v] of [[-4, 0], [4, -.1], [0, .08]]) { g.limb(quill, [[X + x * .4, 29 + Y], [X + x - 2, 39 + Y]], 2, 1, { v }); g.px(quill.p[4], X + x - 2, 38 + Y); }
      for (const [d, f, v] of [[1, q.hit ? 6 : 1, -.1], [-1, q.hit ? 3 : 0, .08]]) { // thighs in feather, scaled shins, claws
        const x = X + d * 4, kx = x + f + d * .5, ky = 35 + Y - (q.hit ? 2 : 0); g.limb(quill, [[x, 28 + Y], [x + f * .4, 32 + Y]], 3.4, 2.4, { v: v + .05 }); g.limb(M.brass, [[x + f * .4, 32 + Y], [kx, ky + 3]], 1.3, 1.2, { v: v + .16 });
        for (const c of [-2, 1, 3]) { g.line(M.brass.p[c > 0 ? 3 : 2], [[kx, ky + 3], [kx + c, ky + 5]]); g.px('#2a1c14', kx + c, ky + 6, 1, 2); }
      }
      g.blob(quill, X + lean * .4, 25 + Y, 5.8, 6.8, { v: .04 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) g.px(quill.p[i % 2 ? 4 : 3], X - 3 + j * 2 + i % 2, 25 + i * 2 + Y); // scales of small feathers
      g.blob(down, X + .5 + lean, 20 + Y, 7, 4, { v: .06 }); for (let x = -5; x < 7; x += 2) g.px(down.p[x % 4 ? 2 : 3], X + x + lean, 24 + Y, 1, 2);
      // the head: red hair in the wind, a face that was fair, a beak where the mouth ends
      const hx = X + 1 + lean, hy = 12 + Y, w = A * 2, shout = q.wind || q.hit;
      for (const [x, y, l, v] of [[-3, 4, 9, -.16], [-4, 0, 14, -.04], [-3, -4, 12, .1]]) { const P = [[hx + x, hy + y], [hx + x - l * .5, hy + y - 1 + w], [hx + x - l, hy + y + 3 - w]];
          g.limb(hair, P, 2.7, .7, { v }); g.line(hair.p[0], P.map(([a, c], k) => [a, c + 2.4 - k])); g.line(hair.p[4], [[hx + x - 1, hy + y - 1], [hx + x - l * .45, hy + y - 2 + w]]); }
      g.blob(hair, hx - 1, hy - 1, 6.6, 6.6, { v: .02 }); g.slab(skinned, [[hx - 2, hy - 3], [hx + 7, hy - 3], [hx + 7, hy + 3], [hx + 4, hy + 7], [hx + 1, hy + 7], [hx - 2, hy + 3]], { v: .16, rag: 0 });
      g.px(hair.p[2], hx - 3, hy - 6, 10, 3); g.px(hair.p[4], hx - 1, hy - 7, 6, 1); for (const [x, l] of [[-3, 9], [-2, 3], [0, 2], [3, 1], [5, 3], [7, 5]]) g.px(hair.p[x < 0 ? 1 : 2], hx + x, hy - 4, 1, l); g.px(hair.p[3], hx + 1, hy - 5, 4, 1);
      for (const x of [-1, 4]) { g.px('#170c16', hx + x, hy - 2, 3, 1); g.px('#3c2434', hx + x, hy - 1, 3, 2); } g.px('#4c2030', hx - 1, hy + 1, 1, 2); g.px('#4c2030', hx + 6, hy + 1, 1, 2);
      g.px(M.brass.p[4], hx + 2, hy, 2, 1); g.px(M.brass.p[3], hx + 2, hy + 1, 3, 2); g.px(M.brass.p[1], hx + 3, hy + 3, 2, 1);
      if (shout) { g.px('#2c0610', hx, hy + 4, 5, 3); g.px('#f0e4d0', hx, hy + 4); g.px('#f0e4d0', hx + 4, hy + 4); g.px('#a02c3c', hx + 1, hy + 6, 3, 1); } else g.px('#5c2030', hx + 1, hy + 5, 4, 1);
      for (const d of [-1, 1]) g.slab(quill, [[hx + 1 + d * 5, hy - 4], [hx + 1 + d * 7, hy - 9], [hx + 1 + d * 3, hy - 6]], { v: .15 }); // two tufts, like an owl's
      g.glow(() => { for (const x of [0, 5]) { g.px('#ffc62e', hx + x - (x ? 1 : 0), hy - 1, 2, 2); g.px('#1a0c10', hx + x + (x ? 0 : 1), hy - 1, 1, 2); }
              if (shout) { let x = hx + 9, y = hy + 3; for (const [u, v] of [[3, -3], [1, 4], [5, -2], [1, 4], [4, -2]]) { g.line('#ffd23a', [[x, y], [x + u, y + v]], 2); g.px('#ffffff', x, y);
              x += u; y += v; } } });
    }],
  };
  for (const k in NATIVES) { const [w, h, art] = NATIVES[k]; MOB_SIZE[k] = [w, h]; MOB_ART[k] = art; }
  Object.assign(MOB_PAD, { harpy: 8, cinder: 6, rime: 4, bramble: 3, warden: 3 });
  Object.assign(TWO_SIDED, { bramble: 1, cinder: 1, rime: 1, warden: 1 });
}
