'use strict';
// Doors keep the parts of a floor apart: closed, nothing gets through them, neither people, nor
// monsters, nor arrows, nor sight. The hero opens them; they stay open. A tile under a closed
// door is marked 2 in the map.

const DOOR_REACH = 2.2, DOOR_TIME = .55;

// Shuts every way into a room (there is one: see the floor's path).
function addDoor(z, room, kind) {
  const W = z.w, floor = (x, y) => x >= 0 && y >= 0 && x < W && y < W && z.map[y * W + x] === 1;
  const sides = [
    ['x', Array.from({ length: room.h }, (_, i) => [room.x - 1, room.y + i])], ['x', Array.from({ length: room.h }, (_, i) => [room.x + room.w, room.y + i])],
    ['y', Array.from({ length: room.w }, (_, i) => [room.x + i, room.y - 1])], ['y', Array.from({ length: room.w }, (_, i) => [room.x + i, room.y + room.h])],
  ];
  for (const [across, ring] of sides) {
    const tiles = ring.filter(([x, y]) => floor(x, y));
    if (!tiles.length) continue;
    const first = tiles[0], last = tiles[tiles.length - 1];
    // `across` is the direction you walk through it
    z.doors.push({ tiles, across, kind, open: false, x: (first[0] + last[0]) / 2 + .5, y: (first[1] + last[1]) / 2 + .5 });
    for (const [x, y] of tiles) z.map[y * W + x] = 2;
  }
}

function setDoorOpen(z, i) {
  const d = z.doors[i];
  if (!d || d.open) return false;
  d.open = true;
  for (const [x, y] of d.tiles) z.map[y * z.w + x] = 1;
  return true;
}
// the floor remembers what has been opened
function restoreDoors(z) {
  const open = (G.p.world.doors || {})[z.idx] || [];
  open.forEach(i => setDoorOpen(z, i));
}
function keepDoor(z, i) {
  const all = G.p.world.doors || (G.p.world.doors = {}), list = all[z.idx] || (all[z.idx] = []);
  if (!list.includes(i)) list.push(i);
}

const nearDoor = () => (G.zone.doors || []).find(d => !d.open && dist(d, G.p) < DOOR_REACH);

function openDoor(d, told = false) {
  const z = G.zone, i = z.doors.indexOf(d);
  if (!setDoorOpen(z, i)) return;
  keepDoor(z, i);
  if (!told && connected()) netSend({ t: 'door', at: zoneKey(z), i });
  G.flowT = 0; // monsters find their way at once
  sfx('portal');
  for (const [x, y] of d.tiles) puff(x + .5, y + .5, '#a89c88', 4, 1.3);
  save();
}
// the other player opened one
function doorFromNet(m) {
  const z = [G.zone, NET.remote].find(o => o && zoneKey(o) === m.at);
  if (!z || !z.doors || !setDoorOpen(z, m.i)) return;
  keepDoor(z, m.i);
  if (z === G.zone) sfx('portal');
}

// ---------- Drawing ----------
// One tile of door: the face runs down and to the right (the other direction is the mirror image).
// part: 0, 1, 2 along the doorway, so that each sorts by its own depth.
function doorSprite(key, theme, kind, part, open) {
  return sprite(`door|${key}|${kind}|${part}|${open}`, () => paint(12, 44, g => {
    const [top, mid, dark] = theme.wall, boss = kind === 'boss';
    const P = (u, v) => [u, 36 + u / 2 - v]; // u along the doorway, v up
    const face = (color, pts) => g.p(color, pts.map(([u, v]) => P(u, v)));
    const post = (u0, u1) => { face(mid, [[u0, 0], [u1, 0], [u1, 32], [u0, 32]]); face(top, [[u0, 30], [u1, 30], [u1, 33], [u0, 33]]); face(dark, [[u0, 0], [u1, 0], [u1, 3], [u0, 3]]); };
    if (!open) {
      face(boss ? '#4a1c18' : '#7a4e2c', [[0, 0], [12, 0], [12, 28], [0, 28]]);
      for (let u = 2; u < 12; u += 4) g.l(boss ? '#2a0c0a' : '#4a2c17', [P(u, 0), P(u, 27)]);
      for (const v of [6, 20]) face('#3a3940', [[0, v], [12, v], [12, v + 3], [0, v + 3]]);
      for (let u = 1; u < 12; u += 4) for (const v of [7, 21]) g.r('#b9b6c2', ...P(u, v + 1), 1, 1);
      face(dark, [[0, 28], [12, 28], [12, 32], [0, 32]]); face(top, [[0, 31], [12, 31], [12, 33], [0, 33]]);
      if (part === 1) {
        if (boss) { const [x, y] = P(6, 15); g.e('#d8d0b4', x, y, 4, 3); g.r('#d8d0b4', x - 2, y + 2, 5, 3); g.r('#c8201c', x - 2, y - 1, 2, 2); g.r('#c8201c', x + 1, y - 1, 2, 2); }
        else { const [x, y] = P(4, 13); g.e('#e8b42c', x, y, 2, 2); g.r('#7a5208', x, y, 1, 1); }
      }
    }
    if (part === 0) post(0, 3);
    if (part === 2) post(9, 12);
  }));
}
function drawDoors(z, solids) {
  for (const d of z.doors || []) {
    const along = d.across === 'x' ? 'y' : 'x', n = d.tiles.length, t = since(d, 'open', d.open);
    d.openedAt = d.open ? G.t - t : 0;
    d.tiles.forEach(([tx, ty], k) => {
      if (!z.seen[ty * z.w + tx]) return;
      // the face sits on the middle line of its tiles; its picture starts at the upper end
      const [sx, sy] = along === 'x' ? scr(tx, ty + .5) : scr(tx + .5, ty), part = k === 0 ? 0 : k === n - 1 ? 2 : 1;
      solids.push({ d: tx + ty + 1, f: () => {
        const img = doorSprite(z.themeKey, z.theme, d.kind, part, d.open), flip = along === 'y';
        // pixel (1, 37) of the outlined picture is the foot of the face at its upper end
        const cx = flip ? sx - img.width * U / 2 + U : sx + img.width * U / 2 - U, foot = sy + (img.height - 37) * U;
        blitScenery(img, cx, foot, tx + ty + 1, { flip });
        const t = d.open ? G.t - (d.openedAt || -99) : 99, q = t / DOOR_TIME; // it sinks into the floor, shaking
        if (q < 1) { const shut = doorSprite(z.themeKey, z.theme, d.kind, part, false), h = Math.max(1, Math.round(shut.height * (1 - q * q))); ctx.imageSmoothingEnabled = false; const x = snap(cx - shut.width * U / 2 + Math.round(Math.sin(G.t * 50)) * U / 2), y = snap(foot - h * U); ctx.save(); if (flip) { ctx.translate(2 * x + shut.width * U, 0); ctx.scale(-1, 1); } ctx.drawImage(shut, 0, 0, shut.width, h, x, y, shut.width * U, h * U); ctx.restore(); }
      } });
    });
    if (!d.open && !d.tiles.every(([x, y]) => !z.seen[y * z.w + x]) && dist(d, G.p) < 3.5) {
      const [lx, ly] = scr(d.x, d.y);
      solids.push({ d: 1e9, f: () => say(d.kind === 'boss' ? 'La porta del guardiano' : 'Porta', lx, ly - 110, '#ffe2a8', '13px Georgia') });
    }
  }
}
