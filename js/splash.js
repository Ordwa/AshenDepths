'use strict';
// The picture behind the first screens: a night by the fire, at the mouth of the depths.
// Painted at low resolution and enlarged, so it is pixel art like the rest of the game.

const SPLASH = { el: null, back: null, size: '', motes: [] };

// the hero himself, larger than in play, sitting on his log and turned towards the fire on his right
const splashHero = () => sprite('splash|hero', () => paint(32, 36, g => {
  const H = ['#3a1e10', '#6a3c20', '#96603a'], F = ['#d8906a', '#f2b184', '#ffcfa4'], T = ['#4e4a3a', '#7c7660', '#a8a288'], L = ['#2c2638', '#453d58', '#625a7a'], B = ['#3a2014', '#6a3c24', '#96603a'];
  g.p(T[1], [[7, 30], [8, 19], [12, 17], [19, 17], [21, 21], [20, 30]]); g.p(T[2], [[7, 30], [8, 19], [12, 17], [12, 30]]); g.p(T[0], [[17, 17], [19, 17], [21, 21], [20, 30], [17, 30]]); g.r('#8a5a30', 7, 27, 14, 2); g.r('#e8c050', 15, 27, 2, 2); // tunic and belt
  g.p(L[1], [[10, 28], [22, 27], [25, 29], [24, 32], [11, 33]]); g.r(L[2], 12, 28, 10, 1); g.p(L[0], [[20, 30], [25, 29], [25, 33], [21, 33]]); // thighs, then the shin
  g.r(B[1], 20, 32, 7, 4); g.r(B[2], 20, 32, 3, 2); g.r(B[0], 20, 35, 8, 1);
  g.p(F[1], [[7, 6], [9, 3], [20, 3], [23, 6], [23, 14], [20, 17], [10, 17], [7, 14]]); g.r(F[2], 20, 7, 3, 7); g.r(F[0], 9, 15, 11, 2);                            // the big head
  g.p(H[1], [[5, 13], [5, 5], [9, 1], [18, 0], [23, 3], [24, 7], [20, 6], [13, 7], [11, 9], [10, 14], [7, 15]]); g.p(H[2], [[7, 5], [10, 2], [17, 1], [19, 3], [11, 5], [8, 8]]); g.r(H[0], 5, 9, 3, 6); g.r(F[0], 9, 10, 2, 3);
  g.r('#241418', 15, 9, 2, 4); g.r('#241418', 20, 9, 2, 4); g.r('#e8a07c', 13, 13, 2, 1); g.r('#8a4a38', 17, 15, 3, 1);
  limb(g, T, [[14, 20], [23, 23]], 4); g.r(F[1], 24, 21, 4, 4); g.r(F[2], 25, 21, 3, 1);                                                                       // hands to the warmth
  g.l('#ff9a4a', [[23, 7], [23, 14]]); g.l('#ff8a3a', [[20, 25], [20, 27]]); g.r('#ffb060', 27, 22, 1, 3); g.r('#ff9a4a', 26, 32, 1, 3);                           // the fire on his edge
}));
const splashSword = () => sprite('splash|sword', () => paint(11, 30, g => {
  g.r('#e8b42c', 4, 0, 3, 2); g.r('#5a331b', 4, 2, 3, 5); g.r('#e8b42c', 1, 7, 9, 2); g.r('#a9b7d1', 4, 9, 3, 19); g.r('#eef4ff', 4, 9, 1, 18); g.r('#ff9a4a', 3, 12, 1, 12);
}));

