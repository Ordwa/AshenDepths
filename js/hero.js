'use strict';
// The hero, modelled with the same clay as the creatures (see beasts.js): a grown man's proportions, worn
// cloth and dull metal, the light from the upper left. Body and head are dressed apart, so every chest
// goes with every helmet. Drawn on a board of 38 x 37 and made smaller, he is about 24 art pixels tall.

// Brighter, with a thin light along the upper left edge: what matters must stand out on dark stone.
function brighten(c, gain, edge = 1) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data, w = c.width, dark = new Uint8Array(w * c.height);
  for (let i = 0; i < dark.length; i++) dark[i] = d[i * 4 + 3] < 100 || d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] < 60 ? 1 : 0;
  for (let i = 0; i < dark.length; i++) {
    if (dark[i]) continue;
    const rim = dark[i - 1] || dark[i - w] ? edge : 1;
    for (let j = i * 4; j < i * 4 + 3; j++) d[j] = Math.min(255, 255 * Math.pow(d[j] / 255, 1 / gain) * rim);
  }
  g.putImageData(im, 0, 0);
  return c;
}

// the worn materials of the hero and of his things: the grain of one of the clays, in duller tones
const WORN = (() => {
  const { M } = CLAY, mat = (like, ...p) => ({ ...like, p });
  return { ...M,
    night: mat(M.rag, '#0c1016', '#18212b', '#293642', '#435463', '#6f8494'), wool: mat(M.rag, '#17130f', '#2f281f', '#4c4232', '#6e6049', '#978769'), hair: mat(M.wolf, '#150c09', '#2c1a11', '#47291a', '#694027', '#8f6140'),
    plate: mat(M.iron, '#12151b', '#272d37', '#454e5b', '#6f7a87', '#a9b4bd'), oak: mat(M.leather, '#150e0a', '#2b1c12', '#47301e', '#68492e', '#8f6c48'), green: mat(M.leather, '#12150d', '#252b1a', '#3c462b', '#59653f', '#808b5e'),
    gold: mat(M.brass, '#241705', '#4f360e', '#7d591b', '#a98232', '#d8b968'), blade: mat(M.iron, '#1b2029', '#3c4551', '#67727f', '#98a4ae', '#d3dbdf'), silver: mat(M.iron, '#1a1d24', '#3a414c', '#626c78', '#929ca6', '#ccd3d6'),
    silk: mat(M.robe, '#120e1c', '#241c36', '#3b2f55', '#574778', '#8170a0'), skin: mat(M.flesh, '#2a1410', '#5a3024', '#8e543c', '#b97c5a', '#dca886'), char: mat(M.iron, '#0c090a', '#1c1617', '#332a2b', '#50433f', '#7a685f'),
    drowned: mat(M.brass, '#071514', '#12302e', '#22524c', '#3f7a70', '#7fb5a4'), rime: mat(M.ice, '#14283c', '#2a4e6c', '#4c7c9c', '#86b2c8', '#d6eaf0'), winter: mat(M.rag, '#141c28', '#28384c', '#435a72', '#6a8298', '#a2b6c4') };
})();

