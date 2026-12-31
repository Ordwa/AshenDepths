'use strict';
// Input, game loop, moving between zones.

const keys = {};
const mouse = { x: 0, y: 0, l: false, r: false, swallow: false };

function startGame(cont) {
  const p = newPlayer();
  if (cont) Object.assign(p, loadSave());
  G.p = p;
  p.world = Object.assign(newWorld(), p.world);
  p.quest = p.quest || newQuestState(0);
  // quests saved under the old reward rules get a new, fairer reward
  if (p.quest.rules !== REWARD_RULES) Object.assign(p.quest, { reward: rollReward(p.quest.i), rules: REWARD_RULES });
  refresh();
  // life and mana carry over, so reloading is not a free heal
  p.life = cont && p.life > 1 ? Math.min(p.life, p.stats.maxLife) : p.stats.maxLife;
  p.mana = cont && p.mana > 1 ? Math.min(p.mana, p.stats.maxMana) : p.stats.maxMana;
  p.es = p.stats.maxEs;
  G.mode = 'play'; G.paused = false;
  screen('');
  $('hud').classList.remove('hidden');
  $('log').innerHTML = '';
  buildHud();
  if (cont && !p.atCamp && p.cls !== 'none') enterFloor(p.zoneIdx);
  else enterTown();
  if (!cont) {
    log(GBC ? 'Scegli un\'arma: avvicinati e premi A.' : 'Scegli un\'arma: avvicinati e premi F.', 'up');
    log(GBC ? 'Levetta per muoverti, A attacca, B schiva. MENU per il menu.' : 'WASD per muoverti, clic per attaccare, Spazio per schivare.');
    log('Poi parla con Mirel: ha un incarico per te.');
  }
  save();
}

function enterZone(z, at) {
  const p = G.p;
  p.atCamp = !!z.town;
  G.zone = z;
  p.x = (at || z.start).x; p.y = (at || z.start).y;
  p.act = null; p.roll = null; p.sitting = false; p.inv_t = 1.2;
  G.flowT = 0;
  if (openPanel) closePanel();
}
// Goes to a floor of the dungeon, at its start or at a given point.
function enterFloor(idx, at) {
  const p = G.p;
  p.zoneIdx = idx;
  enterZone(makeZone(idx), at);
  refresh(); // the biome may weaken the character
  log(`${G.zone.biome}: ${G.zone.name}`, 'r-rare');
  const d = debuff();
  if (d) log(`Il bioma ti indebolisce: ${DEBUFFS[d].name} (${DEBUFFS[d].desc}).`, 'down');
  questEvent('floor', idx + 1);
  save();
}
// next to your own portal when you come back through it, otherwise in the middle of the camp
const BY_PORTAL = { x: 16.4, y: 12.1 };
function enterTown(at) {
  enterZone(makeTown(), at);
  refresh();
  save();
}
// Swaps the weapon in hand for one from the camp rack.
function takeWeapon(slot) {
  const p = G.p, old = p.equip.weapon;
  if (old && old.slot === slot) return log('La stai già impugnando.');
  // rack weapons are not kept: only weapons found in the dungeon go to the bag
  if (old && !old.starter) {
    if (bagFull(p)) return log('Borsa piena.');
    p.inv.push(old);
  }
  p.equip.weapon = makeItem({ slot, ilvl: 1, rarity: 'normal', baseIdx: 0 });
  p.equip.weapon.starter = true;
  refresh();
  log(`Impugni: ${p.equip.weapon.name}.`, 'up');
  sfx('loot'); save();
}
function usePortal(o) {
  const p = G.p, z = G.zone;
  if (o.to === 'entrance' && !p.equip.weapon) return log('Prima scegli un\'arma.');
  sfx('portal');
  if (o.to === 'town') {
    // remember the spot; the portal is used up
    p.world.portal = { idx: z.idx, x: p.x, y: p.y };
    z.campPortal = null;
    return enterTown(BY_PORTAL);
  }
  if (o.to === 'return') {
    const back = p.world.portal;
    p.world.portal = null;
    return enterFloor(back.idx, back);
  }
  // the main entrance always starts from floor 1
  enterFloor(o.to === 'entrance' ? 0 : z.idx + 1);
}
const nearNpc = () => G.zone.npcs.filter(n => !n.open && !n.used && dist(n, G.p) < 1.8).sort((a, b) => dist(a, G.p) - dist(b, G.p))[0];
function interact() {
  const p = G.p, z = G.zone, npc = nearNpc();
  if (npc) {
    if (npc.type === 'weapon') return takeWeapon(npc.wpn);
    if (npc.type === 'vendor') return togglePanel('vendor');
    if (npc.type === 'stash') return togglePanel('stash');
    if (npc.type === 'fire') { p.sitting = true; sfx('ok'); return log('Ti siedi al falò.', 'up'); }
    if (npc.type === 'statue') return pray(npc);
    npc.open = true;
    p.world.chests[z.idx] = true;
    dropLoot(npc.x, npc.y, z.level, 'chest');
    questEvent('chest');
    save();
    return sfx('rare');
  }
  const gate = [z.portal, z.campPortal].find(o => o && dist(o, p) < 1.8);
  if (gate) return usePortal(gate);
  const d = z.drops.filter(d => dist(d, p) < 2.5 && d.type === 'item').sort((a, b) => dist(a, p) - dist(b, p))[0];
  if (d) takeDrop(d);
}

