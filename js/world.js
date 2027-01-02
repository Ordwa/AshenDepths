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
    if (fits(e.x + dx / steps, e.y, r) && !intoStairs(e, e.x + dx / steps, e.y)) e.x += dx / steps;
    if (fits(e.x, e.y + dy / steps, r) && !intoStairs(e, e.x, e.y + dy / steps)) e.y += dy / steps;
  }
}
const inBlock = (z, x, y, m = 0) => (z.blocks || []).some(([a, b, c, d]) => x > a - m && y > b - m && x < c + m && y < d + m);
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
const BOSS_EVERY = 3, SUMMONED = 100000;

// ---------- Persistent world ----------
// Floors are built from the world seed, so a floor seen once stays the same. The save only
// keeps what changed: dead monsters, opened chests, prayers, the return portal and the stash.
const newSeed = () => (Math.random() * 2147483647) | 0;
const WORLD_LAYOUT = 8; // 8: twenty-four creatures, five to a biome
const newWorld = () => ({ layout: WORLD_LAYOUT, stashBy5: true, seed: newSeed(), dead: {}, chests: {}, prayed: {}, cleansed: {}, portal: null, stash: [], stashSupplies: {}, ground: {}, seen: {}, doors: {}, chopped: {}, goblin: {} });

// ---------- What lies on the floor ----------
// Things left in a map stay for a while after you leave it, then they are gone.
const GROUND_LIFE = 3 * 60 * 1000;
const zoneKey = z => z.town ? 'town' : z.idx;
// called while in a map and when leaving it, so the countdown starts from the last time you were there
function keepGround(z) {
  const ground = G.p.world.ground, until = Date.now() + GROUND_LIFE;
  if (z.drops.length) ground[zoneKey(z)] = { until, drops: z.drops.filter(d => connected() || !goldTaken(d)).map(({ born, refused, ...d }) => d) };
  else delete ground[zoneKey(z)];
}
// ---------- Where you have been ----------
// The explored tiles of each map, stored as lengths of alternating unseen/seen runs.
function packSeen(seen) {
  const runs = [];
  for (let i = 0, value = 0, n = 0; i <= seen.length; i++) {
    if (i < seen.length && seen[i] === value) n++;
    else { runs.push(n.toString(36)); value ^= 1; n = 1; }
  }
  return runs.join('.');
}
function unpackSeen(text, seen) {
  let i = 0;
  String(text).split('.').forEach((run, k) => { const n = parseInt(run, 36) || 0; if (k % 2) seen.fill(1, i, i + n); i += n; });
}
// everything a map must remember when you are not looking at it
function keepZone(z) {
  keepGround(z);
  G.p.world.seen[zoneKey(z)] = packSeen(z.seen);
}
function restoreZone(z) {
  restoreGround(z);
  const seen = G.p.world.seen[zoneKey(z)];
  if (seen) unpackSeen(seen, z.seen);
}

function restoreGround(z) {
  const ground = G.p.world.ground;
  for (const k in ground) if (ground[k].until < Date.now()) { const dear = ground[k].drops.filter(d => d.type === 'supply' && (essenceOf(d.kind) || SUPPLIES[d.kind]?.frag)); if (dear.length) ground[k].drops = dear; else delete ground[k]; } // what is found only once waits
  const kept = ground[zoneKey(z)];
  if (!kept) return;
  z.drops.push(...kept.drops.map(d => ({ ...d, born: G.t - 10 })));
  // the camp has grown: what lay where there is now a tree or a wall comes to the fire
  if (z.town) for (const d of z.drops) if (z.map[Math.floor(d.y) * z.w + Math.floor(d.x)] !== 1 || inBlock(z, d.x, d.y)) { d.x = z.start.x + Math.random(); d.y = z.start.y + Math.random(); }
}

// runs `fn` with Math.random replaced by a generator that depends only on the seed and `key`
function seeded(key, fn) {
  let a = (G.self.world.seed + Math.imul(key + 1, 2654435761)) | 0;
  const real = Math.random;
  Math.random = () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  try { return fn(); } finally { Math.random = real; }
}

