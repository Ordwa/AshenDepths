'use strict';
// What one can do in the event rooms. What it costs is counted in the bag and in one's own storehouse.

Object.assign(EVENTS, {
  forest: { name: 'Conciatore', type: 'station', station: 'tanner', half: 1.7 },
  swamp: { name: 'Calderone', type: 'station', station: 'cauldron', half: 1.7 },
  forge: { name: 'Forgia', type: 'station', station: 'forge', half: 2.1 },
  void: { name: 'Tavolo degli incantamenti', type: 'station', station: 'enchant', half: 1.9 },
  bones: { name: 'Altare del Re', type: 'station', station: 'altar', half: 2.1 },
  ice: { name: 'Altare di ghiaccio', type: 'station', station: 'ice', half: 1.15 },
  lava: { name: 'Vasca di lava', type: 'station', station: 'fire', half: 1.15 },
  storm: { name: 'Cerchio dei fulmini', type: 'station', station: 'bolt', half: 2 },
});
const TAN = { from: 5, to: 6, cost: { pelt: 12, hide: 8 } };
const FORGE = { step: .1, costs: [{ ore: 4, rivet: 2 }, { ore: 8, rivet: 4 }, { ore: 12, rivet: 6, core: 1 }], slots: ['weapon', 'helmet', 'chest', 'gloves', 'boots'], grows: ['armour', 'evasion', 'es'] };
const ENCHANT = { magic: { shard: 2 }, rare: { shard: 4 }, epic: { shard: 6, core: 1 }, legendary: { shard: 8, core: 3 } };
const WARD = { time: 600, cost: { forge: ['sulfur', 'la Calura'], swamp: ['bile', 'il Miasma'], void: ['shard', 'il Vuoto'], bones: ['bone', 'la Maledizione'], ice: ['frost', 'il Gelo'], blood: ['scrap', 'l\'Emorragia'], lava: ['horn', 'l\'Arsura'], storm: ['feather', 'l\'Elettricità statica'] } };
// the rare thing each ritual wants, and who carries it: only in its own biome
const RITE_DROP = .05, RITE_DROPS = { orc: { kind: 'ember', theme: 'lava' }, brute: { kind: 'tear', theme: 'ice' }, golem: { kind: 'seed', theme: 'storm' } };
const RITES = { fire: { kind: 'ember', ask: 'La lava aspetta una lama, un arco o un bastone. I colpi bruceranno il nemico.' },
  ice: { kind: 'tear', ask: 'Il ghiaccio ha già la forma di un\'arma. I colpi rallenteranno il nemico.' },
  bolt: { kind: 'seed', ask: 'Alza l\'arma al cielo. A ogni colpo la scarica salterà da un nemico all\'altro.' } };
const INFUSED = { fire: 'Infusa di fuoco: i colpi bruciano', ice: 'Infusa di ghiaccio: i colpi rallentano', bolt: 'Infusa di fulmine: la scarica rimbalza tra i nemici' };

Object.assign(SUPPLIES, {
  ember: { ...raw('Cuore di brace', 'Un tizzone che non si è mai spento. Pulsa quando lo si porta vicino alla lava.'), rarity: 'epic', sell: 12 },
  tear: { ...raw('Lacrima di gelo', 'Non si scioglie nemmeno in un pugno chiuso. Il pugno, invece, si arrende.'), rarity: 'epic', sell: 12 },
  seed: { ...raw('Seme di folgore', 'Chi lo ha piantato non è rimasto a vedere cosa cresceva.'), rarity: 'epic', sell: 12 },
});
const wardColors = { forge: ['#7a2c10', '#e86a24', '#ffd08a'], swamp: ['#2c4010', '#7ca828', '#dcf08a'], void: ['#2a1850', '#7a4ad8', '#d8c0ff'], bones: ['#4a4030', '#b8a880', '#fff6dc'],
  ice: ['#1c4a70', '#5cb4e0', '#e0f8ff'], blood: ['#5c0f18', '#c02c38', '#ff9a9a'], lava: ['#6a1408', '#d83c14', '#ffb43c'], storm: ['#5a4a10', '#e0b820', '#fff6b0'] };
