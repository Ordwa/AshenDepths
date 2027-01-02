'use strict';
// Tutti i contenuti del gioco: modifica qui per bilanciare o aggiungere roba.

// There are no classes to pick: the weapon in hand decides the attacks ('none' = bare hands).
// Stats are the same for everyone and only items change them.
const BASE_STATS = { life: 80, mana: 65, str: 12, dex: 10, int: 12 };
// tag: the colour of the name over a player's head, so the others see what he fights with
const CLASSES = {
  none: { name: 'Senza arma', icon: '👊', color: '#b9b0a0', tag: '#e8dcb8', weapon: null, skills: ['punch'] },
  warrior: { name: 'Guerriero', icon: '🗡️', color: '#d9653b', tag: '#ff9a5c', weapon: 'sword', skills: ['cleave', 'slam', 'charge', 'warcry', 'whirl'] },
  sorcerer: { name: 'Mago', icon: '🔮', color: '#4f8fe8', tag: '#8ac4ff', weapon: 'staff', skills: ['spark', 'fireball', 'frostnova', 'chain', 'meteor'] },
  ranger: { name: 'Arciere', icon: '🏹', color: '#5fbf5a', tag: '#9ae87a', weapon: 'bow', skills: ['arrow', 'volley', 'explosive', 'rain', 'vault'] },
};

// kind: attack (usa il danno dell'arma) | spell (danno proprio)
// The second attack of a weapon costs mana and never waits; an ability given by a worn thing (button Y)
// costs nothing and has to recharge.
const SKILLS = {
  punch:    { name: 'Pugno', icon: '👊', kind: 'attack', mult: .6, freeze: 0, cost: 0, cd: 0, time: .5, tags: ['melee', 'area'], radius: 1.4, desc: 'Un colpo a mani nude.' },
  cleave:   { name: 'Fendente', icon: '⚔️', kind: 'attack', mult: 1.2, freeze: 0, cost: 0, cd: 0, time: .55, tags: ['melee', 'area'], radius: 2.1, desc: 'Colpo ad arco: ferisce tutti quelli che hai davanti. Non costa mana.' },
  slam:     { name: 'Schianto Sismico', icon: '💥', kind: 'attack', mult: 2.4, cost: 16, cd: 0, time: .85, tags: ['melee', 'area'], radius: 2.2, stun: 2.5, desc: 'Schianta il terreno: esplosione ritardata che stordisce.' },
  charge:   { name: 'Carica Furiosa', icon: '🐂', kind: 'attack', mult: 1.7, cost: 16, cd: 0, time: .3, tags: ['melee', 'area'], radius: 1.6, stun: 1.5, desc: 'Scatta verso il cursore travolgendo i nemici.' },
  warcry:   { name: 'Grido di Guerra', icon: '📣', kind: 'attack', mult: .8, cost: 0, cd: 14, time: .4, tags: ['area'], radius: 4, stun: 1, desc: 'Onda d\'urto. Per 6s: +35% danno e +60% armatura.' },
  whirl:    { name: 'Vortice d\'Acciaio', icon: '🌪️', kind: 'attack', mult: .6, cost: 2, cd: 0, time: .24, tags: ['melee', 'area'], radius: 2.4, mobile: true, desc: 'Ruota colpendo tutto intorno mentre ti muovi.' },

  spark:    { name: 'Dardo Arcano', icon: '✨', kind: 'spell', mult: 1.6, freeze: 0, elem: 'light', cost: 0, cd: 0, time: .42, tags: ['spell', 'proj'], speed: 13, desc: 'Dardo nell\'elemento del bastone: colpisce un solo nemico. Non costa mana.' },
  fireball: { name: 'Palla di Fuoco', icon: '🔥', kind: 'spell', mult: 5.5, elem: 'fire', cost: 16, cd: 0, time: .7, tags: ['spell', 'proj'], speed: 11, desc: 'Una palla di fuoco su un solo nemico, che prende fuoco.' },
  frostnova:{ name: 'Nova di Gelo', icon: '❄️', kind: 'spell', mult: 0, hold: 3, elem: 'cold', cost: 16, cd: 0, time: .5, tags: ['spell', 'area'], radius: 5, desc: 'Un anello di gelo che blocca per 3 secondi chi ti sta intorno, senza ferirlo. I guardiani si fermano un istante.' },
  chain:    { name: 'Fulmine', icon: '⚡', kind: 'spell', mult: 2, elem: 'light', cost: 10, cd: 0, time: .6, tags: ['spell'], desc: 'Un fulmine cade dall\'alto sul nemico: non manca mai.' },
  meteor:   { name: 'Meteora', icon: '☄️', kind: 'spell', mult: 6, elem: 'fire', cost: 0, cd: 14, time: .7, tags: ['spell', 'area'], radius: 3, stun: 2, desc: 'Dopo un istante, devastazione sul bersaglio.' },

  arrow:    { name: 'Freccia', icon: '🏹', kind: 'attack', mult: 1.4, freeze: 0, cost: 0, cd: 0, time: .46, tags: ['proj'], speed: 16, desc: 'Tiro rapido e forte su un solo bersaglio. Non costa mana.' },
  volley:   { name: 'Salva', icon: '🎯', kind: 'attack', mult: .85, cost: 16, cd: 0, time: .6, tags: ['proj'], speed: 15, count: 5, desc: 'Ventaglio di cinque frecce.' },
  explosive:{ name: 'Freccia Esplosiva', icon: '🧨', kind: 'attack', mult: 2.2, cost: 16, cd: 0, time: .7, tags: ['proj', 'area'], speed: 12, radius: 1.9, elem: 'fire', desc: 'Converte il danno in fuoco ed esplode.' },
  rain:     { name: 'Pioggia di Frecce', icon: '🌧️', kind: 'attack', mult: .45, cost: 16, cd: 0, time: .5, tags: ['area'], radius: 2.8, desc: 'Bersaglia una zona per 2 secondi.' },
  vault:    { name: 'Balzo di Brina', icon: '🦘', kind: 'attack', mult: 1.3, cost: 0, cd: 6, time: .25, tags: ['area'], radius: 2.8, elem: 'cold', freeze: 3, desc: 'Balza in avanti lasciando un\'esplosione gelida dove eri.' },
};

