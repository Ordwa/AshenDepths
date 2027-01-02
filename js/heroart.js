'use strict';
// The hero, and the kit every two-legged creature is built with: a big head on a small body, three
// tones for each colour with the light from the left, and two dots for eyes.

const HERO_PAL = { e: '#1c1018', s: '#e8ac80', S: '#b9744e', B: '#4a2c1c', b: '#7a4c30', m: '#e8eef8' };
const SKIN = ['#b9744e', '#e8ac80', '#f8cfa6'], HAIR3 = ['#3a2214', '#6a4024', '#96603a'], BOOT3 = ['#1e120c', '#4a2c1c', '#7a4c30'], EYE = '#1c1018';
const HAIR = HAIR3[1];

// Body box: 12 wide from X (an arm of 2, a chest of 8, an arm of 2), 16 tall from Y:
// head 0-7, chest 7-12, legs 12-16. o.step: 0 feet together, 1 and 2 the long steps.
function folkLegs(g, X, Y, o) {
  const [d, m, l] = o.legs, [bd, bm, bl] = o.boots || BOOT3;
  const leg = (x, far, up) => {
    g.r(far ? d : m, X + x, Y + 12, 3, 3 - up); if (!far) g.r(l, X + x, Y + 12, 1, 2);
    g.r(far ? bd : bm, X + x, Y + 14 - up, far ? 3 : 4, 2); if (!far) g.r(bl, X + x, Y + 14 - up, 3, 1);
  };
  if (o.step === 1) { leg(1, true, 1); leg(7, false, 0); }
  else if (o.step === 2) { leg(7, true, 0); leg(1, false, 1); }
  else { leg(6, false, 0); leg(2, false, 0); }
}
function folkChest(g, X, Y, o) {
  const [d, m, l] = o.body;
  g.r(m, X + 2, Y + 7, 8, 5); g.r(l, X + 2, Y + 7, 2, 4); g.r(d, X + 8, Y + 7, 2, 5);
  if (!o.back) { g.r(l, X + 4, Y + 7, 2, 1); g.r(d, X + 5, Y + 8, 1, 3); }
  if (o.belt !== null) { g.r(BOOT3[1], X + 2, Y + 11, 8, 1); g.r(o.trim || '#c89a44', X + (o.back ? 7 : 5), Y + 11, 2, 1); }
}
// the arms hang at the sides and swing against the legs; o.skip leaves one out: -1 left, 1 right, 2 both
function folkArms(g, X, Y, o) {
  const [d, m, l] = o.sleeve || o.body, skin = o.skin || SKIN;
  for (const s of [-1, 1]) {
    if (o.skip === s || o.skip === 2) continue;
    const x = X + (s < 0 ? 0 : 10), sw = s === o.still || !o.step ? 0 : (o.step === 1 ? -s : s);
    g.r(m, x, Y + 7, 2, 3); g.r(s < 0 ? l : d, s < 0 ? x : x + 1, Y + 7, 1, 3); g.r(skin[1], x + sw, Y + 10 - (sw ? 1 : 0), 2, 2);
  }
}
function folkHead(g, X, Y, o) {
  const skin = o.skin || SKIN, eye = o.eye || EYE;
  g.r(skin[1], X + 2, Y + 2, 8, 6); g.r(skin[2], X + 3, Y + 3, 3, 2); g.r(skin[0], X + 9, Y + 4, 1, 4); g.r(skin[0], X + 3, Y + 7, 6, 1);
  if (!o.back) for (const x of [4, 7]) g.r(o.shut ? skin[0] : eye, X + x, Y + (o.shut ? 5 : 4), 1, o.shut ? 1 : 2);
}

