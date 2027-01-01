'use strict';
// The two places of the camp one keeps going back to: Mirel's stall and the storehouse.

// drawing helpers on the floor's own grid: u runs down to the right, v down to the left, h is height
const isoKit = (g, cx, cy) => {
  const at = (u, v, h = 0) => [cx + (u - v) * 12, cy + (u + v) * 6 - h];
  const quad = (color, pts) => g.p(color, pts.map(q => at(...q)));
  const line = (color, a, b, w) => g.l(color, [at(...a), at(...b)], w);
  const box = (u0, v0, u1, v1, h0, h1, top, left, right) => {
    quad(left, [[u0, v1, h0], [u1, v1, h0], [u1, v1, h1], [u0, v1, h1]]);
    quad(right, [[u1, v0, h0], [u1, v1, h0], [u1, v1, h1], [u1, v0, h1]]);
    quad(top, [[u0, v0, h1], [u1, v0, h1], [u1, v1, h1], [u0, v1, h1]]);
  };
  const barrel = (u, v, h = 0) => { const [x, y] = at(u, v, h); g.r('#6b4422', x - 5, y - 11, 10, 11); g.r('#8a5a30', x - 4, y - 11, 5, 11); g.r('#4a4650', x - 5, y - 9, 10, 1); g.r('#4a4650', x - 5, y - 3, 10, 1); g.e('#a8754a', x, y - 11, 5, 2); g.e('#6b4422', x, y - 11, 3, 1); };
  const sack = (u, v, color = '#b39566') => { const [x, y] = at(u, v); g.e(color, x, y - 4, 5, 5); g.e('#8a6f46', x + 2, y - 3, 3, 3); g.r('#5a4326', x - 2, y - 11, 4, 3); g.r('#d8c292', x - 3, y - 6, 2, 2); };
  return { at, quad, line, box, barrel, sack };
};
const bottleAt = (g, [x, y], body, shine) => { g.r(body, x - 2, y - 5, 5, 5); g.r(body, x - 1, y - 7, 3, 2); g.r('#8a6a3a', x - 1, y - 8, 3, 1); g.r(shine, x - 1, y - 4, 1, 2); };

