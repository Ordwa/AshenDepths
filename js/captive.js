'use strict';
// The room of the Cages: a small goblin behind bars. Freed once, he runs
// all the way to the stairs that lead up, through rooms and corridors, and is found at camp after that.

const CAPTIVE = {
  name: 'Prigioniero', known: 'Skrizzo', speed: 12.5, // tiles a second: nobody keeps up, not even running with the best boots
  at: { x: 24.4, y: 23.6 }, // his place in the camp
  plea: 'Psst! Tu non hai le chiavi alla cintura: non sei uno di loro. Il chiavistello è dalla tua parte. Tira, tira!',
  bye: 'Grazie! Skrizzo ringrazia!',
  camp: ['Sei tu! Quello fuori dalla gabbia! Io sono Skrizzo.', 'Qui c\'è il fuoco e nessuno mi conta le costole. Resto, se non ti do fastidio.', 'Il ceppo me lo tengo. Quando corro fa un bel rumore.'],
};
{
  // the cage in two halves, so that whoever is inside stands between the bars behind and those in front
  const I = ['#14141a', '#2c2c36', '#4e4c5a', '#7e7a88', '#b8b2bc'], RUST = '#8a4a2c', R = .95, TOP = 33;
  const bar = (k, u, v, h0 = 3, h1 = TOP) => { const [x, y] = k.at(u, v); k.g.r(I[1], x, y - h1, 3, h1 - h0); k.g.r(I[3], x, y - h1, 1, h1 - h0); if (WILD.rnd(u * 31, v * 17) > .55) k.g.r(RUST, x + 1, y - h0 - 6 - WILD.rnd(u * 9, v * 5) * 12, 1, 4); };
  const rail = (k, a, b) => { k.line(I[0], [...a.slice(0, 2), a[2] - 1], [...b.slice(0, 2), b[2] - 1], 3); k.line(I[3], a, b); };
  const kit = g => ({ g, ...isoKit(g, 34, 60) });
  const back = () => paint(68, 84, g => { const k = kit(g);
    k.box(-1.2, -1.2, 1.2, 1.2, 0, 3, '#5a4a4c', '#3e3236', '#2a2024'); for (const t of [-.4, .4]) { k.line('#3a2e32', [t, -1.2, 3], [t, 1.2, 3]); k.line('#3a2e32', [-1.2, t, 3], [1.2, t, 3]); } k.line('#7a686a', [-1.2, 1.2, 3], [1.2, 1.2, 3]);
    for (let i = 0; i < 34; i++) { const u = WILD.rnd(i, 1) * 1.5 - .85, v = WILD.rnd(i, 2) * 1.5 - .85, [x, y] = k.at(u, v, 3); g.r(['#8a6a30', '#b8944a', '#d8b868'][i % 3], x, y, 2 + i % 3, 1); }
    { const [x, y] = k.at(.55, -.5, 3); g.r('#4a2e1c', x - 3, y - 3, 7, 3); g.r('#86623e', x - 3, y - 4, 7, 1); g.r('#2a1a10', x - 2, y - 4, 5, 1); }
    for (let t = -R; t <= R + .01; t += R / 2) { bar(k, t, -R); bar(k, -R, t); } for (const h of [5, 18, TOP]) { rail(k, [-R, -R, h], [R, -R, h]); rail(k, [-R, -R, h], [-R, R, h]); } });
  const front = open => paint(68, 84, g => { const k = kit(g);
    for (let t = -R; t <= R + .01; t += R / 2) bar(k, R, t); for (const h of [5, 18]) rail(k, [R, -R, h], [R, R, h]);
    // the door is the face on the left: shut with a bolt, or swung out on the hinge at its near corner
    const A = [-R, R], dir = open ? [-.15, 1] : [1, 0], at = t => [A[0] + dir[0] * t * 2 * R * (open ? .75 : 1), A[1] + dir[1] * t * 2 * R * (open ? .75 : 1)];
    for (const t of [0, .25, .5, .75, 1]) bar(k, ...at(t), 3, TOP - 4); for (const h of [5, 18, TOP - 4]) rail(k, [...at(0), h], [...at(1), h]);
    { const [x, y] = k.at(...at(open ? .9 : .8), 17); g.r(I[0], x - 3, y - 4, 8, 8); g.r('#8c6420', x - 2, y - 3, 6, 6); g.r('#ecd078', x - 2, y - 3, 5, 1); g.r('#1c120a', x, y - 1, 2, 3); }
    for (const [u, v] of [[-R, R], [R, R], [R, -R]]) { const [x, y] = k.at(u, v); g.r(I[0], x - 1, y - TOP - 1, 6, TOP); g.r(I[2], x, y - TOP - 1, 4, TOP); g.r(I[4], x, y - TOP - 1, 1, TOP - 2); g.r(RUST, x + 2, y - 9, 2, 5); }
    for (const h of [TOP]) { rail(k, [-R, R, h], [R, R, h]); rail(k, [R, -R, h], [R, R, h]); }
    // the roof: crossed bands, spikes at the corners
    for (const t of [-.32, .32]) { rail(k, [t * 2 * R, -R, TOP + 1], [t * 2 * R, R, TOP + 1]); rail(k, [-R, t * 2 * R, TOP + 1], [R, t * 2 * R, TOP + 1]); }
    for (const [u, v] of [[-R, -R], [-R, R], [R, R], [R, -R]]) { const [x, y] = k.at(u, v, TOP); g.r(I[2], x, y - 3, 4, 3); g.r(I[3], x + 1, y - 7, 2, 5); g.r(I[4], x + 1, y - 8, 1, 3); } });
  const art = (id, make) => sprite('cage:' + id, () => WILD.aged(make(), { moss: 0, grain: .6, cool: .1 }));

  const drawCage = n => {
    const [sx, sy] = scr(n.x, n.y), free = n.freed, out = n.since === undefined ? 9 : G.t - n.since, shake = out < .35 ? Math.round(Math.sin(out * 60)) * U : 0;
    shadow(n.x, n.y, 1.2); glow(n.x, n.y, 30, 2.6 * flicker(5), '#e84838', .12, .5); blit(art('back', back), sx, sy, { lift: 23 });
    if (!free) { const hop = (G.t % 3.2) < .5 ? Math.abs(Math.sin(G.t % 3.2 / .5 * 6.28)) * 5 : 0, near = dist(n, G.p) < 4; blit(goblinSmall(Math.floor(G.t * 2.4) % 2, -1, near && hop > 0), sx, sy - 3 * U - (near ? hop : 0), { lift: 2, flip: G.p.x - G.p.y < n.x - n.y }); }
    blit(art('front' + (free && out > .2), () => front(free && out > .2)), sx + shake, sy, { lift: 23 });
    if (!free) say(n.name, sx, sy - 122, '#e8dcb8');
  };

  // ---------- The way out ----------
  // out of the door first, then along the map of the floor (wayFrom): no wall is ever crossed, nor the cage
  const flee = n => {
    const z = G.zone, goal = z.up || z.start, out = { x: n.x, y: n.y + 2 }, under = [], cx = Math.floor(n.x), cy = Math.floor(n.y);
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) { const c = y * z.w + x; under.push([c, z.map[c]]); z.map[c] = 0; }
    const way = wayFrom(goal, out); for (const [c, v] of under) z.map[c] = v;
    return way && { type: 'runaway', used: true, x: n.x, y: n.y, out, way, goal, t: 0, wait: .55, dir: 1, trail: 0 };
  };
  // in camp: off to the dungeon, or back from it, along the same ground
  const gateFoot = () => ({ x: GATE.door, y: GATE.y + 1.6 });
  window.errandScene = leaving => {
    const z = G.zone; if (!z?.town || NET.home) return;
    z.npcs = z.npcs.filter(n => n.type !== 'freed' && n.type !== 'errand' && n.type !== 'runaway');
    const from = leaving ? CAPTIVE.at : gateFoot(), goal = leaving ? gateFoot() : CAPTIVE.at, way = wayFrom(goal, from), done = () => settle(z);
    if (!way) return done();
    z.npcs.push({ type: 'runaway', used: true, x: from.x, y: from.y, way, goal, t: 0, wait: leaving ? .55 : .1, dir: 1, trail: 0, word: leaving ? 'Vado e torno!' : '', done });
  };
  // he stands in his place, or a word there says when he is due
  const settle = z => { z.npcs = z.npcs.filter(n => n.type !== 'freed' && n.type !== 'errand');
        if (NET.home ? NET.hostSkrizzo : skrizzoHome()) z.npcs.push({ ...CAPTIVE.at, name: CAPTIVE.known, type: 'freed' }); else if (!NET.home &&
          errandOut()) z.npcs.push({ ...CAPTIVE.at, type: 'errand', used: true }); return z; };
  const drawErrand = n => { if (!errandOut() || dist(n, G.p) > 5) return; const [sx, sy] = scr(n.x, n.y); say(`Skrizzo torna tra ${errandLeft()}`, sx, sy - 20, '#e8dcb8'); };
  function stepRunaway(r, dt) {
    const z = G.zone, W = z.w; r.t += dt;
    if (r.t < r.wait) return;
    if (r.gone !== undefined) { r.gone += dt; if (r.gone > (z.up ? .45 : 0)) { if (!r.done || errandOut()) burst(r.x, r.y, '#c8bca8', z.up ? 6 : 18); z.npcs = z.npcs.filter(o => o !== r); r.done?.(); } return; }
    let go = CAPTIVE.speed * Math.min(1, .35 + (r.t - r.wait) * 1.6) * dt;
    if (r.out) { const s = Math.min(go, r.out.y - r.y); r.y += s; go -= s; r.dir = -1; if (r.y >= r.out.y - .01) r.out = null; }
    while (go > 0) {
      let c = Math.floor(r.y) * W + Math.floor(r.x); const end = r.way[c] === c || r.way[c] < 0;
      if (end || dist(r, r.goal) < 1.1) { r.gone = 0; break; }
      // he cuts a corner only if the tiles he cuts through are on his map: no wall, no cage
      let to = r.way[c]; const two = r.way[to], a = two % W - c % W, b = Math.floor(two / W) - Math.floor(c / W);
      if (a && b && r.way[c + a] >= 0 && r.way[c + b * W] >= 0) to = two;
      const tx = to % W + .5, ty = Math.floor(to / W) + .5, dx = tx - r.x, dy = ty - r.y, d = Math.hypot(dx, dy) || 1, s = Math.min(.25, go, d); r.x += dx / d * s; r.y += dy / d * s; go -= s; if (Math.abs(dx - dy) > .2) r.dir = dx - dy > 0 ? 1 : -1;
    }
    r.trail -= dt; if (r.trail < 0) { r.trail = .07; mote(r.x, r.y, 2, '#a89a88', .5, 24, .35); }
  }
  const drawRunaway = r => {
    const climb = r.gone ? r.gone / .45 : 0, [sx, sy] = scr(r.x, r.y), moving = r.t >= r.wait, step = Math.floor(G.t * 16) % 4;
    if (!climb) shadow(r.x, r.y, .3); ctx.globalAlpha = 1 - climb * climb;
    blit(goblinSmall(0, moving ? step : -1, true), sx - climb * 6, sy - climb * 40 - (moving ? (step % 2) * U : Math.abs(Math.sin(r.t * 14)) * 6), { lift: 2, flip: r.dir < 0 }); ctx.globalAlpha = 1;
    if (r.t < 1.3 && r.word !== '') say(r.word || CAPTIVE.bye, sx, sy - 56, '#d8f0a0');
  };
  // `quiet`: it had already happened before one came here
  function freeCaptive(n, quiet) {
    if (n.freed) return;
    n.freed = n.used = true; if (quiet) return;
    n.since = G.t; sfx('ok'); const r = flee(n); if (r) G.zone.npcs.push(r);
    log('Il piccolo goblin è libero. Chissà dove corre.', 'up');
  }
  const captiveOf = z => z?.npcs.find(n => n.type === 'captive');
  // it counts for the world one is in: a guest tells the host, in whose camp he will be found
  function openCage(n) {
    freeCaptive(n);
    if (NET.home) return netSend({ t: 'free' });
    G.self.world.captive = true; save();
  }
  function talkCaptive(n) {
    screen(`<h2>${n.name}</h2><div class="menu"><p class="hint">${CAPTIVE.plea}</p><button id="yes">Apri la gabbia</button><button id="no">Non ora</button></div>`, { back: unpause });
    $('no').onclick = unpause; $('yes').onclick = () => { unpause(); openCage(n); };
  }
  // at camp he speaks only when spoken to: one line each time, in turn; pressing again at once changes nothing
  function talkGuest(n) { if (!NET.home) return talkErrand(n); if (n.told !== undefined && G.t - n.told < 1.5) return; n.line = ((n.line ?? -1) + 1) % CAPTIVE.camp.length; n.told = G.t; sfx('ok'); }
  const drawGuest = n => { const [sx, sy] = scr(n.x, n.y); shadow(n.x, n.y, .3);
        blit(goblinSmall(Math.floor(G.t * 2) % 2, -1, n.told !== undefined && G.t - n.told < 1), sx, sy, { lift: 2, flip: G.p.x - G.p.y < n.x - n.y });
        say(n.told !== undefined && G.t - n.told < 5 ? CAPTIVE.camp[n.line] : n.name, sx, sy - 54, '#e8dcb8'); };

  Object.assign(window, { drawCaptive: n => ({ captive: drawCage, runaway: drawRunaway, freed: drawGuest, errand: drawErrand })[n.type](n), talkCaptive: n => (n.type === 'freed' ? talkGuest : talkCaptive)(n),
    stepCaptive(dt) { for (const r of G.zone.npcs.filter(n => n.type === 'runaway')) stepRunaway(r, dt); stepErrand(dt); },
    // in the camp, once he is free
    welcomeCaptive: z => z.npcs.some(n => n.type === 'runaway') || z.npcs.some(n => n.type === 'freed') === (NET.home ? !!NET.hostSkrizzo : skrizzoHome()) && !errandOut() ? z : settle(z),
    // what the host says of the cage: seen happening, unless it was so on arrival
    captiveFromHost(z, free) { const n = captiveOf(z), first = !z.cageTold; z.cageTold = true; if (n && free) freeCaptive(n, first); },
    captiveByGuest(z) { G.self.world.captive = true; const n = captiveOf(z); if (n) freeCaptive(n, z !== G.zone); save(); if (G.zone.town) welcomeCaptive(G.zone); },
    captiveTest: { flee, stepRunaway } });
}

