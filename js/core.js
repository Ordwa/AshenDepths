'use strict';
// Utilità, stato globale, albero passivo, statistiche, salvataggio.

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const $ = id => document.getElementById(id);

const GBC = matchMedia('(pointer: coarse)').matches || /[?&#]gbc/.test(location.search + location.hash);
const G = { mode: 'menu', p: null, zone: null, t: 0, shake: 0, paused: false, bigMap: false, showAll: true };

// ---------- Suoni ----------
let actx = null, muted = false;
function sfx(type) {
  if (muted) return;
  try {
    actx = actx || new AudioContext();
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

// ---------- Albero passivo ----------
const TREE = { nodes: [], byId: {} };
(function buildTree() {
  // 12 raggi; 0 = guerriero (in alto), 4 = ramingo (basso destra), 8 = arcanista (basso sinistra)
  const spokes = [
    { t: 'Forza', small: { str: 8 }, big: ['Colosso', { str: 20, lifePct: 10 }] },
    { t: 'Vita', small: { lifePct: 5 }, big: ['Sangue Antico', { lifePct: 18, lifeRegen: 5 }], key: ['Patto di Sangue', { bloodMagic: 1, lifePct: 20 }, 'Le skill costano vita invece di mana. +20% vita.'] },
    { t: 'Fisico', small: { physPct: 12 }, big: ['Frantumatore', { physPct: 35, aoe: 12 }] },
    { t: 'Velocità', small: { atkSpeed: 4, moveSpeed: 2 }, big: ['Furia', { atkSpeed: 14, moveSpeed: 6 }], key: ['Colpo Fatale', { noCrit: 1, dmgPct: 45 }, 'Niente critici, ma +45% danno.'] },
    { t: 'Destrezza', small: { dex: 8 }, big: ['Passo del Vento', { dex: 20, evasionPct: 25 }] },
    { t: 'Proiettili', small: { projPct: 12 }, big: ['Cecchino', { projPct: 30, critMulti: 25 }], key: ['Pioggia Infinita', { extraProj: 1, lessDmg: 12 }, '+1 proiettile, 12% danno in meno.'] },
    { t: 'Critico', small: { crit: 15 }, big: ['Occhio Acuto', { crit: 45, critMulti: 20 }] },
    { t: 'Fuoco e Gelo', small: { firePct: 10, coldPct: 10 }, big: ['Tempra', { firePct: 25, coldPct: 25, fireRes: 15, coldRes: 15 }], key: ['Vetro e Fiamme', { dmgPct: 60, lifePct: -25 }, '+60% danno, -25% vita.'] },
    { t: 'Intelligenza', small: { int: 8 }, big: ['Mente Vasta', { int: 20, manaPct: 20 }] },
    { t: 'Incantesimi', small: { spellPct: 12, castSpeed: 2 }, big: ['Arcimago', { spellPct: 35, castSpeed: 8 }], key: ['Guscio dell\'Anima', { esPct: 100, lifePct: -30 }, '+100% scudo energetico, -30% vita.'] },
    { t: 'Scudo', small: { esPct: 10, es: 8 }, big: ['Barriera', { es: 40, esPct: 25 }] },
    { t: 'Difesa', small: { armourPct: 14, evasionPct: 14 }, big: ['Baluardo', { armour: 50, evasion: 50, lightRes: 15, fireRes: 15, coldRes: 15 }], key: ['Carne di Ferro', { armourPct: 120, moveSpeed: -10 }, '+120% armatura, -10% velocità.'] },
  ];
  const add = n => { n.links = []; TREE.nodes.push(n); TREE.byId[n.id] = n; return n; };
  const link = (a, b) => { TREE.byId[a].links.push(b); TREE.byId[b].links.push(a); };
  add({ id: 'root', x: 0, y: 0, name: 'Origine', type: 'start', stats: {} });
  spokes.forEach((s, i) => {
    const ang = -Math.PI / 2 + i * Math.PI / 6;
    for (let k = 1; k <= 6; k++) {
      if (k === 6 && !s.key) break;
      const rad = k * 80;
      const n = { id: `s${i}_${k}`, x: Math.cos(ang) * rad, y: Math.sin(ang) * rad, type: 'small', name: s.t, stats: s.small };
      if (k === 3) Object.assign(n, { type: 'notable', name: s.big[0], stats: s.big[1] });
      if (k === 6) Object.assign(n, { type: 'keystone', name: s.key[0], stats: s.key[1], desc: s.key[2] });
      add(n);
      link(k === 1 ? 'root' : `s${i}_${k - 1}`, n.id);
    }
  });
  spokes.forEach((s, i) => {
    const j = (i + 1) % 12;
    for (const k of [2, 5]) {
      const a = TREE.byId[`s${i}_${k}`], b = TREE.byId[`s${j}_${k}`];
      const ang = -Math.PI / 2 + (i + .5) * Math.PI / 6, rad = k * 80 + 6;
      const st = i % 2 ? { life: 12 } : { dmgPct: 8 };
      const m = add({ id: `r${i}_${k}`, x: Math.cos(ang) * rad, y: Math.sin(ang) * rad, type: 'small', name: i % 2 ? 'Vigore' : 'Ferocia', stats: st });
      link(a.id, m.id); link(m.id, b.id);
    }
  });
})();
const CLASS_START = { warrior: 's0_1', ranger: 's4_1', sorcerer: 's8_1' };

// ---------- Personaggio ----------
function newPlayer(cls) {
  const c = CLASSES[cls];
  const p = {
    cls, level: 1, xp: 0, gold: 0, zoneIdx: 0, deaths: 0, kills: 0, bonusPoints: 0,
    equip: {}, inv: [], currency: { awaken: 2, add: 1, crown: 0, chaos: 0 }, gems: ['brutal'], sockets: {},
    passives: [CLASS_START[cls]],
    flask: { life: 30, mana: 30 }, life: 1, mana: 1, es: 0,
    x: 0, y: 0, r: .35, face: 0, act: null, cds: {}, roll: null, rollCd: 0, buff: 0, regenFlask: { life: 0, mana: 0 }, hurtT: 0, stun: 0, chill: 0, inv_t: 0,
  };
  c.skills.forEach(s => p.sockets[s] = [null, null, null]);
  p.equip.weapon = makeItem({ slot: c.weapon, ilvl: 1, rarity: 'normal', baseIdx: 0 });
  return p;
}

function computeStats(p) {
  const c = CLASSES[p.cls], s = {};
  const add = o => { for (const k in o) s[k] = (s[k] || 0) + o[k]; };
  add(c.base);
  for (const slot in p.equip) {
    const it = p.equip[slot];
    if (it) { add(it.imp || {}); add(it.mods); }
  }
  for (const id of p.passives) add(TREE.byId[id].stats);
  const g = k => s[k] || 0;
  const L = p.level, o = { ...s };
  o.str = g('str'); o.dex = g('dex'); o.int = g('int');
  o.maxLife = Math.max(20, Math.round((g('life') + (L - 1) * 12 + o.str * 1.2) * (1 + g('lifePct') / 100)));
  o.maxMana = Math.round((g('mana') + (L - 1) * 4 + o.int) * (1 + g('manaPct') / 100));
  o.maxEs = Math.round(g('es') * (1 + (g('esPct') + o.int / 2) / 100));
  o.armour = Math.round(g('armour') * (1 + (g('armourPct') + (p.buff > 0 ? 60 : 0)) / 100));
  o.evasion = Math.round((g('evasion') + L * 3) * (1 + (g('evasionPct') + o.dex / 2) / 100));
  o.physPct = g('physPct') + Math.floor(o.str / 3);
  o.spellPct = g('spellPct') + Math.floor(o.int / 3);
  o.atkSpeed = g('atkSpeed') + Math.floor(o.dex / 6);
  o.fireRes = Math.min(75, g('fireRes')); o.coldRes = Math.min(75, g('coldRes')); o.lightRes = Math.min(75, g('lightRes'));
  o.moveSpeed = g('moveSpeed');
  o.critChance = g('noCrit') ? 0 : Math.min(.8, .05 * (1 + g('crit') / 100));
  o.critMult = 1.5 + g('critMulti') / 100;
  o.lifeRegen = 1 + g('lifeRegen') + o.maxLife * .006;
  o.manaRegenPs = (2 + o.maxMana * .035) * (1 + g('manaRegen') / 100);
  return o;
}
function refresh() {
  const p = G.p;
  p.stats = computeStats(p);
  p.life = Math.min(p.life, p.stats.maxLife);
  p.mana = Math.min(p.mana, p.stats.maxMana);
  p.es = Math.min(p.es, p.stats.maxEs);
}

// Calcola i numeri effettivi di una skill (supporti inclusi)
function skillInfo(id, p = G.p) {
  const sk = SKILLS[id], st = p.stats, L = p.level;
  const m = { more: 0, cost: 0, speed: 0, radius: 0, proj: 0, pierce: 0, extraFire: 0, extraCold: 0, freeze: 0, leech: 0, echo: 0, cdr: 0 };
  (p.sockets[id] || []).forEach(g => { if (g) for (const k in SUPPORTS[g].m) m[k] += SUPPORTS[g].m[k]; });
  const v = k => st[k] || 0;
  const w = p.equip.weapon;
  const d = { phys: 0, fire: 0, cold: 0, light: 0 };
  if (sk.kind === 'attack') {
    const base = w ? (w.dmg[0] + w.dmg[1]) / 2 : 3;
    d.phys = (base + L * 1.4 + v('addPhys')) * sk.mult;
    d.fire = v('addFire') * sk.mult; d.cold = v('addCold') * sk.mult; d.light = v('addLight') * sk.mult;
    if (sk.elem) { d[sk.elem] += d.phys; d.phys = 0; }
  } else {
    const base = (9 + (L - 1) * 3.1) * sk.mult;
    d[sk.elem] = base;
    d.fire += v('addFire') * sk.mult; d.cold += v('addCold') * sk.mult; d.light += v('addLight') * sk.mult;
  }
  const total = d.phys + d.fire + d.cold + d.light;
  d.fire += total * m.extraFire; d.cold += total * m.extraCold;
  let inc = v('dmgPct') + (sk.kind === 'spell' ? v('spellPct') : v('atkPct'));
  if (sk.tags.includes('proj')) inc += v('projPct');
  if (sk.tags.includes('area')) inc += v('areaPct');
  const more = (1 + m.more) * (p.buff > 0 ? 1.35 : 1) * (1 - v('lessDmg') / 100);
  for (const k in d) d[k] *= Math.max(.1, 1 + (inc + v(k + 'Pct')) / 100) * more;
  const spd = sk.kind === 'attack' ? (w ? w.aps : 1.2) / 1.2 * (1 + v('atkSpeed') / 100) : 1 + v('castSpeed') / 100;
  return {
    id, sk, dmg: d,
    avg: d.phys + d.fire + d.cold + d.light,
    time: sk.time / (spd * (1 + m.speed)),
    cost: Math.round(sk.cost * Math.max(0, 1 + m.cost) * (1 + (L - 1) * .04)),
    cd: sk.cd * (1 - m.cdr),
    radius: (sk.radius || 0) * Math.max(.4, 1 + m.radius + v('aoe') / 100),
    proj: (sk.count || 1) + (sk.tags.includes('proj') && !sk.chains ? m.proj + v('extraProj') : 0),
    pierce: m.pierce, chains: (sk.chains || 0) + m.pierce + (sk.chains ? m.proj : 0),
    freeze: (sk.freeze || 1) + m.freeze, stun: sk.stun || 1,
    leech: m.leech + v('leech'), echo: m.echo,
    crit: st.critChance, critMult: st.critMult,
  };
}

const xpNeeded = L => Math.round(60 * Math.pow(L, 1.75));
const treePoints = p => (p.level - 1) + p.bonusPoints - (p.passives.length - 1);

// ---------- Salvataggio ----------
const SAVE_KEY = 'ashenDepths.v1';
// recupera il personaggio salvato con il vecchio nome del gioco
try {
  const prev = localStorage.getItem('cenereProfonda.v1');
  if (prev && !localStorage.getItem(SAVE_KEY)) localStorage.setItem(SAVE_KEY, prev);
  localStorage.removeItem('cenereProfonda.v1');
} catch (e) { /* salvataggio non disponibile */ }
const SAVE_FIELDS = ['cls', 'level', 'xp', 'gold', 'zoneIdx', 'deaths', 'kills', 'bonusPoints', 'equip', 'inv', 'currency', 'gems', 'sockets', 'passives', 'flask'];
function save() {
  if (!G.p) return;
  const d = {};
  SAVE_FIELDS.forEach(k => d[k] = G.p[k]);
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } catch (e) { /* salvataggio non disponibile */ }
}
function loadSave() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; }
}
