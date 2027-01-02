'use strict';
// Input, game loop, moving between zones.

function startGame(cont, name = '') {
  const p = newPlayer();
  p.name = name;
  if (cont) Object.assign(p, loadSave());
  else { p.tutorial = {}; p.supplies = {}; } // only a new game is taught
  if (NET.peer) netStop();
  G.p = G.self = p;
  G.zone = null; // nothing from the previous game carries over
  // the floors changed since this save was made: what was done on them starts over
  if (cont && p.world && p.world.layout !== WORLD_LAYOUT) {
    const w = p.world, lesson = !w.wild && !p.bestiary?.oldoak; // who is still learning goes back to the first room, the others to camp
    Object.assign(w, { layout: WORLD_LAYOUT, dead: {}, chests: {}, prayed: {}, chopped: {}, seen: {}, ground: w.ground?.town ? { town: w.ground.town } : {}, stairs: {}, doors: {}, portal: w.portal && !lesson ? { idx: w.portal.idx, moved: true } : null });
    p.atCamp = !lesson; p.pos = null; p.zoneIdx = 0;
  }
  // the two errands that enlarge the storehouse give 5 places each, they used to give 4
  const owed = p.world && !p.world.stashBy5 && p.quest ? (p.quest.i > 8) + (p.quest.i > 17) : 0;
  p.world = Object.assign(newWorld(), p.world);
  if (owed) p.world.stashBonus = (p.world.stashBonus || 0) + owed;
  if (p.world.stashBonus === 15) p.world.stashBonus = MADE.crateTo; // the reinforced crate used to stop at 45 places
  p.quest = p.quest || newQuestState(0);
  for (const it of [...Object.values(p.equip || {}), ...(p.inv || []), ...(p.world.stash || [])]) completeArmour(it);
  // the fire unique used to be made on what is now the ice staff
  for (const it of [p.equip?.weapon, ...(p.inv || []), ...(p.world.stash || [])]) if (it && it.name === 'Lingua di Cenere') it.baseIdx = 0;
  if (p.quest.reward?.stash === 4) p.quest.reward.stash = 5;
  remember(p);
  migrateBag(p);
  // resources already held from a node count as found
  for (const k of Object.values(NODES).map(n => n.res)) if (k !== 'bone' && (p.supplies[k] || p.world.stashSupplies?.[k])) (p.dug || (p.dug = {}))[k] = true;
  p.name = p.name || OPTIONS.name; // the name used to be one for the whole device
  // the first quest used to reward the gem
  if (Object.keys(p.quest.reward.supplies || {}).some(k => !SUPPLIES[k])) p.quest.reward = rollReward(p.quest.i);
  p.sold = p.sold || [];
  relicSkills([...Object.values(p.equip), ...p.inv, ...p.sold, ...(p.world.stash || [])]);
  weaponSeconds([...Object.values(p.equip), ...p.inv, ...p.sold, ...(p.world.stash || []), ...Object.values(p.world.ground || {}).flatMap(g => g.drops.map(d => d.item))]);
  p.map = quickSlotFrom(p.map || {});
  // quests saved under the old reward rules get a new, fairer reward
  if (p.quest.rules !== REWARD_RULES) Object.assign(p.quest, { reward: rollReward(p.quest.i), rules: REWARD_RULES });
  giveSword(p); // ...but for a sword
  rebaseItems(p);
  refresh();
  // life and mana carry over, so reloading is not a free heal
  p.life = cont && p.life > 1 ? Math.min(p.life, p.stats.maxLife) : p.stats.maxLife;
  p.mana = cont && p.mana > 1 ? Math.min(p.mana, p.stats.maxMana) : p.stats.maxMana;
  p.es = p.stats.maxEs;
  G.mode = 'play';
  screen('');
  $('hud').classList.remove('hidden');
  $('log').innerHTML = '';
  G.god = !!p.god;
  if (p.god) p.godKey = true; // turned on before the key was remembered
  // continue exactly where you left, if the saved spot belongs to the map being loaded
  const spot = cont && p.pos;
  if (!cont) enterFloor(0);
  else if (!p.atCamp && p.cls !== 'none') enterFloor(p.zoneIdx, spot && spot.zone === p.zoneIdx ? spot : undefined);
  else enterTown(spot && spot.zone === 'town' ? spot : undefined);
  if (cont) {
    if (!fits(p.x, p.y, .3) || inBlock(G.zone, p.x, p.y, .3)) { p.x = G.zone.start.x; p.y = G.zone.start.y; }
    p.inv_t = 3; // a moment of safety if monsters are around
    drawMinimap();
  }
  save();
}

