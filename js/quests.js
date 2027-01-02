'use strict';
// Merchant quests, biome debuffs and sanctuaries.

const DEBUFFS = {
  forge: { name: 'Calura', icon: glyph('heat'), desc: 'il mana torna a metà velocità' },
  swamp: { name: 'Miasma', icon: glyph('skull'), desc: 'la vita cala lentamente' },
  void: { name: 'Vuoto', icon: glyph('hollow'), desc: '-30% mana massimo' },
  bones: { name: 'Maledizione', icon: glyph('grave'), desc: '-20% danno inflitto' },
  ice: { name: 'Gelo', icon: glyph('snow'), desc: 'sei più lento' },
  blood: { name: 'Emorragia', icon: glyph('drop'), desc: 'le cure valgono meno' },
  lava: { name: 'Arsura', icon: glyph('flame'), desc: '+20% danno subito' },
  storm: { name: 'Elettricità statica', icon: glyph('bolt'), desc: 'la schivata si ricarica più piano' },
};
// The debuff on the character right now: a theme key, or null.
function debuff() {
  const z = G.zone, p = G.self;
  if (!z || !p || !p.world || z.town || z.idx === undefined || boon('talisman')) return null;
  return groupOf(z.idx) >= HARD_GROUP && !p.world.cleansed[groupOf(z.idx)] && DEBUFFS[z.themeKey] && !(p.wards?.[z.themeKey] > 0) ? z.themeKey : null; // the old wood harms nobody
}

// Praying heals completely and lifts the debuff for the rest of the biome. Once per statue.
function pray(statue) {
  const p = G.p, z = G.zone;
  statue.used = true;
  if (NET.home) netSend({ t: 'pray' }); // it counts for the host's world
  p.world.prayed[z.idx] = true;
  p.world.cleansed[groupOf(z.idx)] = true;
  refresh();
  p.life = p.stats.maxLife; p.mana = p.stats.maxMana; p.es = p.stats.maxEs; p.chill = 0;
  ring(statue.x, statue.y, 2.5, '#ffe9a0', .9); burst(p.x, p.y, '#ffe9a0', 30);
  sfx('fanfare');
  log('Il santuario ti risana e ti libera dai malanni di questo bioma.', 'up');
  questEvent('pray');
  save();
}

