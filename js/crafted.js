'use strict';
// What the Workbench makes out of what creatures leave, and what each thing does when used.
// keep: it is never used up, it only rests. camp: it changes the camp instead of going to storage.
// single: one is enough.
// use: does the thing and returns true, or says why not.

const MADE = {
  boonAttack: 20, pactMore: 1.35, pactHurt: 1.2,     // Olio della furia, Patto del diavolo
  bombRadius: 2.6, bombPower: 1.7,                   // power: in lives of an ordinary creature of that floor
  baitTime: 8, baitRange: 9,
  globeRadius: 4.5, globeTime: 4, globeBoss: 1.2,
  turretTime: 20, turretWait: .7, turretRange: 7.5, turretPower: .22,
  heartTime: 3, heartLife: .3,
  threadTime: 60, cloakTime: 20, cloakRoll: .5, rest: 300, // seconds
  crateFrom: 10, crateTo: 15,                        // places over the 30 of the storehouse
};

// ---------- Effects that last for one floor ----------
// kept with the save, so leaving for the camp and coming back does not waste them
// a floor of one world: the same number in someone else's world is another floor
const boonPlace = () => `${G.self.world.seed}:${G.zone.idx}`;
const boon = name => { const p = G.self, z = G.zone; return !!p?.boons && !!z && !z.town && p.boons.at === boonPlace() && !!p.boons[name]; };
function giveBoon(name, text, color) {
  const p = G.p, at = boonPlace();
  if (boon(name)) { log('È già attivo su questo piano.'); return false; }
  if (p.boons?.at !== at) p.boons = { at };
  p.boons[name] = true;
  refresh(); auraFx(color); log(text, 'up');
  return true;
}
// how much life an ordinary creature has on this floor: what the made things measure themselves against
const ordinaryLife = () => mobNumbers(MONSTERS.raider, G.zone.level, 'normal', []).maxHp;
const madeHit = (power, elem, o = {}) => ({ dmg: { phys: 0, fire: 0, cold: 0, light: 0, [elem]: ordinaryLife() * power }, crit: 0, critMult: 1, stun: 1, freeze: 1, leech: 0, ...o });
// a point on the ground ahead, never inside a wall
function spotAhead(far) { const p = G.p, a = p.face; let s = { x: p.x, y: p.y }; for (let d = .3; d <= far; d += .3) { const n = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; if (!fits(n.x, n.y, .3)) break; s = n; } return s; }