function enterZone(z, at) {
  const p = G.p;
  if (!NET.home) {
    const old = G.zone;
    // a map the guest is standing in stays alive; the same map is taken over, not rebuilt
    if (old) {
      if (otherIn(old) && zoneKey(old) !== zoneKey(z)) NET.remote = old;
      else keepZone(old);
    }
    if (NET.remote && zoneKey(NET.remote) === zoneKey(z)) { z = NET.remote; NET.remote = null; }
    else restoreZone(z);
  }
  p.atCamp = !!z.town;
  G.zone = z;
  p.x = (at || z.start).x; p.y = (at || z.start).y;
  p.act = null; p.work = null; p.leap = null; p.roll = null; p.sitting = false; p.running = false; p.inv_t = 1.2;
  G.flowT = 0;
  if (openPanel) closePanel();
}
// Goes to a floor of the dungeon, at its start or at a given point.
// the biome goes in the journal, with the farthest of its three floors reached
function sawBiome(p, key, zones) {
  p.biomes = p.biomes || {};
  p.biomes[key] = Math.max(p.biomes[key] || 0, zones);
}
// older saves: rebuild what was reached from the floors walked and the guardians beaten
function remember(p) {
  const walked = Object.keys(p.world.seen || {}).map(Number).filter(Number.isFinite);
  p.world.deepest = Math.max(p.world.deepest || 0, p.zoneIdx || 0, ...walked);
  for (const i of walked) sawBiome(p, zoneMeta(i).themeKey, i % BOSS_EVERY + 1);
  for (const id in p.bestiary) if (BOSSES[id]) sawBiome(p, BOSSES[id].theme, BOSS_EVERY);
}
function enterFloor(idx, at) {
  const p = G.p;
  p.zoneIdx = idx;
  const zone = makeZone(idx);
  if (!NET.home) p.world.deepest = Math.max(p.world.deepest || 0, idx);
  sawBiome(p, zone.themeKey, idx % BOSS_EVERY + 1);
  // coming from below you appear beside the stairs that lead back down
  if (at === FROM_BELOW) { const down = zone.portal || zone.exit; at = { x: down.x, y: down.y + 1.7 }; }
  enterZone(zone, at);
  if (!walkable(p.x, p.y)) { p.x = G.zone.start.x; p.y = G.zone.start.y; }
  refresh(); // the biome may weaken the character
  log(G.zone.name, 'r-rare');
  const d = debuff();
  if (d) log(`Il bioma ti indebolisce: ${DEBUFFS[d].name} (${DEBUFFS[d].desc}).`, 'down');
  questEvent('floor', idx + 1);
  offerSideQuest(p);
  save();
}
const FROM_BELOW = {}; // see enterFloor
// next to your own portal when you come back through it, otherwise in the middle of the camp
const BY_PORTAL = { x: CAMP.portal.x - 1.3, y: CAMP.portal.y + .8 };
const AT_GATE = { x: GATE.door, y: GATE.y + 2 }, BY_FIRE = { x: CAMP.fire.x + .4, y: CAMP.fire.y + 1.9 };
function enterTown(at) {
  const town = makeTown();
  placeBench(town); placeTrophies(town); dressCamp(town);
  enterZone(town, at);
  if (goWild()) town.campPortal = null;
  endTutorial();
}
// Everyone starts as a warrior: bows and staves are only found in the dungeon. A character with
// no weapon anywhere (new, or just reset) is handed the starting sword, which cannot be thrown away.
function giveSword(p) {
  const armed = [p.equip.weapon, ...p.inv, ...(p.world.stash || [])].some(it => it && WPN.includes(it.slot));
  if (p.equip.weapon || (armed && p.tutorial !== null)) return;
  const spare = p.inv.findIndex(it => WPN.includes(it.slot));
  if (spare >= 0) { p.equip.weapon = p.inv.splice(spare, 1)[0]; return; }
  p.equip.weapon = makeItem({ slot: 'sword', ilvl: 1, rarity: 'normal', baseIdx: 0 });
  p.equip.weapon.starter = true;
}
function usePortal(o) {
  const p = G.p, z = G.zone;
  if (o.to === 'entrance' && !p.equip.weapon) return log('Prima impugna un\'arma.');
  if (o.to === 'return' && !p.equip.weapon) return log('Prima impugna un\'arma.');
  sfx('portal');
  if (o.to === 'up') {
    if (z.idx > 0 && !o.camp) return enterFloor(z.idx - 1, FROM_BELOW);
    if (!o.camp) return enterTown(AT_GATE);
    enterTown(DROP_OFF); // the wagon takes you right up to the fire
    return wagonToCamp(G.zone);
  }
  if (o.to === 'fire') { enterTown(BY_FIRE); ring(G.p.x, G.p.y, 2, '#ffb15c', .7); return burst(G.p.x, G.p.y, '#ff9a3c', 24); }
  if (o.to === 'town') {
    // the way back is this gate; only the owner of the world has a portal of their own
    if (!NET.home) p.world.portal = { idx: z.idx, x: o.x, y: o.y };
    return enterTown(BY_PORTAL);
  }
  if (o.to === 'return') {
    const back = NET.home ? NET.hostPortal : p.world.portal;
    if (!back) return;
    return enterFloor(back.idx, back);
  }
  // the main entrance always starts from floor 1
  enterFloor(o.to === 'entrance' ? o.join ?? 0 : z.idx + 1);
}
const nearNpc = () => G.zone.npcs.filter(n => !n.open && !n.used && dist(n, G.p) < (REACH.npc[n.type] || REACH.npc.other)).sort((a, b) => dist(a, G.p) - dist(b, G.p))[0];
function interact() {
  if (G.p.rite) return;
  const p = G.p, z = G.zone, npc = nearNpc(), mimic = !npc && nearMimic();
  if (mimic) return NET.home ? netSend({ t: 'wake', id: mimic.id }) : wakeMimic(mimic);
  if (npc) {
    if (npc.type === 'vendor') return togglePanel('vendor');
    if (npc.type === 'stash') return togglePanel('stash');
    if (npc.type === 'craft') return togglePanel('craft');
    if (npc.type === 'fire') return useFire();
    if (npc.type === 'statue') return pray(npc);
    if (npc.type === 'goblin') return talkGoblin(npc);
    if (npc.type === 'captive' || npc.type === 'freed') return talkCaptive(npc);
    if (npc.type === 'station') return useStation(npc);
    if (npc.type === 'travel') {
      if (NET.home) return leaveWorld(); // the guest steps through the portal
      showTravel(); return sfx('ok');
    }
    npc.open = true;
    if (NET.home) { netSend({ t: 'chest', hungry: !!p.hungry }); if (p.hungry) { p.hungry = false; log('La chiave affamata ha trovato un secondo oggetto.', 'up'); } } // the host fills it
    else {
      p.world.chests[z.idx] = true;
      dropLoot(npc.x, npc.y, z.level, 'chest');
    }
    questEvent('chest');
    save();
    return sfx('rare');
  }
  const door = nearDoor();
  if (door) return openDoor(door);
  const gate = [z.portal, z.campPortal, z.up, z.out].find(o => o && dist(o, p) < REACH.gate);
  if (gate) {
    return enterGate(gate); // going down has its little scene; a group goes together
  }
  const d = z.drops.filter(d => dist(d, p) < REACH.drop && (d.type === 'item' || d.dropped)).sort((a, b) => dist(a, p) - dist(b, p))[0];
  if (d) return takeDrop(d);
  const node = nearNode();
  if (node) startWork(node);
}

