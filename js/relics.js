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
// a relic can fall from the second victory over that guardian, never on the first

const hasRelic = (id, p = G.p) => !!p && !!p.equip && Object.values(p.equip).some(it => it && it.relic === id);

function makeRelic(id, ilvl) {
  const r = RELICS[id], it = makeItem({ slot: r.slot, ilvl, rarity: 'normal' });
  Object.assign(it, { relic: id, rarity: 'unique', name: r.name, flavor: r.flavor, skill: 'relic_' + id });
  it.mods.life = Math.round(10 * power(ilvl));
  return it;
}

// Is it already somewhere in the player's hands or in their world? (If not, it can drop again.)
function ownsRelic(id) {
  const p = G.self;
  return [...Object.values(p.equip), ...p.inv, ...(p.world.stash || []), ...(p.sold || []), ...(G.zone ? G.zone.drops.map(d => d.item) : [])].some(it => it && it.relic === id);
}
// called when a guardian falls, in the host's world
function dropRelic(m) {
  const p = G.self, id = m.def.id;
  if (!RELICS[id] || G.zone.level < RULES.loot.relicFrom || ownsRelic(id)) return;
  // the victory just won is already counted
  if ((p.bestiary[id] || 0) < 2 || Math.random() >= RULES.loot.relicChance) return;
  G.zone.drops.push({ type: 'item', item: makeRelic(id, G.zone.level), x: m.x, y: m.y, from: { x: m.x, y: m.y }, born: G.t, uid: newUid(), by: id });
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
  G.zone.hazards.push({ pool: true, mine: true, x: p.x + (target.x - p.x) * k, y: p.y + (target.y - p.y) * k, r: 1.4, life: 3, tick: 0, hit: relicHit('fire', baseHit() * RULES.relic.gorranPool) });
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
    if (m) { G.zone.fx.push({ type: 'bolt', a: { x: p.x, y: p.y }, b: { x: m.x, y: m.y }, t: .2, max: .2 }); hitMob(m, relicHit('light', baseHit() * RULES.relic.stormeyeBolt)); sfx('boom'); }
  }
}
let bursting = false; // a poison burst does not set off another one
function relicsOnKill(dead) {
  const p = G.self;
  if (hasRelic('ossan', p)) {
    p.life = Math.min(p.stats.maxLife, p.life + p.stats.maxLife * RULES.relic.ossanHeal);
    p.mana = Math.min(p.stats.maxMana, p.mana + p.stats.maxMana * RULES.relic.ossanHeal);
  }
  if (hasRelic('wormmother', p) && !bursting && dead.x !== undefined) {
    bursting = true;
    ring(dead.x, dead.y, 2, '#9fdc4a', .35); burst(dead.x, dead.y, '#c8f060', 16);
    const harm = relicHit('phys', baseHit() * RULES.relic.wormmotherBurst);
    for (const m of foesNear(dead, 2)) hitMob(m, harm);
    bursting = false;
  }
}

// ---------- The active abilities ----------
// Each relic also gives one ability, usable with any weapon: no mana, only a cooldown.
const relicSkill = (id, name, icon, o) => ({ ['relic_' + id]: { relic: id, name, icon, kind: 'spell', elem: 'phys', cost: 0, time: .45, mult: 1, tags: ['area'], ...o } });
Object.assign(SKILLS,
  relicSkill('gorran', 'Maglio di Gorran', '🔨', { elem: 'fire', mult: 3, cd: 8, time: .7, radius: 2.4, stun: 2.5, desc: 'Una martellata che stordisce e lascia il suolo in fiamme.' }),
  relicSkill('wormmother', 'Marea Velenosa', '🐛', { mult: .9, cd: 10, radius: 3, desc: 'Il veleno dilaga intorno a te per 4 secondi.' }),
  relicSkill('vaelith', 'Passo nel Vuoto', '🌀', { mult: 2.2, cd: 7, time: .25, radius: 2, desc: 'Svanisci e ricompari addosso al nemico più vicino.' }),
  relicSkill('ossan', "Raffica d'Ossa", '🦴', { mult: 1.3, cd: 8, speed: 12, count: 14, tags: ['proj'], desc: 'Schegge d\'ossa in ogni direzione.' }),
  relicSkill('brina', 'Nova di Gelo', '❄️', { elem: 'cold', mult: 0, hold: 3, cd: 10, radius: 5, desc: 'Un anello di gelo che blocca per 3 secondi chi ti sta intorno, senza ferirlo. I guardiani si fermano un istante.' }),
  relicSkill('karg', 'Uncino del Macellaio', '⚓', { mult: 1.4, cd: 9, radius: 7, stun: 2, desc: 'Trascini verso di te i nemici vicini (non i guardiani).' }),
  relicSkill('ignar', 'Meteora del Cuore', '☄️', { elem: 'fire', mult: 6, cd: 14, time: .7, radius: 3, stun: 2, desc: 'Dopo un istante, devastazione sul bersaglio.' }),
  relicSkill('stormeye', 'Catena Folgorante', '⚡', { elem: 'light', mult: 1.8, cd: 6, chains: 5, tags: ['proj'], desc: 'Un fulmine che salta da un nemico all\'altro.' }));

