'use strict';
// The folk of every old tale, each with what it carries and what the Workbench makes of it.
// Plans, recipes and who comes next: PROGETTO.md. Same hand as the others (see CLAY in beasts.js).
{
  const { M, N, hang } = CLAY;
  const walk = q => q.step === 1 ? [2, -1, 1, 0] : q.step === 2 ? [-1, 2, 0, 1] : [0, 0, 0, 0];
  const skinOf = (m, p) => ({ ...m, p });
  const GOB = skinOf(M.hide, ['#1a220e', '#3a4c1c', '#5e7c2c', '#8aa844', '#c4d880']), ORC = skinOf(M.hide, ['#171c1a', '#2e3a34', '#4a5e50', '#6e8670', '#a0b694']), WERE = skinOf(M.bear, ['#14100f', '#2c231f', '#4a3a31', '#6e5848', '#a08a70']);
  const ROT = skinOf(M.rot, ['#1a241c', '#35483a', '#587058', '#829878', '#b8c8a0']), SPI = skinOf(M.bear, ['#10131f', '#222a40', '#3c4864', '#627494', '#a6bcd4']), STONE = skinOf(M.rock, ['#14141c', '#2a2c38', '#484c5a', '#6c7282', '#a0a8b4']);
  const IMP = skinOf(M.flesh, ['#2a080a', '#5c1414', '#98261c', '#cc4428', '#f48a4a']), WRAITH = skinOf(M.cloak, ['#101c26', '#223a48', '#3e6070', '#6c94a0', '#b4d8d8']), RUNE = ['#2a1648', '#9a62f0', '#e0c4ff'];
  const FOLK = {
    // the slime: still water that learned to walk, with the last thing it swallowed still inside
    slime: [32, 24, (g, q) => {
      // how wide and tall it stands, how far off the ground, how much its top leans forward
      const [W, H, up, lean] = q.wind ? [13, 9, 0, -2] : q.hit ? [10, 14, 2, 5] : [[10.4, 13, 0, 0], [12, 11, 0, 0], [9, 15, 2, 1], [9.6, 14, 4, 2], [12.4, 10, 0, 0]][q.run < 0 ? q.f : [1, 2, 3, 4][q.run]];
      const X = 15, B = 22 - up, T = ['#08292e', '#115052', '#1f8478', '#4cb896', '#9fe6bc', '#eafff0'], hot = q.wind || q.hit;
      // the outline, row by row: a sagging heap with a lopsided top and a foot that spreads
      const side = [], half = v => W * (v < .16 ? .34 + v * 1.9 : v < .5 ? .64 + (v - .16) * .75 : v < .82 ? .9 + (v - .5) * .2 : up ? .96 - (v - .82) * 1.3 : 1.02);
      for (let j = 0; j < H; j++) { const v = j / (H - 1), h = half(v), k = lean * (1 - v), jag = Math.round((N(j * 1.7, 3, 7) - .5) * 1.6); side.push([Math.round(X - h + k - (v < .3 ? 1 : 0) + jag * .5), Math.round(X + h + k - (v < .12 ? 2 : 0) - jag * .5)]); }
      const y0 = B - H;
      side.forEach(([a, b], j) => { for (let x = a; x <= b; x++) {
        const v = j / (H - 1), e = Math.min(x - a, b - x), top = j < 2, u = (x - a) / (b - a || 1);
        // dark at the skin, clear inside, and the light that came in from the left pools low on the right
        let t = e < 1 || j === H - 1 ? 1 : 2; if (e >= 2 && u > .5 && v > .55) t = 3; if (e >= 2 && u > .62 && v > .7 && v < .95) t = 4; if (u < .3 && v < .5 && e >= 1 || top && e >= 1) t = 3; if (u > .86 && v < .55) t = 1;
        g.px(T[t], x, y0 + j);
      } });
      // what it ate: a bone and a rusty nail, seen through the jelly
      const cy = y0 + Math.round(H * .74), cx = X - 5 + Math.round(lean * .2); g.line('#8fc4a4', [[cx, cy + 1], [cx + 4, cy - 1]]); g.px('#c4e4c4', cx - 1, cy); g.px('#c4e4c4', cx, cy + 2); g.px('#c4e4c4', cx + 5, cy - 2); g.px('#c4e4c4', cx + 5, cy);
      // a wet shine, and drips where it hangs
      const s = side[2][0] + 2; g.px(T[5], s, y0 + 2, 3, 1); g.px(T[5], s - 1, y0 + 3, 1, 2); g.px(T[4], s + 1, y0 + 3, 2, 1);
      if (up) for (const [x, l] of [[-5, 2], [1, 3], [5, 1]]) g.px(T[2], X + x, B, 1, l); else { g.px(T[2], side[H - 1][0] - 2, B - 1, 2, 1); g.px(T[2], side[H - 1][1] + 1, B - 1, 3, 1); }
      // two hollows for eyes, and a mouth when it has made up its mind
      const ey = y0 + Math.round(H * .36), ex = Math.min(X + 1 + Math.round(lean * .7), side[Math.round(H * .36)][1] - 9);
      for (const d of [0, 5]) { g.px('#04161a', ex + d, ey, 2, hot ? 2 : 3); g.glow(() => g.px('#f4fff4', ex + d + 1, ey)); }
      if (hot) { g.px('#04161a', ex - 1, ey - 1); g.px('#04161a', ex + 7, ey - 1); g.px('#04161a', ex + 1, ey + 3, 5, q.hit ? 3 : 2); g.px(T[3], ex + 2, ey + 3); g.px(T[3], ex + 4, ey + 3); } else g.px('#04161a', ex + 2, ey + 4, 3, 1);
    }],
    // the goblin: a thief of armouries, all ears and nose, its sack rattling with other people's rivets
    goblin: [30, 20, (g, q) => {
      const b = q.f, [fa, fb, ua, ub] = walk(q), l = q.hit ? 3 : q.wind ? -2 : 0, X = 14, hx = X + 3 + l, hy = 7 + b;
      g.blob(M.leather, X - 6 + l * .4, 10 + b, 4.4, 4.6, { rag: .2 }); g.px('#1c120e', X - 7 + l * .4, 5 + b, 3, 1); for (const [x, y] of [[-9, 9], [-6, 11], [-8, 13]]) g.px('#ecd078', X + x, y + b);
      for (const [x, f, u, v] of [[X - 2, fa, ua, -.15], [X + 2, fb, ub, .05]]) { g.limb(GOB, [[x, 13], [x + 1 + f * .4, 15], [x + f, 17 - u]], 1.3, .9, { v }); g.px(GOB.p[v > 0 ? 3 : 2], x + f, 18 - u, 3, 1); }
      g.slab(M.rag, [[X - 3 + l * .5, 9 + b], [X + 3 + l * .5, 8 + b], [X + 4, 14], [X + 1, 15], [X - 3, 14]], { rag: .4 }); g.px('#8c6420', X - 3, 12 + b, 7, 1); g.px('#ecd078', X + 1, 12 + b);
      const [ax, ay] = q.wind ? [X - 4, 3] : q.hit ? [X + 9, 11] : [X + 6, 13 + b]; g.limb(GOB, [[X + 1 + l * .5, 10 + b], [(X + 1 + ax) / 2, (11 + ay) / 2 + 1], [ax, ay]], 1.1, 1);
      const [kx, ky] = q.wind ? [-2, -4] : q.hit ? [6, 0] : [4, -3]; g.line('#5c6678', [[ax, ay], [ax + kx, ay + ky]], 2); g.line('#eef4fa', [[ax + 1, ay - 1], [ax + kx, ay + ky - 1]]); g.px('#604228', ax - 1, ay, 2, 2);
      // ears as wide as its greed
      g.slab(GOB, [[hx - 2, hy - 2], [hx - 10, hy - 3 + b], [hx - 7, hy], [hx - 2, hy + 2]], { v: -.1, rag: 0 }); g.line('#7a3c34', [[hx - 3, hy], [hx - 7, hy - 2 + b]]); g.slab(GOB, [[hx + 1, hy - 3], [hx + 6, hy - 5 + b], [hx + 4, hy - 1]], { v: -.25, rag: 0 });
      g.blob(GOB, hx, hy, 3.7, 3.2, { rag: 0, v: .08 }); g.slab(GOB, [[hx + 2, hy - .5], [hx + 7, hy + 1.5], [hx + 6, hy + 2.6], [hx + 2, hy + 2]], { v: .2, rag: 0 }); g.px(GOB.p[0], hx - 1, hy - 2, 5, 1);
      for (const d of [0, 3]) { g.px('#141408', hx + d - 1, hy - 1, 2, 1); g.glow(() => g.px('#ffe15a', hx + d, hy - 1)); }
      g.px('#141408', hx - 1, hy + 2, 4, q.wind || q.hit ? 2 : 1); g.px('#f2ead0', hx, hy + 2); g.px('#f2ead0', hx + 2, hy + 2);
    }],
    // the skeleton: a guard of the buried court, its king's red still on its shoulders
    skeleton: [38, 27, (g, q, back) => {
      const b = q.f, [fa, fb, ua, ub] = walk(q), l = q.hit ? 3 : q.wind ? -2 : 0, X = 17, B = 25, S = M.bone;
      for (const [x, f, u, v] of [[X - 2, fa, ua, -.2], [X + 3, fb, ub, 0]]) { g.limb(S, [[x, 17], [x + .5 + f * .4, 20.5], [x + f, B - 1 - u]], .9, .8, { v }); g.px(S.p[v ? 2 : 3], x + .5 + f * .4, 20, 2, 1); g.px(S.p[2], x + f, B - 1 - u, 4, 1); }
      g.slab(M.red, [[X - 4 + l * .6, 9 + b], [X - 1, 10 + b], [X - 3, 17], [X - 5, 21 + b], [X - 7, 19 - b], [X - 8, 21]], { rag: .5, v: -.1 });
      g.limb(S, [[X + l * .5, 9 + b], [X + .5, 17]], 1, 1, { v: -.1 }); for (let i = 0; i < 3; i++) { const y = 10 + b + i * 2, w = 4 - i * .7; g.px(S.p[3], X - w + l * .5 + 1, y, Math.round(w * 2), 1); g.px('#120e0c', X - w + l * .5 + 1, y + 1, Math.round(w * 2), 1); }
      g.px(S.p[2], X - 2, 16, 6, 2); g.px(S.p[3], X - 2, 16, 6, 1);
      // a kite shield split by the blow that ended him
      const sx = X - 5 + l * .3, sy = 13 + b; if (!back) { g.slab(M.wood, [[sx - 3, sy - 4], [sx + 4, sy - 4], [sx + 4, sy + 2], [sx + 1, sy + 6], [sx - 3, sy + 2]], { rag: .1 });
          g.line(M.rust.p[3], [[sx - 3, sy - 4], [sx + 4, sy - 4], [sx + 4, sy + 2], [sx + 1, sy + 6], [sx - 3, sy + 2], [sx - 3, sy - 4]]);
          g.line('#120e0c', [[sx, sy - 4], [sx + 1, sy - 1], [sx, sy + 1]]); g.px(M.brass.p[3], sx, sy - 1, 2, 2); }
      const [ax, ay] = q.wind ? [X + 1, 4] : q.hit ? [X + 10, 13] : [X + 8, 15 + b]; g.limb(S, [[X + 3 + l * .6, 10 + b], [q.wind ? X + 7 : X + 7, q.wind ? 8 : 13 + b], [ax, ay]], .9, .9);
      const [kx, ky] = q.wind ? [-8, -2] : q.hit ? [10, 2] : [5, -9]; g.line(M.rust.p[1], [[ax, ay + 1], [ax + kx, ay + ky + 1]], 2); g.line(M.steel.p[2], [[ax, ay], [ax + kx, ay + ky]]);
        g.px(M.rust.p[3], ax + kx * .5, ay + ky * .5); g.line(M.brass.p[3], [[ax - 1 + ky * .2, ay - kx * .2], [ax + 1 - ky * .2, ay + kx * .2]]);
      if (back) g.blob(S, X + 1 + l, 5 + b, 3.7, 3.5, { v: -.05 }); else g.skull(X + 1 + l, 5 + b, 4, { eye: '#ffb03a', jaw: q.hit ? 1 : 0 });
      g.slab(M.iron, [[X - 3 + l, 4 + b], [X - 3 + l, 2 + b], [X - 1 + l, b], [X + 3 + l, b], [X + 5 + l, 2 + b], [X + 5 + l, 4 + b]], { rag: 0, v: .05 });
        g.slab(M.iron, [[X - 3 + l, 4 + b], [X - 1 + l, 4 + b], [X - 2 + l, 8 + b], [X - 3 + l, 7 + b]], { rag: 0, v: -.2 }); g.px(M.rust.p[3], X - 1 + l, 2 + b, 2, 1);
        g.px(M.rust.p[2], X + 2 + l, 1 + b, 1, 2); g.px(M.red.p[3], X + l, b - 1, 3, 1);
    }],
    // the werewolf: they caged it for the lords' feasts; the collar is still shut, the chain is not
    werewolf: [52, 38, (g, q) => {
      const b = q.f, run = q.run, fly = q.hit ? 2 : 0, l = q.hit ? 4 : q.wind ? -3 : 0, X = 22, B = 36, F = WERE, [fa, fb, ua, ub] = walk(q).map(v => v * 1.6);
      const claw = (x, y, d, v) => { for (const k of [-1.6, 0, 1.6]) g.line(v < 0 ? '#8a8272' : '#f2ead0', [[x + k, y], [x + k + d, y + 3]]); };
      g.limb(F, [[X - 8, 23], [X - 14, 24 + b], [X - 19, 20 - b * 2]], 2, 1, { rag: .7, v: -.1 });
      for (const [x, f, u, v] of [[X - 5, fa, ua, -.22], [X + 3, fb, ub, 0]]) { g.limb(F, [[x, 23], [x + 4 + f * .5, 28 - u * .4], [x - 1 + f, 32 - u], [x + 1 + f, B - 1 - u]], 4.2, 1.7,
            { v, rag: .5 }); g.slab(F, [[x - 1 + f, B - 2 - u], [x + 6 + f, B - 1 - u], [x + 6 + f, B - u], [x - 2 + f, B - u]], { v });
          for (const k of [2, 4, 6]) g.px('#f2ead0', x + k + f, B - 1 - u); }
      g.slab(M.linen, [[X - 9, 21 + b], [X + 6, 21 + b], [X + 7, 26], [X + 3, 29], [X, 25], [X - 4, 30], [X - 9, 26]], { rag: .5, v: -.35 }); g.px('#3a2418', X - 9, 21 + b, 15, 2);
      // the far arm, the barrel of the chest, the hump of the back
      const arm = (pts, v) => { g.limb(F, pts, 3.4, 2, { v, rag: .5 }); const [x, y] = pts[2]; claw(x, y + 1, q.hit ? 2 : .5, v); };
      arm(q.wind ? [[X + 5, 13], [X + 11, 8], [X + 10, 2]] : q.hit ? [[X + 8, 14], [X + 15, 16], [X + 21, 19]] : [[X + 6, 14 + b], [X + 12, 19 + b], [X + 13, 25 + b]], -.2);
      g.limb(F, [[X - 4, 21], [X - 2 + l * .4, 16 + b], [X + 2 + l * .7, 11 + b]], 6, 8, { rag: .7 }); for (let i = 0; i < 6; i++) g.slab(F, [[X - 9 + i * 3 + l * .5, 10 + b - i * .9], [X - 13 + i * 3 + l * .5, 5 + b - i * .7], [X - 5 + i * 3 + l * .5, 8 + b - i * .9]], { v: -.14, rag: .2 });
      g.blob(F, X + 4 + l * .6, 15 + b, 4.6, 5, { v: .22, rag: .5 }); for (const [x, y] of [[1, 13], [3, 17]]) g.line('#8e3a2c', [[X + x + l * .6, y + b], [X + x + 4 + l * .6, y + 2 + b]]);
      // the head, thrust forward under the hump
      const hx = X + 11 + l, hy = 9 + b - fly * .5, open = q.hit ? 4 : q.wind ? 3 : 0;
      for (const [d, v] of [[2, -.25], [-2, .05]]) g.slab(F, [[hx + d - 2, hy - 3], [hx + d - 4, hy - 9], [hx + d + 2, hy - 4]], { v, rag: 0 });
      g.blob(F, hx, hy, 5, 4.4, { rag: .4, v: .05 }); g.slab(F, [[hx + 2, hy - 2], [hx + 11, hy], [hx + 11, hy + 2.5], [hx + 2, hy + 3]], { v: .14, rag: 0 }); g.px('#0a0808', hx + 10, hy, 2, 2);
      if (open) { g.slab(M.red, [[hx + 2, hy + 3], [hx + 10, hy + 3], [hx + 8, hy + 2 + open], [hx + 2, hy + 3 + open]], { rag: 0 });
          g.slab(F, [[hx, hy + 2 + open], [hx + 9, hy + 2 + open], [hx + 7, hy + 5 + open], [hx, hy + 5 + open]], { v: -.05, rag: 0 });
          for (const x of [4, 7]) g.px('#f8f4e6', hx + x, hy + 1 + open); } else g.px('#0a0808', hx + 3, hy + 3, 8, 1);
      for (const x of [4, 7, 9]) g.px('#f8f4e6', hx + x, hy + 3, 1, x === 9 ? 2 : 1); g.px('#0a0808', hx + 1, hy - 2, 4, 1); g.glow(() => { g.px('#ffcf3a', hx + 2, hy - 1, 2, 1); g.px('#fff6c0', hx + 3, hy - 1); });
      g.line(M.iron.p[3], [[X + 5 + l, 9 + b], [X + 7 + l, 14 + b], [X + 11 + l, 15 + b]], 2); g.px(M.iron.p[4], X + 7 + l, 13 + b, 2, 1); for (let i = 0; i < 4; i++) g.px(M.iron.p[i % 2 ? 4 : 2], X + 8 + l - (i > 2 ? 1 : 0), 16 + b + i * 2, 2, 1);
      arm(q.wind ? [[X - 2, 13], [X - 8, 8], [X - 9, 1]] : q.hit ? [[X + 2, 14], [X + 9, 19], [X + 17, 22]] : [[X - 1, 14 + b], [X + 1, 21 + b], [X + 5, 27 + b]], .08);
    }],
    // the orc: it followed the smell of sulphur to the heart of the mountain and serves it with a cleaver
    orc: [54, 38, (g, q) => {
      const b = q.f, [fa, fb, ua, ub] = walk(q).map(v => v * 1.5), l = q.hit ? 4 : q.wind ? -3 : 0, X = 23, B = 36, S = ORC;
      for (const [x, f, u, v] of [[X - 5, fa, ua, -.2], [X + 5, fb, ub, 0]]) { g.limb(M.leather, [[x, 24], [x + 1 + f * .5, 29], [x + f, B - 3 - u]], 4.2, 3.2, { v });
          g.slab(M.soot, [[x - 4 + f, B - 5 - u], [x + 4 + f, B - 5 - u], [x + 6 + f, B - u], [x - 4 + f, B - u]], { v }); g.px(M.iron.p[3], x - 3 + f, B - 4 - u, 7, 1); }
      const cleaver = (x, y, a) => { const at = hang(x, y, a); g.line(M.wood.p[3], [at(0, 4), at(0, -5)], 2);
            g.slab(M.iron, [at(-2, -4), at(6, -5), at(7, -16), at(3, -18), at(-2, -15)], { rag: .1 }); g.line(M.steel.p[4], [at(6, -5), at(7, -16)]); g.line(M.rust.p[2], [at(0, -7), at(3, -12)]);
            g.px('#06090c', ...at(1, -15), 2, 2); };
      const arm = (pts, v) => { g.limb(S, pts, 3.9, 3, { v }); const [x, y] = pts[2];
            g.slab(M.leather, [[(x + pts[1][0]) / 2 - 3, (y + pts[1][1]) / 2 - 2], [(x + pts[1][0]) / 2 + 3, (y + pts[1][1]) / 2 - 2], [(x + pts[1][0]) / 2 + 3, (y + pts[1][1]) / 2 + 2],
              [(x + pts[1][0]) / 2 - 3, (y + pts[1][1]) / 2 + 2]], { v }); g.blob(S, x, y, 2.8, 2.6, { v: v + .08 }); };
      const near = q.wind ? [[X - 6, 14], [X - 12, 9], [X - 9, 3]] : q.hit ? [[X - 3, 15], [X + 6, 21], [X + 15, 24]] : [[X - 8, 15 + b], [X - 12, 21 + b], [X - 9, 26 + b]];
      arm(q.wind ? [[X + 8, 14], [X + 8, 7], [X + 1, 3]] : q.hit ? [[X + 9, 15], [X + 16, 19], [X + 19, 23]] : [[X + 9, 15 + b], [X + 14, 20 + b], [X + 13, 25 + b]], -.16);
      if (!q.wind && !q.hit) cleaver(X + 14, 25 + b, .45);
      // a chest like a door, and the hide of what it ate for a belt
      g.slab(S, [[X - 11 + l * .6, 12 + b], [X - 6 + l, 9 + b], [X + 8 + l, 9 + b], [X + 12 + l * .6, 13 + b], [X + 8, 25], [X - 8, 25]], { v: .04, rag: .2 });
        g.line(S.p[1], [[X + 2 + l * .6, 12 + b], [X + 2 + l * .3, 21 + b]]); g.line(S.p[1], [[X - 6 + l * .5, 17 + b], [X + 1 + l * .5, 18 + b], [X + 9 + l * .5, 17 + b]]);
      g.line(M.leather.p[1], [[X - 9 + l * .6, 11 + b], [X + 8, 23]], 3); g.line(M.leather.p[3], [[X - 9 + l * .6, 10 + b], [X + 8, 22]]); g.px(M.brass.p[3], X - 1 + l * .3, 16 + b, 2, 2);
      g.slab(M.bear, [[X - 9, 23 + b], [X + 9, 23 + b], [X + 10, 28], [X + 5, 31], [X + 2, 28], [X - 3, 32], [X - 9, 28]], { rag: .8 }); g.px(M.leather.p[3], X - 9, 23 + b, 18, 2); g.skull(X + 1, 25 + b, 2.6, { eye: null });
      // the head sits low, tusks up, one plait on a shaved skull
      const hx = X + 5 + l, hy = 8 + b; g.limb(M.soot, [[hx - 2, hy - 5], [hx - 7, hy - 6], [hx - 10, hy + b]], 1.5, 1.1, { rag: .3 }); g.px(M.brass.p[3], hx - 5, hy - 7, 2, 2);
      g.slab(S, [[hx - 4, hy], [hx - 9, hy - 2], [hx - 4, hy + 3]], { v: -.05, rag: 0 }); g.blob(S, hx, hy - .6, 5.4, 5, { v: .1 }); g.slab(S, [[hx - 3, hy + 1], [hx + 7, hy + 1], [hx + 6, hy + 5], [hx - 1, hy + 6]], { v: .16, rag: 0 });
      g.px(S.p[0], hx - 2, hy - 2, 9, 1); for (const d of [0, 4]) { g.px('#140a08', hx + d - 1, hy - 1, 3, 1); g.glow(() => g.px('#ff8a30', hx + d, hy - 1)); } g.px(S.p[3], hx + 2, hy, 3, 2); g.px(S.p[0], hx + 3, hy + 1);
      g.px('#140a08', hx - 1, hy + 3, 7, q.wind || q.hit ? 2 : 1); g.px('#f2ead0', hx - 1, hy + 1, 1, 3); g.px('#f2ead0', hx + 5, hy + 1, 1, 3); for (const y of [-4, -3]) g.px('#a03c30', hx + 2, hy + y, 4, 1); g.px('#a03c30', hx - 3, hy + 1, 2, 2);
      // one iron shoulder, taken from a knight
      const ix = X - 9 + l * .7, iy = 12 + b; g.slab(M.iron, [[ix - 5, iy + 3], [ix - 4, iy - 3], [ix + 2, iy - 5], [ix + 6, iy - 1], [ix + 5, iy + 3]], { v: .1 }); g.px(M.iron.p[0], ix - 4, iy + 1, 9, 1); g.slab(M.bone, [[ix - 3, iy - 3], [ix - 5, iy - 8], [ix, iy - 4]], { rag: 0 });
      arm(near, .06); if (q.wind) cleaver(X - 6, 2, -1.15); if (q.hit) cleaver(X + 17, 24, 1.75);
    }],
    // the zombie: one of the children the Mother calls; the marsh has started to grow on it
    zombie: [36, 27, (g, q, back) => {
      const b = q.f, [fa, fb, ua, ub] = walk(q), l = q.hit ? 3 : q.wind ? -1 : 0, X = 15, B = 25, S = ROT;
      for (const [x, f, u, v, m] of [[X - 2, fa, ua * .5, -.2, M.rag], [X + 3, fb, ub * .5, -.02, M.rag]]) { g.limb(m, [[x, 16], [x + f * .4, 20], [x + f, B - 3 - u]], 2, 1.4, { v, rag: .4 });
          g.px(S.p[v < -.1 ? 1 : 2], x - 1 + f, B - 3 - u, 2, 2); g.px(S.p[v < -.1 ? 2 : 3], x - 1 + f, B - 1 - u, 4, 1); }
      const reach = q.wind ? [[9, -5], [10, -3]] : q.hit ? [[12, 2], [12, 4]] : [[9, 1 + b], [7, 5 - b]];
      const arm = ([x, y], v) => { g.limb(S, [[X + 2 + l, 11 + b], [X + 6 + l, 12 + b + y * .5], [X + 1 + x, 11 + y]], 1.3, 1, { v }); for (const k of [-1, 1]) g.px(S.p[v < 0 ? 2 : 4], X + 2 + x, 11 + y + k, 2, 1); };
      arm(reach[0], -.2);
      g.slab(M.linen, [[X - 4 + l * .5, 9 + b], [X + 4 + l, 9 + b], [X + 5, 17], [X + 2, 19], [X, 17], [X - 3, 20], [X - 5, 16]], { rag: .6, v: -.28 });
        g.slab(S, [[X + 1, 12 + b], [X + 4, 12 + b], [X + 3, 16 + b], [X, 15 + b]], { v: -.1, rag: 0 }); for (const y of [13, 15]) g.px(M.bone.p[3], X + 1, y + b, 3, 1);
        g.px('#3a1410', X + 1, 14 + b, 3, 1);
      arm(reach[1], .06);
      const hx = X + 3 + l, hy = 6 + b + (q.step ? 1 : 0), gape = q.wind || q.hit ? 3 : 1;
      g.blob(S, hx, hy, 3.6, 3.8, { rag: .1, v: .06 }); g.slab(S, [[hx - 1, hy + 3 + gape], [hx + 4, hy + 3 + gape], [hx + 3, hy + 5 + gape], [hx - 1, hy + 5 + gape]], { rag: 0, v: -.08 });
      if (!back) { g.px('#0e120a', hx, hy + 3, 4, gape); g.px('#e4dcc4', hx + 1, hy + 3); g.px('#0e120a', hx - 1, hy - 1, 2, 2); g.px('#0e120a', hx + 2, hy - 1, 2, 2); g.glow(() => { g.px('#e8ffb0', hx + 3, hy - 1); g.px('#9ab860', hx, hy); }); }
      for (const [x, y, n] of [[-3, -3, 4], [-1, -4, 2], [2, -4, 1]]) g.px(M.soot.p[2], hx + x, hy + y, 1, n); g.fringe(M.moss, hx - 4, hx - 2, hy, 5, 3); g.fringe(M.moss, X - 4, X, 10 + b, 4, 2);
      // two mushrooms on the shoulder, doing better than he is
      const mx = X - 4 + l * .5, my = 8 + b; g.px('#e4dcc4', mx, my - 1, 1, 3); g.px('#c8702c', mx - 2, my - 2, 5, 1); g.px('#f0a45a', mx - 1, my - 3, 3, 1); g.px('#e4dcc4', mx - 3, my + 1, 1, 2); g.px('#c8702c', mx - 4, my, 3, 1);
    }],
    // the great spider: Brina's pupil, its back marked like an hourglass of frost
    spider: [44, 20, (g, q) => {
      const b = q.f, r = q.run, low = q.wind ? 2 : q.hit ? -1 : 0, X = 19, Y = 11 + b * .5 + low, C = SPI;
      const leg = (x, kx, ky, fx, v, n) => { const s = r < 0 ? 0 : ((r + n) % 4 < 2 ? 1.6 : -1.6), up = r >= 0 && (r + n) % 4 === 1 ? 2 : 0;
            g.line(C.p[v < 0 ? 1 : 3], [[x, Y], [x + kx + s * .5, Y - ky - up * .5], [x + fx + s, 18 - up]]); g.px(C.p[v < 0 ? 2 : 4], x + kx + s * .5, Y - ky - up * .5, 2, 1); };
      leg(X + 7, 5, 7, 9, -.2, 0); leg(X + 8, 9, 6, 15, -.2, 2); leg(X + 2, -5, 7, -8, -.2, 1); leg(X, -10, 6, -16, -.2, 3);
      g.blob(C, X - 5, Y - 1, 6.4, 4.8, { rag: .25, v: -.06 }); g.blob(C, X - 7, Y - 3.4, 3, 1.4, { v: .1, rag: .2 });
      for (const [y, w] of [[-4, 3], [-3, 3], [-2, 1], [-1, 1], [0, 3]]) g.px(y < -1 ? '#dcf6fc' : '#86c2dc', X - 5 - (w - 1) / 2, Math.round(Y) + y, w, 1);
      // the head, paler than the rest, with six cold eyes and fangs to match
      g.blob(C, X + 5, Y + .5, 4.2, 3.4, { v: .26, rag: 0 }); g.px('#0a0c14', X + 5, Y - 2, 5, 3); g.glow(() => { for (const [x, y] of [[5, -1], [7, -1], [9, -1], [6, -2], [8, -2]]) g.px('#aef0ff', X + x, Y + y); g.px('#ffffff', X + 7, Y - 1); });
      for (const d of [0, 3]) g.slab(M.bone, [[X + 6 + d, Y + 2], [X + 8 + d, Y + 2], [X + 7 + d + (q.hit ? 1 : 0), Y + (q.wind || q.hit ? 6 : 5)]], { v: d ? .1 : -.1, rag: 0 });
      leg(X + 6, 5, 5, 6, .04, 1); leg(X + 8, 10, 4, 13, .04, 3); leg(X + 2, -3, 6, -4, .04, 2); leg(X, -8, 5, -12, .04, 0);
      if (q.wind) { g.px('#eaf6fa', X + 11, Y + 1, 2, 2); g.px('#ffffff', X + 13, Y, 1, 1); } if (q.hit) g.line('#eaf6fa', [[X + 10, Y + 1], [X + 16, Y - 1], [X + 22, Y]]);
    }],
    // the mimic: whoever built the chest did not build this
    mimic: [34, 27, (g, q) => {
      const b = q.f, hop = [0, 0, 2, 1][Math.max(0, q.run)], gape = q.wind ? 9 : q.hit ? 3 : 5 + b, l = q.hit ? 4 : q.wind ? -2 : 0, X = 15 + l * .6, B = 24 - (q.hit ? 2 : hop), W = M.wood;
      for (const [x, d] of [[-8, 0], [-3, 1], [4, 1], [8, 0]]) g.limb(M.red, [[X + x, B - 2], [X + x + (x < 0 ? -1.5 : 1.5) + d, B], [X + x + (x < 0 ? -2 : 3), 25]], 1.1, .8, { v: -.1 });
      const y = B - 9, t = y - gape; // the rim of the box and the rim of the lid
      // the inside: dark, wet, full of teeth
      g.slab(M.red, [[X - 9, y + 2], [X - 10 + l * .3, t + 1], [X + 9 + l * .5, t + 1], [X + 10, y + 2]], { v: -.25, rag: 0 }); g.px('#14060a', X - 7, t + 2, 14, Math.max(1, y - t - 1));
      for (let i = 0; i < 6; i++) { g.px('#f2ead0', X - 8 + i * 3 + l * .3, t + 1, 2, 1); g.px('#f2ead0', X - 8 + i * 3 + l * .3, t + 2, 1, 1 + (i % 2)); }
      g.slab(W, [[X - 11, y + 1], [X + 11, y + 1], [X + 11, B], [X - 11, B]], { rag: 0, v: .02 }); g.px(W.p[1], X - 10, y + 5, 21, 1);
        for (const x of [-11, -1, 9]) { g.px(M.brass.p[2], X + x, y + 1, 3, B - y - 1); g.px(M.brass.p[4], X + x, y + 1, 1, B - y - 2); } g.px(M.brass.p[3], X - 11, y + 1, 23, 1);
        for (let i = 0; i < 7; i++) g.px('#f2ead0', X - 9 + i * 3, y - 1, 1, 2);
      // the lid, thrown back, with an eye where the lock should shine
      const k = l * .4; g.slab(W, [[X - 11 + k, t + 1], [X - 9 + k, t - 4], [X + 9 + k, t - 4], [X + 11 + k, t + 1]], { rag: 0, v: .12 }); for (const x of [-10, -1, 8]) g.px(M.brass.p[3], X + x + k, t - 4, 3, 5); g.px(M.brass.p[4], X - 9 + k, t - 4, 18, 1); g.px(M.brass.p[2], X - 11 + k, t, 23, 1);
      // a tongue with nothing better to do, and two eyes in the dark
      const tx = q.hit ? [[X, y], [X + 10, y + 2], [X + 17, y + 5]] : [[X + 1, y], [X + 6, y + 3 + b], [X + 7, y + 8 - b]]; if (!q.wind) { g.limb(M.flesh, tx, 1.6, 1.3, { v: .05 }); g.px('#dca080', tx[1][0], tx[1][1] - 1, 2, 1); }
      g.glow(() => { for (const x of [-4, 3]) { g.px('#ffcf3a', X + x + k, t + 3, 3, 2); g.px('#2a0a08', X + x + 1 + k, t + 3, 1, 2); } });
      g.px(M.iron.p[3], X - 1, y + 3, 4, 4); g.px('#0a0808', X, y + 4, 2, 2);
    }],
    // the golem: told once to hold the tower up, and never told to stop
    golem: [54, 40, (g, q) => {
      const b = q.f, [fa, fb, ua, ub] = walk(q).map(v => v * 1.4), l = q.hit ? 3 : q.wind ? -2 : 0, X = 25, B = 38, R = STONE;
      const block = (x, y, w, h, v = 0, c = 1) => { g.slab(R, [[x - w, y - h + c], [x - w + c + 1, y - h], [x + w - 1, y - h], [x + w, y - h + c + 1], [x + w - 1, y + h], [x - w + 1, y + h]],
              { v, rag: .15 }); g.line(R.p[4], [[x - w + 2, y - h], [x + w - 2, y - h]]); g.line(R.p[0], [[x - w + 1, y + h], [x + w - 1, y + h]]); };
      const rune = pts => { g.line(RUNE[0], pts, 2); g.glow(() => g.line(q.wind || q.hit ? RUNE[2] : RUNE[1], pts)); };
      for (const [x, f, u, v] of [[X - 6, fa, ua, -.2], [X + 6, fb, ub, 0]]) { block(x + f * .5, 29 - u * .5, 3.6, 3, v); block(x + f + .5, 35 - u, 5, 3, v + .04, 2); }
      const fist = (x, y, v) => { block(x, y, 5, 4.4, v, 2); for (const k of [-2, 1]) g.px(R.p[0], x + k, y + 1, 1, 3); };
      const far = q.wind ? [[X + 12, 9], [X + 11, 3]] : q.hit ? [[X + 15, 21], [X + 20, 27]] : [[X + 15, 20 + b], [X + 16, 28 + b]], near = q.wind ? [[X - 14, 9], [X - 11, 3]] : q.hit ? [[X - 2, 22], [X + 8, 29]] : [[X - 15, 20 + b], [X - 15, 29 + b]];
      block(...far[0], 3.4, 4, -.22); fist(...far[1], -.18);
      // the trunk: two courses of wall with the light shut in between
      block(X + l * .4, 24 + b * .5, 7.5, 3.4, -.08); g.slab(R, [[X - 12 + l, 10 + b], [X - 7 + l, 7 + b], [X + 9 + l, 7 + b], [X + 13 + l, 11 + b], [X + 10 + l * .6, 21 + b],
            [X - 10 + l * .6, 21 + b]], { v: .05, rag: .25 }); g.line(R.p[0], [[X - 11 + l, 15 + b], [X - 5 + l, 14 + b], [X - 4 + l, 20 + b]]);
        g.line(R.p[0], [[X + 12 + l, 14 + b], [X + 8 + l, 15 + b]]);
      const cx = X + 2 + l, cy = 14 + b; g.slab(M.soot, [[cx - 4, cy - 1], [cx, cy - 5], [cx + 4, cy - 1], [cx, cy + 5]], { rag: 0, v: -.3 });
        g.glow(() => { for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const d = Math.abs(i) + Math.abs(j);
              if (d < 4) g.px(d < 2 ? '#ffffff' : d < 3 ? RUNE[2] : RUNE[1], cx + i, cy + j); } });
      rune([[cx - 5, cy + 2], [cx - 8, cy + 4]]); rune([[cx + 5, cy], [cx + 8, cy - 2]]);
      // a head with only a brow, sunk between shoulders grown over with moss
      const hx = X + 4 + l, hy = 5 + b; block(hx, hy, 4.6, 3.6, .14); g.px(R.p[0], hx - 3, hy, 8, 2); g.glow(() => { for (const d of [-1, 3]) g.px(RUNE[2], hx + d, hy, 2, 1); });
      for (const [x, y, v] of [[X - 10 + l, 10 + b, .1], [X + 13 + l * .8, 11 + b, -.12]]) block(x, y, 5, 4, v, 2); g.blob(M.moss, X - 11 + l, 6.6 + b, 4.4, 1.8); g.fringe(M.moss, X - 15 + l, X - 9 + l, 8 + b, 5, 4); g.blob(M.moss, hx - 2, hy - 3.4, 2.4, 1.1, { v: .1 });
      block(...near[0], 3.6, 4.2, .04); fist(...near[1], .1); if (!q.wind && !q.hit) rune([[near[1][0] - 2, near[1][1] - 2], [near[1][0], near[1][1]], [near[1][0] + 2, near[1][1] - 2]]);
    }],
    // the imp: a spark of the mountain's heart that grew horns and bad habits
    imp: [30, 22, (g, q) => {
      const f = q.f, r = q.run, l = q.hit ? 3 : q.wind ? -2 : 0, h = [0, 1, 2, 1][Math.max(0, r)] + f, X = 13 + l * .4, Y = 11 - h * .7, S = IMP, flap = r < 0 ? f * 2 : [0, 3, 5, 2][r];
      const wing = (d, v) => { const x = X + (d < 0 ? -2 : 2), t = Y - 6 + flap;
            g.slab(M.cloak, [[x, Y - 1], [x + d * 5, t], [x + d * 9, t + 1], [x + d * 7, t + 4], [x + d * 5, t + 4], [x + d * 3, t + 7]], { v, rag: 0 });
            g.line(S.p[1], [[x, Y - 1], [x + d * 5, t], [x + d * 9, t + 1]]); }; wing(1, -.1); wing(-1, .12);
      g.limb(S, [[X - 2, Y + 4], [X - 6, Y + 7], [X - 9, Y + 4 - f]], .9, .6, { v: -.05 }); g.slab(S, [[X - 11, Y + 4 - f], [X - 9, Y + 1 - f], [X - 7, Y + 4 - f]], { rag: 0 });
      for (const [x, v] of [[-1, -.2], [2, 0]]) { g.limb(S, [[X + x, Y + 4], [X + x + 1, Y + 6], [X + x - .5, Y + 8]], 1.1, .7, { v }); g.px('#1e0a0a', X + x - 1, Y + 9, 2, 1); }
      g.blob(S, X + .5, Y + 2, 2.8, 3.2, { v: .05 }); g.px(S.p[4], X + 1, Y + 2, 2, 2);
      const hx = X + 2 + l * .5, hy = Y - 3; for (const d of [-1, 1]) g.line(d < 0 ? '#e4dcc4' : '#a49672', [[hx + d * 2, hy - 2], [hx + d * 4, hy - 4], [hx + d * 3, hy - 6]]); g.slab(S, [[hx - 3, hy], [hx - 7, hy - 2], [hx - 3, hy + 2]], { rag: 0, v: -.1 });
      g.blob(S, hx, hy, 3.6, 2.9, { v: .12, rag: 0 }); for (const d of [0, 3]) { g.px('#1e0406', hx + d - 1, hy - 1, 2, 2); g.glow(() => g.px('#ffe87a', hx + d, hy - 1)); } g.px('#1e0406', hx - 1, hy + 2, 5, 1); for (const d of [0, 2]) g.px('#f8f4e6', hx + d, hy + 2);
      const [ax, ay] = q.wind ? [X - 3, Y - 7] : q.hit ? [X + 9, Y + 1] : [X + 6, Y + 1 - f]; g.limb(S, [[X + 2, Y + 1], [(X + 3 + ax) / 2, (Y + 3 + ay) / 2], [ax, ay]], .9, .8); g.glow(() => g.flame(ax + 1, ay - 1, q.wind ? 2.4 : q.hit ? 1.2 : 1.6, undefined, q.f * 3 + r));
    }],
    // the spectre: who was never let out of the cages, and who was never relieved on the tower
    spectre: [36, 30, (g, q, back) => {
      const b = q.f, r = Math.max(0, q.run), l = q.hit ? 5 : q.wind ? -2 : 0, X = 16, sway = [0, 1, 0, -1][r] + b * .6, S = WRAITH, Y = 2 + b;
      // a mantle that ends in nothing: long strips that trail behind
      for (const [x, e, n, v] of [[-5, -6, 27, -.2], [-2, -3, 25, -.1], [1, -4, 28, 0], [4, -1, 24, .04]]) g.limb(S, [[X + x * .7 + l * .6, 12 + Y], [X + x + sway, 19 + Y * .5], [X + x + e - sway - l * .6, n]], 2.4, .5, { v, rag: .5 });
      g.slab(S, [[X - 6 + l * .7, 10 + Y], [X - 2 + l, 6 + Y], [X + 4 + l, 6 + Y], [X + 7 + l * .8, 10 + Y], [X + 5 + l * .3, 19 + Y], [X - 6 + l * .2, 19 + Y]], { rag: .3, v: .05 }); for (const x of [-3, 0, 3]) g.line(S.p[1], [[X + x + l * .7, 11 + Y], [X + x + l * .2, 18 + Y]]);
      const arm = (pts, v) => { g.limb(S, pts, 2, 2.4, { v, rag: .3 }); const [x, y] = pts[2]; for (const k of [-1, 0, 1]) g.line(M.bone.p[v < 0 ? 2 : 4], [[x, y + k], [x + 4, y + k * 2 + (q.wind ? -2 : 1)]]); };
      arm(q.wind ? [[X + 5, 11 + Y], [X + 9, 7], [X + 9, 3]] : q.hit ? [[X + 9, 11 + Y], [X + 12, 12 + Y], [X + 14, 12 + Y]] : [[X + 5, 11 + Y], [X + 9, 14 + Y], [X + 10, 15 + Y + b]], -.15);
      g.slab(S, [[X - 4 + l, 9 + Y], [X - 4 + l, 3 + Y], [X + l, Y - 1], [X + 4 + l, Y], [X + 7 + l, 4 + Y], [X + 6 + l, 9 + Y]], { v: .14, rag: .15 });
      if (!back) { g.slab(M.soot, [[X - 1 + l, 8 + Y], [X - 1 + l, 3 + Y], [X + 3 + l, 1 + Y], [X + 6 + l, 4 + Y], [X + 5 + l, 9 + Y]], { v: -.4, rag: 0 });
          g.glow(() => { for (const d of [0, 4]) { g.px('#8ff0e0', X + d + l, 4 + Y, 2, 2); g.px('#ffffff', X + d + 1 + l, 4 + Y); } if (q.wind || q.hit) g.px('#3a8a88', X + 2 + l, 7 + Y, 2, 2); }); }
      arm(q.wind ? [[X - 3, 11 + Y], [X - 6, 8], [X - 6, 3]] : q.hit ? [[X + 2, 12 + Y], [X + 9, 15 + Y], [X + 14, 15 + Y]] : [[X - 3, 12 + Y], [X - 1, 16 + Y], [X + 2, 17 + Y - b]], .1);
      // a shackle, and what is left of the chain
      const [cx, cy] = q.wind ? [X - 7, 6] : q.hit ? [X + 12, 16 + Y] : [X, 17 + Y]; g.px(M.iron.p[3], cx - 1, cy - 2, 2, 5); for (let i = 0; i < 4; i++) g.px(M.iron.p[i % 2 ? 4 : 2], cx - 1 - (i >> 1), cy + 4 + i * 2, 2, 1);
    }],
  };
  for (const k in FOLK) { const [w, h, art] = FOLK[k]; MOB_SIZE[k] = [w, h]; MOB_ART[k] = art; }
  Object.assign(MOB_PAD, { goblin: 2, skeleton: 2, werewolf: 3, orc: 12, golem: 3, imp: 4, mimic: 2, spider: 3 });
  Object.assign(TWO_SIDED, { skeleton: 1, zombie: 1, spectre: 1 });
}