function die() {
  const p = G.p;
  G.mode = 'dead';
  p.life = 0; p.deaths++;
  // nothing is lost, but the portal closes: the next run starts from the entrance
  p.zoneIdx = 0; p.atCamp = true; p.world.portal = null;
  p.life = p.stats.maxLife * .25; p.mana = p.stats.maxMana * .25;
  if (openPanel) closePanel();
  sfx('die');
  save();
  showDeath();
}

window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (e.key === 'Tab' || e.key === ' ' || e.key === 'Alt') e.preventDefault();
  if (G.mode !== 'play') return;
  if (k === 'escape') {
    if (openPanel) closePanel(); else if (G.paused) unpause(); else showPause();
    return;
  }
  if (G.paused) return;
  keys[k] = true;
  if (e.repeat) return;
  if (k === 'i') togglePanel('inv');
  else if (k === 'h') togglePanel('help');
  else if (k === 'f') interact();
  else if (k === 'm') { setOption('volMaster', OPTIONS.volMaster ? 0 : 8); log(OPTIONS.volMaster ? 'Audio attivato' : 'Audio disattivato'); }
  else if ('1234'.includes(k)) pressArrow(DIRS['1234'.indexOf(k)]);
  else if (k === 'c') togglePanel('stats');
  else if (k === 'b') togglePanel('bestiary');
  else if (k === 'tab') { G.bigMap = !G.bigMap; $('minimap').classList.toggle('big', G.bigMap); }
});
window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.l = mouse.r = false; });
function aimMouse(e) {
  const r = cv.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) / ZOOM; mouse.y = (e.clientY - r.top) / ZOOM;
}
window.addEventListener('mousemove', e => { if (!GBC) aimMouse(e); });
window.addEventListener('mouseup', e => { if (e.button === 0) mouse.l = false; if (e.button === 2) mouse.r = false; });
window.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('mousedown', e => {
  if (G.mode !== 'play' || G.paused) return;
  aimMouse(e);
  if (openPanel) return closePanel();
  if (e.button === 0) {
    const l = labelAt(mouse.x, mouse.y);
    if (l && dist(l.d, G.p) < 6) return takeDrop(l.d);
    // clic su mercante / forziere / portale vicino
    const w = screenToWorld(mouse.x, mouse.y + 18);
    const near = [...G.zone.npcs.filter(n => !n.open), G.zone.portal, G.zone.campPortal].filter(Boolean).find(o => dist(o, w) < 1.1 && dist(o, G.p) < 2.5);
    if (near) return interact();
    if (!GBC) mouse.l = true;
    else mouse.x = mouse.y = -1;
  }
  if (e.button === 2) mouse.r = true;
});
document.querySelectorAll('#menubar button').forEach(b => b.onclick = () => { togglePanel(b.dataset.panel); b.blur(); });

// World step for a direction seen on screen. The isometric view squashes the vertical axis,
// so world speed varies with the direction to keep the on-screen speed the same everywhere.
function screenToStep(sx, sy) {
  const l = Math.hypot(sx, sy), x = sx / l * TW / 2, y = sy / l * TW / 2;
  return [(x / (TW / 2) + y / (TH / 2)) / 2, (y / (TH / 2) - x / (TW / 2)) / 2];
}
// What the arrow does when pressed: items are used once, abilities are held like attacks.
function pressArrow(dir) {
  const m = G.p.map[dir];
  if (!m || !m.supply) return;
  if (!G.p.supplies[m.supply]) return log(`Non hai: ${SUPPLIES[m.supply].name}.`);
  useSupply(m.supply);
}
function moveInput() {
  let sx = 0, sy = 0;
  if (keys.w || keys.arrowup) sy--;
  if (keys.s || keys.arrowdown) sy++;
  if (keys.a || keys.arrowleft) sx--;
  if (keys.d || keys.arrowright) sx++;
  if (stick.x || stick.y) { sx = stick.x; sy = stick.y; }
  if (!sx && !sy) return [0, 0];
  return screenToStep(sx, sy);
}

