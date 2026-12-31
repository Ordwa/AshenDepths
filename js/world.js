'use strict';
// Generazione delle zone, collisioni, pathfinding, comparsa dei mostri.

const tileAt = (x, y) => {
  const z = G.zone, tx = Math.floor(x), ty = Math.floor(y);
  return tx < 0 || ty < 0 || tx >= z.w || ty >= z.h ? 0 : z.map[ty * z.w + tx];
};
const walkable = (x, y) => tileAt(x, y) === 1;
const fits = (x, y, r) => walkable(x - r, y - r) && walkable(x + r, y - r) && walkable(x - r, y + r) && walkable(x + r, y + r);
function moveBody(e, dx, dy) {
  const r = Math.min(e.r, .45);
  const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / .25) || 1;
  for (let i = 0; i < steps; i++) {
    if (fits(e.x + dx / steps, e.y, r)) e.x += dx / steps;
    if (fits(e.x, e.y + dy / steps, r)) e.y += dy / steps;
  }
}
function lineClear(a, b) {
  const d = dist(a, b), n = Math.ceil(d * 3);
  for (let i = 1; i < n; i++) if (!walkable(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false;
  return true;
}

// campo di distanze dal giocatore: i mostri seguono la discesa
function updateFlow() {
  const z = G.zone, p = G.p, W = z.w;
  const f = z.flow; f.fill(-1);
  const start = Math.floor(p.y) * W + Math.floor(p.x);
  const q = [start]; f[start] = 0;
  for (let i = 0; i < q.length; i++) {
    const c = q[i];
    if (f[c] > 30) continue;
    for (const n of [c - 1, c + 1, c - W, c + W]) if (f[n] === -1 && z.map[n] === 1) { f[n] = f[c] + 1; q.push(n); }
  }
}
function flowDir(e) {
  const z = G.zone, W = z.w, tx = Math.floor(e.x), ty = Math.floor(e.y), c = ty * W + tx;
  let best = z.flow[c] < 0 ? 1e9 : z.flow[c], bx = null, by = null;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    if (dx && dy && (z.map[c + dx] !== 1 || z.map[c + dy * W] !== 1)) continue;
    const v = z.flow[c + dy * W + dx];
    if (v >= 0 && v < best) { best = v; bx = tx + dx + .5; by = ty + dy + .5; }
  }
  if (bx === null) return null;
  const d = Math.hypot(bx - e.x, by - e.y) || 1;
  return [(bx - e.x) / d, (by - e.y) / d];
}

// Endless dungeon: floor = idx + 1, a boss every BOSS_EVERY floors.
const BOSS_EVERY = 3, CAMP_CHANCE = .3;

// Floors come in groups of BOSS_EVERY: the group's boss is drawn on its first floor and sets the theme.
function zoneMeta(idx) {
  const floor = idx + 1, theme = THEMES[BOSSES[nextBoss(G.p)].theme];
  return { theme, name: theme.zones[idx % BOSS_EVERY], biome: theme.name, level: floor, boss: floor % BOSS_EVERY === 0 };
}

// Shuffled bag: no boss comes back until all of them have been met.
// The drawn boss stays in p.boss until killed, so dying does not skip it.
function nextBoss(p) {
  if (BOSSES[p.boss]) return p.boss;
  if (!p.bossBag.length) p.bossBag = Object.keys(BOSSES).map(k => [Math.random(), k]).sort().map(x => x[1]).filter(k => k !== p.lastBoss);
  return p.boss = p.bossBag.pop();
}

function carve(map, W, x, y, w, h) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++)
    if (i > 0 && j > 0 && i < W - 1 && j < W - 1) map[j * W + i] = 1;
}

function emptyZone(W) {
  return { w: W, h: W, map: new Uint8Array(W * W), flow: new Int16Array(W * W), seen: new Uint8Array(W * W), mobs: [], shots: [], hazards: [], drops: [], fx: [], texts: [], npcs: [], portal: null, campPortal: null, boss: null };
}

