'use strict';
// Helpers, global state, character stats, saving.

// Shown on the title screen. Bump it on every push, together with the ?v= in index.html.
// testing aid, not a secret: anyone can read it in the source
const GOD_PASSWORD = 'GameMaster';
const VERSION = '3.17.3';
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const $ = id => document.getElementById(id);

const G = { mode: 'menu', p: null, zone: null, t: 0, shake: 0, god: false, self: null, remote: false, trans: null };

// ---------- Options (kept apart from the character save) ----------
const OPTIONS = { volMaster: 8, volMusic: 5, volSfx: 8, volMenu: 6, shake: true, numbers: true, messages: true, minimap: true, background: true, touchPad: true, name: '', shell: 'viola' };
const VOLUME_LABELS = { volMaster: 'Volume generale', volMusic: 'Musica', volSfx: 'Effetti', volMenu: 'Suoni del menu' };
const OPTION_LABELS = { shake: 'Tremolio schermo', numbers: 'Numeri di danno', messages: 'Messaggi a schermo', minimap: 'Minimappa' };
function loadOptions(stored) {
  if (!stored) return;
  Object.assign(OPTIONS, stored);
  // options saved before the volume controls: keep a muted game muted, turn the map on
  if (stored.volMaster === undefined) { OPTIONS.minimap = true; if (stored.sound === false) OPTIONS.volMaster = 0; }
}
try { loadOptions(JSON.parse(localStorage.getItem('ashenDepths.options'))); } catch (e) { /* defaults */ }
function applyOptions() {
  if (typeof applyShell === 'function') applyShell(); // see shells.js
  document.body.classList.toggle('show-map', OPTIONS.minimap);
  document.body.classList.toggle('no-messages', !OPTIONS.messages);
  document.body.classList.toggle('touch-pad', OPTIONS.touchPad && typeof deskUi !== 'undefined' && !COMPUTER && navigator.maxTouchPoints > 0); // buttons over the picture when the phone lies on its side
  if (typeof applyVolumes === 'function') applyVolumes();
  if (typeof resize === 'function') resize(); // the room left by the buttons may have changed
}
function setOption(k, v) {
  OPTIONS[k] = v;
  applyOptions();
  try { localStorage.setItem('ashenDepths.options', JSON.stringify(OPTIONS)); } catch (e) { /* not available */ }
}
const toggleOption = k => setOption(k, !OPTIONS[k]);
// the character's name: on the save slots, and over your head when playing together
const cleanName = v => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, 12) : '';
// null if the player backs out
function promptName(current = '') {
  const typed = window.prompt('Nome del personaggio (massimo 12 caratteri):', current);
  return typed === null ? null : cleanName(typed);
}
const myName = () => (G.self && G.self.name) || '';
function askName() {
  const name = promptName(myName());
  if (name !== null) { G.self.name = name; save(); }
}
applyOptions();

// ---------- Personaggio ----------
// Hidden progression: everything is measured in item depth, there are no character levels.
// Items and monsters grow along the same curve, so upgrading gear keeps pace with the dungeon.
const power = depth => Math.pow(RULES.foes.growth, depth - 1);
const gearDepth = p => Object.keys(SLOTS).reduce((a, s) => a + (p.equip[s] ? p.equip[s].ilvl : 1), 0) / Object.keys(SLOTS).length;
// A weapon has a primary and a secondary attack; its other abilities come from equipped items.
// The second attack belongs to the weapon itself: each kind of sword, bow or staff has its own,
// and only a green or better one may carry it (`sec` on the item).
const secondaryOf = w => w && w.sec ? BASES[w.slot][w.baseIdx].sec : null;
const secondary = (p = G.p) => secondaryOf(p.equip.weapon);
const hasSkill = (id, p = G.p) => SKILLS[id] && SKILLS[id].relic ? hasRelic(SKILLS[id].relic, p) : CLASSES[p.cls].skills[0] === id || secondary(p) === id || (CLASSES[p.cls].skills.includes(id) && Object.values(p.equip).some(it => it && it.skill === id));
const SLOTKEYS = ['y']; // the quick slot button, assigned by the player (the portal has its own, SELECT)
// older saves had four arrows: the first thing on them moves to Y
function quickSlotFrom(map) {
  if (map.y && (!map.y.supply || SUPPLIES[map.y.supply])) return { y: map.y };
  const first = ['left', 'up', 'right', 'down'].map(k => map[k]).find(m => m && (!m.supply || SUPPLIES[m.supply]));
  return first ? { y: first } : {};
}
const classOfWeapon = slot => Object.keys(CLASSES).find(k => CLASSES[k].weapon === slot);
const classOf = p => p.equip.weapon ? classOfWeapon(p.equip.weapon.slot) : 'none';