// ---------- Pictures of the effects: squares and lines, never smooth rings ----------
function auraFx(color) {
  const p = G.p, bits = seeds(22);
  fxAdd(.9, { light: { x: p.x, y: p.y, r: 3, c: color, p: .3 }, air: k => { const [sx, sy] = scr(p.x, p.y); bits.forEach((b, i) => { const q = (k - b.s * .3) / .7; if (q <= 0 || q >= 1) return; ctx.globalAlpha = 1 - q; dotAt(sx + Math.cos(b.a) * (30 - q * 14) * b.d, sy - q * 62 - Math.sin(b.a) * 6, i % 3 ? color : '#ffffff', i % 4 ? 1 : 2); }); ctx.globalAlpha = 1; } });
}
// yellow smoke and fire thrown out in lumps, each one a square that swells, darkens and rises
function sulfurBlast(x, y, r) {
  const lumps = seeds(46), cols = ['#fff6c0', '#f4e070', '#ffb43c', '#ec6a1c', '#8a4a18', '#3a2c1c'];
  fxAdd(.7, { light: { x, y, r: r * 2.6, c: '#ffb43c', p: .4 },
    ground: k => { ctx.globalAlpha = fade(k, .4) * .7; lumps.forEach((b, i) => { const q = r * b.d * Math.min(1, k * 5), [sx, sy] = scr(x + Math.cos(b.a) * q, y + Math.sin(b.a) * q); dotAt(sx, sy, i % 3 ? '#2a1c0c' : '#6a5414', 4); }); ctx.globalAlpha = 1; },
    air: k => { lumps.forEach((b, i) => {
      const late = b.s * .22, t = clamp((k - late) / (1 - late), 0, 1); if (!t) return;
      const q = r * (1.15 - b.d * .9) * Math.min(1, t * 3), [sx, sy] = scr(x + Math.cos(b.a * 3) * q, y + Math.sin(b.a * 3) * q), heat = Math.min(5, Math.floor(t * 5 + (i % 3) * .6));
      ctx.globalAlpha = fade(t, .55); dotAt(sx, sy - 10 - t * 46 * b.s, cols[heat], Math.round((3 + 7 * b.d) * Math.min(1, t * 6) * (1 - t * .5)) || 1); dotAt(sx - U * 2, sy - 12 - t * 46 * b.s, cols[Math.max(0, heat - 1)], Math.round(3 * (1 - t)) || 1);
    }); ctx.globalAlpha = 1; } });
}
const madeSprite = (id, w, h, make) => sprite('made:' + id, () => WILD.aged(paint(w, h, make)));
const baitSprite = f => madeSprite('bait' + f, 16, 13, g => { g.p('#3a1410', [[2, 9], [4, 5], [9, 3], [13, 6], [14, 10], [11, 12], [4, 12]]); g.p('#8c4838', [[3, 8], [5, 5], [9, 4], [12, 7], [12, 10], [5, 11]]); g.p('#b87058', [[5, 6], [9, 5], [10, 7], [6, 9]]); g.l('#f2ead0', [[9, 4], [13, 1]], 2); g.r('#f2ead0', 12, 0, 3, 1); g.r('#8e9e42', 4, 9, 3, 2); g.r('#c4cc74', 8 + f, 8, 2, 1); });
const turretSprite = f => madeSprite('turret' + f, 24, 26, g => {
  for (const [x, c] of [[5, '#4a2e1c'], [19, '#4a2e1c'], [12, '#86623e']]) g.l(c, [[12, 15], [x, 24]], 2); g.r('#604228', 11, 10, 3, 7); g.r('#bc9238', 9, 15, 7, 2); g.r('#ecd078', 9, 15, 5, 1);
  g.p('#3a2418', [[3, 6], [16, 6], [18, 9], [16, 12], [3, 12]]); g.p('#86623e', [[4, 7], [15, 7], [16, 9], [4, 9]]); g.l('#b8c2d0', [[15, 1], [18 - f, 5], [18 - f, 13], [15, 17]], 2); g.l('#7c8698', [[16, 2], [f ? 15 : 8, 9], [16, 16]]); g.r('#4e5668', 2, 7, 3, 5); for (const x of [6, 10, 14]) g.r('#ecd078', x, 10, 1, 1); if (!f) { g.r('#eef4fa', 9, 8, 13, 1); g.r('#eef4fa', 20, 7, 2, 3); }
});
const drawMade = (img, x, y, o = {}) => { const [sx, sy] = scr(x, y); shadow(x, y, .4); blit(img, sx, sy, { lift: 2, ...o }); };