// everything that does not move, painted once for a given size
function paintSplashBack(w, h) {
  const c = makeCanvas(w, h), g = c.getContext('2d'), ground = Math.round(h * .6);
  const rect = (color, x, y, rw, rh) => { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), Math.ceil(rw), Math.ceil(rh)); };
  const poly = (color, pts) => { g.fillStyle = color; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](Math.round(x), Math.round(y))); g.fill(); };
  // sky, in bands
  ['#070717', '#0b0b22', '#11112e', '#1a1638', '#2a1c3e', '#3f243e', '#5a2e38', '#7a3a30'].forEach((color, i, all) => rect(color, 0, i * ground / all.length, w, ground / all.length + 1));
  for (let i = 0; i < w * .7; i++) rect(noise(i, 9) > .85 ? '#ffffff' : '#8a8ab8', noise(i, 1) * w, noise(1, i) * ground * .6, 1, 1);
  // moon
  const mx = w * .2, my = h * .2, mr = Math.max(7, Math.min(w, h) * .055);
  const shine = g.createRadialGradient(mx, my, mr * .8, mx, my, mr * 4.5); shine.addColorStop(0, 'rgba(255,226,190,.3)'); shine.addColorStop(.4, 'rgba(200,170,200,.1)'); shine.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = shine; g.fillRect(0, 0, w, ground);
  g.fillStyle = '#f2e2c0'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
  g.fillStyle = '#d2bc98'; for (const [dx, dy, r] of [[-.3, -.2, .25], [.35, .25, .18], [-.1, .45, .12]]) { g.beginPath(); g.arc(mx + dx * mr, my + dy * mr, r * mr, 0, 7); g.fill(); }
  // two ranges of mountains
  const range = (color, base, height, step, seed) => { const pts = [[0, ground]]; for (let x = 0, i = 0; x <= w + step; x += step, i++) pts.push([x, base - noise(i, seed) * height]); pts.push([w, ground]); poly(color, pts); };
  range('#2c1e3c', ground - h * .08, h * .17, Math.max(14, w / 9), 3);
  range('#1d1630', ground - h * .03, h * .11, Math.max(10, w / 13), 11);
  // pines, far to near
  const pine = (x, y, s, color, rim) => {
    for (let k = 0; k < 4; k++) { const ww = s * (1 - k * .19), yy = y - k * s * .48; poly(color, [[x - ww * .6, yy], [x, yy - s * .85], [x + ww * .6, yy]]); if (rim) poly(rim, [[x, yy - s * .85], [x + ww * .6, yy], [x + ww * .38, yy]]); }
    rect(color, x - 1, y, 2, s * .25);
  };
  for (let i = 0; i < w / 7; i++) pine(noise(i, 21) * w, ground + 2 - noise(21, i) * 4, 9 + noise(i, 5) * 7, '#14142a');
  for (let i = 0; i < w / 13; i++) { const x = noise(i, 31) * w; if (Math.abs(x - w * .45) > w * .18) pine(x, ground + 5, 16 + noise(i, 8) * 10, '#12302a', '#0b1e20'); }
  // ground
  rect('#16201a', 0, ground, w, h - ground);
  for (let i = 0; i < w * (h - ground) / 22; i++) { const x = noise(i, 41) * w, y = ground + noise(41, i) * (h - ground); rect(noise(i, i) > .7 ? '#35472a' : '#0f1612', x, y, noise(i, 2) > .8 ? 2 : 1, 1); }
  // the way down: a mound of rock on the right, its mouth still red
  const cx = w * .86, cw = Math.max(46, w * .36), ch = cw * .82, by = ground + 8;
  poly('#2c2936', [[cx - cw * .62, by], [cx - cw * .5, by - ch * .55], [cx - cw * .22, by - ch * .92], [cx + cw * .12, by - ch], [cx + cw * .45, by - ch * .7], [cx + cw * .6, by]]);
  poly('#45414f', [[cx - cw * .5, by - ch * .55], [cx - cw * .22, by - ch * .92], [cx + cw * .12, by - ch], [cx - cw * .08, by - ch * .68], [cx - cw * .32, by - ch * .5]]);
  const mouth = [[-.3, 0], [-.28, .3], [-.2, .48], [-.05, .58], [.12, .52], [.22, .36], [.24, 0]].map(([x, y]) => [cx + x * cw, by - y * ch]);
  poly('#6e6a7c', mouth.map(([x, y]) => [cx + (x - cx) * 1.16, by - (by - y) * 1.1])); poly('#4a4656', mouth.map(([x, y]) => [cx + (x - cx) * 1.1 + 2, by - (by - y) * 1.06]));
  for (const [x, y, r] of [[-.5, .56, .05], [-.2, .9, .06], [.14, .97, .07], [.46, .66, .05], [-.58, .12, .05]]) { poly('#3c5a2c', [[cx + (x - r) * cw, by - y * ch + 3], [cx + x * cw, by - y * ch - 2], [cx + (x + r) * cw, by - y * ch + 2], [cx + x * cw, by - y * ch + 5]]); rect('#6a9440', cx + (x - r * .4) * cw, by - y * ch - 1, r * cw * .8, 1); }
  poly('#07040a', mouth);
  for (let i = 0; i < 6; i++) { const x = cx + (-.2 + i * .075) * cw, y = by - ch * (.5 - Math.abs(i - 2.5) * .04); poly('#6e6a7c', [[x - 2, y - 4], [x + 2, y - 4], [x, y + 3 + noise(i, 4) * 6]]); }
  for (const [x, y, r] of [[-.5, .02, .09], [-.38, 0, .06], [.42, .02, .1]]) { poly('#4a4656', [[cx + (x - r) * cw, by + 3], [cx + (x - r * .6) * cw, by - r * ch], [cx + (x + r * .5) * cw, by - r * ch * 1.1], [cx + (x + r) * cw, by + 3]]); poly('#77727f', [[cx + (x - r * .6) * cw, by - r * ch], [cx + (x + r * .5) * cw, by - r * ch * 1.1], [cx + x * cw, by - r * ch * .5]]); }
  SPLASH.torches = [[cx - cw * .4, by - ch * .34], [cx + cw * .34, by - ch * .34]];
  SPLASH.cave = { x: cx - cw * .02, y: by - ch * .25, w: cw, h: ch, by };
  // big dark pines framing the sides
  pine(w * .02, h * .86, Math.min(w, h) * .2, '#070a10');
  pine(w * .13, h * .74, Math.min(w, h) * .11, '#0a0f18', '#101a22');
  pine(w * 1.01, h * .9, Math.min(w, h) * .17, '#070a10');
  return c;
}