// Consumables: found in the dungeon, used from the inventory. Only those with a price are sold.
// sell: what the shop pays for it, when it is not the usual share of the price. shelved: not in the shop for now.
// rarity: none written means common.
const SUPPLIES = {
  bandage: { name: 'Benda', icon: '🩹', desc: '+35 HP', life: 35, price: 10, weight: 55 },
  life: { name: 'Ampolla di vita', icon: '❤️', desc: '+60 HP · ricarica 12s', life: 60, price: 80, sell: 11, weight: 22, cd: 12 },
  mana: { name: 'Ampolla di mana', icon: '💧', desc: '+50 mana · ricarica 12s', mana: 50, price: 65, sell: 9, weight: 21, cd: 12 },
  elixir: { name: 'Elisir', icon: '🧪', desc: 'Vita e mana al massimo · ricarica 45s', life: Infinity, mana: Infinity, price: 1500, sell: 75, shelved: true, weight: 2, cd: 45, rarity: 'rare' },
  bell: { name: 'Campana della Rinascita', icon: '🔔', desc: "Un rintocco, e tutto ciò che hai abbattuto o raccolto torna al suo posto. Si usa all'ingresso del dungeon", gate: 'respawn', price: 150, weight: 0, rarity: 'magic' },
  hourglass: { name: 'Clessidra del Caos', icon: '⏳', desc: "Capovolgila e il dungeon si riscrive da capo, stanza per stanza. Si usa all'ingresso", gate: 'rebuild', price: 300, weight: 0, rarity: 'rare' },
  ash: { name: 'Cenere del Falò', icon: '🔥', desc: 'Un pugno di brace presa dal nostro fuoco. Lasciala cadere nel dungeon: ti riporta accanto al falò in un soffio, senza aprire portali.', home: true, price: 120, weight: 0, rarity: 'rare' },
};