function makeTown() {
  const z = emptyZone(26);
  // a round clearing in the woods, open to the night sky
  for (let y = 0; y < 26; y++) for (let x = 0; x < 26; x++) if (Math.hypot(x + .5 - 13, y + .5 - 13.5) < 8) z.map[y * 26 + x] = 1;
  z.town = true; z.name = 'L\'Ultimo Fuoco'; z.biome = 'Accampamento';
  z.theme = THEMES.camp; z.level = 1;
  z.start = { x: 14, y: 14.2 };
  // scenery; `solid` props block the tile they stand on
  z.decor = [
    { type: 'fire', x: 12.5, y: 13.5, solid: true },
    { type: 'log', x: 10.8, y: 12.8 }, { type: 'log', x: 14.4, y: 14.4 },
    { type: 'tent', x: 9.5, y: 10.5, solid: true, color: '#8a4b33' }, { type: 'tent', x: 17.5, y: 16.5, solid: true, color: '#3f5f78' },
    // for now only scenery: one day it will take you into another player's world
    { type: 'waystone', x: 18.5, y: 12.5, solid: true },
  ];
  for (let i = 0; i < 46; i++) {
    const a = i / 46 * Math.PI * 2, r = 8.7 + (i % 3) * .9;
    z.decor.push({ type: 'tree', x: 13 + Math.cos(a) * r, y: 13.5 + Math.sin(a) * r, size: .85 + (i * 7 % 5) * .09 });
  }
  z.decor.forEach(d => { if (d.solid) z.map[Math.floor(d.y) * 26 + Math.floor(d.x)] = 0; });
  z.npcs.push({ x: 11, y: 17, name: 'Mirel - Merchant', type: 'vendor' });
  // the three starting weapons: taking one decides how you fight
  [['sword', 'Spada', 9.2, 14.2], ['staff', 'Bastone', 10.4, 12], ['bow', 'Arco', 11.8, 9.8]].forEach(([wpn, name, x, y]) => z.npcs.push({ x, y, name, wpn, type: 'weapon', color: '#8a7a5c' }));
  // the dungeon gate stands on the upper right side of the clearing
  z.portal = { x: 14.6, y: 8.3, to: 'zone', label: G.saved ? 'Torna nel dungeon' : 'Entra nel dungeon' };
  return z;
}

function makeZone(idx) {
  const meta = zoneMeta(idx);
  const W = 72, z = emptyZone(W);
  Object.assign(z, { idx, name: meta.name, biome: meta.biome, level: meta.level, theme: meta.theme });
  // stanze su una griglia 4x4, percorse con un cammino casuale
  const cell = 17, used = new Map();
  let cx = randi(0, 3), cy = 3;
  const path = [[cx, cy]]; used.set(cx + ',' + cy, true);
  let guard = 0;
  while (path.length < 9 && guard++ < 200) {
    const [dx, dy] = pick([[1, 0], [-1, 0], [0, -1], [0, -1], [0, 1]]);
    const nx = cx + dx, ny = cy + dy;
    if (nx < 0 || ny < 0 || nx > 3 || ny > 3) continue;
    cx = nx; cy = ny;
    if (!used.has(cx + ',' + cy)) { used.set(cx + ',' + cy, true); path.push([cx, cy]); }
  }
  const rooms = path.map(([i, j], n) => {
    const last = n === path.length - 1;
    const w = last && meta.boss ? 15 : randi(8, 13), h = last && meta.boss ? 15 : randi(8, 13);
    const x = clamp(2 + i * cell + Math.floor((cell - w) / 2), 1, W - w - 1);
    const y = clamp(2 + j * cell + Math.floor((cell - h) / 2), 1, W - h - 1);
    return { x, y, w, h, cx: Math.floor(x + w / 2), cy: Math.floor(y + h / 2) };
  });
  rooms.forEach(r => carve(z.map, W, r.x, r.y, r.w, r.h));
  const corridor = (a, b) => {
    carve(z.map, W, Math.min(a.cx, b.cx) - 1, a.cy - 1, Math.abs(a.cx - b.cx) + 3, 3);
    carve(z.map, W, b.cx - 1, Math.min(a.cy, b.cy) - 1, 3, Math.abs(a.cy - b.cy) + 3);
  };
  // ogni stanza si collega alla precedente più vicina (così tutto è raggiungibile)
  for (let n = 1; n < rooms.length; n++) corridor(rooms[n - 1], rooms[n]);
  // pilastri
  rooms.forEach((r, n) => {
    if (n === 0) return;
    for (let k = 0; k < randi(0, 3); k++) {
      const px = randi(r.x + 2, r.x + r.w - 4), py = randi(r.y + 2, r.y + r.h - 4);
      if (Math.abs(px - r.cx) > 2 && Math.abs(py - r.cy) > 2) z.map[py * W + px] = z.map[py * W + px + 1] = 0;
    }
  });
  z.start = { x: rooms[0].cx + .5, y: rooms[0].cy + .5 };
  const end = rooms[rooms.length - 1];
  z.exit = { x: end.cx + .5, y: end.cy + .5 };

  rooms.forEach((r, n) => {
    if (n === 0 || (meta.boss && n === rooms.length - 1)) return;
    // more monsters the deeper you go
    const packs = (r.w * r.h > 100 ? 2 : 1) + (z.level >= 6 ? 1 : 0) + (z.level >= 14 ? 1 : 0);
    for (let k = 0; k < packs; k++) spawnPack(z, r);
  });
  // forziere in una stanza a caso
  const cr = rooms[randi(1, rooms.length - 2)];
  z.npcs.push({ x: cr.x + 1.5, y: cr.y + 1.5, name: 'Forziere', type: 'chest', color: '#b8893a' });

  if (meta.boss) z.boss = spawnMob(z, 'boss', end.cx + .5, end.cy + .5, 'boss', BOSSES[G.p.boss]);
  else {
    z.portal = { x: z.exit.x, y: z.exit.y, to: 'next', label: 'Prosegui' };
    // sometimes a way back to camp shows up in one of the middle rooms
    if (idx > 0 && Math.random() < CAMP_CHANCE) {
      const r = rooms[randi(1, rooms.length - 2)];
      z.campPortal = { x: r.cx + .5, y: r.cy + .5, to: 'town', label: 'Accampamento' };
    }
  }
  return z;
}

