'use strict';
// Tutti i contenuti del gioco: modifica qui per bilanciare o aggiungere roba.

const CLASSES = {
  warrior: { name: 'Spezzaferro', icon: '🔨', color: '#d9653b', desc: 'Guerriero da mischia. Schianti, cariche, tanta armatura e stordimenti.',
    base: { life: 90, mana: 45, str: 20, dex: 8, int: 7 }, weapon: 'mace', skills: ['cleave', 'slam', 'charge', 'warcry', 'whirl'] },
  sorcerer: { name: 'Arcanista', icon: '🔮', color: '#4f8fe8', desc: 'Incantatrice elementale. Fuoco che brucia, gelo che immobilizza, fulmini a catena.',
    base: { life: 62, mana: 90, str: 7, dex: 8, int: 22 }, weapon: 'staff', skills: ['spark', 'fireball', 'frostnova', 'chain', 'meteor'] },
  ranger: { name: 'Ramingo', icon: '🏹', color: '#5fbf5a', desc: 'Arciere agile. Salve di frecce, trappole e tanta evasione.',
    base: { life: 72, mana: 60, str: 8, dex: 22, int: 8 }, weapon: 'bow', skills: ['arrow', 'volley', 'explosive', 'rain', 'vault'] },
};

// kind: attack (usa il danno dell'arma) | spell (danno proprio)
const SKILLS = {
  cleave:   { name: 'Fendente', icon: '⚔️', kind: 'attack', mult: 1.15, cost: 0, cd: 0, time: .55, tags: ['melee', 'area'], radius: 2.1, desc: 'Colpo ad arco davanti a te. Non costa mana.' },
  slam:     { name: 'Schianto Sismico', icon: '💥', kind: 'attack', mult: 2.4, cost: 12, cd: 0, time: .85, tags: ['melee', 'area'], radius: 2.2, stun: 2.5, desc: 'Schianta il terreno: esplosione ritardata che stordisce.' },
  charge:   { name: 'Carica Furiosa', icon: '🐂', kind: 'attack', mult: 1.7, cost: 10, cd: 3, time: .3, tags: ['melee', 'area'], radius: 1.6, stun: 1.5, desc: 'Scatta verso il cursore travolgendo i nemici.' },
  warcry:   { name: 'Grido di Guerra', icon: '📣', kind: 'attack', mult: .8, cost: 15, cd: 10, time: .4, tags: ['area'], radius: 4, stun: 1, desc: 'Onda d\'urto. Per 6s: +35% danno e +60% armatura.' },
  whirl:    { name: 'Vortice d\'Acciaio', icon: '🌪️', kind: 'attack', mult: .65, cost: 6, cd: 0, time: .24, tags: ['melee', 'area'], radius: 2.4, mobile: true, desc: 'Ruota colpendo tutto intorno mentre ti muovi.' },

  spark:    { name: 'Dardo Arcano', icon: '✨', kind: 'spell', mult: 1, elem: 'light', cost: 0, cd: 0, time: .42, tags: ['spell', 'proj'], speed: 13, desc: 'Dardo di energia. Non costa mana.' },
  fireball: { name: 'Palla di Fuoco', icon: '🔥', kind: 'spell', mult: 2.3, elem: 'fire', cost: 11, cd: 0, time: .7, tags: ['spell', 'proj', 'area'], speed: 11, radius: 1.8, desc: 'Esplode all\'impatto e incendia.' },
  frostnova:{ name: 'Nova di Gelo', icon: '❄️', kind: 'spell', mult: 1.6, elem: 'cold', cost: 16, cd: 2.5, time: .5, tags: ['spell', 'area'], radius: 3.6, freeze: 2.5, desc: 'Anello di gelo intorno a te: rallenta e congela.' },
  chain:    { name: 'Catena Folgorante', icon: '⚡', kind: 'spell', mult: 1.7, elem: 'light', cost: 13, cd: 0, time: .6, tags: ['spell', 'proj'], chains: 4, desc: 'Fulmine che salta tra i nemici e li folgora.' },
  meteor:   { name: 'Meteora', icon: '☄️', kind: 'spell', mult: 7, elem: 'fire', cost: 30, cd: 6, time: .7, tags: ['spell', 'area'], radius: 3, stun: 2, desc: 'Dopo un istante, devastazione sul bersaglio.' },

  arrow:    { name: 'Freccia', icon: '🏹', kind: 'attack', mult: 1, cost: 0, cd: 0, time: .46, tags: ['proj'], speed: 16, desc: 'Tiro rapido. Non costa mana.' },
  volley:   { name: 'Salva', icon: '🎯', kind: 'attack', mult: .85, cost: 9, cd: 0, time: .6, tags: ['proj'], speed: 15, count: 5, desc: 'Ventaglio di cinque frecce.' },
  explosive:{ name: 'Freccia Esplosiva', icon: '🧨', kind: 'attack', mult: 2.2, cost: 12, cd: 0, time: .7, tags: ['proj', 'area'], speed: 12, radius: 1.9, elem: 'fire', desc: 'Converte il danno in fuoco ed esplode.' },
  rain:     { name: 'Pioggia di Frecce', icon: '🌧️', kind: 'attack', mult: .55, cost: 18, cd: 4, time: .5, tags: ['area'], radius: 2.8, desc: 'Bersaglia una zona per 2 secondi.' },
  vault:    { name: 'Balzo di Brina', icon: '🦘', kind: 'attack', mult: 1.3, cost: 10, cd: 4, time: .25, tags: ['area'], radius: 2.8, elem: 'cold', freeze: 3, desc: 'Salta all\'indietro lasciando un\'esplosione gelida.' },
};
const SKILL_UNLOCK = [1, 2, 4, 6, 9];
const SKILL_KEYS = ['LMB', 'RMB', 'Q', 'E', 'R'];