// The gate leads to the first floor of any biome already reached: a biome is always done whole.
function enterGate(gate) {
  const deepest = G.p.world.deepest || 0;
  const ahead = connected() && [...NET.mates.values()].some(o => o.at !== 'town' && !o.down); // then you join them
  if (gate.to !== 'entrance' || !G.zone.town || !G.p.equip.weapon || ahead || deepest < BOSS_EVERY) return travelTogether(gate);
  const starts = [];
  for (let i = 0; i <= deepest; i += BOSS_EVERY) starts.push(i);
  screen(`<h2>Da dove scendi?</h2><div class="menu">${starts.map(i => `<button data-floor="${i}">Piano ${i + 1} · ${zoneMeta(i).name}</button>`).join('')}<button id="back">Annulla</button></div>`, { back: unpause });
  $('screen').querySelectorAll('[data-floor]').forEach(b => b.onclick = () => { unpause(); travelTogether({ ...gate, join: +b.dataset.floor }); });
  $('back').onclick = unpause;
}

function die() {
  const p = G.p;
  G.mode = 'dead'; G.fellAt = performance.now();
  p.life = 0; p.deaths++;
  // nothing is lost, but the portal closes: the next run starts from the entrance
  if (!NET.home) { p.zoneIdx = 0; p.atCamp = true; } // the portal stays
  G.trans = null;
  p.life = p.stats.maxLife * .25; p.mana = p.stats.maxMana * .25;
  if (openPanel) closePanel();
  sfx('die');
  // in the tutorial you simply start it again, from where it began
  const again = inTutorial();
  if (again) { p.life = p.stats.maxLife; p.mana = p.stats.maxMana; enterFloor(0); }
  save();
  setTimeout(() => G.mode === 'dead' && showDeath(again), again ? 0 : 850); // first he is seen to fall
}

