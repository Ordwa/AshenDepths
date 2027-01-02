'use strict';
// Item generation and ground loot.

// Six rarities, from common to unique. `from` is the first floor where one can be found, `chance`
// how likely it is there once well past it; `mods` how many bonuses it carries.
// (The internal names are older than the colours: 'magic' is the green tier, 'rare' the blue one.)
const TIERS = [
  { id: 'normal', label: 'Comune', from: 1, mods: [0, 0], price: 2 },
  { id: 'magic', label: 'Non comune', from: 4, chance: .22, mods: [1, 2], price: 6 },
  { id: 'rare', label: 'Raro', from: 7, chance: .08, mods: [2, 3], price: 18 },
  { id: 'epic', label: 'Epico', from: 13, chance: .03, mods: [3, 4], price: 30 },
  { id: 'legendary', label: 'Leggendario', from: 19, chance: .012, mods: [5, 6], price: 45 },
  { id: 'unique', label: 'Unico', from: 19, chance: .012, mods: [0, 0], price: 45 }, // as common as a legendary
];
const tierOf = id => TIERS.findIndex(t => t.id === id);
// no better than what the floor allows
const capRarity = (id, ilvl) => TIERS[Math.min(tierOf(id), TIERS.filter(t => ilvl >= t.from).length - 1)].id;
// the deeper past its first floor, the likelier a tier gets
function rollRarity(ilvl, boost = 1) {
  const roll = Math.random();
  let sum = 0;
  for (let i = TIERS.length - 1; i > 0; i--) {
    const t = TIERS[i];
    if (ilvl < t.from) continue;
    sum += t.chance * Math.min(1, .4 + (ilvl - t.from) * .1) * boost;
    if (roll < sum) return t.id;
  }
  return 'normal';
}

let itemSeq = 1;
const newUid = () => Date.now().toString(36) + (itemSeq++);
const slotKind = slot => slot.startsWith('ring') ? 'ring' : slot;

function rollAffix(it) {
  const pool = AFFIXES.filter(a => a.on.includes(it.slot) && !(a.s in it.mods));
  if (!pool.length) return false;
  const a = pick(pool);
  const v = rand(a.min, a.max) * (1 + (it.ilvl - 1) * a.scale);
  it.mods[a.s] = Math.max(1, Math.round(v));
  return true;
}
const modCount = it => Object.keys(it.mods).length;

const RARE_A = ['Morso', 'Giuramento', 'Lamento', 'Artiglio', 'Sussurro', 'Fardello', 'Marchio', 'Veglia', 'Rovina', 'Presagio'];
const RARE_B = ['del Corvo', 'delle Ceneri', 'del Sepolcro', 'della Tempesta', 'del Lupo', 'dell\'Abisso', 'del Martire', 'della Brina', 'del Verme', 'della Guglia'];

function nameItem(it) {
  const base = BASES[it.slot][it.baseIdx].n;
  it.base = base;
  if (['rare', 'epic', 'legendary'].includes(it.rarity)) it.name = `${pick(RARE_A)} ${pick(RARE_B)}`;
  else if (it.rarity !== 'unique') it.name = base;
}

