'use strict';
// Helpers, global state, character stats, saving.

// Shown on the title screen. Bump it on every push, together with the ?v= in index.html.
const VERSION = '1.0';
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const $ = id => document.getElementById(id);

const GBC = matchMedia('(pointer: coarse)').matches || /[?&#]gbc/.test(location.search + location.hash);
const G = { mode: 'menu', p: null, zone: null, t: 0, shake: 0, paused: false, bigMap: false };

// ---------- Options (kept apart from the character save) ----------
const OPTIONS = { sound: true, shake: true, numbers: true, messages: true, minimap: false };
const OPTION_LABELS = { sound: 'Audio', shake: 'Tremolio schermo', numbers: 'Numeri di danno', messages: 'Messaggi a schermo', minimap: 'Minimappa sempre visibile' };
try { Object.assign(OPTIONS, JSON.parse(localStorage.getItem('ashenDepths.options'))); } catch (e) { /* defaults */ }
function applyOptions() {
  document.body.classList.toggle('show-map', OPTIONS.minimap);
  document.body.classList.toggle('no-messages', !OPTIONS.messages);
}
function toggleOption(k) {
  OPTIONS[k] = !OPTIONS[k];
  applyOptions();
  try { localStorage.setItem('ashenDepths.options', JSON.stringify(OPTIONS)); } catch (e) { /* not available */ }
}
applyOptions();

// ---------- Suoni ----------
let actx = null;
// iOS only lets audio start (or restart) from inside a touch or key event, while sounds are
// played by the game loop: so the context is woken up on every gesture.
function unlockAudio() {
  try {
    if (actx && actx.state === 'closed') actx = null;
    const fresh = !actx;
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state !== 'running') actx.resume().catch(() => {});
    if (fresh) {
      // a silent sample played inside the gesture finishes the unlock on older iOS
      const s = actx.createBufferSource();
      s.buffer = actx.createBuffer(1, 1, 22050);
      s.connect(actx.destination); s.start(0);
    }
  } catch (e) { /* audio not available */ }
}
for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) window.addEventListener(type, unlockAudio, true);
// Back from another app iOS can leave the old context mute even though it says "running":
// drop it, the next touch creates a new one.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !actx) return;
  actx.close().catch(() => {});
  actx = null;
});

function sfx(type) {
  if (!OPTIONS.sound) return;
  try {
    if (!actx) return;
    const S = { hit: [180, 60, .07, 'square', .03], cast: [420, 700, .1, 'triangle', .04], boom: [110, 30, .3, 'sawtooth', .07], hurt: [130, 70, .15, 'sawtooth', .06],
      loot: [700, 1100, .14, 'sine', .06], rare: [520, 1400, .5, 'sine', .09], level: [330, 990, .7, 'triangle', .1], dodge: [300, 160, .12, 'sine', .04], die: [200, 40, .9, 'sawtooth', .09] }[type];
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
    o.type = S[3];
    o.frequency.setValueAtTime(S[0], t);
    o.frequency.exponentialRampToValueAtTime(S[1], t + S[2]);
    g.gain.setValueAtTime(S[4], t);
    g.gain.exponentialRampToValueAtTime(.001, t + S[2]);
    o.connect(g).connect(actx.destination);
    o.start(t); o.stop(t + S[2]);
  } catch (e) { /* audio non disponibile */ }
}

// ---------- Personaggio ----------
// Hidden progression: everything is measured in item depth, there are no character levels.
// Items and monsters grow along the same curve, so upgrading gear keeps pace with the dungeon.
const power = depth => Math.pow(1.08, depth - 1);
const gearDepth = p => Object.keys(SLOTS).reduce((a, s) => a + (p.equip[s] ? p.equip[s].ilvl : 1), 0) / Object.keys(SLOTS).length;
// A weapon has a primary and a secondary attack. Equipped items only give passive bonuses.
const hasSkill = (id, p = G.p) => CLASSES[p.cls].skills.slice(0, 2).includes(id);
const classOfWeapon = slot => Object.keys(CLASSES).find(k => CLASSES[k].weapon === slot);
const classOf = p => p.equip.weapon ? classOfWeapon(p.equip.weapon.slot) : 'none';

