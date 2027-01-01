'use strict';
// NOT LOADED YET: a proposal. One people of goblins: the raiders, the trader and the small prisoner
// share skin, ears, nose, teeth and yellow eyes, and are modelled by the same hand as the creatures.
// What tells them apart is the age, what they wear and what they carry.
{
  const { M, clay } = CLAY, skin = p => ({ ...M.hide, p });
  const GOB = skin(['#1a220e', '#3a4c1c', '#5e7c2c', '#8aa844', '#c4d880']), YOUNG = skin(['#1e2a10', '#486020', '#749438', '#a2c458', '#d8ec9c']);
  // the head the raider has (js/fantasy.js): k is its size, ears how far they reach, mood how it looks at you
  const head = (g, S, hx, hy, { ears = 1, flap = 0, brow = 1, smile = 0, shut = 0 } = {}) => {
    g.slab(S, [[hx - 2, hy - 2], [hx - 10 * ears, hy - 3 + flap], [hx - 7 * ears, hy], [hx - 2, hy + 2]], { v: -.1, rag: 0 }); g.line('#7a3c34', [[hx - 3, hy], [hx - 7 * ears, hy - 2 + flap]]);
    g.slab(S, [[hx + 1, hy - 3], [hx + 6 * ears, hy - 5 + flap], [hx + 4, hy - 1]], { v: -.25, rag: 0 });
    g.blob(S, hx, hy, 3.7, 3.2, { rag: 0, v: .08 }); g.slab(S, [[hx + 2, hy - .5], [hx + 7, hy + 1.5], [hx + 6, hy + 2.6], [hx + 2, hy + 2]], { v: .2, rag: 0 });
    if (brow) g.px(S.p[0], hx - 1, hy - 2, 5, 1);
    for (const d of [0, 3]) { g.px('#141408', hx + d - 1, hy - 1 - (brow ? 0 : 1), 2, brow ? 1 : 2); if (!shut) g.glow(() => { g.px('#ffe15a', hx + d, hy - 1); if (!brow) g.px('#fff6b0', hx + d, hy - 2); }); }
    g.px('#141408', hx - 1, hy + 2, 4, 1); if (smile) { g.px('#141408', hx - 2, hy + 1); g.px('#f2ead0', hx + 1, hy + 2); } else { g.px('#f2ead0', hx, hy + 2); g.px('#f2ead0', hx + 2, hy + 2); }
  };
  // the trader: older and broader, a red cap, a waistcoat with brass buttons, a sack higher than his head
  const trader = f => clay(42, 34, g => {
    const b = f, X = 24, hx = X + 2, hy = 14 + b;
    g.blob(M.leather, X - 11, 19 + b, 9, 11, { rag: .15 }); g.slab(M.leather, [[X - 15, 7 + b], [X - 8, 6 + b], [X - 6, 10 + b], [X - 16, 11 + b]], { v: .1 }); g.px('#1c120e', X - 15, 9 + b, 9, 1); g.px('#d8b070', X - 14, 10 + b, 8, 1);
    g.slab(M.red, [[X - 17, 19 + b], [X - 12, 18 + b], [X - 11, 23 + b], [X - 16, 24 + b]], { v: .1 }); for (const i of [0, 2, 4]) g.px('#ecd078', X - 17 + i, 18 + b); for (const [x, y] of [[-10, 5], [-13, 4], [-12, 5]]) g.px('#ecd078', X + x, y + b, 2, 1); g.line('#7c8698', [[X - 8, 6 + b], [X - 6, 2 + b]], 1);
    for (const [x, v] of [[X - 2, -.15], [X + 4, .05]]) { g.limb(M.rag, [[x, 24], [x, 28]], 2.2, 1.7, { v }); g.px(GOB.p[v > 0 ? 3 : 2], x - 1, 30, 5, 2); }
    g.slab(M.linen, [[X - 4, 17 + b], [X + 5, 16 + b], [X + 7, 25], [X - 5, 26]], { v: -.05 }); g.slab(M.red, [[X - 5, 17 + b], [X, 17 + b], [X + 1, 26], [X - 6, 27]], { rag: .1 }); g.slab(M.red, [[X + 4, 16 + b], [X + 6, 17 + b], [X + 8, 26], [X + 4, 26]], { v: -.1 }); g.px('#3a2418', X - 5, 24, 13, 2); g.px('#ecd078', X + 1, 24, 2, 2); for (const y of [19, 22]) g.px('#ecd078', X, y + (y < 20 ? b : 0));
    g.line('#3a2418', [[X - 5, 18 + b], [X + 5, 23]], 1);
    head(g, GOB, hx, hy, { ears: 1.05, flap: b, smile: 1 });
    g.slab(M.red, [[hx - 4, hy - 2], [hx - 3, hy - 5], [hx + 2, hy - 6], [hx + 5, hy - 3]], { rag: 0, v: .1 }); g.px('#ecd078', hx - 4, hy - 2, 9, 1); g.slab(M.red, [[hx - 3, hy - 5], [hx - 8, hy - 7 + b], [hx - 6, hy - 4]], { v: -.1 }); g.px('#ecd078', hx - 8, hy - 7 + b, 2, 2);
    g.limb(M.linen, [[X + 5, 18 + b], [X + 9, 21 + b]], 1.7, 1.4); g.limb(GOB, [[X + 9, 21 + b], [X + 13, 18 + b]], 1.2, 1.1); g.glow(() => { const y = 13 - b * 3; g.px('#8c6420', X + 12, y, 3, 3); g.px('#ecd078', X + 12, y, 2, 2); g.px('#fff2b0', X + 12, y); });
    g.limb(M.linen, [[X - 4, 18 + b], [X - 5, 22]], 1.7, 1.3); g.px(GOB.p[3], X - 5, 23, 2, 2);
  }, 3, .8);
  // the small one: a child of theirs. All ears and eyes, a sack for a shirt, the shackle still on his wrist.
  // step: -1 still, 0..3 as he runs off; glad: freed
  const small = (f, step = -1, glad = false) => clay(24, 20, g => {
    const b = step < 0 ? f : step % 2, X = 11, [fa, fb, ua, ub] = step < 0 ? [0, 0, 0, 0] : [[3, -2, 0, 1], [0, 0, 1, 0], [-2, 3, 1, 0], [0, 0, 0, 1]][step];
    for (const [x, d, u, v] of [[X - 1, fa, ua, -.12], [X + 2, fb, ub, .06]]) { g.limb(YOUNG, [[x, 15], [x + d, 17 - u]], 1, .8, { v }); g.px(YOUNG.p[v > 0 ? 3 : 2], x + d, 18 - u, 2, 1); }
    g.slab(M.linen, [[X - 2, 10 + b], [X + 3, 10 + b], [X + 4, 15], [X + 2, 16], [X, 15], [X - 2, 16], [X - 3, 15]], { rag: .4, v: -.18 }); g.px(M.leather.p[3], X + 1, 12 + b, 2, 2); g.px(M.leather.p[1], X - 3, 14, 7, 1);
    const up = glad ? -5 : 0; g.limb(YOUNG, [[X - 2, 11 + b], [X - 4, 13 + b + up], [X - 4, 14 + b + up * 1.5]], .8, .7, { v: -.12 }); g.limb(YOUNG, [[X + 3, 11 + b], [X + 5, 13 + b + up], [X + 6, 13 + b + up * 1.4]], .8, .7, { v: .06 });
    const cy = 13 + b + Math.round(up * 1.4); g.px(M.iron.p[3], X + 5, cy, 3, 1); g.px(M.iron.p[4], X + 5, cy); for (let i = 0; i < 2; i++) g.px(M.iron.p[i ? 2 : 4], X + 7 + (step < 0 ? 0 : -i), cy + 1 + i);
    head(g, YOUNG, X, 6 + b, { ears: 1, flap: glad ? -1 : 2 - b, brow: 0, smile: glad });
  }, 3, .84);
  Object.assign(window, { goblinTrader: f => sprite('goblin:trader:' + f, () => WILD.aged(trader(f), { grain: .5, cool: .2, moss: 0 })), goblinSmall: (f, step, glad) => sprite(`goblin:small:${f}:${step}:${glad}`, () => WILD.aged(small(f, step, glad), { grain: .5, cool: .2, moss: 0 })) });
}