// ---------- Quests ----------
// kind: kill (any), type (one monster), rare, boss, floor (reach), chest, pray
const QUESTS = [
  { title: 'Primi passi', text: 'Là sotto si muove ancora qualcosa. Abbatti 6 creature e torna in piedi: non ti chiedo altro, per ora.', kind: 'kill', n: 6 },
  { title: 'La via è aperta', text: 'Le scale scendono più di quanto dicano le mappe. Raggiungi il piano 2 e dimmi se la pietra porta ancora incisioni.', kind: 'floor', n: 2 },
  { title: 'Ciò che fu lasciato', text: 'Chi fuggì da qui chiuse in fretta i propri averi. Apri 1 forziere: quello che trovi appartiene a chi ha il coraggio di scendere.', kind: 'chest', n: 1 },
  { title: 'Sgombrare la soglia', text: 'Nessuna strada è sicura finché le bestie la credono loro. Abbattine 25.', kind: 'kill', n: 25 },
  { title: 'Il primo trono', text: 'In fondo a ogni terra siede un guardiano che nessuno ha mai incoronato. Abbattine 1. So riconoscere un usurpatore.', kind: 'boss', n: 1 },
  { title: 'Occhi dorati', text: 'Alcune creature portano negli occhi una luce gialla. Da noi la chiamavano il marchio dei caduti. Dai riposo a 3 di loro.', kind: 'rare', n: 3 },
  { title: 'Più in basso', text: 'Raggiungi il piano 5. Mia madre diceva che il coraggio si misura solo quando la luce resta alle spalle.', kind: 'floor', n: 5 },
  { title: 'Una lunga notte', text: 'Ne salgono altre, ogni notte. Abbattine 60, e il fuoco di questo campo durerà fino al mattino.', kind: 'kill', n: 60 },
  { title: 'Due corone', text: 'Abbatti 2 guardiani. Una corona presa può essere fortuna. Due sono una scelta.', kind: 'boss', n: 2 },
  { title: 'Eredità', text: '3 forzieri, se riesci ad aprirli. Cerco un sigillo con un giglio spezzato. Tutto il resto è tuo.', kind: 'chest', n: 3 },
  { title: 'Dove l\'aria pesa', text: 'Dal piano 7 il dungeon si accorge di chi lo attraversa. Arrivaci, e non fermarti ad ascoltarlo.', kind: 'floor', n: 7 },
  { title: 'Una preghiera', text: 'Restano dei santuari, laggiù. Inginocchiati davanti a 1 di loro. Se ti avanza una parola, dilla per chi non è partito in tempo.', kind: 'pray', n: 1 },
  { title: 'Il marchio dei caduti', text: 'Altri 8 con quella luce negli occhi. Li conto da quando ero bambina, e non sono mai diminuiti.', kind: 'rare', n: 8 },
  { title: 'Il terzo trono', text: 'Abbatti 3 guardiani. Un trono vuoto fa meno danni di un trono occupato male: questo l\'ho imparato presto.', kind: 'boss', n: 3 },
  { title: 'Cento e oltre', text: '120 creature. È un numero che pesa, lo so. Non te lo chiederei se potessi scendere io.', kind: 'kill', n: 120 },
  { title: 'Il decimo piano', text: 'Raggiungi il piano 10. L\'ultimo che mandai fin lì portava i colori della mia casa. Non è più salito.', kind: 'floor', n: 10 },
  { title: 'Devozione', text: 'Prega in 3 santuari. Le statue hanno perso il volto, ma ricordano ancora chi si inchina.', kind: 'pray', n: 3 },
  { title: 'Chi abbatte i re', text: '5 guardiani. Un tempo avrei avuto un titolo da offrirti. Oggi ho la mia parola, e vale di più.', kind: 'boss', n: 5 },
  { title: 'Stanze sigillate', text: 'Apri 8 forzieri. Da qualche parte, lì sotto, c\'è ciò che mio padre fece portare via prima dell\'assedio.', kind: 'chest', n: 8 },
  { title: 'L\'abisso', text: 'Raggiungi il piano 15. Nessuna delle carte che ho salvato arriva così in basso. Da lì in poi la mappa sei tu.', kind: 'floor', n: 15 },
  { title: 'Gli ultimi del seguito', text: '20 creature dagli occhi dorati. Alcune, credo, un tempo avevano un nome. Non chiedermi come lo so.', kind: 'rare', n: 20 },
  { title: 'La grande caccia', text: '300 creature. I miei generali avrebbero chiesto un esercito. Io chiedo a te.', kind: 'kill', n: 300 },
  { title: 'Otto volti', text: 'Abbatti 8 guardiani. Quando l\'ultimo cadrà, non ci sarà più nessuno, là sotto, a potersi dire re.', kind: 'boss', n: 8 },
  { title: 'Il ventesimo piano', text: 'Raggiungi il piano 20. Se trovi una porta con un giglio sopra, non aprirla. Torna a dirmelo.', kind: 'floor', n: 20 },
];
// after the written ones, the merchant keeps asking for more, a bit more each time:
// [how much at the start, how much more every round]
const QUEST_MORE = { floor: [20, 5], kill: [200, 50], rare: [10, 3], boss: [2, 1] };
function questDef(i) {
  if (i < QUESTS.length) return QUESTS[i];
  const k = i - QUESTS.length, round = Math.floor(k / 4) + 1, kind = ['floor', 'kill', 'rare', 'boss'][k % 4], n = QUEST_MORE[kind][0] + round * QUEST_MORE[kind][1];
  return { kind, n, ...{
    floor: { title: `Oltre le mappe ${round}`, text: `Raggiungi il piano ${n}. Annoto ogni gradino che scendi: un giorno qualcuno vorrà sapere quanto era profondo.` },
    kill: { title: `Veglia ${round}`, text: `Abbatti ${n} creature. Finché scendi tu, qui si può dormire.` },
    rare: { title: `Occhi dorati ${round}`, text: `Dai riposo a ${n} creature dagli occhi dorati. È un debito della mia casa, e lo onoro come posso.` },
    boss: { title: `Troni vuoti ${round}`, text: `Abbatti ${n} guardiani. Il potere trova sempre chi lo occupa. Tu trovalo per primo.` },
  }[kind] };
}