function newPlayer() {
  return {
    cls: 'none', gold: 0, zoneIdx: 0, deaths: 0, kills: 0, atCamp: false, world: null, quest: null, bestiary: {}, biomes: {}, craft: null, sold: [],
    equip: {}, inv: [], tutorial: null,
    supplies: { life: 1 }, map: {}, tools: {}, achievements: {}, gathered: 0, dug: {}, seenLoot: {}, met: {}, life: 1, mana: 1, es: 0,
    x: 0, y: 0, r: .35, face: 0, act: null, cds: {}, roll: null, rollCd: 0, buff: 0, hurtT: 0, stun: 0, chill: 0, inv_t: 0,
  };
}

function computeStats(p) {
  const s = {};
  const add = o => { for (const k in o) s[k] = (s[k] || 0) + o[k]; };
  add(BASE_STATS);
  for (const slot in p.equip) {
    const it = p.equip[slot];
    if (it) { add(it.imp || {}); add(it.mods); }
  }
  const g = k => s[k] || 0;
  const o = { ...s };
  const k = power(gearDepth(p));
  o.str = g('str'); o.dex = g('dex'); o.int = g('int');
  o.maxLife = Math.max(20, Math.round((g('life') + (p.equip.weapon?.slot === 'sword' ? g('swordLife') : 0) + o.str * 1.2) * (1 + g('lifePct') / 100) * k));
  o.maxMana = Math.round((g('mana') + o.int) * (1 + g('manaPct') / 100) * (debuff() === 'void' ? RULES.debuff.void : 1));
  o.maxEs = Math.round(g('es') * (1 + (g('esPct') + o.int / 2) / 100));
  o.armour = Math.round(g('armour') * k * (1 + (g('armourPct') + (p.buff > 0 ? RULES.hero.cryArmour : 0)) / 100));
  o.evasion = Math.round((g('evasion') + 3) * (1 + (g('evasionPct') + o.dex / 2) / 100));
  o.physPct = g('physPct') + Math.floor(o.str / 3);
  o.spellPct = g('spellPct') + Math.floor(o.int / 3);
  const oil = boon('fury') ? MADE.boonAttack : 0;
  o.atkSpeed = g('atkSpeed') + Math.floor(o.dex / 6) + oil; if (oil) o.castSpeed = g('castSpeed') + oil;
  o.fireRes = Math.min(75, g('fireRes')); o.coldRes = Math.min(75, g('coldRes')); o.lightRes = Math.min(75, g('lightRes'));
  o.moveSpeed = g('moveSpeed');
  o.critChance = Math.min(.8, RULES.hero.critChance * (1 + g('crit') / 100));
  o.critMult = RULES.hero.critMult + g('critMulti') / 100;
  o.lifeRegen = RULES.hero.lifeRegen + g('lifeRegen') / 60 + o.maxLife * RULES.hero.lifeRegenShare;
  o.manaRegenPs = (RULES.hero.manaRegen + o.maxMana * RULES.hero.manaRegenShare) * (1 + g('manaRegen') / 100);
  return o;
}
function refresh() {
  const p = G.p;
  p.cls = classOf(p);
  p.stats = computeStats(p);
  p.life = Math.min(p.life, p.stats.maxLife);
  p.mana = Math.min(p.mana, p.stats.maxMana);
  p.es = Math.min(p.es, p.stats.maxEs);
}

// the element of a skill in that hand: the plain bolt takes the one of the staff that casts it
const skillElem = (id, w) => (id === 'spark' && w?.slot === 'staff' && BASES.staff[w.baseIdx || 0].elem) || SKILLS[id].elem;