// relics found before they had an ability get it too
function relicSkills(items) {
  for (const it of items) if (it && it.relic && RELICS[it.relic]) it.skill = 'relic_' + it.relic;
}

// what each ability does; returns false for the ones that work like an ordinary skill
function castRelic(info, target, t) {
  const p = G.p, z = G.zone, scale = t.scale;
  const poison = (x, y, r, life, share, element, tint, wait) => z.hazards.push({ pool: true, mine: true, tint, x, y, r, life, tick: wait, hit: { ...relicHit(element, 0), dmg: Object.fromEntries(Object.entries(info.dmg).map(([k, v]) => [k, v * share])) } });
  switch (info.sk.relic) {
    case 'gorran': {
      const c = t.at(3);
      t.later(c, .4, info.radius, '#ff8a2a', { shake: 7 });
      poison(c.x, c.y, info.radius * .8, 3, .15, 'fire', '255,120,30', .45);
      sfx('boom'); break;
    }
    case 'wormmother':
      poison(p.x, p.y, info.radius, 4, .45, 'phys', '130,210,50', 0);
      ring(p.x, p.y, info.radius, '#9fdc4a', .5); burst(p.x, p.y, '#c8f060', 26); sfx('cast'); break;
    case 'vaelith': {
      const foe = z.mobs.filter(m => m.hp > 0 && dist(p, m) < 9 && lineClear(p, m)).sort((a, b) => dist(a, target) - dist(b, target))[0];
      ring(p.x, p.y, 1.2, '#b98cff', .35); burst(p.x, p.y, '#cbb6ff', 16);
      const to = foe || t.at(5), a = Math.atan2(to.y - p.y, to.x - p.x), d = Math.max(0, dist(p, to) - (foe ? foe.r + .4 : 0));
      for (let i = 0; i < d / .25; i++) moveBody(p, Math.cos(a) * .25, Math.sin(a) * .25);
      p.inv_t = Math.max(p.inv_t, .5); t.boom(p, info.radius, '#b98cff'); sfx('blink'); break;
    }
    case 'ossan':
      for (let i = 0; i < info.proj; i++) t.shoot(i * Math.PI * 2 / info.proj, { color: '#efe6cc', arrow: true, pierce: 1 });
      burst(p.x, p.y, '#e6dfc6', 14); sfx('cast'); break;
    case 'brina':
      t.boom(p, info.radius, '#8fdcff'); ring(p.x, p.y, info.radius * .6, '#d8f4ff', .45); burst(p.x, p.y, '#cdefff', 30); sfx('boom'); break;
    case 'karg': {
      const caught = t.inRadius(p, info.radius).filter(m => lineClear(p, m));
      for (const m of caught) {
        z.fx.push({ type: 'bolt', a: { x: p.x, y: p.y }, b: { x: m.x, y: m.y }, t: .2, max: .2 });
        // the host moves the monsters, also for a guest's hook
        if (m.rank !== 'boss' && (!info.ghost || NET.role === 'host')) {
          const a = Math.atan2(p.y - m.y, p.x - m.x), d = Math.max(0, dist(p, m) - m.r - .7);
          for (let i = 0; i < d / .25; i++) moveBody(m, Math.cos(a) * .25, Math.sin(a) * .25);
        }
        hitMob(m, info, scale);
      }
      ring(p.x, p.y, 1.6, '#c8453a', .35); sfx('hit'); break;
    }
    case 'ignar': t.later(t.at(11), .9, info.radius, '#ff6a20', { shake: 9, meteor: true }); sfx('cast'); break;
    default: return false; // the storm uses the ordinary chain lightning
  }
  return true;
}