// what a base gives on a piece of that level: flat numbers grow by a tenth a level, the damage of the armour families by less
const ARMOUR_SLOTS = ['helmet', 'chest', 'gloves', 'boots'], ARMOUR_DAMAGE = ['swordPct', 'bowPct', 'staffPct'];
function impAt(slot, stat, value, ilvl) {
  const each = ['armour', 'evasion', 'es', 'life', 'swordLife', 'addPhys'].includes(stat) ? .1 : ARMOUR_SLOTS.includes(slot) && ARMOUR_DAMAGE.includes(stat) ? .06 : 0;
  return Math.round(value * (1 + (ilvl - 1) * each));
}
// armour made before the families gave anything more receives it now; what it already has stays as it is
function completeArmour(it) {
  if (!it || !ARMOUR_SLOTS.includes(it.slot)) return;
  const base = BASES[it.slot][it.baseIdx || 0].imp;
  for (const s in base) if (!(s in (it.imp || (it.imp = {})))) it.imp[s] = impAt(it.slot, s, base[s], it.ilvl || 1);
}
function makeItem({ slot, ilvl = 1, rarity = 'normal', baseIdx }) {
  if (baseIdx === undefined) baseIdx = randi(0, WPN.includes(slot) ? Math.min(2, Math.floor(ilvl / 4)) : BASES[slot].length - 1);
  const base = BASES[slot][baseIdx];
  const it = { uid: newUid(), slot, baseIdx, ilvl, rarity, mods: {}, imp: {} };
  const k = 1 + (ilvl - 1) * .1;
  for (const s in base.imp || {}) it.imp[s] = impAt(slot, s, base.imp[s], ilvl);
  if (base.dmg) {
    const w = power(ilvl);
    it.dmg = [Math.round(base.dmg[0] * w), Math.round(base.dmg[1] * w)];
    it.aps = base.aps;
  }
  if (WPN.includes(slot)) it.sec = rarity !== 'normal'; // every coloured weapon has its second attack
  const n = randi(...TIERS[tierOf(rarity)].mods);
  for (let i = 0; i < n; i++) rollAffix(it);
  nameItem(it);
  return it;
}

// Some armour and jewellery carries an active ability instead of passive bonuses.
function giveActive(it, cls) {
  // abilities that are now a weapon's own are no longer found on armour
  const taken = Object.values(BASES).flat().map(b => b.sec);
  const pool = CLASSES[cls].skills.slice(2).filter(s => !taken.includes(s));
  if (!pool.length || WPN.includes(it.slot) || Math.random() >= RULES.loot.active) return it;
  it.skill = pick(pool); it.mods = {}; it.rarity = 'magic'; // never on the first floors: see randomDrop
  nameItem(it);
  return it;
}

// their bonuses are this share of what is written in data.js; drawbacks stay whole
// `pool`: only these kinds of item (null if there is no unique among them)
function makeUnique(ilvl, cls, pool) {
  const list = UNIQUES.filter(u => pool ? pool.includes(u.slot) : !WPN.includes(u.slot) || !CLASSES[cls].weapon || u.slot === CLASSES[cls].weapon);
  if (!list.length) return null;
  const u = pick(list);
  const it = makeItem({ slot: u.slot, ilvl, rarity: 'normal', baseIdx: u.base });
  it.rarity = 'unique';
  if (WPN.includes(u.slot)) it.sec = true;
  it.name = u.n;
  it.flavor = u.flavor;
  const k = 1 + (ilvl - 1) * .05;
  for (const s in u.mods) {
    const v = u.mods[s] > 0 ? u.mods[s] * RULES.loot.uniquePower : u.mods[s];
    it.mods[s] = Math.round(['life', 'es', 'armour', 'addFire', 'lifeRegen'].includes(s) ? v * k : v);
  }
  return it;
}