// Effective numbers of a skill. With levels paused, power comes from the equipped items.
function skillInfo(id, p = G.p) {
  const sk = SKILLS[id], st = p.stats;
  const v = k => st[k] || 0;
  const w = p.equip.weapon;
  const d = { phys: 0, fire: 0, cold: 0, light: 0 };
  if (sk.kind === 'attack') {
    const base = w ? (w.dmg[0] + w.dmg[1]) / 2 : RULES.hero.bareHands;
    d.phys = (base + v('addPhys')) * sk.mult;
    d.fire = v('addFire') * sk.mult; d.cold = v('addCold') * sk.mult; d.light = v('addLight') * sk.mult;
    if (sk.elem) { d[sk.elem] += d.phys; d.phys = 0; }
  } else {
    d[skillElem(id, w)] = RULES.hero.spellBase * power(w ? w.ilvl : 1) * sk.mult;
    d.fire += v('addFire') * sk.mult; d.cold += v('addCold') * sk.mult; d.light += v('addLight') * sk.mult;
  }
  let inc = v('dmgPct') + (sk.kind === 'spell' ? v('spellPct') : 0);
  if (sk.tags.includes('proj')) inc += v('projPct');
  if (w) inc += v(w.slot + 'Pct'); // what the armour of that weapon's family gives
  const more = (p.buff > 0 ? RULES.hero.cryDamage : 1) * (hasRelic('karg', p) && p.stats && p.life < p.stats.maxLife * RULES.relic.kargBelow ? RULES.relic.kargMore : 1);
  // an elemental staff infused with its own element: a little more from all it casts
  const attuned = w?.slot === 'staff' && w.infused && w.infused === { fire: 'fire', cold: 'ice', light: 'bolt' }[BASES.staff[w.baseIdx || 0].elem] ? 1.1 : 1;
  for (const k in d) d[k] *= Math.max(.1, 1 + (inc + v(k + 'Pct')) / 100) * more * attuned;
  const spd = sk.kind === 'attack' ? (w ? w.aps : 1.2) / 1.2 * (1 + v('atkSpeed') / 100) : 1 + v('castSpeed') / 100;
  return {
    id, sk, dmg: d, elem: skillElem(id, w),
    avg: d.phys + d.fire + d.cold + d.light,
    time: sk.time / spd,
    cost: Math.round(sk.cost * (id === secondary(p) && hasRelic('ignar', p) ? RULES.relic.ignarCost : 1)),
    cd: sk.cd,
    radius: (sk.radius || 0) * (1 + v('aoe') / 100),
    proj: sk.count || 1,
    chains: sk.chains || 0,
    hold: sk.hold || 0, freeze: sk.freeze ?? 1, stun: sk.stun || 1,
    leech: v('leech'),
    infuse: p.equip.weapon?.infused,
    crit: st.critChance, critMult: st.critMult,
  };
}

// ---------- Salvataggio ----------
const SAVE_KEY = 'ashenDepths.v1';
// three characters, each with its own world; the first keeps the key used when there was only one
const SAVE_SLOTS = [1, 2, 3];
let saveSlot = 1;
const saveKey = (n = saveSlot) => n === 1 ? SAVE_KEY : `${SAVE_KEY}.slot${n}`;
// recupera il personaggio salvato con il vecchio nome del gioco
try {
  const prev = localStorage.getItem('cenereProfonda.v1');
  if (prev && !localStorage.getItem(SAVE_KEY)) localStorage.setItem(SAVE_KEY, prev);
  localStorage.removeItem('cenereProfonda.v1');
} catch (e) { /* salvataggio non disponibile */ }
const SAVE_FIELDS = ['gold', 'zoneIdx', 'deaths', 'kills', 'atCamp', 'god', 'godKey', 'pos', 'bagBonus', 'equip', 'inv', 'supplies', 'map', 'world', 'name', 'quest', 'bestiary', 'biomes', 'craft',
  'sold', 'tools', 'achievements', 'gathered', 'dug', 'seenLoot', 'met', 'bagAccepted', 'bagStep', 'tutorial', 'life', 'mana', 'order', 'boons', 'hungry', 'rests', 'wards', 'campLook', 'campThings', 'had', 'suffered'];
// Y keeps only what can be used: a skill goes with the thing that gives it, a stock with its last piece
function tidySlot(p) {
  const m = p.map?.y;
  if (!m || (m.supply ? p.supplies[m.supply] > 0 : Object.values(p.equip).some(it => it && it.skill === m.skill) && hasSkill(m.skill, p))) return;
  delete p.map.y;
  if (G.mode === 'play') updateGbc();
}
let saveFailed = false; // told once: the browser refuses to keep anything
// every stock that has ever passed through the bag or the storehouse: the bench shows what can be thought of with it
function noteStocks(p) {
  const had = p.had || (p.had = {});
  for (const box of [p.supplies, !NET.home && p.world?.stashSupplies]) for (const k in box || {}) if (box[k] > 0) had[k] = true;
  // what an older save has already gathered or picked from a creature, even if it is all spent
  for (const k in p.dug || {}) had[k] = true;
  for (const type in p.seenLoot || {}) if (p.seenLoot[type].res) had[MOB_RESOURCE[type]] = true;
}