const HERO = (() => {
  const { clay } = CLAY, W = WORN, X = 18.6;
  // the same tools, lower down: for when he sits
  const lower = (g, d) => ({ ...g, blob: (m, x, y, rx, ry, o = {}) => g.blob(m, x, y + d, rx, ry, { ...o, ...(o.end !== undefined && { end: o.end + d }) }), limb: (m, p, a, b, o) => g.limb(m, p.map(([x, y]) => [x, y + d]), a, b, o),
    slab: (m, p, o) => g.slab(m, p.map(([x, y]) => [x, y + d]), o), line: (c, p, w) => g.line(c, p.map(([x, y]) => [x, y + d]), w), px: (c, x, y, w, h) => g.px(c, x, y + d, w, h) });

  const leg = (g, m, boots, near, fwd, up) => {
    const x = near ? X - 2.8 : X + 3, v = near ? 0 : -.16, f = x + fwd;
    g.limb(m, [[x, 22], [x + fwd * .3 + (up ? 1 : 0), 27 - up * .4], [f, 32 - up]], near ? 2.7 : 2.5, 2, { v }); g.limb(boots, [[x + fwd * .7, 28.8 - up * .7], [f, 33 - up]], 2.4, 2.1, { v });
    g.slab(boots, [[f - 2, 33 - up], [f + 3, 33.3 - up], [f + 3.8, 35.4 - up], [f - 2.2, 35.4 - up]], { v });
  };
  const legs = (g, m, boots, step) => { const [nf, nu, ff, fu] = [[0, 0, 0, 0], [3, 0, -3, 2], [-3, 2, 3, 0]][step]; leg(g, m, boots, false, ff, fu); leg(g, m, boots, true, nf, nu); };
  // thighs towards the fire, feet on the ground; seen from behind only the knees show at the sides
  const seated = (g, m, boots, back) => {
    if (back) { for (const s of [1, -1]) { g.limb(m, [[X + s * 2, 30], [X + s * 6, 31]], 2.6, 2.3, { v: s > 0 ? -.14 : 0 }); g.blob(boots, X + s * 7, 33.6, 2.4, 1.8, { rag: 0, v: s > 0 ? -.14 : 0 }); } return; }
    for (const [d, v] of [[2.4, -.16], [-1.6, 0]]) { g.limb(m, [[X + d, 29], [X + d + 6.5, 28.6]], 2.7, 2.4, { v }); g.limb(boots, [[X + d + 7, 29.4], [X + d + 7.4, 33]], 2.3, 2, { v }); g.slab(boots, [[X + d + 5.4, 33], [X + d + 10.4, 33.3], [X + d + 11, 35.4], [X + d + 5.2, 35.4]], { v }); }
  };
  const arm = (g, m, glove, s, swing) => { const v = s > 0 ? -.16 : .03; g.limb(m, [[X + s * 5.6, 13.6], [X + s * 7.4 + swing * .5, 17.6], [X + s * 6.8 + swing, 21.4 - Math.abs(swing) * .4]], 2.3, 1.7, { v }); g.blob(glove, X + s * 6.7 + swing * 1.1, 22.6 - Math.abs(swing) * .5, 1.7, 1.7, { rag: 0, v: s > 0 ? -.1 : 0 }); };
  const belt = (g, x = -.6) => { g.px('#140d0a', X - 5, 19.8, 10, 1.6); g.px('#b08a3a', X + x, 19.8, 1.9, 1.6); };
  const cape = (g, m, step, sit) => { const k = [0, -1.4, 1.4][step], end = sit ? 25 : 31; g.slab(m, [[X - 6, 12], [X + 6, 12], [X + 8.4, 22], [X + 7.6 + k, end], [X + 4 + k, end - 1.4], [X + k, end + 1], [X - 4 + k, end - 1], [X - 8.4 + k, end], [X - 8.4, 22]], { rag: 1, v: -.08 }); };
  const mantle = (g, m, o = {}) => g.slab(m, [[X - 6.6, 11], [X - 2, 12.6], [X + 2.6, 12.6], [X + 6.8, 11], [X + 5, 14.8], [X, 16], [X - 5.6, 14.8]], { rag: .6, ...o });
  const shirt = (g, m, hem = 25) => g.slab(m, [[X - 5.4, 12], [X + 5.4, 12], [X + 4.6, 20], [X + 5.6, hem], [X + 1, hem - .8], [X - 1, hem + .4], [X - 5.6, hem], [X - 4.6, 20]], { rag: .4 });
  const pauldrons = (g, m) => { g.blob(m, X - 6, 13.4, 3.1, 2.6, { rag: 0, v: .08 }); g.blob(m, X + 6.2, 13.4, 2.8, 2.5, { rag: 0, v: -.12 }); };
  const armour = (g, m, back) => {
    g.slab(m, [[X - 5.8, 12], [X + 5.8, 12], [X + 4.8, 20], [X - 4.8, 20]]); g.line(m.p[0], [[X + .2, 12.5], [X + .2, 19]]); belt(g);
    g.slab(m, [[X - 5.2, 21.2], [X - .4, 21.2], [X - 1, 25.6], [X - 5.8, 25]], { v: -.02 }); g.slab(m, [[X + .6, 21.2], [X + 5.2, 21.2], [X + 5.8, 25], [X + 1, 25.6]], { v: -.14 });
  };
  const tones = m => [m.p[1], m.p[2], m.p[3]];

  // cloth: cape, leg, boot, sleeve, glove; torso: what covers the chest; over: what goes above the arms
  const BODY = {
    none: { cape: W.cloak, leg: W.wool, boot: W.leather, sleeve: W.wool, glove: W.skin, torso: g => { shirt(g, W.wool); belt(g); g.line('#1c120e', [[X - 4.6, 13], [X + 4, 19]]); }, over: g => mantle(g, W.cloak) },
    chest0: { cape: W.cloak, leg: W.plate, boot: W.plate, sleeve: W.plate, glove: W.plate, torso: g => armour(g, W.plate), over: g => pauldrons(g, W.plate) },
    chest1: { cape: W.green, leg: W.wool, boot: W.leather, sleeve: W.green, glove: W.leather, torso: g => { shirt(g, W.leather, 25.4); g.line('#1c120e', [[X - 5, 13], [X + 4.6, 20]], 2); belt(g, 1); for (const y of [14, 16.4]) g.px('#b0825a', X + .8, y, 2, .8); }, over: g => mantle(g, W.green, { v: -.02 }) },
    chest2: { robe: true, leg: W.silk, boot: W.leather, sleeve: W.silk, glove: W.skin, over: g => mantle(g, W.silk, { v: .03 }),
      torso: (g, { back, step, sit }) => { const k = [0, 1.2, -1.2][step], end = sit ? 27 : 34.6; g.slab(W.silk, [[X - 5, 12], [X + 5, 12], [X + 5.2, 21], [X + 7.4 + k, end], [X + 3 + k, end - 1], [X + k, end + .6], [X - 4 + k, end - .8], [X - 7.6 + k, end], [X - 5.2, 21]], { rag: .7 }); if (!(back && sit)) g.px('#0c0a12', X - 5, 19.8, 10, 1.6);
        if (back) return; g.slab(W.silk, [[X - 1.4, 21], [X + 2, 21], [X + 2.8 + k, end - .6], [X - 1.8 + k, end - .6]], { v: -.2 }); g.line('#8d6a26', [[X - .6, 21.4], [X - 1 + k, end - 4]]); g.px('#b08a3a', X - 1, 19.8, 2, 1.6); } },
    u_fornace: { cape: W.red, leg: W.char, boot: W.char, sleeve: W.char, glove: W.char, torso: (g, { back }) => { armour(g, W.char); if (!back) g.glow(() => { g.px('#a8320c', X - 2.6, 14, 5.6, 4.4); g.px('#ec6a1c', X - 1.6, 15, 3.6, 2.8); g.px('#ffc24a', X - .6, 15.8, 1.6, 1.6); }); }, over: g => pauldrons(g, W.char) },
    relic_brina: { cape: W.winter, leg: W.night, boot: W.rime, sleeve: W.rime, glove: W.winter, torso: g => armour(g, W.rime), over: g => { pauldrons(g, W.rime); for (const [x, d] of [[-7, -1.4], [7, 1.4]]) g.slab(W.rime, [[X + x - 1.3, 12.4], [X + x + d, 8], [X + x + 1.3, 12.4]], { v: .2 }); } },
  };

  const face = (g, shut) => {
    g.blob(W.skin, X + .4, 7.8, 4.1, 4.6, { rag: 0, v: .22 }); g.slab(W.skin, [[X + 2.4, 5], [X + 4.6, 6], [X + 4, 11], [X + 1.6, 12]], { v: -.12 });
    g.glow(() => { for (const x of [-1.7, 2.2]) g.px(shut ? '#8e543c' : '#1a0e0c', X + x, shut ? 8.6 : 7.6, 1.4, 1.4); });
  };
  const hair = (g, back) => {
    if (back) { g.blob(W.hair, X + .2, 6.4, 5, 5.6, { v: -.2 }); g.slab(W.hair, [[X - 3.6, 9], [X + 4, 9], [X + 3, 13], [X - 2.6, 13]], { v: -.3 }); for (const d of [-2.4, .6, 3]) g.line('#150c09', [[X + d, 4], [X + d * .9, 12]]); return; }
    g.blob(W.hair, X + .2, 3.4, 5, 3, { end: 5.2 }); g.slab(W.hair, [[X - 4.8, 3], [X - 3, 3], [X - 2.8, 6], [X - 3.6, 9.6], [X - 4.8, 9]], { v: -.05 }); g.slab(W.hair, [[X + 3.8, 3], [X + 5.4, 3], [X + 5.4, 9], [X + 4.2, 9.4]], { v: -.16 });
    g.slab(W.hair, [[X - 2.6, 10.6], [X + 3.2, 10.6], [X + 2, 13], [X - 1.2, 13]], { v: -.02 }); // the beard
  };
  const bare = (g, o) => { if (!o.back) face(g, o.shut); hair(g, o.back); };
  const hood = (g, m, { back, shut }) => {
    if (back) return g.slab(m, [[X - 5.4, 13], [X - 5.6, 6], [X - 2.6, 1.6], [X + 1, 0], [X + 4.6, 2.6], [X + 5.8, 7], [X + 5.2, 13], [X, 14.4]], { rag: .4 });
    face(g, shut); g.slab(m, [[X - 5.2, 12.8], [X - 5.6, 6], [X - 2.5, 1.7], [X + 1.2, .2], [X + 4.6, 2.8], [X + 5.7, 7], [X + 5.2, 12.8], [X + 3.7, 10.4], [X + 3.9, 6.2], [X + 1, 4], [X - 2, 4.6], [X - 3.3, 7.3], [X - 3, 10.6]], { rag: .35 });
    g.px(m.p[0], X - 2.4, 4.8, 5.5, 1.6);
  };
  const HEAD = {
    none: { m: W.hair, draw: bare },
    helmet0: { m: W.plate, draw: (g, { back }) => {
      g.blob(W.plate, X + .2, 7, 4.6, 5.2, { rag: 0, v: .06 }); g.line('#a9b4bd', [[X + .2, 2], [X + .2, 6]]); g.line('#b08a3a', [[X - 3.4, 6], [X + 4.2, 6]]);
      if (!back) { g.px('#07080b', X - 2.8, 7.2, 7, 1.5); g.line('#07080b', [[X + .8, 8], [X + .8, 11.4]]); } } },
    helmet1: { m: W.green, draw: (g, o) => hood(g, W.green, o) },
    helmet2: { m: W.silk, draw: (g, o) => { hood(g, W.silk, o); g.line('#98a4ae', [[X - 4.4, 4.6], [X + .8, 3], [X + 5, 4.8]]); if (!o.back) g.glow(() => { g.px('#86b2c8', X, 2, 1.5, 2.9); g.px('#e6f4f8', X, 2, 1.4, 1.4); }); } },
    u_corona: { m: W.drowned, draw: (g, o) => { bare(g, o); g.slab(W.drowned, [[X - 5, 5], [X - 5.2, -.4], [X - 2.6, 2.4], [X + .3, -1], [X + 3, 2.4], [X + 5.6, -.4], [X + 5.4, 5]], { rag: 0, v: .1 }); for (const x of [-4.8, 5]) g.line('#4c6630', [[X + x, 5], [X + x * 1.04, 10]]); } },
    relic_ossan: { m: W.bone, draw: (g, o) => { bare(g, o); g.slab(W.bone, [[X - 5, 5], [X - 5.4, -.6], [X - 3.4, 2.6], [X - 2, -.6], [X + .3, 2], [X + 2.6, -.6], [X + 4, 2.6], [X + 5.8, -.6], [X + 5.4, 5]], { rag: 0 }); if (!o.back) { g.px('#1c1418', X - 1.4, 3, 1.4, 1.4); g.px('#1c1418', X + 1.2, 3, 1.4, 1.4); } } },
  };

  function figure(head, body, o) {
    const b = BODY[body] || BODY.none, h = HEAD[head] || HEAD.none, { back = false, step = 0, sit = false, skip = 0, still = 0 } = o;
    return brighten(clay(38, 37, base => {
      const g = sit ? lower(base, 7) : base, arms = s => skip === s || skip === 2 || arm(g, b.sleeve, b.glove, s, step && s !== still ? (step === 1 ? s : -s) * 2 : 0);
      const under = () => sit ? seated(base, b.leg, b.boot, back) : legs(base, b.leg, b.boot, step);
      if (back) { under(); arms(1); arms(-1); b.torso(g, o); b.over(g); if (b.cape) { cape(g, b.cape, step, sit); mantle(g, b.cape, { v: .05 }); } }
      else { if (b.cape) cape(g, b.cape, step, sit); if (sit) { b.torso(g, { ...o, step }); under(); } else { under(); } arms(1); if (!sit) b.torso(g, { ...o, step }); arms(-1); b.over(g); }
      h.draw(g, o);
    }, 1, .7), 1.22, 1.18);
  }
  // the tucked ball of the tumble
  const ball = (head, body) => {
    const b = BODY[body] || BODY.none, h = HEAD[head] || HEAD.none;
    return brighten(clay(25, 25, g => { g.blob(b.cape || b.leg, 12.5, 12.5, 10.5, 10.5, { rag: .1 }); g.blob(b.sleeve, 9.6, 11.6, 6.4, 5.6, { rag: .1 }); g.blob(b.leg, 13, 18.4, 7, 3.8, { rag: 0 }); g.blob(h.m, 14, 5.6, 6, 4.6, { rag: 0, v: .05 }); g.blob(W.skin, 18.6, 8.6, 2.2, 2.4, { rag: 0, v: .1 }); g.blob(b.boot, 5, 18, 3, 2.8, { rag: 0 }); g.line('#140d0a', [[6, 14.6], [17, 15.4]]); }, 0, .7), 1.22, 1.18);
  };
  return { figure, ball, heads: Object.fromEntries(Object.entries(HEAD).map(([k, v]) => [k, v.m])),
    bodies: Object.fromEntries(Object.entries(BODY).map(([k, v]) => [k, { body: tones(v.sleeve), legs: tones(v.leg) }])) };
})();

