'use strict';
// What one sits on beside the fire: logs in the wood, and in every other place whatever lies there.
// All of them as long and as high as the logs, so the hero sits the same way.

const SEAT_H = 44;
const SEATS = {
  // blocks of ice with a pelt thrown over
  ice(g, { quad, line, box, at }, v) {
    for (const [a, b, h] of [[-1, -.32, 8], [-.3, .36, 9], [.38, 1, 8]]) { box(-.38, a, .38, b, 0, h, '#d4f2fa', '#7cbcd4', '#4c8cb0'); line('#ffffff', [-.38, a, h], [-.38, b, h]); line('#b4e4f2', [-.1, b, 1], [.1, b, h - 2]); line('#a0d8ea', [.38, a + .2, 2], [.38, a + .35, h - 1]); }
    const s = v ? .1 : -.45; quad('#4a3628', [[-.44, s - .36, 9], [.44, s - .36, 9], [.44, s + .5, 9], [-.44, s + .5, 9]]);
      quad('#8a6a4c', [[-.4, s - .3, 10], [.4, s - .3, 10], [.4, s + .4, 10], [-.4, s + .4, 10]]);
      quad('#6e5038', [[.42, s - .3, 10], [.42, s + .4, 10], [.42, s + .3, 3], [.42, s + .05, 5], [.42, s - .15, 2]]);
      for (let i = 0; i < 9; i++) { const [x, y] = at(-.3 + (i % 3) * .28, s - .2 + Math.floor(i / 3) * .24, 10); g.r('#b8987a', x, y, 2, 1); }
  },
  // three fat mushrooms in a row, flat enough to sit on
  swamp(g, { at }, v) {
    for (const [t, w, h] of v ? [[-.72, 8, 8], [0, 10, 9], [.74, 8, 7]] : [[-.74, 9, 8], [.02, 8, 7], [.72, 10, 9]]) { const [x, y] = at(0, t);
      g.p('#8a8060', [[x - 4, y - h + 2], [x + 4, y - h + 2], [x + 5, y + 2], [x - 5, y + 2]]); g.p('#d4caa4', [[x - 3, y - h + 2], [x + 1, y - h + 2], [x + 1, y + 1], [x - 4, y + 1]]);
      g.p('#4e2450', [[x - w, y - h + 1], [x - w + 3, y - h - 3], [x + w - 3, y - h - 3], [x + w, y - h + 1], [x + w - 4, y - h + 4], [x - w + 4, y - h + 4]]);
        g.p('#8c4892', [[x - w + 1, y - h], [x - w + 4, y - h - 3], [x + w - 4, y - h - 3], [x + w - 1, y - h], [x + w - 5, y - h + 2], [x - w + 5, y - h + 2]]);
        g.p('#b463c6', [[x - w + 3, y - h - 1], [x - w + 5, y - h - 3], [x + 2, y - h - 3], [x, y - h]]); g.r('#f0c8f4', x - 4, y - h - 2, 2, 1); g.r('#f0c8f4', x + 3, y - h - 1, 2, 1); }
    for (let i = 0; i < 8; i++) { const [x, y] = at(.3 - (i % 2) * .7, -1 + i * .28); g.r('#5c7a2c', x, y - 3, 1, 4); g.r('#94b048', x + 1, y - 1, 1, 2); }
  },
  // a slab that does not touch the ground (drawn hovering, see drawSeat)
  void(g, { box, line, at }, v) {
    box(-.38, -1, .38, 1, 3, 9, '#5c4690', '#3a2a68', '#2a1e50'); line('#8868c4', [-.38, -1, 9], [-.38, 1, 9]); line('#8868c4', [-.38, 1, 9], [.38, 1, 9]);
    for (const t of [-.7, 0, .7]) { line('#d8b8ff', [-.14, t, 9], [.14, t, 9]); line('#a878f0', [0, t - .12, 9], [0, t + .12, 9]); line('#a878f0', [.39, t - .08, 6], [.39, t + .1, 6]); }
    for (const [u, t, h] of [[0, -.6, 3], [.1, .1, 4], [0, .7, 2]]) { const [x, y] = at(u, t, 3); g.p('#1e1440', [[x - 4, y], [x + 4, y], [x, y + h]]); }
  },
  // long bones tied into a bench, a hide on top
  bones(g, { quad, line, at }, v) {
    for (const t of [-.72, .72]) { const [x, y] = at(0, t); g.r('#5c5038', x - 7, y - 5, 14, 7); g.r('#d8caa0', x - 6, y - 5, 12, 5); g.r('#fff8e0', x - 5, y - 5, 5, 2); g.r('#1c160e', x - 3, y - 3, 2, 2); g.r('#1c160e', x + 2, y - 3, 2, 2); }
    for (const [u, c] of [[-.3, '#f0e6c4'], [-.02, '#d8caa0'], [.28, '#b8a880']]) { line('#4e4430', [u, -1, 6], [u, 1, 6], 5); line(c, [u, -1, 7], [u, 1, 7], 3); for (const t of [-1, 1]) { const [x, y] = at(u, t, 7); g.r('#4e4430', x - 3, y - 3, 7, 6); g.r(c, x - 2, y - 2, 5, 4); } }
    const s = v ? -.35 : .1; quad('#5c4028', [[-.44, s - .3, 9], [.44, s - .3, 9], [.44, s + .34, 9], [-.44, s + .34, 9]]); quad('#94704a', [[-.38, s - .24, 9], [.38, s - .24, 9], [.38, s + .26, 9], [-.38, s + .26, 9]]); quad('#5c4028', [[.44, s - .3, 9], [.44, s + .34, 9], [.44, s + .1, 3]]);
  },
  // an iron beam on two courses of brick
  forge(g, { box, line, at }, v) {
    for (const t of [-.72, .72]) { box(-.34, t - .2, .34, t + .2, 0, 5, '#a05a40', '#84442e', '#5e2e20'); line('#3a1c14', [-.34, t + .2, 2], [.34, t + .2, 2]); line('#3a1c14', [.34, t - .2, 2], [.34, t + .2, 2]); }
    box(-.4, -1, .4, 1, 5, 9, '#74727e', '#4e4a54', '#38343e'); line('#a8a6b4', [-.4, -1, 9], [-.4, 1, 9]); line('#a8a6b4', [-.4, 1, 9], [.4, 1, 9]); line('#201e26', [.4, -1, 7], [.4, 1, 7]);
    for (const t of [-.8, -.4, 0, .4, .8]) for (const u of [-.26, .24]) { const [x, y] = at(u, t, 9); g.r('#201e26', x, y, 2, 2); g.r('#c4c2d0', x, y, 1, 1); } const [x, y] = at(.4, v ? .55 : -.5, 7); g.r('#d8581c', x - 1, y - 1, 2, 3); g.r('#ffb04a', x, y, 1, 1);
  },
  // an old pillory laid flat, chains and all
  blood(g, { box, line, at, quad }, v) {
    for (const t of [-.75, .75]) box(-.32, t - .16, .32, t + .16, 0, 5, '#5c4a4c', '#443438', '#2e2226');
    box(-.38, -1, .38, 1, 5, 9, '#8a5038', '#663626', '#48241a'); line('#3a1a14', [0, -1, 9], [0, 1, 9]); line('#b07454', [-.38, -1, 9], [-.38, 1, 9]);
    for (const t of [-.55, 0, .55]) quad('#1c0c0a', [[-.16, t - .1, 9], [.16, t - .1, 9], [.16, t + .1, 9], [-.16, t + .1, 9]]); for (const t of [-.85, .85]) { line('#8a7470', [-.38, t, 9], [.38, t, 9], 2); line('#5c484a', [.38, t, 9], [.38, t, 5], 2); }
    const [x, y] = at(.42, v ? .3 : -.35, 8); for (let i = 0; i < 6; i++) { g.r(i % 2 ? '#a89088' : '#6c5a58', x + (i > 3 ? i - 3 : 0) * 2, y + i * 2, 2, 2); }
  },
  // cooled lava, still burning in the cracks
  lava(g, { box, line, at }, v) {
    for (const [a, b, h, w] of [[-1, -.4, 8, .36], [-.42, .3, 9, .4], [.28, 1, 8, .37]]) { box(-w, a, w, b, 0, h, '#5e444a', '#3c2a2e', '#281a1e'); line('#86646a', [-w, a, h], [-w, b, h]); }
    for (const pts of [[[-.1, -.95, 8], [.1, -.6, 8], [-.05, -.35, 9], [.15, .0, 9]], [[.15, .0, 9], [.4, .1, 9], [.4, .15, 2]],
        [[.0, .45, 9], [-.15, .7, 9], [.05, 1, 8], [.05, 1, 1]]]) for (let i = 1; i < pts.length; i++) { line('#a8381c', pts[i - 1], pts[i], 2); line('#ffb444', pts[i - 1], pts[i]); }
  },
  // a fallen column, its copper bands still on
  storm(g, { box, line, at }, v) {
    for (const t of [-.7, .7]) box(-.28, t - .18, .28, t + .18, 0, 3, '#5a6880', '#3e4a62', '#2a3448');
    box(-.38, -1, .38, 1, 3, 9, '#8a9ab4', '#5e6c86', '#424e66'); line('#b8c8e0', [-.38, -1, 9], [-.38, 1, 9]); line('#b8c8e0', [-.38, 1, 9], [.38, 1, 9]); for (const u of [-.13, .13]) line('#6c7a94', [u, -1, 9], [u, 1, 9]);
    for (const t of [-.62, .62]) { line('#c89a50', [-.38, t, 9], [.38, t, 9], 2); line('#8a6430', [.38, t, 9], [.38, t, 4], 2); } const [x, y] = at(.1, v ? -.1 : .15, 9); g.l('#33405a', [[x - 5, y - 2], [x, y], [x + 3, y + 3]]); g.r('#ffe95c', at(.38, 0, 6)[0], at(.38, 0, 6)[1], 1, 2);
  },
};
const seatSprite = (look, v) => sprite(`look:seat:${look}:${v}`, () => WILD.aged(paint(44, SEAT_H, g => SEATS[look](g, isoKit(g, 22, SEAT_H - 14), v)), { cool: .12, grain: .7 }));
function drawSeat(d, look, sx, sy) {
  const float = look === 'void' ? Math.round(Math.sin(G.t * 1.3 + d.x) * 1.4) : 0;
  blit(seatSprite(look, d.x > CAMP.fire.x ? 1 : 0), sx, sy + float * U, { lift: 14 });
}