// Mirel behind a counter, under a striped awning
PROPS.merchant = f => paint(84, 86, g => {
  const { at, quad, line, box, barrel, sack } = isoKit(g, 42, 64);
  // a rug before the counter
  quad('#6a1f2a', [[-1.2, .9], [1.3, .9], [1.3, 2], [-1.2, 2]]); quad('#a8342e', [[-1, 1.05], [1.1, 1.05], [1.1, 1.85], [-1, 1.85]]); quad('#e0b866', [[-.2, 1.25], [.25, 1.45], [-.2, 1.65], [-.65, 1.45]]);
  // the far posts and a back shelf with jars
  for (const u of [-1.35, 1.35]) line('#4a2c17', [u, -.85, 0], [u, -.85, 44], 3);
  box(-1.3, -.95, 1.3, -.7, 20, 22, '#8a5a30', '#6b4422', '#4f311a');
  for (const [u, c, s] of [[-.95, '#3f7fe0', '#9accff'], [-.55, '#77c24a', '#e4ff9a'], [.7, '#9a5cff', '#d8c0ff'], [1.05, '#d8453a', '#ff9a8a']]) bottleAt(g, at(u, -.82, 22), c, s);
  // the merchant: hood, face, cloak, the jewel at the neck
  const [mx, my] = at(0, -.25, 0);
  g.p('#5b3f9c', [[mx - 11, my - 4], [mx - 7, my - 22], [mx + 7, my - 22], [mx + 11, my - 4]]); g.p('#432e78', [[mx - 11, my - 4], [mx - 7, my - 22], [mx - 4, my - 4]]);
  g.e('#6a4ab0', mx, my - 27, 7, 7); g.r('#24142e', mx - 4, my - 30, 8, 8); g.r('#f2c29a', mx - 3, my - 29, 6, 7); g.r('#241418', mx - 2, my - 27); g.r('#241418', mx + 2, my - 27); g.r('#a85040', mx - 1, my - 24, 3, 1);
  g.p('#6a4ab0', [[mx - 6, my - 30], [mx, my - 38], [mx + 6, my - 30], [mx + 4, my - 30], [mx, my - 33], [mx - 4, my - 30]]);
  g.l('#e8c050', [[mx - 4, my - 20], [mx, my - 16], [mx + 4, my - 20]]); g.r('#48d8c0', mx - 1, my - 16, 3, 2);
  // the counter, with its planks and a cloth hanging in front
  box(-1.3, .15, 1.3, .8, 0, 13, '#b9854a', '#8a5a30', '#6b4422');
  for (const u of [-.85, -.4, .05, .5, .95]) line('#5a3820', [u, .8, 1], [u, .8, 11]);
  box(-1.38, .1, 1.38, .88, 13, 15, '#d9a864', '#a8743c', '#7a5030');
  quad('#5b3f9c', [[-.55, .88, 14], [.55, .88, 14], [.55, .88, 5], [0, .88, 2], [-.55, .88, 5]]); quad('#e8c050', [[-.12, .89, 10], [.12, .89, 10], [.12, .89, 7], [-.12, .89, 7]]);
  // what is for sale
  bottleAt(g, at(-1.05, .45, 15), '#d8453a', '#ff9a8a'); bottleAt(g, at(-.75, .55, 15), '#3f7fe0', '#9accff'); bottleAt(g, at(-.45, .4, 15), '#9a5cff', '#d8c0ff');
  const [cx, cy] = at(.75, .5, 15); for (const [dx, dy] of [[-4, 0], [0, -1], [4, 0], [-2, -2], [2, -2], [0, -4]]) { g.r('#f2c230', cx + dx, cy + dy - 1, 3, 2); g.r('#fff2b0', cx + dx, cy + dy - 1); }
  box(.15, .3, .5, .65, 15, 18, '#f3e8c9', '#d8c292', '#b8a070'); line('#c8362a', [.15, .65, 17], [.5, .65, 17]);
  // the near posts and the awning, striped and scalloped
  for (const u of [-1.35, 1.35]) line('#5a3820', [u, .95, 0], [u, .95, 40], 3);
  const roof = (u, v) => [u, v, 50 - (v + 1) * 5];
  for (let i = 0; i < 8; i++) {
    const a = -1.6 + i * .4, b = a + .4, color = i % 2 ? '#efe2c0' : '#7a4fb0', shade = i % 2 ? '#c9ba94' : '#5b3a8a';
    quad(color, [roof(a, -1.05), roof(b, -1.05), roof(b, 1.15), roof(a, 1.15)]);
    const [x0, y0] = at(...roof(a, 1.15)), [x1, y1] = at(...roof(b, 1.15)); g.p(shade, [[x0, y0], [x1, y1], [x1, y1 + 3], [(x0 + x1) / 2, (y0 + y1) / 2 + 7], [x0, y0 + 3]]);
  }
  line('#3a2416', roof(-1.6, -1.05), roof(1.6, -1.05), 2);
  // a lantern swinging at the corner
  const [lx, ly] = at(1.55, 1.15, 36), sway = f ? 1 : 0;
  g.l('#2a1c14', [[lx, ly], [lx + sway, ly + 5]]); g.r('#3a2616', lx - 2 + sway, ly + 5, 6, 8); g.r('#ffd34a', lx - 1 + sway, ly + 6, 4, 6); g.r(f ? '#fff8d0' : '#ffe680', lx + sway, ly + 7, 2, 4);
  // sacks and a barrel at the sides
  barrel(1.85, .1); sack(-1.75, .75); sack(-1.5, 1.25, '#96784a');
});

