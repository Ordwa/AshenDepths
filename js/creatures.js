'use strict';
// Monsters, as pixel sprites. They all look right; the renderer mirrors them. The drawings themselves are in beasts.js, fantasy.js and natives.js.

// ---------- Shading helpers: a colour is always [dark, middle, light], the light comes from the left ----------
const ball = (g, [d, m, l], x, y, rx, ry = rx) => { g.e(d, x, y, rx, ry); g.e(m, x - rx * .1, y - ry * .14, rx * .86, ry * .84); g.e(l, x - rx * .38, y - ry * .42, rx * .34, ry * .28); };
const limb = (g, [d, m, l], pts, w) => { g.l(d, pts, w); const s = pts.map(([x, y]) => [x - .5, y - .5]); if (w > 2) g.l(m, s, w - 1.5); if (w > 3) g.l(l, pts.map(([x, y]) => [x - w / 2 + 1, y - w / 2 + 1]), 1); };
// what a creature is doing. Poses: 0-1 breathing, 2-5 walking, 6 about to strike, 7 striking
const poseOf = n => ({ f: n < 2 ? n : 0, step: n > 1 && n < 6 ? [1, 0, 2, 0][n - 2] : 0, run: n > 1 && n < 6 ? n - 2 : -1, wind: n === 6, hit: n === 7 });

const MOB_PAD = {}; // rows kept free above a picture, for a raised wing or hammer
// filled by the files that draw them: beasts.js, fantasy.js, natives.js
const MOB_ART = {}, MOB_SIZE = {};
const TWO_SIDED = { raider: 1, archer: 1, cultist: 1, brute: 1 }; // these show their back when they walk away

// drawn by beasts.js: mobSprite(type, pose, back), and bossSprite(shape, frame) with frames 0-3 breathing, 4-7 attacking, 8-11 walking
let mobSprite, bossSprite;

// the picture of a monster or guardian at time t
function creatureImage(m, t, back) {
  const moving = m.hp === undefined ? false : stepping(m);
  if (m.rank === 'boss') return bossSprite(m.def.shape, Math.floor(t * (moving ? 6 : 4)) % 4 + (m.act || m.acting ? 4 : moving ? 8 : 0));
  if (hiding(m)) return prop('chest', false);
  // the blow lasts a moment after the wind-up ends
  if (m.wind > 0) m.struck = -1; else if (m.struck === -1) m.struck = G.t;
  const pose = m.wind > 0 ? 6 : m.lunge || (m.struck > 0 && G.t - m.struck < .22) ? 7 : moving ? 2 + Math.floor(t * (['skitter', 'hound', 'salamander', 'harpy', 'goblin', 'spider', 'imp', 'werewolf'].includes(m.type) ? 11 : 7)) % 4 : Math.floor(t * 2) % 2;
  return mobSprite(m.type, pose, back && !!TWO_SIDED[m.type]);
}

// Draws a monster or guardian with its feet on (sx, sy); returns its height in game units.
function drawCreature(m, sx, sy, t = G.t) {
  const c = Math.cos(m.face), s = Math.sin(m.face), left = c - s < 0, back = c + s < -.35; // as seen on screen
  let img = creatureImage(m, t + (m.id || 0) * .37, back);
  if (m.flash > 0) img = tinted(img, '#ffffff', .85);
  else if (m.freeze > 0) img = tinted(img, '#bfe9ff', .7);
  else img = afflicted(img, m);
  if (m.def.clear) ctx.globalAlpha = m.def.clear + Math.sin(t * 3) * .08;
  blit(img, sx, sy, { flip: left && !hiding(m), lift: 2 });
  ctx.globalAlpha = 1;
  if (suffering(m) === 'bolt') HURT.bolt(m, sx, sy, img.height * U * .8);
  return (img.height - (img.pad || 0) - 2) * U;
}
