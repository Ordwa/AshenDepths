'use strict';
// Light. Everything that shines says so while it is being drawn: glow(...). Once the scene is
// painted, a veil of dark is laid over it, the lights open it, and each adds a little of its colour.
// It all happens on two tiny canvases, stretched: that is what makes the edges soft, and cheap.

let LIGHTS = [];
// (x, y) on the map, `h` how high above the floor (game units), `r` in tiles, `power` how much colour it adds
const glow = (x, y, h, r, color, power = .2, cut = .9) => { if (LIGHTS.length < 90) LIGHTS.push({ x, y, h, r, color, power, cut }); };
// a flame is never still
const flicker = (seed = 0) => 1 + Math.sin(G.t * 9 + seed * 5) * .03 + Math.sin(G.t * 23 + seed) * .025;

const halo = color => sprite('halo|' + color, () => {
  const c = makeCanvas(64, 64), g = c.getContext('2d'), grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  const [r, gr, b] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  for (const [k, a] of [[0, 1], [.25, .82], [.5, .45], [.75, .14], [1, 0]]) grad.addColorStop(k, `rgba(${r},${gr},${b},${a})`);
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  return c;
});

const LIGHT_CELL = 16, dark = document.createElement('canvas'), tint = document.createElement('canvas');
// how deep the dark is, and its colour
const DUSK = { town: ['#03121a', .5], forest: ['#03131a', .34], ice: ['#04101c', .34], lava: ['#140402', .46], storm: ['#04061a', .46] };
function drawLights(z) {
  const w = Math.ceil(VW / LIGHT_CELL), h = Math.ceil(VH / LIGHT_CELL), [shadeOf, depth] = DUSK[z.town ? 'town' : z.themeKey] || ['#06040c', .44];
  for (const c of [dark, tint]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const d = dark.getContext('2d'), t = tint.getContext('2d');
  d.globalCompositeOperation = 'source-over'; d.globalAlpha = depth; d.clearRect(0, 0, w, h); d.fillStyle = shadeOf; d.fillRect(0, 0, w, h);
  t.globalCompositeOperation = 'source-over'; t.globalAlpha = 1; t.clearRect(0, 0, w, h);
  d.globalCompositeOperation = 'destination-out'; t.globalCompositeOperation = 'lighter';
  for (const l of LIGHTS) {
    const [sx, sy] = scr(l.x, l.y), rx = l.r * 45 / LIGHT_CELL, ry = rx * .66, x = sx / LIGHT_CELL - rx, y = (sy - l.h) / LIGHT_CELL - ry;
    if (x > w || y > h || x + rx * 2 < 0 || y + ry * 2 < 0) continue;
    if (l.cut > 0) { d.globalAlpha = Math.min(1, l.cut); d.drawImage(halo('#ffffff'), x, y, rx * 2, ry * 2); }
    if (l.power > 0) { t.globalAlpha = Math.min(1, l.power); t.drawImage(halo(l.color), x, y, rx * 2, ry * 2); }
  }
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(dark, 0, 0, w * LIGHT_CELL, h * LIGHT_CELL);
  ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(tint, 0, 0, w * LIGHT_CELL, h * LIGHT_CELL);
  ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
}

// A small canvas blurred in place: added to itself a few cells to each side.
const blurred = document.createElement('canvas');
function soften(c, n) {
  if (blurred.width !== c.width || blurred.height !== c.height) { blurred.width = c.width; blurred.height = c.height; }
  for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const g = blurred.getContext('2d'); g.globalCompositeOperation = 'copy'; g.globalAlpha = 1; g.drawImage(c, 0, 0);
    const o = c.getContext('2d'); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, c.width, c.height);
    o.globalCompositeOperation = 'lighter'; o.globalAlpha = 1 / (2 * n + 1);
    for (let i = -n; i <= n; i++) o.drawImage(blurred, i * dx, i * dy);
    o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
  }
}