// ---------- What the hero can wear ----------
const PLATE3 = ['#4e5874', '#8c9ab8', '#d8e2f4'], HIDE3 = ['#4a2a16', '#8a5a30', '#bd8752'], ROBE3 = ['#3a2a66', '#6a4eb0', '#a48ae4'];
const mop = (g, back) => { // plain hair
  const [d, m, l] = HAIR3;
  g.r(m, 4, 1, 8, 2); g.r(m, 3, 2, 1, 3); g.r(m, 12, 2, 1, 2); g.r(m, 6, 0, 4, 1); g.r(l, 5, 1, 3, 1); g.r(d, 10, 1, 2, 2);
  if (back) { g.r(m, 4, 2, 8, 5); g.r(l, 5, 2, 2, 1); g.r(d, 9, 3, 3, 4); } else { g.r(m, 4, 2, 2, 1); g.r(d, 10, 2, 2, 1); }
};
const HEADS = {
  none: { pal: { H: HAIR }, draw: mop },
  helmet0: { pal: { H: PLATE3[1] }, draw: (g, back) => {
    const [d, m, l] = PLATE3, t = '#f0c850';
    g.r(m, 3, 1, 10, 2); g.r(m, 5, 0, 6, 1); g.r(l, 4, 1, 3, 1); g.r(d, 11, 1, 2, 2); g.r(t, 3, 2, 10, 1); g.r(t, 7, 0, 2, 3); g.r(m, 3, 3, 1, 4); g.r(d, 12, 3, 1, 4);
    if (back) { g.r(m, 3, 3, 9, 4); g.r(l, 4, 3, 2, 2); g.r(d, 9, 3, 4, 4); }
  } },
  helmet1: { pal: { H: HIDE3[1] }, draw: (g, back) => {
    const [d, m, l] = HIDE3;
    g.r(m, 4, 0, 8, 1); g.r(m, 3, 1, 10, 2); g.r(l, 4, 1, 3, 1); g.r(d, 4, 2, 8, 1); g.r(m, 2, 2, 2, 6); g.r(d, 12, 2, 2, 6);
    if (back) { g.r(m, 3, 2, 10, 6); g.r(l, 4, 2, 2, 2); g.r(d, 9, 3, 4, 5); }
  } },
  helmet2: { pal: { H: ROBE3[1] }, draw: (g, back) => {
    const [d, m, l] = ROBE3, t = '#f0d060';
    g.r(HAIR, 4, 1, 8, 1); g.r(m, 3, 1, 10, 2); g.r(l, 4, 1, 3, 1); g.r(t, 4, 2, 8, 1); g.r('#8fdcff', 7, 1, 2, 2); g.r('#e0f6ff', 7, 1); g.r(m, 2, 3, 2, 5); g.r(d, 12, 3, 2, 5);
    if (back) { g.r(m, 3, 3, 10, 5); g.r(l, 4, 3, 2, 2); g.r(d, 9, 3, 4, 5); }
  } },
  u_corona: { pal: { H: '#3f968c' }, draw: (g, back) => { // the drowned crown, with weed hanging from it
    mop(g, back);
    g.r('#3f968c', 3, 1, 10, 2); g.r('#1f5c58', 10, 1, 3, 2); g.r('#9ae0d0', 4, 2, 2, 1); for (const x of [3, 7, 11]) { g.r('#3f968c', x, 0, 2, 1); g.r('#9ae0d0', x, 0); }
    g.r('#647c38', 2, 3, 1, 4); g.r('#647c38', 3, 3, 1, 2); g.r('#465a24', 12, 3, 2, 3); g.r('#465a24', 13, 6, 1, 2);
  } },
  relic_ossan: { pal: { H: '#d8d0b4' }, draw: (g, back) => { // a crown of bones, a small skull at the front
    mop(g, back);
    g.r('#d8d0b4', 3, 1, 10, 2); g.r('#a89f84', 10, 1, 3, 2); g.r('#f7f2e0', 4, 1, 3, 1); for (const x of [3, 6, 9, 12]) g.r('#f7f2e0', x, 0);
    if (!back) { g.r('#f7f2e0', 6, 0, 4, 3); g.r(EYE, 7, 1); g.r(EYE, 9, 1); }
  } },
};
const BODIES = {
  none: { body: ['#5c5446', '#8a8070', '#b8ae98'], legs: ['#2e2838', '#4a4258', '#665c78'], trim: '#c89a44' },
  chest0: { body: PLATE3, legs: ['#33384c', '#565e78', '#7a84a0'], trim: '#f0c850', extra: (g, back) => { for (const [x, c] of [[1, PLATE3[2]], [12, PLATE3[1]]]) { g.r(c, x, 7, 3, 2); g.r('#f0c850', x, 9, 3, 1); } if (!back) { g.r('#f0c850', 7, 8, 2, 2); } } },
  chest1: { body: HIDE3, legs: ['#26301a', '#3e4e28', '#5a6e3a'], trim: '#e8b42c', extra: (g, back) => { if (back) { g.r('#647c38', 4, 7, 8, 1); g.r('#5a3820', 9, 7, 2, 4); } else { g.r('#7c9a48', 4, 7, 8, 1); g.r('#647c38', 9, 7, 3, 1); g.l('#4a2a16', [[5, 8], [10, 10]]); } } },
  chest2: { body: ROBE3, legs: ['#2c2450', '#44387a', '#5e50a0'], trim: '#f0d060', robe: true, extra: (g, back) => { if (!back) { g.r('#f0d060', 7, 8, 2, 3); g.r('#f0d060', 6, 7, 4, 1); } else g.r('#f0d060', 5, 7, 6, 1); } },
  u_fornace: { body: ['#2a2228', '#54464a', '#8a767a'], legs: ['#1c161a', '#2e262a', '#463a40'], trim: '#ff8a2a', extra: (g, back) => { for (const x of [1, 12]) g.r('#6a585c', x, 7, 3, 2); if (!back) { g.r('#ff8a2a', 6, 8, 4, 3); g.r('#ffd24a', 7, 8, 2, 2); } else g.r('#ff8a2a', 7, 8, 1, 3); } },
  relic_brina: { body: ['#2f86bd', '#79c8ee', '#eefaff'], legs: ['#143a5c', '#1d4f7a', '#3a78a8'], trim: '#ffffff',
      extra: (g, back) => { for (const [x, d] of [[1, -1], [12, 1]]) { g.r('#bfefff', x, 7, 3, 2); g.r('#ffffff', x + 1 + d, 6); }
          if (!back) { g.r('#ffffff', 7, 8, 2, 1); g.r('#eefaff', 7, 9, 1, 2); } } },
};
// c, C and T of the chosen clothes, for the tumble and the sleeves
for (const b of Object.values(BODIES)) b.pal = { c: b.body[0], C: b.body[1], L: b.body[2], T: b.trim };