// bosses know their own id (bestiary, quests)
const SLOTS = { weapon: 'Arma', helmet: 'Elmo', chest: 'Corazza', gloves: 'Guanti', boots: 'Stivali', amulet: 'Amuleto', ring1: 'Anello', ring2: 'Anello', belt: 'Cintura' };
const SLOT_ICON = { sword: '🗡️', staff: '🪄', bow: '🏹', helmet: '🪖', chest: '🦺', gloves: '🧤', boots: '🥾', amulet: '📿', ring: '💍', belt: '🎗️' };

const BASES = {
  sword: [{ n: 'Spada Corta', sec: 'charge', dmg: [5, 9], aps: 1.15 }, { n: 'Spada Lunga', sec: 'whirl', dmg: [8, 15], aps: 1.05 }, { n: 'Spadone', sec: 'slam', dmg: [12, 20], aps: 1.1 }],
  staff: [{ n: 'Bastone Nodoso', sec: 'fireball', elem: 'fire', dmg: [3, 6], aps: 1.2, imp: { spellPct: 15 } }, { n: 'Verga di Ossidiana', sec: 'frostnova', elem: 'cold', dmg: [4, 8], aps: 1.2, imp: { spellPct: 28 } }, { n: 'Scettro Stellare', sec: 'chain', elem: 'light', dmg: [6, 10], aps: 1.25, imp: { spellPct: 45 } }],
  bow:   [{ n: 'Arco Corto', sec: 'volley', dmg: [4, 8], aps: 1.35 }, { n: 'Arco Composito', sec: 'explosive', dmg: [7, 12], aps: 1.3 }, { n: 'Arco di Corno', sec: 'rain', dmg: [10, 17], aps: 1.3 }],
  helmet:[{ n: 'Elmo di Ferro', imp: { armour: 14, life: 3, swordLife: 7, swordPct: 25 } }, { n: 'Cappuccio di Cuoio', imp: { evasion: 14, atkSpeed: 4, bowPct: 15 } }, { n: 'Diadema Velato', imp: { es: 9, staffPct: 16 } }],
  chest: [{ n: 'Corazza a Piastre', imp: { armour: 32, life: 5, swordLife: 15, swordPct: 48 } }, { n: 'Giubba da Cacciatore', imp: { evasion: 32, atkSpeed: 5, bowPct: 25 } }, { n: 'Veste Rituale', imp: { es: 20, staffPct: 30 } }],
  gloves:[{ n: 'Guanti Ferrati', imp: { armour: 9, life: 2, swordLife: 5, swordPct: 19 } }, { n: 'Guanti di Pelle', imp: { evasion: 9, atkSpeed: 3, bowPct: 11 } }, { n: 'Guanti di Seta', imp: { es: 6, staffPct: 12 } }],
  boots: [{ n: 'Schinieri', imp: { armour: 9, life: 2, swordLife: 5, swordPct: 19 } }, { n: 'Stivali da Viaggio', imp: { evasion: 9, atkSpeed: 3, bowPct: 11 } }, { n: 'Calzari Incantati', imp: { es: 6, staffPct: 12 } }],
  amulet:[{ n: 'Amuleto di Giada', imp: { dex: 8 } }, { n: 'Amuleto d\'Ambra', imp: { str: 8 } }, { n: 'Amuleto di Lapis', imp: { int: 8 } }],
  ring:  [{ n: 'Anello di Ferro', imp: { addPhys: 2 } }, { n: 'Anello di Rubino', imp: { fireRes: 14 } }, { n: 'Anello di Zaffiro', imp: { coldRes: 14 } }, { n: 'Anello di Topazio', imp: { lightRes: 14 } }],
  belt:  [{ n: 'Cintura di Cuoio', imp: { life: 18 } }, { n: 'Fascia Mistica', imp: { es: 10 } }],
};