Object.assign(ICONS, {
  ember: g => { g.p('#1c0c0c', [[12, 0], [20, 6], [23, 14], [17, 23], [7, 23], [1, 15], [4, 6]]); g.p('#4a2420', [[12, 2], [18, 7], [21, 14], [16, 21], [8, 21], [3, 14], [6, 7]]);
    g.p('#c83c14', [[12, 5], [17, 12], [14, 19], [9, 19], [6, 12]]); g.p('#ff9a2e', [[12, 8], [15, 13], [12, 17], [9, 13]]); g.r('#fff0b0', 11, 11, 2, 4); g.l('#ff7a1e', [[4, 15], [8, 12]]);
    g.l('#ff7a1e', [[16, 16], [20, 14]]); },
  tear: g => { g.p('#123450', [[12, 0], [20, 13], [18, 20], [12, 23], [6, 20], [4, 13]]); g.p('#4ca4d4', [[12, 3], [18, 13], [16, 19], [12, 21], [8, 19], [6, 13]]);
        g.p('#a8e4f8', [[12, 4], [12, 20], [8, 18], [7, 13]]); g.r('#ffffff', 9, 11, 2, 5); g.r('#ffffff', 12, 7, 1, 2); g.r('#dff8ff', 14, 15, 2, 2); g.r('#a8e4f8', 2, 4, 2, 2);
        g.r('#a8e4f8', 20, 3, 2, 2); },
  seed: g => { g.p('#3a2c08', [[12, 4], [19, 9], [19, 17], [12, 23], [5, 17], [5, 9]]); g.p('#8a6a10', [[12, 6], [17, 10], [17, 16], [12, 21], [7, 16], [7, 10]]);
        g.p('#ffe95c', [[14, 7], [9, 14], [12, 14], [10, 20], [16, 12], [13, 12]]); g.r('#ffffff', 12, 11, 1, 3); g.l('#ffe95c', [[12, 4], [10, 2], [13, 0]]);
        g.l('#fff2a0', [[20, 7], [22, 5], [21, 3]]); g.l('#fff2a0', [[3, 8], [1, 6]]); },
});
for (const k of ['ember', 'tear', 'seed']) SUPPLIES[k].icon = iconImg(k);
for (const [k, [, name]] of Object.entries(WARD.cost)) {
  const id = 'ward_' + k;
  ICONS[id] = g => { bottle(g, wardColors[k]); g.r('#e8dcb8', 8, 14, 8, 5); g.r('#a8946a', 8, 18, 8, 1); g.r(wardColors[k][0], 11, 15, 2, 3); g.r(wardColors[k][0], 10, 16, 4, 1); };
  SUPPLIES[id] = { name: 'Pozione contro ' + name, icon: iconImg(id), desc: `Per 10 minuti ${name} non ti fa niente`, weight: 0, rarity: 'rare', sell: 6, made: true, cd: 1, use: () => drinkWard(k) };
  DRINK_COLORS[id] = wardColors[k].slice(1);
}
function drinkWard(k) {
  const p = G.p, w = p.wards || (p.wards = {});
  w[k] = WARD.time; refresh(); drinkFx('ward_' + k); sfx('potion'); log(`Per 10 minuti ${WARD.cost[k][1]} non ti indebolisce.`, 'up');
  return true;
}
const wardText = () => Object.entries(G.p.wards || {}).filter(([, t]) => t > 0).map(([k, t]) => `${glyph('flask')} ${DEBUFFS[k].name} ${t > 60 ? Math.ceil(t / 60) + ' min' : Math.ceil(t) + 's'}`).join(' · ');

