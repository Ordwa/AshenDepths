'use strict';
// Skrizzo's errands: from the camp he can be sent to a biome already reached, and comes back with its
// resources, put straight in the storehouse. Time is real and runs with the game closed.
const ERRAND = { trips: [[1, 5], [3, 12], [8, 25]], common: 3 }; // hours, things brought back; common: how much likelier what grows there is than what its creatures leave
// what a biome can give: what one gathers there, then what its creatures leave. Never an essence
const biomeYield = k => [...new Set([NODES[k]?.res, ...THEMES[k].mobs.map(id => MOB_RESOURCE[id])])].filter(r => r && SUPPLIES[r]?.material && !SUPPLIES[r].made && !essenceOf(r));
// he only looks for what he can compare with something already in the storehouse
const errandYield = k => biomeYield(k).filter(r => G.self.world.stashSupplies[r] > 0);
const errandPlaces = () => BIOMES().filter(k => G.self.biomes?.[k] && errandYield(k).length);
const errandOut = () => { const e = G.self.world.errand; return !!e && !e.back; };
const skrizzoHome = () => !!G.self.world.captive && !errandOut();
const errandLeft = () => { const m = Math.max(1, Math.ceil((G.self.world.errand.until - Date.now()) / 60000)), h = Math.floor(m / 60); return [h && `${h} h`, m % 60 && `${m % 60} min`].filter(Boolean).join(' '); };
const loadText = load => Object.entries(load).map(([k, n]) => `${n} × ${SUPPLIES[k].name}`).join(', ');
const hoursText = h => many(h, 'ora', 'ore');

function startErrand(biome, trip) {
  const w = G.self.world, [hours, n] = ERRAND.trips[trip], kinds = errandYield(biome);
  if (NET.home || !w.captive || w.errand || !kinds.length || !G.self.biomes?.[biome]) return;
  // decided now, so that closing the game changes nothing
  const pool = kinds.flatMap(k => Array(k === NODES[biome]?.res ? ERRAND.common : 1).fill(k)), load = {};
  for (let i = 0; i < n; i++) { const k = pool[Math.floor(Math.random() * pool.length)]; load[k] = (load[k] || 0) + 1; }
  w.errand = { biome, until: Date.now() + hours * 3600000, load };
  log(`Skrizzo parte: ${THEMES[biome].name}. Torna tra ${hoursText(hours)}.`, 'up'); sfx('ok'); errandScene(true); save();
}
// back with the load: what finds no place in the storehouse he keeps, and tries again
function unloadErrand() {
  const w = G.self.world, e = w.errand, box = w.stashSupplies, got = {};
  for (const k of Object.keys(e.load)) {
    if (!box[k] && w.stash.length + stacksIn(box) >= stashSize(G.self)) continue;
    box[k] = (box[k] || 0) + e.load[k]; got[k] = e.load[k]; delete e.load[k];
  }
  const all = !Object.keys(e.load).length, first = !e.back; e.back = true;
  if (Object.keys(got).length) log(`${first ? 'Skrizzo è tornato. ' : ''}Nel deposito: ${loadText(got)}.`, 'up');
  if (!all && first) log('Il deposito è pieno: Skrizzo tiene il resto finché non fai posto.', 'down');
  if (all) delete w.errand;
  if (first) { sfx('loot'); errandScene(false); }
  if (first || Object.keys(got).length) { save(); if (['stash', 'craft'].includes(openPanel)) renderPanel(); }
}
let errandT = 0;
function stepErrand(dt) {
  if ((errandT -= dt) > 0) return; errandT = 1;
  const e = !NET.home && G.self.world?.errand;
  if (e && Date.now() >= e.until) unloadErrand();
}

// ---------- What one tells him ----------
function talkErrand(n, again) {
  if (!again) n.line = ((n.line ?? -1) + 1) % CAPTIVE.camp.length; // a new line each time one speaks to him
  n.told = undefined; sfx('ok');
  const e = G.self.world.errand, full = e && loadText(e.load);
  screen(`<h2>${n.name}</h2><div class="menu"><p class="hint">${full ? `Il deposito è pieno. Tengo io: ${full}.` : CAPTIVE.camp[n.line]}</p>${full ? '' : '<button id="go">Manda in spedizione</button>'}<button id="no">Ciao</button></div>`);
  $('no').onclick = unpause; if (!full) $('go').onclick = () => pickPlace(n);
}
function pickPlace(n) {
  const places = errandPlaces();
  screen(`<h2>Dove?</h2><div class="menu">${places.length ? '' : '<p class="hint">Non so cosa cercare. Mettimi prima qualche risorsa nel deposito, così la riconosco.</p>'}${places.map(k => `<button class="two" data-place="${k}">${THEMES[k].name}<small>${errandYield(k).map(r => SUPPLIES[r].name).join(', ')}</small></button>`).join('')}<button id="back" class="goback">Indietro</button></div>`);
  $('back').onclick = () => talkErrand(n, true);
  $('screen').querySelectorAll('[data-place]').forEach(b => b.onclick = () => pickTrip(n, b.dataset.place));
}
function pickTrip(n, place) {
  screen(`<h2>${THEMES[place].name}</h2><div class="menu">${ERRAND.trips.map(([h, c], i) => `<button class="two" data-trip="${i}">${hoursText(h)}<small>${c} risorse</small></button>`).join('')}<button id="back" class="goback">Indietro</button></div>`);
  $('back').onclick = () => pickPlace(n);
  $('screen').querySelectorAll('[data-trip]').forEach(b => b.onclick = () => { unpause(); startErrand(place, +b.dataset.trip); });
}