// ---------- Together ----------
// Whoever uses a thing decides where it goes; everyone on that floor sees it (SHOWN), and the host,
// who runs the monsters, makes it count (FELT). Damage travels like any other blow, through hitMob.
function shareMade(kind, data) {
  const z = G.zone, m = { t: 'made', kind, at: zoneKey(z), ...data };
  SHOWN[kind](m, true);
  if (!NET.home) FELT[kind]?.(z, m);
  if (NET.home || otherIn(z)) netSend(m); // the host has to know even from another floor
  return true;
}
function madeFromNet(m) {
  if (!Object.hasOwn(SHOWN, m.kind) || !['x', 'y', 'fx', 'fy'].every(k => m[k] === undefined || Number.isFinite(m[k])) || !Number.isFinite(m.x) || !Number.isFinite(m.y)) return;
  if (hosting()) {
    const z = guestZone(); if (!z || z.town || zoneKey(z) !== m.at) return;
    for (const l of liveLinks()) if (l !== NET.from && NET.mates.get(l.id)?.at === m.at) l.conn.send(m);
    if (FELT[m.kind]) asPlayer(NET.other, z, () => FELT[m.kind](z, m));
  }
  if (G.zone && !G.zone.town && zoneKey(G.zone) === m.at && G.mode === 'play') SHOWN[m.kind](m, false);
}
const FELT = {
  bait(z, { x, y }) { z.bait = { x, y, r: .35, bait: true, life: 1, until: G.t + MADE.baitTime, stats: {} }; for (const m of z.mobs) if (m.rank !== 'boss' && dist(m, z.bait) < MADE.baitRange && lineClear(m, z.bait)) m.aggro = true; },
  globe(z, at) { for (const m of z.mobs) if (m.hp > 0 && dist(m, at) < MADE.globeRadius + m.r) { m.aggro = true; m.freeze = m.rank === 'boss' ? MADE.globeBoss : MADE.globeTime; m.chill = m.freeze + 1; m.wind = 0; m.lunge = null; } },
};
const SHOWN = {
  // thrown from (fx, fy) to (x, y)
  bomb(to, mine) {
    const from = { x: to.fx ?? to.x, y: to.fy ?? to.y }, z = G.zone;
    const at = q => { const [sx, sy] = scr(from.x + (to.x - from.x) * q, from.y + (to.y - from.y) * q); return [sx, sy - 16 - Math.sin(q * Math.PI) * 52]; };
    fxAdd(.45, { air: q => { const [sx, sy] = at(q); shadow(from.x + (to.x - from.x) * q, from.y + (to.y - from.y) * q, .22); blit(sprite('made:bomb', () => paint(9, 10, g => { g.r('#3a2c0c', 1, 2, 7, 7); g.r('#3a2c0c', 2, 1, 5, 9); g.r('#c8a028', 2, 3, 5, 5); g.r('#f4e070', 2, 3, 2, 2); g.r('#7a5a14', 5, 6, 2, 2); g.r('#eaf6fa', 4, 0, 1, 2); })), sx, sy); for (let i = 0; i < 3; i++) { ctx.globalAlpha = 1 - i * .3; dotAt(sx + Math.sin(G.t * 40 + i) * 3, sy - 26 - i * 4, ['#fff0b0', '#ffb43c', '#a8320c'][i], 2 - (i > 1)); } ctx.globalAlpha = 1; },
      end: () => { if (G.zone !== z) return; sulfurBlast(to.x, to.y, MADE.bombRadius); sfx('boom'); G.shake = 6; for (let i = 0; i < 14; i++) mote(to.x, to.y, rand(4, 20), pick(['#f4e070', '#ffb43c', '#c8a028']), 3.4, 90, .8); puff(to.x, to.y, '#b8a848', 9, 2); if (mine) z.mobs.filter(m => m.hp > 0 && dist(to, m) < MADE.bombRadius + m.r).forEach(m => hitMob(m, madeHit(MADE.bombPower, 'fire', { stun: 1.5 }))); } });
    sfx('dodge');
  },
  bait({ x, y }) {
    fxAdd(MADE.baitTime, { at: x + y, step: dt => { if (Math.random() < dt * 7) mote(x + rand(-.2, .2), y + rand(-.2, .2), 8, pick(['#8e9e42', '#c4cc74']), .2, 34, 1); }, solid: () => drawMade(baitSprite(Math.sin(G.t * 12) > .6 ? 1 : 0), x, y), end: () => puff(x, y, '#8e9e42', 5) });
    sfx('thwack');
  },
  globe({ x, y }) {
    const shards = seeds(26);
    fxAdd(.8, { light: { x, y, r: 8, c: '#aee6ff', p: .4 },
      ground: k => { ctx.globalAlpha = (1 - k) * .8; shards.forEach((b, i) => { const r = MADE.globeRadius * b.d * Math.min(1, k * 3), [sx, sy] = scr(x + Math.cos(b.a) * r, y + Math.sin(b.a) * r); dotAt(sx, sy, i % 2 ? '#86c2dc' : '#dcf6fc', 3); dotAt(sx + 2 * U, sy + U, '#458cb4', 2); }); ctx.globalAlpha = 1; },
      air: k => { ctx.globalAlpha = 1 - k; shards.forEach((b, i) => { const r = MADE.globeRadius * b.d * Math.min(1, k * 2.4), [sx, sy] = scr(x + Math.cos(b.a + .3) * r, y + Math.sin(b.a + .3) * r), h = (10 + 18 * b.s) * Math.min(1, k * 5); stroke2([[sx, sy], [sx + 2, sy - h]], i % 3 ? '#aee6ff' : '#ffffff', U * 2); }); ctx.globalAlpha = 1; } });
    for (const m of G.zone.mobs) if (m.hp > 0 && dist(m, { x, y }) < MADE.globeRadius + m.r) floatText(m.x, m.y, 'CONGELATO', '#aee6ff');
    sfx('blink'); G.shake = 3;
  },
  // on every phone it turns and shoots; only the bolts of whoever planted it do harm
  turret({ x, y }, mine) {
    const z = G.zone, t = { x, y, cd: .5, face: 1, shot: 0 };
    if (mine) z.turret = t;
    fxAdd(MADE.turretTime, { at: x + y,
      step: dt => {
        t.cd -= dt; t.shot -= dt; if (t.cd > 0 || G.mode !== 'play') return;
        let foe = null, near = MADE.turretRange; for (const m of z.mobs) { const d = dist(m, t); if (m.hp > 0 && !hiding(m) && d < near && lineClear(t, m)) { near = d; foe = m; } }
        if (!foe) return;
        const a = Math.atan2(foe.y - t.y, foe.x - t.x); t.cd = MADE.turretWait; t.shot = .16; t.face = Math.cos(a) - Math.sin(a) < 0 ? -1 : 1;
        z.shots.push({ x: t.x, y: t.y, vx: Math.cos(a) * 12, vy: Math.sin(a) * 12, life: .9, r: .2, info: madeHit(MADE.turretPower, 'phys', { stun: .5, ghost: !mine }), scale: 1, pierce: 0, hit: new Set(), color: '#eef4fa' }); sfx('hit');
      },
      solid: k => { const left = (1 - k) * MADE.turretTime; if (left < 3 && Math.sin(G.t * 18) > .5) return; const j = popIn(k * MADE.turretTime, .3), [sx, sy] = scr(t.x, t.y); shadow(t.x, t.y, .4); squashed(sx, sy, 1, j, () => blit(turretSprite(t.shot > 0 ? 1 : 0), sx, sy, { flip: t.face < 0, lift: 2 })); },
      end: () => { puff(t.x, t.y, '#86623e', 7); if (z.turret === t) z.turret = null; } });
    sfx('ok');
  },
};