// ---------- Materials: the bag first, then one's own storehouse ----------
const ownBox = () => (NET.home ? NET.home.world : G.self.world).stashSupplies;
const owned = k => (G.self.supplies[k] || 0) + (ownBox()[k] || 0);
const canPay = cost => Object.entries(cost).every(([k, n]) => owned(k) >= n);
function pay(cost) {
  if (!canPay(cost)) return false;
  const bag = G.self.supplies, box = ownBox();
  for (const [k, n] of Object.entries(cost)) { const a = Math.min(n, bag[k] || 0); if (a) { bag[k] -= a; if (!bag[k]) delete bag[k]; } if (n > a) { box[k] -= n - a; if (!box[k]) delete box[k]; } }
  return true;
}
const costText = cost => Object.entries(cost).map(([k, n]) => `<span class="${owned(k) >= n ? 'up' : 'down'}">${SUPPLIES[k].icon} ${SUPPLIES[k].name} ${owned(k)}/${n}</span>`).join(' ');

// ---------- The menus ----------
function eventMenu(title, hint, buttons, back) {
  screen(`<h2>${title}</h2><div class="menu event">${hint ? `<p class="hint">${hint}</p>` :
        ''}${buttons.map((b, i) => `<button class="two" data-do="${i}"${b.off ? ' disabled' : ''}><span>${b.text}</span>${b.small ? `<small>${b.small}</small>` : ''}</button>`).join('')}${back ? '' :
        '<button id="back">Esci</button>'}</div>`, { back: back || unpause });
  if (!back) $('back').onclick = unpause;
  $('screen').querySelectorAll('[data-do]').forEach(b => b.onclick = () => buttons[+b.dataset.do].go());
}
const itemName = it => `<span class="r-${it.rarity}">${itemIcon(it)} ${esc(it.name)}${it.plus ? ` +${it.plus}` : ''}</span>`;
const wearing = it => Object.values(G.p.equip).includes(it);
function eventDone(n, text, color) { refresh(); updateHud(); n.glow = G.t; burst(n.x, n.y, color, 30); G.shake = Math.max(G.shake, 2); sfx('fanfare'); log(text, 'up'); save(); }

