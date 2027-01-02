'use strict';
// The storehouse as each place would build it. Footprint and door never change, so it is always found
// with the same steps; walls, roof and what is stacked outside belong to the biome.

const HUTS = {
  // wall: what it is laid with. w: left and right side, then the joints. base: the stone course.
  // roof: far slope, near slope (light, dark, line). high: the ridge. gap: roof lifted off the walls
  ice: { wall: 'log', w: ['#7c5c48', '#5a4234', '#33241e'], base: ['#8cb4c8', '#5c88a4', '#38607c'], beam: '#2c2024', door: ['#1c1820', '#6c4c38', '#563a2c'], iron: '#a8d4e4',
    lit: ['#8fdcff', '#eafcff'], roof: [['#88b4cc', '#78a4c0', '#5484a4'], ['#f0fafe', '#dceef6', '#a4cce0']], ridge: '#ffffff', trim: '#c4e4f0', high: 56 },
  swamp: { wall: 'plank', w: ['#5e5a34', '#444426', '#2a2c18'], base: ['#3c4028', '#2c3020', '#1c2016'], beam: '#22200f', door: ['#14140c', '#5c4c2a', '#483a20'], iron: '#7a8a44',
      lit: ['#a8e04c', '#f0ffb0'], roof: [['#4c5424', '#40481e', '#282e12'], ['#8c8c3c', '#747830', '#484e1e']], ridge: '#3c4418', trim: '#a0a04c', high: 46, stilts: true },
  void: { wall: 'block', w: ['#3c2e68', '#2a2050', '#161032'], base: ['#2e2454', '#20183e', '#120c26'], beam: '#120c26', door: ['#080510', '#4a2490', '#381a70'], iron: '#a878f0',
      lit: ['#b884ff', '#f4e8ff'], roof: [['#3a2c6c', '#32265e', '#1a1238'], ['#7458b0', '#604698', '#382468']], ridge: '#a88ae0', trim: '#c8a8ff', high: 50, gap: 7 },
  bones: { wall: 'bone', w: ['#8e8060', '#6c6046', '#3e3626'], base: ['#5c523e', '#463e2e', '#2a251b'], beam: '#d8caa0', door: ['#1c160e', '#7a5c3c', '#64482e'], iron: '#d8caa0',
      lit: ['#ffc860', '#fff3b0'], roof: [['#5e4630', '#543e2a', '#36281a'], ['#9a7a54', '#866846', '#5c4630']], ridge: '#e8dcb8', trim: '#e8dcb8', high: 48 },
  forge: { wall: 'brick', w: ['#8a4a34', '#643424', '#341c16'], base: ['#4e4a54', '#38343e', '#201e26'], beam: '#26242c', door: ['#141216', '#4a4650', '#38343e'], iron: '#c89a5a',
      lit: ['#ff8a2a', '#ffe08a'], roof: [['#3c3a44', '#33313a', '#1e1c24'], ['#6a6872', '#5a5862', '#36343e']], ridge: '#8a8894', trim: '#8a8894', high: 44 },
  blood: { wall: 'bars', w: ['#3a1c1e', '#2a1416', '#14080a'], base: ['#4c3a3c', '#382a2c', '#1e1416'], beam: '#241416', door: ['#100608', '#5a3a30', '#462a24'], iron: '#a89088',
      lit: ['#e84838', '#ffc0a0'], roof: [['#4c1e1c', '#421a18', '#240e0e'], ['#8a3a30', '#743028', '#481c18']], ridge: '#3a2c2e', trim: '#8a7470', high: 46 },
  lava: { wall: 'block', w: ['#4a3034', '#342226', '#170e12'], base: ['#36242a', '#281a1e', '#120a0e'], beam: '#120a0e', door: ['#0c0608', '#6a3426', '#54281e'], iron: '#ff8a2a',
      lit: ['#ff8a1e', '#fff0a0'], roof: [['#2e1e22', '#281a1e', '#140c10'], ['#543840', '#462e34', '#281a1e']], ridge: '#1c1216', trim: '#7a5048', high: 40 },
  storm: { wall: 'block', w: ['#66748c', '#4a566e', '#28324a'], base: ['#4a566e', '#364058', '#1e2638'], beam: '#1c2438', door: ['#0e121e', '#5a4636', '#463628'], iron: '#ffe95c',
      lit: ['#ffe48a', '#fffbd8'], roof: [['#2c3c60', '#263454', '#161f36'], ['#4c6490', '#40567e', '#283858']], ridge: '#8ca0c4', trim: '#c89a50', high: 58 },
};
// what makes each one itself: k has the drawing tools, r the roof line at (u, v)
const HUT_MORE = {
  ice(g, k, r) { // icicles under the eaves, snow on everything, skis by the wall
    for (let u = -1.4; u < 1.35; u += .17) { const [x, y] = k.at(u, 1.25, 25), n = 2 + Math.floor(WILD.rnd(u * 50, 3) * 6); g.r('#e4f6fc', x, y, 2, 2); g.r('#a8dcec', x, y + 2, 1, n); }
    k.quad('#f4fcff', [[-1.8, .8, 17], [-1.25, .8, 17], [-1.25, 1.35, 17], [-1.8, 1.35, 17]]); for (const [u, v] of [[1.45, -1], [1.6, -.55]]) { const [x, y] = k.at(u, v, 11); g.r('#f4fcff', x - 5, y - 2, 10, 3); }
    k.line('#9a5236', [-.75, 1.15, 0], [-.85, 1, 27], 2); k.line('#9a5236', [-.55, 1.15, 0], [-.6, 1, 27], 2);
  },
  swamp(g, k, r) { // mushrooms have taken the roof, and vines the corner
    for (const [u, v, s] of [[-.9, .55, 2], [-.1, .8, 1], [.55, .35, 2], [.95, .9, 1]]) { const [x, y] = r(u, v); g.r('#cfc4a0', x - 1, y - 3 * s, 2, 3 * s);
        g.r('#7a3a78', x - 3 * s, y - 3 * s - 2, 6 * s, 3); g.r('#b463c6', x - 2 * s, y - 3 * s - 3, 4 * s, 2); g.r('#f0c8f4', x - s, y - 3 * s - 2, 1, 1); }
    for (let u = -1.4; u < 1.35; u += .22) { const [x, y] = k.at(u, 1.25, 25), n = 3 + Math.floor(WILD.rnd(u * 40, 7) * 11); for (let j = 0; j < n; j++) g.r(j % 3 ? '#5c6c2a' : '#98a848', x + (j > 6 ? 1 : 0), y + j, 1, 1); }
  },
  void(g, k, r) { // the roof does not touch the walls; what holds it up is between them
    for (const [u, v] of [[-1.15, .9], [.95, .9], [.95, -.85]]) { const [x, y] = k.at(u, v, 29); g.r('#f4e8ff', x, y - 7, 1, 8); g.r('#a878f0', x - 1, y - 5, 3, 3); }
    for (const [u, v, h] of [[1.5, -1, 21], [1.75, -.6, 13], [1.35, 1.2, 15], [-1.7, 1.3, 10]]) { const [x, y] = k.at(u, v);
        g.p('#3a1e78', [[x - 4, y], [x - 3, y - h * .7], [x, y - h], [x + 4, y - h * .6], [x + 4, y]]); g.p('#a878f0', [[x - 2, y - 1], [x - 2, y - h * .7], [x, y - h + 1], [x + 1, y - 1]]);
        g.r('#eedcff', x - 1, y - h * .7, 1, h * .5); }
    k.line('#d8b8ff', [-.5, .96, 10], [-.5, .96, 20]); k.line('#d8b8ff', [-.75, .96, 15], [-.25, .96, 15]); k.line('#d8b8ff', [-.75, .96, 15], [-.5, .96, 20]);
  },
  bones(g, k, r) { // ribs over the hides, a skull where others put a weathercock
    for (const u of [-1.2, -.6, 0, .6, 1.15]) { const a = r(u, 1.25), b = r(u, .75), c = r(u, .25); g.l('#8e8060', [[a[0], a[1] + 5], [b[0] + 1, b[1] - 2], [c[0] + 1, c[1] - 4]], 3); g.l('#f0e6c4', [[a[0], a[1] + 4], [b[0], b[1] - 3], [c[0], c[1] - 5]]); }
    const [x, y] = r(1.35, 0); g.r('#6e6248', x - 5, y - 8, 11, 8); g.r('#e8dcb8', x - 5, y - 9, 10, 7); g.r('#fffbe8', x - 4, y - 9, 5, 2); g.r('#1c160e', x - 3, y - 6, 3, 3); g.r('#1c160e', x + 2, y - 6, 2, 3); for (let i = 0; i < 4; i++) g.r('#e8dcb8', x - 3 + i * 2, y - 2, 1, 3);
    for (const [u, v] of [[1.5, -.9], [1.75, -.45]]) { const [a, b] = k.at(u, v); for (let i = 0; i < 4; i++) g.l(i % 2 ? '#d8caa0' : '#8e8060', [[a - 6, b - i * 3], [a + 6, b - 2 - i * 3]], 2); }
  },
  forge(g, k, r) { // a chimney of its own, and the day's ingots still warm
    const [x, y] = r(-.55, .35); g.r('#201e26', x - 6, y - 27, 12, 31); g.r('#4e4a54', x - 5, y - 26, 5, 29); g.r('#38343e', x, y - 26, 5, 29); g.r('#8a8894', x - 7, y - 29, 14, 3);
      for (const j of [6, 12, 18]) g.r('#201e26', x - 5, y - j, 10, 1); g.r('#ff8a2a', x - 4, y - 30, 8, 1); g.r('#ffe08a', x - 2, y - 30, 3, 1);
    for (const [u, v, h] of [[1.45, -1.05, 0], [1.45, -.6, 0], [1.45, -.82, 5]]) k.box(u, v, u + .55, v + .3, h, h + 4, '#ffb04a', '#d8581c', '#a83a14');
    for (let u = -1.1; u < 1; u += .42) { const [a, b] = r(u, 1.1); g.r('#b0aebc', a, b - 1, 1, 1); }
  },
  blood(g, k, r) { // spikes on the ridge and a cage hung from the gable
    for (let u = -1.3; u < 1.35; u += .38) { const [x, y] = r(u, 0); g.p('#1e1416', [[x - 3, y], [x, y - 13], [x + 3, y]]); g.l('#a89088', [[x - 1, y - 1], [x, y - 11]]); }
    const [x, y] = k.at(-1.55, 1.25, 30); g.l('#8a7470', [[x, y - 8], [x, y]]); g.r('#8a7470', x - 5, y, 11, 2); g.r('#4c3a3c', x - 5, y + 14, 11, 2);
      for (let i = 0; i < 4; i++) g.r(i % 2 ? '#8a7470' : '#5c484a', x - 5 + i * 3, y + 1, 1, 14); g.r('#e8dcb8', x - 2, y + 10, 4, 3); g.r('#1c160e', x - 1, y + 11, 1, 1);
  },
  lava(g, k, r) { // the mountain runs through it: seams in the stone, horns of basalt on the roof
    for (const pts of [[[-1.1, .96, 0], [-.95, .96, 9], [-1.05, .96, 16], [-.8, .96, 27]], [[.0, .96, 0], [-.1, .96, 8], [.05, .96, 12]],
        [[1.06, .75, 0], [1.06, .82, 12], [1.06, .72, 24]]]) for (let i = 1; i < pts.length; i++) { k.line('#a8381c', pts[i - 1], pts[i], 3); k.line('#ffb444', pts[i - 1], pts[i]); }
    for (const [u, v, h] of [[-1.2, .1, 16], [-.3, .25, 11], [1.1, .1, 19]]) { const [x, y] = r(u, v); g.p('#140c10', [[x - 5, y + 2], [x - 2, y - h], [x + 1, y - h + 3], [x + 5, y + 2]]); g.p('#6a464c', [[x - 3, y + 1], [x - 2, y - h + 3], [x, y + 1]]); }
    for (let i = 0; i < 5; i++) { const [x, y] = r(-.9 + i * .45, .55 + (i % 2) * .2); g.r('#e8591c', x, y, 3, 1); g.r('#ffb444', x + 1, y, 1, 1); }
  },
  storm(g, k, r) { // a rod for the lightning, a pennant to know where it comes from
    const [x, y] = r(-1.25, 0); g.r('#1c263e', x - 1, y - 27, 3, 28); g.r('#c89a50', x, y - 27, 1, 28); g.r('#ffe95c', x - 2, y - 30, 5, 3); g.r('#fffbd8', x, y - 34, 1, 5); g.r('#c89a50', x - 5, y - 17, 11, 1); g.r('#c89a50', x - 4, y - 21, 9, 1);
    const [a, b] = r(1.35, 0); g.r('#1c263e', a, b - 20, 2, 21); g.p('#a8342e', [[a + 2, b - 20], [a + 15, b - 17], [a + 10, b - 14], [a + 14, b - 10], [a + 2, b - 11]]); g.p('#d8584c', [[a + 2, b - 19], [a + 11, b - 17], [a + 2, b - 15]]);
  },
};