const HEADS = HERO.heads, BODIES = HERO.bodies; // the keys the other player may send, and the tones of sleeves and dust
// what someone looks like: [head, body]. The other player only sends these two keys.
const worn = (it, looks) => { const key = it ? artKey(it) : 'none'; return looks[key] ? key : 'none'; };
const lookOf = p => p.look || [worn(p.equip.helmet, HEADS), worn(p.equip.chest, BODIES)];
// where his hands and shoulders are, in game units from the feet: everything held is placed by these
const HOLD = { x: 12, y: 19, shoulderX: 10.5, shoulderY: 34 };

// step: 0 feet together, 1 and 2 the long steps; shut: a blink; arm: the side that holds something (-1 left,
// 1 right), which does not swing; gone: that arm is drawn apart, over the weapon
const heroSprite = ([head, body], back, step = 0, shut = false, arm = 0, gone = false) =>
  sprite(`hero:${head}:${body}:${back}:${step}:${shut}:${arm}:${gone}`, () => HERO.figure(head, body, { back, step, shut, still: arm, skip: gone ? arm : 0 }));
// sitting on a log, legs towards the fire; the arm at the warmth is drawn apart
const sitSprite = ([head, body], back, shut) => sprite(`sit:${head}:${body}:${back}:${shut}`, () => HERO.figure(head, body, { back, shut, sit: true, skip: back || shut ? 0 : 1 }));
// the ball of the tumble, in eight turns
const rollSprite = ([head, body], step) => sprite(`roll:${head}:${body}:${step}`, () => { const b = HERO.ball(head, body); return rotated(b, step * Math.PI / 4, b.width / 2, b.height / 2); });