// scale: quanto cresce il valore per livello oggetto
const ARM = ['helmet', 'chest', 'gloves', 'boots', 'belt'];
const JEW = ['amulet', 'ring', 'belt'];
const WPN = ['sword', 'staff', 'bow'];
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
  { s: 'atkSpeed', min: 5, max: 12, scale: .02, on: ['gloves', 'sword', 'bow'] },
  { s: 'castSpeed', min: 6, max: 14, scale: .02, on: ['staff', 'amulet', 'ring'] },
  { s: 'crit', min: 12, max: 28, scale: .03, on: [...WPN, 'amulet', 'gloves'] },
  { s: 'critMulti', min: 10, max: 22, scale: .03, on: [...WPN, 'amulet'] },
  { s: 'physPct', min: 20, max: 45, scale: .07, on: ['sword', 'bow'] },
  { s: 'spellPct', min: 18, max: 38, scale: .07, on: ['staff', 'amulet'] },
  { s: 'addPhys', min: 2, max: 5, scale: .15, on: ['sword', 'bow', 'gloves', 'ring'] },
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
  fireRes: '+#% resistenza fuoco', coldRes: '+#% resistenza gelo', lightRes: '+#% resistenza fulmine', lifeRegen: '+# vita rigenerata al minuto', manaRegen: '#% rigenerazione mana', swordLife: '+# vita con la spada', swordPct: '+#% danno con la spada', bowPct: '+#% danno con l\'arco', staffPct: '+#% danno con il bastone',
  moveSpeed: '#% velocità di movimento', atkSpeed: '#% velocità d\'attacco', castSpeed: '#% velocità di lancio', crit: '#% probabilità critica aumentata', critMulti: '+#% danno critico',
  dmgPct: '#% danno aumentato', physPct: '#% danno fisico aumentato', firePct: '#% danno da fuoco', coldPct: '#% danno da gelo', lightPct: '#% danno da fulmine',
  spellPct: '#% danno degli incantesimi', projPct: '#% danno dei proiettili', aoe: '#% area d\'effetto',
  addPhys: '+# danno fisico', addFire: '+# danno da fuoco', addCold: '+# danno da gelo', addLight: '+# danno da fulmine', leech: '#% danno sottratto come vita',
  rarity: '#% rarità degli oggetti', lifeOnKill: '+# vita per uccisione',
};

// the same in a word or two, for the two narrow columns of "Confronta": [name, unit]
const STAT_SHORT = {
  life: ['Vita'], lifePct: ['Vita', '%'], mana: ['Mana'], manaPct: ['Mana', '%'], es: ['Scudo'], esPct: ['Scudo', '%'], armour: ['Armatura'], armourPct: ['Armatura', '%'],
  evasion: ['Evasione'], evasionPct: ['Evasione', '%'], str: ['Forza'], dex: ['Destrezza'], int: ['Intellig.'], fireRes: ['Res. fuoco', '%'], coldRes: ['Res. gelo', '%'], lightRes: ['Res. fulm.', '%'],
  lifeRegen: ['Vita/min'], manaRegen: ['Rig. mana', '%'], swordLife: ['Vita spada'], swordPct: ['D. spada', '%'], bowPct: ['D. arco', '%'], staffPct: ['D. bastone', '%'], moveSpeed: ['Velocità', '%'], atkSpeed: ['Vel. att.', '%'], castSpeed: ['Vel. lancio', '%'], crit: ['Critico', '%'], critMulti: ['D. critico', '%'],
  dmgPct: ['Danno', '%'], physPct: ['D. fisico', '%'], firePct: ['D. fuoco', '%'], coldPct: ['D. gelo', '%'], lightPct: ['D. fulmine', '%'], spellPct: ['D. magia', '%'], projPct: ['D. proiett.', '%'], aoe: ['Area', '%'],
  addPhys: ['Fisico'], addFire: ['Fuoco'], addCold: ['Gelo'], addLight: ['Fulmine'], leech: ['Vita rub.', '%'], rarity: ['Rarità', '%'], lifeOnKill: ['Vita/ucc.'],
};

