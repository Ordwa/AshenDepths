'use strict';
// The creatures in the same hand as the places they live in: masses of fur, bone, iron and rag, painted
// pixel by pixel, lit from the upper left, with muted colours and ragged outlines. They look to the right.
// Poses and frames are the ones creatures.js asks for.
const CLAY = (() => {
  const { N, pick, board, rim, rnd } = WILD;
  // what things are made of: tones from dark to light, the grain, how strong it is, how ragged the edge
  const mat = (p, t, k = .5, rag = 0) => ({ p, t, k, rag });
  const hair = (x, y, s) => N(x * .9 + y * .35, y * .5 - x * .1, s) * .6 + N(x * 2.3, y * .8, s + 2) * .4, skin = (x, y, s) => N(x * .55, y * .55, s), rough = (x, y, s) => N(x * .9, y * .9, s), folds = (x, y, s) => N(x * .75, y * .12, s), flat = () => .5;
  const M = {
    wolf: mat(['#141b2b', '#26334c', '#40547a', '#6b82a8', '#a9bdd8'], hair, .8, .35), bear: mat(['#1c1411', '#38271e', '#5a4030', '#80604a', '#b08e6c'], hair, .8, .35), soot: mat(['#120f12', '#241e22', '#3c3236', '#5a4c4e', '#83706c'], hair, .8, .3),
    leather: mat(['#1c120e', '#3a2418', '#5c3c26', '#845a38', '#b0825a'], rough, .5), rag: mat(['#1d1622', '#3a2b3c', '#5a4456', '#7d6274', '#a48a98'], folds, .8, .2), moss: mat(['#18240f', '#2e4220', '#4c6630', '#748c44', '#a8b868'], rough, .9, .5),
    robe: mat(['#170d26', '#2e1a48', '#4c2f70', '#70499a', '#a07cc4'], folds, .8, .12), red: mat(['#220b0e', '#481518', '#742422', '#a03c30', '#cc6a4c'], folds, .7, .15),
      cloak: mat(['#1a0a14', '#3a1424', '#5e2236', '#86364a', '#b06068'], folds, .8, .15), linen: mat(['#3a3228', '#6a5e4c', '#9a8c70', '#c4b694', '#e4dabc'], folds, .6),
    bone: mat(['#3a3226', '#6e624a', '#a49672', '#d2c6a0', '#f2ead0'], rough, .45), iron: mat(['#14171f', '#2c323f', '#4e5668', '#7c8698', '#b8c2d0'], rough, .45),
      rust: mat(['#1e110c', '#44261a', '#70422a', '#9a6440', '#c8926a'], rough, .7), brass: mat(['#2a1a08', '#5a3c12', '#8c6420', '#bc9238', '#ecd078'], rough, .5),
      steel: mat(['#2c323f', '#5c6678', '#8c98aa', '#bcc8d6', '#eef4fa'], rough, .3),
    hide: mat(['#1a2018', '#343e2c', '#545f44', '#7c8660', '#aab088'], skin, .6), flesh: mat(['#2e1412', '#5c2a22', '#8c4838', '#b87058', '#dca080'], skin, .5),
      bull: mat(['#1e0a0a', '#421818', '#6c2a24', '#944438', '#bc7258'], hair, .7, .25), pale: mat(['#2c3a50', '#5a7290', '#8ca8c0', '#bcd4e2', '#eaf6fa'], skin, .3),
      rot: mat(['#1e260c', '#3c4a18', '#627428', '#8e9e42', '#c4cc74'], skin, .7), grub: mat(['#2e2c14', '#5a5628', '#8a8648', '#b8b270', '#e2dca4'], skin, .6),
      chitin: mat(['#12180e', '#26321a', '#445428', '#6c7e3a', '#a4b260'], rough, .6),
    rock: mat(['#0e0a0c', '#201719', '#382a2a', '#544240', '#7c6660'], rough, .9), ice: mat(['#12304e', '#245a82', '#458cb4', '#86c2dc', '#dcf6fc'], rough, .6),
      bark: mat(['#15110d', '#2c231a', '#4a3a2a', '#6c5840', '#96805e'], (x, y, s) => N(x * 1.5, y * .3, s), .9, .3), leaf: mat(['#0c2022', '#123a34', '#225a46', '#40805a', '#84ae70'], rough, 1, .7),
      cloud: mat(['#12162a', '#222a44', '#384464', '#586888', '#8ea0b8'], skin, .9, .5), plume: mat(['#0e0a1e', '#22163c', '#3c2860', '#62468c', '#9878bc'], hair, .8, .2),
      wood: mat(['#1e140e', '#3c281a', '#604228', '#86623e', '#ae8a5c'], (x, y, s) => N(x * .4, y * 1.3, s), .5), white: mat(['#5c5348', '#948874', '#c8bda0', '#e4dcc4', '#f8f4e6'], flat, .1),
  };
  function sized(g, k) {
    const at = p => p.map(([x, y]) => [x * k, y * k]), cut = o => o && { ...o, ...(o.cut !== undefined && { cut: o.cut * k }), ...(o.end !== undefined && { end: o.end * k }) }, thin = v => Math.max(.62, v * k), n = v => Math.max(1, Math.round(v * k));
    return { ...g, blob: (m, x, y, rx, ry = rx, o) => g.blob(m, x * k, y * k, thin(rx), thin(ry), cut(o)), limb: (m, p, a, b = a, o) => g.limb(m, at(p), thin(a), thin(b), o), slab: (m, p, o) => g.slab(m, at(p), o),
      line: (c, p, w = 1) => g.line(c, at(p), n(w)), px: (c, x, y, w = 1, h = 1) => g.px(c, x * k, y * k, n(w), n(h)), fringe: (m, a, b, y, l, s) => g.fringe(m, a * k, b * k, y * k, l * k, s), flame: (x, y, r, c, s) => g.flame(x * k, y * k, r * k, c, s) };
  }
  // pad: free rows above, for what is raised over the head
  // size: the same drawing made smaller or larger. The shapes are drawn again at that size, so a pixel
  // stays as big as everywhere else in the world
  function clay(w, h, make, pad = 0, size = 1) {
    if (size !== 1) { const draw = make; make = g => draw(sized(g, size)); w = Math.ceil(w * size); h = Math.ceil(h * size); pad = Math.ceil(pad * size); }
    const P = board(w, h + pad), late = [], set = P.set, has = P.has, shift = on => { P.set = on ? (x, y, c) => set(x, y + pad, c) : set; P.has = on ? (x, y) => has(x, y + pad) : has; };
    h += pad; shift(true);
    const dab = (m, x, y, v, s) => P.set(x, y, pick(m.p, v + (m.t(x, y, s) - .5) * m.k, x, y, .5));
    const G3 = {
      P,
      // a rounded mass; o.v lightens it, o.cut keeps only what lies under that line
      blob(m, cx, cy, rx, ry = rx, o = {}) { const s = o.s || Math.round(cx * 3 + cy), rag = o.rag ?? m.rag;
            for (let y = Math.floor(cy - ry - 3); y <= cy + ry + 3; y++) for (let x = Math.floor(cx - rx - 3); x <= cx + rx + 3; x++) {
              if (o.cut !== undefined && y < o.cut || o.end !== undefined && y > o.end) continue;
              const nx = (x - cx) / rx, ny = (y - cy) / ry, d = Math.pow(Math.abs(nx) ** 2.3 + Math.abs(ny) ** 2.3, 1 / 2.3) + (N(x * 1.6, y * 1.3, s) - .5) * rag;
              if (d <= 1) dab(m, x, y, .5 + (o.v || 0) - nx * .22 - ny * .34 - (d > .82 && nx + ny > .2 ? .2 : 0), s); } },
      // a limb along points, thick r0 at the start and r1 at the end
      limb(m, pts, r0, r1 = r0, o = {}) { const s = o.s || Math.round(pts[0][0] * 5 + pts[0][1]), n = pts.length - 1, R = Math.max(r0, r1) + 1, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), rag = o.rag ?? m.rag;
        for (let y = Math.floor(Math.min(...ys) - R); y <= Math.max(...ys) + R; y++) for (let x = Math.floor(Math.min(...xs) - R); x <= Math.max(...xs) + R; x++) {
            let best = 9, bx = 0, by = 0; for (let i = 0; i < n; i++) { const [ax, ay] = pts[i], ux = pts[i + 1][0] - ax, uy = pts[i + 1][1] - ay,
                t = clamp(((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy || 1), 0, 1), r = r0 + (r1 - r0) * (i + t) / n, dx = (x - ax - ux * t) / r, dy = (y - ay - uy * t) / r,
                d = Math.hypot(dx, dy); if (d < best) { best = d; bx = dx; by = dy; } } if (best + (N(x * 1.6, y * 1.4, s) - .5) * rag <= 1) dab(m, x, y, .5 + (o.v || 0) - bx * .3 - by * .26, s); } },
      // a flat piece given by its corners: lighter above and to the left
      slab(m, pts, o = {}) { const s = o.s || Math.round(pts[0][0] * 7 + pts[0][1]), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys),
              w1 = Math.max(...xs) - x0 || 1, h1 = Math.max(...ys) - y0 || 1; P.area(pts, (x, y) => pick(m.p, .62 + (o.v || 0) - (x - x0) / w1 * .34 - (y - y0) / h1 * .22 + (m.t(x, y, s) - .5) * m.k,
              x, y, .5), o.rag ?? m.rag * 2, s); },
      line(c, pts, w = 1) { for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1));
              for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n;
              if (w === 1) P.set(x, y, c); else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) P.set(Math.round(x - (w - 1) / 2) + a, Math.round(y - (w - 1) / 2) + b, c); } } },
      px: (c, x, y, w = 1, h = 1) => P.rect(c, Math.round(x), Math.round(y), w, h),
      // what burns is painted last, over the outline
      glow: fn => late.push(fn),
      // drips and threads hanging from a hem
      fringe(m, x0, x1, y, len, s = 1) { for (let x = Math.round(x0); x <= x1; x++) { const l = rnd(x, s, 4) * len; for (let k = 0; k < l; k++) P.set(x, y + k, m.p[l - k < 2 ? 0 : 1]); } },
      flame(x, y, r, cols = ['#a8320c', '#ec6a1c', '#ffb43c', '#fff0b0'], s = 0) {
            for (let j = -r * 2.4; j <= r; j++) for (let i = -r; i <= r; i++) { const t = j < 0 ? 1 + j / (r * 2.4) : 1 - j / r * .6,
              d = Math.abs(i + Math.sin(j * .9 + s * 1.6) * .8) / (r * t + .01), q = d + (N(i * 1.5 + s * 5, j * 1.2 + s * 9, 3) - .5) * .7;
              if (q < 1) P.set(x + i, y + j, cols[q < .28 && j > -r ? 3 : q < .5 ? 2 : q < .78 ? 1 : 0]); } },
      // a skull looking right of front: cx, cy is its middle, r half its width
      skull(cx, cy, r, { eye = '#ff8a30', jaw = 0, m = M.bone } = {}) { this.blob(m, cx, cy - r * .2, r, r * .92); this.slab(m, [[cx - r * .55, cy + r * .3], [cx + r * .8, cy + r * .3], [cx + r * .66, cy + r * 1.05], [cx - r * .4, cy + r * 1.05]], { v: -.08 });
        const w = Math.max(1, Math.round(r * .42)), hole = '#0c0808'; for (const d of [-.42, .46]) { this.px(hole, cx + d * r - w / 2 + .2, cy - r * .12, w, w); if (w > 2) this.px(hole, cx + d * r - w / 2 + 1, cy - r * .12 + w, w - 1, 1); }
        this.px(hole, cx + r * .05, cy + r * .42, Math.max(1, Math.round(r * .16)), Math.max(1, Math.round(r * .24))); if (r > 4) for (let x = Math.round(cx - r * .38); x < cx + r * .66; x += 2) this.px(m.p[0], x, cy + r * .78, 1, Math.max(1, Math.round(r * .26)));
        if (jaw) { this.px(hole, cx - r * .35, cy + r * 1.05, Math.round(r), Math.round(jaw)); this.slab(m, [[cx - r * .5, cy + r * 1.05 + jaw], [cx + r * .74, cy + r * 1.05 + jaw], [cx + r * .5, cy + r * 1.5 + jaw], [cx - r * .2, cy + r * 1.5 + jaw]], { v: -.14 }); }
        if (eye) this.glow(() => { for (const d of [-.42, .46]) this.px(eye, cx + d * r + (w > 2 ? 0 : -w / 2 + .2), cy - r * .12 + (w > 2 ? 1 : 0), Math.max(1, w >> 1), Math.max(1, w >> 1)); }); },
    };
    make(G3); shift(false);
    // the sky catches the edges that look up
    const d = P.d, up = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (P.has(x, y) && !P.has(x, y - 1) && x + y < w * .9) up.push(y * w + x);
    for (const i of up) { const c = d[i], f = v => Math.min(255, Math.round(v * 1.18 + 10)); d[i] = (255 << 24 | f(c >> 16 & 255) << 16 | f(c >> 8 & 255) << 8 | f(c & 255)) >>> 0; }
    rim(P, '#06090c'); shift(true); late.forEach(fn => fn());
    const c = P.done(); c.pad = pad; return c;
  }
  const hang = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a); return (u, v) => [x + c * u - s * v, y + s * u + c * v]; };
  return { M, clay, hang, N, rnd };
})();