// ---------- The things ----------
const USES = {
  bomb() {
    const p = G.p, aim = autoAim(), d = Math.hypot(aim.x - p.x, aim.y - p.y), k = Math.min(1, 6 / (d || 1));
    p.face = Math.atan2(aim.y - p.y, aim.x - p.x);
    return shareMade('bomb', { x: p.x + (aim.x - p.x) * k, y: p.y + (aim.y - p.y) * k, fx: p.x, fy: p.y });
  },
  bait() { shareMade('bait', spotAhead(2.6)); log('I mostri sentono l\'odore.', 'up'); return true; },
  globe: () => shareMade('globe', { x: G.p.x, y: G.p.y }),
  talisman() { if (!debuff()) { log('Qui niente ti indebolisce.'); return false; } return giveBoon('talisman', 'Il talismano si crepa al posto tuo: su questo piano il bioma non ti indebolisce.', '#f2ead0'); },
  fury: () => giveBoon('fury', `Olio della furia: attacchi più in fretta del ${MADE.boonAttack}% su questo piano.`, '#ff6a3a'),
  pact: () => giveBoon('pact', 'Patto stretto: su questo piano fai più male, e ne subisci di più.', '#cc2a2a'),
  turret() { if (G.zone.turret) { log('La tua sentinella è già al lavoro.'); return false; } return shareMade('turret', spotAhead(1.4)); },
  hungry() { const p = G.p; if (p.hungry) { log('Una chiave è già affamata.'); return false; } p.hungry = true; auraFx('#ecd078'); log('La chiave ha fame: il prossimo forziere ti darà un oggetto in più.', 'up'); return true; },
  heart() { log('Tienilo nella borsa: lavora da solo, quando un colpo ti ucciderebbe.'); return false; },
  thread() {
    const z = G.zone, goal = z.portal || z.exit; if (!goal) { log('Il filo non trova nessuna discesa.'); return false; }
    const way = wayFrom(goal); if (!way) { log('Il filo non trova la strada.'); return false; }
    z.thread = { way, t: MADE.threadTime }; auraFx('#aef0ff'); log('Il filo corre verso la discesa.', 'up'); return true;
  },
  cloak() { G.p.cloakT = MADE.cloakTime; G.p.rollCd = 0; auraFx('#8ea0b8'); log(`Per ${MADE.cloakTime} secondi schivi più spesso.`, 'up'); return true; },
};
const made = (name, desc, o = {}) => ({ name, icon: '', desc, weight: 0, rarity: 'rare', made: true, cd: 1, ...o });
Object.assign(SUPPLIES, {
  bomb: made('Bomba di zolfo', 'Esplode tra i mostri davanti a te. Più scendi, più fa male · ricarica 4s', { cd: 4 }),
  bait: made('Esca marcia', `Per ${MADE.baitTime}s i mostri che la vedono pensano solo a lei, guardiani esclusi · ricarica 12s`, { cd: 12 }),
  globe: made('Globo gelido', `Congela i mostri vicini per ${MADE.globeTime}s · ricarica 15s`, { cd: 15 }),
  talisman: made('Talismano d\'osso', 'Il bioma non ti indebolisce, per tutto il piano'),
  fury: made('Olio della furia', `+${MADE.boonAttack}% velocità d'attacco, per tutto il piano`),
  pact: made('Patto del diavolo', 'Fai il 35% di danni in più e ne subisci il 20% in più, per tutto il piano'),
  turret: made('Sentinella a molla', `La pianti a terra e tira ai mostri per ${MADE.turretTime}s · ricarica 30s`, { cd: 30 }),
  hungry: made('Chiave affamata', 'Il prossimo forziere ti dà un oggetto in più'),
  heart: made('Cuore di pietra', 'Nella borsa. Un colpo mortale ti pietrifica per 3s, poi ti rialzi con il 30% della vita', { single: true }),
  thread: made('Filo della tessitrice', `Per ${MADE.threadTime}s ti mostra la strada verso la discesa. Non si consuma · riposa 5 min`, { keep: true, single: true, cd: MADE.rest }),
  cloak: made('Mantello di piume', `Per ${MADE.cloakTime}s la schivata torna nella metà del tempo. Non si consuma · riposa 5 min`, { keep: true, single: true, cd: MADE.rest }),
  crate: made('Cassa rinforzata', 'Porta il deposito da 40 a 45 posti. Prima servono i 40 degli incarichi di Miriel', { camp: true }),
});
Object.assign(ICONS, {
  bomb: g => { g.p('#3a2c0c', [[6, 7], [16, 7], [21, 12], [20, 19], [15, 23], [7, 23], [2, 18], [2, 12]]); g.p('#c8a028', [[7, 9], [15, 9], [19, 13], [18, 18], [14, 21], [8, 21], [4, 17], [4, 13]]); g.p('#f4e070', [[7, 10], [12, 10], [8, 15], [5, 15]]); g.p('#8a6a18', [[18, 14], [18, 18], [14, 21], [11, 20]]); g.l('#604228', [[3, 15], [19, 15]], 2); g.r('#b0825a', 4, 15, 8, 1); g.r('#604228', 9, 5, 5, 3); g.l('#eaf6fa', [[12, 5], [14, 2], [18, 2]], 1); g.r('#ffb43c', 18, 0, 3, 4); g.r('#fff0b0', 19, 1, 1, 2); g.r('#ec6a1c', 21, 2, 1, 1); },
  bait: g => { g.l('#4e5668', [[12, 0], [12, 4], [15, 6], [15, 9]], 2); g.r('#b8c2d0', 12, 0, 1, 3); g.p('#3a1410', [[3, 13], [8, 7], [16, 7], [21, 12], [20, 19], [13, 23], [5, 20]]); g.p('#8c4838', [[5, 13], [9, 9], [15, 9], [19, 13], [18, 18], [12, 21], [6, 18]]); g.p('#b87058', [[7, 12], [10, 10], [14, 10], [13, 14], [8, 16]]); g.r('#dca080', 9, 11, 3, 1); g.p('#627428', [[13, 15], [18, 13], [18, 17], [14, 20]]); g.r('#c4cc74', 15, 15, 2, 1); g.r('#f2ead0', 2, 18, 5, 2); g.r('#f2ead0', 1, 17, 2, 4); for (const [x, y] of [[4, 4], [20, 5], [6, 1]]) g.r('#8e9e42', x, y, 2, 1); },
  globe: g => { g.p('#12304e', [[8, 1], [16, 1], [22, 7], [22, 14], [16, 20], [8, 20], [2, 14], [2, 7]]); g.p('#458cb4', [[9, 3], [15, 3], [20, 8], [20, 13], [15, 18], [9, 18], [4, 13], [4, 8]]); g.p('#86c2dc', [[9, 4], [13, 4], [6, 12], [5, 8]]); g.r('#ffffff', 7, 6, 3, 1); g.r('#ffffff', 6, 7, 1, 2); g.l('#dcf6fc', [[12, 6], [12, 16]]); g.l('#dcf6fc', [[8, 8], [16, 14]]); g.l('#dcf6fc', [[16, 8], [8, 14]]); g.r('#ffffff', 11, 10, 3, 2); g.p('#604228', [[6, 20], [18, 20], [20, 23], [4, 23]]); g.r('#86623e', 6, 20, 11, 1); },
  talisman: g => { g.l('#845a38', [[12, 7], [4, 1]], 1); g.l('#845a38', [[12, 7], [20, 1]], 1); g.p('#6e624a', [[6, 7], [18, 7], [19, 14], [15, 18], [15, 21], [9, 21], [9, 18], [5, 14]]); g.p('#d2c6a0', [[7, 8], [17, 8], [17, 13], [14, 17], [14, 20], [10, 20], [10, 17], [7, 13]]); g.r('#f2ead0', 8, 8, 6, 2); g.r('#0c0808', 8, 11, 3, 3); g.r('#0c0808', 13, 11, 3, 3); g.r('#9a62f0', 9, 12, 1, 1); g.r('#9a62f0', 14, 12, 1, 1); g.r('#0c0808', 11, 15, 2, 2); for (const x of [10, 12]) g.r('#6e624a', x + 1, 18, 1, 2); g.p('#586888', [[17, 15], [22, 17], [21, 23], [18, 21]]); g.l('#e4eef8', [[17, 15], [21, 22]]); },
  fury: g => { g.p('#2a1408', [[8, 8], [16, 8], [19, 14], [18, 22], [6, 22], [5, 14]]); g.p('#98261c', [[9, 10], [15, 10], [17, 14], [16, 20], [8, 20], [7, 14]]); g.p('#ec6a1c', [[8, 15], [12, 12], [13, 17], [16, 15], [15, 20], [8, 20]]); g.r('#ffb43c', 10, 16, 2, 3); g.r('#dca080', 8, 11, 1, 4); g.r('#604228', 9, 2, 6, 6); g.r('#86623e', 9, 2, 2, 5); g.r('#d8b070', 8, 8, 8, 1); g.p('#f2ead0', [[17, 7], [21, 8], [20, 15], [18, 12]]); g.r('#a49672', 20, 9, 1, 3); },
  pact: g => { g.p('#6a5e4c', [[4, 2], [18, 1], [20, 19], [6, 22], [3, 19]]); g.p('#c4b694', [[5, 3], [17, 2], [18, 18], [6, 20]]); g.r('#e4dcc4', 6, 4, 8, 1); for (const y of [6, 9, 12]) g.l('#5a4634', [[7, y + 1], [15 - (y === 12 ? 4 : 0), y]]); g.p('#742422', [[13, 14], [18, 12], [22, 15], [21, 21], [16, 22], [12, 19]]); g.p('#cc4428', [[14, 15], [18, 13], [20, 16], [19, 19], [16, 20], [14, 18]]); g.r('#2a080a', 15, 15, 1, 2); g.r('#2a080a', 18, 15, 1, 2); g.r('#2a080a', 15, 18, 4, 1); g.r('#f48a4a', 15, 14, 2, 1); g.r('#98261c', 17, 22, 1, 2); },
  turret: g => { g.l('#4a2e1c', [[12, 14], [4, 23]], 2); g.l('#4a2e1c', [[12, 14], [20, 23]], 2); g.l('#86623e', [[12, 13], [12, 23]], 2); g.p('#3a2418', [[2, 6], [16, 6], [18, 9], [16, 13], [2, 13]]); g.p('#86623e', [[3, 7], [15, 7], [16, 9], [3, 10]]); g.l('#b8c2d0', [[14, 0], [19, 5], [19, 14], [14, 19]], 2); g.l('#7c8698', [[15, 1], [8, 9], [15, 18]]); g.r('#eef4fa', 8, 9, 13, 1); g.p('#eef4fa', [[19, 7], [23, 9], [19, 11]]); for (const x of [4, 8, 12]) g.r('#ecd078', x, 11, 2, 1); g.r('#bc9238', 9, 14, 7, 2); },
  hungry: g => { g.p('#5a3c12', [[2, 5], [6, 1], [12, 2], [14, 8], [10, 13], [4, 12]]); g.p('#bc9238', [[4, 5], [7, 3], [11, 4], [12, 8], [9, 11], [5, 10]]); g.r('#14060a', 6, 6, 4, 3); g.r('#ff8a30', 7, 7, 2, 1); g.r('#ecd078', 5, 4, 4, 1); g.l('#5a3c12', [[10, 11], [20, 21]], 4); g.l('#bc9238', [[10, 10], [19, 20]], 2); g.p('#ecd078', [[16, 20], [20, 16], [23, 18], [18, 23]]); for (const [x, y] of [[14, 19], [15, 21], [21, 14], [22, 16]]) g.r('#f8f4e6', x, y, 2, 2); g.r('#cc4428', 13, 21, 2, 2); },
  heart: g => { g.p('#14141c', [[12, 5], [16, 1], [21, 3], [23, 9], [19, 16], [12, 23], [5, 16], [1, 9], [3, 3], [8, 1]]); g.p('#484c5a', [[12, 7], [16, 3], [20, 4], [21, 9], [18, 15], [12, 21], [6, 15], [3, 9], [4, 4], [8, 3]]); g.p('#6c7282', [[11, 7], [8, 4], [5, 5], [4, 9], [7, 14], [11, 12]]); g.r('#a0a8b4', 6, 5, 3, 1); g.r('#a0a8b4', 5, 6, 1, 3); g.l('#4a2a80', [[13, 6], [11, 11], [15, 13], [12, 20]], 3); g.l('#9a62f0', [[13, 6], [11, 11], [15, 13], [12, 20]], 1); g.r('#e0c4ff', 11, 10, 2, 2); g.r('#e0c4ff', 14, 13, 1, 1); },
  thread: g => { g.p('#4a2e1c', [[5, 2], [17, 2], [19, 5], [3, 5]]); g.p('#4a2e1c', [[3, 17], [19, 17], [17, 21], [5, 21]]); g.r('#86623e', 5, 2, 11, 2); g.r('#86623e', 5, 18, 12, 1); g.r('#3e6070', 5, 5, 12, 12); for (let y = 5; y < 17; y += 2) { g.l('#aef0ff', [[5, y + 1], [16, y]]); g.l('#6cc8c0', [[5, y + 2], [16, y + 1]]); } g.r('#ffffff', 7, 6, 2, 9); g.l('#aef0ff', [[16, 15], [20, 15], [21, 20], [23, 22]]); g.r('#ffffff', 22, 21, 2, 2); },
  cloak: g => { g.p('#12162a', [[9, 1], [15, 1], [20, 8], [22, 21], [17, 19], [14, 23], [11, 19], [7, 23], [6, 18], [1, 20], [4, 8]]); g.p('#384464', [[9, 3], [15, 3], [18, 9], [19, 17], [5, 17], [5, 9]]); for (const [x, y] of [[4, 15], [8, 17], [12, 16], [16, 16], [6, 11], [10, 12], [14, 11], [9, 7], [13, 7]]) { g.p('#586888', [[x, y], [x + 4, y], [x + 2, y + 5]]); g.l('#8ea0b8', [[x + 1, y], [x + 2, y + 3]]); } g.r('#bc9238', 9, 2, 6, 2); g.r('#ecd078', 11, 2, 2, 2); g.l('#e4eef8', [[19, 10], [21, 18]]); },
  crate: g => { g.p('#3c281a', [[2, 8], [14, 2], [22, 6], [22, 17], [10, 23], [2, 19]]); g.p('#ae8a5c', [[3, 8], [14, 3], [21, 6], [10, 12]]); g.p('#86623e', [[3, 9], [10, 13], [10, 21], [3, 18]]); g.p('#604228', [[11, 13], [21, 8], [21, 16], [11, 21]]); g.l('#3c281a', [[7, 7], [15, 10]]); g.l('#4e5668', [[3, 12], [10, 16], [21, 11]], 2); g.l('#b8c2d0', [[3, 11], [10, 15], [21, 10]]); g.l('#4e5668', [[10, 12], [10, 21]], 2); for (const [x, y] of [[4, 13], [9, 16], [14, 15], [19, 12]]) g.r('#ecd078', x, y, 1, 1); g.r('#5c3c26', 5, 18, 4, 2); },
});
for (const id of [...Object.keys(USES), 'crate']) SUPPLIES[id].icon = iconImg(id);
Object.keys(USES).forEach(id => { SUPPLIES[id].use = USES[id]; });
RECIPES.push(
  ['bomb', { sulfur: 2, cloth: 1, silk: 1 }], ['bait', { bile: 2, pelt: 1 }], ['globe', { frost: 2, shroom: 1 }], ['talisman', { bone: 3, shard: 1, feather: 1 }], ['fury', { fang: 1, flint: 1 }],
  ['pact', { horn: 2, essence: 1 }], ['turret', { rivet: 3, pole: 1, hide: 1 }], ['hungry', { lockjaw: 1, scrap: 2 }], ['heart', { core: 1, shard: 2 }],
  ['thread', { silk: 8, essence: 3 }], ['cloak', { feather: 10, pelt: 6 }], ['crate', { hide: 8, rivet: 6, beam: 2 }]);

