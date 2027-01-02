'use strict';
// The map of the Menu: an old sheet, burnt at the edges, on the black stone of the menus. It frames what
// has been explored, draws the walls with a fine pen, leaves dotted the ways not yet walked, and explains its signs.

const MAP_SIGNS = { hero: 'Tu', boss: 'Guardiano', foe: 'Nemici', stairs: 'Discesa', upstairs: 'Salita', camp: 'Ritorno', door: 'Ingresso', chest: 'Forziere', node: 'Risorsa',
  statue: 'Santuario', shop: 'Mercante', stash: 'Deposito', fire: 'Falò', travel: 'Pietra', loot: 'Bottino', event: 'Evento' };
const INK = '#4a2e17';

function drawSign(g, x, y, kind, color, size, angle = 0) {
  g.save(); g.translate(x, y);
  g.fillStyle = '#f7edd0'; g.strokeStyle = INK; g.lineWidth = size * .9;
  if (kind !== 'foe') { g.beginPath(); g.arc(0, 0, size * 8.5, 0, 7); g.fill(); g.stroke(); }
  g.rotate(angle); g.scale(size, size);
  if (kind === 'node') { g.fillStyle = '#4f8a3a'; g.strokeStyle = '#1d3a14'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -6); g.lineTo(5, 0); g.lineTo(0, 6); g.lineTo(-5, 0); g.closePath(); g.fill(); g.stroke(); }
  else mapIcon(g, kind, color || (kind === 'hero' ? '#c8362a' : undefined));
  g.restore();
}

// the real things, small: the way down, the way up, a chest
const miniature = (z, kind) => kind === 'chest' ? prop('chest', false) : kind === 'upstairs' ? upSprite(z.themeKey, z.theme)
  : kind === 'stairs' ? (holeHere(z) ? holeSprite(z.theme) : stairSprite(z.themeKey, z.theme)) : null;
function drawMini(g, img, x, y, width) {
  const h = width * img.height / img.width;
  g.imageSmoothingEnabled = false;
  g.drawImage(img, x - width / 2, y - h * .62, width, h);
}
// the sheet, made once for its size: a few tones of aged paper with dithered seams, the edges ragged and scorched
const MAP_PAPER = ['#2a160c', '#5a3418', '#8a5c30', '#b48a54', '#c9a56c', '#dcc08c', '#e8d2a4'], MAP_DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const paperMade = new Map();
function mapPaper(w, h) {
  const key = w + 'x' + h;
  if (paperMade.has(key)) return paperMade.get(key);
  const c = makeCanvas(w, h), g = c.getContext('2d');
  const soft = (x, y, s) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, mix2 = (p, q, t) => p + (q - p) * t;
    return mix2(mix2(noise(a + s * 31, b), noise(a + 1 + s * 31, b), u), mix2(noise(a + s * 31, b + 1), noise(a + 1 + s * 31, b + 1), u), v); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const edge = Math.min(x, w - 1 - x, y, h - 1 - y) + (soft(x / 9, y / 9, 1) - .5) * 16;
    if (edge < 1) continue;
    const v = 4.4 + (soft(x / 26, y / 26, 2) - .5) * 1.8 + (soft(x / 5, y / 5, 3) - .5) * .7 - Math.max(0, 14 - edge) * .3;
    g.fillStyle = MAP_PAPER[Math.round(clamp(v + (MAP_DITHER[(y & 3) * 4 + (x & 3)] / 16 - .5) * .9, 0, MAP_PAPER.length - 1))];
    g.fillRect(x, y, 1, 1);
  }
  if (paperMade.size > 3) paperMade.clear();
  paperMade.set(key, c);
  return c;
}