Object.assign(ICONS, {
  slime: g => { // a handful of jelly, strings of it still falling
    g.p('#115052', [[2, 17], [4, 10], [8, 6], [12, 3], [16, 6], [20, 10], [22, 17], [19, 21], [5, 21]]); g.p('#1f8478', [[4, 16], [6, 11], [9, 8], [12, 5], [15, 8], [18, 12], [20, 17], [17, 19], [6, 19]]);
    g.p('#4cb896', [[11, 17], [17, 13], [19, 17], [16, 19], [10, 19]]); g.p('#4cb896', [[6, 13], [9, 9], [12, 6], [13, 8], [9, 12], [7, 16]]); g.r('#9fe6bc', 8, 10, 3, 2); g.r('#eafff0', 9, 8, 2, 2); g.r('#eafff0', 7, 12, 1, 2); g.r('#9fe6bc', 15, 16, 3, 1);
    g.r('#1f8478', 6, 21, 2, 2); g.r('#1f8478', 15, 21, 1, 2); g.r('#08292e', 13, 12, 2, 1); g.r('#08292e', 11, 15, 1, 1);
  },
  dense: g => { // the red flask, twice as thick, tied with cord and dripping jelly
    bottle(g, ['#5c0f2c', '#b3263f', '#f4788a']); g.p('#1f8478', [[8, 3], [16, 3], [17, 7], [15, 9], [14, 13], [13, 8], [11, 8], [10, 11], [9, 8], [7, 7]]); g.r('#4cb896', 9, 4, 3, 2); g.r('#eafff0', 9, 4, 1, 1); g.r('#d8b070', 8, 9, 8, 1); g.r('#8a5a30', 15, 10, 1, 3);
    g.r('#5c0f2c', 7, 18, 3, 2); g.r('#f4788a', 12, 17, 2, 1); g.r('#5c0f2c', 14, 19, 3, 1);
  },
});
Object.assign(SUPPLIES, {
  slime: raw('Muco', 'Trema anche quando la mano è ferma. Quello che ci cade dentro non si rovina più.'),
  // share: part of the whole life, never less than `life`
  dense: { name: 'Ampolla densa', icon: '', desc: '+35% della vita, almeno 80 HP · ricarica 12s', life: 80, share: .35, weight: 0, cd: 12, rarity: 'magic' },
});
for (const id of ['slime', 'dense']) SUPPLIES[id].icon = iconImg(id);
MOB_RESOURCE.slime = 'slime';
RECIPES.push(['dense', { slime: 3, life: 1 }]);
CREATURE_NOTES.slime = 'Acqua ferma che ha imparato a camminare. Dentro galleggia ancora la cena: un osso, e un chiodo.';
MOB_NOTES.slime = 'rimbalza addosso, ingoia di tutto';
DRINK_COLORS.dense = ['#b3263f', '#4cb896'];