// Floors come in groups of BOSS_EVERY that share boss and theme. All bosses show up once
// before any of them repeats, in an order fixed by the world seed.
const groupOf = idx => Math.floor(idx / BOSS_EVERY);
function bossFor(group) {
  const wild = G.self.world.wild === 2;
  if (!wild) { // the world of the lesson: the wood, then the others
    if (group === 0) return 'oldoak';
    group--;
  }
  const ids = Object.keys(BOSSES).filter(k => wild || !BOSSES[k].tutorial), n = ids.length;
  const order = cycle => seeded(100000 + cycle, () => {
    const list = ids.map(k => [Math.random(), k]).sort().map(x => x[1]);
    // the carpenter's trees are only in the wood: it is never far from the entrance
    if (wild && !cycle) { list.splice(list.indexOf('oldoak'), 1); list.splice(Math.floor(Math.random() * 3), 0, 'oldoak'); }
    return list;
  });
  const cycle = Math.floor(group / n), list = order(cycle);
  if (cycle && list[0] === order(cycle - 1)[n - 1]) [list[0], list[1]] = [list[1], list[0]];
  return list[group % n];
}

function zoneMeta(idx) {
  const floor = idx + 1, boss = bossFor(groupOf(idx)), themeKey = BOSSES[boss].theme, theme = THEMES[themeKey];
  return { theme, themeKey, bossId: boss, name: theme.name, level: floor, boss: floor % BOSS_EVERY === 0 };
}

// the floors of the lesson: the wood of a game that has not been home yet
// G.self: on behalf of a guest G.p is only an outline, without a world
const inWood = idx => !G.self.world.wild && idx < TUT_FLOORS;
// called on reaching the camp once the Old Stump has fallen: the dungeon is drawn again from the
// top, as an ordinary one. Only what is kept at camp stays.
function goWild() {
  const p = G.p, w = p.world;
  if (w.wild === 2 || NET.home || !p.bestiary.oldoak) return false;
  const led = !!w.portal;
  Object.assign(w, { wild: 2, dead: {}, chests: {}, prayed: {}, cleansed: {}, stairs: {}, doors: {}, chopped: {}, goblin: {}, portal: null,
    ground: w.ground.town ? { town: w.ground.town } : {}, seen: w.seen.town ? { town: w.seen.town } : {} });
  p.zoneIdx = 0;
  if (hosting()) sendWorld();
  return led; // a portal led to a floor that is gone
}

// The first floors are a warm-up: fewer and weaker monsters, up to full strength on floor RULES.foes.easyUntil.
const ramp = (level, from) => from + (1 - from) * Math.min(1, (level - 1) / Math.max(1, RULES.foes.easyUntil - 1));
// Players sharing a floor: monsters toughen with them. Only one until multiplayer exists.
const playersOnFloor = () => 1;

// from the third boss on, biomes weaken you and sanctuaries appear
const HARD_GROUP = 2;

function carve(map, W, x, y, w, h) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++)
    if (i > 0 && j > 0 && i < W - 1 && j < W - 1) map[j * W + i] = 1;
}

function emptyZone(W) {
  return { w: W, h: W, map: new Uint8Array(W * W), flow: new Int16Array(W * W), seen: new Uint8Array(W * W), mobs: [], shots: [], hazards: [], drops: [], fx: [], texts: [], npcs: [], doors: [], portal: null, campPortal: null, boss: null };
}

// where things stand in camp: a round clearing (x, y, r) in a map `size` tiles wide, drawn out by `long`
// tiles along both axes, which on the screen is straight down
const CAMP = { size: 46, x: 20, y: 20.5, r: 14.5, long: 5, fire: { x: 19.5, y: 20.5 }, merchant: { x: 10.6, y: 18.4 }, hut: { x: 9.2, y: 24.2 }, stash: { x: 10.9, y: 24.3 }, stone: { x: 14.5, y: 13.5 },
  start: { x: 21.3, y: 21.9 }, portal: { x: 28.1, y: 18.2 }, road: { x: 20, y: 28.2 } };