function drawSplash() {
  const el = SPLASH.el || (SPLASH.el = $('splash'));
  const on = G.mode === 'menu';
  el.classList.toggle('hidden', !on);
  if (!on) return;
  const box = el.parentElement, W = box.clientWidth, H = box.clientHeight, S = Math.max(2, Math.round(Math.min(W / 190, H / 210)));
  const w = Math.ceil(W / S), h = Math.ceil(H / S), size = `${w}x${h}`;
  if (size !== SPLASH.size) { SPLASH.size = size; el.width = w; el.height = h; el.style.width = w * S + 'px'; el.style.height = h * S + 'px'; SPLASH.back = paintSplashBack(w, h); SPLASH.motes = []; }
  const g = el.getContext('2d'), t = performance.now() / 1000;
  const rect = (color, x, y, rw = 1, rh = 1) => { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), rw, rh); };
  const glow = (x, y, r, color, squash = 1) => { g.save(); g.translate(x, y); g.scale(1, squash); const grad = g.createRadialGradient(0, 0, 0, 0, 0, r); grad.addColorStop(0, color); grad.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = grad; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
  g.imageSmoothingEnabled = false;
  g.drawImage(SPLASH.back, 0, 0);
  for (let i = 0; i < 14; i++) if (Math.sin(t * 1.7 + i * 2.3) > .6) { const x = noise(i, 61) * w, y = noise(61, i) * h * .35; rect('#ffffff', x - 1, y, 3, 1); rect('#ffffff', x, y - 1, 1, 3); }
  const fx = Math.round(w * .5), fy = Math.round(h * .64), flick = Math.sin(t * 11) * .5 + Math.sin(t * 23) * .3 + Math.sin(t * 5.3) * .4;
  // the depths breathe, and now and then something looks out
  const cave = SPLASH.cave;
  g.globalCompositeOperation = 'lighter';
  glow(cave.x, cave.by - 2, cave.w * .34, `rgba(150,30,20,${.28 + .1 * Math.sin(t * 1.3)})`, .8);
  g.globalCompositeOperation = 'source-over';
  if ((t % 7) > 4 && (t % 7) < 6.4 && !((t % 7) > 5.2 && (t % 7) < 5.3)) for (const dx of [-4, 3]) { rect('#ff5a2a', cave.x + dx, cave.y, 2, 1); rect('#ffd24a', cave.x + dx + (dx < 0 ? 1 : 0), cave.y); }
  // light of the fire on the ground
  g.globalCompositeOperation = 'lighter';
  glow(fx, fy + 2, 74 + flick * 4, 'rgba(190,80,20,.34)', .42);
  glow(fx, fy - 10, 46 + flick * 3, 'rgba(150,60,10,.26)');
  g.globalCompositeOperation = 'source-over';
  // shadows, then the traveller with his sword beside him
  g.fillStyle = 'rgba(0,0,0,.45)';
  for (const [x, y, r] of [[fx - 30, fy + 8, 20], [fx + 30, fy + 7, 7], [fx, fy + 5, 17]]) { g.beginPath(); g.ellipse(x, y, r, r * .24, 0, 0, 7); g.fill(); }
  const bench = prop('log', 0); g.drawImage(bench, fx - 58, fy - 20);
  const hero = splashHero(), breathe = Math.sin(t * 1.8) > .3 ? 1 : 0;
  g.drawImage(hero, fx - 51, fy - 30 + breathe);
  g.drawImage(splashSword(), fx + 25, fy - 22);
  rect('#0a0d0c', fx + 27, fy + 6, 8, 2);
  g.drawImage(prop('fire', Math.floor(t * 8) % 4), fx - 17, fy - 23);
  for (const [i, [x, y]] of SPLASH.torches.entries()) { // the two torches of the cave
    const f = Math.floor(t * 8 + i) % 3; rect('#5a3a20', x, y, 2, 8); rect('#3a3940', x - 1, y - 1, 4, 2); rect('#ff7a1a', x - 1, y - 5 - f % 2, 4, 4 + f % 2); rect('#ffd24a', x, y - 4, 2, 3); rect('#ff7a1a', x + f % 2, y - 8 + f);
    g.globalCompositeOperation = 'lighter'; glow(x, y - 2, 20 + f, 'rgba(190,90,20,.34)'); g.globalCompositeOperation = 'source-over';
  }
  // sparks rising, ash falling
  while (SPLASH.motes.length < 26) SPLASH.motes.push({ s: Math.random(), x: Math.random(), v: .6 + Math.random() * .8 });
  SPLASH.motes.forEach((m, i) => {
    const q = (t * .22 * m.v + m.s) % 1;
    const x = fx + (m.x - .5) * 16 + Math.sin(t * 2 + i) * 5 * q + q * (m.x - .5) * 30, y = fy - 8 - q * h * .34;
    g.globalAlpha = 1 - q; rect(i % 3 ? '#ffb12a' : '#ffe680', x, y); g.globalAlpha = 1;
  });
  for (let i = 0; i < w / 5; i++) {
    const q = (t * (.025 + noise(i, 71) * .03) + noise(71, i)) % 1;
    g.globalAlpha = .45; rect(i % 5 ? '#8d8896' : '#d8c8b8', (noise(i, 72) * w + Math.sin(t * .8 + i) * 6 + q * 20) % w, q * h); g.globalAlpha = 1;
  }
  for (let i = 0; i < 7; i++) if (Math.sin(t * 2.1 + i * 1.9) > 0) rect('#d8ff8a', noise(i, 81) * w * .4 + Math.sin(t * .6 + i) * 9, h * .62 + noise(81, i) * h * .14 + Math.cos(t * .9 + i) * 4);
  // the edges sink into the dark, so that title and buttons stand out
  for (const [y0, y1] of [[0, h * .16], [h, h * .72]]) { const grad = g.createLinearGradient(0, y0, 0, y1); grad.addColorStop(0, 'rgba(3,2,6,.85)'); grad.addColorStop(1, 'rgba(3,2,6,0)'); g.fillStyle = grad; g.fillRect(0, Math.min(y0, y1), w, Math.abs(y1 - y0)); }
}