// ---------- What they carry ----------
Object.assign(ICONS, {
  rivet: g => { // three fat rivets and the strip of iron they were pulled from
    g.p('#2c323f', [[2, 15], [17, 5], [22, 9], [7, 20]]); g.p('#4e5668', [[3, 15], [17, 6], [20, 9], [7, 18]]); g.l('#7c8698', [[4, 15], [17, 7]]);
    for (const [x, y] of [[6, 9], [13, 16], [18, 2]]) { g.r('#5a3c12', x - 1, y, 6, 4); g.r('#bc9238', x, y - 1, 4, 4); g.r('#ecd078', x, y - 1, 3, 1); g.r('#ecd078', x, y, 1, 2); g.r('#4e5668', x + 1, y + 4, 2, 4); g.r('#b8c2d0', x + 1, y + 4, 1, 3); }
  },
  fang: g => { // a wolf's tooth, root and all, on a broken bit of collar
    g.p('#6e624a', [[7, 2], [15, 3], [18, 9], [16, 16], [10, 23], [11, 14], [8, 9]]); g.p('#d2c6a0', [[8, 3], [14, 4], [16, 9], [15, 14], [11, 20], [12, 13], [9, 8]]); g.p('#f8f4e6', [[9, 7], [12, 7], [14, 11], [12, 17], [12, 12]]);
    g.r('#8e3a2c', 7, 2, 8, 3); g.r('#cc6a4c', 8, 2, 4, 1); g.r('#5c2a22', 14, 4, 2, 2); g.l('#a49672', [[13, 9], [14, 13]]);
  },
  hide: g => { // thick leather, folded over itself and tied
    g.p('#241610', [[2, 7], [18, 3], [22, 7], [22, 17], [6, 22], [2, 18]]); g.p('#5c3c26', [[3, 8], [17, 4], [21, 8], [6, 12]]); g.p('#845a38', [[4, 8], [17, 5], [19, 7], [7, 11]]);
      g.p('#4a2e1c', [[6, 13], [21, 9], [21, 12], [6, 16]]); g.p('#6c4a2e', [[6, 17], [21, 13], [21, 16], [6, 21]]); g.p('#3a2418', [[3, 9], [5, 12], [5, 20], [3, 17]]);
    g.l('#b0825a', [[7, 13], [20, 10]]); g.l('#b0825a', [[7, 17], [20, 14]]); g.l('#d8b070', [[11, 7], [14, 11], [14, 18]], 2); g.r('#8a5a30', 13, 11, 3, 2); g.r('#1c120e', 8, 9, 2, 1);
  },
  bile: g => { // a bladder tied at the neck, and what has leaked out of it
    g.p('#26320e', [[9, 7], [15, 7], [20, 13], [19, 20], [14, 22], [7, 21], [4, 16]]); g.p('#627428', [[10, 8], [14, 8], [18, 13], [17, 19], [13, 20], [8, 19], [6, 15]]); g.p('#8e9e42', [[10, 9], [13, 9], [13, 14], [9, 18], [7, 15]]); g.r('#c4cc74', 9, 12, 2, 3); g.r('#eef4b0', 9, 12, 1, 1);
    g.p('#8c4838', [[9, 2], [12, 4], [15, 1], [15, 7], [9, 7]]); g.r('#d8b070', 9, 6, 6, 2); g.l('#3c4a18', [[15, 12], [14, 18]]); g.r('#8e9e42', 17, 21, 4, 2); g.r('#c4cc74', 18, 21, 1, 1);
  },
  silk: g => { // a skein of spider silk, still sticky
    g.p('#3c4864', [[4, 8], [9, 3], [19, 6], [21, 14], [15, 21], [5, 18]]); g.p('#a6bcd4', [[5, 8], [10, 4], [18, 7], [20, 13], [14, 19], [6, 17]]);
      for (let i = 0; i < 5; i++) { g.l('#eaf6fa', [[5 + i, 8 + i * 2], [11 + i * 2, 5 + i * 2]]); g.l('#627494', [[6 + i, 9 + i * 2], [12 + i * 2, 6 + i * 2]]); }
    g.l('#627494', [[8, 5], [10, 12], [8, 18]], 2); g.l('#eaf6fa', [[16, 19], [19, 22], [23, 21]]); g.r('#ffffff', 10, 6, 2, 1);
  },
  lockjaw: g => { // a lock with its own opinion about keys
    g.l('#4e5668', [[7, 10], [7, 4], [10, 2], [14, 2], [17, 4], [17, 10]], 3); g.l('#b8c2d0', [[7, 9], [7, 4], [10, 2], [13, 2]]);
      g.p('#5a3c12', [[3, 9], [21, 9], [22, 19], [18, 23], [6, 23], [2, 19]]); g.p('#bc9238', [[4, 10], [20, 10], [20, 18], [17, 21], [7, 21], [4, 18]]); g.r('#ecd078', 5, 10, 14, 1);
      g.r('#ecd078', 4, 11, 1, 6);
    g.p('#14060a', [[6, 15], [18, 15], [16, 20], [8, 20]]); for (let x = 7; x < 18; x += 3) { g.r('#f8f4e6', x, 15, 2, 2); g.r('#f8f4e6', x + 1, 18, 1, 2); } g.r('#14060a', 10, 11, 4, 3); g.r('#ff8a30', 11, 12, 2, 1);
  },
  core: g => { // the light the golem carried, still caged in its stone
    g.p('#14141c', [[11, 0], [20, 5], [23, 13], [17, 22], [7, 23], [1, 15], [3, 6]]); g.p('#484c5a', [[11, 1], [7, 7], [3, 7], [2, 14], [7, 15], [8, 22], [16, 21], [17, 15], [22, 13], [19, 6], [14, 7]]); g.l('#a0a8b4', [[4, 7], [10, 2]]); g.l('#6c7282', [[2, 14], [7, 21]]);
    g.p('#4a2a80', [[12, 4], [18, 11], [12, 19], [6, 11]]); g.p('#9a62f0', [[12, 6], [16, 11], [12, 17], [8, 11]]); g.p('#e0c4ff', [[12, 8], [14, 11], [12, 14], [10, 11]]); g.r('#ffffff', 11, 10, 2, 2);
  },
  horn: g => { // a small horn, warm to the touch
    g.p('#2a080a', [[3, 15], [12, 20], [19, 15], [22, 7], [21, 1], [17, 8], [12, 11], [6, 9]]); g.p('#98261c', [[5, 14], [12, 18], [17, 14], [20, 7], [17, 10], [12, 12], [7, 10]]);
      g.p('#f48a4a', [[19, 9], [21, 3], [20, 9], [17, 13]]); g.l('#cc4428', [[7, 11], [12, 13], [17, 11]]);
      for (const [x, y] of [[9, 11], [13, 12], [16, 11]]) g.l('#4a0e10', [[x, y], [x + 1, y + 5]]);
    g.p('#5c1414', [[2, 14], [7, 9], [8, 13], [5, 18]]); g.r('#ffb43c', 21, 1, 1, 2); g.r('#8c4838', 4, 15, 3, 3);
  },
  essence: g => { // a breath that never found the way out, kept in a wisp
    g.p('#223a48', [[12, 0], [15, 6], [21, 11], [20, 19], [13, 23], [5, 20], [3, 13], [8, 9]]); g.p('#3e6070', [[12, 3], [14, 8], [19, 12], [18, 18], [13, 21], [6, 18], [5, 13], [10, 10]]);
      g.p('#6cc8c0', [[12, 8], [16, 13], [15, 18], [11, 19], [8, 15]]); g.p('#c8fff4', [[12, 11], [14, 14], [12, 17], [10, 15]]);
    g.r('#08181c', 9, 13, 2, 2); g.r('#08181c', 14, 13, 2, 2); g.r('#08181c', 12, 17, 1, 2); g.r('#8ff0e0', 19, 5, 1, 2); g.r('#8ff0e0', 4, 6, 1, 1); g.r('#c8fff4', 21, 3, 1, 1);
  },
  feather: g => { // a storm feather, the tip still charged
    g.p('#222a44', [[3, 21], [5, 12], [11, 5], [20, 1], [20, 8], [15, 15], [8, 19]]); g.p('#586888', [[6, 17], [7, 12], [12, 6], [19, 2], [17, 7], [11, 12]]);
      g.p('#8ea0b8', [[8, 12], [13, 6], [19, 2], [13, 9]]); g.l('#e4eef8', [[2, 22], [9, 13], [19, 2]]);
      for (const [x, y] of [[9, 16], [13, 13], [16, 9]]) g.l('#12162a', [[x - 2, y - 1], [x + 1, y + 1]]); g.l('#ffe680', [[18, 1], [21, 3], [20, 5], [23, 7]]);
  },
});
// A resource for every creature: the old ones had none, or only three of them did
Object.assign(SUPPLIES, {
  rivet: raw('Rivetti', 'Strappati a corazze che nessun re ha mai ritirato. Tintinnano anche da fermi.'),
  fang: raw('Zanna', 'Più lunga di un dito. Chi la portava ricordava ancora il proprio nome.'),
  hide: raw('Cuoio spesso', 'Duro come una porta. Ci sono volute tre lame per staccarlo.'),
  bile: raw('Fiele', 'Il sacchetto è caldo. Meglio non chiedersi perché.'),
  silk: raw('Seta', 'Un filo solo, lungo quanto un corridoio. Non si spezza: si offende.'),
  lockjaw: raw('Serratura viva', 'Morde le chiavi sbagliate. Anche quelle giuste, a volte.'),
  core: raw('Nucleo', 'Batte piano, come chi aspetta un ordine da trecento anni.'),
  horn: raw('Corno', 'Scotta appena. Se lo avvicini all\'orecchio, promette.'),
  essence: raw('Essenza', 'L\'ultimo respiro di qualcuno che non è mai uscito. Pesa meno di niente.'),
  feather: raw('Piuma', 'Si drizza un attimo prima del tuono.'),
});
for (const id of ['rivet', 'fang', 'hide', 'bile', 'silk', 'lockjaw', 'core', 'horn', 'essence', 'feather']) SUPPLIES[id].icon = iconImg(id);
Object.assign(MOB_RESOURCE, {
  goblin: 'rivet', skeleton: 'bone', werewolf: 'fang', orc: 'hide', zombie: 'bile', spider: 'silk', mimic: 'lockjaw', golem: 'core', imp: 'horn', spectre: 'essence',
  cinder: 'rivet', brute: 'hide', skitter: 'bile', harpy: 'feather', salamander: 'sulfur', warden: 'scrap', rime: 'frost', cultist: 'shard', bramble: 'wood', bloat: 'shroom',
});
Object.assign(MOB_RESOURCE_CHANCE, { big: .15, bigMagic: .25 }); // who is dangerous is worth the trouble