// Rewards grow with the chain. Early quests give one modest thing; later ones give more and better.
const REWARD_TIERS = [
  { from: 0, coins: [15, 25], gear: 'normal', supplies: ['bandage'], both: 0, rare: 0 },
  { from: 5, coins: [30, 50], gear: 'magic', supplies: ['bandage', 'life', 'mana'], both: 0, rare: 0 },
  { from: 12, coins: [60, 100], gear: 'magic', supplies: ['life', 'mana', 'elixir'], both: .35, rare: .2 },
  { from: 18, coins: [110, 180], gear: 'magic', supplies: ['elixir', 'bell'], both: .7, rare: .4 },
];
// A quest either draws its prize from the tier it belongs to, or has one of its own (fixed).
// Some milestones, after the guardians, enlarge the bag or the storage.
const NO_PRIZE = { fixed: false, coins: [0, 0], gear: '', supply: '', supplyN: 1, stash: 0, pouch: false };
const OWN_PRIZE = { 0: { coins: [30, 30] }, 4: { coins: [50, 50] }, 8: { stash: 5 }, 17: { stash: 5, coins: [60, 100] } };
QUESTS.forEach((q, i) => q.prize = { ...NO_PRIZE, coins: [0, 0], ...(OWN_PRIZE[i] ? { fixed: true, ...OWN_PRIZE[i] } : {}) });
const roundCoins = range => Math.round(rand(...range) / 5) * 5;
function rollReward(i) {
  const z = questDef(i).prize;
  if (z && z.fixed) {
    const r = {};
    if (z.pouch) r.pouch = true;
    if (z.stash) r.stash = z.stash;
    if (z.coins[1] > 0) r.coins = z.coins[0] === z.coins[1] ? z.coins[0] : roundCoins(z.coins);
    if (z.gear) r.gear = z.gear;
    if (z.supply) r.supplies = { [z.supply]: Math.max(1, Math.round(z.supplyN)) };
    return r;
  }
  const t = [...REWARD_TIERS].reverse().find(t => i >= t.from) || REWARD_TIERS[0], coins = () => roundCoins(t.coins);
  const gear = () => t.rare && Math.random() < t.rare ? 'rare' : t.gear;
  if (Math.random() < t.both) return Math.random() < .5 ? { coins: coins(), gear: gear() } : { coins: coins(), supplies: { [pick(t.supplies)]: 1 } };
  const what = pick(['coins', 'coins', 'gear', 'supplies']);
  return what === 'coins' ? { coins: coins() } : what === 'gear' ? { gear: gear() } : { supplies: { [pick(t.supplies)]: 1 } };
}
const GEAR_TEXT = { normal: '1 oggetto comune', magic: '1 oggetto non comune', rare: '1 oggetto raro' };
const rewardText = r => [r.pouch ? 'Sacchetta (borsa da 17 posti)' : '', r.stash ? `+${r.stash} posti nel deposito` : '', r.coins ? `${r.coins} ${COIN}` : '', r.gear ? GEAR_TEXT[r.gear] : '',
  ...Object.entries(r.supplies || {}).map(([k, n]) => `${n} × ${SUPPLIES[k].name}`)].filter(Boolean).join(' · ');

const REWARD_RULES = 6;
const newQuestState = i => ({ i, state: 'offer', n: 0, reward: rollReward(i), rules: REWARD_RULES });

function questEvent(kind, arg) {
  const q = G.p && G.p.quest;
  if (!q || q.state !== 'active') return;
  const def = questDef(q.i);
  let n = q.n;
  if (kind === 'kill') {
    if (def.kind === 'kill' || (def.kind === 'rare' && arg.rank === 'rare') || (def.kind === 'boss' && arg.rank === 'boss')) n++;
  } else if (kind === 'floor') { if (def.kind === 'floor') n = Math.max(n, arg); }
  else if (kind === def.kind) n++;
  if (n === q.n) return;
  q.n = Math.min(n, def.n);
  if (q.n >= def.n) { q.state = 'done'; log(`Incarico completato: ${def.title}. Torna da Miriel.`, 'up'); sfx('rare'); }
  else if (def.kind !== 'floor' && (def.n <= 10 || q.n % 10 === 0)) log(`Incarico: ${q.n}/${def.n}`, 'up');
}
function acceptQuest() {
  const q = G.p.quest, def = questDef(q.i);
  q.state = 'active'; q.n = 0;
  sfx('ok');
  save();
}
function deliverQuest() {
  const p = G.p, q = p.quest, r = q.reward;
  if (q.state !== 'done') return;
  const needed = (r.gear ? 1 : 0) + (r.pouch ? 1 : 0) + Object.keys(r.supplies || {}).filter(k => !p.supplies[k]).length;
  if (bagUsed(p) + needed > bagSize(p)) return log(`Borsa piena: servono ${needed} posti per il premio.`);
  if (r.coins) p.gold += r.coins;
  if (r.pouch && bestBag(p) < 1) { p.inv.push(makeBag(1)); log('Equipaggia la sacchetta dall\'inventario.', 'up'); }
  if (r.stash) p.world.stashBonus = (p.world.stashBonus || 0) + r.stash;
  if (r.gear) {
    const slot = pick(['helmet', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'belt']);
    // never stronger than what the player can find where they are
    const depth = Math.max(1, Math.min(p.zoneIdx + 1, q.i + 1));
    p.inv.push(makeItem({ slot, ilvl: depth, rarity: capRarity(r.gear, depth) }));
  }
  for (const k in r.supplies || {}) p.supplies[k] = (p.supplies[k] || 0) + r.supplies[k];
  sfx('fanfare');
  log(`Premio ricevuto: ${questDef(q.i).title}.`, 'r-rare');
  p.quest = newQuestState(q.i + 1);
  save();
}