const UNIQUES = [
  { n: 'Il Primo Colpo', slot: 'sword', base: 2, mods: { physPct: 90, addFire: 9, atkSpeed: -8, aoe: 20 }, flavor: '"Gorran non colpiva mai due volte."' },
  { n: 'Lingua di Cenere', slot: 'staff', base: 0, mods: { firePct: 60, castSpeed: 14, addFire: 10, fireRes: 30 }, flavor: '"Parla, e il mondo si annerisce."' },
  { n: 'Vento Muto', slot: 'bow', base: 1, mods: { physPct: 55, atkSpeed: 18, projPct: 30, moveSpeed: 8 }, flavor: '"La freccia arriva prima del suono."' },
  { n: 'Passi del Fuggiasco', slot: 'boots', base: 1, mods: { moveSpeed: 30, evasionPct: 35, life: 25 }, flavor: '"Non guardarti indietro."' },
  { n: 'Corona del Re Annegato', slot: 'helmet', base: 2, mods: { es: 30, coldPct: 35, manaRegen: 50, coldRes: 30 }, flavor: '"Regna ancora, sotto il fango."' },
  { n: 'Cuore di Fornace', slot: 'chest', base: 0, mods: { armour: 60, life: 55, lifeRegen: 6, fireRes: 35 }, flavor: '"Batte ancora."' },
  { n: 'Occhio della Guglia', slot: 'amulet', base: 2, mods: { dmgPct: 30, crit: 40, critMulti: 25, rarity: 20 }, flavor: '"Vaelith vede attraverso di esso."' },
  { n: 'Vincolo del Vuoto', slot: 'ring', base: 0, mods: { leech: 2, lightPct: 25, dmgPct: 15, lightRes: 25 }, flavor: '"Ciò che prende, lo restituisce."' },
];