// ---------- Using and making ----------
function useMade(kind) {
  const p = G.p, s = SUPPLIES[kind];
  if (kind !== 'heart' && (G.zone.town || G.trans)) { log('Si usa nel dungeon.'); return false; }
  const wait = restOf(kind);
  if (wait > 0 && !G.god) { log(`${s.name}: ancora ${wait > 90 ? `${Math.ceil(wait / 60)} min` : `${Math.ceil(wait)}s`}.`); return false; }
  if (!s.use()) return false;
  p.cds['use:' + kind] = s.cd;
  if (s.keep) (p.rests || (p.rests = {}))[kind] = Date.now() + s.cd * 1000; // it rests even while the game is closed
  else p.supplies[kind]--;
  tutorialDid('supply'); save();
  return true;
}
const restOf = kind => Math.max(G.p.cds['use:' + kind] || 0, SUPPLIES[kind].keep && G.p.rests?.[kind] ? (G.p.rests[kind] - Date.now()) / 1000 : 0);
// why something cannot be made now, or null
function whyNot(id) {
  const s = SUPPLIES[id], p = G.p, w = p.world, extra = w.stashBonus || 0;
  if (s.camp) return extra >= MADE.crateTo ? 'Fatto' : extra < MADE.crateFrom ? `Deposito a ${stashSize()} posti: portalo a 40 con gli incarichi.` : null;
  if (s.frag) return p.campLook?.known[s.frag] ? 'Fatto' : (p.supplies[id] || 0) + (w.stashSupplies[id] || 0) > 0 ? 'Ne hai già uno' : null;
  return s.single && ((p.supplies[id] || 0) + (w.stashSupplies[id] || 0)) > 0 ? 'Ne hai già uno' : null;
}
function buildCrate() { G.p.world.stashBonus = MADE.crateTo; sfx('fanfare'); log('Il deposito ora ha 45 posti.', 'up'); }