function randomDrop(ilvl, bonus = 0, pool) {
  const p = G.p;
  const rar = 1 + ((p.stats.rarity || 0) + bonus) / 100;
  let rarity = rollRarity(ilvl, rar);
  if (rarity === 'unique') {
    const u = makeUnique(ilvl, p.cls, pool);
    if (u) return u;
    rarity = 'legendary';
  }
  // mostly the weapon in hand, sometimes another one
  const weapon = () => CLASSES[p.cls].weapon && Math.random() < RULES.loot.ownWeapon ? CLASSES[p.cls].weapon : pick(WPN);
  let slot = pick(pool || ['weapon', 'weapon', 'helmet', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring', 'belt']);
  if (slot === 'weapon') slot = weapon();
  const it = makeItem({ slot, ilvl, rarity });
  return ilvl >= TIERS[1].from && rarity !== 'epic' && rarity !== 'legendary' ? giveActive(it, p.cls) : it;
}

// what the merchant pays: a coin for the sword one starts with, little for an old bag.
// RULES.shop.pay lowers or raises everything she buys at once; it is never less than a coin
const paid = v => Math.max(1, Math.round(v * RULES.shop.pay));
const sellPrice = it => it.slot === 'bag' ? paid(10 * bagTier(it)) : it.starter ? 1 : paid(TIERS[tierOf(it.rarity)].price * (1 + it.ilvl * RULES.shop.sellGrowth));

// what is worked is worth the wood that went into it
function supplyPrice(k) {
  const made = RECIPES.find(([id]) => id === k);
  if (made) return Object.entries(made[1]).reduce((a, [id, n]) => a + n * supplyPrice(id), 0);
  return paid(SUPPLIES[k].sell || (SUPPLIES[k].material ? RULES.shop.resource : SUPPLIES[k].price * RULES.shop.supply));
}
// why a thing in the bag stays there, or '' when she takes it
const keepsIt = (it, p = G.p) => it.slot === 'bag' ? (bagTier(it) > bagTier(p.equip.bag) ? 'Più grande della tua: indossala' : '') : lastWeapon(it, p.world.stash) ? 'È la tua unica arma' : '';

// ---------- Bottino a terra ----------
// ---------- Space in the bag and in storage ----------
// Every item and every kind of consumable takes one slot. The bonuses are there for later progression.
// bagSize is in bags.js
const stashSize = (p = G.p) => 30 + (p.world.stashBonus || 0);
const stacksIn = supplies => Object.values(supplies).filter(n => n > 0).length;
// the stock on Y is worn like a weapon: it is not in the bag and takes no place there
const onSlot = (kind, p = G.p) => p.map?.y?.supply === kind;
const bagStacks = (p = G.p) => Object.fromEntries(Object.entries(p.supplies).filter(([k, n]) => n > 0 && !onSlot(k, p)));
const bagUsed = (p = G.p) => p.inv.length + stacksIn(bagStacks(p));
const bagFull = (p = G.p) => bagUsed(p) >= bagSize(p);
const canCarrySupply = (kind, p = G.p) => p.supplies[kind] > 0 || onSlot(kind, p) || !bagFull(p);

function randomSupply() {
  const pool = Object.keys(SUPPLIES);
  let r = Math.random() * pool.reduce((a, k) => a + SUPPLIES[k].weight, 0);
  return pool.find(k => (r -= SUPPLIES[k].weight) < 0) || 'bandage';
}

// The hero can open a portal once a guardian has fallen and, in a first game, the lessons are over.
const portalAwake = p => Object.keys(BOSSES).some(id => p.bestiary[id]) && (!p.tutorial || !!p.tutorial.over || (p.world && p.world.deepest >= BOSS_EVERY));

// Opens a lasting portal to camp here; it replaces the previous one.
function openReturnPortal() {
  const p = G.p, z = G.zone;
  if (NET.home) { log('Nel mondo di un altro lo può usare solo chi ospita.'); return false; }
  if (!portalAwake(p)) { log('Imparerai ad aprire un portale dopo il primo guardiano.'); return false; }
  if (z.town) { log('Sei già all\'accampamento.'); return false; }
  const spot = [[1.2, 0], [0, 1.2], [-1.2, 0], [0, -1.2], [0, 0]].map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy })).find(o => fits(o.x, o.y, .35)) || { x: p.x, y: p.y };
  z.campPortal = { ...spot, to: 'town', label: 'Accampamento', own: true };
  p.world.portal = { idx: z.idx, x: spot.x, y: spot.y }; // usable from camp straight away
  if (NET.remote && NET.remote.campPortal && NET.remote.campPortal.own) NET.remote.campPortal = null;
  ring(spot.x, spot.y, 1.5, '#ffb15c', .5);
  sfx('portal');
  save();
  closePanel();
  return true;
}