const SUPPORTS = {
  multi:  { name: 'Proiettili Multipli', desc: '+2 proiettili, 25% danno in meno', need: 'proj', m: { proj: 2, more: -.25 } },
  brutal: { name: 'Potenza Brutale', desc: '+35% danno, +30% costo', m: { more: .35, cost: .3 } },
  haste:  { name: 'Rapidità', desc: '25% più veloce', m: { speed: .25 } },
  area:   { name: 'Area Estesa', desc: '+35% raggio', need: 'area', m: { radius: .35 } },
  focus:  { name: 'Concentrazione', desc: '+50% danno, 30% raggio in meno', need: 'area', m: { more: .5, radius: -.3 } },
  ignite: { name: 'Braci', desc: '+30% del danno come fuoco extra', m: { extraFire: .3 } },
  frost:  { name: 'Brina', desc: '+30% del danno come gelo extra, congela di più', m: { extraCold: .3, freeze: 1 } },
  leech:  { name: 'Sete di Sangue', desc: '3% del danno torna come vita', m: { leech: 3 } },
  pierce: { name: 'Perforazione', desc: 'I proiettili trapassano 3 nemici', need: 'proj', m: { pierce: 3 } },
  echo:   { name: 'Eco', desc: 'La skill si ripete una volta al 60% del danno', m: { echo: 1 } },
  thrift: { name: 'Parsimonia', desc: '-40% costo, -25% ricarica', m: { cost: -.4, cdr: .25 } },
};

const SLOTS = { weapon: 'Arma', helmet: 'Elmo', chest: 'Corazza', gloves: 'Guanti', boots: 'Stivali', amulet: 'Amuleto', ring1: 'Anello', ring2: 'Anello', belt: 'Cintura' };
const SLOT_ICON = { mace: '🔨', staff: '🪄', bow: '🏹', helmet: '🪖', chest: '🦺', gloves: '🧤', boots: '🥾', amulet: '📿', ring: '💍', belt: '🎗️' };

