'use strict';
// The bag is a piece of equipment: one slot, and a bigger bag replaces the smaller one. Miriel
// hands them out for milestones.

const BAGS = [
  { n: 'Tasche', size: 15 },
  { n: 'Sacchetta', size: 17, desc: 'Piccola, ma ci stanno due cose in più.' },
  { n: 'Bisaccia', size: 20, desc: 'Cuoio cucito a tracolla.' },
  { n: 'Zaino', size: 25, desc: 'Cinghie, tasche e un odore di strada.' },
  { n: 'Zaino dell\'esploratore', size: 30, desc: 'Con la coperta arrotolata in cima.' },
  { n: 'Borsa', size: 40, desc: 'Grande, robusta, senza fronzoli.' },
  { n: 'Borsa del conciatore', size: 50, desc: 'La borsa di Miriel, rifatta con dodici pelli. Odora ancora di corteccia.' },
];
BASES.bag = BAGS.map(b => ({ n: b.n }));

const bagTier = it => it && it.slot === 'bag' ? it.baseIdx : 0;
const bagSize = (p = G.p) => BAGS[bagTier(p.equip?.bag)].size;
// `starter` keeps it off the merchant's buying list
const makeBag = tier => ({ uid: newUid(), slot: 'bag', baseIdx: tier, ilvl: 1, rarity: 'normal', mods: {}, imp: {}, name: BAGS[tier].n, base: BAGS[tier].n, starter: true });
const bestBag = (p = G.p) => Math.max(bagTier(p.equip.bag), ...p.inv.map(bagTier), ...(p.world.stash || []).map(bagTier));
const bagCard = it => `<div class="tip"><div class="name">${itemIcon(it)} ${esc(it.name)}</div><div class="sub">${BAGS[it.baseIdx].desc} Borsa da ${BAGS[it.baseIdx].size} posti.</div></div>`;

// the old one goes back to Miriel: nothing to carry around
function wearBag(it, list) {
  const p = G.p;
  if (bagTier(it) <= bagTier(p.equip.bag)) return log('Ne indossi già una almeno grande uguale.');
  list.splice(list.indexOf(it), 1);
  p.equip.bag = it;
  sfx('loot'); log(`${it.name}: ora hai ${BAGS[it.baseIdx].size} posti.`, 'up'); save(); renderPanel();
}
// saves from when extra places were only a number: they find the right bag already on
function migrateBag(p) {
  if (!(p.bagBonus > 0)) return;
  const need = Math.min(40, 15 + p.bagBonus), tier = BAGS.findIndex(b => b.size >= need);
  if (bagTier(p.equip.bag) < tier) p.equip.bag = makeBag(tier);
  p.bagBonus = 0;
}

// ---------- Miriel's line of quests for bigger bags ----------
const beaten = p => Object.keys(BOSSES).filter(id => p.bestiary[id]).length;
// what a long quest can count, and how it is said
const LONG_GOALS = {
  beaten: { far: beaten, say: n => `Sconfiggi ${many(n, 'guardiano', 'guardiani diversi')}` },
  deep: { far: p => guardians(p), say: n => `Sconfiggi ${many(n, 'guardiano del profondo', 'guardiani del profondo')}` },
  biomes: { far: p => biomesSeen(p), say: n => `Visita ${many(n, 'bioma', 'biomi')}` },
  floor: { far: p => (p.world.deepest || 0) + 1, say: n => `Raggiungi il piano ${n}` },
  kills: { far: p => p.kills, say: n => `Elimina ${many(n, 'creatura', 'creature')}` },
};
// one for each size, in order
const BAG_QUESTS = {
  1: { title: 'Lo zaino', text: 'Attraversa 6 terre diverse. Io ne ho attraversate altrettante, con una sacchetta come questa e poco altro.', kind: 'biomes', n: 6, coins: 0 },
  2: { title: 'La bisaccia', text: 'Sconfiggi 3 guardiani diversi. Conservo ancora del cuoio delle scuderie reali: lo taglierò per te.', kind: 'beaten', n: 3, coins: 0 },
  3: { title: 'Cuoio e cinghie', text: 'Sconfiggi 7 guardiani diversi. Chi arriva a tanto ha bisogno di due spalle libere, e di uno zaino vero.', kind: 'beaten', n: 7, coins: 0 },
  4: { title: 'Lo zaino dell\'esploratore', text: 'Scendi fino al piano 25. Questo zaino era di una esploratrice della mia corte. Le piacerebbe rivedere quei luoghi.', kind: 'floor', n: 25, coins: 0 },
  5: { title: 'La borsa', text: 'Tutti gli 8 guardiani del profondo. Allora avrai la borsa che portavo la notte in cui lasciai il palazzo. Non l\'ho mai data a nessuno.', kind: 'deep', n: 8, coins: 0 },
};
// the one being worked on. They come in order, the pouch first, whatever bag is already worn
// (p.bagStep: how many have been handed in)
function bagQuest(p = G.p) {
  const tier = (p.bagStep || 0) + 1;
  if (!BAG_QUESTS[tier]) return null;
  const { title, text, kind, n: max, coins } = BAG_QUESTS[tier], goal = LONG_GOALS[kind].say(max), n = Math.min(max, LONG_GOALS[kind].far(p));
  return { tier, title, text, goal, max, n, coins, state: p.bagAccepted !== tier ? 'offer' : n >= max ? 'done' : 'active' };
}
function bagQuestCard(buttons) {
  const q = bagQuest();
  if (!q) return '';
  const b = BAGS[q.tier];
  return questBlock({ state: q.state, title: q.title, text: q.text, goal: q.goal, n: q.n, max: q.max, reward: `${b.n}: ${b.size} posti in borsa${coinPrize(q.coins)}`,
        button: !buttons ? undefined : q.state === 'offer' ? '<button id="bagAccept">Accetta incarico</button>' : q.state === 'done' ? '<button id="bagDeliver">Ritira</button>' : '' });
}
function acceptBagQuest() { const q = bagQuest(); if (q) { G.p.bagAccepted = q.tier; sfx('ok'); save(); } }
function deliverBagQuest() {
  const q = bagQuest();
  if (!q || q.state !== 'done') return;
  if (bagFull()) return log('Borsa piena: serve un posto per la borsa nuova.');
  const bigger = q.tier > bagTier(G.p.equip.bag);
  G.p.bagStep = q.tier;
  G.p.inv.push(makeBag(q.tier)); G.p.gold += q.coins;
  sfx('fanfare'); log(`Ricevuto: ${BAGS[q.tier].n}. ${bigger ? 'Equipaggiala dall\'inventario.' : 'Ne indossi già una almeno altrettanto grande: puoi venderla.'}`, 'r-rare'); save();
}