function newPlayer() {
  return {
    cls: 'none', gold: 0, zoneIdx: 0, deaths: 0, kills: 0, boss: null, bossBag: [], atCamp: false,
    equip: {}, inv: [],
    supplies: {}, life: 1, mana: 1, es: 0,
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
  o.maxLife = Math.max(20, Math.round((g('life') + o.str * 1.2) * (1 + g('lifePct') / 100) * k));
  o.maxMana = Math.round((g('mana') + o.int) * (1 + g('manaPct') / 100));
  o.maxEs = Math.round(g('es') * (1 + (g('esPct') + o.int / 2) / 100));
  o.armour = Math.round(g('armour') * k * (1 + (g('armourPct') + (p.buff > 0 ? 60 : 0)) / 100));
  o.evasion = Math.round((g('evasion') + 3) * (1 + (g('evasionPct') + o.dex / 2) / 100));
  o.physPct = g('physPct') + Math.floor(o.str / 3);
  o.spellPct = g('spellPct') + Math.floor(o.int / 3);
  o.atkSpeed = g('atkSpeed') + Math.floor(o.dex / 6);
  o.fireRes = Math.min(75, g('fireRes')); o.coldRes = Math.min(75, g('coldRes')); o.lightRes = Math.min(75, g('lightRes'));
  o.moveSpeed = g('moveSpeed');
  o.critChance = Math.min(.8, .05 * (1 + g('crit') / 100));
  o.critMult = 1.5 + g('critMulti') / 100;
  o.lifeRegen = 1 + g('lifeRegen') + o.maxLife * .006;
  o.manaRegenPs = (2 + o.maxMana * .035) * (1 + g('manaRegen') / 100);
  return o;
}
function refresh() {
  const p = G.p, was = p.cls;
  p.cls = classOf(p);
  if (p.cls !== was) buildHud();
  p.stats = computeStats(p);
  p.life = Math.min(p.life, p.stats.maxLife);
  p.mana = Math.min(p.mana, p.stats.maxMana);
  p.es = Math.min(p.es, p.stats.maxEs);
}

// Effective numbers of a skill. With levels paused, power comes from the equipped items.
function skillInfo(id, p = G.p) {
  const sk = SKILLS[id], st = p.stats;
  const v = k => st[k] || 0;
  const w = p.equip.weapon;
  const d = { phys: 0, fire: 0, cold: 0, light: 0 };
  if (sk.kind === 'attack') {
    const base = w ? (w.dmg[0] + w.dmg[1]) / 2 : 3;
    d.phys = (base + v('addPhys')) * sk.mult;
    d.fire = v('addFire') * sk.mult; d.cold = v('addCold') * sk.mult; d.light = v('addLight') * sk.mult;
    if (sk.elem) { d[sk.elem] += d.phys; d.phys = 0; }
  } else {
    d[sk.elem] = 9 * power(w ? w.ilvl : 1) * sk.mult;
    d.fire += v('addFire') * sk.mult; d.cold += v('addCold') * sk.mult; d.light += v('addLight') * sk.mult;
  }
  let inc = v('dmgPct') + (sk.kind === 'spell' ? v('spellPct') : 0);
  if (sk.tags.includes('proj')) inc += v('projPct');
  const more = p.buff > 0 ? 1.35 : 1;
  for (const k in d) d[k] *= Math.max(.1, 1 + (inc + v(k + 'Pct')) / 100) * more;
  const spd = sk.kind === 'attack' ? (w ? w.aps : 1.2) / 1.2 * (1 + v('atkSpeed') / 100) : 1 + v('castSpeed') / 100;
  return {
    id, sk, dmg: d,
    avg: d.phys + d.fire + d.cold + d.light,
    time: sk.time / spd,
    cost: sk.cost,
    cd: sk.cd,
    radius: (sk.radius || 0) * (1 + v('aoe') / 100),
    proj: sk.count || 1,
    chains: sk.chains || 0,
    freeze: sk.freeze || 1, stun: sk.stun || 1,
    leech: v('leech'),
    crit: st.critChance, critMult: st.critMult,
  };
}

// ---------- Salvataggio ----------
const SAVE_KEY = 'ashenDepths.v1';
// recupera il personaggio salvato con il vecchio nome del gioco
try {
  const prev = localStorage.getItem('cenereProfonda.v1');
  if (prev && !localStorage.getItem(SAVE_KEY)) localStorage.setItem(SAVE_KEY, prev);
  localStorage.removeItem('cenereProfonda.v1');
} catch (e) { /* salvataggio non disponibile */ }
const SAVE_FIELDS = ['gold', 'zoneIdx', 'deaths', 'kills', 'boss', 'bossBag', 'atCamp', 'equip', 'inv', 'supplies'];
function save() {
  if (!G.p) return;
  const d = {};
  SAVE_FIELDS.forEach(k => d[k] = G.p[k]);
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } catch (e) { /* salvataggio non disponibile */ }
}
function loadSave() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY));
    // the one-use return scroll became the reusable portal gem
    if (d && d.supplies && d.supplies.scroll) { d.supplies.gem = 1; delete d.supplies.scroll; }
    // maces from older saves are swords now
    if (d) for (const it of [...Object.values(d.equip || {}), ...(d.inv || [])]) if (it && it.slot === 'mace') it.slot = 'sword';
    return d;
  } catch (e) { return null; }
}

// ---------- Moving a save to another device ----------
const CODE_PREFIX = 'AD1.';
function exportCode() {
  save();
  const bytes = new TextEncoder().encode(JSON.stringify({ save: loadSave(), options: OPTIONS }));
  return CODE_PREFIX + btoa(Array.from(bytes, b => String.fromCharCode(b)).join(''));
}
// Returns the decoded data, or null if the text is not a valid code.
function readCode(text) {
  try {
    const t = String(text).replace(/\s+/g, '');
    if (!t.startsWith(CODE_PREFIX)) return null;
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(CODE_PREFIX.length)), c => c.charCodeAt(0))));
    return d && d.save && typeof d.save.equip === 'object' && Array.isArray(d.save.inv) ? d : null;
  } catch (e) { return null; }
}
function importData(d) {
  G.p = null; // so the autosave cannot overwrite what was just imported
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(d.save));
    if (d.options) localStorage.setItem('ashenDepths.options', JSON.stringify(d.options));
  } catch (e) { return false; }
  Object.assign(OPTIONS, d.options);
  applyOptions();
  return true;
}