const BASES = {
  mace:  [{ n: 'Mazza di Legno', dmg: [5, 9], aps: 1.15 }, { n: 'Martello Ferrato', dmg: [8, 15], aps: 1.05 }, { n: 'Maglio del Forgiatore', dmg: [12, 20], aps: 1.1 }],
  staff: [{ n: 'Bastone Nodoso', dmg: [3, 6], aps: 1.2, imp: { spellPct: 15 } }, { n: 'Verga di Ossidiana', dmg: [4, 8], aps: 1.2, imp: { spellPct: 24 } }, { n: 'Scettro Stellare', dmg: [6, 10], aps: 1.25, imp: { spellPct: 34 } }],
  bow:   [{ n: 'Arco Corto', dmg: [4, 8], aps: 1.35 }, { n: 'Arco Composito', dmg: [7, 12], aps: 1.3 }, { n: 'Arco di Corno', dmg: [10, 17], aps: 1.3 }],
  helmet:[{ n: 'Elmo di Ferro', imp: { armour: 14 } }, { n: 'Cappuccio di Cuoio', imp: { evasion: 14 } }, { n: 'Diadema Velato', imp: { es: 9 } }],
  chest: [{ n: 'Corazza a Piastre', imp: { armour: 32 } }, { n: 'Giubba da Cacciatore', imp: { evasion: 32 } }, { n: 'Veste Rituale', imp: { es: 20 } }],
  gloves:[{ n: 'Guanti Ferrati', imp: { armour: 9 } }, { n: 'Guanti di Pelle', imp: { evasion: 9 } }, { n: 'Guanti di Seta', imp: { es: 6 } }],
  boots: [{ n: 'Schinieri', imp: { armour: 9 } }, { n: 'Stivali da Viaggio', imp: { evasion: 9 } }, { n: 'Calzari Incantati', imp: { es: 6 } }],
  amulet:[{ n: 'Amuleto di Giada', imp: { dex: 8 } }, { n: 'Amuleto d\'Ambra', imp: { str: 8 } }, { n: 'Amuleto di Lapis', imp: { int: 8 } }],
  ring:  [{ n: 'Anello di Ferro', imp: { addPhys: 2 } }, { n: 'Anello di Rubino', imp: { fireRes: 14 } }, { n: 'Anello di Zaffiro', imp: { coldRes: 14 } }, { n: 'Anello di Topazio', imp: { lightRes: 14 } }],
  belt:  [{ n: 'Cintura di Cuoio', imp: { life: 18 } }, { n: 'Fascia Mistica', imp: { es: 10 } }],
};

// scale: quanto cresce il valore per livello oggetto
const ARM = ['helmet', 'chest', 'gloves', 'boots', 'belt'];
const JEW = ['amulet', 'ring', 'belt'];
const WPN = ['mace', 'staff', 'bow'];
const AFFIXES = [
  { s: 'life', min: 8, max: 22, scale: .12, on: [...ARM, ...JEW] },
  { s: 'mana', min: 8, max: 20, scale: .08, on: ['helmet', 'gloves', 'boots', ...JEW] },
  { s: 'es', min: 5, max: 14, scale: .12, on: ['helmet', 'chest', 'gloves', 'boots', 'amulet'] },
  { s: 'armour', min: 8, max: 22, scale: .14, on: ARM },
  { s: 'evasion', min: 8, max: 22, scale: .14, on: ARM },
  { s: 'str', min: 4, max: 10, scale: .06, on: [...ARM, ...JEW] },
  { s: 'dex', min: 4, max: 10, scale: .06, on: [...ARM, ...JEW] },
  { s: 'int', min: 4, max: 10, scale: .06, on: [...ARM, ...JEW] },
  { s: 'fireRes', min: 8, max: 18, scale: .03, on: [...ARM, ...JEW] },
  { s: 'coldRes', min: 8, max: 18, scale: .03, on: [...ARM, ...JEW] },
  { s: 'lightRes', min: 8, max: 18, scale: .03, on: [...ARM, ...JEW] },
  { s: 'lifeRegen', min: 1, max: 3, scale: .1, on: ['chest', 'helmet', ...JEW] },
  { s: 'manaRegen', min: 10, max: 25, scale: .03, on: ['helmet', ...JEW] },
  { s: 'moveSpeed', min: 8, max: 18, scale: .01, on: ['boots'] },
  { s: 'atkSpeed', min: 5, max: 12, scale: .02, on: ['gloves', 'mace', 'bow'] },
  { s: 'castSpeed', min: 6, max: 14, scale: .02, on: ['staff', 'amulet', 'ring'] },
  { s: 'crit', min: 12, max: 28, scale: .03, on: [...WPN, 'amulet', 'gloves'] },
  { s: 'critMulti', min: 10, max: 22, scale: .03, on: [...WPN, 'amulet'] },
  { s: 'physPct', min: 20, max: 45, scale: .07, on: ['mace', 'bow'] },
  { s: 'spellPct', min: 18, max: 38, scale: .07, on: ['staff', 'amulet'] },
  { s: 'addPhys', min: 2, max: 5, scale: .15, on: ['mace', 'bow', 'gloves', 'ring'] },
  { s: 'addFire', min: 2, max: 6, scale: .17, on: [...WPN, 'gloves', 'ring'] },
  { s: 'addCold', min: 2, max: 5, scale: .17, on: [...WPN, 'gloves', 'ring'] },
  { s: 'addLight', min: 1, max: 7, scale: .17, on: [...WPN, 'gloves', 'ring'] },
  { s: 'firePct', min: 12, max: 26, scale: .05, on: ['staff', 'ring', 'amulet'] },
  { s: 'coldPct', min: 12, max: 26, scale: .05, on: ['staff', 'ring', 'amulet'] },
  { s: 'lightPct', min: 12, max: 26, scale: .05, on: ['staff', 'ring', 'amulet'] },
  { s: 'leech', min: 1, max: 2, scale: .02, on: [...WPN, 'ring'] },
  { s: 'rarity', min: 8, max: 20, scale: .03, on: ['helmet', 'boots', 'amulet', 'ring'] },
  { s: 'lifeOnKill', min: 2, max: 6, scale: .12, on: [...WPN, 'ring', 'belt'] },
];