const sack = (g, [dark, mid, light], w, h) => {
  g.e(mid, 12, 22 - h / 2, w, h / 2); g.e(dark, 12 + w * .3, 23 - h / 2, w * .6, h / 2 - 1);
  g.p(mid, [[12 - w * .6, 24 - h], [9, 20 - h], [12, 23 - h], [15, 20 - h], [12 + w * .6, 24 - h]]);
  g.r('#e8b42c', 12 - w * .6, 23 - h, w * 1.2, 2); g.r(light, 12 - w * .6, 24 - h / 2, 2, 4);
};
const LEATHERS = ['#5a3a20', '#8a5a30', '#bd8752'];
const pack = (g, colors) => { const [dark, mid, light] = colors; g.r(mid, 5, 6, 14, 16); g.r(dark, 13, 6, 6, 16); g.r(light, 6, 7, 2, 13); g.p(dark, [[5, 6], [8, 2], [16, 2], [19, 6]]);
  g.r(mid, 7, 13, 10, 7); g.r(dark, 7, 13, 10, 1); g.r('#e8b42c', 11, 15, 2, 2); g.r('#3a2410', 3, 9, 2, 10); g.r('#3a2410', 19, 9, 2, 10); };
Object.assign(ICONS, {
  bag1: g => sack(g, LEATHERS, 7, 13),
  bag2: g => { g.l('#5a3a20', [[4, 12], [8, 3], [16, 3], [20, 12]], 2); g.r('#8a5a30', 3, 10, 18, 11); g.r('#5a3a20', 13, 10, 8, 11); g.p('#bd8752', [[3, 10], [21, 10], [19, 15], [5, 15]]); g.r('#e8b42c', 11, 14, 3, 3); g.r('#bd8752', 4, 16, 2, 4); },
  bag3: g => pack(g, LEATHERS),
  bag4: g => { pack(g, ['#2f4a22', '#4c6e34', '#7fa054']); g.r('#8a3f2c', 3, 1, 18, 4); g.r('#c8603a', 3, 1, 18, 1); g.r('#e8d8b0', 7, 1, 2, 4); g.r('#e8d8b0', 15, 1, 2, 4); },
  bag6: g => { sack(g, ['#3a2012', '#7a4a28', '#c08a58'], 9, 17); g.p('#5a3a20', [[4, 9], [20, 9], [18, 15], [6, 15]]); g.l('#f0dcb0', [[6, 14], [18, 14]]); g.r('#fff2b0', 10, 12, 4, 5); g.r('#86601e', 11, 14, 2, 2); g.r('#f0dcb0', 5, 18, 1, 3); g.r('#f0dcb0', 18, 18, 1, 3); },
  bag5: g => { sack(g, ['#2a1850', '#5a36b0', '#9a6cf0'], 9, 17); for (const [x, y] of [[4, 5], [20, 8], [12, 14], [18, 2]]) { g.r('#fff2b0', x, y - 1, 1, 3); g.r('#fff2b0', x - 1, y, 3, 1); } },
});
