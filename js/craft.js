'use strict';
// Wood: the side quest, the trees that can be felled, the camp workbench and what it makes.

// ---------- Materials ----------
// They are kept like consumables (bag, storage, floor) but cannot be used or bought.
Object.assign(SUPPLIES, {
  wood: { name: 'Legno', icon: '🪵', desc: 'materiale: si ottiene abbattendo gli alberi segnati', material: true, weight: 0 },
  plank: { name: 'Asse', icon: '🟫', desc: 'materiale da costruzione', material: true, weight: 0 },
  pole: { name: 'Palo', icon: '🪧', desc: 'materiale da costruzione', material: true, weight: 0 },
  beam: { name: 'Trave', icon: '🧱', desc: 'materiale da costruzione', material: true, weight: 0 },
});
Object.assign(ICONS, {
  wood: g => { for (const [x, y] of [[2, 12], [8, 5]]) { g.p('#8a5a30', [[x, y + 4], [x + 11, y - 2], [x + 14, y + 4], [x + 3, y + 10]]); g.l('#b9854a', [[x + 1, y + 4], [x + 11, y - 1]]); g.e('#e8c890', x + 2, y + 7, 3, 3); g.e('#8a5a30', x + 2, y + 7, 1, 1); } },
  plank: g => { for (const y of [3, 9, 15]) { g.p('#c8975a', [[2, y + 3], [19, y - 1], [22, y + 2], [5, y + 6]]); g.p('#8a5a30', [[5, y + 6], [22, y + 2], [22, y + 4], [5, y + 8]]); g.r('#5d3a22', 7, y + 3, 1, 1); } },
  pole: g => { g.l('#8a5a30', [[4, 20], [18, 4]], 4); g.l('#c8975a', [[4, 19], [17, 4]]); g.p('#e8c890', [[17, 2], [22, 2], [21, 7]]); g.l('#5d3a22', [[8, 17], [11, 14]]); },
  beam: g => { g.p('#c8975a', [[1, 13], [17, 3], [23, 6], [7, 16]]); g.p('#8a5a30', [[7, 16], [23, 6], [23, 12], [7, 22]]); g.p('#e8c890', [[1, 13], [7, 16], [7, 22], [1, 19]]); g.r('#8a5a30', 3, 17, 2, 2); g.r('#4a4650', 12, 13, 2, 6); },
});
for (const id of ['wood', 'plank', 'pole', 'beam']) SUPPLIES[id].icon = iconImg(id);

// what the bench makes: [result, what it takes]
const RECIPES = [['plank', { wood: 2 }], ['pole', { wood: 3 }], ['beam', { plank: 2, pole: 1 }]];

// ---------- The side quest ----------
const SIDE_QUEST = {
  title: 'Il banco del falegname', n: 4, // one descent of a wood: 2 floors with 2 trees each
  text: 'Con tutto quello che hai visto là sotto, è ora di costruire qualcosa. Portami il mestiere nelle braccia: abbatti gli alberi segnati dal nastro rosso. Quelli del campo no, ci dormo sotto.',
};
const BIOMES = () => Object.keys(THEMES).filter(k => THEMES[k].zones);
const allBiomesSeen = p => BIOMES().every(k => p.biomes && p.biomes[k]);
// offered once every biome has been walked at least once
function offerSideQuest(p = G.p) {
  if (p.craft && p.craft.state === 'active' && p.craft.n >= SIDE_QUEST.n) Object.assign(p.craft, { state: 'done', n: SIDE_QUEST.n });
  if (p.craft || NET.home || !allBiomesSeen(p)) return;
  p.craft = { state: 'offer', n: 0 };
  log('Mirel ha un nuovo incarico per te.', 'up');
}
const woodUnlocked = (p = G.p) => !!p.craft && p.craft.state !== 'offer';
const benchBuilt = (p = G.p) => !!p.craft && p.craft.state === 'over';