// World step for a direction pushed on the stick. You go exactly where you push on screen.
// Speed is a middle way: equal pixels in every direction makes up and down look rushed (the floor
// is seen at an angle), equal ground makes them crawl. Up and down run at 3/4 of left and right.
const SIDE_PACE = .88, DEPTH_PACE = .75;
function screenToStep(sx, sy) {
  const l = Math.hypot(sx, sy), c = sx / l, n = sy / l;
  const pace = SIDE_PACE / Math.hypot(c, n / DEPTH_PACE); // an ellipse on screen
  const across = c * pace * Math.SQRT2, depth = n * pace * Math.SQRT2;
  return [across / 2 + depth, depth - across / 2];
}
// What Y does when pressed: items are used once, abilities are held like attacks.
function pressSlot() {
  const m = G.p.map.y;
  if (!m || !m.supply) return;
  if (!G.p.supplies[m.supply]) return log(`Non hai: ${SUPPLIES[m.supply].name}.`);
  useSupply(m.supply);
}
function moveInput() {
  if (G.trans || G.p.rite || (!stick.x && !stick.y)) return [0, 0];
  return screenToStep(stick.x, stick.y);
}

// Keep the dodge button down after the dodge to run: faster, but you take more damage.
function update(dt) {
  const p = G.p, z = G.zone, st = p.stats;
  G.t += dt;
  G.shake *= Math.pow(.001, dt);
  p.inv_t -= dt; p.rollCd -= dt; p.hurtT -= dt; p.chill -= dt;
  for (const k in p.cds) p.cds[k] -= dt;
  if (p.buff > 0) { p.buff -= dt; if (p.buff <= 0) refresh(); }
  if (p.act) { p.act.t -= dt; if (p.act.t <= 0) p.act = null; }
  stepWork(dt);
  stepMade(dt); stepCaptive(dt); stepStations(dt);
  meetCreatures();
  if (z.wagon) stepCampWagon(z, dt);
  stepLeap(dt);
  const weak = debuff();
  p.life = Math.min(st.maxLife, p.life + st.lifeRegen * dt);
  p.mana = Math.min(st.maxMana, p.mana + st.manaRegenPs * (weak === 'forge' ? RULES.debuff.forge : 1) * dt);
  if (weak === 'swamp' && !G.god) p.life = Math.max(1, p.life - st.maxLife * RULES.debuff.swamp * dt);
  if (p.hurtT <= 0) p.es = Math.min(st.maxEs, p.es + st.maxEs * .12 * dt);

  // movimento
  const [mx, my] = moveInput();
  stepSit();
  if (p.sitting) {
    // resting at the campfire: much faster recovery until you move
    if (mx || my || dodgeHeld) p.sitting = false;
    else {
      p.life = Math.min(st.maxLife, p.life + st.maxLife * RULES.hero.sitLife * dt);
      p.mana = Math.min(st.maxMana, p.mana + st.maxMana * RULES.hero.sitMana * dt);
    }
  }
  if (p.leap || p.stone > 0) p.running = false; // in the air, or made of stone: no steering
  else if (p.roll) {
    p.running = false;
    p.roll.t -= dt;
    moveBody(p, p.roll.dx * p.roll.speed * dt, p.roll.dy * p.roll.speed * dt);
    if (p.roll.t <= 0) {
      if (p.roll.style === 'blink') { ring(p.x, p.y, 1.2, '#d8f4ff', .35); burst(p.x, p.y, '#bfeaff', 18); }
      p.roll = null;
    }
  } else {
    // one dodge per press: held afterwards it turns into a run
    if (!dodgeHeld) p.dodged = false;
    else if (!p.dodged) { dodgeRoll(mx, my); if (p.roll) p.dodged = true; }
    p.running = !p.roll && p.dodged && dodgeHeld && !p.act && !p.sitting && !!(mx || my);
    const spd = RULES.hero.speed * (G.god ? 2 : 1) * (p.running ? RULES.hero.run : 1) * (1 + st.moveSpeed / 100) * (p.chill > 0 ? RULES.hero.chillSlow : 1) * (weak === 'ice' ? RULES.debuff.ice : 1) * (p.act && !p.act.mobile ? .3 : 1);
    if (mx || my) {
      // a puff of dust and a soft step while walking
      const pace = p.running ? .11 : .27; // running kicks up more dust
      if (Math.floor(G.t / pace) !== Math.floor((G.t - dt) / pace)) { puff(p.x, p.y, p.running ? (BODIES[lookOf(p)[1]] || BODIES.none).legs[2] : '#a89c88', 1, p.running ? .7 : .35); sfx('step'); }
      moveBody(p, mx * spd * dt, my * spd * dt);
      if (!p.act) p.face = Math.atan2(my, mx);
    }
  }
  // skill: le più specifiche hanno priorità sull'attacco base
  if (!p.act && !p.roll && !z.town) {
    const target = autoAim();
    // mapped arrows first, then the secondary attack, then the primary one
    const quick = slotHeld && p.map.y && p.map.y.skill && useAbility(p.map.y.skill, target);
    if (!quick) for (const i of [1, 0]) if (btnHeld[i] && useSkill(i, target)) break;
  }

  G.flowT -= dt;
  if (G.flowT <= 0 && !NET.home) { G.flowT = .3; updateFlow(); }
  updateShots(dt);
  if (G.mode !== 'play' || G.zone !== z) return;
  updateHazards(dt);
  // a guest only draws the monsters where the host says they are
  if (NET.home) for (const m of z.mobs) { if (m.tx !== undefined) { m.x += (m.tx - m.x) * .25; m.y += (m.ty - m.y) * .25; } m.flash -= dt; }
  else updateMobs(dt);

  for (const f of [...z.fx]) {
    f.t -= dt;
    if (f.type === 'dot' || f.type === 'puff') stepParticle(f, dt);
    else if (f.step) f.step(dt);
    if (f.t <= 0 && f.end) f.end();
  }
  z.fx = z.fx.filter(f => f.t > 0);
  z.texts.forEach(t => t.t -= dt);
  z.texts = z.texts.filter(t => t.t > 0);
  // gold is picked up by walking over it
  for (const d of [...z.drops]) if (d.type !== 'item' && !d.dropped && !goldTaken(d) && dist(d, p) < REACH.gold && G.t - d.born > .4) takeDrop(d);
}

let last = performance.now(), hudT = 0, saveT = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000);
  last = now;
  if (G.mode === 'dead') simulateRemote(dt);
  if (G.mode === 'menu') G.trans = null;
  if (G.mode === 'play') {
    // menus do not stop the world
    update(dt);
    stepDescent(dt);
    simulateRemote(dt);
    if (G.mode !== 'play') return requestAnimationFrame(frame);
    // walking away from the merchant ends the trade
    if (['vendor', 'stash', 'craft'].includes(openPanel) && !G.zone.npcs.some(n => n.type === openPanel && dist(n, G.p) < REACH.leave)) closePanel();
    hudT -= dt; saveT += dt;
    if (hudT <= 0) { hudT = .08; checkAchievements(); updateTutorial(.08); updateHud(); updateGbc(); drawMinimap(); if (openPanel === 'map') drawMinimap($('bigMap'), true); }
    if (saveT > 5) { saveT = 0; save(); }
  }
  render();
  drawSplash();
  requestAnimationFrame(frame);
}
window.addEventListener('beforeunload', save);
setupGbc();
showTitle();
requestAnimationFrame(frame);