{
  const { M, clay, hang, N, rnd } = CLAY;
  const walk = q => q.step === 1 ? [2, -1, 1, 0] : q.step === 2 ? [-1, 2, 0, 1] : [0, 0, 0, 0]; // feet: forward a, forward b, lifted a, lifted b
  const MOBS = {
    // a brigand under a bear skin: the hood low over two pale eyes, a beard, a notched axe
    raider: [40, 32, (g, q, back) => {
      const X = 14, B = 30, b = q.f, [fa, fb, ua, ub] = walk(q), lean = q.hit ? 2 : q.wind ? -1 : 0, [hx, hy, a] = q.wind ? [X + 8, 9, -2.3] : q.hit ? [X + 13, 20, .5] : [X + 11, 19 + b, -1.2];
      const axe = () => { const P = hang(hx, hy, a), H = (u, v) => P(u, -v); g.line('#2a1a10', [P(-5, .6), P(11, .6)], 2); g.line('#7c5836', [P(-5, 0), P(11, 0)]);
            g.slab(M.steel, [H(6, -1), H(5, -6), H(9, -7.5), H(13, -6), H(12, -1)], { v: -.1 }); g.line('#dfe8f0', [H(5, -6.5), H(9, -7.5), H(13, -6.4)]); g.px('#141820', ...H(9, -7));
            g.slab(M.iron, [H(7, 1), H(8, 4), H(11, 1)]); g.px('#6a1c16', ...H(7, -5)); g.px('#6a1c16', ...H(8, -6)); }; // the edge is on the side the blow travels
      if (back || q.wind) axe();
      for (const [x, f, u] of [[X - 3, fa, ua], [X + 3, fb, ub]]) { g.limb(M.leather, [[x, 21], [x + f * .5, 25], [x + f, 27 - u]], 2.4, 2); g.blob(M.soot, x + f + .6, 28 - u, 2.8, 1.8, { rag: 0 }); }
      g.slab(M.rag, [[X - 6, 15], [X + 6, 15], [X + 7, 23], [X + 3, 25], [X, 23], [X - 4, 25], [X - 7, 23]]); g.px('#120c0a', X - 6, 20 + b, 13, 2); g.px('#a87c34', X + 1, 20 + b, 2, 2);
      g.limb(M.leather, [[X - 6, 14 + b], [X - 8, 18 + b], [X - 6, 21 + b]], 2.3, 1.8);
      g.blob(M.bear, X + lean * .5, 12.5 + b, 8.6, 5, { rag: .5 });
      g.blob(M.bear, X + 1 + lean, 7 + b, 5.4, 5.6); for (const d of [-3, 4]) g.blob(M.bear, X + 1 + lean + d, 2 + b, 1.8, 1.8);
      if (!back) { g.slab(M.soot, [[X + lean, 5 + b], [X + 6 + lean, 5 + b], [X + 6 + lean, 9 + b], [X + lean, 9 + b]], { v: -.5 });
          g.slab(M.rust, [[X - 1 + lean, 9 + b], [X + 6 + lean, 9 + b], [X + 5 + lean, 15 + b], [X + 3 + lean, 17 + b], [X + lean, 14 + b]], { rag: .8 }); g.px('#b8785a', X + 3 + lean, 7 + b, 1, 2);
          g.glow(() => { g.px('#f4e8b8', X + 1 + lean, 7 + b); g.px('#f4e8b8', X + 5 + lean, 7 + b); }); }
      if (!back && !q.wind) axe();
      g.limb(M.soot, [[X + 6, 14 + b], [(X + 6 + hx) / 2 + 1, (14 + hy) / 2 + 2], [hx, hy]], 2.5, 1.7, { v: .05 }); g.slab(M.iron, [[X + 4, 10 + b], [X + 9, 11 + b], [X + 10, 15 + b], [X + 5, 15 + b]], { v: .1, rag: .3 }); g.blob(M.flesh, hx, hy, 1.7, 1.7, { rag: 0 });
    }],
    // a crawler: cracked plates, hooked legs, two mandibles of bone
    skitter: [36, 22, (g, q) => {
      const b = q.f, k = q.run < 0 ? 0 : q.run % 2, fw = q.hit ? 3 : q.wind ? -2 : 0, up = q.wind ? 3 : 0;
      const leg = (x, i, dark) => { const d = (i % 2 ? k : 1 - k) ? 1.5 : -1, l = (i - 1) * 3.4; if (dark) return g.limb(M.soot, [[x, 11], [x + l * .9, 3], [x + l * 1.7 + d, 18]], .9, .6);
            g.limb(M.chitin, [[x, 15], [x + l * .8 + (l < 0 ? -1 : 1), 13], [x + l * 1.3 + d, 20]], 1.1, .7, { v: .25 }); };
      for (let i = 0; i < 3; i++) leg(9 + i * 4.4 + fw, i, true);
      g.blob(M.chitin, 9 + fw, 11 + b, 8, 5.6); for (let i = 0; i < 3; i++) { const x = 4 + i * 4.4 + fw;
          g.slab(M.chitin, [[x - 2, 8 + b], [x + 1, 3 + b - (i === 1)], [x + 4, 7 + b], [x + 4, 13 + b], [x, 14 + b]], { v: .1, rag: .6 }); g.line('#0c1008', [[x + 4, 6 + b], [x + 3, 14 + b]]);
          g.px('#b8c470', x + 1, 4 + b - (i === 1)); }
      g.blob(M.chitin, 19 + fw, 12 + b - up * .5, 4, 3.6, { v: -.1 });
      g.blob(M.soot, 24 + fw, 12 + b - up, 3.8, 3.4, { v: .1, rag: .15 });
      for (let i = 0; i < 3; i++) leg(9 + i * 4.6 + fw, i, false);
      const o = q.wind ? 4 : q.hit ? 0 : 2; g.limb(M.bone, [[26 + fw, 11 + b - up], [30 + fw, 9 + b - up - o * .8], [32.5 + fw, 11.5 + b - up - o * .4]], 1.3, .6, { v: .1 }); g.limb(M.bone, [[26 + fw, 14 + b - up], [30 + fw, 16 + b - up + o * .6], [32.5 + fw, 13.5 + b - up + o * .4]], 1.3, .6);
      g.glow(() => { for (const [x, y] of [[23, 10], [25, 9], [26, 11], [22, 12]]) g.px('#ffb02e', x + fw, y + b - up); g.px('#fff0b0', 25 + fw, 9 + b - up); });
    }],
    // what is left of an archer: bones, a rotten hood, a bow as tall as its chest
    archer: [32, 32, (g, q, back) => {
      const X = 11, b = q.f, [fa, fb, ua, ub] = walk(q);
      for (const [x, f, u] of [[X - 2, fa, ua], [X + 3, fb, ub]]) { g.line(M.bone.p[2], [[x, 20], [x + f * .5 + .5, 24], [x + f, 28 - u]]); g.line(M.bone.p[1], [[x + 1, 20], [x + 1 + f * .5, 24], [x + 1 + f, 28 - u]]); g.px(M.bone.p[3], x + f * .5, 24); g.px(M.bone.p[3], x + f - .5, 29 - u, 4, 1); }
      const quiver = () => { g.slab(M.leather, [[X - 8, 13], [X - 5, 11], [X - 1, 20], [X - 4, 22]]); for (const [x, y] of [[-9, 10], [-7, 9], [-6, 8]]) { g.px('#8a7a5c', X + x, y + 1, 1, 3); g.px('#b8ae94', X + x, y, 1, 2); } };
      if (!back) quiver();
      g.px(M.bone.p[1], X, 12, 2, 9); for (let i = 0; i < 4; i++) { const w = 7 - i % 3; g.px('#120e0c', X - 3, 12 + i * 2, 8, 1);
          g.px(M.bone.p[3 - (i > 2)], X - 3 + (i > 1), 13 + i * 2, w, 1); g.px(M.bone.p[1], X + 2, 13 + i * 2, 2, 1); }
        g.slab(M.bone, [[X - 3, 19], [X + 5, 19], [X + 3, 22], [X - 1, 22]], { v: -.1 });
      g.slab(M.rag, [[X - 6, 10], [X + 6, 10], [X + 6, 15], [X + 3, 13], [X + 1, 16], [X - 2, 13], [X - 4, 19], [X - 7, 17]], { rag: 1 });
      if (back) quiver();
      g.blob(M.rag, X + .5, 6 + b, 5.8, 5.8); g.slab(M.rag, [[X - 5, 5 + b], [X - 8, 9 + b], [X - 4, 12 + b]]);
      if (!back) { g.slab(M.soot, [[X - 2, 3 + b], [X + 6, 3 + b], [X + 6, 11 + b], [X - 1, 11 + b]], { v: -.5 }); g.skull(X + 2.5, 7 + b, 3.6, { eye: '#ff9a3c' }); }
      const bx = X + 15, by = 14, pull = q.wind ? 7 : q.hit ? -1 : 0;
      g.limb(M.wood, [[bx - 2, by - 11], [bx + 1, by - 7], [bx + 2, by], [bx + 1, by + 7], [bx - 2, by + 11]], 1.1, 1.1, { v: .12 }); g.px('#241410', bx + 1, by - 2, 2, 4); g.line('#b4ac98', [[bx - 2, by - 10], [bx - 2 - pull, by], [bx - 2, by + 10]]);
      if (q.wind) { g.px('#dfe8f0', bx + 5, by - 1, 1, 3); g.px('#ffffff', bx + 6, by); }
      g.line(M.bone.p[2], [[X + 5, 12], [X + 9, 15], [bx, by]]); g.px(M.bone.p[4], bx - 1, by - 1, 2, 2); g.line(M.bone.p[2], [[X - 4, 12], q.wind ? [X + 1, 15] : [X - 5, 16], q.wind ? [bx - 3 - pull, by] : [X - 3, 20]]);
    }],
    // a robe in rags, antlers and a deer's skull for a face, a fire that does not burn the hand
    cultist: [34, 38, (g, q, back) => {
      const X = 13, b = q.f, sw = q.step === 1 ? -1 : q.step === 2 ? 1 : 0, [hx, hy, big] = q.wind ? [X + 13, 9, 1.6] : q.hit ? [X + 17, 20, 1] : [X + 12, 20 + b, .3];
      for (const d of [-1, 1]) { const m = d < 0 ? .1 : -.05; g.limb(M.bone, [[X + 1 + d * 2, 9 + b], [X + 1 + d * 6, 6 + b], [X + 1 + d * 7, 1 + b]], 1, .6, { v: m });
          g.line(M.bone.p[2], [[X + 1 + d * 5, 6 + b], [X + 1 + d * 9, 5 + b], [X + 1 + d * 10, 3 + b]]); g.line(M.bone.p[2], [[X + 1 + d * 4, 7 + b], [X + 1 + d * 3, 3 + b]]); }
      g.slab(M.robe, [[X - 4, 15], [X + 5, 15], [X + 7, 24], [X + 9 + sw, 35], [X + 5 + sw, 33], [X + 2 + sw, 36], [X - 2 + sw, 33], [X - 5 + sw, 36], [X - 8 + sw, 34], [X - 6, 24]], { rag: .7 });
      for (const x of [-3, 1, 5]) g.line(M.robe.p[0], [[X + x, 23], [X + x * 1.3 + sw, 33]]); if (!back) { g.line('#8a6a34', [[X - 5, 23], [X + 1, 25], [X + 6, 23]]); g.px('#c8a050', X, 24, 2, 3); g.px('#8a6a34', X + 1, 27, 1, 4); }
      g.limb(M.robe, [[X - 5, 17 + b], [X - 8, 22 + b], [X - 5, 26 + b]], 2.6, 2);
      g.blob(M.robe, X + .5, 15 + b, 7.4, 4.4); g.blob(M.robe, X + 1, 11 + b, 5.4, 5.6);
      if (!back) { g.slab(M.soot, [[X - 1, 8 + b], [X + 6, 8 + b], [X + 6, 16 + b], [X, 16 + b]], { v: -.5 });
          g.slab(M.bone, [[X - 1, 8 + b], [X + 5, 8 + b], [X + 6, 11 + b], [X + 4, 17 + b], [X + 2, 17 + b], [X - 1, 11 + b]], { v: .05 }); g.px('#0c0808', X, 11 + b, 2, 2);
          g.px('#0c0808', X + 4, 11 + b, 2, 2); g.px(M.bone.p[1], X + 2, 15 + b, 2, 1); g.glow(() => { g.px('#ff70d8', X + 1, 11 + b); g.px('#ff70d8', X + 4, 11 + b); }); } else g.line(M.robe.p[0],
          [[X + 1, 7 + b], [X + 1, 18 + b]]);
      g.limb(M.robe, [[X + 5, 16 + b], [(X + 5 + hx) / 2, (17 + hy) / 2 + 2], [hx - 1, hy + 2]], 2.4, 2.8, { v: .05 }); g.px(M.flesh.p[2], hx - 1, hy, 3, 2); g.px(M.flesh.p[3], hx - 1, hy - 1, 1, 1); g.px(M.flesh.p[3], hx + 1, hy - 1, 1, 1);
      g.glow(() => g.flame(hx, hy - 4 - big, 2.4 + big, undefined, q.f + q.step * 2 + (q.wind ? 5 : 0)));
    }],
    // a troll of the underwood: moss on its back, one horn broken, fists like boulders
    brute: [52, 44, (g, q, back) => {
      const X = 25, b = q.f, Y = q.hit ? 4 : 0, [fa, fb, ua, ub] = walk(q);
      for (const [x, f, u] of [[X - 7, fa, ua], [X + 7, fb, ub]]) { g.limb(M.hide, [[x, 29], [x + f, 38 - u]], 4.6, 3.8, { v: -.1 }); g.blob(M.hide, x + f + 1, 40 - u, 4.8, 2.4, { v: -.05 }); for (let i = 0; i < 3; i++) g.px(M.bone.p[2], x + f - 1 + i * 2.6, 41 - u); }
      const arm = (pts, d) => { g.limb(M.hide, pts, 5, 3.6, { v: d < 0 ? .05 : -.05 }); const [x, y] = pts[2]; g.limb(M.leather, [[x - d * .5, y - 4], [x, y - 2]], 4, 4, { v: -.05 });
            g.blob(M.hide, x, y + 2, 5, 4.4, { v: .05 }); for (let i = -1; i < 2; i++) g.line(M.hide.p[0], [[x + i * 2.6, y + 2], [x + i * 2.6, y + 5]]); g.px(M.iron.p[3], x - 3, y - 3);
            g.px(M.iron.p[3], x + 2, y - 3); };
      const arms = q.wind ? [[[X - 12, 18], [X - 19, 13], [X - 15, 8]], [[X + 12, 18], [X + 19, 13], [X + 15, 8]]] : q.hit ? [[[X - 11, 20], [X - 12, 29], [X - 4, 36]],
          [[X + 12, 20], [X + 17, 28], [X + 11, 36]]] : [[[X - 13, 17 + b], [X - 19, 25 + b], [X - 17, 33 + b - ua * 2]], [[X + 13, 17 + b], [X + 19, 25 + b], [X + 17, 33 + b - ub * 2]]];
      const both = () => arms.forEach((p, i) => arm(p, i ? 1 : -1));
      if (q.wind || back) both();
      g.blob(M.hide, X, 23 + b + Y, 13, 10.5); g.blob(M.moss, X - 9, 14 + b + Y, 7, 4.6); g.blob(M.moss, X + 9, 14 + b + Y, 7, 4.6, { v: -.1 }); g.blob(M.moss, X, 12 + b + Y, 8, 4, { v: -.1 });
      if (!back) { g.blob(M.hide, X + 1, 25 + b + Y, 8, 6, { v: .12 }); g.line(M.hide.p[0], [[X - 6, 20 + b + Y], [X, 22 + b + Y], [X + 7, 20 + b + Y]]);
          g.line(M.flesh.p[3], [[X + 2, 23 + b + Y], [X + 7, 28 + b + Y]]); for (const k of [0, 2, 4]) g.px(M.flesh.p[1], X + 2 + k, 24 + b + Y + k); } else {
          for (let i = 0; i < 4; i++) g.slab(M.bone, [[X - 2, 15 + i * 4 + b + Y], [X + 2, 15 + i * 4 + b + Y], [X, 11 + i * 4 + b + Y]]); }
      g.slab(M.leather, [[X - 11, 29 + Y * .5], [X + 11, 29 + Y * .5], [X + 8, 36], [X + 3, 34], [X, 38], [X - 4, 34], [X - 9, 37]], { rag: .9 }); g.px('#120c0a', X - 11, 29 + Y * .5, 23, 2); g.skull(X, 31 + Y * .5, 2.6, { eye: 0 });
      const y = 10 + b + Y * 1.5;
      g.limb(M.bone, [[X - 5, y - 2], [X - 10, y - 4], [X - 12, y - 9]], 2, .7); g.limb(M.bone, [[X + 5, y - 2], [X + 9, y - 4]], 2, 1.6, { v: -.1 });
      g.blob(M.hide, X, y, 6.6, 6, { v: .05 }); g.blob(M.hide, X + .5, y + 4, 5.4, 3, { v: .1 });
      if (!back) { g.slab(M.hide, [[X - 5, y - 2], [X + 6, y - 2], [X + 5, y], [X - 4, y]], { v: -.4 }); g.px('#0c0808', X - 4, y, 3, 2); g.px('#0c0808', X + 2, y, 3, 2);
          const open = q.wind || q.hit ? 3 : 1; g.px('#1c0a0a', X - 3, y + 5, 8, open); for (const x of [-3, 4]) { g.px(M.bone.p[3], X + x, y + 4, 1, 2); g.px(M.bone.p[2], X + x + 1, y + 5); }
          g.glow(() => { g.px('#ffb83a', X - 3, y, 2, 1); g.px('#ffb83a', X + 3, y, 2, 1); }); } else g.blob(M.moss, X, y - 2, 6, 3.4);
      if (!q.wind && !back) both();
    }],
    // a drowned belly swollen with spores, stitched shut; it glows from the seams before it bursts
    bloat: [32, 32, (g, q) => {
      const X = 15, b = q.f, sw = q.wind ? 2.4 : 0, m = q.wind ? { ...M.rot, p: ['#4a1e0a', '#8a4012', '#c8761e', '#eeae3c', '#fff0a0'] } : M.rot, k = q.run;
      for (const [x, u] of [[X - 5, k === 0 ? 2 : 0], [X + 5, k === 2 ? 2 : 0]]) { g.limb(M.hide, [[x, 23], [x + 1, 28 - u]], 2.4, 2); g.blob(M.hide, x + 1.6, 29 - u, 2.8, 1.5); }
      g.limb(m, [[X - 8, 16 + b], [X - 12 - sw, 20 + b]], 2, 1.2, { v: -.1 }); g.limb(m, [[X + 9, 16 + b], [X + 13 + sw, 19 + b - sw]], 2, 1.2, { v: -.1 });
      g.blob(m, X, 19 + b * .6, 10 + sw, 7.6 + sw * .7, { rag: .12 }); g.blob(m, X - 1, 12 + b - sw, 7.6 + sw, 7 + sw * .6, { rag: .12, v: .06 }); g.blob(m, X + 7, 14 + b, 4, 4.4, { v: -.05 });
      for (const [x, y, r] of [[-8, 18, 2.6], [5, 7, 2.2], [9, 20, 2.4], [-4, 6, 1.8], [-1, 24, 2]]) { g.blob(M.brass, X + x, y + b - sw * .6, r, r * .9, { v: .16 }); g.px('#f4e08a', X + x - 1, y + b - sw * .6 - 1); }
      g.line('#14180a', [[X - 6, 17 + b], [X, 19 + b], [X + 7, 16 + b]]); for (let i = 0; i < 5; i++) g.line(q.wind ? '#fff2b0' : '#c8b890', [[X - 5 + i * 2.8, 15.5 + b], [X - 5 + i * 2.8, 20 + b]]);
      g.line('#0c0e06', [[X - 5, 9 + b - sw], [X - 2, 11 + b - sw]], 2); g.px('#0c0e06', X + 2, 10 + b - sw, 4, 3); g.px(m.p[0], X + 3, 13 + b - sw, 1, 3); g.px(m.p[3], X + 2, 9 + b - sw, 4, 1); g.glow(() => g.px(q.wind ? '#ffffff' : '#d8ff6a', X + 3, 11 + b - sw, 2, 1));
      g.slab(M.moss, [[X - 6, 7 + b - sw], [X - 1, 3 + b - sw], [X + 4, 6 + b - sw], [X + 1, 8 + b - sw], [X - 3, 10 + b - sw]], { rag: 1.4 });
      g.fringe(M.moss, X - 8, X + 8, 25, 3, q.f + 2);
    }],
    // a starved wolf, frost on the spine, ribs showing
    hound: [44, 26, (g, q) => {
      const b = q.f * .6, r = q.run, low = q.wind ? 3 : 0, fly = q.hit ? 2 : 0, y = 11 + b + low - fly;
      const run = r < 0 ? null : [[4, -4], [1, -1], [-4, 4], [-1, 1]][r], L = fly ? [-6, -8, 7, 5] : q.wind ? [2, 0, 3, 4] : run ? [run[0], run[1], run[1], run[0]] : [0, 0, 0, 0], up = run && r % 2 ? 2 : 0;
      const leg = (x, l, dark, u, hind) => { const v = dark ? -.24 : .02; g.limb(M.wolf, [[x, y + 2], [x + l * .4 + (hind ? -1.5 : .6), 17 - u * .5 - fly], [x + l, 23 - u - fly]], 2.2, 1, { v, rag: .2 }); g.px(M.wolf.p[dark ? 1 : 3], x + l - .5, 23 - u - fly, 3, 1); };
      leg(11, L[1], true, up, true); leg(25, L[3], true, 0);
      g.limb(M.wolf, [[8, y], [4, y + 1], [1, y + 5 - (q.hit ? 7 : 0)]], 2.4, 1, { rag: .6 });
      g.blob(M.wolf, 11, y + .5, 5.4, 4.8); g.limb(M.wolf, [[10, y + .5], [18, y + 1], [25, y - .5]], 4, 5.4); for (let i = 0; i < 3; i++) g.line(M.wolf.p[0], [[15 + i * 2.4, y + 1], [14.4 + i * 2.4, y + 4]]);
      for (let i = 0; i < 6; i++) { const x = 9 + i * 3; g.slab(M.ice, [[x - 1.4, y - 3], [x - 2.4, y - 7 - (i % 2) * 1.6], [x + 1.6, y - 3]], { v: .15 }); }
      g.blob(M.wolf, 26, y - 2, 5, 5.2, { rag: .6, v: .06 });
      leg(9, L[0], false, 0, true); leg(23, L[2], false, up);
      const hx = 32 + fly, hy = y - 4 + low * .3;
      g.slab(M.wolf, [[hx - 3, hy - 2], [hx - 5, hy - 8], [hx, hy - 3]], { v: -.2 }); g.blob(M.wolf, hx, hy, 4, 3.6, { rag: .2 }); g.slab(M.wolf, [[hx - 1, hy - 2], [hx - 2, hy - 8], [hx + 3, hy - 2]]);
      const open = q.wind || q.hit ? 2 : 0; g.slab(M.wolf, [[hx + 1, hy - 1], [hx + 8, hy + .6], [hx + 8, hy + 2.5], [hx + 1, hy + 3]], { v: .1, rag: 0 }); g.px('#0a0c14', hx + 7, hy);
      if (open) { g.px('#5a1420', hx + 2, hy + 3, 5, 2); g.slab(M.wolf, [[hx, hy + 4], [hx + 7, hy + 5], [hx + 5, hy + 7], [hx, hy + 6]], { rag: 0, v: -.1 }); } for (const x of [3, 5, 7]) g.px('#eef4fa', hx + x, hy + 3); if (open) for (const x of [4, 6]) g.px('#eef4fa', hx + x, hy + 4);
      g.glow(() => { g.px('#bff4ff', hx + 2, hy - 1, 2, 1); g.px('#ffffff', hx + 3, hy - 1); });
    }],
  };
  for (const k in MOBS) { const [w, h, art] = MOBS[k]; MOB_SIZE[k] = [w, h]; MOB_ART[k] = art; }
  mobSprite = (type, pose = 0, back = false) => sprite(`beast:${type}:${pose}:${back}`, () => clay(...MOB_SIZE[type], g => MOB_ART[type](g, poseOf(pose), back), MOB_PAD[type] || 0, MONSTERS[type].size));

  // ---------- The guardians ----------
  const wave = (f, a) => [0, a, 0, -a][f];
  const claws = (g, x, y, d, m, n = 3, len = 4) => { for (let i = 0; i < n; i++) g.limb(m, [[x + (i - 1) * 2.6, y], [x + (i - 1) * 3.4 + d, y + len]], 1.1, .5, { v: .1 }); };
  const KINGS = {
    // Gorran, buried in his own forge: an iron mask welded on, ash in the beard, chimneys on his back
    hammer: [104, 92, (g, f, { up, step }) => {
      const X = 46, b = wave(f, 1), la = step === 1 ? 3 : 0, lb = step === 2 ? 3 : 0;
      for (const [x, h] of [[-17, 16], [-9, 9]]) { g.slab(M.iron, [[X + x - 4, h + b], [X + x + 4, h + b], [X + x + 5, 42], [X + x - 5, 42]], { v: -.05 });
          g.slab(M.rust, [[X + x - 5, h + b], [X + x + 5, h + b], [X + x + 5, h + 4 + b], [X + x - 5, h + 4 + b]]); g.glow(() => g.flame(X + x, h - 3 + b, 3, undefined, f + x)); }
      for (const [x, u] of [[-13, la], [11, lb]]) { g.limb(M.soot, [[X + x, 66], [X + x, 80 - u]], 8, 7); g.slab(M.iron, [[X + x - 8, 78 - u], [X + x + 7, 78 - u], [X + x + 10, 89 - u], [X + x - 9, 89 - u]]); g.px(M.iron.p[4], X + x - 6, 80 - u, 5, 1); g.px(M.iron.p[0], X + x - 8, 84 - u, 17, 1); }
      const hand = up ? [X + 31, 22 + b] : [X + 31, 56 + b], off = up ? [X - 33, 26 + b] : [X - 30, 62 + b];
      const hammer = () => { const [x, y] = hand, t = up ? y - 18 : y - 30; g.limb(M.wood, [[x, t], [x, up ? y + 10 : 88]], 1.8, 1.8);
            g.slab(M.iron, [[x - 15, t - 9], [x + 13, t - 9], [x + 15, t + 8], [x - 15, t + 9]], { v: .04 });
            g.slab(M.rust, [[x - 15, t - 9], [x - 10, t - 9], [x - 10, t + 9], [x - 15, t + 9]], { v: .1 }); g.slab(M.rust, [[x + 9, t - 9], [x + 14, t - 9], [x + 15, t + 8], [x + 9, t + 8]]);
            for (const k of [-12, 11]) g.px(M.iron.p[4], x + k, t - 6, 2, 2);
        g.px('#0c0808', x - 6, t - 4, 11, 9); for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const n = N(i * 1.3 + f * 3, j * 1.3, 8);
            g.px(n > .62 ? '#ffe08a' : n > .45 ? '#ff9a2c' : n > .3 ? '#d84a12' : '#5a1c0c', x - 5 + i, t - 3 + j); } for (const k of [-3, 1]) g.px(M.iron.p[1], x + k, t - 4, 1, 9); };
      if (up) hammer();
      g.limb(M.soot, [[X - 22, 40 + b], [X - 33, up ? 38 : 51 + b], off], 8, 6);
      g.blob(M.soot, X, 52 + b, 26, 20, { rag: .15 });
      g.slab(M.leather, [[X - 15, 44 + b], [X + 16, 44 + b], [X + 19, 76], [X + 7, 80], [X, 77], [X - 9, 81], [X - 18, 75]], { rag: 1, v: .05 });
        for (const [x, y] of [[-9, 66], [8, 70], [12, 60]]) g.blob(M.soot, X + x, y, 3, 2, { v: -.3 }); g.px('#120c0a', X - 21, 62, 43, 4);
        g.slab(M.brass, [[X - 4, 60], [X + 6, 60], [X + 6, 68], [X - 4, 68]]); g.px('#120c0a', X - 1, 63, 4, 2);
      for (const d of [-1, 1]) { g.blob(M.iron, X + d * 22, 36 + b, 10, 8.5, { rag: .1 }); g.px(M.iron.p[0], X + d * 22 - 8, 39 + b, 17, 1); g.slab(M.iron, [[X + d * 22 - 3, 29 + b], [X + d * 22 + 3, 29 + b], [X + d * 25, 21 + b]], { v: .1 }); g.px(M.iron.p[4], X + d * 22 - 5, 34 + b, 2, 1); }
      // beard of ash and ember over the chest, then the welded mask
      g.slab(M.soot, [[X - 13, 34 + b], [X + 14, 34 + b], [X + 13, 50 + b], [X + 7, 58 + b], [X + 4, 67 + b], [X - 1, 60 + b], [X - 5, 64 + b], [X - 9, 53 + b]], { v: .34, rag: 2 });
      for (let i = 0; i < 7; i++) { const x = X - 9 + i * 3.4; g.line(M.soot.p[1], [[x, 40 + b], [x + (X - x) * .2, 54 + b - Math.abs(i - 3) * 2]]); }
        g.glow(() => { for (let i = 0; i < 8; i++) { const x = X - 9 + rnd(i, 4) * 19, y = 42 + rnd(i, 7) * 14 + b; g.px((i + f) % 3 ? '#e0561a' : '#ffb84a', x, y, 1, 1 + (i % 2)); } });
      g.slab(M.iron, [[X - 12, 18 + b], [X - 7, 12 + b], [X + 7, 12 + b], [X + 13, 18 + b], [X + 14, 32 + b], [X + 8, 38 + b], [X - 6, 38 + b], [X - 13, 32 + b]], { v: .06 });
        g.slab(M.rust, [[X - 1, 9 + b], [X + 3, 9 + b], [X + 4, 32 + b], [X, 32 + b]], { v: .08 }); g.slab(M.rust, [[X - 13, 21 + b], [X + 14, 21 + b], [X + 14, 24 + b], [X - 13, 24 + b]]);
      for (const [x, y] of [[-11, 18], [-11, 29], [11, 18], [11, 30]]) g.px(M.iron.p[4], X + x, y + b); for (let i = 0; i < 5; i++) g.px('#0c0808', X - 6 + i * 3, 33 + b, 2, 4); g.px('#0c0808', X - 9, 25 + b, 8, 4); g.px('#0c0808', X + 5, 25 + b, 7, 4);
      g.glow(() => { g.px('#ff8a24', X - 8, 26 + b, 6, 2); g.px('#ff8a24', X + 6, 26 + b, 5, 2); g.px('#ffe9a0', X - 6, 26 + b, 2, 1); g.px('#ffe9a0', X + 8, 26 + b, 2, 1); if (up) for (let i = 0; i < 5; i++) g.px('#ff8a24', X - 6 + i * 3, 34 + b, 1, 2); });
      if (!up) hammer();
      g.limb(M.soot, [[X + 23, 40 + b], [X + (up ? 34 : 33), up ? 36 : 48 + b], hand], 8, 6, { v: -.04 });
      for (const [x, y] of [hand, off]) { g.blob(M.leather, x, y, 6.6, 6); for (let i = -1; i < 3; i++) g.line(M.leather.p[0], [[x - 5 + i * 3, y + 1], [x - 5 + i * 3, y + 4]]); g.px(M.iron.p[3], x - 4, y - 4, 7, 1); }
    }],
    // the Mother of Worms: a pale grub reared up, a mouth that is only teeth, her young all over her
    worm: [96, 88, (g, f, { up, step }) => {
      const b = wave(f, 1.2), s = step === 1 ? -2 : step === 2 ? 2 : 0, H = up ? -6 : 0;
      const body = [[18, 78, 15, 9], [32, 75, 17, 11], [49, 71, 19, 14], [56, 58 + b * .3, 18, 13], [54, 46 + b * .6 + H * .4, 16, 12], [52, 35 + b + H * .8, 15, 12]];
      body.forEach(([x, y, rx, ry], i) => { const k = i < 3 ? s * (i - 1) : 0; g.blob(i % 2 ? M.rot : M.grub, x + k, y, rx, ry, { rag: .1, v: i % 2 ? -.02 : -.14, s: i }); g.blob(M.grub, x + k + 3, y + 1, rx * .62, ry * .66, { v: .1, rag: .2 });
        for (const d of [-1, 1]) g.limb(M.bone, [[x + k + d * rx * .8, y - ry * .2], [x + k + d * (rx + 5), y - ry * .7 - (up ? 3 : 0)]], 1.6, .5); for (let t = 0; t < 7; t++) { const a = .5 + t * .33; g.px(M.rot.p[0], x + k + Math.cos(a) * rx * .9, y + Math.sin(a) * ry * .88, 2, 1); } });
      for (let i = 0; i < 7; i++) { const x = 12 + i * 11 + s, y = 82 + (i % 2); g.limb(M.chitin, [[x, y - 4], [x - 3 + (i + step) % 2 * 3, y], [x - 2, 86]], 1.6, .8, { v: .1 }); }
      const X = 52, Y = 26 + b + H; g.blob(M.rot, X, Y, 17, 15, { rag: .14 }); g.blob(M.moss, X - 7, Y - 12, 8, 4);
      // the mouth: a ragged well with rings of teeth
      const mw = up ? 12.5 : 10, mh = up ? 12 : 8.5; g.blob(M.flesh, X + 3, Y + 4, mw + 2, mh + 2, { rag: .2, v: -.06 }); g.blob(M.red, X + 3, Y + 4, mw, mh, { rag: .2, v: -.34 }); g.blob(M.soot, X + 3, Y + 5, mw * .5, mh * .5, { rag: .1, v: -.6 });
      for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 13 - ring * 4; i++) {
          const a = i / (13 - ring * 4) * 6.283 + ring * .3, r = ring ? .58 : .96, c = Math.cos(a), q = Math.sin(a), l = ring ? .2 : .32;
          g.limb(M.bone, [[X + 3 + c * mw * r, Y + 4 + q * mh * r], [X + 3 + c * mw * (r - l), Y + 4 + q * mh * (r - l)]], ring ? .8 : 1.3, .4, { v: ring ? -.1 : .2 }); }
      for (const [x, y, r] of [[-11, -5, 2], [-7, -9, 2.4], [-1, -11, 2], [5, -10, 2.4], [11, -7, 1.8], [-13, 1, 1.4]]) { g.px('#120e06', X + x - r, Y + y - r + 1, r * 2, r * 2 - 1);
          g.glow(() => { g.px('#e8a020', X + x - r + 1, Y + y - r + 1, r * 2 - 2, Math.max(1, r * 2 - 2)); g.px('#fff0a0', X + x - r + 1, Y + y - r + 1); }); }
      // her young
      for (const [x, y, l] of [[20, 68, 6], [58, 74, 7], [36, 60, 5], [60, 55, 5], [8, 72, 5]]) { const w = wave((f + x) & 3, 1.5); g.limb(M.grub, [[x, y], [x + l * .5, y - 3 + w], [x + l, y - 1 - w], [x + l + 2, y - 5]], 1.9, 1.4, { v: .2 }); g.px('#2a1008', x + l + 2, y - 6); }
      g.glow(() => { for (let i = 0; i < 4; i++) g.px('#b8d040', X - 3 + i * 4, Y + mh + 5 + (i * 3 + f * 2) % 7, 1, 3); });
    }],
    // Vaelith, herald of the void: six tattered wings, a broken halo of glass, no face
    halo: [112, 96, (g, f, { up }) => {
      const X = 56, b = wave(f, 1.4), lift = up ? -9 : 0;
      const wing = (d, y0, ang, len, n, v) => { for (let i = n - 1; i >= 0; i--) {
              const a = ang + i * .2, L = len * (1 - Math.abs(i - 1) * .1), x1 = X + d * (8 + Math.cos(a) * L), y1 = y0 + Math.sin(a) * L + b * (i * .5),
              mx = X + d * (8 + Math.cos(a - .14) * L * .55), my = y0 + Math.sin(a - .14) * L * .55;
              g.limb(M.plume, [[X + d * 6, y0], [mx, my], [x1, y1]], 3.2, 1.2, { v: v - i * .05 + (d < 0 ? .04 : -.04), rag: .6, s: i * 7 + (d > 0 ? 3 : 0) }); }
            g.limb(M.bone, [[X + d * 6, y0 - 1], [X + d * (8 + Math.cos(ang - .1) * len * .5), y0 + Math.sin(ang - .1) * len * .5 - 2]], 1.5, .7, { v: -.1 }); };
      for (const d of [-1, 1]) { wing(d, 52, .5 - lift * .01, 36, 5, -.06); wing(d, 40, -.08 + lift * .02, 45, 5, .02); wing(d, 34, -.72 + lift * .025, 42, 5, .1); }
      for (let i = 0; i < 9; i++) { const a = -2.9 + i * .33, gone = i === 3 || i === 7, r = 21; if (gone) continue; const x = X + Math.cos(a) * r, y = 24 + b + Math.sin(a) * r * .8;
          g.slab(M.brass, [[x - 2, y + 2], [x + Math.cos(a) * 7, y + Math.sin(a) * 7], [x + 2, y + 2]], { v: .16, rag: 0 }); g.px('#f4e09a', x + Math.cos(a) * 3, y + Math.sin(a) * 3); }
      g.slab(M.robe, [[X - 10, 34], [X + 10, 34], [X + 13, 56], [X + 17, 84 + b], [X + 11, 80], [X + 7, 92 + b], [X + 2, 84], [X - 3, 94 + b], [X - 7, 83], [X - 12, 90 + b], [X - 17, 80], [X - 13, 56]], { rag: 1.2, v: -.08 });
      for (const x of [-7, -2, 4, 9]) g.line(M.robe.p[0], [[X + x, 50], [X + x * 1.3, 82 + b]]); g.slab(M.brass, [[X - 2, 44], [X + 3, 44], [X + 2, 74], [X, 79], [X - 2, 74]], { v: -.05 });
        for (let y = 48; y < 74; y += 5) g.px('#1a0c2a', X, y, 1, 3); g.slab(M.brass, [[X - 12, 52], [X + 12, 52], [X + 12, 55], [X - 12, 55]], { v: -.1 });
      g.blob(M.robe, X, 36 + b * .5, 14, 7); g.slab(M.robe, [[X - 12, 36 + b], [X - 12, 22 + b], [X - 5, 10 + b], [X + 2, 7 + b], [X + 8, 13 + b], [X + 13, 24 + b], [X + 12, 37 + b]], { v: .12, rag: .8 });
      g.slab(M.soot, [[X - 7, 20 + b], [X, 13 + b], [X + 8, 21 + b], [X + 8, 34 + b], [X + 1, 40 + b], [X - 6, 34 + b]], { v: -.9, rag: .6 });
      g.glow(() => { const r = up ? 5 : 3.4; for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
              const q = Math.abs(i) * .9 + Math.abs(j) * (up ? .8 : 1.5) + (N(i * 2 + f * 4, j * 2, 5) - .5) * 2;
              if (q < r) g.px(q < r * .35 ? '#ffffff' : q < r * .7 ? '#d8b8ff' : '#8a50e0', X + 1 + i, 26 + b + j); }
              for (let i = 0; i < 9; i++) g.px(i % 2 ? '#b088f0' : '#6a3cc0', X - 30 + rnd(i, f, 2) * 62, 12 + rnd(i, f, 3) * 66); });
      for (const d of [-1, 1]) { const hx = X + d * (up ? 23 : 15), hy = up ? 20 + b : 60 + b;
          g.limb(M.robe, [[X + d * 11, 37 + b], [X + d * (up ? 21 : 17), up ? 36 : 48 + b], [hx, hy]], 4.6, 4, { v: d < 0 ? .1 : -.02 });
          for (let i = -1; i < 2; i++) g.line(M.bone.p[3], [[hx + i * 2, hy], [hx + i * 3, hy + (up ? -7 : 7)]]);
          if (up) g.glow(() => { for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const q = Math.abs(i) + Math.abs(j) + rnd(i, j, f) * 1.4;
              if (q < 4.6) g.px(q < 2 ? '#ffffff' : q < 3.4 ? '#c8a0ff' : '#7a44d8', hx + i, hy - 11 + j); } }); }
    }],
    // Ossan, King of Bones: a giant's skull, a rusted crown grown into it, a scythe of green fire
    crown: [96, 96, (g, f, { up, step }) => {
      const X = 42, b = wave(f, 1), la = step === 1 ? 3 : 0, lb = step === 2 ? 3 : 0, hand = up ? [X + 29, 34 + b] : [X + 27, 58 + b], off = up ? [X - 30, 30 + b] : [X - 25, 70 + b];
      g.slab(M.cloak, [[X - 20, 42], [X + 20, 42], [X + 26, 66], [X + 30, 90 + b], [X + 22, 84], [X + 15, 93], [X + 6, 86], [X - 4, 93], [X - 13, 86], [X - 22, 93], [X - 30, 86 + b], [X - 25, 64]], { rag: 1.6, v: -.16 });
      for (const [x, u] of [[-8, la], [8, lb]]) { g.limb(M.bone, [[X + x, 68], [X + x + 1, 79 - u]], 3, 2.6); g.blob(M.bone, X + x, 79 - u, 3.6, 3.2);
          g.limb(M.bone, [[X + x, 80 - u], [X + x, 90 - u]], 2.4, 2); g.slab(M.iron, [[X + x - 5, 88 - u], [X + x + 5, 88 - u], [X + x + 8, 94 - u], [X + x - 5, 94 - u]]); }
      g.limb(M.bone, [[X, 44 + b], [X + 1, 68]], 2.6, 2.6, { v: -.16 }); for (let i = 0; i < 5; i++) { const y = 46 + i * 4.4 + b * .6, w = 15 - i * 1.7;
          g.limb(M.bone, [[X - 1, y - 2], [X - w, y], [X - w + 2, y + 3.4], [X - 3, y + 3]], 1.3, 1);
          g.limb(M.bone, [[X + 2, y - 2], [X + w, y], [X + w - 1, y + 3.4], [X + 4, y + 3]], 1.3, 1, { v: -.12 }); }
      g.slab(M.bone, [[X - 11, 66], [X + 12, 66], [X + 8, 73], [X + 1, 76], [X - 7, 73]], { v: -.06 }); g.slab(M.cloak, [[X - 10, 68], [X + 11, 68], [X + 7, 84], [X + 2, 80], [X - 2, 86], [X - 7, 80]], { rag: 1.4 }); g.slab(M.brass, [[X - 12, 65], [X + 13, 65], [X + 13, 69], [X - 12, 69]]);
      const staff = () => { const [x, y] = hand, t = up ? 8 + b : 24 + b; g.limb(M.wood, [[x - 1, t], [x + 1, up ? 74 : 92]], 1.7, 1.5);
            for (let i = 0; i < 4; i++) g.px('#1a100a', x - 1, t + 12 + i * 9, 3, 2); g.slab(M.iron, [[x - 2, t], [x + 6, t - 5], [x + 17, t - 3], [x + 24, t + 9], [x + 16, t + 4], [x + 5, t + 5]],
              { v: .1 }); g.line(M.steel.p[3], [[x + 6, t + 5], [x + 16, t + 4], [x + 24, t + 9]]);
            g.glow(() => g.flame(x, t - 4, up ? 5 : 3.6, ['#0c4a34', '#1f9a62', '#6ae8a0', '#e8fff0'], f + 3)); };
      if (up) staff();
      for (const [d, h] of [[-1, off], [1, hand]]) { const el = d < 0 ? (up ? [X - 30, 46 + b] : [X - 27, 57 + b]) : up ? [X + 30, 50 + b] : [X + 31, 50 + b];
          g.limb(M.bone, [[X + d * 19, 44 + b], el], 2.6, 2.2); g.blob(M.bone, ...el, 3, 3); g.limb(M.bone, [el, h], 2, 1.8);
          if (d < 0) claws(g, h[0], h[1] + (up ? -8 : 1), up ? 0 : 1, M.bone, 3, 6); }
      if (!up) staff(); g.blob(M.bone, hand[0], hand[1], 4, 3.4); for (let i = 0; i < 3; i++) g.px(M.bone.p[1], hand[0] - 3 + i * 3, hand[1] + 1, 1, 3);
      for (const d of [-1, 1]) { g.blob(M.bear, X + d * 18, 42 + b, 10, 6, { v: -.05 }); g.slab(M.iron, [[X + d * 13, 38 + b], [X + d * 26, 40 + b], [X + d * 27, 46 + b], [X + d * 14, 44 + b]], { v: .05 }); g.slab(M.bone, [[X + d * 18, 38 + b], [X + d * 22, 38 + b], [X + d * 25, 29 + b]]); }
      g.skull(X + 1, 25 + b, 13.5, { eye: 0, jaw: up ? 5 : 1.5 }); g.line(M.bone.p[0], [[X - 7, 15 + b], [X - 4, 19 + b], [X - 6, 22 + b]]); g.px(M.bone.p[1], X + 8, 30 + b, 3, 2);
      const cy = 14 + b; g.slab(M.brass, [[X - 14, cy + 3], [X - 16, cy - 8], [X - 10, cy - 2], [X - 8, cy - 13], [X - 3, cy - 3], [X + 2, cy - 15], [X + 6, cy - 3], [X + 11, cy - 11],
            [X + 13, cy - 2], [X + 18, cy - 7], [X + 16, cy + 3], [X + 8, cy + 5], [X - 7, cy + 5]], { rag: .6, v: -.04 });
        g.slab(M.rust, [[X - 14, cy + 1], [X + 16, cy + 1], [X + 15, cy + 4], [X - 13, cy + 4]], { v: -.05 });
      for (const [x, c] of [[-8, '#3a8a9a'], [1, '#b02c3c'], [10, '#3a8a9a']]) { g.px('#1a0c08', X + x - 1, cy, 4, 4); g.px(c, X + x, cy + 1, 2, 2); }
      g.glow(() => { for (const x of [-5.6, 7]) { const px = Math.round(X + 1 + x), py = Math.round(24 + b); g.px('#1f9a62', px - 1, py, 4, 4); g.px('#8affc0', px, py + 1, 2, 2); g.px('#f4fff8', px, py + 1); g.px('#1f9a62', px + (f % 2), py - 2, 1, 2); } });
    }],
    // Brina, the ice widow: half a starved woman under a veil, half a spider cut from a glacier
    spikes: [116, 92, (g, f, { up, step }) => {
      const X = 56, b = wave(f, 1.2);
      const leg = (d, i, v) => { const s = step ? ((i + (d > 0) + step) % 2 ? 3 : -2) : 0, x1 = X + d * (22 + i * 7), y1 = 32 + i * 6 - (up ? 6 : 0) + b * .6, x2 = X + d * (30 + i * 8) + s,
              y2 = 90 - (3 - i) * 2 - (s > 0 ? 3 : 0); g.limb(M.ice, [[X + d * 11, 62 + b * .5], [x1, y1]], 2.6, 2.2, { v });
            g.limb(M.ice, [[x1, y1], [(x1 + x2) / 2 + d * 3, (y1 + y2) / 2], [x2, y2]], 2.2, .6, { v: v - .05 }); g.slab(M.ice, [[x1 - 2, y1 + 1], [x1 + d * 2, y1 - 7], [x1 + 3, y1 + 1]], { v: .2 });
            g.line('#eafaff', [[x1, y1 + 2], [x1 + (x2 - x1) * .4, y1 + (y2 - y1) * .4]]); };
      for (const d of [-1, 1]) for (const i of [0, 2]) leg(d, i, -.16);
      g.blob(M.ice, X, 70 + b * .4, 19, 14, { rag: .14, v: -.1 }); for (const [x, y, h] of [[-15, 64, 13], [-8, 60, 17], [14, 64, 14], [8, 60, 18], [-20, 70, 9], [20, 70, 9]]) g.slab(M.ice, [[X + x - 3, y + 5], [X + x + x * .22, y - h + b * .4], [X + x + 4, y + 5]], { v: .12 });
      for (const [a, c] of [[[[-12, 66], [-4, 74], [-8, 82]], '#dff6ff'], [[[2, 64], [8, 73], [3, 83]], '#1c4a70'], [[[-4, 74], [8, 73]], '#dff6ff']]) g.line(c, a.map(([x, y]) => [X + x, y]));
      for (const d of [-1, 1]) for (const i of [1, 3]) leg(d, i, .02);
      // veil and hair behind, then the body
      g.slab(M.pale, [[X - 8, 12 + b], [X + 9, 12 + b], [X + 15, 30 + b], [X + 17, 54 + b], [X + 11, 47 + b], [X + 7, 58 + b], [X - 6, 50 + b], [X - 11, 58 + b], [X - 16, 46 + b], [X - 13, 28 + b]], { v: -.34, rag: 1.6 });
      g.slab(M.pale, [[X - 7, 34 + b], [X + 8, 34 + b], [X + 5, 46 + b], [X + 8, 60], [X - 7, 60], [X - 4, 46 + b]], { v: -.08, rag: .5 });
        for (let i = 0; i < 3; i++) { g.line(M.pale.p[0], [[X - 4, 40 + i * 3 + b], [X - 1, 41 + i * 3 + b]]); g.line(M.pale.p[0], [[X + 2, 41 + i * 3 + b], [X + 5, 40 + i * 3 + b]]); }
      for (const d of [-1, 1]) { const h = up ? [X + d * 20, 12 + b] : [X + d * 16, 56 + b];
          g.limb(M.pale, [[X + d * 8, 36 + b], [X + d * (up ? 18 : 15), up ? 30 + b : 45 + b], h], 2.5, 1.5, { v: d < 0 ? .06 : -.1 }); claws(g, h[0], h[1] + (up ? -6 : 1), d * .6, M.ice, 3, 6);
          g.slab(M.ice, [[X + d * 5, 34 + b], [X + d * 15, 30 + b], [X + d * 9, 38 + b]], { v: .1 }); }
      g.limb(M.pale, [[X, 28 + b], [X, 36 + b]], 2.4, 2.8, { v: -.16 }); g.slab(M.pale, [[X - 7, 15 + b], [X + 8, 15 + b], [X + 8, 23 + b], [X + 4, 31 + b], [X, 32 + b], [X - 5, 28 + b]], { v: .1, rag: .3 });
      g.px('#0a1626', X - 5, 20 + b, 4, 3); g.px('#0a1626', X + 3, 20 + b, 4, 3); g.px(M.pale.p[1], X + 1, 24 + b, 1, 2); g.px('#14263a', X - 1, 27 + b, 4, up ? 4 : 1); g.line(M.pale.p[1], [[X - 4, 23 + b], [X - 3, 28 + b]]); g.line(M.pale.p[1], [[X + 5, 23 + b], [X + 4, 27 + b]]);
      for (const [x, h] of [[-9, 9], [-5, 15], [0, 11], [4, 17], [9, 9]]) g.slab(M.ice, [[X + x - 2.4, 17 + b], [X + x * 1.35, 16 - h + b], [X + x + 3, 17 + b]], { v: .16 });
      for (const d of [-1, 1]) g.slab(M.pale, [[X + d * 7, 14 + b], [X + d * 11, 18 + b], [X + d * 12, 40 + b], [X + d * 8, 34 + b]], { v: d < 0 ? .1 : -.16, rag: 1 });
      g.glow(() => { for (const x of [-4, 4]) { g.px('#5cd0ff', X + x, 21 + b, 2, 1); g.px('#ffffff', X + x, 21 + b); } if (up) for (const d of [-1, 1]) for (let i = 0; i < 7; i++) g.px(i % 2 ? '#ffffff' : '#9ae4ff', X + d * 20 - 5 + rnd(i, f, 5) * 10, 1 + rnd(i, f, 6) * 8); });
    }],
    // Karg the butcher: a bull on two legs, hooks and chains, an apron no longer white
    horns: [108, 100, (g, f, { up, step }) => {
      const X = 48, b = wave(f, 1), la = step === 1 ? 4 : 0, lb = step === 2 ? 4 : 0, hand = up ? [X + 33, 28 + b] : [X + 32, 68 + b], off = up ? [X - 32, 28 + b] : [X - 31, 72 + b];
      for (const [x, u, k] of [[-12, la, -1], [12, lb, 1]]) { g.limb(M.bull, [[X + x, 72], [X + x + k * 2, 83 - u]], 8.5, 6);
          g.limb(M.bull, [[X + x + k * 2, 83 - u], [X + x + k, 92 - u]], 5, 4, { v: -.1 });
          g.slab(M.soot, [[X + x - 6, 90 - u], [X + x + 6, 90 - u], [X + x + 8, 98 - u], [X + x - 7, 98 - u]], { v: .1 }); g.px('#080606', X + x, 93 - u, 1, 5); }
      const cleaver = () => { const [x, y] = hand, t = y - 6; g.limb(M.wood, [[x, y + 7], [x, t]], 2, 2);
            g.slab(M.steel, [[x - 6, t], [x - 7, t - 26], [x + 17, t - 29], [x + 19, t - 2], [x + 12, t + 1]], { v: -.16, rag: .4 }); g.line(M.steel.p[4], [[x + 17, t - 28], [x + 18, t - 2]]);
            g.px('#0a0c12', x - 3, t - 22, 4, 4); for (const [i, j] of [[17, -20], [18, -12]]) g.px('#0a0c12', x + i, t + j, 2, 2);
            g.slab(M.red, [[x + 7, t - 1], [x + 18, t - 2], [x + 18, t - 16], [x + 13, t - 9], [x + 10, t - 11]], { rag: 2, v: .05 }); };
      if (up) cleaver();
      for (const [d, h] of [[-1, off], [1, hand]]) { if (d > 0 && !up) continue; g.limb(M.bull, [[X + d * 22, 44 + b], [X + d * (up ? 36 : 34), up ? 46 + b : 58 + b], h], 8.5, 5.6, { v: d < 0 ? .03 : -.05 }); }
      g.blob(M.bull, X, 52 + b, 27, 20); g.blob(M.bull, X - 1, 68, 20, 12, { v: -.05 }); for (const d of [-1, 1]) g.blob(M.bull, X + d * 20, 40 + b, 11, 9, { v: .05 });
      g.slab(M.linen, [[X - 12, 50 + b], [X + 13, 50 + b], [X + 17, 70], [X + 19, 88], [X + 9, 84], [X + 2, 91], [X - 8, 85], [X - 17, 89], [X - 16, 68]], { rag: 1.4, v: -.18 });
        for (const [x, y, w, h] of [[-6, 62, 6, 7], [7, 72, 8, 6], [-9, 80, 5, 5], [5, 56, 4, 3]]) {
          g.slab(M.red, [[X + x - w, y - h * .4], [X + x, y - h], [X + x + w, y], [X + x + w * .3, y + h], [X + x - w * .6, y + h * .6]], { rag: 2.4, v: .04 });
          g.line('#5a1410', [[X + x, y + h * .5], [X + x, y + h + 4]]); }
      g.line(M.leather.p[1], [[X - 12, 51 + b], [X - 17, 36 + b]], 3); g.line(M.leather.p[1], [[X + 13, 51 + b], [X + 17, 36 + b]], 3); g.px('#140c08', X - 21, 68, 42, 4);
        for (let i = 0; i < 12; i++) g.px(i % 2 ? M.iron.p[3] : M.iron.p[1], X - 20 + i * 3.4, 71 + Math.round(Math.sin(i / 11 * 3.14) * 4), 3, 2);
        g.line(M.iron.p[3], [[X - 17, 74], [X - 17, 81], [X - 13, 83], [X - 12, 79]], 2);
      const y = 30 + b - (up ? 2 : 0); g.blob(M.bear, X, y + 7, 17, 11, { v: -.14 });
      for (const d of [-1, 1]) { g.limb(M.bone, [[X + d * 9, y - 6], [X + d * 21, y - 8], [X + d * 29, y - 15], [X + d * 28, y - 25]], 4, .8, { v: d < 0 ? .05 : -.1 });
          for (let i = 0; i < 3; i++) g.px(M.bone.p[1], X + d * (13 + i * 4), y - 9 - i, 1, 5); g.slab(M.bull, [[X + d * 9, y - 1], [X + d * 20, y + 2], [X + d * 11, y + 5]]); }
      g.slab(M.bull, [[X - 11, y - 9], [X + 12, y - 9], [X + 12, y + 4], [X + 9, y + 14], [X - 7, y + 14], [X - 11, y + 4]], { v: .1, rag: 1 }); g.slab(M.bear, [[X - 8, y - 8], [X - 4, y - 16], [X + 1, y - 11], [X + 6, y - 16], [X + 9, y - 7], [X + 1, y - 2]], { v: -.16, rag: 2 });
      g.slab(M.flesh, [[X - 7, y + 6], [X + 9, y + 6], [X + 11, y + 14], [X + 6, y + 18], [X - 5, y + 18], [X - 9, y + 13]], { v: -.02, rag: .5 }); g.px('#140808', X - 4, y + 9, 3, 3);
        g.px('#140808', X + 5, y + 9, 3, 3); g.line(M.brass.p[3], [[X - 1, y + 12], [X - 2, y + 16], [X + 1, y + 18], [X + 4, y + 16], [X + 3, y + 12]]);
      g.px('#1c0808', X - 5, y + 15, 12, up ? 5 : 1); if (up) for (const x of [-4, 0, 4]) g.px(M.bone.p[4], X + x, y + 15, 2, 2); g.px('#0c0606', X - 9, y - 1, 6, 4);
        g.px('#0c0606', X + 5, y - 1, 6, 4); g.line(M.bull.p[0], [[X - 10, y - 4], [X - 3, y - 1]], 2); g.line(M.bull.p[0], [[X + 11, y - 4], [X + 4, y - 1]], 2);
      g.glow(() => { for (const x of [-7, 6]) { g.px('#ff5a1e', X + x, y + 1, 3, 1); g.px('#ffe08a', X + x + 1, y + 1); } });
      if (!up) { cleaver(); g.limb(M.bull, [[X + 22, 44 + b], [X + 34, 56 + b], hand], 8.5, 5.6, { v: -.04 }); }
      for (const [x, yy] of [hand, off]) { g.limb(M.leather, [[x, yy - (up ? -6 : 6)], [x, yy - (up ? -3 : 3)]], 5.6, 5.6); g.blob(M.bull, x, yy, 6.4, 6, { v: .04 }); for (let i = 0; i < 3; i++) g.line(M.bull.p[0], [[x - 3 + i * 3, yy + 1], [x - 3 + i * 3, yy + 4]]); }
    }],
    // Ignar, the burning heart: broken slabs of basalt, held together by what runs between them
    flame: [104, 94, (g, f, { up, step }) => {
      const X = 52, b = wave(f, 1), la = step === 1 ? 4 : 0, lb = step === 2 ? 4 : 0, HOT = ['#6a1a08', '#c23c0c', '#f4781c', '#ffc04a', '#fff0b0'];
      const magma = (x0, y0, w, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = Math.min(x, w - 1 - x) / w * 2 + (N((x0 + x) * .6, (y0 + y) * .6 - f * .8, 6) - .5) * 1.1; if (e > .06) g.P.set(x0 + x, y0 + y, HOT[clamp(Math.floor(e * 5), 0, 4)]); } };
      const stone = (pts, v = 0) => { g.slab(M.rock, pts, { v, rag: 1.1 }); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs),
              y0 = Math.min(...ys), y1 = Math.max(...ys); for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) { const n = Math.abs(N(x * .5, y * .5, Math.round(x0) + 2) - .5);
              if (n < .022 && g.P.has(x - 2, y) && g.P.has(x + 2, y) && g.P.has(x, y + 2)) g.P.set(x, y, n < .01 ? '#ffb03c' : '#d84c10'); } };
      g.glow(() => { for (const [x, y, r] of [[-9, 10, 5], [0, 5, 6.5], [9, 10, 5]]) g.flame(X + x, y + b, r, undefined, f + x); });
      for (const [x, u] of [[-13, la], [13, lb]]) { magma(X + x - 5, 64, 11, 12 - u); stone([[X + x - 8, 74 - u], [X + x + 7, 73 - u], [X + x + 11, 92 - u], [X + x - 10, 92 - u]]); }
      for (const d of [-1, 1]) { const ex = X + d * (up ? 35 : 34), ey = up ? 38 + b : 56 + b, hx = X + d * (up ? 35 : 32), hy = up ? 20 + b : 74 + b;
          g.limb({ ...M.rock, p: HOT }, [[X + d * 20, 40 + b], [ex, ey], [hx, hy]], 5.4, 5.4, { v: .1 });
          stone([[ex - 7, ey - 6], [ex + 6, ey - 7], [ex + 8, ey + 6], [ex - 6, ey + 7]], d < 0 ? .05 : -.06);
          stone([[hx - 9, hy - 7], [hx + 6, hy - 9], [hx + 10, hy + 2], [hx + 5, hy + 9], [hx - 7, hy + 8]], d < 0 ? .08 : -.04);
          if (up) g.glow(() => g.flame(hx, hy - 12, 5, undefined, f + d)); else g.glow(() => g.flame(ex + d * 5, ey - 7, 2, undefined, f + d)); }
      magma(X - 17, 36, 35, 32); stone([[X - 24, 38 + b], [X - 8, 34 + b], [X - 5, 48 + b], [X - 13, 62], [X - 22, 58]], .06);
        stone([[X + 7, 34 + b], [X + 25, 38 + b], [X + 23, 58], [X + 13, 62], [X + 8, 47 + b]], -.06); stone([[X - 15, 62], [X - 3, 60], [X + 14, 62], [X + 15, 72], [X + 3, 75], [X - 14, 72]], -.02);
      // the heart in the open chest
      g.glow(() => { const r = up ? 9 : 7 + (f % 2); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
              const q = Math.abs(i) * .9 + Math.abs(j) * .75 + Math.max(Math.abs(i), Math.abs(j)) * .3 + (N(i * 1.3 + f * 7, j * 1.3, 9) - .5) * 4;
              if (q < r) g.px(HOT[clamp(4 - Math.floor(q / r * 3.4), 0, 4)], X + 1 + i, 51 + b + j); } });
      for (const d of [-1, 1]) { stone([[X + d * 15, 30 + b], [X + d * 30, 28 + b], [X + d * 33, 42 + b], [X + d * 20, 46 + b]].map(([x, y]) => [x, y]), d < 0 ? .12 : 0); g.slab(M.rock, [[X + d * 22, 30 + b], [X + d * 28, 30 + b], [X + d * 30, 18 + b]], { v: .05 }); }
      stone([[X - 11, 14 + b], [X + 11, 13 + b], [X + 14, 25 + b], [X + 9, 37 + b], [X - 7, 38 + b], [X - 13, 26 + b]], .12); g.slab(M.rock, [[X - 12, 18 + b], [X + 13, 17 + b], [X + 12, 22 + b], [X + 1, 25 + b], [X - 11, 23 + b]], { v: -.24 });
      g.glow(() => { for (const [x, w] of [[-8, 6], [4, 6]]) { g.px('#e8581a', X + x, 23 + b, w, 3); g.px('#ffd868', X + x + 1, 23 + b, w - 2, 2); g.px('#ffffff', X + x + 2, 23 + b, 2, 1); }
              const j = up ? 6 : 3; for (let i = 0; i < 12; i++) { const h = j - Math.abs(i - 5.5) * .25 + (i % 3 ? 0 : -1.4); g.px('#d84410', X - 5 + i, 31 + b, 1, Math.max(1, h));
              if (i % 3) g.px('#ffc04a', X - 5 + i, 31 + b, 1, Math.max(1, h - 2)); } for (let i = 0; i < 8; i++) g.px(i % 2 ? '#ff9a30' : '#ffe08a', X - 34 + rnd(i, f, 1) * 70,
              6 + rnd(i, f, 2) * 60); });
    }],
    // the Eye of the Storm: something huge that looks out of a split bronze shell, torn cloud under it
    eye: [108, 92, (g, f, { up }) => {
      const X = 54, b = wave(f, 1.6), Y = 38 + b;
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .2, l = 11 + rnd(i, 2) * 9 + (up ? 4 : 0), c = Math.cos(a), s = Math.sin(a);
          g.limb(i % 3 ? M.brass : M.iron, [[X + c * 24, Y + s * 22], [X + c * (27 + l * .5) - s * 3, Y + s * (25 + l * .5) + c * 3], [X + c * (26 + l), Y + s * (24 + l)]], 3.4, .7, { v: -.02 }); }
      // the shell: plates, each with its own slope
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 - .1, e = a + .74, R = [30, 27, 31, 28, 30, 26, 31, 28][i], r = 15, p = (t, q) => [X + Math.cos(t) * q, Y + Math.sin(t) * q * .92];
          g.slab(M.brass, [p(a, R), p((a + e) / 2, R + 2), p(e, R), p(e, r), p(a, r)], { v: -Math.cos(a + .4) * .16 - Math.sin(a + .4) * .24 - .06, rag: .8, s: i * 3 });
          g.line('#170d06', [p(e, r), p(e, R - 1)]); const [x, y] = p((a + e) / 2, R - 4); g.px(M.brass.p[4], x, y); g.px('#170d06', x + 1, y + 1); }
      for (const [x, y, w, h] of [[-22, -6, 6, 4], [14, 17, 7, 4], [-12, 19, 5, 3], [18, -13, 5, 5]]) g.blob({ ...M.hide, p: ['#12302c', '#1e5048', '#347a6a', '#58a48c', '#90d0b4'] }, X + x, Y + y, w, h, { rag: .9 });
      // the eye between two torn lids
      const o = up ? 15 : 11; g.slab(M.red, [[X - 21, Y + 1], [X - 12, Y - o - 1], [X + 2, Y - o - 3], [X + 14, Y - o], [X + 22, Y + 2], [X + 13, Y + o], [X, Y + o + 2], [X - 13, Y + o]], { v: -.16, rag: 1.4 });
      g.slab(M.white, [[X - 18, Y + 1], [X - 10, Y - o + 2], [X + 2, Y - o], [X + 12, Y - o + 3], [X + 19, Y + 2], [X + 11, Y + o - 2], [X, Y + o - 1], [X - 11, Y + o - 3]],
          { v: .1, rag: .6 }); for (const p of [[[-17, 1], [-12, -1], [-9, -3]], [[-15, 4], [-10, 4], [-8, 7]], [[18, 3], [13, 2], [10, 5]],
          [[14, -5], [10, -5]]]) g.line('#a83a34', p.map(([x, y]) => [X + x, Y + y]));
      const ix = X + [2, 3, 2, 1][f]; for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) {
          const q = Math.max(Math.abs(i), Math.abs(j)) * .5 + Math.hypot(i, j) * .55 + (N(i * 1.7, j * 1.7, 4) - .5) * 1.4; if (Math.abs(j) > o - 2 || q > 9.4) continue;
          const ray = Math.abs(Math.sin(Math.atan2(j, i) * 7)); g.px(q > 8.2 ? '#0c1630' : q > 4.4 ? (ray > .6 ? '#5a90e8' : ray > .25 ? '#2f5cc0' : '#1c3a86') : '#070a14', ix + i, Y + j); }
        g.slab(M.soot, [[ix - 1, Y - 8], [ix + 2, Y - 8], [ix + 3, Y], [ix + 2, Y + 8], [ix - 1, Y + 8], [ix - 2, Y]], { v: -.9, rag: 0 });
      g.glow(() => { g.px('#ffffff', ix - 6, Y - 5, 3, 3); g.px('#cfe4ff', ix + 4, Y + 4, 2, 1); if (up) for (let j = -8; j <= 8; j++) for (let i = -4; i <= 4; i++) if (Math.abs(i) * 2 + Math.abs(j) * .9 + rnd(i, j, f) * 3 < 8) g.px(Math.abs(i) < 2 ? '#fffbe0' : '#ffe14a', ix + i, Y + j); });
      // the cloud it rides
      for (const [x, y, rx, ry, v] of [[-26, 72, 15, 7, -.06], [26, 72, 15, 7, -.16], [-10, 70, 15, 9, .02], [12, 69, 16, 9, -.06], [0, 76, 24, 7, -.14]]) g.blob(M.cloud, X + x + wave((f + x) & 3, 1), y + b * .5, rx, ry, { v }); g.fringe(M.cloud, X - 34, X + 34, 79, 7, f + 1);
      g.glow(() => { const bolt = (x, y, n, s) => { let u = x; for (let k = 0; k < n; k++) { const v = u + (rnd(k, s, f) - .5) * 9; g.line('#ffe14a', [[u, y + k * 4], [v, y + k * 4 + 4]]);
              g.px('#ffffff', v, y + k * 4 + 3); u = v; } }; bolt(X - 16, 78, 3, 1); bolt(X + 14, 77, 3, 2);
              if (up) { bolt(X - 32, 72, 4, 3); bolt(X + 32, 72, 4, 4); bolt(X - 30, 8, 4, 5); bolt(X + 30, 6, 4, 6); } });
    }],
    // the Old Stump: a tree the wood has not let die, hollow, a fungus crown, roots for legs
    stump: [112, 100, (g, f, { up, step }) => {
      const X = 54, b = wave(f, 1), la = step === 1 ? 4 : 0, lb = step === 2 ? 4 : 0;
      const arm = d => { const el = up ? [X + d * 36, 42 + b] : [X + d * 35, 56 + b], h = up ? [X + d * 38, 20 + b] : [X + d * 33, 78 + b];
            g.limb(M.bark, [[X + d * 15, 46 + b], el, h], 7, 4.4, { v: d < 0 ? .08 : -.06 });
            for (let i = -1; i < 3; i++) g.limb(M.bark, [h, [h[0] + (i - .5) * 4, h[1] + (up ? -6 : 6)], [h[0] + (i - .5) * 6.5, h[1] + (up ? -11 : 11)]], 1.7, .6, { v: .05 });
            g.blob(M.moss, el[0], el[1] - 5, 7, 3.4); g.limb(M.bark, [el, [el[0] + d * 8, el[1] - 9]], 1.8, .6); g.blob(M.leaf, el[0] + d * 9, el[1] - 11, 4, 3); };
      // dead branches and what is left of the crown, behind the trunk
      for (const [x0, pts] of [[-9, [[-17, 18], [-25, 8], [-24, 1]]], [-6, [[-9, 12], [-6, 2]]], [5, [[10, 13], [8, 3]]],
          [9, [[19, 19], [28, 11], [30, 3]]]]) g.limb(M.bark, [[X + x0, 30 + b], ...pts.map(([x, y]) => [X + x, y + b])], 4, .9);
        for (const [x, y] of [[-20, 13], [22, 15]]) g.limb(M.bark, [[X + x, y + b], [X + x * 1.5, y - 3 + b]], 1.6, .6);
      for (const [x, y, rx, ry, v] of [[-21, 14, 12, 8, .04], [21, 15, 12, 8, -.1], [-2, 10, 14, 8, .04], [-31, 21, 7, 5, .04], [31, 22, 7, 5, -.1], [8, 17, 10, 6, -.12]]) g.blob(M.leaf, X + x, y + b * 1.3, rx, ry, { v });
      for (const [x, k, u] of [[-17, -1, la], [-6, -.4, lb], [7, .5, la], [17, 1, lb]]) { g.limb(M.bark, [[X + x * .7, 76], [X + x, 86 - u], [X + x + k * 9, 96 - u]], 6, 1.8, { v: -.04 }); g.limb(M.bark, [[X + x, 88 - u], [X + x - k * 5, 97 - u]], 2.6, .8, { v: -.1 }); }
      if (up) { arm(-1); arm(1); }
      g.slab(M.bark, [[X - 15, 24 + b], [X - 9, 20 + b], [X - 5, 25 + b], [X + 1, 19 + b], [X + 6, 25 + b], [X + 12, 21 + b], [X + 16, 27 + b], [X + 18, 52 + b], [X + 23, 84], [X + 9, 88], [X - 6, 87], [X - 22, 85], [X - 18, 52 + b]], { rag: 1.6, v: .06 });
      for (const [x, y0, y1] of [[-12, 30, 78], [-4, 60, 84], [6, 62, 82], [13, 32, 76]]) { const pts = []; for (let y = y0; y <= y1; y += 6) pts.push([X + x + (N(y * .2, x, 2) - .5) * 6, y + b * .6]); g.line(M.bark.p[0], pts); }
      for (const [x, y, w] of [[18, 58, 7], [20, 64, 5], [-21, 66, 6]]) { g.slab(M.rust, [[X + x - w, y], [X + x - w * .5, y - 3], [X + x + w * .6, y - 3], [X + x + w, y]], { v: .1, rag: .5 }); g.px(M.linen.p[3], X + x - w + 1, y, w * 2 - 2, 1); }
      // the face: two hollows and a torn mouth, moss for a beard
      g.slab(M.soot, [[X - 13, 34 + b], [X - 5, 37 + b], [X - 3, 44 + b], [X - 10, 46 + b], [X - 14, 41 + b]], { v: -.8, rag: 1 }); g.slab(M.soot, [[X + 4, 37 + b], [X + 12, 34 + b], [X + 14, 41 + b], [X + 10, 46 + b], [X + 4, 44 + b]], { v: -.8, rag: 1 });
      g.slab(M.moss, [[X - 14, 52 + b], [X + 15, 52 + b], [X + 13, 62 + b], [X + 6, 72 + b], [X + 2, 66 + b], [X - 3, 76 + b], [X - 8, 66 + b], [X - 12, 62 + b]], { rag: 2.6, v: -.04 });
        const o = up ? 8 : 4; g.slab(M.soot, [[X - 10, 51 + b], [X - 4, 53 + b], [X + 2, 50 + b], [X + 11, 52 + b], [X + 9, 53 + o + b], [X, 55 + o + b], [X - 8, 53 + o + b]], { v: -.9, rag: .8 });
        for (const x of [-7, -2, 4, 8]) g.slab(M.bark, [[X + x - 1.6, 50 + b], [X + x + 1.8, 50 + b], [X + x, 55 + b]], { v: .24 });
      g.slab(M.bark, [[X - 15, 31 + b], [X - 3, 36 + b], [X - 4, 39 + b], [X - 15, 35 + b]], { v: .16 }); g.slab(M.bark, [[X + 3, 36 + b], [X + 15, 31 + b], [X + 15, 35 + b], [X + 4, 39 + b]], { v: 0 });
      g.glow(() => { for (const x of [-9, 7]) { const s = up ? 1 : 0; g.px('#5a8a1c', X + x - 1 - s, 40 + b - s, 4 + s * 2, 4 + s); g.px('#d0f060', X + x, 41 + b - s, 2 + s, 2 + s);
              g.px('#ffffff', X + x, 41 + b - s); } for (let i = 0; i < 6; i++) g.px('#a8d848', X - 30 + rnd(i, f, 3) * 60, 30 + rnd(i, f, 4) * 54); });
      if (!up) { arm(-1); arm(1); }
    }],
  };
  // frames of a guardian: 0-3 breathing, 4-7 attacking, 8-11 walking
  bossSprite = (shape, f) => sprite(`king:${shape}:${f}`, () => { const [w, h, art] = KINGS[shape]; return clay(w, h, g => art(g, f % 4, { up: f > 3 && f < 8, step: f > 7 ? [1, 0, 2, 0][f - 8] : 0 }), 20); });
}

// Painting a guardian takes a moment: the pictures of who lives on a floor are made one at a time
// while the hero walks in, not all at once in the middle of a fight.
{
  let zone = null, todo = [];
  setInterval(() => {
    const z = typeof G !== 'undefined' && G.zone; if (!z) return;
    if (z !== zone) {
      zone = z; todo = []; const kinds = new Set(), kings = new Set();
      for (const m of z.mobs || []) m.rank === 'boss' ? kings.add(m.def.shape) : kinds.add(m.type);
      for (const k of kinds) if (MOB_ART[k]) for (let i = 0; i < 8; i++) { todo.push(() => mobSprite(k, i)); if (TWO_SIDED[k]) todo.push(() => mobSprite(k, i, true)); }
      for (const k of kings) for (let i = 0; i < 12; i++) todo.push(() => bossSprite(k, i));
    }
    if (todo.length) todo.shift()();
  }, 60);
}
