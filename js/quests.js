'use strict';
// Merchant quests, biome debuffs and sanctuaries.

const DEBUFFS = {
  forge: { name: 'Calura', icon: '♨', desc: 'il mana torna a metà velocità' },
  swamp: { name: 'Miasma', icon: '☠', desc: 'la vita cala lentamente' },
  void: { name: 'Vuoto', icon: '◌', desc: '-30% mana massimo' },
  bones: { name: 'Maledizione', icon: '✝', desc: '-20% danno inflitto' },
  ice: { name: 'Gelo', icon: '❄', desc: 'sei più lento' },
  blood: { name: 'Emorragia', icon: '🩸', desc: 'le cure valgono meno' },
  lava: { name: 'Arsura', icon: '🔥', desc: '+20% danno subito' },
  storm: { name: 'Elettricità statica', icon: '⚡', desc: 'la schivata si ricarica più piano' },
};
// The debuff on the character right now: a theme key, or null.
function debuff() {
  const z = G.zone, p = G.self;
  if (!z || !p || !p.world || z.town || z.idx === undefined) return null;
  return groupOf(z.idx) >= HARD_GROUP && !p.world.cleansed[groupOf(z.idx)] ? z.themeKey : null;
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
  { title: 'Primi passi', text: 'Togli di mezzo sei creature là sotto. Se sei tornato vivo, ho una Gemma del Portale per te.', kind: 'kill', n: 6 },
  { title: 'La via è aperta', text: 'Raggiungi il secondo piano.', kind: 'floor', n: 2 },
  { title: 'Roba dimenticata', text: 'Qualcuno lascia forzieri lì sotto. Aprine uno.', kind: 'chest', n: 1 },
  { title: 'Pulizie', text: 'Venticinque creature in meno e dormirò meglio.', kind: 'kill', n: 25 },
  { title: 'Il padrone di casa', text: 'In fondo al terzo piano c\'è qualcuno di grosso. Abbattilo.', kind: 'boss', n: 1 },
  { title: 'Più forti degli altri', text: 'Alcuni mostri brillano di giallo. Eliminane tre.', kind: 'rare', n: 3 },
  { title: 'Sempre più giù', text: 'Arriva al quinto piano.', kind: 'floor', n: 5 },
  { title: 'Sterminio', text: 'Sessanta creature. Non contare, conto io.', kind: 'kill', n: 60 },
  { title: 'Due corone', text: 'Abbatti due guardiani.', kind: 'boss', n: 2 },
  { title: 'Cercatesori', text: 'Apri tre forzieri.', kind: 'chest', n: 3 },
  { title: 'Dove l\'aria pesa', text: 'Scendi fino al piano 7, dove il dungeon inizia a ribellarsi.', kind: 'floor', n: 7 },
  { title: 'Una preghiera', text: 'Lì sotto restano dei santuari. Prega davanti a una statua.', kind: 'pray', n: 1 },
  { title: 'Occhi gialli', text: 'Otto mostri rari, per il mio registro.', kind: 'rare', n: 8 },
  { title: 'Il terzo trono', text: 'Abbatti tre guardiani.', kind: 'boss', n: 3 },
  { title: 'Falciata', text: 'Centoventi creature.', kind: 'kill', n: 120 },
  { title: 'Il decimo piano', text: 'Pochi ci arrivano. Raggiungi il piano 10.', kind: 'floor', n: 10 },
  { title: 'Devozione', text: 'Prega in tre santuari.', kind: 'pray', n: 3 },
  { title: 'Cacciatore di corone', text: 'Cinque guardiani.', kind: 'boss', n: 5 },
  { title: 'Forzieri profondi', text: 'Apri otto forzieri.', kind: 'chest', n: 8 },
  { title: 'Abisso', text: 'Raggiungi il piano 15.', kind: 'floor', n: 15 },
  { title: 'Élite', text: 'Venti mostri rari.', kind: 'rare', n: 20 },
  { title: 'La grande caccia', text: 'Trecento creature.', kind: 'kill', n: 300 },
  { title: 'Otto volti', text: 'Otto guardiani.', kind: 'boss', n: 8 },
  { title: 'Il piano venti', text: 'Nessuno mi ha mai raccontato cosa c\'è al piano 20.', kind: 'floor', n: 20 },
];
// after the written ones, the merchant keeps asking for more, a bit more each time
function questDef(i) {
  if (i < QUESTS.length) return QUESTS[i];
  const k = i - QUESTS.length, round = Math.floor(k / 4) + 1;
  return [
    { title: `Ancora più giù ${round}`, text: 'Scendi ancora.', kind: 'floor', n: 20 + round * 5 },
    { title: `Mietitura ${round}`, text: 'Sempre loro, sempre troppi.', kind: 'kill', n: 200 + round * 50 },
    { title: `Taglie ${round}`, text: 'Mostri rari, pagati bene.', kind: 'rare', n: 10 + round * 3 },
    { title: `Guardiani ${round}`, text: 'Tornano sempre.', kind: 'boss', n: 2 + round },
  ][k % 4];
}

