'use strict';
// Generazione oggetti, crafting, bottino a terra.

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
const maxMods = r => r === 'magic' ? 2 : r === 'rare' ? 5 : 0;

const RARE_A = ['Morso', 'Giuramento', 'Lamento', 'Artiglio', 'Sussurro', 'Fardello', 'Marchio', 'Veglia', 'Rovina', 'Presagio'];
const RARE_B = ['del Corvo', 'delle Ceneri', 'del Sepolcro', 'della Tempesta', 'del Lupo', 'dell\'Abisso', 'del Martire', 'della Brina', 'del Verme', 'della Guglia'];

function nameItem(it) {
  const base = BASES[it.slot][it.baseIdx].n;
  it.base = base;
  if (it.rarity === 'rare') it.name = `${pick(RARE_A)} ${pick(RARE_B)}`;
  else if (it.rarity !== 'unique') it.name = base;
}

function makeItem({ slot, ilvl = 1, rarity = 'normal', baseIdx }) {
  if (baseIdx === undefined) baseIdx = randi(0, ['mace', 'staff', 'bow'].includes(slot) ? Math.min(2, Math.floor(ilvl / 4)) : BASES[slot].length - 1);
  const base = BASES[slot][baseIdx];
  const it = { uid: newUid(), slot, baseIdx, ilvl, rarity, mods: {}, imp: {} };
  const k = 1 + (ilvl - 1) * .1;
  for (const s in base.imp || {}) it.imp[s] = ['armour', 'evasion', 'es', 'life', 'addPhys'].includes(s) ? Math.round(base.imp[s] * k) : base.imp[s];
  if (base.dmg) {
    const w = 1 + (ilvl - 1) * .11;
    it.dmg = [Math.round(base.dmg[0] * w), Math.round(base.dmg[1] * w)];
    it.aps = base.aps;
  }
  const n = rarity === 'magic' ? randi(1, 2) : rarity === 'rare' ? randi(3, 5) : 0;
  for (let i = 0; i < n; i++) rollAffix(it);
  nameItem(it);
  return it;
}

function makeUnique(ilvl, cls) {
  const list = UNIQUES.filter(u => !WPN.includes(u.slot) || u.slot === CLASSES[cls].weapon);
  const u = pick(list);
  const it = makeItem({ slot: u.slot, ilvl, rarity: 'normal', baseIdx: u.base });
  it.rarity = 'unique';
  it.name = u.n;
  it.flavor = u.flavor;
  const k = 1 + (ilvl - 1) * .05;
  for (const s in u.mods) it.mods[s] = ['life', 'es', 'armour', 'addFire', 'lifeRegen'].includes(s) ? Math.round(u.mods[s] * k) : u.mods[s];
  return it;
}

function randomDrop(ilvl, bonus = 0) {
  const p = G.p;
  const rar = 1 + ((p.stats.rarity || 0) + bonus) / 100;
  const roll = Math.random();
  if (roll < .012 * rar) return makeUnique(ilvl, p.cls);
  const rarity = roll < .1 * rar ? 'rare' : roll < .45 * rar ? 'magic' : 'normal';
  let slot = pick([CLASSES[p.cls].weapon, CLASSES[p.cls].weapon, 'helmet', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring', 'belt']);
  if (Math.random() < .05) slot = pick(WPN);
  return makeItem({ slot, ilvl, rarity });
}

function applyCurrency(kind, it) {
  const c = G.p.currency;
  if (!c[kind]) return false;
  let ok = false;
  if (it.rarity === 'unique') { log('Gli oggetti unici non si possono modificare.'); return false; }
  if (kind === 'awaken' && it.rarity === 'normal') { it.rarity = 'magic'; rollAffix(it); if (Math.random() < .5) rollAffix(it); ok = true; }
  else if (kind === 'add' && modCount(it) < maxMods(it.rarity)) ok = rollAffix(it);
  else if (kind === 'crown' && (it.rarity === 'normal' || it.rarity === 'magic')) {
    it.rarity = 'rare';
    const target = randi(3, 4);
    while (modCount(it) < target && rollAffix(it));
    nameItem(it); ok = true;
  } else if (kind === 'chaos' && it.rarity === 'rare') {
    it.mods = {};
    const target = randi(3, 5);
    while (modCount(it) < target && rollAffix(it));
    ok = true;
  }
  if (ok) { c[kind]--; sfx('rare'); } else log('Non puoi usare quella scheggia su questo oggetto.');
  return ok;
}

const salvageValue = it => Math.round(({ normal: 2, magic: 6, rare: 18, unique: 60 })[it.rarity] * (1 + it.ilvl * .25));

// ---------- Bottino a terra ----------
function dropLoot(x, y, ilvl, kind) {
  const z = G.zone, p = G.p;
  const put = o => {
    let nx = x + rand(-1.1, 1.1), ny = y + rand(-1.1, 1.1);
    if (!walkable(nx, ny)) { nx = x; ny = y; }
    z.drops.push({ x: nx, y: ny, born: G.t, ...o });
  };
  const boss = kind === 'boss', rare = kind === 'rare', magic = kind === 'magic';
  if (boss || rare || Math.random() < .28) put({ type: 'gold', amount: Math.round(rand(3, 9) * (1 + ilvl * .3) * (boss ? 8 : rare ? 3 : 1)) });
  let n = boss ? 5 : rare ? randi(1, 3) : magic ? (Math.random() < .35 ? 1 : 0) : (Math.random() < .09 ? 1 : 0);
  for (let i = 0; i < n; i++) {
    let it = randomDrop(ilvl, boss ? 250 : rare ? 100 : magic ? 40 : 0);
    if (boss && i === 0 && it.rarity !== 'unique') it = Math.random() < .25 ? makeUnique(ilvl, p.cls) : makeItem({ slot: it.slot, ilvl, rarity: 'rare' });
    put({ type: 'item', item: it });
    if (it.rarity === 'rare' || it.rarity === 'unique') sfx('rare');
  }
  const cr = boss ? 1 : rare ? .5 : magic ? .08 : .025;
  for (let i = 0; i < (boss ? 3 : 1); i++) if (Math.random() < cr) {
    const r = Math.random();
    put({ type: 'currency', cur: r < .42 ? 'awaken' : r < .7 ? 'add' : r < .88 ? 'crown' : 'chaos' });
  }
  const missing = Object.keys(SUPPORTS).filter(g => !p.gems.includes(g) && !z.drops.some(d => d.gem === g));
  if (missing.length && Math.random() < (boss ? 1 : rare ? .28 : .007)) put({ type: 'gem', gem: pick(missing) });
}

function takeDrop(d) {
  const p = G.p, z = G.zone;
  if (d.type === 'item') {
    if (p.inv.length >= 40) { log('Inventario pieno! Frantuma qualcosa (I).'); return; }
    p.inv.push(d.item);
    log(`Raccolto: ${d.item.name}`, 'r-' + d.item.rarity);
    sfx('loot');
  } else if (d.type === 'gold') p.gold += d.amount;
  else if (d.type === 'currency') { p.currency[d.cur]++; log(`${CURRENCY[d.cur].icon} ${CURRENCY[d.cur].name}`); sfx('loot'); }
  else if (d.type === 'gem') { p.gems.push(d.gem); log(`Nuova gemma di supporto: ${SUPPORTS[d.gem].name} (K)`, 'up'); sfx('rare'); }
  z.drops.splice(z.drops.indexOf(d), 1);
}