const HUT_H = 124;
const hutSprite = look => sprite('look:hut:' + look, () => WILD.aged(paint(104, HUT_H, g => {
  const o = HUTS[look], k = isoKit(g, 52, HUT_H - 26), { at, quad, line, box, barrel, sack } = k, U0 = -1.25, U1 = 1.05, V = .95, lift = o.gap || 0;
  const [wl, wr, joint] = o.w, left = (u0, u1, a, b, c) => quad(c, [[u0, V, a], [u1, V, a], [u1, V, b], [u0, V, b]]), right = (v0, v1, a, b, c) => quad(c, [[U1, v0, a], [U1, v1, a], [U1, v1, b], [U1, v0, b]]);
  if (o.stilts) for (const [u, v] of [[U0, V], [-.1, V], [U1, V], [U1, -V]]) line('#1c1a0c', [u, v, -5], [u, v, 6], 4);
  left(U0, U1, 0, 28, wl); right(-V, V, 0, 28, wr);
  // the walls, each material laid its own way
  if (o.wall === 'plank') { for (const h of [10, 14, 18, 22, 26]) { line(joint, [U0, V, h], [U1, V, h - 1]); line(joint, [U1, -V, h - 1], [U1, V, h]); } for (const u of [-.95, -.6, .0]) line(WILD.rnd(u * 9, 1) > .5 ? '#747044' : '#4c4a2a', [u, V, 9], [u, V, 27]); }
  if (o.wall === 'log') for (let h = 3; h < 28; h += 5) { line('#9a765c', [U0, V, h + 3], [U1, V, h + 3]); line(joint, [U0, V, h], [U1, V, h]); line('#745644', [U1, -V, h + 3], [U1, V, h + 3]);
      line(joint, [U1, -V, h], [U1, V, h]); for (const [u, v] of [[U0, V], [U1, V], [U1, -V]]) { const [x, y] = at(u, v, h + 2); g.r(joint, x - 3, y - 2, 6, 5); g.r('#b8906c', x - 2, y - 1, 4, 3);
        g.r('#7c5c48', x - 1, y, 2, 1); } }
  if (o.wall === 'brick' || o.wall === 'block') { const s = o.wall === 'brick' ? [4, .26] : [7, .52]; for (let h = 7, i = 0; h < 28; h += s[0], i++) {
    line(joint, [U0, V, h], [U1, V, h]); line(joint, [U1, -V, h], [U1, V, h]);
    for (let u = U0 + (i % 2) * s[1] / 2; u < U1; u += s[1]) { if (WILD.rnd(u * 20, h) > .6) left(u, Math.min(U1, u + s[1]), h + 1, Math.min(28, h + s[0]), WILD.rnd(h, u * 20) > .5 ? wr : paler(wl)); line(joint, [u, V, h], [u, V, Math.min(28, h + s[0])]); }
    for (let v = -V + (i % 2) * s[1] / 2; v < V; v += s[1]) line(joint, [U1, v, h], [U1, v, Math.min(28, h + s[0])]); } }
  if (o.wall === 'bone') { for (let u = U0 + .1; u < U1; u += .2) { line('#3e3626', [u + .08, V, 7], [u + .08, V, 28]); line('#c8ba94', [u, V, 7], [u, V, 27]); }
      for (let v = -V + .1; v < V; v += .22) line('#a8987a', [U1, v, 7], [U1, v, 27]); line('#8a5a30', [U0, V, 20], [U1, V, 20], 2); line('#64482e', [U1, -V, 20], [U1, V, 20], 2); }
  if (o.wall === 'bars') { left(U0, -.45, 9, 26, '#0e0608'); right(-V, -.68, 9, 26, '#0e0608'); for (let u = U0 + .08; u < -.42; u += .16) line('#8a7470', [u, V, 8], [u, V, 27]);
      left(-.4, U1, 8, 27, '#5a3a34'); for (const [u, h] of [[-.3, 10], [.9, 10], [-.3, 25], [.9, 25]]) { const [x, y] = at(u, V, h); g.r('#a89088', x, y, 1, 1); }
      line('#3a2226', [-.4, V, 18], [U1, V, 18]); for (const [u, h] of [[-.2, 20], [.0, 11]]) left(u, u + .22, h - 3, h + 4, '#7c3a28'); }
  // the course of stone at the foot
  left(U0, U1, 0, 7, o.base[0]); right(-V, V, 0, 7, o.base[1]); for (let u = U0 + .25; u < U1; u += .5) line(o.base[2], [u, V, 0], [u, V, 6]); line(o.base[2], [U0, V, 7], [U1, V, 7]); line(o.base[2], [U1, -V, 7], [U1, V, 7]);
  for (const [a, b] of [[[U0, V, 0], [U0, V, 28]], [[U1, V, 0], [U1, V, 28]], [[U1, -V, 0], [U1, -V, 28]], [[U0, V, 28], [U1, V, 28]], [[U1, V, 28], [U1, -V, 28]]]) if (o.wall !== 'log') line(o.beam, a, b, 2);
  // the window, with its own light inside
  left(.1, .8, 12, 24, o.beam); left(.2, .7, 14, 22, o.lit[0]); left(.2, .42, 17, 22, o.lit[1]); line(o.beam, [.45, V, 13], [.45, V, 23]);
  // the door, always there
  quad(o.door[0], [[U1, -.62, 0], [U1, .62, 0], [U1, .62, 22], [U1, 0, 26], [U1, -.62, 22]]);
  quad(o.door[1], [[U1, -.55, 1], [U1, -.02, 1], [U1, -.02, 23], [U1, -.55, 21]]); quad(o.door[2], [[U1, .02, 1], [U1, .55, 1], [U1, .55, 21], [U1, .02, 23]]);
  for (const h of [6, 16]) { line(o.iron, [U1, -.55, h], [U1, -.02, h], 2); line(o.iron, [U1, .02, h], [U1, .55, h], 2); }
  const [kx, ky] = at(U1, 0, 11); g.r('#e8b42c', kx - 2, ky - 2, 5, 5); g.r('#a8720c', kx - 1, ky - 4, 3, 2); g.r('#3a2410', kx, ky, 1, 2);
  // the gable, with a light in it
  const top = o.high + lift, foot = 28 + lift; quad(wl, [[U1, -V, foot], [U1, V, foot], [U1, 0, top - 2]]); line(o.beam, [U1, 0, foot], [U1, 0, top - 3], 2); if (lift) line(joint, [U1, -V, foot], [U1, V, foot], 2);
  const [wx, wy] = at(U1, 0, foot + 7); g.r(o.beam, wx - 3, wy - 4, 7, 7); g.r(o.lit[0], wx - 2, wy - 3, 5, 5); g.r(o.lit[1], wx - 1, wy - 2, 2, 2);
  // two slopes of whatever keeps the weather out
  const low = 25 + lift, hAt = v => low + (1 - Math.abs(v) / 1.25) * (top - low);
  for (const [s, tones] of [[-1, o.roof[0]], [1, o.roof[1]]]) for (let i = 0; i < 5; i++) { const v0 = s * 1.25 * (1 - i / 5), v1 = s * 1.25 * (1 - (i + 1) / 5), h0 = hAt(v0), h1 = hAt(v1);
    quad(tones[i % 2], [[U0 - .25, v0, h0], [U1 + .3, v0, h0], [U1 + .3, v1, h1], [U0 - .25, v1, h1]]); line(tones[2], [U0 - .25, v0, h0], [U1 + .3, v0, h0]);
    for (let u = U0 - .1 + (i % 2) * .2; u < U1 + .25; u += .4) if (look !== 'ice' || WILD.rnd(u * 30, i) > .72) line(tones[2], [u, v0, h0], [u, v1, h1]); }
  line(o.roof[1][2], [U0 - .25, 0, top - 1], [U1 + .3, 0, top - 1], 3); line(o.ridge, [U0 - .25, 0, top], [U1 + .3, 0, top], 2); line(o.trim, [U1 + .3, 0, top], [U1 + .3, 1.25, low]); line(o.trim, [U1 + .3, 0, top], [U1 + .3, -1.25, low]);
  // goods outside
  box(-1.75, .85, -1.25, 1.35, 0, 10, '#a87c4a', '#7e5632', '#5e4026'); box(-1.65, .9, -1.3, 1.25, 10, 17, '#98704a', '#704a2e', '#523822'); line('#3a2416', [-1.75, 1.35, 0], [-1.25, 1.35, 10]);
  if (!['void', 'bones', 'forge'].includes(look)) { barrel(1.45, -1); barrel(1.6, -.55); } if (look !== 'void') barrel(1.35, 1.15); sack(-.6, 1.4);
  const [lx, ly] = at(U1, .82, 20); g.r(o.beam, lx - 2, ly - 4, 6, 8); g.r(o.lit[0], lx - 1, ly - 3, 4, 6); g.r(o.lit[1], lx, ly - 2, 2, 3); g.r(o.beam, lx, ly - 6, 2, 2);
  HUT_MORE[look](g, k, (u, v) => at(u, v, hAt(v)));
}), { moss: look === 'swamp' ? .55 : 0, cool: .14, grain: .8 }));
function drawLookHut(d, look, sx, sy) {
  blitScenery(hutSprite(look), sx, sy, d.x + d.y, { lift: 27 });
  glow(d.x + 1.4, d.y + .9, 14, 2.6 * flicker(5), HUTS[look].lit[0], .16, .5);
  if (look === 'forge') { const q = [sx - 11, sy - 82]; smoke(q[0], q[1] - 30, 4, 60); embers(q[0], q[1] - 24, 5, 10, 46); }
}
