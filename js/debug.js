'use strict';
// Debug Mode: testing tools, behind the same password as before. Everything here is written
// into the character being played.

const DEBUG_TABS = [['main', 'Generale'], ['journal', 'Diario'], ['progress', 'Progressi'], ['items', 'Oggetti'], ['travel', 'Viaggio']];
let debugTab = 'main';

// asked once, then remembered with the character
function unlockDebug() {
  if (G.p.godKey) return true;
  const typed = window.prompt('Password del Debug Mode:');
  if (typed === null) return false;
  if (typed.trim() !== GOD_PASSWORD) { log('Password errata.', 'down'); return false; }
  G.p.godKey = true; save();
  return true;
}
function openDebug() { if (unlockDebug()) showDebug(); }

// taking progress away is done from the camp: the floor underfoot would hand it straight back
const toCampFirst = () => { if (!G.zone.town) enterTown(); };
// the bench and the offers follow the new state at once
const reloadCamp = () => { if (G.zone.town) enterTown({ x: G.p.x, y: G.p.y }); };

const creatureIds = () => [...Object.keys(MONSTERS), ...Object.keys(BOSSES)];
const creatureState = id => !G.p.bestiary[id] ? 0 : G.p.bestiary[id] >= RULES.hero.masteryKills ? 2 : 1;
function setCreature(id, state) {
  if (!state) { delete G.p.bestiary[id]; if (G.p.met) delete G.p.met[id]; }
  else G.p.bestiary[id] = state === 2 ? RULES.hero.masteryKills : 1;
}
// a locked biome also loses its guardian and its maps, or it would come back at the next load
function setBiome(key, on) {
  const p = G.p;
  if (on) return sawBiome(p, key, BOSS_EVERY);
  toCampFirst();
  delete p.biomes[key];
  delete p.bestiary[biomeBoss(key)[0]];
  for (const i of Object.keys(p.world.seen).map(Number).filter(Number.isFinite)) if (zoneMeta(i).themeKey === key) delete p.world.seen[i];
  if (zoneMeta(p.zoneIdx).themeKey === key) p.zoneIdx = 0;
}
function setDeepest(idx) {
  const p = G.p, w = p.world;
  if (idx < (w.deepest || 0)) {
    toCampFirst();
    for (const i of Object.keys(w.seen).map(Number).filter(Number.isFinite)) if (i > idx) delete w.seen[i];
    p.zoneIdx = Math.min(p.zoneIdx, idx);
  }
  w.deepest = idx;
}

const CRAFT_STATES = [null, 'offer', 'active', 'done', 'over'];
const CRAFT_LABELS = ['bloccato', 'offerto', 'accettato', 'completato', 'workbench montato'];
const craftStep = () => Math.max(0, CRAFT_STATES.indexOf(G.p.craft ? G.p.craft.state : null));
function setCraft(n) {
  G.p.craft = n ? { state: CRAFT_STATES[n], n: n >= 3 ? SIDE_QUEST.n : 0 } : null;
  reloadCamp();
}
const tutorialOver = () => !G.p.tutorial || !!G.p.tutorial.over;
function setTutorial(over) {
  if (!over) G.p.tutorial = {};
  else if (G.p.tutorial) G.p.tutorial.over = true;
  tutorialCard(null);
}

function giveSupply(kind, n) {
  if (!canCarrySupply(kind)) return log('Borsa piena.', 'down');
  G.p.supplies[kind] = (G.p.supplies[kind] || 0) + n;
  log(`Debug: ${SUPPLIES[kind].name} ×${n}`, 'up');
}
function giveItem(it) {
  if (!it) return log('Nessun oggetto disponibile.', 'down');
  if (bagFull()) return log('Borsa piena.', 'down');
  relicSkills([it]);
  G.p.inv.push(it);
  log(`Debug: ${it.name}`, 'r-unique');
}
const debugLevel = () => Math.max(RULES.loot.relicFrom, (G.p.world.deepest || 0) + 1);

