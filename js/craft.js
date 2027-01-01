'use strict';
// Wood: the side quest, the camp workbench and what it makes (gathering is in gather.js).

// ---------- Materials ----------
// They are kept like consumables (bag, storage, floor) but cannot be used or bought.
Object.assign(SUPPLIES, {
  wood: { name: 'Legno', icon: '🪵', desc: 'Un ceppo ancora umido di resina. Conta più anelli di quanti anni abbia il regno.', material: true, weight: 0 },
  plank: { name: 'Asse', icon: '🟫', desc: 'Piallata dritta, con una venatura che sembra un fiume visto dall\'alto.', made: true, rarity: 'magic', material: true, weight: 0 },
  pole: { name: 'Palo', icon: '🪧', desc: 'Scortecciato e appuntito. Regge una tenda, o tiene lontano chi non è invitato.', made: true, rarity: 'magic', material: true, weight: 0 },
  beam: { name: 'Trave', icon: '🧱', desc: 'Due assi e un palo che hanno deciso di non separarsi più. Ci si può appoggiare un tetto.', made: true, rarity: 'magic', material: true, weight: 0 },
});
Object.assign(ICONS, {
  wood: g => { // three logs in a heap, seen from their sawn ends
    const log = (x, y) => { g.p('#5d3a22', [[x, y], [x + 11, y - 5], [x + 15, y - 4], [x + 16, y], [x + 5, y + 7], [x + 1, y + 6]]); g.l('#8a5a30', [[x + 3, y - 1], [x + 13, y - 5]], 2);
          g.l('#3a2214', [[x + 7, y + 3], [x + 15, y - 1]]); g.p('#c89a62', [[x + 1, y], [x + 4, y], [x + 6, y + 2], [x + 6, y + 5], [x + 4, y + 7], [x + 1, y + 7], [x - 1, y + 5], [x - 1, y + 2]]);
          g.r('#8a5a30', x + 1, y + 2, 3, 3); g.r('#e8c890', x + 2, y + 3, 1, 1); };
    log(7, 7); log(2, 15); log(10, 15); g.r('#5a7a3a', 14, 3, 4, 1); g.r('#7c9a48', 15, 2, 2, 1);
  },
  plank: g => { for (const y of [3, 9, 15]) { g.p('#c8975a', [[2, y + 3], [19, y - 1], [22, y + 2], [5, y + 6]]); g.p('#8a5a30', [[5, y + 6], [22, y + 2], [22, y + 4], [5, y + 8]]); g.r('#5d3a22', 7, y + 3, 1, 1); } },
  pole: g => { g.l('#8a5a30', [[4, 20], [18, 4]], 4); g.l('#c8975a', [[4, 19], [17, 4]]); g.p('#e8c890', [[17, 2], [22, 2], [21, 7]]); g.l('#5d3a22', [[8, 17], [11, 14]]); },
  beam: g => { g.p('#c8975a', [[1, 13], [17, 3], [23, 6], [7, 16]]); g.p('#8a5a30', [[7, 16], [23, 6], [23, 12], [7, 22]]); g.p('#e8c890', [[1, 13], [7, 16], [7, 22], [1, 19]]); g.r('#8a5a30', 3, 17, 2, 2); g.r('#4a4650', 12, 13, 2, 6); },
});
for (const id of ['wood', 'plank', 'pole', 'beam']) SUPPLIES[id].icon = iconImg(id);

// what the bench makes: [result, what it takes]
const RECIPES = [['plank', { wood: 2 }], ['pole', { wood: 3 }], ['beam', { plank: 2, pole: 1 }]];

// ---------- The side quest ----------
const SIDE_QUEST = {
  title: 'Il banco del falegname', n: 4, coins: 0, // a floor of the wood has up to four
  text: 'Ho visto un regno cadere in una notte. Vorrei vedere qualcosa che viene costruito. Prendi un\'accetta dal mio banco e abbatti 4 alberi del bosco. Quelli del campo lasciali in piedi: mi ricordano un giardino.',
};
const BIOMES = () => Object.keys(THEMES).filter(k => THEMES[k].deep);
// offered once the exploring milestone is reached
function offerSideQuest(p = G.p) {
  if (p.craft && p.craft.state === 'active' && p.craft.n >= SIDE_QUEST.n) Object.assign(p.craft, { state: 'done', n: SIDE_QUEST.n });
  checkAchievements(p);
  if (p.craft || NET.home || !gatheringOpen(p)) return;
  p.craft = { state: 'offer', n: 0 };
  log('Miriel ha un nuovo incarico per te.', 'up');
}
const benchBuilt = (p = G.p) => !!p.craft && p.craft.state === 'over';