function spawnPack(z, r) {
  const roll = Math.random();
  const deeper = Math.min(.15, (z.level - 1) * .006);
  const rank = roll < .1 + deeper ? 'rare' : roll < .28 + deeper ? 'magic' : 'normal';
  const type = pick(z.theme.mobs);
  const count = type === 'brute' ? randi(1, 2) : type === 'skitter' ? randi(5, 8) : randi(3, 5);
  const px = rand(r.x + 2, r.x + r.w - 2), py = rand(r.y + 2, r.y + r.h - 2);
  const mods = rank === 'normal' ? [] : [pick(Object.keys(RARE_MODS))];
  for (let i = 0; i < count; i++) {
    let x = px + rand(-1.8, 1.8), y = py + rand(-1.8, 1.8), tries = 0;
    const rad = Math.min(MONSTERS[type].r, .45);
    while (!zoneFits(z, x, y, rad) && tries++ < 20) { x = rand(r.x + 1, r.x + r.w - 1); y = rand(r.y + 1, r.y + r.h - 1); }
    if (!zoneFits(z, x, y, rad)) continue;
    if (rank === 'rare' && i === 0) {
      const m2 = mods.concat(pick(Object.keys(RARE_MODS).filter(k => !mods.includes(k))));
      spawnMob(z, type, x, y, 'rare', null, m2);
    } else spawnMob(z, type, x, y, rank === 'rare' ? 'normal' : rank, null, rank === 'magic' ? mods : []);
  }
}
const zoneFits = (z, x, y, r) => [[-r, -r], [r, -r], [-r, r], [r, r]].every(([a, b]) => z.map[Math.floor(y + b) * z.w + Math.floor(x + a)] === 1);

function spawnMob(z, type, x, y, rank, bossDef, mods = []) {
  // makeZone chiama spawnMob prima che G.zone sia aggiornata: si lavora su z
  const d = bossDef || MONSTERS[type];
  const L = z.level;
  // same curve as the items, plus a small edge so that old gear falls behind
  const hpK = power(L) * (1 + (L - 1) * .02);
  const dmgK = power(L) * (1 + (L - 1) * .015);
  const m = {
    type, def: d, rank, mods, x, y, r: d.r * (rank === 'rare' ? 1.3 : 1), h: d.h * (rank === 'rare' ? 1.3 : 1), color: d.color,
    maxHp: d.hp * hpK * (rank === 'rare' ? 4.5 : rank === 'magic' ? 2 : 1),
    dmg: d.dmg * dmgK * (rank === 'rare' ? 1.3 : 1) * (mods.includes('mighty') ? 1.4 : 1),
    spd: d.spd * (mods.includes('fast') ? 1.4 : 1),
    cd: rand(.5, 1.5), wind: 0, aggro: false, chill: 0, freeze: 0, freezeAcc: 0, stun: 0, stunAcc: 0, ignite: null, shock: 0, flash: 0, face: 0,
    name: rank === 'rare' ? `${d.name} ${mods.map(k => RARE_MODS[k].n).join(' e ')}` : d.name,
  };
  m.hp = m.maxHp;
  z.mobs.push(m);
  return m;
}