// ---------- What a guardian leaves ----------
// His essence: a tongue of his own colour, torn at the top, with his sign held inside. Always one.
const essenceIcon = (dark, mid, lit, pale, sign) => g => {
  g.p(dark, [[11, 0], [15, 5], [17, 3], [22, 11], [20, 18], [13, 23], [10, 23], [3, 18], [1, 12], [5, 5], [7, 7]]);
  g.p(mid, [[11, 3], [15, 8], [17, 6], [20, 12], [18, 17], [13, 21], [10, 21], [5, 17], [3, 12], [5, 8], [8, 10]]);
  g.l(lit, [[4, 17], [4, 12], [6, 9]]); g.l(lit, [[10, 6], [11, 4]]); g.r(pale, 4, 11, 1, 2); g.r(lit, 2, 2, 1, 2); g.r(pale, 20, 1, 1, 2); g.r(lit, 22, 6, 1, 1);
  sign(g);
};
const ESSENCES = {
  gorran: ['di Gorran', 'Odora di ferro caldo. A tenerla vicino all\'orecchio si sente ancora il martello.',
    essenceIcon('#3a1408', '#9c3c14', '#f48a3a', '#ffe0a0', g => { g.r('#14080a', 6, 10, 12, 6); g.r('#c8d0dc', 7, 11, 10, 4); g.r('#f4f8fc', 7, 11, 10, 1); g.r('#14080a', 10, 15, 4, 6); g.r('#d8a050', 11, 15, 2, 5); })],
  wormmother: ['della Madre dei Vermi', 'Si muove piano, come se cercasse i suoi piccoli.',
    essenceIcon('#1c260c', '#4c6420', '#9cc444', '#e8f8a8', g => { g.l('#141c08', [[7, 19], [7, 14], [12, 14], [12, 18], [17, 18], [17, 11]], 5);
            g.l('#e8d4a0', [[7, 18], [7, 14], [12, 14], [12, 18], [17, 18], [17, 11]], 3); g.r('#7a3038', 16, 10, 3, 2);
            for (const [x, y] of [[7, 16], [10, 14], [14, 18], [17, 15]]) g.r('#a88858', x, y, 1, 2); })],
  vaelith: ['di Vaelith', 'È fredda solo quando non la guardi.',
    essenceIcon('#180c34', '#4a2490', '#9a62f0', '#e8d4ff', g => { g.p('#080410', [[11, 8], [13, 8], [18, 14], [13, 20], [11, 20], [6, 14]]); g.p('#e8d4ff', [[12, 9], [14, 13], [17, 14], [14, 15], [12, 19], [10, 15], [7, 14], [10, 13]]); g.r('#080410', 11, 13, 2, 3); })],
  ossan: ['di Ossan', 'Pretende ancora che ci si inchini. Un poco pesa, infatti.',
    essenceIcon('#2c2820', '#7c7460', '#c8be9c', '#fffbe8', g => { g.p('#1c140c', [[5, 9], [9, 12], [12, 8], [15, 12], [19, 9], [18, 20], [6, 20]]);
            g.p('#e0b040', [[6, 11], [9, 14], [12, 10], [15, 14], [18, 11], [17, 18], [7, 18]]); g.r('#fff0a0', 7, 15, 9, 1); g.r('#98261c', 11, 16, 2, 2); g.r('#1c140c', 8, 16, 1, 1);
            g.r('#1c140c', 15, 16, 1, 1); })],
  brina: ['di Brina', 'Non si scioglie. Le lacrime di una vedova non si sciolgono.',
    essenceIcon('#10283c', '#2c6c94', '#86d4f0', '#ffffff', g => { g.p('#0c1c2c', [[12, 7], [15, 13], [18, 11], [17, 20], [7, 20], [6, 11], [9, 13]]);
            g.p('#c8f0fc', [[12, 9], [14, 19], [10, 19]]); g.p('#8fdcff', [[7, 13], [10, 19], [8, 19]]); g.p('#5cb0d8', [[17, 13], [16, 19], [14, 19]]); g.l('#ffffff', [[12, 10], [11, 18]]); })],
  karg: ['di Karg', 'Ha fame. Meglio non tenerla accanto alle provviste.',
    essenceIcon('#2c0608', '#7c1818', '#d8443c', '#ffc0a8', g => { g.p('#140406', [[5, 8], [17, 8], [18, 16], [9, 16], [5, 14]]); g.p('#b8c2d0', [[6, 9], [16, 9], [16, 14], [10, 14], [6, 13]]);
            g.r('#f4f8fc', 6, 9, 10, 1); g.r('#140406', 7, 10, 2, 2); g.r('#d8443c', 11, 13, 4, 1); g.p('#140406', [[14, 14], [18, 14], [18, 21], [14, 21]]); g.r('#8a5a30', 15, 15, 2, 5); })],
  ignar: ['di Ignar', 'Batte. Più lentamente della tua, ma batte.',
    essenceIcon('#3c0c04', '#b43010', '#ff8a2a', '#fff0a0', g => { g.p('#280604', [[7, 9], [10, 9], [12, 11], [14, 9], [17, 9], [19, 13], [12, 21], [5, 13]]);
            g.p('#ffb43c', [[7, 10], [10, 10], [12, 13], [14, 10], [17, 10], [17, 13], [12, 19], [7, 13]]); g.p('#fff6c0', [[8, 11], [10, 12], [12, 16], [9, 14]]);
            g.l('#b43010', [[14, 11], [13, 14], [15, 15]]); })],
  stormeye: ['dell\'Occhio della Tempesta', 'Ti guarda. Anche quando la giri dall\'altra parte.',
    essenceIcon('#101c38', '#34548c', '#7ca8e0', '#f0f8ff', g => { g.p('#080c1c', [[3, 13], [8, 8], [15, 8], [20, 13], [15, 18], [8, 18]]);
            g.p('#f4f8fc', [[5, 13], [9, 10], [14, 10], [18, 13], [14, 16], [9, 16]]); g.p('#e0a820', [[11, 9], [13, 9], [15, 13], [13, 17], [11, 17], [9, 13]]); g.r('#ffe95c', 10, 11, 2, 3);
            g.r('#080c1c', 12, 10, 1, 7); })],
};
for (const [id, [of, desc, icon]] of Object.entries(ESSENCES)) {
  const kind = 'essence_' + id;
  ICONS[kind] = icon;
  SUPPLIES[kind] = { ...raw('Essenza ' + of, desc), rarity: 'rare', icon: iconImg(kind) };
  MOB_RESOURCE[id] = kind;
}
MOB_RESOURCE_CHANCE.boss = 1;
// A guardian gives it only once, and only to whoever owns the world: guests neither see it nor take
// it. Left on the floor it is still owed. Being the only one, it cannot be sold, thrown away or lost.
const essenceOf = kind => Object.keys(ESSENCES).find(id => MOB_RESOURCE[id] === kind);
const owedEssence = id => !NET.home && benchBuilt(G.self) && !G.self.seenLoot?.[id]?.res;
// why something only found once stays in the bag, or ''
const tooDear = kind => essenceOf(kind) ? 'È una sola: meglio tenerla.' : SUPPLIES[kind].frag && (NET.home || !G.zone?.town) ? 'Gettalo stando vicino al falò del tuo accampamento.' : '';