// ---------- One look for every quest: title, story, goal, reward ----------
function questBlock({ state, title, text, goal, n, max, reward, button }) {
  const note = state === 'offer' ? 'Parla con Miriel per accettarlo.' : state === 'done' ? 'Completato: torna da Miriel.' : '';
  return `<div class="quest ${state}"><b>${title}</b><span>${text}</span>
    <span class="goal"><i>Obiettivo</i> ${goal}: <span class="count">${n}/${max}</span></span>
    <span class="goal"><i>Ricompensa</i> <span class="prize">${reward}</span></span>
    ${button !== undefined ? button : note ? `<span class="count">${note}</span>` : ''}</div>`;
}
const coinPrize = n => n > 0 ? ` · ${n} ${COIN}` : '';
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
  if (c.state === 'over') return buttons ? '' : '<div class="hint">Il Workbench è all\'accampamento.</div>';
  const button = !buttons ? undefined : c.state === 'offer' ? '<button id="sideAccept">Accetta incarico</button>' : c.state === 'done' ? '<button id="sideDeliver">Consegna</button>' : '';
  return questBlock({ state: c.state, title: SIDE_QUEST.title, text: SIDE_QUEST.text, goal: `Abbatti ${SIDE_QUEST.n} alberi`, n: c.n, max: SIDE_QUEST.n, reward: 'Il Workbench nell\'accampamento' + coinPrize(SIDE_QUEST.coins), button });
}
function acceptSideQuest() {
  const w = G.p.world;
  for (const idx of Object.keys(w.chopped || {})) if (zoneMeta(+idx).themeKey === 'forest') delete w.chopped[idx];
  G.p.craft.state = 'active'; sfx('ok'); log(hasTool('axe') ? 'Vai nel Bosco Antico e abbatti gli alberi.' : 'Ti serve l\'accetta: la vendo io.', 'up'); save(); }
function deliverSideQuest() {
  if (!G.p.craft || G.p.craft.state !== 'done') return;
  G.p.craft.state = 'over'; G.p.gold += SIDE_QUEST.coins;
  if (G.zone.town) placeBench(G.zone);
  sfx('fanfare'); log('Il Workbench è montato all\'accampamento.', 'r-rare'); save();
}

// ---------- The bench in the camp ----------
const BENCH = { x: 9.3, y: 27.6 }; // left of the storehouse, as one looks at it
function placeBench(z) {
  if (NET.home || !benchBuilt()) return;
  if (!z.decor.some(d => d.type === 'bench')) {
    z.decor.push({ type: 'bench', x: BENCH.x, y: BENCH.y });
    z.blocks.push(around(BENCH, -1.05, -.6, 1.05, .6));
  }
  if (!z.npcs.some(n => n.type === 'craft')) z.npcs.push({ ...BENCH, name: 'Workbench', type: 'craft' });
}
function benchSprite() {
  return sprite('bench', () => WILD.aged(paint(52, 44, g => {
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
  })));
}
function drawBench(d, sx, sy) {
  shadow(d.x, d.y, 1);
  glow(d.x + .3, d.y - .3, 44, 2.6 * flicker(4), '#ffb04a', .24);
  blitScenery(benchSprite(), sx, sy, d.x + d.y, { lift: 9 });
}