const inClearing = (x, y, more = 0) => { const a = x + .5 - CAMP.x, b = y + .5 - CAMP.y, k = clamp((a + b) / 2, 0, CAMP.long); return Math.hypot(a - k, b - k) < CAMP.r + more; };
// how far towards the viewer a thing of the camp's edge stands: below 0 behind, 0 along the sides, above 0 in front
const campSide = d => { const s = d.x + d.y - CAMP.x - CAMP.y; return (s - clamp(s, 0, CAMP.long * 2)) * .66; };
// n places evenly along the edge: f(i, side, at), where at(r) is the point r tiles out from the middle line
function campEdge(n, f) {
  const R = CAMP.r, arc = Math.PI * R, straight = CAMP.long * Math.SQRT2, all = 2 * (arc + straight);
  for (let i = 0; i < n; i++) {
    let s = i / n * all, a = -Math.PI / 4, k = 0; // the near half, a side, the far half, the other side
    if (s < arc) { a += s / R; k = CAMP.long; }
    else if ((s -= arc) < straight) { a = Math.PI * .75; k = CAMP.long * (1 - s / straight); }
    else if ((s -= straight) < arc) a = Math.PI * .75 + s / R;
    else k = CAMP.long * (s - arc) / straight;
    const c = Math.cos(a), d = Math.sin(a);
    f(i, Math.abs(c + d) < .001 ? 0 : c + d, r => ({ x: CAMP.x + k + c * r, y: CAMP.y + k + d * r }));
  }
}
// what the hero cannot walk through, as rectangles finer than a tile: [x0, y0, x1, y1]
const around = (o, x0, y0, x1, y1) => [o.x + x0, o.y + y0, o.x + x1, o.y + y1];
const CAMP_BLOCKS = [
  around(CAMP.merchant, -1.1, -1.7, 1.05, 1.7), around(CAMP.merchant, -.4, 1.6, .5, 2.2), around(CAMP.merchant, .5, -2, 1.6, -1.3), // the stall, its barrel, its sacks
  around(CAMP.hut, -1.9, -1.25, 1.15, 1.45), around(CAMP.hut, 1.15, -1.3, 1.9, -.35), around(CAMP.hut, 1.1, .95, 1.6, 1.4),          // the storehouse and what is stacked round it
];

