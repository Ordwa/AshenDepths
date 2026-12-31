'use strict';
// The dungeon entrance: the mouth of a cave in a mound of rock, seen in the same isometric view
// as the floor, in the upper right of the camp. The hero walks into the dark of it.

// where it stands: the front face runs from (x, y) along the x axis, the rock goes back from it
const GATE = { x: 13, y: 7, w: 4, depth: 2, door: 15 };
const ENTER = { walk: 1.5 };

function gateSprite(flame) {
  return sprite(`cave|${flame}`, () => paint(84, 88, g => {
    // u runs along the face (to the right and down), v is the height
    const P = (u, v) => [5 + u, 60 + u / 2 - v];
    const face = (color, pts) => g.p(color, pts.map(([u, v]) => P(u, v)));
    // a mound of bare rock, in shades from the lit left to the dark right
    g.p('#3b3844', [[1, 52], [3, 34], [9, 22], [16, 24], [26, 8], [38, 4], [47, 14], [57, 12], [68, 30], [78, 46], [82, 66], [80, 80], [53, 84], [5, 62]]);
    g.p('#55515f', [[3, 40], [9, 22], [16, 24], [26, 8], [38, 4], [34, 20], [22, 30], [16, 46], [8, 52]]);
    g.p('#77727f', [[9, 22], [16, 24], [12, 36], [5, 42]]); g.p('#77727f', [[26, 8], [38, 4], [34, 20], [24, 24]]);
    g.p('#4e4a57', [[38, 4], [47, 14], [57, 12], [68, 30], [56, 34], [44, 24], [34, 20]]);
    g.p('#2e2b36', [[68, 30], [78, 46], [82, 66], [80, 80], [66, 82], [70, 58], [56, 34]]);
    g.p('#66616f', [[47, 14], [57, 12], [62, 22], [50, 22]]);
    // the mouth: ragged, wider at the floor
    const mouth = [[8, 0], [9, 12], [13, 18], [12, 24], [18, 29], [23, 34], [29, 30], [35, 31], [37, 23], [41, 18], [39, 9], [42, 0]];
    face('#8d8894', mouth.map(([u, v]) => [24 + (u - 24) * 1.14, v * 1.12]));
    face('#4a4652', mouth.map(([u, v]) => [24 + (u - 24) * 1.06, v * 1.05]));
    face('#1d1418', mouth);
    face('#0b070b', [[13, 0], [14, 14], [20, 23], [28, 24], [34, 19], [36, 8], [37, 0]]);
    // teeth of stone from the roof and from the floor
    for (const [u, top, len] of [[14, 22, 7], [19, 29, 10], [24, 32, 5], [30, 30, 11], [35, 27, 6]]) { face('#66616f', [[u - 2, top], [u + 2, top], [u, top - len]]); face('#8d8894', [[u - 2, top], [u, top], [u, top - len]]); }
    for (const [u, len] of [[11, 6], [38, 8]]) face('#55515f', [[u - 2, 0], [u + 2, 0], [u, len]]);
    // cracks and moss
    for (const pts of [[[20, 18], [24, 26], [21, 32]], [[60, 40], [66, 52], [63, 62]], [[10, 34], [14, 44]]]) g.l('#2e2b36', pts);
    for (const [x, y] of [[28, 8], [33, 6], [11, 24], [55, 13], [72, 40]]) { g.e('#45602f', x, y, 4, 2); g.e('#74ac52', x - 1, y - 1, 2, 1); }
    // boulders fallen at the sides
    for (const [x, y, r] of [[7, 62, 6], [15, 66, 3], [60, 84, 6], [74, 79, 7]]) { g.e('#4e4a57', x, y, r, r * .75); g.e('#77727f', x - 1, y - 2, r * .55, r * .35); }
    // a torch stuck in the rock on each side
    for (const [i, u] of [2, 47].entries()) {
      const [x, y] = P(u, 20), f = (flame + i) % 3;
      g.r('#5a3a20', x - 1, y, 2, 9); g.r('#3a3940', x - 2, y - 1, 4, 2);
      g.e('#ff7a1a', x, y - 5 - f % 2, 2, 4); g.e('#ffd24a', x, y - 4, 1, 2); g.r('#ff7a1a', x, y - 12 + f, 1, 2);
    }
  }));
}

function drawGate(o) {
  const [ax, ay] = scr(GATE.x, GATE.y), img = gateSprite(Math.floor(G.t * 8) % 3);
  const entering = !!(G.trans && G.trans.from && G.trans.gate.to === 'entrance');
  // warm light on the ground before the mouth
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(120,56,8,${entering ? .24 : .12})`;
  for (const k of [1, .6]) { groundEllipse(GATE.door, GATE.y + .7, 2.2 * k); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over';
  // the sprite's face starts at pixel (6, 61) of the outlined image
  blitScenery(img, ax - 6 * U + img.width * U / 2, ay - 61 * U + img.height * U, GATE.x + GATE.y);
  // pebbles on the trodden path
  ctx.fillStyle = '#6f6a78';
  for (const [dx, dy, r] of [[-.8, .15, .14], [-.35, .55, .09], [.7, .25, .12], [.95, .7, .08], [.15, .9, .07]]) { groundEllipse(GATE.door + dx, GATE.y + dy, r); ctx.fill(); }
  const [lx, ly] = scr(GATE.door, GATE.y);
  if (!entering) say(o.label, lx, ly - 176, '#ffe2a8', '13px Georgia');
}

// The walk into the cave, before the dark closes. Returns true while it lasts.
function stepGateWalk(tr) {
  const p = G.p, door = { x: GATE.door, y: GATE.y + .9 }, inside = { x: GATE.door, y: GATE.y - .35 };
  if (tr.t >= ENTER.walk) return false;
  const k = clamp((tr.t - .2) / .5, 0, 1), k2 = clamp((tr.t - .7) / (ENTER.walk - .7), 0, 1);
  const x = tr.from.x + (door.x - tr.from.x) * k + (inside.x - door.x) * k2;
  const y = tr.from.y + (door.y - tr.from.y) * k + (inside.y - door.y) * k2;
  if (Math.hypot(x - p.x, y - p.y) > .001) p.face = Math.atan2(y - p.y, x - p.x);
  p.x = x; p.y = y;
  tr.fade = 1 - clamp((k2 - .45) / .55, 0, 1);
  return true;
}