const STAT_TEXT = {
  life: '+# vita', lifePct: '#% vita aumentata', mana: '+# mana', manaPct: '#% mana aumentato', es: '+# scudo energetico', esPct: '#% scudo energetico aumentato',
  armour: '+# armatura', armourPct: '#% armatura aumentata', evasion: '+# evasione', evasionPct: '#% evasione aumentata', str: '+# forza', dex: '+# destrezza', int: '+# intelligenza',
  fireRes: '+#% resistenza fuoco', coldRes: '+#% resistenza gelo', lightRes: '+#% resistenza fulmine', lifeRegen: '+# vita rigenerata al secondo', manaRegen: '#% rigenerazione mana',
  moveSpeed: '#% velocità di movimento', atkSpeed: '#% velocità d\'attacco', castSpeed: '#% velocità di lancio', crit: '#% probabilità critica aumentata', critMulti: '+#% danno critico',
  dmgPct: '#% danno aumentato', physPct: '#% danno fisico aumentato', firePct: '#% danno da fuoco', coldPct: '#% danno da gelo', lightPct: '#% danno da fulmine',
  spellPct: '#% danno degli incantesimi', atkPct: '#% danno degli attacchi', projPct: '#% danno dei proiettili', areaPct: '#% danno ad area', aoe: '#% area d\'effetto',
  addPhys: '+# danno fisico', addFire: '+# danno da fuoco', addCold: '+# danno da gelo', addLight: '+# danno da fulmine', leech: '#% danno sottratto come vita',
  rarity: '#% rarità degli oggetti', lifeOnKill: '+# vita per uccisione', flaskPct: '#% efficacia delle ampolle',
};

const UNIQUES = [
  { n: 'Il Primo Colpo', slot: 'mace', base: 2, mods: { physPct: 90, addFire: 9, atkSpeed: -8, aoe: 20 }, flavor: '"Gorran non colpiva mai due volte."' },
  { n: 'Lingua di Cenere', slot: 'staff', base: 1, mods: { firePct: 60, castSpeed: 14, addFire: 10, fireRes: 30 }, flavor: '"Parla, e il mondo si annerisce."' },
  { n: 'Vento Muto', slot: 'bow', base: 1, mods: { physPct: 55, atkSpeed: 18, projPct: 30, moveSpeed: 8 }, flavor: '"La freccia arriva prima del suono."' },
  { n: 'Passi del Fuggiasco', slot: 'boots', base: 1, mods: { moveSpeed: 30, evasionPct: 35, life: 25 }, flavor: '"Non guardarti indietro."' },
  { n: 'Corona del Re Annegato', slot: 'helmet', base: 2, mods: { es: 30, coldPct: 35, manaRegen: 50, coldRes: 30 }, flavor: '"Regna ancora, sotto il fango."' },
  { n: 'Cuore di Fornace', slot: 'chest', base: 0, mods: { armour: 60, life: 55, lifeRegen: 6, fireRes: 35 }, flavor: '"Batte ancora."' },
  { n: 'Occhio della Guglia', slot: 'amulet', base: 2, mods: { dmgPct: 30, crit: 40, critMulti: 25, rarity: 20 }, flavor: '"Vaelith vede attraverso di esso."' },
  { n: 'Vincolo del Vuoto', slot: 'ring', base: 0, mods: { leech: 2, lightPct: 25, dmgPct: 15, lightRes: 25 }, flavor: '"Ciò che prende, lo restituisce."' },
];

