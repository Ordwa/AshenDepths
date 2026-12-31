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
  const z = G.zone, p = G.p;
  if (!z || !p || !p.world || z.town || z.idx === undefined) return null;
  return groupOf(z.idx) >= HARD_GROUP && !p.world.cleansed[groupOf(z.idx)] ? z.themeKey : null;
}

// Praying heals completely and lifts the debuff for the rest of the biome. Once per statue.
function pray(statue) {
  const p = G.p, z = G.zone;
  statue.used = true;
  p.world.prayed[z.idx] = true;
  p.world.cleansed[groupOf(z.idx)] = true;
  refresh();
  p.life = p.stats.maxLife; p.mana = p.stats.maxMana; p.es = p.stats.maxEs; p.chill = 0;
  ring(statue.x, statue.y, 2.5, '#ffe9a0', .9); burst(p.x, p.y, '#ffe9a0', 30);
  sfx('level');
  log('Il santuario ti risana e ti libera dai malanni di questo bioma.', 'up');
  questEvent('pray');
  save();
}

// ---------- Quests ----------
// kind: kill (any), type (one monster), rare, boss, floor (reach), chest, pray
const QUESTS = [
  { title: 'Primi passi', text: 'Scendi al primo piano e togli di mezzo sei creature. Poi torna da me.', kind: 'kill', n: 6 },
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

// The reward is drawn when the quest is offered: coins, items or both.
function rollReward(i) {
  if (i === 0) return { coins: 40, gear: 'magic', supplies: { bandage: 2 } };
  const what = pick(['coins', 'items', 'both']), reward = {};
  if (what !== 'items') reward.coins = Math.round((35 + i * 18) * rand(.8, 1.3));
  if (what !== 'coins') {
    if (Math.random() < .55) reward.gear = i > 10 && Math.random() < .4 ? 'rare' : Math.random() < .3 ? 'rare' : 'magic';
    else reward.supplies = { [pick(['life', 'mana', 'elixir', 'bandage', 'bell'])]: randi(1, 2) };
  }
  return reward;
}
const rewardText = r => [r.coins ? `${r.coins} ${COIN}` : '', r.gear ? (r.gear === 'rare' ? 'un oggetto raro' : 'un oggetto magico') : '',
  ...Object.entries(r.supplies || {}).map(([k, n]) => `${n} × ${SUPPLIES[k].name}`)].filter(Boolean).join(' · ');

const newQuestState = i => ({ i, state: 'offer', n: 0, reward: rollReward(i) });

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
  if (r.gear) {
    const slot = pick(['helmet', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'belt']);
    p.inv.push(makeItem({ slot, ilvl: Math.max(1, p.zoneIdx + 1, q.i), rarity: r.gear }));
  }
  for (const k in r.supplies || {}) p.supplies[k] = (p.supplies[k] || 0) + r.supplies[k];
  sfx('level');
  log(`Premio ricevuto: ${questDef(q.i).title}.`, 'r-rare');
  p.quest = newQuestState(q.i + 1);
  save();
}