function killFloor() {
  if (G.zone.town) return log('Sei all\'accampamento.');
  for (const m of [...G.zone.mobs]) if (m.hp > 0) killMob(m);
}
function summonGoblin() {
  const z = G.zone, p = G.p;
  if (z.town) return log('Il goblin si trova solo nel dungeon.');
  delete goblins()[z.idx];
  z.npcs = z.npcs.filter(n => n.type !== 'goblin');
  const spot = [[1.3, -.6], [-.6, 1.3], [1.3, 1.3], [-1.3, -1.3]].map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy })).find(o => fits(o.x, o.y, .35)) || { x: p.x, y: p.y };
  z.npcs.push({ ...spot, name: 'Goblin mercante', type: 'goblin' });
  unpause();
}
let debugFloor = 0;

// Every row is [label, value, what A does, what left and right do]. A string is a heading.
function debugRows() {
  const p = G.p, w = p.world;
  const toggle = (label, on, set) => [label, on ? 'sì' : 'no', () => set(!on)];
  const number = (label, value, change) => [label, `◀ ${value} ▶`, () => change(1), change];
  const action = (label, run) => [label, '›', run];
  const god = toggle('God Mode', G.god, () => toggleGod());
  if (NET.home) return [god, 'Nel mondo di un altro il resto è disattivato.'];
  if (debugTab === 'main') return [
    god,
    action('+1000 monete', () => { p.gold += 1000; updateHud(); }),
    action('Cura completa', () => { p.life = p.stats.maxLife; p.mana = p.stats.maxMana; p.es = p.stats.maxEs; p.cds = {}; updateHud(); }),
    number('Borsa', `${BAGS[bagTier(p.equip.bag)].n} (${bagSize(p)})`, s => { const t = clamp(bagTier(p.equip.bag) + s, 0, BAGS.length - 1); if (t) p.equip.bag = makeBag(t); else delete p.equip.bag; }),
    action('Officina: modifica i valori (nuova scheda)', openOfficina),
    ...(officinaCount() ? [`Officina: ${officinaCount()} valori modificati su questo dispositivo`] : []),
    number('Posti extra deposito', w.stashBonus || 0, s => w.stashBonus = clamp((w.stashBonus || 0) + s * 5, 0, 15)),
  ];
  if (debugTab === 'journal') {
    const state = ['bloccato', 'sbloccato', 'maestria'];
    const creature = id => {
      const change = s => { toCampFirst(); setCreature(id, (creatureState(id) + s + 3) % 3); };
      return [(MONSTERS[id] || BOSSES[id]).name, `◀ ${state[creatureState(id)]} ▶`, () => change(1), change];
    };
    return [
      action('Sblocca tutto', () => { p.dug = Object.fromEntries(Object.values(NODES).map(n => [n.res, true])); Object.keys(MONSTERS).forEach(id => { [...MONSTER_LOOT[id].map(slotKind).flatMap(k => k === 'weapon' ? WPN : [k]), ...(MOB_RESOURCE[id] ? ['res'] : [])].forEach(w => sawLoot(id, w)); }); Object.keys(RELICS).forEach(id => sawLoot(id, 'relic')); creatureIds().forEach(id => setCreature(id, Math.max(1, creatureState(id)))); BIOMES().forEach(k => setBiome(k, true)); }),
      action('Blocca tutto', () => { p.dug = {}; p.seenLoot = {}; p.met = {}; toCampFirst(); BIOMES().forEach(k => setBiome(k, false)); creatureIds().forEach(id => setCreature(id, 0)); }),
      'Biomi', ...BIOMES().map(k => toggle(THEMES[k].name, !!p.biomes[k], on => setBiome(k, on))),
      'Creature', ...Object.keys(MONSTERS).map(creature),
      'Guardiani', ...Object.keys(BOSSES).map(creature),
    ];
  }
  if (debugTab === 'progress') return [
    number('Piano più profondo', (w.deepest || 0) + 1, s => setDeepest(Math.max(0, (w.deepest || 0) + s * BOSS_EVERY))),
    number('Incarico di Miriel n°', p.quest.i + 1, s => p.quest = newQuestState(Math.max(0, p.quest.i + s))),
    action('Skrizzo torna subito', () => { const e = G.self.world.errand; if (e) e.until = 0; }),
    action('Completa incarico di Miriel', () => { p.quest.state = 'done'; p.quest.n = questDef(p.quest.i).n; }),
    number('Falegname', CRAFT_LABELS[craftStep()], s => setCraft((craftStep() + s + CRAFT_STATES.length) % CRAFT_STATES.length)),
    toggle('Tutorial finito', tutorialOver(), setTutorial),
    'Traguardi',
    ...ACHIEVEMENTS.map(([id, title]) => toggle(title, achieved(id), on => { (p.achievements || (p.achievements = {}))[id] = on; })),
  ];
  if (debugTab === 'items') return [
    ...Object.entries(SUPPLIES).map(([k, s]) => action(`${s.name} (${p.supplies[k] || 0})`, () => giveSupply(k, s.material ? 10 : 5))),
    ...Object.entries(TOOLS).map(([k, t]) => toggle(t.name, hasTool(k), on => { (p.tools || (p.tools = {}))[k] = on; })),
    action('Oggetto unico a caso', () => giveItem(makeUnique(debugLevel(), p.cls))),
    action('Cimelio di un guardiano', () => {
      const free = Object.keys(RELICS).filter(id => !ownsRelic(id));
      giveItem(free.length ? makeRelic(pick(free), debugLevel()) : null);
    }),
  ];
  return [
    number('Piano', debugFloor + 1, s => debugFloor = Math.max(0, debugFloor + s)),
    action('Vai al piano', () => { unpause(); enterFloor(debugFloor); }),
    action('Torna all\'accampamento', () => { unpause(); enterTown(); }),
    action('Uccidi i mostri del piano', killFloor),
    action('Rigenera mostri e materiali', () => { w.dead = {}; w.chopped = {}; if (!G.zone.town) { unpause(); enterFloor(G.zone.idx); } }),
    action('Chiama il goblin qui', summonGoblin),
    ...Object.keys(CAMP_LOOKS).map(k => toggle(`Campo: ${THEMES[k].name}`, !!looksOf(p).known[k], on => { if (on) looksOf(p).known[k] = true; else { delete looksOf(p).known[k]; if (p.campLook.on === k) { p.campLook.on = null; changeCamp(); } } })),
  ];
}

function showDebug() {
  const rows = debugRows();
  screen(`<h2>Debug</h2>
    <div class="tabs">${DEBUG_TABS.map(([id, label]) => `<button data-debugtab="${id}" class="${id === debugTab ? 'on' : ''}">${label}</button>`).join('')}</div>
    <div class="menu settings debug">${rows.map((r, i) => typeof r === 'string' ? `<div class="hint">${r}</div>` : settingRow(`data-debug="${i}"`, r[0], r[1])).join('')}<button id="back" class="goback">Indietro</button></div>`);
  // an action may leave this screen (travel, the goblin): then it is not drawn again
  const run = fn => { fn(); save(); if ($('screen').querySelector('[data-debug]')) showDebug(); };
  $('screen').querySelectorAll('[data-debugtab]').forEach(b => b.onclick = () => { debugTab = b.dataset.debugtab; showDebug(); });
  $('screen').querySelectorAll('[data-debug]').forEach(b => {
    const [, , press, adjust] = rows[+b.dataset.debug];
    b.onclick = () => run(press);
    if (adjust) b.adjust = step => run(() => adjust(step));
  });
  $('back').onclick = () => { settingsTab = 'game'; showOptions(); };
}