function makeTown() {
  const z = emptyZone(CAMP.size), W = CAMP.size;
  // a round clearing in the woods, open to the night sky
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (inClearing(x, y)) z.map[y * W + x] = 1;
  z.town = true; z.name = 'Accampamento';
  z.theme = THEMES.camp; z.level = 1;
  z.start = { ...CAMP.start }; z.blocks = [...CAMP_BLOCKS];
  // scenery; `solid` props block the tile they stand on
  z.decor = [
    { type: 'fire', ...CAMP.fire, solid: true },
    { type: 'log', x: CAMP.fire.x - 1.9, y: CAMP.fire.y - .3 }, { type: 'log', x: CAMP.fire.x + 2.3, y: CAMP.fire.y + 1.1 },
    { type: 'hut', x: CAMP.hut.x, y: CAMP.hut.y, solid: true }, 
    // for now only scenery: one day it will take you into another player's world
    { type: 'waystone', x: CAMP.stone.x, y: CAMP.stone.y, solid: true },
  ];
  // the trees on the near side stand further back, so they do not hide the camp
  campEdge(97, (i, side, at) => z.decor.push({ type: 'tree', ...at(CAMP.r + .7 + (i % 3) * .9 + (side > .3 ? 1.9 : 0)), size: .85 + (i * 7 % 5) * .09 }));
  campEdge(72, (i, side, at) => { if (side <= 0) z.decor.push({ type: 'deep', v: i % 5, ...at(CAMP.r + 3.9 + (i % 3) * 1.1) }); });
  campEdge(83, (i, side, at) => z.decor.push({ type: 'bush', v: i % 12, shade: side > .5, ...at(CAMP.r + (side > .3 ? 2.1 + (i % 3) * .8 : .4 + (i % 3) * .4)) }));
  z.decor.forEach(d => { if (d.solid) z.map[Math.floor(d.y) * W + Math.floor(d.x)] = 0; });
  for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) z.map[Math.floor(CAMP.stone.y + y) * W + Math.floor(CAMP.stone.x + x)] = 0; // the dais of the Travel Stone
  // the dungeon gate takes the ground it is built on, and no tree grows against it
  for (let y = GATE.y - GATE.depth; y < GATE.y; y++) for (let x = GATE.x; x < GATE.x + GATE.w; x++) z.map[y * W + x] = 0;
  z.decor = z.decor.filter(d => !['tree', 'bush'].includes(d.type) || Math.hypot(d.x - GATE.door, d.y - GATE.y + 1) > (d.type === 'bush' ? 2.6 : 3));
  // upper left (facing the gate): merchant and storage
  z.npcs.push({ ...CAMP.merchant, name: 'Miriel, mercante', type: 'vendor' });
  z.npcs.push({ ...CAMP.stash, name: 'Deposito', type: 'stash' });
  z.npcs.push({ ...CAMP.fire, name: '', type: 'fire' });
  z.npcs.push({ ...CAMP.stone, name: '', type: 'travel' });
  welcomeCaptive(z);
  // the way down: a gate in the rock, on the upper right side of the clearing
  z.portal = { x: GATE.door, y: GATE.y + .5, to: 'entrance', label: 'Ingresso del dungeon' };
  const back = G.p.world.portal;
  if (back) z.campPortal = { ...CAMP.portal, to: 'return', label: `Il tuo portale (piano ${back.idx + 1})` };
  return z;
}

function makeZone(idx) {
  const meta = zoneMeta(idx), w = G.p.world;
  const z = seeded(idx, () => generateFloor(idx, meta));
  if (idx === 0 && inWood(0)) z.up = null; // the lesson starts here: no way back
  // ids follow the generation order, which the seed makes repeatable
  z.mobs.forEach((m, i) => m.id = i);
  z.nextId = SUMMONED; // monsters summoned later get their own numbers
  const dead = new Set(w.dead[idx] || []);
  z.mobs = z.mobs.filter(m => !dead.has(m.id));
  const chest = z.npcs.find(n => n.type === 'chest');
  if (chest && w.chests[idx]) chest.open = true;
  const statue = z.npcs.find(n => n.type === 'statue');
  if (statue) { statue.used = !!w.prayed[idx]; z.mobs = z.mobs.filter(m => m.rank === 'boss' || dist(m, statue) > 5); }
  if (z.boss && !z.mobs.includes(z.boss)) { z.boss = null; openBossGates(z); }
  // the player's own portal stands where it was opened, until another one replaces it
  if (!z.boss) z.doors.forEach((d, i) => d.kind === 'boss' && setDoorOpen(z, i)); // the guardian is gone
  restoreDoors(z);
  placeGoblin(z, meta);
  placeEvent(z, meta);
  // opened before the floors were drawn anew: it now stands by the entrance
  if (w.portal && w.portal.idx === idx && w.portal.moved) w.portal = { idx, x: z.start.x + 2, y: z.start.y + 2 };
  if (w.portal && w.portal.idx === idx) z.campPortal = { x: w.portal.x, y: w.portal.y, to: 'town', label: 'Accampamento', own: true };
  return z;
}

// after a boss: two gates around the room center, far enough apart not to be confused
function openBossGates(z) {
  // after the wood's guardian a wagon waits to drive you back to camp: the gem still sleeps
  // it is the only way on: the ground holds, there is no hole to jump into
  if (inWood(z.idx) && z.idx === TUT_FLOORS - 1) { z.out = { x: z.exit.x - 2, y: z.exit.y + 2, to: 'up', camp: true }; return; }
  z.portal = { x: z.exit.x + 2, y: z.exit.y - 2, to: 'next', label: 'Salta giù' };
}