function drawBigMap(canvas) {
  const z = G.zone, p = G.p, g = canvas.getContext('2d'), W = canvas.width, H = canvas.height, u = W / 1200;
  if (!W || !H) return;
  explore(z, p);
  const at = (x, y) => x < 0 || y < 0 || x >= z.w || y >= z.h ? 0 : z.map[y * z.w + x];
  const known = (x, y) => (at(x, y) === 1 || at(x, y) === 2) && (z.town || !!z.seen[y * z.w + x]);
  const dot = Math.max(1, Math.round(W / 368)), sheet = mapPaper(Math.ceil(W / dot), Math.ceil((H - 64 * u) / dot));
  g.clearRect(0, 0, W, H);
  g.imageSmoothingEnabled = false;
  g.drawImage(sheet, 0, 0, sheet.width * dot, sheet.height * dot);
  // frame what is known: on screen a tile goes to ((x - y), (x + y) / 2)
  const tiles = [];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (known(x, y)) {
    tiles.push([x, y]);
    x0 = Math.min(x0, x - y - 1); x1 = Math.max(x1, x - y + 1); y0 = Math.min(y0, (x + y) / 2); y1 = Math.max(y1, (x + y) / 2 + 1);
  }
  if (!tiles.length) return;
  const legend = 64 * u, k = Math.min((W - 120 * u) / (x1 - x0), (H - legend - 60 * u) / (y1 - y0), 30 * u);
  const ox = W / 2 - (x0 + x1) / 2 * k, oy = (H - legend) / 2 - (y0 + y1) / 2 * k;
  const pt = (x, y) => [ox + (x - y) * k, oy + (x + y) / 2 * k];
  const path = pts => { pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); };
  const diamondAt = (x, y) => { path([pt(x, y), pt(x + 1, y), pt(x + 1, y + 1), pt(x, y + 1)]); g.closePath(); };
  // the floor washed pale, with a breath of the colour of the biome
  g.beginPath(); tiles.forEach(([x, y]) => diamondAt(x, y)); g.fillStyle = '#f1ddb0'; g.fill();
  g.globalAlpha = .14; g.fillStyle = z.theme.mark; g.fill(); g.globalAlpha = 1;
  // walls in ink; a way not yet walked stays dotted
  const walls = [], open = [];
  for (const [x, y] of tiles) for (const [nx, ny, a, b] of [[x, y - 1, [x, y], [x + 1, y]], [x + 1, y, [x + 1, y], [x + 1, y + 1]], [x, y + 1, [x, y + 1], [x + 1, y + 1]], [x - 1, y, [x, y], [x, y + 1]]]) {
    if (known(nx, ny)) continue;
    (at(nx, ny) === 1 || at(nx, ny) === 2 ? open : walls).push([pt(...a), pt(...b)]);
  }
  g.lineCap = 'round'; g.strokeStyle = INK;
  // a few short strokes of the pen outside each wall, then the wall itself, fine
  g.lineWidth = Math.max(1.5 * u, k * .05); g.globalAlpha = .55; g.beginPath();
  for (const [[ax, ay], [bx, by]] of walls) for (const t of [.25, .5, .75]) {
    const x = ax + (bx - ax) * t, y = ay + (by - ay) * t, out = (ax - bx) * (ay - by) > 0 ? 1 : -1;
    g.moveTo(x, y); g.lineTo(x + out * k * .16, y + k * .16);
  }
  g.stroke(); g.globalAlpha = 1;
  g.lineWidth = Math.max(2 * u, k * .1); g.beginPath(); walls.forEach(path); g.stroke();
  g.setLineDash([k * .2, k * .35]); g.strokeStyle = '#a8702a'; g.lineWidth = Math.max(2 * u, k * .18); g.beginPath(); open.forEach(path); g.stroke(); g.setLineDash([]);
  g.beginPath(); for (const d of z.doors || []) for (const [x, y] of d.tiles) if (!d.open && known(x, y)) diamondAt(x, y); g.fillStyle = '#8a4a1c'; g.fill();
  // signs
  const seen = o => known(Math.floor(o.x), Math.floor(o.y)), used = new Set(), size = clamp(k / 14, 1.5, 2.6) * u * 1.15;
  const mark = (o, kind, color, scale = 1, angle = 0) => {
    const [a, b] = pt(o.x, o.y), img = miniature(z, kind);
    used.add(kind);
    if (img) return drawMini(g, img, a, b, Math.max(34 * u, k * 2.6) * (kind === 'chest' ? .8 : 1.15));
    drawSign(g, a, b, kind, color, size * scale, angle);
  };
  for (const m of z.mobs) if (seen(m) && hiding(m)) mark(m, 'chest'); else if (seen(m) && m.rank !== 'boss' && m.hp > 0) mark(m, 'foe', m.rank === 'rare' ? '#c99a14' : '#b8301c', m.rank === 'rare' ? 1 : .75);
  for (const d of z.drops) if (d.type === 'item' && tierOf(d.item.rarity) >= tierOf('rare') && seen(d)) mark(d, 'loot', RARITY_COLOR[d.item.rarity], .8);
  const KINDS = { vendor: 'shop', stash: 'stash', chest: 'chest', fire: 'fire', travel: 'travel', statue: 'statue', goblin: 'shop' };
  for (const n of z.npcs) if (n.event) { if (seen(n)) mark(n, 'event'); } else if (KINDS[n.type] && !n.open && !n.used && seen(n)) mark(n, KINDS[n.type]); // chests are drawn small, see miniature()
  for (const o of [z.up, z.out]) if (o && seen(o)) mark(o, toCamp(z, o) || !z.idx ? 'camp' : 'upstairs', '#3a7a2a');
  if (z.town) mark(z.portal, 'door', '#1d6fb4');
  else if (foundStairs(z) && (z.portal || z.exit)) mark(z.portal || z.exit, 'stairs');
  if (z.campPortal && seen(z.campPortal)) mark(z.campPortal, 'camp');
  for (const m of z.mobs) if (m.rank === 'boss' && seen(m)) mark(m, 'boss', null, 1.35);
  const heading = f => Math.atan2((Math.cos(f) + Math.sin(f)) / 2, Math.cos(f) - Math.sin(f));
  for (const o of matesIn(z)) mark(o, 'hero', '#1d6fb4', 1, heading(o.face));
  mark(p, 'hero', '#c8362a', 1.15, heading(p.face));
  // compass rose
  const cx = W - 74 * u, cy = 74 * u, R = 44 * u;
  g.strokeStyle = INK; g.lineWidth = 2 * u; g.beginPath(); g.arc(cx, cy, R * .62, 0, 7); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, long = i % 2 ? .55 : 1; g.fillStyle = i === 0 ? '#a82c20' : i % 2 ? '#8a6a3a' : INK; g.beginPath();
      g.moveTo(cx + Math.cos(a) * R * long, cy + Math.sin(a) * R * long); g.lineTo(cx + Math.cos(a + .35) * R * .24, cy + Math.sin(a + .35) * R * .24);
      g.lineTo(cx + Math.cos(a - .35) * R * .24, cy + Math.sin(a - .35) * R * .24); g.fill(); }
  g.fillStyle = INK; g.font = `700 ${18 * u}px Georgia`; g.textAlign = 'center'; g.fillText('N', cx, cy - R - 5 * u);
  // what the signs mean, only those that are on the chart
  const list = Object.keys(MAP_SIGNS).filter(s => used.has(s)), cell = Math.min(170 * u, (W - 20 * u) / list.length);
  g.font = `${Math.min(22 * u, cell * .17)}px ${getComputedStyle(document.body).getPropertyValue('--pixel') || 'monospace'}`; g.textAlign = 'left'; g.textBaseline = 'middle';
  list.forEach((s, i) => {
    const x = (W - cell * list.length) / 2 + cell * i + 18 * u, y = H - legend / 2;
    const img = miniature(z, s);
    if (img) drawMini(g, img, x, y, 40 * u);
    else drawSign(g, x, y, s, { foe: '#b8301c', door: '#1d6fb4', loot: '#c99a14' }[s], 1.6 * u, 0);
    g.fillStyle = '#e9ddc4'; g.fillText(MAP_SIGNS[s], x + 25 * u, y);
  });
  g.textBaseline = 'alphabetic';
}
// how much of this floor has been walked
const mapExplored = z => { let all = 0, got = 0; for (let i = 0; i < z.map.length; i++) if (z.map[i] === 1) { all++; if (z.seen[i]) got++; } return z.town ? 100 : Math.round(got / all * 100); };