// ---------- The event rooms ----------
// One on every guardian's floor, in a room that is neither the first nor the guardian's nor the
// sanctuary's: always the same for the same dungeon. 
const EVENTS = { blood: { name: CAPTIVE.name, type: 'captive', half: 1.15 } }; // the others are in events.js
function placeEvent(z, meta) {
  const e = EVENTS[meta.themeKey]; if (!e || !meta.boss || inWood(z.idx)) return;
  const inside = (r, o) => o.x >= r.x && o.x < r.x + r.w && o.y >= r.y && o.y < r.y + r.h, statue = z.npcs.find(n => n.type === 'statue');
  const rooms = z.rooms.slice(1, -1).filter(r => !statue || !inside(r, statue)); if (!rooms.length) return;
  const r = rooms[seeded(900000 + z.idx, () => Math.floor(Math.random() * rooms.length))], n = { x: r.cx + .5, y: r.cy + .5, name: e.name, type: e.type, station: e.station, event: true };
  z.mobs = z.mobs.filter(m => m.rank === 'boss' || dist(m, n) > 3.4);
  z.npcs.push(n); (z.blocks || (z.blocks = [])).push(around(n, -e.half, -e.half, e.half, e.half));
  if (e.type === 'captive' && G.self.world.captive) n.freed = n.used = true;
}