// How big a floor is. Every three floors there are two rooms more, and the rooms slowly widen; the
// grid they stand on grows with them. The wood of the lesson stays small.
const ROOMS_MAX = 40, CELL = 22;
function floorSize(idx) {
  const d = inWood(idx) ? 0 : idx, count = inWood(idx) ? 9 : Math.min(ROOMS_MAX, 18 + 2 * Math.floor(d / 3));
  return { count, side: Math.ceil(Math.sqrt(count * 1.7)), wider: Math.min(3, Math.floor(d / 9)) };
}

function generateFloor(idx, meta) {
  const { count, side, wider } = floorSize(idx), W = 4 + side * CELL, z = emptyZone(W);
  Object.assign(z, { idx, name: meta.name, level: meta.level, theme: meta.theme, themeKey: meta.themeKey });
  // rooms on a square grid, strung along a random walk
  const cell = CELL;
  let path = [];
  for (let tries = 0; path.length < count && tries < 3000; tries++) {
    path = [[randi(0, side - 1), side - 1]];
    while (path.length < count) {
      const [cx, cy] = path[path.length - 1];
      const next = [[1, 0], [-1, 0], [0, -1], [0, -1], [0, 1]].map(([dx, dy]) => [cx + dx, cy + dy])
        .filter(([x, y]) => x >= 0 && y >= 0 && x < side && y < side && !path.some(([a, b]) => a === x && b === y));
      if (!next.length) break; // walked into a corner: start over
      path.push(pick(next));
    }
  }
  const rooms = path.map(([i, j], n) => {
    const last = n === path.length - 1;
    // the guardian's hall is large, and so is the room where the very first lesson takes place
    const big = (last && meta.boss) || (inWood(idx) && idx === 0 && n === 0);
    const w = big ? 19 : randi(10, 16) + wider, h = big ? 19 : randi(10, 16) + wider;
    const x = clamp(2 + i * cell + Math.floor((cell - w) / 2), 1, W - w - 1);
    const y = clamp(2 + j * cell + Math.floor((cell - h) / 2), 1, W - h - 1);
    return { x, y, w, h, cx: Math.floor(x + w / 2), cy: Math.floor(y + h / 2) };
  });
  rooms.forEach(r => carve(z.map, W, r.x, r.y, r.w, r.h));
  z.rooms = rooms;
  const corridor = (a, b) => {
    carve(z.map, W, Math.min(a.cx, b.cx) - 1, a.cy - 1, Math.abs(a.cx - b.cx) + 3, 3);
    carve(z.map, W, b.cx - 1, Math.min(a.cy, b.cy) - 1, 3, Math.abs(a.cy - b.cy) + 3);
  };
  // ogni stanza si collega alla precedente più vicina (così tutto è raggiungibile)
  for (let n = 1; n < rooms.length; n++) corridor(rooms[n - 1], rooms[n]);
  // doors: one on the guardian's hall, one that closes the first room of the game
  if (meta.boss) addDoor(z, rooms[rooms.length - 1], 'boss');
  if (inWood(idx) && idx === 0) addDoor(z, rooms[0], 'wood');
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
  // the first floor after a guardian has no way back up: what is beaten stays behind
  z.up = idx && idx % BOSS_EVERY === 0 ? null : upStairsAt(z.start);

  rooms.forEach((r, n) => {
    if (n === 0 || (meta.boss && n === rooms.length - 1)) return;
    if (inWood(idx)) { if (n % 2 && n <= 5) fillRoom(z, r, 2); return; } // three small groups
    fillRoom(z, r);
  });
  // forziere in una stanza a caso (nel bosco: nella seconda, per non mancarlo)
  const any = rooms[randi(1, rooms.length - 2)], cr = inWood(idx) ? rooms[1] : any;
  z.npcs.push({ x: cr.x + 1.5, y: cr.y + 1.5, name: 'Forziere', type: 'chest', color: '#b8893a' });

  if (meta.boss) z.boss = spawnMob(z, 'boss', end.cx + .5, end.cy + .5, 'boss', BOSSES[meta.bossId]);
  else {
    z.portal = { x: z.exit.x, y: z.exit.y, to: 'next', label: 'Scendi' };
  }
  if (groupOf(idx) >= HARD_GROUP && (meta.boss || Math.random() < RULES.packs.sanctuary)) {
    const r = rooms[randi(1, rooms.length - 2)];
    const n = { x: r.cx - 1.5, y: r.cy + 1.5, name: 'Santuario', type: 'statue' };
    z.npcs.push(n); (z.blocks || (z.blocks = [])).push(around(n, -.6, -.6, .6, .6)); // solid, like the camp's structures
  }
  // the mimic: one a floor at most, where a chest would stand, in a room that has not got the real one
  if (z.theme.mobs.includes('mimic') && !inWood(idx) && Math.random() < RULES.packs.mimic) {
    const others = rooms.slice(1, -1).filter(r => r !== any);
    if (others.length) { const r = others[randi(0, others.length - 1)]; spawnMob(z, 'mimic', r.x + 1.5, r.y + 1.5, 'normal'); }
  }
  return z;
}

