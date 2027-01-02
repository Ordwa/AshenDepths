'use strict';
// The small kit of the people of the camp: a big head on a small body, three tones for each colour
// with the light from the left, and two dots for eyes. The hero himself is in hero.js.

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