// the weaknesses the hero has felt: the cauldron offers a remedy only for those
function sufferedWeaknesses(p) {
  const had = p.suffered || (p.suffered = {}), now = p === G.p && debuff();
  if (now) had[now] = true;
  // an older save: every biome reached from the floors where they weaken
  if (p === G.self) for (let g = HARD_GROUP; g <= groupOf(p.world?.deepest || 0); g++) { const k = BOSSES[bossFor(g)]?.theme; if (DEBUFFS[k]) had[k] = true; }
  return had;
}

function save() {
  const p = G.self;
  if (!p || G.remote) return;
  tidySlot(p);
  noteStocks(p);
  sufferedWeaknesses(p);
  if (G.zone && p.world && !NET.home) {
    keepZone(G.zone);
    p.pos = { zone: zoneKey(G.zone), x: p.x, y: p.y };
  }
  const d = {};
  // as a guest, the world written to the save is still my own
  const from = NET.home ? { ...p, ...NET.home } : p;
  SAVE_FIELDS.forEach(k => d[k] = from[k]);
  d.savedAt = Date.now();
  if (G.zone && !NET.home) d.area = G.zone.name;
  try { localStorage.setItem(saveKey(), JSON.stringify(d)); saveFailed = false; } catch (e) {
    if (!saveFailed) log('Il browser non riesce a salvare: esporta la partita da Impostazioni, Salvataggi.', 'down');
    saveFailed = true;
  }
}
function loadSave(n = saveSlot) {
  try {
    const d = JSON.parse(localStorage.getItem(saveKey(n)));
    // things that are no longer in the game: the return scroll, the portal gem
    if (d) {
      for (const own of [d.supplies, d.world?.stashSupplies]) for (const k in own || {}) if (!SUPPLIES[k]) delete own[k];
      for (const k in d.world?.ground || {}) { const g = d.world.ground[k]; if (g.drops) g.drops = g.drops.filter(o => o.type !== 'supply' || SUPPLIES[o.kind]); }
    }
    // maces from older saves are swords now
    if (d) for (const it of [...Object.values(d.equip || {}), ...(d.inv || [])]) if (it && it.slot === 'mace') it.slot = 'sword';
    return d;
  } catch (e) { return null; }
}

// ---------- Moving a save to another device ----------
const CODE_PREFIX = 'AD1.';
// what goes in the exported file
function exportText(n = saveSlot) {
  if (n === saveSlot) save();
  return JSON.stringify({ game: 'AshenDepths', version: VERSION, save: loadSave(n), options: OPTIONS });
}
// Reads an exported file, or the text code of older versions: { save } or { why } it cannot be used.
function readCode(text) {
  try {
    let t = String(text).replace(/^\uFEFF/, '').trim();
    if (!t) return { why: 'Il file è vuoto.' };
    if (!t.startsWith('{')) {
      t = t.replace(/\s+/g, '');
      if (!t.startsWith(CODE_PREFIX)) return { why: 'Non è un salvataggio di Ashen Depths.' };
      t = new TextDecoder().decode(Uint8Array.from(atob(t.slice(CODE_PREFIX.length)), c => c.charCodeAt(0)));
    }
    const d = JSON.parse(t), s = d && d.save;
    if (!s) return { why: 'Non è un salvataggio di Ashen Depths.' };
    if (!s.equip || typeof s.equip !== 'object' || !Array.isArray(s.inv)) return { why: 'Il salvataggio è rovinato: mancano gli oggetti.' };
    return d;
  } catch (e) { return { why: 'Il file è incompleto o rovinato.' }; }
}
// into the slot `n`; what was there is replaced. False if the browser refuses to keep it.
function importData(d, n = saveSlot) {
  const first = !SAVE_SLOTS.some(k => loadSave(k)); // a new device also takes the settings along
  if (n === saveSlot) G.p = G.self = null; // so the autosave cannot overwrite what was just imported
  try {
    const text = JSON.stringify(d.save);
    localStorage.setItem(saveKey(n), text);
    if (localStorage.getItem(saveKey(n)) !== text) return false;
    if (d.options && first) { localStorage.setItem('ashenDepths.options', JSON.stringify(d.options)); loadOptions(d.options); applyOptions(); }
  } catch (e) { return false; }
  return true;
}