// Who waits in a room. A room has a budget that grows with the floor and a little with its size, and
// every creature costs as much as it is dangerous. First comes the chance of one dangerous creature, never
// two; the rest of the budget goes to normal and harmless ones, and the deeper the floor the more the
// normal ones take the place of the harmless. One kind for each size, so that a room reads at a glance.
const threatShare = (L, R = RULES.packs) => {
  const big = L < R.bigFrom ? 0 : Math.min(R.bigMax, R.bigChance + (L - R.bigFrom) * R.bigDeeper);
  return { big, even: Math.min(R.evenMax, R.evenChance + (L - 1) * R.evenDeeper) };
};
function planRoom(level, area, mobs) {
  const R = RULES.packs, share = threatShare(level), plan = [], count = {};
  // who is at home here is drawn twice as often; of the normal ones there may be two kinds
  const draw = (t, not) => pick([mobs[0], ...mobs].filter(k => MONSTERS[k].threat === t && k !== not)), big = draw('big'), small = draw('small'), even = draw('even'), other = draw('even', even) || even;
  let left = Math.min(R.budgetMax, R.budget + (level - 1) * R.budgetDeeper) * clamp(area / 190, .8, 1.25) * rand(.85, 1.15) * (1 + .6 * (playersOnFloor() - 1));
  const add = (t, kind) => { plan.push(kind); count[t] = (count[t] || 0) + 1; left -= R.cost[t]; };
  // whoever is dangerous is never alone: at least two others stand with it
  if (big && Math.random() < share.big) { add('big', big); left = Math.max(left, 2 * R.cost.small); }
  while (left >= .5 && plan.length < R.crowd) {
    const room = left >= R.cost.even + (count.big && plan.length < 2 ? R.cost.small : 0);
    if (even && (count.even || 0) < R.evenCrowd && (!small || room && Math.random() < share.even)) add('even', (count.even || 0) % 3 === 2 ? other : even);
    else if (small) add('small', small); else break;
  }
  return plan;
}
function fillRoom(z, r, few) {
  const R = RULES.packs, L = z.level, plan = few ? Array(few).fill(pick(z.theme.mobs.filter(k => MONSTERS[k].threat !== 'big' && k !== 'mimic'))) : planRoom(L, r.w * r.h, z.theme.mobs.filter(k => k !== 'mimic'));
  const led = plan.some(k => MONSTERS[k].threat === 'big'), roll = Math.random();
  // a yellow creature leads the rooms where there is nobody dangerous; none on floor 1
  const rare = L === 1 || few || led ? 0 : (R.rareChance + Math.min(.15, (L - 1) * R.rareDeeper)) * 1.5 * ramp(L, .2), magic = R.magicChance * ramp(L, .4);
  const rank = roll < rare ? 'rare' : roll < rare + magic ? 'magic' : 'normal', mods = rank === 'normal' ? [] : [pick(Object.keys(RARE_MODS))];
  // in a blue room one kind is blue, never the dangerous one; the yellow one is the strongest there
  const groups = [...new Set(plan)], blue = pick(groups.filter(k => MONSTERS[k].threat !== 'big')), chief = plan.findIndex(k => MONSTERS[k].threat === 'even');
  // each kind keeps together, the dangerous one in the middle of the room
  const spots = new Map(groups.map(k => [k, MONSTERS[k].threat === 'big' ? [r.cx + .5, r.cy + .5] : [rand(r.x + 2, r.x + r.w - 2), rand(r.y + 2, r.y + r.h - 2)]]));
  plan.forEach((type, n) => {
    const [px, py] = spots.get(type), rad = Math.min(MONSTERS[type].r, .45);
    let x = px + rand(-1.8, 1.8), y = py + rand(-1.8, 1.8), tries = 0;
    while (!zoneFits(z, x, y, rad) && tries++ < 20) { x = rand(r.x + 1, r.x + r.w - 1); y = rand(r.y + 1, r.y + r.h - 1); }
    if (!zoneFits(z, x, y, rad)) return;
    if (rank === 'rare' && n === Math.max(0, chief)) spawnMob(z, type, x, y, 'rare', null, mods.concat(pick(Object.keys(RARE_MODS).filter(k => !mods.includes(k)))));
    else if (rank === 'magic' && type === blue) spawnMob(z, type, x, y, 'magic', null, mods);
    else spawnMob(z, type, x, y, 'normal');
  });
}
const zoneFits = (z, x, y, r) => [[-r, -r], [r, -r], [-r, r], [r, r]].every(([a, b]) => z.map[Math.floor(y + b) * z.w + Math.floor(x + a)] === 1);