// what someone looks like: [head, body]. The other player only sends these two keys.
const worn = (it, looks) => { const key = it ? artKey(it) : 'none'; return looks[key] ? key : 'none'; };
const lookOf = p => p.look || [worn(p.equip.helmet, HEADS), worn(p.equip.chest, BODIES)];

// step: 0 to 2 as above; shut: a blink; arm: the side that holds something (-1 left, 1 right), which
// does not swing; gone: that arm is drawn apart, over the weapon
function heroSprite([head, body], back, step = 0, shut = false, arm = 0, gone = false) {
  return sprite(`hero:${head}:${body}:${back}:${step}:${shut}:${arm}:${gone}`, () => paint(16, 16, g => {
    const b = BODIES[body] || BODIES.none, h = HEADS[head] || HEADS.none, o = { ...b, back, step, shut, still: arm, skip: gone ? arm : 0 };
    folkLegs(g, 2, 0, o); folkChest(g, 2, 0, o);
    if (b.robe) { const [d, m, l] = b.body, w = step === 1 ? 1 : 0, e = step === 2 ? 1 : 0; g.r(m, 4, 12, 8, 2); g.r(m, 3 - w, 13, 10 + w + e, 1); g.r(l, 4, 12, 2, 2); g.r(d, 9, 12, 3, 2); if (!back) g.r(b.trim, 7, 12, 2, 2); }
    folkArms(g, 2, 0, o); b.extra?.(g, back);
    folkHead(g, 2, 0, o); h.draw(g, back);
  }));
}
// sitting on a log, legs towards the fire
function sitSprite([head, body], back, shut) {
  return sprite(`sit:${head}:${body}:${back}:${shut}`, () => paint(16, 15, g => {
    const b = BODIES[body] || BODIES.none, h = HEADS[head] || HEADS.none, o = { ...b, back, shut, skip: back || shut ? 0 : 1 }, [ld, lm, ll] = b.legs;
    if (back) { g.r(lm, 4, 12, 8, 2); g.r(ld, 9, 12, 3, 2); g.r(BOOT3[1], 3, 13, 3, 2); g.r(BOOT3[1], 10, 13, 3, 2); }
    else { g.r(ld, 6, 12, 7, 2); g.r(BOOT3[0], 11, 13, 4, 2); g.r(lm, 4, 12, 7, 2); g.r(ll, 4, 12, 6, 1); g.r(BOOT3[1], 9, 13, 4, 2); g.r(BOOT3[2], 9, 13, 3, 1); }
    folkChest(g, 2, 0, o); folkArms(g, 2, 0, o); b.extra?.(g, back); folkHead(g, 2, 0, o); h.draw(g, back);
  }));
}
// the tucked ball of the tumble, in eight turns
function rollSprite([head, body], step) {
  return sprite(`roll:${head}:${body}:${step}`, () => {
    const { body: [d, m, l], legs, trim } = BODIES[body] || BODIES.none, hair = (HEADS[head] || HEADS.none).pal.H;
    const ball = paint(13, 13, g => { g.e(d, 6, 6, 6, 6); g.e(m, 5.5, 5.5, 5, 5); g.e(l, 3, 6, 1.5, 2); g.e(legs[1], 6, 10, 4, 2); g.e(hair, 6, 2.5, 4, 2.5); g.r(SKIN[1], 9, 4, 2, 3); g.r(EYE, 10, 5); g.r(BOOT3[1], 1, 8, 3, 3); g.r(trim, 3, 7, 6, 1); });
    return rotated(ball, step * Math.PI / 4, ball.width / 2, ball.height / 2);
  });
}
