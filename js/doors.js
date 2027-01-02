'use strict';
// Doors keep the parts of a floor apart: closed, nothing gets through them, neither people, nor
// monsters, nor arrows, nor sight. The hero opens them; they stay open. A tile under a closed
// door is marked 2 in the map.

const DOOR_TIME = .55;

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

const nearDoor = () => (G.zone.doors || []).find(d => !d.open && dist(d, G.p) < REACH.door);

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
function drawDoors(z, solids) {
  for (const d of z.doors || []) {
    const along = d.across === 'x' ? 'y' : 'x', n = d.tiles.length, t = since(d, 'open', d.open);
    d.openedAt = d.open ? G.t - t : 0;
    d.tiles.forEach(([tx, ty], k) => {
      if (!z.seen[ty * z.w + tx]) return;
      // the face sits on the middle line of its tiles; its picture starts at the upper end
      const [sx, sy] = along === 'x' ? scr(tx, ty + .5) : scr(tx + .5, ty);
      solids.push({ d: tx + ty + 1, f: () => {
        const piece = open => THINGS_AT.door(z.themeKey, z.theme, d.kind, k, n, open), img = piece(d.open), flip = along === 'y';
        // pixel (1, foot) of the picture is the foot of the face at its upper end
        const cx = flip ? sx - img.width * U / 2 + U : sx + img.width * U / 2 - U, foot = sy + (img.height - img.foot) * U;
        blitScenery(img, cx, foot, tx + ty + 1, { flip });
        const t = d.open ? G.t - (d.openedAt || -99) : 99, q = t / DOOR_TIME; // it sinks into the floor, shaking
        if (q < 1) { const shut = piece(false), h = Math.max(1, Math.round(shut.height * (1 - q * q))); ctx.imageSmoothingEnabled = false;
            const x = snap(cx - shut.width * U / 2 + Math.round(Math.sin(G.t * 50)) * U / 2), y = snap(foot - h * U); ctx.save();
            if (flip) { ctx.translate(2 * x + shut.width * U, 0); ctx.scale(-1, 1); } ctx.drawImage(shut, 0, 0, shut.width, h, x, y, shut.width * U, h * U); ctx.restore(); }
      } });
    });
  }
}