// ---- Mostri ----
// threat: how tall a creature stands beside the hero, and so how dangerous it is. 'small' is shorter than
// the hero and harmless alone, 'even' is as tall as he is, 'big' towers over him: never two of these in a room.
// size: how large its picture is drawn (1 = as in beasts.js and natives.js). See fillRoom in world.js.
const THREATS = { small: 'Non pericoloso', even: 'Normale', big: 'Pericoloso' };
const MONSTERS = {
  raider:  { name: 'Razziatore', threat: 'even', size: 0.66, hp: 26, dmg: 7, spd: 2.7, r: .33, color: '#b5654a', h: 21, ai: 'melee', range: 1.1, wind: .45 },
  skitter: { name: 'Zampettante', threat: 'small', size: 0.74, hp: 13, dmg: 4, spd: 4.1, r: .26, color: '#8a9a4a', h: 15, ai: 'melee', range: .9, wind: .3 },
  archer:  { name: 'Arciere d\'Ossa', threat: 'even', size: 0.66, hp: 19, dmg: 7, spd: 2.3, r: .3, color: '#d8d2bd', h: 21, ai: 'ranged', range: 8, wind: .6, pspd: 8, elem: 'phys' },
  cultist: { name: 'Cultista', threat: 'even', size: 0.6, hp: 23, dmg: 9, spd: 2.1, r: .32, color: '#8d4fb5', h: 23, ai: 'ranged', range: 7, wind: .8, pspd: 6, elem: 'fire' },
  brute:   { name: 'Bruto', threat: 'big', size: 1, hp: 90, dmg: 18, spd: 1.8, r: .65, color: '#7d5b46', h: 48, ai: 'slam', range: 1.9, wind: 1 },
  bloat:   { name: 'Gonfio', threat: 'even', size: 0.64, hp: 22, dmg: 16, spd: 3, r: .36, color: '#9fbf3f', h: 19, ai: 'bomb', range: 1.3, wind: .65, elem: 'fire' },
  hound:   { name: 'Segugio', threat: 'small', size: 0.6, hp: 16, dmg: 6, spd: 3.1, r: .3, color: '#5f6f8f', h: 16, ai: 'lunge', range: 5, wind: .5 },
  // the folk of the old tales (drawn in fantasy.js). leap: how long its jump lasts, in seconds
  slime:   { name: 'Slime', threat: 'small', size: 1, hp: 16, dmg: 5, spd: 1.9, r: .3, color: '#4cb896', h: 15, ai: 'lunge', range: 2.6, leap: .26, wind: .6 },
  goblin:   { name: 'Goblin', threat: 'small', size: 1, hp: 14, dmg: 5, spd: 3.5, r: .28, color: '#8aa844', h: 17, ai: 'melee', range: 1, wind: .35 },
  spider:   { name: 'Ragno gigante', threat: 'small', size: 1, hp: 15, dmg: 5, spd: 2.8, r: .36, color: '#a6bcd4', h: 16, ai: 'ranged', range: 5.5, wind: .55, pspd: 7, elem: 'phys', web: 1.4 }, // web: seconds spent slowed by its thread
  imp:      { name: 'Diavoletto', threat: 'small', size: 0.88, hp: 12, dmg: 6, spd: 3.6, r: .26, color: '#cc4428', h: 18, ai: 'ranged', range: 5, wind: .5, pspd: 6.5, elem: 'fire' },
  skeleton: { name: 'Scheletro', threat: 'even', size: 0.78, hp: 27, dmg: 8, spd: 2.5, r: .32, color: '#d2c6a0', h: 23, ai: 'melee', range: 1.2, wind: .5 },
  zombie:   { name: 'Zombie', threat: 'even', size: 0.84, hp: 36, dmg: 9, spd: 1.5, r: .34, color: '#829878', h: 22, ai: 'melee', range: 1.15, wind: .7 },
  mimic:    { name: 'Mimic', threat: 'even', size: 0.86, hp: 90, dmg: 18, spd: 2.6, r: .38, color: '#bc9238', h: 21, ai: 'lunge', range: 2.8, leap: .3, wind: .45 }, // one a floor at most, sitting still as a chest until it is opened
  spectre:  { name: 'Spettro', threat: 'even', size: 0.72, hp: 22, dmg: 8, spd: 2.4, r: .32, color: '#8ff0e0', h: 25, ai: 'lunge', range: 4.5, leap: .5, wind: .7, elem: 'cold', clear: .78 }, // clear: how much of it is there
  werewolf: { name: 'Lupo mannaro', threat: 'big', size: 1, hp: 74, dmg: 15, spd: 3.2, r: .55, color: '#a08a70', h: 35, ai: 'lunge', range: 5, leap: .46, wind: .6 },
  orc:      { name: 'Orco', threat: 'big', size: 1, hp: 96, dmg: 18, spd: 2, r: .6, color: '#6e8670', h: 38, ai: 'slam', range: 2, wind: .9 },
  golem:    { name: 'Golem', threat: 'big', size: 1, hp: 118, dmg: 19, spd: 1.4, r: .64, color: '#9a62f0', h: 39, ai: 'slam', range: 2, wind: 1.1 },
  // at home in one biome only (drawn in natives.js)
  bramble: { name: 'Rovo', threat: 'even', size: 0.55, hp: 28, dmg: 7, spd: 2.3, r: .34, color: '#5c8a4a', h: 23, ai: 'melee', range: 1.4, wind: .55 },
  cinder:  { name: 'Forgiato', threat: 'big', size: 1, hp: 82, dmg: 16, spd: 2.1, r: .56, color: '#e0702a', h: 42, ai: 'melee', range: 1.35, wind: .65 },
  rime:    { name: 'Pellegrino del Gelo', threat: 'even', size: 0.55, hp: 24, dmg: 8, spd: 2, r: .32, color: '#8fdcff', h: 23, ai: 'ranged', range: 7, wind: .8, pspd: 6.5, elem: 'cold' },
  warden:  { name: 'Carceriere', threat: 'big', size: 1, hp: 78, dmg: 16, spd: 2.5, r: .56, color: '#a03c30', h: 44, ai: 'melee', range: 1.7, wind: .6 },
  salamander: { name: 'Salamandra', threat: 'small', size: 0.56, hp: 16, dmg: 6, spd: 3.2, r: .32, color: '#ff7a24', h: 16, ai: 'lunge', range: 5, wind: .5, elem: 'fire' },
  harpy:   { name: 'Arpia', threat: 'even', size: 0.55, hp: 21, dmg: 8, spd: 3, r: .34, color: '#9cb8dc', h: 24, ai: 'ranged', range: 7.5, wind: .65, pspd: 8, elem: 'light' },
};
// What each kind of monster can leave behind: it fits what it is. Bows come only from archers,
// harpies and brambles, staves only from cultists and pilgrims. Guardians, chests and the merchant have no such limit.
const MONSTER_LOOT = {
  raider: ['sword', 'helmet', 'chest', 'belt'],
  skitter: ['gloves', 'boots', 'ring'],
  archer: ['bow', 'gloves', 'boots'],
  cultist: ['staff', 'amulet', 'ring'],
  brute: ['sword', 'chest', 'helmet', 'belt'],
  bloat: ['amulet', 'belt', 'chest'],
  hound: ['boots', 'gloves', 'belt'],
  slime: ['ring', 'amulet', 'belt'],
  goblin: ['sword', 'ring', 'gloves'],
  spider: ['gloves', 'belt', 'boots'],
  imp: ['staff', 'ring', 'amulet'],
  skeleton: ['sword', 'helmet', 'chest'],
  zombie: ['boots', 'chest', 'belt'],
  mimic: ['ring', 'amulet', 'helmet', 'gloves'],
  spectre: ['staff', 'amulet', 'ring'],
  werewolf: ['gloves', 'boots', 'belt', 'chest'],
  orc: ['sword', 'helmet', 'chest', 'belt'],
  golem: ['staff', 'chest', 'amulet', 'helmet'],
  bramble: ['bow', 'gloves', 'belt'],
  cinder: ['sword', 'helmet', 'chest', 'gloves'],
  rime: ['staff', 'amulet', 'boots'],
  warden: ['sword', 'belt', 'gloves'],
  salamander: ['ring', 'boots', 'amulet'],
  harpy: ['bow', 'ring', 'amulet'],
};
const RARE_MODS = {
  fast: { n: 'Veloce' }, armored: { n: 'Corazzato' }, burning: { n: 'Ardente' }, freezing: { n: 'Gelido' },
  shocking: { n: 'Folgorante' }, regen: { n: 'Rigenerante' }, volatile: { n: 'Instabile' }, mighty: { n: 'Possente' },
};