// the storehouse: stone below, timber above, a banded double door with its lock
PROPS.hut = () => paint(92, 92, g => {
  const { at, quad, line, box, barrel, sack } = isoKit(g, 46, 66);
  const U0 = -1.25, U1 = 1.05, V = .95;
  // walls: a stone course, then planks between beams
  quad('#8a6a42', [[U0, V, 0], [U1, V, 0], [U1, V, 28], [U0, V, 28]]); quad('#6b4e30', [[U1, -V, 0], [U1, V, 0], [U1, V, 28], [U1, -V, 28]]);
  quad('#77727f', [[U0, V, 0], [U1, V, 0], [U1, V, 7], [U0, V, 7]]); quad('#55515f', [[U1, -V, 0], [U1, V, 0], [U1, V, 7], [U1, -V, 7]]);
  for (const h of [11, 15, 19, 23]) { line('#6b4e30', [U0, V, h], [U1, V, h]); line('#54391f', [U1, -V, h], [U1, V, h]); }
  for (let u = U0 + .25; u < U1; u += .5) line('#55515f', [u, V, 1], [u, V, 6]);
  for (const [a, b] of [[[U0, V, 0], [U0, V, 28]], [[U1, V, 0], [U1, V, 28]], [[U1, -V, 0], [U1, -V, 28]], [[U0, V, 28], [U1, V, 28]], [[U1, V, 28], [U1, -V, 28]]]) line('#3a2416', a, b, 2);
  line('#3a2416', [U0, V, 8], [-.35, V, 27], 2); line('#3a2416', [-.35, V, 8], [U0, V, 27], 2); // braces
  // a small lit window
  quad('#3a2416', [[.15, V, 13], [.75, V, 13], [.75, V, 23], [.15, V, 23]]); quad('#ffc860', [[.22, V, 15], [.68, V, 15], [.68, V, 21], [.22, V, 21]]); line('#3a2416', [.45, V, 14], [.45, V, 22]);
  // the door, facing the camp
  quad('#2a1c14', [[U1, -.62, 0], [U1, .62, 0], [U1, .62, 22], [U1, 0, 26], [U1, -.62, 22]]);
  quad('#7a4e2c', [[U1, -.55, 1], [U1, -.02, 1], [U1, -.02, 23], [U1, -.55, 21]]); quad('#64401f', [[U1, .02, 1], [U1, .55, 1], [U1, .55, 21], [U1, .02, 23]]);
  for (const h of [6, 16]) { line('#8a8894', [U1, -.55, h], [U1, -.02, h], 2); line('#8a8894', [U1, .02, h], [U1, .55, h], 2); }
  const [kx, ky] = at(U1, 0, 11); g.r('#e8b42c', kx - 2, ky - 2, 5, 5); g.r('#3a2410', kx, ky, 1, 2); g.e('#a8720c', kx, ky - 3, 2, 2);
  // the gable and the roof of wooden shingles
  quad('#8a6a42', [[U1, -V, 28], [U1, V, 28], [U1, 0, 48]]); line('#3a2416', [U1, 0, 28], [U1, 0, 47], 2);
  const [wx, wy] = at(U1, 0, 36); g.e('#3a2416', wx, wy, 4, 4); g.e('#ffc860', wx, wy, 2, 2);
  const slope = (v, tones) => {
    const rows = 5;
    for (let i = 0; i < rows; i++) {
      const p = k => [v * (1.25 - k * 1.25), 25 + k * 25], [v0, h0] = p(i / rows), [v1, h1] = p((i + 1) / rows);
      quad(tones[i % 2], [[U0 - .25, v0, h0], [U1 + .3, v0, h0], [U1 + .3, v1, h1], [U0 - .25, v1, h1]]);
      line(tones[2], [U0 - .25, v0, h0], [U1 + .3, v0, h0]);
      for (let u = U0 - .1 + (i % 2) * .2; u < U1 + .25; u += .4) line(tones[2], [u, v0, h0], [u, v1, h1]);
    }
  };
  slope(-1, ['#6a3a2a', '#5a3022', '#3a1c14']); slope(1, ['#9a5236', '#86452c', '#54281a']);
  line('#3a1c14', [U0 - .25, 0, 50], [U1 + .3, 0, 50], 3);
  line('#c9a45c', [U1 + .3, 0, 50], [U1 + .3, 1.25, 25]); line('#c9a45c', [U1 + .3, 0, 50], [U1 + .3, -1.25, 25]);
  // goods stacked outside
  box(-1.75, .85, -1.25, 1.35, 0, 10, '#b9854a', '#8a5a30', '#6b4422'); box(-1.65, .9, -1.3, 1.25, 10, 17, '#a8754a', '#7a4e2c', '#5a3820'); line('#3a2416', [-1.75, 1.35, 0], [-1.25, 1.35, 10]);
  barrel(1.45, -1); barrel(1.6, -.55); sack(-.6, 1.4); barrel(1.35, 1.15);
  // a lantern by the door
  const [lx, ly] = at(U1, .82, 20); g.r('#3a2616', lx - 2, ly - 4, 6, 8); g.r('#ffd34a', lx - 1, ly - 3, 4, 6); g.r('#fff3b0', lx, ly - 2, 2, 3); g.r('#3a2616', lx, ly - 6, 2, 2);
});
