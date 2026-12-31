'use strict';
// Boss relics: one unique object per guardian, each changing how you fight.
// They are never weapons, so every fighting style can use them.

const RELICS = {
  gorran:     { name: 'Guanti di Gorran', slot: 'gloves', desc: "l'attacco secondario lascia a terra una pozza di fuoco", flavor: '"La forgia non si spegne, cambia mani."' },
  wormmother: { name: 'Cintura della Madre', slot: 'belt', desc: 'i nemici uccisi scoppiano in veleno e feriscono i vicini', flavor: '"Si muove ancora, se la stringi."' },
  vaelith:    { name: 'Amuleto del Vuoto', slot: 'amulet', desc: 'la schivata va molto più lontano', flavor: '"Tra un passo e l\'altro non c\'è niente."' },
  ossan:      { name: "Corona d'Ossa", slot: 'helmet', desc: 'ogni nemico ucciso ti rende un po\' di vita e di mana', flavor: '"Un re raccoglie sempre il suo tributo."' },
  brina:      { name: 'Velo di Brina', slot: 'chest', desc: 'la schivata congela i nemici vicini', flavor: '"Freddo come un addio."' },
  karg:       { name: 'Uncino di Karg', slot: 'ring', desc: 'sotto il 40% di vita infliggi il 35% di danni in più', flavor: '"La fame si fa più forte quando sanguini."' },
  ignar:      { name: 'Cuore Ardente', slot: 'ring', desc: "l'attacco secondario costa il 60% di mana in meno", flavor: '"Batte ancora."' },
  stormeye:   { name: 'Stivali della Tempesta', slot: 'boots', desc: 'ogni schivata scaglia un fulmine sul nemico più vicino', flavor: '"Corri, e il cielo ti segue."' },
};
const RELIC_CHANCE = .4, RELIC_PITY = 3; // at the latest on the third victory over the same guardian

const hasRelic = (id, p = G.p) => !!p && !!p.equip && Object.values(p.equip).some(it => it && it.relic === id);

function makeRelic(id, ilvl) {
  const r = RELICS[id], it = makeItem({ slot: r.slot, ilvl, rarity: 'normal' });
  Object.assign(it, { relic: id, rarity: 'unique', name: r.name, flavor: r.flavor });
  it.mods.life = Math.round(10 * power(ilvl));
  return it;
}

// Is it already somewhere in the player's hands or in their world? (If not, it can drop again.)
function ownsRelic(id) {
  const p = G.self;
  return [...Object.values(p.equip), ...p.inv, ...(p.world.stash || []), ...(G.zone ? G.zone.drops.map(d => d.item) : [])].some(it => it && it.relic === id);
}
// called when a guardian falls, in the host's world
function dropRelic(m) {
  const p = G.self, id = m.def.id;
  if (!RELICS[id] || ownsRelic(id)) return;
  const misses = p.relicMiss[id] || 0;
  if (misses < RELIC_PITY - 1 && Math.random() >= RELIC_CHANCE) { p.relicMiss[id] = misses + 1; return; }
  delete p.relicMiss[id];
  G.zone.drops.push({ type: 'item', item: makeRelic(id, G.zone.level), x: m.x, y: m.y, born: G.t, uid: newUid() });
  log(`${m.def.name} lascia il suo cimelio: ${RELICS[id].name}!`, 'r-unique');
  sfx('rare');
}

// ---------- The powers ----------
const relicHit = (element, amount, extra = {}) => ({ dmg: { phys: 0, fire: 0, cold: 0, light: 0, [element]: amount }, crit: 0, critMult: 1.5, stun: .2, freeze: 1, leech: 0, ...extra });
const foesNear = (at, r) => G.zone.mobs.filter(m => m.hp > 0 && dist(m, at) < r + m.r);
const baseHit = () => skillInfo(CLASSES[G.p.cls].skills[0]).avg;

function relicsOnSecondary(target) {
  const p = G.p;
  if (!hasRelic('gorran')) return;
  const far = dist(target, p), k = far > 5 ? 5 / far : 1;
  G.zone.hazards.push({ pool: true, mine: true, x: p.x + (target.x - p.x) * k, y: p.y + (target.y - p.y) * k, r: 1.4, life: 3, tick: 0, hit: relicHit('fire', baseHit() * .35) });
}
function relicsOnDodge() {
  const p = G.p;
  if (hasRelic('brina')) {
    ring(p.x, p.y, 2.8, '#8fdcff', .4); burst(p.x, p.y, '#cdefff', 18);
    // guardians are not frozen: they would never move again
    for (const m of foesNear(p, 2.8)) if (m.rank !== 'boss') hitMob(m, relicHit('cold', 1, { freeze: m.maxHp }));
  }
  if (hasRelic('stormeye')) {
    const m = foesNear(p, 6).sort((a, b) => dist(a, p) - dist(b, p))[0];
    if (m) { G.zone.fx.push({ type: 'bolt', a: { x: p.x, y: p.y }, b: { x: m.x, y: m.y }, t: .2, max: .2 }); hitMob(m, relicHit('light', baseHit() * 1.5)); sfx('boom'); }
  }
}
let bursting = false; // a poison burst does not set off another one
function relicsOnKill(dead) {
  const p = G.self;
  if (hasRelic('ossan', p)) {
    p.life = Math.min(p.stats.maxLife, p.life + p.stats.maxLife * .04);
    p.mana = Math.min(p.stats.maxMana, p.mana + p.stats.maxMana * .04);
  }
  if (hasRelic('wormmother', p) && !bursting && dead.x !== undefined) {
    bursting = true;
    ring(dead.x, dead.y, 2, '#9fdc4a', .35); burst(dead.x, dead.y, '#c8f060', 16);
    const harm = relicHit('phys', baseHit() * .9);
    for (const m of foesNear(dead, 2)) hitMob(m, harm);
    bursting = false;
  }
}