const STATION_MENU = {
  tanner(n) {
    const bag = G.p.equip.bag, tier = bagTier(bag);
    if (tier >= TAN.to) return eventMenu(n.name, 'La tua borsa ha già 50 posti: più di così non si porta.', []);
    if (tier < TAN.from) return eventMenu(n.name, `Qui si allarga la borsa da ${BAGS[TAN.from].size} posti fino a ${BAGS[TAN.to].size}. Torna quando la indosserai.`, []);
    eventMenu(n.name, costText(TAN.cost), [{ text: 'Allarga la borsa', small: `da ${BAGS[TAN.from].size} a ${BAGS[TAN.to].size} posti`, off: !canPay(TAN.cost),
            go() { if (!pay(TAN.cost)) return; G.p.equip.bag = makeBag(TAN.to); unpause(); eventDone(n, `${BAGS[TAN.to].n}: ora hai ${BAGS[TAN.to].size} posti.`, '#c08a58'); } }]);
  },
  cauldron(n) {
    const felt = sufferedWeaknesses(G.self), known = Object.entries(WARD.cost).filter(([k]) => felt[k]);
    eventMenu(n.name, known.length ? 'Ogni pozione annulla per 10 minuti il malus di un bioma.' : 'Non hai ancora subìto il malus di nessun bioma: qui non c\'è niente da preparare.', known.map(([k, [what, name]]) => {
      const cost = { shroom: 1, [what]: 2 }, id = 'ward_' + k;
      return { text: `${SUPPLIES[id].icon} Contro ${name}`, small: costText(cost), off: !canPay(cost), go() {
        if (!canCarrySupply(id)) return log('Borsa piena.', 'down');
        if (!pay(cost)) return; G.p.supplies[id] = (G.p.supplies[id] || 0) + 1; eventDone(n, `Creata: ${SUPPLIES[id].name}.`, '#8ae04a'); STATION_MENU.cauldron(n); } };
    }));
  },
  forge(n) {
    const list = FORGE.slots.map(s => G.p.equip[s]).filter(Boolean);
    eventMenu(n.name, list.length ? 'Cosa metti sull\'incudine? Ogni livello dà il 10% in più.' : 'Non indossi niente che si possa forgiare.', list.map(it => ({ text: itemName(it), small: (it.plus || 0) >= 3 ? 'Al massimo' : forgeText(it), off: (it.plus || 0) >= 3, go: () => forgeOne(n, it) })));
  },
  enchant(n) {
    const list = [...Object.values(G.p.equip), ...G.p.inv].filter(it => it && ENCHANT[nextRarity(it)] && it.slot !== 'bag' && !it.relic);
    eventMenu(n.name, list.length ? 'Quale oggetto sale di rarità?' : 'Non hai oggetti la cui rarità possa salire.', list.map(it => ({ text: itemName(it), small: `${wearing(it) ? 'Indossato · ' : ''}diventa ${TIERS[tierOf(nextRarity(it))].label.toLowerCase()}`, go: () => enchantOne(n, it) })));
  },
  altar(n, chosen = []) {
    const able = G.p.inv.filter(it => it.slot !== 'bag' && !it.relic && it.rarity !== 'unique' && !lastWeapon(it)), many = it => able.filter(o => o.rarity === it.rarity).length >= 3;
    const list = able.filter(it => many(it) && (!chosen.length || it.rarity === chosen[0].rarity)).sort((a, b) => tierOf(a.rarity) - tierOf(b.rarity));
    eventMenu(n.name, list.length ? `Offri 3 oggetti della stessa rarità: ne avrai 1 a caso, di rarità superiore. Scelti: ${chosen.length} su 3.` : 'Servono 3 oggetti della stessa rarità, nella borsa.', [
      ...(chosen.length === 3 ? [{ text: 'Sacrifica i tre oggetti', small: `in cambio di 1 oggetto ${TIERS[tierOf(chosen[0].rarity) + 1].label.toLowerCase()}`, go: () => sacrifice(n, chosen) }] : []),
      ...list.map(it => ({ text: `${chosen.includes(it) ? '✓ ' : ''}${itemName(it)}`, small: TIERS[tierOf(it.rarity)].label, off: chosen.length === 3 && !chosen.includes(it), go: () => STATION_MENU.altar(n, chosen.includes(it) ? chosen.filter(o => o !== it) : [...chosen, it]) }))]);
  },
};
for (const elem of Object.keys(RITES)) STATION_MENU[elem] = n => {
  const r = RITES[elem], w = G.p.equip.weapon, cost = { [r.kind]: 1 };
  if (!w) return eventMenu(n.name, 'Serve un\'arma in mano.', []);
  if (w.infused === elem) return eventMenu(n.name, `${itemName(w)} porta già questo elemento.`, []);
  eventMenu(n.name, `${r.ask} ${costText(cost)}${w.infused ? `<br>${INFUSED[w.infused].split(':')[0]}: questa infusione andrà persa.` : ''}`, [{ text: 'Compi il rituale', small: itemName(w), off: !canPay(cost), go() { if (!pay(cost)) return; unpause(); startRite(n, elem, w); } }]);
};
const useStation = n => { if (!G.p.rite) STATION_MENU[n.station](n); };

// ---------- Forge ----------
// always worked out from what the thing was before its first blow of the hammer
const forged = (it, plus) => { const r = it.raw || { dmg: it.dmg, imp: it.imp }, k = 1 + FORGE.step * plus, up = (v, n) => Math.max(v + n, Math.round(v * k));
  return { dmg: r.dmg && [Math.round(r.dmg[0] * k), up(r.dmg[1], plus)], imp: Object.fromEntries(Object.entries(r.imp || {}).map(([s, v]) => [s, FORGE.grows.includes(s) ? up(v, plus) : v])) }; };