// One theme per boss: the floors leading to a boss share its look and monsters.
// bg = backdrop, deco = floor pattern, air = drifting particles.
// The first of `mobs` lives only there and is met twice as often as the others of its size; the others
// are shared. Every place has at least one creature of each threat.
const THEMES = {
  camp: { name: 'Accampamento', floor: ['#27351f', '#2c3b23'], wild: ['#131f14', '#162417'], deco: 'grass', mark: '#52703a', bg: ['#0a1e26', '#04090f'], air: { color: '#e8f08a', dy: -4, n: 22 }, night: false },
  forge:  { name: 'Fucina Sepolta', deep: true, mobs: ['cinder', 'goblin', 'salamander', 'raider', 'mimic'],
    bg: ['#1c0f08', '#070403'], floor: ['#33291f', '#3a2e22'], wall: ['#7a5638', '#4f3826', '#3f2c1e'], deco: 'bricks', mark: '#1d160f', air: { color: '#ff9a3c', dy: -18, n: 26 } },
  swamp:  { name: 'Palude Livida', deep: true, mobs: ['bloat', 'slime', 'skitter', 'zombie', 'brute'],
    bg: ['#10210f', '#040804'], floor: ['#20301f', '#263823'], wall: ['#4c6b3c', '#31482a', '#27391f'], deco: 'puddles', mark: '#4c6e22', air: { color: '#bfe36a', dy: -7, n: 22 } },
  void:   { name: 'Guglia del Vuoto', deep: true, mobs: ['cultist', 'spectre', 'spider', 'mimic', 'golem'],
    bg: ['#1a0d33', '#05030c'], floor: ['#241f3d', '#2b2447'], wall: ['#6a55a8', '#463878', '#382c62'], deco: 'runes', mark: '#8f6cff', air: { color: '#cbb6ff', dy: 0, n: 40 } },
  bones:  { name: 'Ossario del Re', deep: true, mobs: ['archer', 'skeleton', 'hound', 'skitter', 'werewolf'],
    bg: ['#1d1a12', '#080704'], floor: ['#4a4436', '#524b3c'], wall: ['#b3a98c', '#7d745c', '#665e4a'], deco: 'bones', mark: '#d8d0b4', air: { color: '#cfc6a8', dy: 5, n: 18 } },
  ice:    { name: 'Abisso di Ghiaccio', deep: true, mobs: ['rime', 'spider', 'hound', 'zombie', 'brute'],
    bg: ['#123248', '#050d16'], floor: ['#4d7289', '#57809a'], wall: ['#c4ecff', '#79b4d6', '#5c94b8'], deco: 'cracks', mark: '#d9f4ff', air: { color: '#ffffff', dy: 26, n: 60 } },
  blood:  { name: 'Gabbie', deep: true, mobs: ['warden', 'hound', 'raider', 'spectre', 'werewolf'],
    bg: ['#2a0808', '#0a0202'], floor: ['#3b2224', '#432628'], wall: ['#8c3a34', '#5e2522', '#4a1c1a'], deco: 'stains', mark: '#7d1410', air: { color: '#d0453a', dy: 40, n: 14 } },
  lava:   { name: 'Cuore del Vulcano', deep: true, mobs: ['orc', 'salamander', 'imp', 'cultist', 'raider'],
    bg: ['#3a1202', '#100300'], floor: ['#241512', '#2b1915'], wall: ['#5a2a1c', '#3a1a12', '#2c130d'], deco: 'lava', mark: '#ff6a14', air: { color: '#ffb12a', dy: -34, n: 40 } },
  storm:  { name: 'Vetta della Tempesta', deep: true, mobs: ['harpy', 'skitter', 'spider', 'spectre', 'golem'],
    bg: ['#1b2440', '#06080f'], floor: ['#333c55', '#3b4561'], wall: ['#8793b5', '#59648a', '#465073'], deco: 'bolts', mark: '#ffe95c', air: { color: '#a9c4ff', dy: 260, n: 70, rain: true } },
};

