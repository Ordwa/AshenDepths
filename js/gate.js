'use strict';
// The dungeon entrance: a stone gate seen in the same isometric view as the floor, set in the
// upper right of the camp, with doors that swing open when the hero walks in.

// where it stands: the front face runs from (x, y) along the x axis, the rock goes back from it
const GATE = { x: 13, y: 7, w: 4, depth: 2, door: 15 };
const ENTER = { open: .7, walk: 1.5 };

function gateSprite(open, flame) {
  return sprite(`gate|${open}|${flame}`, () => paint(84, 88, g => {
    // u runs along the face (to the right and down), v is the height
    const P = (u, v) => [5 + u, 60 + u / 2 - v];
    const D = (u, v, d) => [5 + u + d, 60 + u / 2 - v - d / 2]; // d: towards the back
    const face = (color, pts) => g.p(color, pts.map(([u, v]) => P(u, v)));
    const line = (color, a, b, w) => g.l(color, [P(...a), P(...b)], w);
    // rock behind and above
    g.p('#3b3844', [D(-2, 30, 18), D(8, 52, 20), D(24, 60, 16), D(40, 52, 20), D(50, 34, 20), D(50, 0, 20), D(48, 0, 0), D(48, 40, 0), D(0, 40, 0)]);
    g.p('#55515f', [D(0, 42, 0), D(8, 50, 16), D(22, 56, 14), D(18, 44, 2)]);
    // right flank and top of the masonry
    g.p('#4e4a57', [P(48, 0), D(48, 0, 16), D(48, 40, 16), P(48, 40)]);
    g.p('#a29cab', [P(0, 42), P(48, 42), D(48, 42, 14), D(0, 42, 14)]);
    face('#77727f', [[0, 0], [48, 0], [48, 42], [0, 42]]);
    for (let v = 7; v < 42; v += 7) line('#5c5866', [0, v], [48, v]);
    for (let v = 0, i = 0; v < 42; v += 7, i++) for (let u = 4 + i % 2 * 5; u < 48; u += 10) line('#5c5866', [u, v], [u, v + 7]);
    // arch
    const arch = (r, spring, color) => { const pts = [[24 - r, 0]]; for (let a = 0; a <= 8; a++) pts.push([24 - Math.cos(a / 8 * Math.PI) * r, spring + Math.sin(a / 8 * Math.PI) * r]); pts.push([24 + r, 0]); face(color, pts); };
    arch(17, 18, '#a29cab'); arch(13, 18, '#120b10');
    if (open > 0) { face(open > 1 ? '#5a2c12' : '#3a1c0e', [[18, 0], [30, 0], [30, 16], [24, 22], [18, 16]]); line('#ff9a3c', [24, 1], [24, 4], 3); }
    // the two leaves, hinged at the sides: they narrow as they swing inwards
    const leaf = 13 * [1, .72, .4, .18][open], top = u => 18 + Math.sqrt(Math.max(0, 169 - (u - 24) ** 2)) - .5;
    for (const side of [-1, 1]) {
      const hinge = 24 + side * 13;
      for (let k = 0; k < leaf; k++) { const u = hinge - side * (k + .5); line(k % 4 === 3 ? '#4a2c17' : side < 0 ? '#7a4e2c' : '#64401f', [u, 0], [u, top(u)]); }
      for (const v of [7, 19]) line('#3a3940', [hinge, v], [hinge - side * leaf, v], 2);
      if (!open) line('#d8b45a', [24 + side * 2, 13], [24 + side * 2, 15], 2);
    }
    // keystone skull
    const [kx, ky] = P(24, 35); g.e('#d8d0b4', kx, ky, 4, 3); g.r('#d8d0b4', kx - 2, ky + 2, 5, 3); g.r('#1a0e08', kx - 2, ky - 1, 2, 2); g.r('#1a0e08', kx + 1, ky - 1, 2, 2);
    // battlements
    for (let u = 0; u < 46; u += 12) { face('#77727f', [[u, 42], [u + 6, 42], [u + 6, 48], [u, 48]]); g.p('#b4aebd', [P(u, 48), P(u + 6, 48), D(u + 6, 48, 6), D(u, 48, 6)]); }
    // torches
    for (const [i, u] of [4, 44].entries()) {
      const [x, y] = P(u, 22), f = (flame + i) % 3;
      g.r('#5a3a20', x - 1, y, 2, 9); g.r('#3a3940', x - 2, y - 1, 4, 2);
      g.e('#ff7a1a', x, y - 5 - f % 2, 2, 4); g.e('#ffd24a', x, y - 4, 1, 2); g.r('#ff7a1a', x, y - 12 + f, 1, 2);
    }
  }));
}

// how far the doors are open (0..3) while the hero is going in
function gateOpening() {
  const tr = G.trans;
  return tr && tr.from && tr.gate.to === 'entrance' && !tr.done ? Math.min(3, Math.floor(tr.t / ENTER.open * 4)) : 0;
}

function drawGate(o) {
  const [ax, ay] = scr(GATE.x, GATE.y), img = gateSprite(gateOpening(), Math.floor(G.t * 8) % 3);
  // warm light spilling out in front
  const [dx, dy] = scr(GATE.door, GATE.y + .7);
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(120,56,8,${gateOpening() ? .3 : .12})`;
  for (const k of [1, .6]) { groundEllipse(GATE.door, GATE.y + .7, 2.2 * k); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over';
  // the sprite's face starts at pixel (6, 61) of the outlined image
  blitScenery(img, ax - 6 * U + img.width * U / 2, ay - 61 * U + img.height * U, GATE.x + GATE.y);
  // steps
  ctx.fillStyle = '#6f6a78';
  for (let i = 0; i < 2; i++) {
    const y = GATE.y + .1 + i * .35, pts = [[GATE.door - .9, y], [GATE.door + .9, y], [GATE.door + .9, y + .2], [GATE.door - .9, y + .2]].map(q => scr(...q));
    ctx.beginPath(); pts.forEach(([x, py], k) => ctx[k ? 'lineTo' : 'moveTo'](x, py)); ctx.fill();
  }
  const [lx, ly] = scr(GATE.door, GATE.y);
  if (!(G.trans && G.trans.from)) say(o.label, lx, ly - 170, '#ffe2a8', '13px Georgia');
}

// The walk through the doors, before the dark closes. Returns true while it lasts.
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