const FORGE_WORDS = { armour: 'Armatura', evasion: 'Evasione', es: 'Scudo' };
function forgeText(it) { const a = forged(it, (it.plus || 0) + 1); return it.dmg ? `Danno ${it.dmg.join('–')}, poi ${a.dmg.join('–')}` : FORGE.grows.filter(s => it.imp[s]).map(s => `${FORGE_WORDS[s]} ${it.imp[s]}, poi ${a.imp[s]}`).join(' · '); }
function forgeOne(n, it) {
  const plus = (it.plus || 0) + 1, cost = FORGE.costs[plus - 1];
  eventMenu(itemName(it), `${forgeText(it)}<br>${costText(cost)}`, [{ text: `Porta a +${plus}`, off: !canPay(cost), go() {
    if (!pay(cost)) return;
    it.raw = it.raw || { ...(it.dmg ? { dmg: [...it.dmg] } : {}), imp: { ...it.imp } };
    const a = forged(it, plus); if (a.dmg) it.dmg = a.dmg; it.imp = a.imp; it.plus = plus;
    unpause(); eventDone(n, `${it.name} ora è +${plus}.`, '#ffb43c'); } }], () => STATION_MENU.forge(n));
}

// ---------- Enchanting table ----------
const nextRarity = it => TIERS[tierOf(it.rarity) + 1]?.id;
function enchantOne(n, it) {
  const to = nextRarity(it), cost = ENCHANT[to];
  eventMenu(itemName(it), `Resta lo stesso oggetto e guadagna nuovi bonus.<br>${costText(cost)}`, [{ text: `Rendi ${TIERS[tierOf(to)].label.toLowerCase()}`, off: !canPay(cost), go() {
    if (!pay(cost)) return;
    it.rarity = to; if (WPN.includes(it.slot)) it.sec = true;
    const want = Math.max(modCount(it) + 1, TIERS[tierOf(to)].mods[0]); while (modCount(it) < want && rollAffix(it)) ;
    unpause(); eventDone(n, `${it.name}: ora è ${TIERS[tierOf(to)].label.toLowerCase()}.`, '#9a62f0'); } }], () => STATION_MENU.enchant(n));
}

// ---------- King's altar ----------
function sacrifice(n, three) {
  const p = G.p;
  if (three.length !== 3 || three.some(it => !p.inv.includes(it))) return;
  const ilvl = Math.round(three.reduce((a, it) => a + it.ilvl, 0) / 3), to = nextRarity(three[0]);
  let it = to === 'unique' ? makeUnique(ilvl, p.cls) : null;
  if (!it) { let slot = pick(['weapon', 'weapon', 'helmet', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring', 'belt']);
      if (slot === 'weapon') slot = CLASSES[p.cls].weapon && Math.random() < RULES.loot.ownWeapon ? CLASSES[p.cls].weapon : pick(WPN);
      it = makeItem({ slot, ilvl, rarity: to === 'unique' ? 'legendary' : to }); }
  p.inv = p.inv.filter(o => !three.includes(o)); p.inv.push(it);
  eventDone(n, `Il Re accetta. Ricevuto: ${it.name}.`, '#8ae0d0');
  screen(`<h2>Il Re accetta</h2><div class="menu">${itemTip(it)}<button id="back">Prendi</button></div>`, { back: unpause }); $('back').onclick = unpause;
}

// ---------- Rituals ----------
function startRite(n, elem, w) { const p = G.p; p.act = null; p.roll = null; p.sitting = false; p.rite = { n, elem, t: 0, w, x: n.x, y: n.y }; sfx('portal'); }
function stepStations(dt) {
  const p = G.p;
  for (const k in p.wards || {}) { if (!(p.wards[k] > 0)) { delete p.wards[k]; continue; } const t = p.wards[k] -= dt; if (t <= 0) { delete p.wards[k]; refresh(); log(`La pozione contro ${WARD.cost[k][1]} è finita.`, 'down'); } }
  const r = p.rite; if (!r) return;
  r.t += dt; p.inv_t = Math.max(p.inv_t, .3);
  const at = r.elem === 'bolt' ? .5 : .62;
  if (!r.done && r.t > RITE.time * at) { r.done = true; r.w.infused = r.elem; G.shake = 4; sfx(r.elem === 'bolt' ? 'crit' : 'boom'); save(); }
  if (r.t >= RITE.time) { p.rite = null; eventDone(r.n, `${r.w.name}. ${INFUSED[r.elem]}.`, INFUSE[r.elem].light); }
}