// Rewards grow with the chain. Early quests give one modest thing; later ones give more and better.
// Some milestones, after the guardians, enlarge the bag or the storage instead.
const UPGRADES = { 4: { bag: 2 }, 8: { stash: 4 }, 13: { bag: 2 }, 17: { stash: 4 }, 22: { bag: 2 } };
const REWARD_TIERS = [
  { from: 0, coins: [15, 25], gear: 'normal', supplies: ['bandage'], both: 0 },
  { from: 5, coins: [30, 50], gear: 'magic', supplies: ['bandage', 'life', 'mana'], both: 0 },
  { from: 12, coins: [60, 100], gear: 'magic', supplies: ['life', 'mana', 'elixir'], both: .35, rare: .2 },
  { from: 18, coins: [110, 180], gear: 'magic', supplies: ['elixir', 'bell'], both: .7, rare: .4 },
];
function rollReward(i) {
  const t = [...REWARD_TIERS].reverse().find(t => i >= t.from), up = UPGRADES[i];
  const coins = () => Math.round(rand(...t.coins) / 5) * 5;
  if (i === 0) return { coins: 20, supplies: { gem: 1 } };
  if (up) return i >= 12 ? { ...up, coins: coins() } : { ...up };
  const gear = () => t.rare && Math.random() < t.rare ? 'rare' : t.gear;
  if (Math.random() < t.both) return Math.random() < .5 ? { coins: coins(), gear: gear() } : { coins: coins(), supplies: { [pick(t.supplies)]: 1 } };
  const what = pick(['coins', 'coins', 'gear', 'supplies']);
  return what === 'coins' ? { coins: coins() } : what === 'gear' ? { gear: gear() } : { supplies: { [pick(t.supplies)]: 1 } };
}
const GEAR_TEXT = { normal: 'un oggetto semplice', magic: 'un oggetto magico', rare: 'un oggetto raro' };
const rewardText = r => [r.bag ? `+${r.bag} posti nella borsa` : '', r.stash ? `+${r.stash} posti nel deposito` : '', r.coins ? `${r.coins} ${COIN}` : '', r.gear ? GEAR_TEXT[r.gear] : '',
  ...Object.entries(r.supplies || {}).map(([k, n]) => `${n} × ${SUPPLIES[k].name}`)].filter(Boolean).join(' · ');

const REWARD_RULES = 3;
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
  if (q.n >= def.n) { q.state = 'done'; log(`Incarico completato: ${def.title}. Torna da Mirel.`, 'up'); sfx('rare'); }
  else if (def.kind !== 'floor' && (def.n <= 10 || q.n % 10 === 0)) log(`Incarico: ${q.n}/${def.n}`, 'up');
}
function acceptQuest() {
  const q = G.p.quest, def = questDef(q.i);
  q.state = 'active'; q.n = 0;
  // for the first one, what was already killed counts
  if (q.i === 0) { q.n = Math.min(G.p.kills, def.n); if (q.n >= def.n) q.state = 'done'; }
  sfx('ok');
  // floors already reached count
  if (def.kind === 'floor') questEvent('floor', G.p.zoneIdx + 1);
  save();
}
function deliverQuest() {
  const p = G.p, q = p.quest, r = q.reward;
  if (q.state !== 'done') return;
  const needed = (r.gear ? 1 : 0) + Object.keys(r.supplies || {}).filter(k => !p.supplies[k]).length;
  if (bagUsed(p) + needed > bagSize(p)) return log(`Borsa piena: servono ${needed} posti per il premio.`);
  if (r.coins) p.gold += r.coins;
  if (r.bag) p.bagBonus = (p.bagBonus || 0) + r.bag;
  if (r.stash) p.world.stashBonus = (p.world.stashBonus || 0) + r.stash;
  if (r.gear) {
    const slot = pick(['helmet', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'belt']);
    // never stronger than what the player can find where they are
    const depth = Math.max(1, Math.min(p.zoneIdx + 1, q.i + 1));
    p.inv.push(makeItem({ slot, ilvl: depth, rarity: capRarity(r.gear, depth) }));
  }
  for (const k in r.supplies || {}) p.supplies[k] = SUPPLIES[k].unique ? 1 : (p.supplies[k] || 0) + r.supplies[k];
  sfx('fanfare');
  log(`Premio ricevuto: ${questDef(q.i).title}.`, 'r-rare');
  p.quest = newQuestState(q.i + 1);
  save();
}
