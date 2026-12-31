'use strict';
// Pixel-art engine: sprites are painted once on tiny canvases and drawn without smoothing.

const U = 8 / 3;          // game units per art pixel: a floor tile (64 x 32) is 24 x 12 art pixels
const OUT = '#120c14';    // outline colour

const makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// Painting tools that never produce half-transparent edges.
function pen(g) {
  const r = (col, x, y, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const e = (col, cx, cy, rx, ry = rx) => {
    for (let y = -Math.round(ry); y <= Math.round(ry); y++) {
      const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + ry * .7 + .1))));
      r(col, cx - half, cy + y, half * 2 + 1, 1);
    }
  };
  const p = (col, pts) => {
    const ys = pts.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
      const xs = [];
      pts.forEach(([x1, y1], i) => {
        const [x2, y2] = pts[(i + 1) % pts.length], m = y + .5;
        if ((y1 <= m && y2 > m) || (y2 <= m && y1 > m)) xs.push(x1 + (m - y1) / (y2 - y1) * (x2 - x1));
      });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) r(col, Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1);
    }
  };
  const l = (col, pts, w = 1) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
      for (let k = 0; k <= n; k++) r(col, x1 + (x2 - x1) * k / n - (w - 1) / 2, y1 + (y2 - y1) * k / n - (w - 1) / 2, w, w);
    }
  };
  return { r, e, p, l };
}

// Adds a one pixel dark border around everything that was painted.
function outlined(a, color = OUT) {
  const w = a.width + 2, h = a.height + 2, o = makeCanvas(w, h), g = o.getContext('2d');
  const src = a.getContext('2d').getImageData(0, 0, a.width, a.height).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < a.width && y < a.height && src[(y * a.width + x) * 4 + 3] > 100;
  g.fillStyle = color;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    if (!on(x - 1, y - 1) && (on(x - 2, y - 1) || on(x, y - 1) || on(x - 1, y - 2) || on(x - 1, y))) g.fillRect(x, y, 1, 1);
  g.drawImage(a, 1, 1);
  return o;
}

function paint(w, h, fn, border = true) {
  const c = makeCanvas(w, h);
  fn(pen(c.getContext('2d')));
  return border ? outlined(c) : c;
}
// A sprite written as rows of letters, each letter a colour of the palette.
const art = (rows, pal) => paint(Math.max(...rows.map(r => r.length)), rows.length, g => rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) g.r(pal[ch], x, y); })));

const spriteCache = new Map();
function sprite(key, make) {
  let s = spriteCache.get(key);
  if (!s) spriteCache.set(key, s = make());
  return s;
}

// flat tint over a sprite (hit flash, frozen, ghost copies)
function tinted(img, color, alpha = 1) {
  const key = color + alpha, cache = img.tints || (img.tints = {});
  if (cache[key]) return cache[key];
  const c = makeCanvas(img.width, img.height), g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-atop'; g.globalAlpha = alpha; g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  return cache[key] = c;
}

// Nearest-neighbour rotation around the pixel (px, py), so turned weapons stay crisp.
function rotated(img, angle, px, py) {
  const size = Math.ceil(Math.hypot(Math.max(px, img.width - px), Math.max(py, img.height - py))) * 2 + 2;
  const src = img.getContext('2d').getImageData(0, 0, img.width, img.height);
  const c = makeCanvas(size, size), g = c.getContext('2d'), out = g.createImageData(size, size);
  const cos = Math.cos(angle), sin = Math.sin(angle), mid = size / 2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x + .5 - mid, dy = y + .5 - mid;
    const sx = Math.floor(px + dx * cos + dy * sin), sy = Math.floor(py - dx * sin + dy * cos);
    if (sx < 0 || sy < 0 || sx >= img.width || sy >= img.height) continue;
    for (let k = 0; k < 4; k++) out.data[(y * size + x) * 4 + k] = src.data[(sy * img.width + sx) * 4 + k];
  }
  g.putImageData(out, 0, 0);
  return c;
}

// Draws a sprite with its bottom centre on (sx, sy), given in game units on the current context.
function blit(img, sx, sy, o = {}) {
  const k = o.scale || 1, w = img.width * U * k, h = img.height * U * k;
  const x = snap(sx - w / 2), y = snap(sy - h + (o.lift || 0) * U);
  ctx.imageSmoothingEnabled = false;
  if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
  if (o.flip) { ctx.save(); ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, w, h); ctx.restore(); }
  else ctx.drawImage(img, x, y, w, h);
  if (o.alpha !== undefined) ctx.globalAlpha = 1;
}

// ---------- Seeing through what covers the hero ----------
// the painted part of a sprite (its canvas has a lot of empty room around)
function paintedBox(img) {
  if (img.box) return img.box;
  const d = img.getContext('2d').getImageData(0, 0, img.width, img.height).data;
  let x0 = img.width, y0 = img.height, x1 = 0, y1 = 0;
  for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (d[(y * img.width + x) * 4 + 3] > 100) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1); }
  return img.box = { x0, y0, x1, y1 };
}
// Like blit, for scenery: if it stands in front of the hero (depth) and overlaps them, it turns see-through.
function blitScenery(img, sx, sy, depth, o = {}) {
  const p = G.p;
  if (depth > p.x + p.y) {
    const b = paintedBox(img), left = sx - img.width * U / 2, top = sy - img.height * U + (o.lift || 0) * U, [px, py] = scr(p.x, p.y);
    // the hero's body: about 24 wide and 44 tall above the feet
    const w = Math.min(left + b.x1 * U, px + 12) - Math.max(left + b.x0 * U, px - 12), h = Math.min(top + b.y1 * U, py - 2) - Math.max(top + b.y0 * U, py - 44);
    if (w > 5 && h > 8) o = { ...o, alpha: .35 };
  }
  blit(img, sx, sy, o);
}