// ---------- The goblin trader ----------
// Seldom found, at the start of a floor beyond the first guardian. He pays once for a floor swept clean.
const GOBLIN = { chance: .07, gold: 100, title: 'Il goblin in fuga', text: 'Psst! Ho lasciato cadere la merce e quelle bestie non mi fanno passare. Ripulisci tutto il piano e torna da me: pago in contanti, giuro sulle mie orecchie.' };
const goblinFloor = idx => seeded(700000 + idx, () => Math.random()) < GOBLIN.chance;
const goblins = () => G.self.world.goblin || (G.self.world.goblin = {});
const alive = z => z.mobs.filter(m => m.hp > 0).length;
function placeGoblin(z, meta) {
  if (NET.home || inWood(z.idx) || meta.boss) return;
  const q = goblins()[z.idx];
  if (q === 'paid' || (!q && (!z.mobs.length || !goblinFloor(z.idx)))) return;
  const spot = [[2, -1], [-1, 2], [2, 2], [0, 2], [2, 0]].map(([dx, dy]) => ({ x: z.start.x + dx, y: z.start.y + dy }))
    .find(o => zoneFits(z, o.x, o.y, .45) && !(z.up && dist(o, z.up) < 1.8)) || { ...z.start };
  z.npcs.push({ ...spot, name: 'Goblin mercante', type: 'goblin' });
}
const goblinBlock = (q, button) => questBlock({ state: q.state, title: GOBLIN.title, text: GOBLIN.text, goal: 'Elimina tutti i mostri del piano', n: q.n, max: q.max, reward: `${GOBLIN.gold} ${COIN}`, button });
function goblinCards() {
  return Object.entries(G.p.world.goblin || {}).filter(([, q]) => q !== 'paid').map(([idx, q]) => {
    const here = G.zone.idx === +idx, left = here ? alive(G.zone) : q.max - q.n;
    return goblinBlock({ state: 'active', n: Math.max(0, q.max - left), max: q.max }, `<span class="count">Il goblin aspetta al piano ${+idx + 1}.</span>`);
  }).join('');
}
function talkGoblin(npc) {
  const p = G.p, z = G.zone, q = goblins()[z.idx], left = alive(z);
  if (q && !left) { // the floor is clean: he pays and runs off
    goblins()[z.idx] = 'paid';
    p.gold += GOBLIN.gold;
    z.npcs.splice(z.npcs.indexOf(npc), 1);
    burst(npc.x, npc.y, '#ffd24a', 24); floatText(npc.x, npc.y, `+${GOBLIN.gold}`, '#ffd76a', 18);
    sfx('fanfare'); log(`Il goblin paga ${GOBLIN.gold} monete e sparisce.`, 'r-rare');
    updateHud(); return save();
  }
  if (!left) return log('«Già fatto pulizia? Peccato, ti avrei pagato.»');
  const max = q ? Math.max(q.max, left) : left;
  const card = q ? goblinBlock({ state: 'active', n: max - left, max }, `<span class="count">Ne restano ${left}.</span>`) : goblinBlock({ state: 'offer', n: 0, max }, '');
  screen(`<h2>Goblin mercante</h2><div class="menu">${card}${q ? '' : '<button id="yes">Accetta incarico</button>'}<button id="no">${q ? 'Chiudi' : 'Non ora'}</button></div>`, { back: unpause });
  sfx('ok');
  $('no').onclick = unpause;
  if (!q) $('yes').onclick = () => { unpause(); goblins()[z.idx] = { max, n: 0 }; sfx('ok'); log('Incarico: ripulisci il piano e torna dal goblin.', 'up'); save(); };
}
