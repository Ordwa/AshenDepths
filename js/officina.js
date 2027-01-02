'use strict';
// The Officina: a page of its own (officina.html) where every number of the game can be edited
// while playing. This side lists what can be edited and applies what the page writes.
const OFFICINA_KEY = 'ashenDepths.officina', OFFICINA_LIST = OFFICINA_KEY + '.catalog';
const OFFICINA_ROOTS = { RULES, SKILLS, BASES, AFFIXES, TIERS, UNIQUES, BAGS, BASE_STATS, MONSTERS, BOSSES, SUPPLIES, TOOLS, RECIPES, MOB_RESOURCE_CHANCE, QUESTS, QUEST_MORE, REWARD_TIERS, SIDE_QUEST, BAG_QUESTS, GOBLIN, ACHIEVEMENTS };
const tuneAt = path => { const keys = path.split('.'), last = keys.pop(); let o = OFFICINA_ROOTS[keys[0]]; for (const k of keys.slice(1)) o = o && o[k]; return o ? [o, last] : null; };
const tuneGet = path => { const at = tuneAt(path); return at ? at[0][at[1]] : undefined; };

// ---------- The list of what can be edited ----------
// A label ending in % is a share, shown as a percentage; one starting with ~ is a random range.
const LABELS = {
  hero: { speed: 'Velocità di cammino', run: 'Corsa: velocità ×', runHarm: 'Corsa: danno subito ×', rollSpeed: 'Schivata: velocità', rollWait: 'Schivata: ricarica (s)',
    rollSafe: 'Schivata: invulnerabile (s)', spread: '~Variazione casuale del danno %', critChance: 'Probabilità critica di base %', critMult: 'Danno critico ×',
    spellBase: 'Danno base degli incantesimi', bareHands: 'Danno a mani nude', lifeRegen: 'Vita al secondo', lifeRegenShare: 'Vita al secondo, quota del massimo %', manaRegen: 'Mana al secondo',
    manaRegenShare: 'Mana al secondo, quota del massimo %', sitLife: 'Al falò: vita al secondo %', sitMana: 'Al falò: mana al secondo %', igniteChance: 'Probabilità di incendiare %',
    igniteShare: 'Danno dell\'incendio al secondo %', shockChance: 'Probabilità di folgorare %', shockMore: 'Nemico folgorato: danno ×', chillSlow: 'Infreddolito: velocità ×',
    cryTime: 'Grido di Guerra: durata (s)', cryDamage: 'Grido di Guerra: danno ×', cryArmour: 'Grido di Guerra: armatura +%', masteryKills: 'Maestria: uccisioni necessarie',
    masteryBonus: 'Maestria: danno in più %', god: 'God Mode: danno ×' },
  foes: { growth: 'Crescita per piano × (oggetti e nemici)', hpGrowth: 'Vita in più per piano %', damage: 'Danno di tutti i nemici ×', easyUntil: 'Piani facili: fino al piano',
      easyHp: 'Piano 1: vita dei nemici ×', easyDamage: 'Piano 1: danno dei nemici ×', magicHp: 'Mostro blu: vita ×', rareHp: 'Mostro giallo: vita ×', rareDamage: 'Mostro giallo: danno ×',
      partyHp: 'Per ogni compagno: vita in più %', partyDamage: 'Per ogni compagno: danno in più %', fast: 'Veloce: velocità ×', mighty: 'Possente: danno ×', armored: 'Corazzato: danno ricevuto ×',
      regen: 'Rigenerante: vita al secondo %', volatile: 'Instabile: danno dell\'esplosione ×', sight: 'Distanza a cui ti notano', bossSight: 'Distanza a cui ti nota un guardiano' },
  boss: { wait: '~Pausa tra le mosse (s)', rage: 'Furia: sotto questa vita %', rageHaste: 'Furia: ritmo ×', closeMelee: 'Da vicino: probabilità del colpo in mischia %',
      melee: 'Colpo in mischia: danno ×', charge: 'Carica: danno ×', slam: 'Schianto: danno ×', ring: 'Anello di proiettili: danno ×', spiral: 'Spirale: danno ×', pools: 'Pozze: danno ×',
      meteor: 'Meteora su di te: danno ×', meteors: 'Meteore intorno: danno ×', cross: 'Croce: danno ×', volley: 'Raffica: danno ×', nova: 'Nova: danno ×', leap: 'Balzo: danno ×',
      blink: 'Teletrasporto: danno ×' },
  packs: { rareChance: 'Gruppo con mostro giallo %', rareDeeper: '…in più per ogni piano %', magicChance: 'Gruppo blu %', budget: 'Budget di una stanza al piano 1',
      budgetDeeper: '…in più per ogni piano', budgetMax: 'Budget massimo', bigFrom: 'Pericolosi: dal piano', bigChance: 'Stanza con un pericoloso: all\'inizio %',
      bigDeeper: '…in più per ogni piano %', bigMax: '…al massimo %', evenChance: 'Normali invece di non pericolosi: piano 1 %', evenDeeper: '…in più per ogni piano %', evenMax: '…al massimo %',
      crowd: 'Mostri per stanza, al massimo', evenCrowd: '…di cui normali, al massimo', sanctuary: 'Probabilità di un santuario %', nodes: 'Risorse per piano', nodeHits: 'Colpi per raccogliere' },
  loot: { goldChance: 'Probabilità di monete %', gold: '~Monete a terra', goldGrowth: 'Monete in più per piano %', goldRare: 'Monete da mostro giallo e forziere ×',
      goldBoss: 'Monete da guardiano ×', ownWeapon: 'Arma trovata uguale alla tua %', active: 'Oggetto con abilità %', uniquePower: 'Forza degli oggetti unici %',
      relicChance: 'Cimelio dal guardiano %', relicFrom: 'Cimeli dal piano' },
  supply: { normal: 'Consumabile: mostro comune %', big: 'Consumabile: mostro pericoloso %', magic: 'Consumabile: mostro blu %', rare: 'Consumabile: mostro giallo %' },
  item: { normal: 'Oggetto: mostro comune %', big: 'Oggetto: mostro pericoloso %', magic: 'Oggetto: mostro blu %', rare: 'Oggetto: mostro giallo %' },
  boost: { magic: 'Fortuna sulla rarità: mostro blu (+%)', chest: 'Fortuna sulla rarità: forziere (+%)', rare: 'Fortuna sulla rarità: mostro giallo (+%)', boss: 'Fortuna sulla rarità: guardiano (+%)' },
  debuff: { forge: 'Calura: recupero del mana ×', swamp: 'Miasma: vita persa al secondo %', void: 'Vuoto: mana massimo ×', bones: 'Maledizione: danno inflitto ×', ice: 'Gelo: velocità ×', blood: 'Emorragia: cure ×', lava: 'Arsura: danno subito ×', storm: 'Elettricità: ricarica della schivata ×' },
  relic: { gorranPool: 'Guanti di Gorran: pozza, quota del colpo %', stormeyeBolt: 'Stivali della Tempesta: fulmine, quota del colpo %', ossanHeal: 'Corona d\'Ossa: vita e mana per uccisione %',
      wormmotherBurst: 'Cintura della Madre: scoppio, quota del colpo %', kargBelow: 'Uncino di Karg: sotto questa vita %', kargMore: 'Uncino di Karg: danno ×',
      ignarCost: 'Cuore Ardente: costo del secondario ×', vaelithRoll: 'Amuleto del Vuoto: schivata ×' },
  skill: { mult: 'Danno ×', cost: 'Mana', cd: 'Ricarica (s)', time: 'Durata del colpo (s)', radius: 'Raggio', speed: 'Velocità del proiettile', count: 'Proiettili', chains: 'Rimbalzi', stun: 'Stordimento ×', freeze: 'Gelo ×', hold: 'Congela per (s)' },
  base: { dmg: '~Danno', aps: 'Colpi al secondo' },
  foe: { hp: 'Vita', dmg: 'Danno', spd: 'Velocità', range: 'Portata', wind: 'Preavviso del colpo (s)', pspd: 'Velocità del proiettile' },
  supplyOne: { life: 'Vita', mana: 'Mana', cd: 'Ricarica (s)', price: 'Prezzo', weight: 'Frequenza a terra (peso)' },
};
const statName = s => (STAT_TEXT[s] || s).replace(/\+?#%? ?/, '').replace(/^./, c => c.toUpperCase()) + (/%/.test(STAT_TEXT[s] || '') ? ' (%)' : '');
function officinaCatalog() {
  const num = v => typeof v === 'number' && Number.isFinite(v);
  // one line for a value, or for the two ends of a range
  const row = (path, label, o = {}) => {
    const pct = / %$/.test(label), v = tuneGet(path), name = label.replace(/^~/, '').replace(/ %$/, '');
    const ends = Array.isArray(v) ? ['.0', '.1'] : [''];
    return { label: name, pct, range: ends.length > 1 && (o.names || ['da', 'a']), type: typeof v === 'string' ? 'text' : typeof v === 'boolean' ? 'bool' : 'num', ...o, cells: ends.map(e => ({ path: path + e, def: TUNED.def[path + e] ?? tuneGet(path + e) })) };
  };
  const all = (path, labels) => { const o = tuneGet(path) || OFFICINA_ROOTS[path]; return Object.keys(labels).filter(k => num(o[k]) || (Array.isArray(o[k]) && o[k].every(num))).map(k => row(`${path}.${k}`, labels[k])); };
  const imp = path => { const o = tuneGet(path + '.imp'); return o ? Object.keys(o).map(s => row(`${path}.imp.${s}`, statName(s))) : []; };
  const S = (title, rows, note) => ({ title, rows, note });
  const KIND = { kill: 'elimina creature', rare: 'elimina mostri gialli', boss: 'abbatti guardiani', floor: 'raggiungi il piano', chest: 'apri forzieri', pray: 'prega nei santuari' };
  const LONG = { beaten: 'guardiani diversi sconfitti', deep: 'guardiani del profondo sconfitti', biomes: 'biomi visitati', floor: 'piano raggiunto', kills: 'creature eliminate' };
  const GEAR = { '': 'nessuno', normal: 'comune', magic: 'non comune', rare: 'raro' }, GOODS = { '': 'nessuno', ...Object.fromEntries(Object.entries(SUPPLIES).map(([k, s]) => [k, s.name])) };
  const words = path => [row(path + '.title', 'Titolo'), row(path + '.text', 'Testo', { long: true })];
  return [
    { tab: 'Armi e attacchi', sections: [
      ...['warrior', 'sorcerer', 'ranger'].flatMap(c => CLASSES[c].skills.map((id, i) => S(`${SKILLS[id].name}${i ? '' : ' (attacco base)'} · ${SLOT_NAMES[CLASSES[c].weapon]}`, all('SKILLS.' + id, LABELS.skill)))),
      S('Pugno', all('SKILLS.punch', LABELS.skill)),
      ...WPN.flatMap(k => BASES[k].map((b, i) => S(`${b.n} · arma`, [...all(`BASES.${k}.${i}`, LABELS.base), ...imp(`BASES.${k}.${i}`)], 'Vale anche per le armi che hai già.'))),
      ...Object.keys(SKILLS).filter(id => SKILLS[id].relic).map(id => S(`${SKILLS[id].name} · cimelio`, all('SKILLS.' + id, LABELS.skill))),
    ] },
    { tab: 'Eroe', sections: [
      S('Statistiche di partenza', all('BASE_STATS', { life: 'Vita', mana: 'Mana', str: 'Forza', dex: 'Destrezza', int: 'Intelligenza' })),
      S('Movimento e combattimento', all('RULES.hero', LABELS.hero)), S('Malus dei biomi', all('RULES.debuff', LABELS.debuff), 'Dal terzo guardiano in poi, finché non preghi.'),
    ] },
    { tab: 'Oggetti', sections: [
      S('Bonus casuali', AFFIXES.flatMap((a, i) => [{ ...row(`AFFIXES.${i}.min`, statName(a.s)), range: ['da', 'a', 'per livello ×'],
              cells: ['min', 'max', 'scale'].map(k => ({ path: `AFFIXES.${i}.${k}`, def: TUNED.def[`AFFIXES.${i}.${k}`] })) }]), 'Valgono per gli oggetti trovati da adesso in poi.'),
      S('Rarità', TIERS.flatMap((t, i) => [...(i ? [row(`TIERS.${i}.chance`, `${t.label}: probabilità %`), row(`TIERS.${i}.from`, `${t.label}: dal piano`)] : []), row(`TIERS.${i}.mods`, `~${t.label}: numero di bonus`), row(`TIERS.${i}.price`, `${t.label}: prezzo di vendita`)])),
      ...Object.keys(BASES).filter(k => !WPN.includes(k) && k !== 'bag').map(k => S(SLOT_NAMES[k], BASES[k].flatMap((b, i) => Object.keys(b.imp || {}).map(s => row(`BASES.${k}.${i}.imp.${s}`, `${b.n}: ${statName(s).toLowerCase()}`))))),
      S('Oggetti unici', UNIQUES.flatMap((u, i) => Object.keys(u.mods).map(s => row(`UNIQUES.${i}.mods.${s}`, `${u.n}: ${statName(s).toLowerCase()}`))), 'Il valore scritto qui viene poi moltiplicato per "Forza degli oggetti unici" (Bottino).'),
      S('Cimeli dei guardiani', all('RULES.relic', LABELS.relic)), S('Borse', BAGS.map((b, i) => row(`BAGS.${i}.size`, `${b.n}: posti`))),
    ] },
    { tab: 'Nemici', sections: [S('Regole comuni', all('RULES.foes', LABELS.foes)),
          S('Gruppi e piani', all('RULES.packs', LABELS.packs), 'Le quantità valgono per i piani generati da adesso in poi.'),
          S('Costo nel budget', all('RULES.packs.cost', { small: 'Non pericoloso', even: 'Normale', big: 'Pericoloso' })),
          ...Object.keys(MONSTERS).map(k => S(`${MONSTERS[k].name} (${THREATS[MONSTERS[k].threat].toLowerCase()})`, all('MONSTERS.' + k, LABELS.foe)))] },
    { tab: 'Guardiani', sections: [S('Mosse', all('RULES.boss', LABELS.boss)), ...Object.keys(BOSSES).map(k => S(BOSSES[k].name, all('BOSSES.' + k, LABELS.foe)))] },
    { tab: 'Bottino e negozio', sections: [
      S('Cosa lasciano i nemici', [...all('RULES.loot', LABELS.loot), ...all('RULES.loot.supply', LABELS.supply), ...all('RULES.loot.item', LABELS.item),
          ...all('RULES.loot.boost', LABELS.boost), ...all('MOB_RESOURCE_CHANCE', { normal: 'Risorsa: mostro comune %', magic: 'Risorsa: mostro blu %', rare: 'Risorsa: mostro giallo %',
              big: 'Risorsa: pericoloso comune %', bigMagic: 'Risorsa: pericoloso blu %' })]),
      S('Prezzi di Miriel', [row('RULES.shop.weapon', 'Arma misteriosa', { names: ['fisso', 'per piano'] }), row('RULES.shop.armour', 'Armatura misteriosa', { names: ['fisso', 'per piano'] }),
            row('RULES.shop.jewel', 'Gioiello misterioso', { names: ['fisso', 'per piano'] }), row('RULES.shop.mysteryRare', 'Oggetto misterioso raro %'),
            row('RULES.shop.pay', 'Vendita: quota pagata su tutto %'), row('RULES.shop.sellGrowth', 'Vendita: valore in più per livello %'), row('RULES.shop.resource', 'Vendita: una risorsa'),
            row('RULES.shop.supply', 'Vendita: consumabili, quota del prezzo %'), ...Object.keys(TOOLS).map(k => row(`TOOLS.${k}.price`, TOOLS[k].name))]),
      ...Object.keys(SUPPLIES).filter(k => !SUPPLIES[k].material).map(k => S(SUPPLIES[k].name, all('SUPPLIES.' + k, LABELS.supplyOne))),
      S('Workbench', RECIPES.flatMap(([id, cost], i) => Object.keys(cost).map(k => row(`RECIPES.${i}.1.${k}`, `${SUPPLIES[id].name}: ${SUPPLIES[k].name.toLowerCase()}`)))),
    ] },
    { tab: 'Missioni', sections: [
      ...QUESTS.map((q, i) => S(`Miriel ${i + 1} · ${TUNED.def[`QUESTS.${i}.title`]}`, [row(`QUESTS.${i}.kind`, 'Obiettivo', { type: 'pick', opts: KIND }), row(`QUESTS.${i}.n`, 'Quanto'), ...words('QUESTS.' + i),
        row(`QUESTS.${i}.prize.fixed`, 'Ricompensa decisa qui (altrimenti casuale)'), row(`QUESTS.${i}.prize.coins`, '~Monete'),
          row(`QUESTS.${i}.prize.gear`, 'Oggetto', { type: 'pick', opts: GEAR }), row(`QUESTS.${i}.prize.supply`, 'Consumabile o risorsa', { type: 'pick', opts: GOODS }),
          row(`QUESTS.${i}.prize.supplyN`, 'Quantità'), row(`QUESTS.${i}.prize.stash`, 'Posti in più nel deposito'), row(`QUESTS.${i}.prize.pouch`, 'Sacchetta')])),
      S('Incarichi infiniti di Miriel', Object.keys(QUEST_MORE).map(k => row('QUEST_MORE.' + k, KIND[k], { names: ['base', 'in più ogni giro'] })), 'Dopo l\'ultimo incarico scritto.'),
      ...REWARD_TIERS.map((t, i) => S(`Ricompense casuali ${i + 1}`, [row(`REWARD_TIERS.${i}.from`, 'Dall\'incarico (il primo è 0)'), row(`REWARD_TIERS.${i}.coins`, '~Monete'),
              row(`REWARD_TIERS.${i}.gear`, 'Oggetto', { type: 'pick', opts: GEAR }), row(`REWARD_TIERS.${i}.both`, 'Monete più un altro premio %'),
              row(`REWARD_TIERS.${i}.rare`, 'L\'oggetto è raro %')])),
      S('Falegname · ' + TUNED.def['SIDE_QUEST.title'], [row('SIDE_QUEST.n', 'Alberi da abbattere'), ...words('SIDE_QUEST'), row('SIDE_QUEST.coins', 'Monete oltre al Workbench')]),
      ...Object.keys(BAG_QUESTS).map(k => S(`Borse ${k} · ${TUNED.def[`BAG_QUESTS.${k}.title`]}`,
              [row(`BAG_QUESTS.${k}.kind`, 'Obiettivo', { type: 'pick', opts: LONG }), row(`BAG_QUESTS.${k}.n`, 'Quanto'), ...words('BAG_QUESTS.' + k),
              row(`BAG_QUESTS.${k}.coins`, 'Monete oltre alla borsa'), row(`BAGS.${k}.size`, 'Posti della borsa in premio')])),
      S('Goblin mercante', [row('GOBLIN.chance', 'Probabilità per piano %'), row('GOBLIN.gold', 'Monete'), ...words('GOBLIN')]),
      ...ACHIEVEMENTS.map((a, i) => S(`Traguardo · ${TUNED.def[`ACHIEVEMENTS.${i}.1`]}`, [row(`ACHIEVEMENTS.${i}.3`, 'Quanto'), row(`ACHIEVEMENTS.${i}.1`, 'Titolo'), row(`ACHIEVEMENTS.${i}.2`, 'Testo', { long: true })])),
    ] },
  ];
}
const SLOT_NAMES = { sword: 'spada', staff: 'bastone', bow: 'arco', helmet: 'Elmi', chest: 'Corazze', gloves: 'Guanti', boots: 'Stivali', amulet: 'Amuleti', ring: 'Anelli', belt: 'Cinture' };

// ---------- Applying ----------
// the value each thing was born with, and what the page has changed
const TUNED = { def: {}, now: {} };
(function remember(o, path, deep) {
  for (const k in o) { const v = o[k], at = path ? `${path}.${k}` : k; if (v && typeof v === 'object' && deep < 6) remember(v, at, deep + 1); else if (['number', 'string', 'boolean'].includes(typeof v)) TUNED.def[at] = v; }
})(OFFICINA_ROOTS, '', 0);
const officinaCount = () => Object.keys(TUNED.now).length;
function readOfficina() {
  let asked = {};
  try { asked = JSON.parse(localStorage.getItem(OFFICINA_KEY) || '{}') || {}; } catch (e) { /* nothing readable: the game as it was born */ }
  // only what exists, and only of the same kind it was
  return Object.fromEntries(Object.entries(asked).filter(([k, v]) => k in TUNED.def && typeof v === typeof TUNED.def[k] && (typeof v !== 'number' || Number.isFinite(v))));
}
function applyOfficina(live) {
  const next = readOfficina(), changed = [...new Set([...Object.keys(TUNED.now), ...Object.keys(next)])].filter(k => TUNED.now[k] !== next[k]);
  for (const k of changed) { const at = tuneAt(k); if (at) at[0][at[1]] = k in next ? next[k] : TUNED.def[k]; }
  TUNED.now = next;
  // where a goal has changed and its words have not, the number in the words follows
  for (const k in TUNED.def) {
    const m = /^(QUESTS\.\d+|BAG_QUESTS\.\d+|SIDE_QUEST)\.(title|text)$|^(ACHIEVEMENTS\.\d+)\.[12]$/.exec(k); if (!m || k in next) continue;
    const goal = m[1] ? m[1] + '.n' : m[3] + '.3', was = TUNED.def[goal], now = tuneGet(goal), at = tuneAt(k);
    at[0][at[1]] = was === now ? TUNED.def[k] : TUNED.def[k].replace(new RegExp(`\\b${was}\\b`), now);
  }
  if (live && changed.length) afterOfficina(changed);
}
// weapons, and the built-in bonuses of what is worn, follow their base: they were never random
function rebaseItems(p) {
  const armour = Object.keys(TUNED.now).some(k => k.startsWith('BASES.')) || p.rebased;
  p.rebased = armour && Object.keys(TUNED.now).some(k => k.startsWith('BASES.'));
  for (const it of [...Object.values(p.equip), ...p.inv, ...(p.sold || []), ...(p.world?.stash || [])]) {
    const base = it && BASES[it.slot] && BASES[it.slot][it.baseIdx]; if (!base) continue;
    if (base.dmg) { const w = power(it.ilvl); it.dmg = base.dmg.map(v => Math.round(v * w)); it.aps = base.aps; }
    if (base.imp && (WPN.includes(it.slot) || armour)) { const k = 1 + (it.ilvl - 1) * .1; for (const s in base.imp) it.imp[s] = ['armour', 'evasion', 'es', 'life', 'addPhys'].includes(s) ? Math.round(base.imp[s] * k) : base.imp[s]; }
  }
}
function afterOfficina(changed) {
  const p = G.self, z = G.zone;
  if (!p || !p.world || G.mode === 'menu') return;
  const any = re => changed.some(k => re.test(k));
  if (any(/^BASES\.|^RULES\.foes\.growth/)) rebaseItems(p);
  // monsters already on the floor take the new numbers, as wounded as they were
  if (z && !NET.home) for (const m of z.mobs) { const left = m.hp / m.maxHp; Object.assign(m, mobNumbers(m.def, z.level, m.rank, m.mods)); m.hp = m.maxHp * left; }
  const q = p.quest;
  if (q) {
    if (any(new RegExp(`^QUESTS\\.${q.i}\\.prize`)) || (any(/^REWARD_TIERS/) && !questDef(q.i).prize?.fixed)) q.reward = rollReward(q.i);
    const n = questDef(q.i).n;
    if (q.state === 'active' && q.n >= n) { q.state = 'done'; q.n = n; } else if (q.state === 'done' && q.n < n) q.state = 'active';
  }
  offerSideQuest(p);
  if (G.p === p) refresh();
  updateHud(); save();
  if (openPanel && !document.querySelector('.sheet')) renderPanel();
}
function openOfficina() {
  localStorage.setItem(OFFICINA_LIST, JSON.stringify({ version: VERSION, tabs: officinaCatalog() }));
  if (!window.open('officina.html', 'officina')) log('Il browser ha bloccato la nuova scheda: consenti i popup per questo sito.', 'down');
}
applyOfficina(false);
window.addEventListener('storage', e => { if (e.key === OFFICINA_KEY) applyOfficina(true); });
// the page asks whether a game is listening
const officinaLine = window.BroadcastChannel ? new BroadcastChannel(OFFICINA_KEY) : null;
if (officinaLine) officinaLine.onmessage = e => {
  if (e.data === 'changed') applyOfficina(true);
  if (e.data === 'changed' || e.data === 'there?') officinaLine.postMessage({ here: true, name: G.p ? G.p.name : '', place: G.zone && G.p ? (G.zone.town ? 'accampamento' : `piano ${G.zone.idx + 1}`) : 'menu iniziale', count: officinaCount() });
};