// ---------- One look for every quest: title, story, goal, reward ----------
function questBlock({ state, title, text, goal, n, max, reward, button }) {
  const note = state === 'offer' ? 'Parla con Mirel per accettarlo.' : state === 'done' ? 'Completato: torna da Mirel.' : '';
  return `<div class="quest ${state}"><b>${title}</b><span>${text}</span>
    <span class="goal"><i>Obiettivo</i> ${goal}: <span class="count">${n}/${max}</span></span>
    <span class="goal"><i>Ricompensa</i> <span class="prize">${reward}</span></span>
    ${button !== undefined ? button : note ? `<span class="count">${note}</span>` : ''}</div>`;
}
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const questGoal = def => ({
  kill: () => `Elimina ${many(def.n, 'creatura', 'creature')}`,
  rare: () => `Elimina ${many(def.n, 'mostro giallo', 'mostri gialli')}`,
  boss: () => `Abbatti ${many(def.n, 'guardiano', 'guardiani')}`,
  floor: () => `Raggiungi il piano ${def.n}`,
  chest: () => `Apri ${many(def.n, 'forziere', 'forzieri')}`,
  pray: () => `Prega in ${many(def.n, 'santuario', 'santuari')}`,
}[def.kind]());
function sideQuestCard(buttons) {
  const c = G.p.craft;
  if (!c) return '';
  if (c.state === 'over') return buttons ? '' : '<div class="hint">Il tavolo da costruzione è all\'accampamento.</div>';
  const button = !buttons ? undefined : c.state === 'offer' ? '<button id="sideAccept">Accetta incarico</button>' : c.state === 'done' ? '<button id="sideDeliver">Consegna</button>' : '';
  return questBlock({ state: c.state, title: SIDE_QUEST.title, text: SIDE_QUEST.text, goal: `Abbatti ${SIDE_QUEST.n} alberi`, n: c.n, max: SIDE_QUEST.n, reward: 'Tavolo da costruzione nell\'accampamento', button });
}
function acceptSideQuest() { G.p.craft.state = 'active'; sfx('ok'); log('Ora puoi abbattere gli alberi col nastro rosso.', 'up'); save(); }
function deliverSideQuest() {
  if (!G.p.craft || G.p.craft.state !== 'done') return;
  G.p.craft.state = 'over';
  if (G.zone.town) placeBench(G.zone);
  sfx('fanfare'); log('Il tavolo da costruzione è montato all\'accampamento.', 'r-rare'); save();
}