// the bench takes from storage and puts back into storage
const stored = k => G.p.world.stashSupplies[k] || 0;
const canCraft = cost => Object.entries(cost).every(([k, n]) => stored(k) >= n);
function craft(id) {
  const [, cost] = RECIPES.find(r => r[0] === id), w = G.p.world, box = w.stashSupplies;
  if (NET.home) return;
  const no = whyNot(id);
  if (no) return log(no, 'down');
  if (!canCraft(cost)) return log('Nel deposito non c\'è abbastanza materiale.', 'down');
  const freed = Object.entries(cost).filter(([k, n]) => box[k] === n).length;
  if (!SUPPLIES[id].camp && !box[id] && w.stash.length + stacksIn(box) - freed >= stashSize()) return log('Deposito pieno.', 'down');
  for (const [k, n] of Object.entries(cost)) { box[k] -= n; if (box[k] <= 0) delete box[k]; }
  if (SUPPLIES[id].camp) { buildCrate(); save(); return renderPanel(); }
  box[id] = (box[id] || 0) + 1;
  sfx('loot'); log(`Creato: 1 ${SUPPLIES[id].name} (nel deposito).`, 'up'); save(); renderPanel();
}
// The bench is split by what comes out of it: parts for other projects, things used up once, things
// that stay yours and only need a rest, and what changes the camp. Recipes sort themselves.
const BENCH_TABS = [['materials', 'Materiali'], ['supplies', 'Consumabili'], ['tools', 'Strumenti'], ['camp', 'Campo']];
const BENCH_HINT = {
  materials: 'Pezzi lavorati, da usare negli altri progetti.',
  supplies: 'Si usano una volta sola, poi spariscono.',
  tools: 'Restano tuoi: dopo l\'uso hanno solo bisogno di riposare.',
  camp: 'Ciò che cambia l\'accampamento. Ogni guardiano vinto porta un nuovo progetto.',
};
const benchSection = id => { const s = SUPPLIES[id]; return s.camp || s.frag ? 'camp' : s.material ? 'materials' : s.keep ? 'tools' : 'supplies'; };
let benchTab = 'materials';
function renderCraft() {
  const card = ([id, cost]) => { const s = SUPPLIES[id], no = whyNot(id); return `<div class="recipe ${canCraft(cost) && !no ? '' : 'poor'}">
    <div class="made">${s.icon}</div>
    <div class="what"><b>${s.name}</b>${s.material ? `<small>nel deposito: ${stored(id)}</small>` : `<small>${s.desc}</small>`}
      <span>${Object.entries(cost).map(([k, n]) => `<em class="${stored(k) >= n ? '' : 'miss'}" title="${SUPPLIES[k].name}">${SUPPLIES[k].icon} ${stored(k)}/${n}</em>`).join('')}</span></div>
    <button data-craft="${id}">${no === 'Fatto' ? no : 'Crea'}</button></div>`; };
  noteStocks(G.self);
  const list = RECIPES.filter(([id, cost]) => benchSection(id) === benchTab && Object.keys(cost).every(k => G.self.had[k]) && (!SUPPLIES[id].frag || G.p.bestiary[guardianOf(SUPPLIES[id].frag)])); // a Fragment is thought of once its guardian has fallen
  $('panel').innerHTML = `<div class="head"><h2>Workbench</h2><button id="closeBtn">Chiudi</button></div>
    <div class="tabs">${BENCH_TABS.map(([id, label]) => `<button data-bench="${id}" class="${id === benchTab ? 'on' : ''}">${label}</button>`).join('')}</div>
    <div class="hint">${BENCH_HINT[benchTab]}</div>${list.map(card).join('') || '<div class="soon">Nessun progetto, per ora.</div>'}`;
  $('closeBtn').onclick = closePanel;
  $('panel').querySelectorAll('[data-bench]').forEach(b => b.onclick = () => { benchTab = b.dataset.bench; renderPanel(); });
  $('panel').querySelectorAll('[data-craft]').forEach(b => { b.quick = () => craft(b.dataset.craft); b.onclick = () => craft(b.dataset.craft); });
}

// ---------- The wood the quest asks for ----------
function questWood() {
  const c = G.p.craft;
  if (!c || c.state !== 'active') return;
  c.n = Math.min(SIDE_QUEST.n, c.n + 1);
  if (c.n >= SIDE_QUEST.n) { c.state = 'done'; log(`Incarico completato: ${SIDE_QUEST.title}. Torna da Miriel.`, 'up'); }
  else log(`Alberi abbattuti: ${c.n}/${SIDE_QUEST.n}`, 'up');
}
// the axe, swung from the side; its cutting edge faces the way the blow travels
function holdAxe(p, hx, hy, a, side, k) {
  // raised slowly, brought down in a flash, left in the wood a moment, then pulled free
  const angleAt = q => q < .5 ? -2.1 * smooth(q / .5) : q < HIT_AT.axe ? mix(-2.1, .55, ((q - .5) / (HIT_AT.axe - .5)) ** 2) : q < .82 ? .55 : mix(.55, 0, (q - .82) / .18);
  const draw = (q, alpha) => {
    const step = Math.round((a + side * angleAt(q)) * 10) / 10;
    // under the handle when swinging one way, over it the other
    const turned = sprite(`axe|${side}|${step}`, () => {
      const art = paint(12, 10, g => {
        const rect = (c, x, y, w, h) => g.r(c, x, side > 0 ? y : 10 - y - h, w, h);
        g.p('#aab0bc', [[7, side > 0 ? 3 : 7], [10, side > 0 ? 3 : 7], [12, side > 0 ? 9 : 1], [6, side > 0 ? 9 : 1]]);
        rect('#eef4ff', 7, 8, 4, 1); rect('#6b6773', 8, 2, 2, 2); rect('#8a5a30', 0, 4, 10, 2); rect('#b9854a', 0, side > 0 ? 4 : 5, 7, 1);
      });
      return rotated(art, step, 2, art.height / 2);
    });
    blit(turned, hx, hy + turned.height * U / 2, { alpha });
  };
  if (k > .5 && k < HIT_AT.axe + .04) { draw(k - .07, .2); draw(k - .035, .4); }
  draw(k);
}