// A handful of the camp's ash: back beside the fire at once, with no portal and so no way back.
function useAsh(kind) {
  const p = G.p, z = G.zone;
  if (z.town) { log('Sei già accanto al falò.'); return false; }
  if (inTutorial() || G.trans) return false;
  p.supplies[kind]--;
  closePanel();
  burst(p.x, p.y, '#ff9a3c', 26); ring(p.x, p.y, 1.6, '#ffb15c', .5); puff(p.x, p.y, '#8a8078', 6);
  startDescent({ to: 'fire' });
  save();
  return true;
}

// Items that reset the dungeon work only in front of its main entrance, after a confirmation.
function useAtEntrance(kind) {
  const z = G.zone, p = G.p;
  if (!z.town || dist(p, z.portal) > 3) { log('Si usa davanti all\'ingresso del dungeon.'); return false; }
  closePanel();
  confirmGate(kind);
  return false;
}
function applyGate(kind) {
  const p = G.p, w = p.world;
  p.supplies[kind]--;
  w.dead = {};
  w.chopped = {}; // what was gathered grows back
  if (SUPPLIES[kind].gate === 'rebuild') {
    Object.assign(w, { seed: newSeed(), chests: {}, prayed: {}, cleansed: {}, stairs: {}, doors: {}, goblin: {}, portal: null, ground: w.ground.town ? { town: w.ground.town } : {}, seen: w.seen.town ? { town: w.seen.town } : {} });
    p.zoneIdx = 0;
    G.zone.campPortal = null;
  }
  ring(G.zone.portal.x, G.zone.portal.y, 3, '#b98cff', .8);
  if (SUPPLIES[kind].gate === 'rebuild' && hosting()) { NET.remote = null; sendWorld(); }
  sfx('portal'); save();
  log(SUPPLIES[kind].gate === 'rebuild' ? 'Il dungeon è cambiato.' : 'Tutto è rinato: mostri e materiali.', 'r-rare');
}

const restOf = kind => Math.max(G.p.cds['use:' + kind] || 0, SUPPLIES[kind].keep && G.p.rests?.[kind] ? (G.p.rests[kind] - Date.now()) / 1000 : 0);

// The one road every consumable takes: the wait, then the effect, then what it costs.
// `effect` says whether it did anything: when it did not, nothing is spent.
function spend(kind, effect) {
  const p = G.p, s = SUPPLIES[kind], wait = restOf(kind);
  if (wait > 0 && !G.god) { log(`${s.name}: ancora ${wait > 90 ? `${Math.ceil(wait / 60)} min` : `${Math.ceil(wait)}s`}.`); return false; }
  if (!effect()) return false;
  p.cds['use:' + kind] = s.cd || 0;
  if (s.keep) (p.rests || (p.rests = {}))[kind] = Date.now() + s.cd * 1000; // it is not used up: it rests, even while the game is closed
  else p.supplies[kind]--;
  tutorialDid('supply'); save();
  return true;
}

function useSupply(kind) {
  const p = G.p, s = SUPPLIES[kind], st = p.stats;
  if (!p.supplies[kind]) return false;
  if (s.material) { log('Mettilo nel deposito: serve al banco da lavoro.'); return false; }
  if (s.gate && NET.home) { log('Nel mondo di un altro lo può usare solo chi ospita.'); return false; }
  if (s.home) return useAsh(kind);
  if (s.frag) { log('Gettalo stando vicino al falò.'); return false; }
  if (s.use) {
    if (kind !== 'heart' && (G.zone.town || G.trans)) { log('Si usa nel dungeon.'); return false; }
    return spend(kind, () => s.use());
  }
  if (s.gate) return useAtEntrance(kind);
  if (!(s.life && p.life < st.maxLife) && !(s.mana && p.mana < st.maxMana)) { log('Non ti serve adesso.'); return false; }
  return spend(kind, () => {
    p.life = Math.min(st.maxLife, p.life + (s.life === Infinity ? st.maxLife : Math.max(s.life || 0, (s.share || 0) * st.maxLife)) * (debuff() === 'blood' ? RULES.debuff.blood : 1));
    p.mana = Math.min(st.maxMana, p.mana + (s.mana || 0));
    sfx('potion');
    drinkFx(kind);
    return true;
  });
}