// `shape` picks the silhouette drawn in render.js, `elem` the damage of projectiles and areas.
const BOSSES = {
  gorran: { name: 'Gorran, il Fabbro Sepolto', theme: 'forge', shape: 'hammer', elem: 'fire', hp: 620, dmg: 17, spd: 2.1, r: 1, h: 74, color: '#c2602e', moves: ['slam', 'charge', 'ring'] },
  wormmother: { name: 'La Madre dei Vermi', theme: 'swamp', shape: 'worm', elem: 'chaos', hp: 780, dmg: 16, spd: 1.6, r: 1.15, h: 68, color: '#8fae3c', moves: ['pools', 'spawn', 'spiral'] },
  vaelith: { name: 'Vaelith, Araldo del Vuoto', theme: 'void', shape: 'halo', elem: 'chaos', hp: 700, dmg: 18, spd: 2.5, r: .9, h: 80, color: '#9a5cff', moves: ['meteors', 'blink', 'spiral'] },
  ossan: { name: 'Ossan, il Re d\'Ossa', theme: 'bones', shape: 'crown', elem: 'phys', hp: 660, dmg: 16, spd: 2, r: .95, h: 82, color: '#ded6bd', moves: ['cross', 'volley', 'spawn'] },
  brina: { name: 'Brina, la Vedova di Ghiaccio', theme: 'ice', shape: 'spikes', elem: 'cold', hp: 600, dmg: 16, spd: 2.3, r: .85, h: 72, color: '#8fdcff', moves: ['nova', 'volley', 'cross'] },
  karg: { name: 'Karg, il Macellaio', theme: 'blood', shape: 'horns', elem: 'phys', hp: 760, dmg: 19, spd: 2.7, r: 1.1, h: 70, color: '#b33a3a', moves: ['leap', 'charge', 'slam'] },
  ignar: { name: 'Ignar, il Cuore Ardente', theme: 'lava', shape: 'flame', elem: 'fire', hp: 640, dmg: 17, spd: 1.9, r: 1, h: 66, color: '#ff8a2a', moves: ['nova', 'meteors', 'ring'] },
  stormeye: { name: 'L\'Occhio della Tempesta', theme: 'storm', shape: 'eye', elem: 'light', hp: 580, dmg: 16, spd: 2.6, r: .9, h: 64, color: '#ffe95c', moves: ['spiral', 'blink', 'volley'] },
};

for (const id in BOSSES) BOSSES[id].id = id;

const MOB_NOTES = {
  raider: 'predone con la scure', skitter: 'veloce, arriva in branco', archer: 'tira da lontano', cultist: 'scaglia fiamme',
  bramble: 'graffia da un passo più in là', cinder: 'lento e duro, mazza rovente', rime: 'scaglia ghiaccio', warden: 'catena e uncino', salamander: 'balza in fiamme', harpy: 'scaglia fulmini in volo',
  brute: 'lento, colpisce forte', bloat: 'si gonfia ed esplode', hound: 'balza sulla preda',
};