const CURRENCY = {
  awaken: { name: 'Scheggia del Risveglio', icon: '🔹', desc: 'Oggetto normale → magico' },
  add:    { name: 'Scheggia dell\'Innesto', icon: '🔸', desc: 'Aggiunge un modificatore a un oggetto magico o raro' },
  crown:  { name: 'Scheggia della Corona', icon: '👑', desc: 'Oggetto normale o magico → raro' },
  chaos:  { name: 'Scheggia del Caos', icon: '🌀', desc: 'Rigenera tutti i modificatori di un raro' },
};

// ---- Mostri ----
const MONSTERS = {
  raider:  { name: 'Razziatore', hp: 26, dmg: 7, spd: 2.7, r: .38, xp: 6, color: '#b5654a', h: 30, ai: 'melee', range: 1.1, wind: .45 },
  skitter: { name: 'Zampettante', hp: 13, dmg: 4, spd: 4.1, r: .28, xp: 4, color: '#8a9a4a', h: 17, ai: 'melee', range: .9, wind: .3 },
  archer:  { name: 'Arciere d\'Ossa', hp: 19, dmg: 7, spd: 2.3, r: .34, xp: 7, color: '#d8d2bd', h: 30, ai: 'ranged', range: 8, wind: .6, pspd: 8, elem: 'phys' },
  cultist: { name: 'Cultista', hp: 23, dmg: 9, spd: 2.1, r: .36, xp: 9, color: '#8d4fb5', h: 33, ai: 'ranged', range: 7, wind: .8, pspd: 6, elem: 'fire' },
  brute:   { name: 'Bruto', hp: 90, dmg: 18, spd: 1.8, r: .65, xp: 18, color: '#7d5b46', h: 48, ai: 'slam', range: 1.9, wind: 1 },
  bloat:   { name: 'Gonfio', hp: 22, dmg: 16, spd: 3, r: .45, xp: 8, color: '#9fbf3f', h: 26, ai: 'bomb', range: 1.3, wind: .65, elem: 'fire' },
  hound:   { name: 'Segugio', hp: 30, dmg: 10, spd: 3.1, r: .4, xp: 9, color: '#5f6f8f', h: 22, ai: 'lunge', range: 5, wind: .5 },
};
const RARE_MODS = {
  fast: { n: 'Veloce' }, armored: { n: 'Corazzato' }, burning: { n: 'Ardente' }, freezing: { n: 'Gelido' },
  shocking: { n: 'Folgorante' }, regen: { n: 'Rigenerante' }, volatile: { n: 'Instabile' }, mighty: { n: 'Possente' },
};

const ACTS = [
  { name: 'Le Catacombe di Cenere', zones: ['Cripta Esterna', 'Ossari Profondi', 'La Fucina Sepolta'], mobs: ['raider', 'raider', 'skitter', 'archer', 'bloat'],
    floor: ['#2b2622', '#302a25'], wall: ['#5a4c42', '#40362f', '#342c27'],
    boss: { name: 'Gorran, il Fabbro Sepolto', hp: 620, dmg: 17, spd: 2.1, r: 1, h: 74, color: '#c2602e', moves: ['slam', 'charge', 'ring'] } },
  { name: 'La Palude Livida', zones: ['Rive Marce', 'Bosco Annegato', 'Il Nido'], mobs: ['skitter', 'skitter', 'hound', 'cultist', 'bloat', 'brute'],
    floor: ['#1f2b23', '#243128'], wall: ['#3f5540', '#2d3f2f', '#243326'],
    boss: { name: 'La Madre dei Vermi', hp: 780, dmg: 17, spd: 1.6, r: 1.15, h: 68, color: '#8fae3c', moves: ['pools', 'spawn', 'spiral'] } },
  { name: 'La Guglia Spezzata', zones: ['Scale Infrante', 'Galleria del Vuoto', 'La Sommità'], mobs: ['raider', 'archer', 'cultist', 'brute', 'hound'],
    floor: ['#222233', '#28283b'], wall: ['#55527a', '#3b395a', '#302e4a'],
    boss: { name: 'Vaelith, Araldo del Vuoto', hp: 960, dmg: 19, spd: 2.5, r: .9, h: 80, color: '#9a5cff', moves: ['ring', 'meteors', 'blink', 'spiral'] } },
];