// what each kind of creature is known to leave behind: written when it is picked up
function sawLoot(type, what) {
  const seen = G.self.seenLoot || (G.self.seenLoot = {});
  (seen[type] || (seen[type] = {}))[what] = true;
}
function dropLoot(x, y, ilvl, kind, type) {
  const z = G.zone, p = G.p;
  if (kind === 'normal' && MONSTERS[type]?.threat === 'big') kind = 'big'; // who is dangerous is worth the trouble
  const put = o => {
    let nx = x + rand(-1.1, 1.1), ny = y + rand(-1.1, 1.1);
    if (!walkable(nx, ny)) { nx = x; ny = y; }
    z.drops.push({ x: nx, y: ny, from: { x, y }, born: G.t, uid: newUid(), ...(type && kind !== 'chest' ? { by: type } : {}), ...o }); // by: who left it, for the bestiary
  };
  if (kind !== 'boss' && kind !== 'chest' && RITE_DROPS[type]?.theme === z.themeKey && Math.random() < RITE_DROP) put({ type: 'supply', kind: RITE_DROPS[type].kind });
  const boss = kind === 'boss', rare = kind === 'rare', magic = kind === 'magic', chest = kind === 'chest';
  if (boss && ESSENCES[type]) { if (owedEssence(type)) put({ type: 'supply', kind: MOB_RESOURCE[type] }); }
  else if (MOB_RESOURCE[type] && benchHere() && // of no use before there is a bench
     Math.random() < (type === 'mimic' ? .6 : MOB_RESOURCE_CHANCE[magic && MONSTERS[type].threat === 'big' ? 'bigMagic' : kind] || 0)) { put({ type: 'supply', kind: MOB_RESOURCE[type] }); }
  if (inWood(ilvl - 1)) { // the wood: monsters carry gold and resources, nothing else
    if (!chest && !boss && !inTutorial() && Math.random() >= RULES.loot.goldChance) return;
    if (!chest) return put({ type: 'gold', amount: Math.round(rand(...RULES.loot.gold) * (boss ? RULES.loot.goldBoss : 1)) });
    if (tutorialChest(put)) return;
  }
  for (let i = 0; i < (boss ? 2 : 1); i++) if (Math.random() < (boss ? 1 : RULES.loot.supply[kind] ?? RULES.loot.supply.normal)) put({ type: 'supply', kind: randomSupply() });
  if (boss || rare || chest || Math.random() < RULES.loot.goldChance) put({ type: 'gold', amount: Math.round(rand(...RULES.loot.gold) * (1 + ilvl * RULES.loot.goldGrowth) * (boss ? RULES.loot.goldBoss : rare || chest ? RULES.loot.goldRare : 1)) });
  const chance = p => Math.random() < p ? 1 : 0;
  const hungry = chest && p.hungry && !inTutorial(); if (hungry) { p.hungry = false; if (!p.remote) log('La chiave affamata ha trovato un secondo oggetto.', 'up'); }
  let n = boss ? 2 : chest ? 1 + !!hungry : chance(RULES.loot.item[kind] ?? RULES.loot.item.normal);
  for (let i = 0; i < n; i++) {
    let it = randomDrop(ilvl, RULES.loot.boost[kind] || 0, !boss && !chest ? MONSTER_LOOT[type] : null);
    // a guardian's first item is as good as the depth allows, up to blue (rarely a unique)
    if (boss && i === 0 && tierOf(it.rarity) < tierOf('rare')) it = makeItem({ slot: it.slot, ilvl, rarity: capRarity('rare', ilvl) });
    put({ type: 'item', item: it });
    if (tierOf(it.rarity) >= tierOf('rare')) sfx('rare');
  }
}