Object.assign(CREATURE_NOTES, {
  goblin: 'Ruba rivetti e chiodi, uno alla volta. Il sacco pesa più di lui, e non lo molla nemmeno quando scappa.',
  skeleton: 'Fa ancora la guardia a un re che lo ha portato con sé. Il rosso sulle spalle è l\'unica cosa che ricorda.',
  werewolf: 'Il collare è chiuso, la catena no. Karg lo teneva per le feste dei signori. È lui che adesso cerca i signori.',
  orc: 'Ha seguito l\'odore dello zolfo fino al cuore della montagna, e lì ha deciso di servire qualcosa di più grande di lui.',
  zombie: 'La Madre chiama, e chi è caduto nella palude risponde. Sulla spalla gli crescono i funghi.',
  spider: 'Ha imparato a tessere guardando Brina. Il suo filo fa freddo alle gambe.',
  mimic: 'Chi ha fatto il forziere non ha fatto questo. Se il coperchio respira, è tardi.',
  golem: 'Gli dissero di reggere la torre. Nessuno gli ha mai detto di smettere.',
  imp: 'Una scintilla del cuore della montagna, con le corna e cattive abitudini. Ride prima di tirare.',
  spectre: 'Nelle Gabbie è chi non fu liberato. Sulla Vetta, la vedetta a cui nessuno diede il cambio.',
});
Object.assign(MOB_NOTES, {
  goblin: 'svelto, coltello e sacco', skeleton: 'spada arrugginita e scudo', werewolf: 'balza da lontano', orc: 'mannaia che spacca il terreno', zombie: 'lento, duro da abbattere', spider: 'la sua tela rallenta',
  mimic: 'sembra un forziere', golem: 'lentissimo, pugni di pietra', imp: 'vola e lancia braci', spectre: 'ti passa attraverso',
});
