'use strict';
// The picture behind the first screens: a night by the fire, at the mouth of the depths.
// Painted at low resolution and enlarged, so it is pixel art like the rest of the game.

const SPLASH = { el: null, back: null, size: '', motes: [] };

// hooded figure on a log, turned towards the fire on his right
const splashHero = () => sprite('splash|hero', () => paint(30, 34, g => {
  g.p('#3a1c20', [[5, 31], [7, 17], [11, 12], [18, 13], [20, 20], [18, 31]]);               // cloak
  g.p('#5a2a2c', [[10, 15], [17, 14], [20, 20], [18, 30], [12, 30]]);
  g.p('#3a1c20', [[8, 10], [10, 3], [16, 1], [21, 5], [21, 10], [18, 14], [11, 14]]);        // hood
  g.p('#5a2a2c', [[12, 3], [16, 2], [20, 6], [17, 6]]);
  g.p('#1a0c10', [[14, 6], [20, 7], [20, 12], [15, 13]]); g.r('#f2b184', 17, 8, 3, 4); g.r('#d8906a', 17, 11, 2, 2); g.r('#241418', 19, 9); g.r('#5a3420', 16, 12, 4, 2);
  g.p('#4a3a56', [[12, 26], [23, 24], [25, 27], [16, 31]]); g.p('#362a42', [[20, 25], [24, 25], [25, 33], [21, 33]]); g.r('#241418', 20, 31, 7, 3); g.r('#4a2c1c', 22, 31, 5, 1); // legs
  g.l('#8a7a6a', [[15, 17], [21, 21]], 3); g.r('#f2b184', 21, 20, 3, 3);                     // arm held to the warmth
  g.l('#ff9a4a', [[21, 6], [21, 12]]); g.l('#ff8a3a', [[20, 15], [21, 21]]); g.l('#e8702a', [[19, 24], [19, 30]]); // the fire on his edge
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
  for (const [k, a] of [[2.6, .05], [1.9, .08], [1.35, .14]]) { g.fillStyle = `rgba(255,226,190,${a})`; g.beginPath(); g.arc(mx, my, mr * k, 0, 7); g.fill(); }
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
  for (let i = 0; i < w / 13; i++) { const x = noise(i, 31) * w; if (Math.abs(x - w * .45) > w * .18) pine(x, ground + 5, 16 + noise(i, 8) * 10, '#0c1420'); }
  // ground
  rect('#141a18', 0, ground, w, h - ground);
  for (let i = 0; i < w * (h - ground) / 22; i++) { const x = noise(i, 41) * w, y = ground + noise(41, i) * (h - ground); rect(noise(i, i) > .7 ? '#26301f' : '#0e1210', x, y, noise(i, 2) > .8 ? 2 : 1, 1); }
  // the way down: a mound of rock on the right, its mouth still red
  const cx = w * .86, cw = Math.max(46, w * .36), ch = cw * .82, by = ground + 8;
  poly('#17141f', [[cx - cw * .62, by], [cx - cw * .5, by - ch * .55], [cx - cw * .22, by - ch * .92], [cx + cw * .12, by - ch], [cx + cw * .45, by - ch * .7], [cx + cw * .6, by]]);
  poly('#26202e', [[cx - cw * .5, by - ch * .55], [cx - cw * .22, by - ch * .92], [cx + cw * .12, by - ch], [cx - cw * .08, by - ch * .68], [cx - cw * .32, by - ch * .5]]);
  const mouth = [[-.3, 0], [-.28, .3], [-.2, .48], [-.05, .58], [.12, .52], [.22, .36], [.24, 0]].map(([x, y]) => [cx + x * cw, by - y * ch]);
  poly('#3a1418', mouth.map(([x, y]) => [cx + (x - cx) * 1.14, by - (by - y) * 1.1]));
  poly('#07040a', mouth);
  for (let i = 0; i < 6; i++) { const x = cx + (-.2 + i * .075) * cw, y = by - ch * (.5 - Math.abs(i - 2.5) * .04); poly('#26202e', [[x - 2, y - 3], [x + 2, y - 3], [x, y + 3 + noise(i, 4) * 6]]); }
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
  rect('#3a2414', fx - 48, fy + 1, 30, 7); rect('#5a3a20', fx - 48, fy + 1, 30, 2); rect('#c8925a', fx - 19, fy + 2, 3, 5); rect('#7a4a28', fx - 18, fy + 3, 1, 3); // the log
  const hero = splashHero(), breathe = Math.sin(t * 1.8) > .3 ? 1 : 0;
  g.drawImage(hero, fx - 46, fy - 27 + breathe);
  g.drawImage(splashSword(), fx + 25, fy - 22);
  rect('#0a0d0c', fx + 27, fy + 6, 8, 2);
  // stones and crossed logs
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, x = fx + Math.cos(a) * 15, y = fy + 2 + Math.sin(a) * 5; rect('#3c3a46', x - 3, y - 2, 6, 4); rect(Math.sin(a) > 0 ? '#77727f' : '#a8603a', x - 2, y - 2, 3, 1); }
  g.strokeStyle = '#4a2c17'; g.lineWidth = 4; g.beginPath(); g.moveTo(fx - 11, fy + 3); g.lineTo(fx + 9, fy - 4); g.moveTo(fx + 11, fy + 3); g.lineTo(fx - 9, fy - 4); g.stroke();
  // flames: column by column, each with its own tongue
  for (let x = -9; x <= 9; x++) {
    const body = 1 - Math.abs(x) / 10, tall = (6 + 22 * body * body) * (1 + .22 * Math.sin(t * 9 + x * 1.3) + .16 * Math.sin(t * 15.7 + x * 2.9));
    for (const [share, color] of [[1, '#c8251c'], [.74, '#ff6a14'], [.5, '#ffb12a'], [.27, '#ffe680']]) {
      const hh = Math.round(tall * share * (share < .5 ? body : 1));
      if (hh > 0) rect(color, fx + x + Math.round(Math.sin(t * 6 + x) * share), fy - hh, 1, hh);
    }
  }
  rect('#fffbe0', fx - 1, fy - 4, 3, 3);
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