function update(dt) {
  const p = G.p, z = G.zone, st = p.stats;
  G.t += dt;
  G.shake *= Math.pow(.001, dt);
  p.inv_t -= dt; p.rollCd -= dt; p.hurtT -= dt; p.chill -= dt;
  for (const k in p.cds) p.cds[k] -= dt;
  if (p.buff > 0) { p.buff -= dt; if (p.buff <= 0) refresh(); }
  if (p.act) { p.act.t -= dt; if (p.act.t <= 0) p.act = null; }
  const weak = debuff();
  p.life = Math.min(st.maxLife, p.life + st.lifeRegen * dt);
  p.mana = Math.min(st.maxMana, p.mana + st.manaRegenPs * (weak === 'forge' ? .5 : 1) * dt);
  if (weak === 'swamp' && !G.god) p.life = Math.max(1, p.life - st.maxLife * .012 * dt);
  if (p.hurtT <= 0) p.es = Math.min(st.maxEs, p.es + st.maxEs * .25 * dt);

  // movimento
  const [mx, my] = moveInput();
  if (p.sitting) {
    // resting at the campfire: much faster recovery until you move
    if (mx || my || keys[' ']) p.sitting = false;
    else {
      p.life = Math.min(st.maxLife, p.life + st.maxLife * .2 * dt);
      p.mana = Math.min(st.maxMana, p.mana + st.maxMana * .25 * dt);
    }
  }
  if (p.roll) {
    p.roll.t -= dt;
    moveBody(p, p.roll.dx * p.roll.speed * dt, p.roll.dy * p.roll.speed * dt);
    if (p.roll.t <= 0) {
      if (p.roll.style === 'blink') { ring(p.x, p.y, 1.2, '#d8f4ff', .35); burst(p.x, p.y, '#bfeaff', 18); }
      p.roll = null;
    }
  } else {
    if (keys[' ']) dodgeRoll(mx, my);
    const spd = 4.3 * (1 + st.moveSpeed / 100) * (p.chill > 0 ? .7 : 1) * (weak === 'ice' ? .82 : 1) * (p.act && !p.act.mobile ? .3 : 1);
    if (mx || my) {
      // a puff of dust and a soft step while walking
      if (Math.floor(G.t / .27) !== Math.floor((G.t - dt) / .27)) { z.fx.push({ type: 'dot', x: p.x, y: p.y, vx: rand(-.5, .5), vy: rand(-.5, .5), z: 2, color: 'rgba(200,190,170,.6)', t: .35, max: .35 }); sfx('step'); }
      moveBody(p, mx * spd * dt, my * spd * dt);
      if (!p.act) p.face = Math.atan2(my, mx);
    }
  }
  // skill: le più specifiche hanno priorità sull'attacco base
  if (!p.act && !p.roll && !z.town) {
    const target = GBC ? autoAim() : screenToWorld(mouse.x, mouse.y + 14);
    const held = GBC ? btnHeld : [mouse.l, mouse.r];
    // mapped arrows first, then the secondary attack, then the primary one
    const arrow = DIRS.find((d, i) => (GBC ? arrowHeld[d] : keys['1234'[i]]) && p.map[d] && p.map[d].skill && useAbility(p.map[d].skill, target));
    if (!arrow) for (const i of [1, 0]) if (held[i] && useSkill(i, target)) break;
  }

  G.flowT -= dt;
  if (G.flowT <= 0) { G.flowT = .3; updateFlow(); }
  updateShots(dt);
  if (G.mode !== 'play' || G.zone !== z) return;
  updateHazards(dt);
  updateMobs(dt);

  for (const f of z.fx) {
    f.t -= dt;
    if (f.type === 'dot') { f.x += f.vx * dt; f.y += f.vy * dt; f.z = Math.max(0, f.z - 40 * dt); }
  }
  z.fx = z.fx.filter(f => f.t > 0);
  z.texts.forEach(t => t.t -= dt);
  z.texts = z.texts.filter(t => t.t > 0);
  // gold is picked up by walking over it
  for (const d of [...z.drops]) if (d.type !== 'item' && dist(d, p) < 1.1 && G.t - d.born > .4) takeDrop(d);
}

let last = performance.now(), hudT = 0, saveT = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000);
  last = now;
  if (G.mode === 'play' && !G.paused) {
    // on the phone menus do not stop the world; with a keyboard panels still do
    if (GBC || !openPanel) update(dt);
    if (G.mode !== 'play') return requestAnimationFrame(frame);
    // walking away from the merchant ends the trade
    if ((openPanel === 'vendor' || openPanel === 'stash') && !G.zone.npcs.some(n => n.type === openPanel && dist(n, G.p) < 2.6)) closePanel();
    hudT -= dt; saveT += dt;
    if (hudT <= 0) { hudT = .08; updateHud(); updateGbc(); drawMinimap(); }
    if (saveT > 15) { saveT = 0; save(); }
  }
  render();
  requestAnimationFrame(frame);
}
window.addEventListener('beforeunload', save);
setupGbc();
showTitle();
requestAnimationFrame(frame);