// life, damage and pace of a monster: same curve as the items, plus a small edge so that old gear falls behind
function mobNumbers(d, L, rank, mods) {
  const R = RULES.foes, party = playersOnFloor() - 1, has = k => mods.includes(k);
  const step = Math.min(BOSS_CURVE.hp.length - 1, Math.floor((L - 1) / BOSS_EVERY)), curve = rank === 'boss' ? [BOSS_CURVE.hp[step], BOSS_CURVE.dmg[step]] : [FOE_CURVE.hp[step], 1];
  return {
    maxHp: d.hp * power(L) * (1 + (L - 1) * R.hpGrowth) * ramp(L, R.easyHp) * (1 + R.partyHp * party) * (rank === 'rare' ? R.rareHp : rank === 'magic' ? R.magicHp : 1) * curve[0],
    dmg: d.dmg * power(L) * ramp(L, R.easyDamage) * R.damage * (1 + R.partyDamage * party) * (rank === 'rare' ? R.rareDamage : 1) * (has('mighty') ? R.mighty : 1) * curve[1],
    spd: d.spd * (has('fast') ? R.fast : 1),
  };
}
function spawnMob(z, type, x, y, rank, bossDef, mods = []) {
  // makeZone chiama spawnMob prima che G.zone sia aggiornata: si lavora su z
  const d = bossDef || MONSTERS[type];
  const L = z.level;
  const m = {
    type, def: d, rank, mods, x, y, r: d.r * (rank === 'rare' ? 1.3 : 1), h: d.h * (rank === 'rare' ? 1.3 : 1), color: d.color,
    ...mobNumbers(d, L, rank, mods),
    cd: rand(.5, 1.5), wind: 0, aggro: false, chill: 0, freeze: 0, freezeAcc: 0, stun: 0, stunAcc: 0, ignite: null, shock: 0, flash: 0, face: 0,
    name: rank === 'rare' ? `${d.name} ${mods.map(k => RARE_MODS[k].n).join(' e ')}` : d.name,
  };
  m.hp = m.maxHp;
  if (z.nextId) m.id = z.nextId++;
  z.mobs.push(m);
  return m;
}