// ---------- Stone heart ----------
function stoneHeart() {
  const p = G.p;
  if (p !== G.self || !(p.supplies.heart > 0)) return false;
  p.supplies.heart--; p.life = Math.ceil(p.stats.maxLife * MADE.heartLife); p.stone = MADE.heartTime; p.inv_t = MADE.heartTime + .6; p.act = null; p.roll = null;
  puff(p.x, p.y, '#8a8c98', 10, 1.6); sfx('boom'); log('Il cuore di pietra batte al posto del tuo.', 'up'); tidySlot(p); save();
  return true;
}
function stepMade(dt) {
  const p = G.p, z = G.zone;
  if (p.cloakT > 0) { p.cloakT -= dt; if (Math.random() < dt * 9) mote(p.x, p.y, rand(6, 30), pick(['#8ea0b8', '#e4eef8', '#586888']), .7, 14, .9); }
  if (z.thread) { z.thread.t -= dt; if (z.thread.t <= 0) z.thread = null; }
  if (p.stone > 0) { p.stone -= dt; if (p.stone <= 0) { for (let i = 0; i < 26; i++) mote(p.x, p.y, rand(2, 34), pick(['#6c7282', '#a0a8b4', '#484c5a', '#9a62f0']), 2.6, 70, .8); G.shake = 4; sfx('crit'); } }
}