// ---------- The bench in the camp ----------
const BENCH = { x: 18.6, y: 18.2 };
function placeBench(z) {
  if (NET.home || !benchBuilt()) return;
  const site = z.decor.find(d => d.type === 'site' || d.type === 'bench');
  if (site) site.type = 'bench';
  if (!z.npcs.some(n => n.type === 'craft')) z.npcs.push({ ...BENCH, name: 'Tavolo da costruzione', type: 'craft' });
}
function benchSprite() {
  return sprite('bench', () => paint(52, 44, g => {
    const at = (u, v, h) => [22 + (u - v) * 12, 24 + (u + v) * 6 - h];
    const slab = (u0, v0, u1, v1, h0, h1, top, side, end) => {
      g.p(side, [at(u0, v1, h0), at(u1, v1, h0), at(u1, v1, h1), at(u0, v1, h1)]);
      g.p(end, [at(u1, v0, h0), at(u1, v1, h0), at(u1, v1, h1), at(u1, v0, h1)]);
      g.p(top, [at(u0, v0, h1), at(u1, v0, h1), at(u1, v1, h1), at(u0, v1, h1)]);
    };
    for (const [u, v] of [[.05, .05], [1.75, .05], [.05, .85], [1.75, .85]]) slab(u, v, u + .18, v + .18, 0, 11, '#8a5a30', '#6b4422', '#4f311a');
    slab(.2, .2, 1.8, .9, 3, 5, '#8a5a30', '#6b4422', '#4f311a');                     // the lower shelf
    slab(.3, .35, 1.4, .75, 5, 8, '#c8975a', '#a8743c', '#8a5a30');                   // planks stored on it
    slab(0, 0, 2, 1.1, 11, 15, '#d9a864', '#a8743c', '#7a5030');                      // the top
    for (const v of [.37, .73]) g.l('#b9854a', [at(0, v, 15), at(2, v, 15)]);
    slab(.15, .2, .65, .5, 15, 18, '#e8c890', '#c8975a', '#a8743c');                  // a block being worked
    g.p('#cfd6e2', [at(.8, .7, 16), at(1.55, .45, 16), at(1.55, .45, 20), at(.8, .7, 18)]); // saw
    g.l('#8a8894', [at(.8, .7, 16), at(1.55, .45, 16)]); g.l('#7a3c28', [at(1.55, .45, 18), at(1.8, .37, 19)], 3);
    g.l('#8a5a30', [at(.9, .95, 16), at(1.6, .95, 16)], 2); slab(1.55, .82, 1.75, 1.08, 15, 19, '#aab0bc', '#6b6773', '#4a4650'); // hammer
    const [lx, ly] = at(1.85, .15, 15); g.r('#4a4650', lx - 2, ly - 6, 5, 6); g.r('#ffd24a', lx - 1, ly - 5, 3, 4); g.r('#4a4650', lx - 1, ly - 8, 3, 2); // lantern
  }));
}
function drawBench(d, sx, sy) {
  shadow(d.x, d.y, 1);
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(120,70,10,${.13 + .03 * Math.sin(G.t * 5)})`; groundEllipse(d.x, d.y, 1.6); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
  blitScenery(benchSprite(), sx, sy, d.x + d.y, { lift: 9 });
}

// the bench takes from storage and puts back into storage
const stored = k => G.p.world.stashSupplies[k] || 0;
const canCraft = cost => Object.entries(cost).every(([k, n]) => stored(k) >= n);
function craft(id) {
  const [, cost] = RECIPES.find(r => r[0] === id), w = G.p.world, box = w.stashSupplies;
  if (NET.home) return;
  if (!canCraft(cost)) return log('Nel deposito non c\'è abbastanza materiale.', 'down');
  const freed = Object.entries(cost).filter(([k, n]) => box[k] === n).length;
  if (!box[id] && w.stash.length + stacksIn(box) - freed >= stashSize()) return log('Deposito pieno.', 'down');
  for (const [k, n] of Object.entries(cost)) { box[k] -= n; if (box[k] <= 0) delete box[k]; }
  box[id] = (box[id] || 0) + 1;
  sfx('loot'); log(`Creato: 1 ${SUPPLIES[id].name} (nel deposito).`, 'up'); save(); renderPanel();
}
function renderCraft() {
  const card = ([id, cost]) => `<div class="recipe ${canCraft(cost) ? '' : 'poor'}">
    <div class="made">${SUPPLIES[id].icon}</div>
    <div class="what"><b>${SUPPLIES[id].name}</b><small>nel deposito: ${stored(id)}</small>
      <span>${Object.entries(cost).map(([k, n]) => `<em class="${stored(k) >= n ? '' : 'miss'}">${SUPPLIES[k].icon} ${stored(k)}/${n}</em>`).join('')}</span></div>
    <button data-craft="${id}">Crea</button></div>`;
  $('panel').innerHTML = `<div class="head"><h2>Tavolo da costruzione</h2><button id="closeBtn">Chiudi</button></div>
    <div class="hint">Usa i materiali del deposito. Quello che crei finisce lì.</div>${RECIPES.map(card).join('')}`;
  $('closeBtn').onclick = closePanel;
  $('panel').querySelectorAll('[data-craft]').forEach(b => { b.quick = () => craft(b.dataset.craft); b.onclick = () => craft(b.dataset.craft); });
}

// ---------- Trees to fell ----------
const WOODY = { forest: true, swamp: true };
const TREES_PER_FLOOR = 2, CHOP_TIME = 1.8, FALL = .7;
// Trees grow against the sides of the rooms, never in the open nor across a way through. The two
// far sides come first: there the hero is never hidden behind them.
// Always the same places on the same floor: they are chosen from the map itself.
function treesOf(z) {
  if (!z || z.town || !WOODY[z.themeKey] || NET.home || z.idx % BOSS_EVERY === BOSS_EVERY - 1) return []; // none in the guardian's floor
  if (z.trees) return z.trees;
  const at = (x, y) => z.map[y * z.w + x];
  const spots = [];
  for (const r of z.rooms) {
    const sides = [
      { far: true, dx: -1, dy: 0, tiles: Array.from({ length: r.h }, (_, i) => [r.x, r.y + i]) },
      { far: true, dx: 0, dy: -1, tiles: Array.from({ length: r.w }, (_, i) => [r.x + i, r.y]) },
      { far: false, dx: 1, dy: 0, tiles: Array.from({ length: r.h }, (_, i) => [r.x + r.w - 1, r.y + i]) },
      { far: false, dx: 0, dy: 1, tiles: Array.from({ length: r.w }, (_, i) => [r.x + i, r.y + r.h - 1]) },
    ];
    for (const { far, dx, dy, tiles } of sides) for (const [x, y] of tiles) {
      // wall behind it and behind its two neighbours: no corridor or door opens here
      const solid = [-1, 0, 1].every(k => at(x + Math.abs(dy) * k, y + Math.abs(dx) * k) === 1 && at(x + dx + Math.abs(dy) * k, y + dy + Math.abs(dx) * k) === 0);
      if (solid) spots.push({ x: x + .5, y: y + .5, k: noise(x * 7 + z.idx * 31, y * 13 + 5) + (far ? 0 : 1) });
    }
  }
  spots.sort((a, b) => a.k - b.k);
  const avoid = [z.start, z.exit, ...z.npcs.filter(n => n.type !== 'goblin')];
  z.trees = [];
  for (const s of spots) {
    if (z.trees.length >= TREES_PER_FLOOR) break;
    if (avoid.some(o => o && dist(o, s) < 2.5) || z.trees.some(t => dist(t, s) < 4)) continue;
    z.trees.push({ x: s.x, y: s.y, i: z.trees.length, tree: true });
  }
  return z.trees;
}
const felled = (z, t) => !!(G.p.world.chopped && G.p.world.chopped[z.idx] || []).includes(t.i);
const standingTrees = z => treesOf(z).filter(t => !felled(z, t));
const nearTree = () => woodUnlocked() && !G.p.chop ? standingTrees(G.zone).find(t => dist(t, G.p) < 1.7) : null;
const treeBlocks = (e, x, y) => !!G.zone && standingTrees(G.zone).some(t => Math.hypot(x - t.x, y - t.y) < .5 && Math.hypot(e.x - t.x, e.y - t.y) >= .5);

function startChop(t) {
  const p = G.p;
  p.face = Math.atan2(t.y - p.y, t.x - p.x); p.act = null;
  p.chop = { tree: t, t: 0, x: p.x, y: p.y, life: p.life, hits: 0 };
}
// moving, dodging, attacking or being hit stops the work
function stepChop(dt) {
  const p = G.p, c = p && p.chop;
  if (!c) return;
  if (p.roll || p.act || Math.hypot(p.x - c.x, p.y - c.y) > .15 || p.life < c.life - 1 || !G.zone.trees?.includes(c.tree)) { p.chop = null; return; }
  c.life = p.life; c.t += dt;
  p.face = Math.atan2(c.tree.y - p.y, c.tree.x - p.x);
  const hits = Math.floor((c.t + .2) / .6);
  if (hits > c.hits) { c.hits = hits; c.tree.shake = G.t; sfx('thwack'); burst(c.tree.x, c.tree.y, '#e8c890', 9); }
  if (c.t >= CHOP_TIME) fell(c.tree);
}
function fell(t) {
  const p = G.p, z = G.zone, w = p.world;
  p.chop = null;
  (w.chopped || (w.chopped = {}))[z.idx] = [...(w.chopped[z.idx] || []), t.i];
  t.fallen = G.t; t.dir = isoX(t.x - p.x, t.y - p.y) < 0 ? -1 : 1;
  burst(t.x, t.y, '#8a5a30', 16); sfx('rare');
  if (canCarrySupply('wood', p)) p.supplies.wood = (p.supplies.wood || 0) + 1;
  else { z.drops.push({ type: 'supply', kind: 'wood', n: 1, x: p.x, y: p.y, born: G.t, uid: newUid(), dropped: true }); log('Borsa piena: il legno resta a terra.', 'down'); }
  floatText(p.x, p.y, '+1 Legno', '#e8c890', 15);
  const c = p.craft;
  if (c && c.state === 'active') {
    c.n = Math.min(SIDE_QUEST.n, c.n + 1);
    if (c.n >= SIDE_QUEST.n) { c.state = 'done'; log(`Incarico completato: ${SIDE_QUEST.title}. Torna da Mirel.`, 'up'); }
    else log(`Alberi abbattuti: ${c.n}/${SIDE_QUEST.n}`, 'up');
  }
  save();
}

// a marked tree: a red ribbon round the trunk and a pale notch waiting for the axe
function treeSprite(theme) {
  return sprite('chopTree|' + theme, () => paint(34, 54, g => {
    const swamp = theme === 'swamp';
    g.p('#6b4422', [[13, 52], [14, 26], [20, 26], [22, 52]]); g.p('#8a5a30', [[13, 52], [14, 26], [17, 26], [16, 52]]);
    g.l('#4f311a', [[13, 52], [9, 53]], 2); g.l('#4f311a', [[21, 52], [25, 53]], 2);
    g.r('#c8251c', 13, 36, 9, 3); g.r('#ff6a5a', 13, 36, 9, 1); g.p('#c8251c', [[21, 38], [26, 44], [22, 45]]);
    g.p('#e8c890', [[14, 42], [19, 45], [14, 48]]);
    if (swamp) { g.l('#6b4422', [[15, 28], [8, 14], [4, 12]], 3); g.l('#6b4422', [[18, 28], [25, 12], [30, 9]], 3); g.l('#8a5a30', [[17, 28], [16, 6]], 3); for (const [x, y] of [[5, 13], [15, 7], [28, 10], [22, 17]]) { g.e('#45602f', x, y, 5, 3); g.e('#7fa84a', x - 1, y - 1, 2, 1); } g.l('#7fa84a', [[10, 17], [9, 25]]); g.l('#7fa84a', [[24, 14], [25, 23]]); }
    else for (const [x, y, rx] of [[17, 12, 12], [8, 22, 8], [26, 21, 8], [17, 24, 9]]) { g.e('#2f5c28', x, y, rx, rx * .75); g.e('#4c8238', x - 1, y - 1, rx * .75, rx * .5); g.e('#74ac52', x - 3, y - 3, rx * .35, rx * .25); }
  }));
}
const stumpSprite = () => sprite('stump', () => paint(16, 12, g => { g.p('#6b4422', [[2, 11], [3, 4], [13, 4], [14, 11]]); g.e('#e8c890', 8, 4, 5, 3); g.e('#a8743c', 8, 4, 2, 1); }));
function drawTrees(z, solids) {
  const trees = treesOf(z);
  for (const t of trees) {
    if (!explored(z, t)) continue;
    solids.push({ d: t.x + t.y, f: () => {
      const [sx, sy] = scr(t.x, t.y), gone = felled(z, t);
      shadow(t.x, t.y, gone ? .35 : .6);
      if (gone) {
        blit(stumpSprite(), sx, sy, { lift: 3 });
        const k = t.fallen ? (G.t - t.fallen) / FALL : 2;
        if (k < 1.4) { // the trunk goes over, then fades
          ctx.save(); ctx.translate(sx, sy); ctx.rotate(t.dir * Math.min(1, k) ** 2 * 1.5);
          blit(treeSprite(z.themeKey), 0, 0, { lift: 3, alpha: k > 1 ? Math.max(0, (1.4 - k) / .4) : 1 });
          ctx.restore();
        }
        return;
      }
      const shake = G.t - (t.shake || -9) < .25 ? Math.sin(G.t * 70) * 3 : 0;
      blitScenery(treeSprite(z.themeKey), sx + shake, sy, t.x + t.y, { lift: 3 });
      if (woodUnlocked() && dist(t, G.p) < 1.7 && !G.p.chop) say('Abbatti', sx, sy - 146, '#ffe2a8', '13px Georgia');
    } });
  }
}
// the axe in the right hand, at (hx, hy): raised slowly over the shoulder, brought down fast
function holdAxe(p, hx, hy, a, side) {
  const k = (p.chop.t % .6) / .6, swing = k < .65 ? -1.9 * (k / .65) : -1.9 + 2.9 * ((k - .65) / .35);
  const step = Math.round((a + side * swing) * 10) / 10;
  // the cutting edge faces the way the blow travels: under the handle swinging one way, over it the other
  const turned = sprite(`axe|${side}|${step}`, () => {
    const art = paint(18, 14, g => {
      const Y = y => side > 0 ? y : 14 - y;
      const rect = (c, x, y, w, h) => g.r(c, x, side > 0 ? y : 14 - y - h, w, h);
      g.p('#aab0bc', [[11, Y(5)], [15, Y(5)], [18, Y(12)], [9, Y(12)]]); rect('#eef4ff', 10, 11, 7, 1); rect('#6b6773', 12, 4, 3, 2);
      rect('#8a5a30', 0, 6, 15, 2); rect('#b9854a', 0, side > 0 ? 6 : 7, 11, 1);
    });
    return rotated(art, step, 3, art.height / 2);
  });
  blit(turned, hx, hy + turned.height * U / 2);
}