// Put something on the floor: it stays while you are in that map, then it is gone.
function dropOnFloor(drop) {
  if (drop.type === 'supply' && SUPPLIES[drop.kind].frag && byFire()) return throwFragment(drop.kind, drop.n);
  const p = G.p, a = Math.atan2(Math.sin(p.face), Math.cos(p.face));
  const spot = [0, 1.6, -1.6, 3.14].map(k => ({ x: p.x + Math.cos(a + k) * 1.1, y: p.y + Math.sin(a + k) * 1.1 })).find(o => fits(o.x, o.y, .2)) || { x: p.x, y: p.y };
  if (NET.home) netSend({ t: 'drop', drop: { ...drop }, dropped: true }); // the host puts it on the floor for both
  else G.zone.drops.push({ ...drop, ...spot, from: { x: p.x, y: p.y }, born: G.t, uid: newUid(), dropped: true });
  sfx('loot'); save();
}
function dropSupply(kind) {
  const n = G.p.supplies[kind];
  if (!n) return;
  if (tooDear(kind)) return log(tooDear(kind));
  delete G.p.supplies[kind];
  dropOnFloor({ type: 'supply', kind, n });
}

function takeDrop(d, given = false) {
  const p = G.p, z = G.zone;
  // in company, a pile of gold is taken by each for themselves and stays for the others
  if (d.type === 'gold' && connected()) {
    if (goldTaken(d)) return;
    NET.myGold.add(d.uid);
    p.gold += d.amount; sfx('coin'); burst(d.x, d.y, '#ffd24a', 5); floatText(p.x, p.y, `+${d.amount}`, '#ffd76a');
    updateHud(); save();
    return;
  }
  const gift = d.type === 'supply' && essenceOf(d.kind);
  if (gift && !owedEssence(gift)) return;
  // a guest asks the host first: whoever asks first gets it
  if (NET.home && !given) {
    if (!d.asked || G.t - d.asked > 2) { d.asked = G.t; netSend({ t: 'take', uid: d.uid }); }
    return;
  }
  if (d.type === 'item') {
    if (bagFull(p)) { log('Borsa piena.'); return; }
    burst(d.x, d.y, RARITY_COLOR[d.item.rarity] || '#dcdcdc', 7);
    d.dropped = false;
    if (d.by) { sawLoot(d.by, d.item.relic ? 'relic' : slotKind(d.item.slot)); delete d.by; }
    p.inv.push(d.item);
    log(`Raccolto: ${d.item.name}`, 'r-' + d.item.rarity);
    sfx('loot');
  } else if (d.type === 'supply') {
    if (!canCarrySupply(d.kind, p)) { // stays on the floor; say it once
      if (!d.refused) log(`Borsa piena: ${SUPPLIES[d.kind].name} resta a terra.`);
      d.refused = true; return;
    }
    if (d.by && MOB_RESOURCE[d.by] === d.kind) sawLoot(d.by, 'res');
    p.supplies[d.kind] = (p.supplies[d.kind] || 0) + (d.n || 1);
    log(`Raccolto: ${SUPPLIES[d.kind].name}${d.n > 1 ? ` ×${d.n}` : ''}`, 'up');
    sfx('loot');
  } else if (d.type === 'gold') { p.gold += d.amount; sfx('coin'); burst(d.x, d.y, '#ffd24a', 5); }
  z.drops.splice(z.drops.indexOf(d), 1);
  if (openPanel === 'inv') renderPanel();
}

// weapons already owned follow the same rule: coloured ones have the second attack, white ones none
function weaponSeconds(items) {
  for (const it of items) if (it && WPN.includes(it.slot)) it.sec = it.rarity !== 'normal';
}