// ---------- The weaver's thread ----------
// for every tile, the next one towards the goal
function wayFrom(goal, from = G.p) {
  const z = G.zone, W = z.w, next = new Int32Array(z.map.length).fill(-1), at = o => Math.floor(o.y) * W + Math.floor(o.x);
  let s = at(goal);
  if (z.map[s] !== 1) { s = -1; for (let dy = -2; dy <= 2 && s < 0; dy++) for (let dx = -2; dx <= 2 && s < 0; dx++) { const c = (Math.floor(goal.y) + dy) * W + Math.floor(goal.x) + dx; if (z.map[c] === 1) s = c; } if (s < 0) return null; }
  const todo = [s]; next[s] = s;
  for (let i = 0; i < todo.length; i++) for (const d of [1, -1, W, -W]) { const n = todo[i] + d; if (z.map[n] === 1 && next[n] < 0) { next[n] = todo[i]; todo.push(n); } }
  return next[at(from)] < 0 ? null : next;
}
function drawThread() {
  const th = G.zone.thread; if (!th) return;
  const W = G.zone.w, p = G.p; let c = Math.floor(p.y) * W + Math.floor(p.x); const pts = [scr(p.x, p.y)];
  for (let i = 0; i < 26 && th.way[c] >= 0 && th.way[c] !== c; i++) { c = th.way[c]; pts.push(scr(c % W + .5, Math.floor(c / W) + .5)); }
  // the corners of the tiles are smoothed by walking halfway between one and the next
  const mid = pts.map((a, i) => i && i < pts.length - 1 ? [(pts[i - 1][0] + a[0] * 2 + pts[i + 1][0]) / 4, (pts[i - 1][1] + a[1] * 2 + pts[i + 1][1]) / 4] : a), out = Math.min(1, th.t / 2);
  ctx.globalAlpha = .3 * out; stroke2(mid, '#3e8a98', U * 3); ctx.globalAlpha = .85 * out; stroke2(mid, '#aef0ff', U);
  for (let i = 0; i + 1 < mid.length; i++) { const q = (G.t * 2.4 - i * .25) % 2; if (q > 0 && q < 1) { const [a, b] = [mid[i], mid[i + 1]]; dotAt(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - 2, '#ffffff', 2); } }
  ctx.globalAlpha = 1;
}

// creatures leave resources where at least one of those present has a bench to use them on
const benchHere = () => benchBuilt(G.self) || matesIn(G.zone).some(o => o.bench);

// ---------- The mimic pretends ----------
const hiding = m => !!m.def?.sight && !m.aggro && m.hp > 0;
// what is at work on this floor, for the line under the bars
const BOON_NAMES = { talisman: 'Talismano', fury: 'Furia', pact: 'Patto' };
const boonText = () => Object.keys(BOON_NAMES).filter(boon).map(k => BOON_NAMES[k]).concat(G.p.hungry ? ['Chiave'] : []).join(' · ');
