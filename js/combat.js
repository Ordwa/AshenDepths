'use strict';
// Skill del giocatore, proiettili, zone di pericolo, IA di mostri e boss.

const ELEM_COLOR = { phys: '#e8e2d0', fire: '#ff7a2a', cold: '#7fd4ff', light: '#ffe95c', chaos: '#9fdc4a' };
const mainElem = d => Object.keys(d).reduce((a, k) => d[k] > (d[a] || 0) ? k : a, 'phys');

const floatText = (x, y, text, color, size = 14) => OPTIONS.numbers && G.zone.texts.push({ x: x + rand(-.3, .3), y: y + rand(-.3, .3), text, color, size, t: .9 });
const ring = (x, y, r, color, t = .25) => G.zone.fx.push({ type: 'ring', x, y, r, color, t, max: t });

// ---------- Danno ai mostri ----------
const mastered = kind => (G.self.bestiary[kind] || 0) >= RULES.hero.masteryKills;
const masteryOf = m => mastered(m.rank === 'boss' ? m.def.id : m.type) ? 1 + RULES.hero.masteryBonus : 1;

// ice that holds and does not wound. A guardian stops for a moment, and not again for ten seconds
function holdMob(m, time) {
  m.aggro = true; m.chill = Math.max(m.chill, time + 1);
  if (m.rank === 'boss') { if (m.freezeAcc < 0) return; m.freeze = 1; m.freezeAcc = -1; }
  else { m.freeze = Math.max(m.freeze, time); m.freezeAcc = 0; m.wind = 0; m.lunge = null; }
  floatText(m.x, m.y, 'CONGELATO', '#aee6ff'); burst(m.x, m.y, '#c4f2ff', 6);
}

function hitMob(m, info, scale = 1) {
  if (m.hp <= 0 || info.ghost || hiding(m)) return; // one does not strike a chest
  if (info.hold) {
    if (NET.home && !G.remote) { netSend({ t: 'hold', id: m.id, time: info.hold }); burst(m.x, m.y, '#c4f2ff', 6); return; }
    return holdMob(m, info.hold);
  }
  const p = G.p;
  // a guest reports the blow to the host, who decides what it does
  if (NET.home && !G.remote) {
    if (G.god) scale *= RULES.hero.god;
    scale *= masteryOf(m) * (boon('pact') ? MADE.pactMore : 1);
    const d = info.dmg, total = (d.phys + d.fire + d.cold + d.light) * scale;
    netSend({ t: 'hit', id: m.id, dmg: d, crit: info.crit, critMult: info.critMult, stun: info.stun, freeze: info.freeze, infuse: info.infuse, scale: scale * (debuff() === 'bones' ? RULES.debuff.bones : 1) });
    m.flash = .08;
    floatText(m.x, m.y, Math.round(total), ELEM_COLOR[mainElem(d)]);
    sfx('thwack'); burst(m.x, m.y, '#f4efe6', 3);
    if (info.leech) p.life = Math.min(p.stats.maxLife, p.life + Math.min(total * info.leech / 100, p.stats.maxLife * .06));
    return;
  }
  const crit = Math.random() < info.crit;
  let k = scale * (G.god && !G.remote ? RULES.hero.god : 1) * (crit ? info.critMult : 1) * rand(...RULES.hero.spread) * (m.shock > 0 ? RULES.hero.shockMore : 1) * (!G.remote && debuff() === 'bones' ? RULES.debuff.bones : 1) * (!G.remote ? masteryOf(m) * (boon('pact') ? MADE.pactMore : 1) : 1);
  if (hosting()) k /= 1 + RULES.foes.partyHp * (playersOn(G.zone) - 1); // several against one monster: it lasts longer
  if (m.mods.includes('armored')) k *= RULES.foes.armored;
  const d = info.dmg;
  let total = 0;
  for (const e in d) total += d[e] * k;
  m.hp -= total;
  m.flash = .08; m.aggro = true;
  const main = mainElem(d);
  sfx(crit ? 'crit' : 'thwack');
  burst(m.x, m.y, crit ? '#ffd27a' : '#f4efe6', crit ? 7 : 3);
  if (crit) G.shake = Math.max(G.shake, 2.5);
  floatText(m.x, m.y, Math.round(total), crit ? '#ffb12a' : ELEM_COLOR[main], crit ? 20 : 14);
  const boss = m.rank === 'boss';
  // afflizioni
  if (d.fire > 0 && Math.random() < (crit ? 1 : RULES.hero.igniteChance)) m.ignite = { dps: Math.max(m.ignite ? m.ignite.dps : 0, d.fire * k * RULES.hero.igniteShare), t: 3 };
  if (d.cold > 0) { // the plain blow of a weapon (freeze: 0) slows, and never freezes
    m.chill = 2;
    m.freezeAcc += d.cold * k / m.maxHp * info.freeze * (boss ? 3 : 1);
    if (m.freezeAcc >= .5) { m.freeze = boss ? 1 : 1.8; m.freezeAcc = boss ? -1 : 0; floatText(m.x, m.y, 'CONGELATO', '#aee6ff'); }
  }
  if (d.light > 0 && Math.random() < (crit ? 1 : RULES.hero.shockChance)) m.shock = 3;
  m.stunAcc += (d.phys + d.fire * .3) * k / m.maxHp * info.stun * (boss ? 1.6 : 1);
  if (m.stunAcc >= .6) { m.stun = boss ? 2 : 1; m.stunAcc = boss ? -1 : 0; m.wind = 0; m.act = null; floatText(m.x, m.y, 'STORDITO', '#ffd86b'); }
  if (info.leech) p.life = Math.min(p.stats.maxLife, p.life + Math.min(total * info.leech / 100, p.stats.maxLife * .06));
  if (INFUSE[info.infuse]) infusedHit(m, info.infuse, total);
  if (m.hp <= 0) killMob(m);
}

function killMob(m) {
  const p = G.self, z = G.zone;
  m.hp = 0;
  // the floor remembers who has died (summoned monsters are not part of it)
  if (m.id !== undefined && m.id < SUMMONED) (p.world.dead[z.idx] || (p.world.dead[z.idx] = [])).push(m.id);
  // whoever is on this floor gets the credit
  const kind = m.rank === 'boss' ? m.def.id : m.type, mine = z !== NET.remote;
  if (mine) {
    p.kills++;
    p.bestiary[kind] = (p.bestiary[kind] || 0) + 1;
    p.life = Math.min(p.stats.maxLife, p.life + (p.stats.lifeOnKill || 0));
    questEvent('kill', m);
    const job = goblins()[z.idx];
    if (job && job !== 'paid') job.n = Math.min(job.max, job.n + 1);
  }
  if (hosting()) sendToMap(z, { t: 'kill', type: m.type, rank: m.rank, boss: m.def.id, x: m.x, y: m.y });
  if (m.rank !== 'boss') sfx('kill');
  fallApart(m);
  dropLoot(m.x, m.y, z.level, m.rank, m.rank === 'boss' ? m.def.id : m.type);
  if (mine && m.rank !== 'boss' && !z.mobs.some(o => o.hp > 0 && o.rank !== 'boss')) tutorialFlask(m);
  if (m.rank === 'boss') dropRelic(m);
  if (mine) relicsOnKill(m);
  if (m.mods.includes('volatile')) z.hazards.push({ x: m.x, y: m.y, r: 1.8, delay: 1.1, t: 1.1, dmg: m.dmg * RULES.foes.volatile, elem: 'fire', enemy: true });
  if (m.rank === 'boss') {
    log(`${m.name}: sconfitto!`, 'r-unique');
    sfx('fanfare');
    openBossGates(z);
    if (z.out) z.out.born = G.t; // the wagon drives in
    z.hazards = z.hazards.filter(h => !h.enemy);
    z.shots = z.shots.filter(s => !s.enemy);
    save();
  }
}

// ---------- Danno al giocatore ----------
function hurtPlayer(amount, elem = 'phys', isAttack = false, source = null) {
  const p = G.p, st = p.stats;
  if (p.bait) return; // they are only biting the lure
  if (p.remote) { if (!p.down) sendTo(p.id, { t: 'hurt', amount, elem, isAttack }); return; } // the guest takes it on their phone
  if (G.god || p.inv_t > 0 || G.mode !== 'play') return;
  if (isAttack) {
    const ev = st.evasion / (st.evasion + 120 + 20 * G.zone.level);
    if (Math.random() < Math.min(.6, ev)) { floatText(p.x, p.y, 'evitato', '#9be89b'); return; }
  }
  let d = amount * rand(...RULES.hero.spread) * (debuff() === 'lava' ? RULES.debuff.lava : 1) * (p.running ? RULES.hero.runHarm : 1) * (boon('pact') ? MADE.pactHurt : 1);
  if (elem === 'phys') d *= 1 - Math.min(.8, st.armour / (st.armour + d * 7 + 20));
  else if (st[elem + 'Res'] !== undefined) d *= 1 - st[elem + 'Res'] / 100;
  d = Math.max(1, d);
  const es = Math.min(p.es, d);
  p.es -= es; p.life -= d - es;
  p.hurtT = 3;
  G.shake = Math.min(8, G.shake + d / st.maxLife * 30);
  floatText(p.x, p.y, '-' + Math.round(d), '#ff5b5b', 15);
  if (elem === 'cold') p.chill = 1.5;
  sfx('hurt');
  if (p.life <= 0 && !stoneHeart()) die();
}

// ---------- Skill ----------
// slot 0: the weapon's main attack; slot 1: its second one, if it has it
const useSkill = (slot, target) => useAbility(slot ? secondary() : CLASSES[G.p.cls].skills[0], target);

function useAbility(id, target) {
  const p = G.p;
  if (!id || !hasSkill(id) || p.act || p.roll || p.stone > 0 || p.rite || (!G.god && (p.cds[id] || 0) > 0)) return false;
  const info = skillInfo(id);
  if (!G.god) {
    if (info.cost > p.mana) return false;
    p.mana -= info.cost;
  }
  if (info.cd && !G.god) p.cds[id] = info.cd;
  // where the hero is going (or looking, standing still), noted before he turns to the target
  const [mx, my] = moveInput(), len = Math.hypot(mx, my);
  p.heading = len ? [mx / len, my / len] : [Math.cos(p.face), Math.sin(p.face)];
  p.face = Math.atan2(target.y - p.y, target.x - p.x);
  if (otherIn(G.zone)) netSend({ t: 'cast', skill: id, x: p.x, y: p.y, tx: target.x, ty: target.y });
  p.act = { t: info.time, max: info.time, mobile: info.sk.mobile };
  const from = { x: p.x, y: p.y };
  castSkill(info, target, 1);
  skillFx(info, from, target);
  if (id === CLASSES[p.cls].skills[0]) tutorialDid('attack');
  if (id === secondary(p)) { relicsOnSecondary(target); tutorialDid('secondary'); }
  return true;
}

function castSkill(info, target, scale) {
  const p = G.p, z = G.zone, id = info.id, sk = info.sk;
  const ang = Math.atan2(target.y - p.y, target.x - p.x);
  const td = Math.hypot(target.x - p.x, target.y - p.y);
  const at = max => ({ x: p.x + Math.cos(ang) * Math.min(td, max), y: p.y + Math.sin(ang) * Math.min(td, max) });
  const inRadius = (c, r) => z.mobs.filter(m => m.hp > 0 && dist(c, m) < r + m.r);
  const boom = (c, r, color) => { ring(c.x, c.y, r, color, .3); inRadius(c, r).forEach(m => hitMob(m, info, scale)); };
  const shoot = (spread, opts) => z.shots.push({ x: p.x, y: p.y, vx: Math.cos(ang + spread) * sk.speed, vy: Math.sin(ang + spread) * sk.speed, life: 1.1, r: .2, info, scale, pierce: 0, hit: new Set(), color: ELEM_COLOR[id === 'spark' ? info.elem : mainElem(info.dmg)], ...opts });
  const fan = opts => { for (let i = 0; i < info.proj; i++) shoot((i - (info.proj - 1) / 2) * .17, opts); };
  const later = (c, delay, r, color, extra) => z.hazards.push({ x: c.x, y: c.y, r, delay, t: delay, info, scale, color, ...extra });

  if (sk.relic && castRelic(info, target, { scale, at, inRadius, boom, shoot, later })) return;

  switch (sk.relic ? 'relic' : id) {
    case 'punch': case 'cleave': {
      z.fx.push({ type: 'arc', x: p.x, y: p.y, a: ang, r: info.radius, t: .18, max: .18, color: '#f2e8d0' });
      inRadius(p, info.radius).forEach(m => {
        let da = Math.atan2(m.y - p.y, m.x - p.x) - ang;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) < 1.25 || dist(p, m) < m.r + .6) hitMob(m, info, scale);
      });
      sfx('hit'); break;
    }
    case 'slam': later(at(3), .4, info.radius, '#e0a060', { shake: 5 }); break;
    case 'charge': {
      const hit = new Set();
      for (let i = 0; i < 14 && td > i * .45; i++) {
        moveBody(p, Math.cos(ang) * .45, Math.sin(ang) * .45);
        inRadius(p, info.radius * .7).forEach(m => hit.add(m));
        burst(p.x, p.y, '#c98a55', 1);
      }
      inRadius(p, info.radius).forEach(m => hit.add(m));
      hit.forEach(m => hitMob(m, info, scale));
      ring(p.x, p.y, info.radius, '#ffb060'); p.inv_t = Math.max(p.inv_t, .25); sfx('boom'); break;
    }
    case 'warcry': if (!info.ghost) { p.buff = RULES.hero.cryTime; refresh(); } boom(p, info.radius, '#ff6a3a'); sfx('boom'); break;
    case 'whirl': boom(p, info.radius, '#cfd6e0'); sfx('hit'); break;
    case 'spark': fan({}); sfx('cast'); break;
    case 'arrow': case 'volley': fan({ arrow: p.cls === 'ranger' }); sfx('cast'); break;
    case 'fireball': fan({ r: .32 }); sfx('cast'); break;
    case 'explosive': fan({ explode: info.radius, arrow: true }); sfx('cast'); break;
    case 'frostnova': boom(p, info.radius, '#8fdcff'); ring(p.x, p.y, info.radius * .6, '#d8f4ff', .4); burst(p.x, p.y, '#cdefff', 24); sfx('boom'); break;
    case 'chain': { // from above, on the foe nearest the aim: it cannot miss
      const foe = z.mobs.filter(m => m.hp > 0 && dist(p, m) < 10 && lineClear(p, m)).sort((a, b) => dist(target, a) - dist(target, b))[0], spot = foe || at(5);
      lightning(spot.x, spot.y, true);
      if (foe) hitMob(foe, info, scale);
      sfx('cast'); break;
    }
    case 'relic': { // a relic with nothing of its own leaps from foe to foe
      let from = { x: p.x, y: p.y };
      let next = z.mobs.filter(m => m.hp > 0 && dist(p, m) < 10 && lineClear(p, m)).sort((a, b) => dist(target, a) - dist(target, b))[0];
      const done = new Set();
      if (!next) z.fx.push({ type: 'bolt', a: from, b: at(5), t: .15, max: .15 });
      for (let i = 0; i <= info.chains && next; i++) {
        z.fx.push({ type: 'bolt', a: from, b: { x: next.x, y: next.y }, t: .18, max: .18 });
        done.add(next); from = { x: next.x, y: next.y };
        hitMob(next, info, scale * Math.pow(.88, i));
        next = z.mobs.filter(m => m.hp > 0 && !done.has(m) && dist(from, m) < 5.5).sort((a, b) => dist(from, a) - dist(from, b))[0];
      }
      sfx('cast'); break;
    }
    case 'meteor': later(at(11), .9, info.radius, '#ff6a20', { shake: 8, meteor: true }); sfx('cast'); break;
    case 'rain': { const c = at(10); for (let i = 0; i < 6; i++) later(c, .3 + i * .32, info.radius, '#cfe0a0', { quiet: true }); sfx('cast'); break; }
    case 'vault': {
      boom(p, info.radius, '#8fdcff'); burst(p.x, p.y, '#cdefff', 18);
      // the blast stays where the hero stood; the hero flies out of it (see stepLeap)
      if (!info.ghost) { const [dx, dy] = p.heading; p.leap = { t: 0, dx, dy }; p.face = Math.atan2(dy, dx); p.act = { t: LEAP.time, max: LEAP.time }; p.inv_t = Math.max(p.inv_t, LEAP.time + .1); }
      sfx('boom'); sfx('dodge'); break;
    }
  }
}

// Balzo di Brina: an arc forwards, long enough to be followed with the eye
const LEAP = { time: .55, length: 4.8, height: 46 };
function stepLeap(dt) {
  const p = G.p, l = p.leap;
  if (!l) return;
  const step = Math.min(dt, LEAP.time - l.t) / LEAP.time * LEAP.length;
  moveBody(p, l.dx * step, l.dy * step);
  l.t += dt;
  if (l.t >= LEAP.time) { p.leap = null; ring(p.x, p.y, 1.1, '#d8f4ff', .35); burst(p.x, p.y, '#eefaff', 14); sfx('step'); }
}
const leapHeight = p => p.leap ? Math.sin(Math.PI * Math.min(1, p.leap.t / LEAP.time)) * LEAP.height : 0;

// Dexterity from items makes the roll longer and ready again sooner.
const rollPower = () => 1 + clamp((G.p.stats.dex - BASE_STATS.dex) * .012, 0, .6);

function dodgeRoll(dx, dy) {
  const p = G.p;
  if (p.roll || p.rollCd > 0 || p.stone > 0 || p.rite) return;
  // standing still: roll where the character is facing, at the same on-screen speed
  if (!dx && !dy) [dx, dy] = screenToStep(isoX(Math.cos(p.face), Math.sin(p.face)), isoY(Math.cos(p.face), Math.sin(p.face)));
  const power = rollPower();
  // the tumble follows the on-screen direction: clockwise to the right, mirrored to the left
  // same movement for everyone, the look follows the weapon: tumble, teleport or gust
  const style = p.equip.weapon ? { staff: 'blink', bow: 'gust' }[p.equip.weapon.slot] || 'roll' : 'roll';
  p.roll = { t: .28, dx, dy, speed: RULES.hero.rollSpeed * power * (hasRelic('vaelith') ? RULES.relic.vaelithRoll : 1), spin: isoX(dx, dy) < -1 ? -1 : 1, style, from: { x: p.x, y: p.y } };
  if (style === 'blink') { ring(p.x, p.y, 1, '#8fd8ff', .3); burst(p.x, p.y, '#bfeaff', 14); }
  p.rollCd = G.god ? 0 : RULES.hero.rollWait / power * (debuff() === 'storm' ? RULES.debuff.storm : 1) * (p.cloakT > 0 ? MADE.cloakRoll : 1); p.inv_t = Math.max(p.inv_t, RULES.hero.rollSafe); p.act = null;
  p.face = Math.atan2(dy, dx);
  sfx({ roll: 'dodge', blink: 'blink', gust: 'wind' }[style]);
  relicsOnDodge();
  tutorialDid('roll');
}

// ---------- Proiettili e zone ----------
function updateShots(dt) {
  const z = G.zone, p = G.p;
  for (const s of z.shots) {
    s.life -= dt;
    const n = Math.ceil(Math.hypot(s.vx, s.vy) * dt / .2) || 1;
    for (let i = 0; i < n && s.life > 0; i++) {
      s.x += s.vx * dt / n; s.y += s.vy * dt / n;
      const blocked = !walkable(s.x, s.y);
      if (s.enemy) {
        if (blocked) s.life = 0;
        else if (p.inv_t <= 0 && dist(s, p) < s.r + p.r) { hurtPlayer(s.dmg, s.elem, true); if (s.web) p.chill = Math.max(p.chill || 0, s.web); s.life = 0; }
        continue;
      }
      let impact = blocked;
      if (!blocked) for (const m of z.mobs) {
        if (m.hp <= 0 || hiding(m) || s.hit.has(m) || dist(s, m) > s.r + m.r) continue;
        s.hit.add(m);
        if (s.explode) { impact = true; break; }
        hitMob(m, s.info, s.scale); shotHit(s);
        if (s.pierce-- <= 0) { s.life = 0; break; }
      }
      if (impact) {
        if (s.explode) {
          ring(s.x, s.y, s.explode, s.color, .3); burst(s.x, s.y, s.color, 14);
          sfx('boom'); shotFx(s);
          z.mobs.filter(m => m.hp > 0 && dist(s, m) < s.explode + m.r).forEach(m => hitMob(m, s.info, s.scale));
        }
        s.life = 0;
      }
    }
  }
  z.shots = z.shots.filter(s => s.life > 0);
}

function updateHazards(dt) {
  const z = G.zone, p = G.p;
  for (const h of [...z.hazards]) {
    if (h.pool && h.mine) { // the player's own fire on the ground
      h.life -= dt; h.tick -= dt;
      if (h.tick <= 0) { h.tick = .4; for (const m of foesNear(h, h.r)) hitMob(m, h.hit); }
      continue;
    }
    if (h.pool) {
      h.life -= dt; h.tick -= dt;
      if (h.tick <= 0) { h.tick = .5; if (dist(h, p) < h.r) hurtPlayer(h.dmg, h.elem); }
      continue;
    }
    h.t -= dt;
    if (h.t > 0) continue;
    h.done = true;
    if (!h.enemy) hazardFx(h);
    const color = h.color || ELEM_COLOR[h.elem] || '#f55';
    ring(h.x, h.y, h.r, color, .3); burst(h.x, h.y, color, h.quiet ? 6 : 14);
    if (h.shake) G.shake = h.shake;
    if (h.enemy) {
      if (dist(h, p) < h.r + p.r * .5) hurtPlayer(h.dmg, h.elem);
      if (h.leave) z.hazards.push({ pool: true, enemy: true, x: h.x, y: h.y, r: h.r, life: 4, tick: 0, dmg: h.dmg * .3, elem: 'chaos' });
    } else z.mobs.filter(m => m.hp > 0 && dist(h, m) < h.r + m.r).forEach(m => hitMob(m, h.info, h.scale));
    if (!h.quiet) sfx('boom');
  }
  z.hazards = z.hazards.filter(h => h.pool ? h.life > 0 : !h.done);
}

// ---------- IA ----------
function enemyShot(m, ang, speed, dmg, elem, life = 2.2) {
  const shot = { enemy: true, x: m.x, y: m.y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, dmg, elem, r: .22, life, color: m.def.web ? '#eaf6fa' : elem === 'phys' ? '#e8dcc0' : ELEM_COLOR[elem], ...(m.def.web && { web: m.def.web }) };
  G.zone.shots.push({ ...shot });
  if (hosting()) sendToMap(G.zone, { t: 'shot', at: zoneKey(G.zone), shot });
}
function danger(x, y, r, delay, dmg, elem, extra = {}) {
  const area = { x, y, r, delay, t: delay, dmg, elem, enemy: true, ...extra };
  G.zone.hazards.push({ ...area });
  if (hosting()) sendToMap(G.zone, { t: 'danger', at: zoneKey(G.zone), area });
}
const meleeElem = m => m.mods.includes('burning') ? 'fire' : m.mods.includes('freezing') ? 'cold' : m.mods.includes('shocking') ? 'light' : null;

function bossAI(m, dt, d) {
  const p = G.p, z = G.zone;
  const enraged = m.hp < m.maxHp * RULES.boss.rage, elem = m.def.elem;
  if (m.act) {
    m.act.t -= dt;
    if (m.act.type === 'leap') { if (m.act.t <= 0) { m.x = m.act.x; m.y = m.act.y; m.act = null; } return; }
    if (m.act.type === 'charging') {
      const bx = m.x, by = m.y;
      moveBody(m, m.act.dx * 11 * dt, m.act.dy * 11 * dt);
      if (!m.act.hit && dist(m, p) < m.r + p.r + .3) { hurtPlayer(m.dmg * RULES.boss.charge); m.act.hit = true; }
      if (Math.hypot(m.x - bx, m.y - by) < 3 * dt) m.act.t = 0;
    }
    if (m.act.t <= 0) {
      if (m.act.type === 'charge') m.act = { type: 'charging', t: .7, dx: m.act.dx, dy: m.act.dy };
      else if (m.act.type === 'spiral' && m.act.n > 0) {
        m.act.n--; m.act.a += .42; m.act.t = .1;
        for (let k = 0; k < (enraged ? 3 : 2); k++) enemyShot(m, m.act.a + k * Math.PI * 2 / (enraged ? 3 : 2), 6, m.dmg * RULES.boss.spiral, elem);
      } else m.act = null;
    }
    return;
  }
  m.cd -= dt * (enraged ? RULES.boss.rageHaste : 1);
  if (d > m.r + 1.2) {
    const dir = lineClear(m, p) ? [(p.x - m.x) / d, (p.y - m.y) / d] : flowDir(m);
    if (dir) moveBody(m, dir[0] * m.spd * dt * (m.chill > 0 ? .8 : 1), dir[1] * m.spd * dt * (m.chill > 0 ? .8 : 1));
  }
  m.face = Math.atan2(p.y - m.y, p.x - m.x);
  if (m.cd > 0) return;
  m.cd = rand(...RULES.boss.wait);
  const move = d < 3 && Math.random() < RULES.boss.closeMelee ? 'melee' : pick(m.def.moves);
  switch (move) {
    case 'melee': danger(m.x + Math.cos(m.face) * 1.6, m.y + Math.sin(m.face) * 1.6, 2, .75, m.dmg * RULES.boss.melee, 'phys'); m.act = { type: 'wait', t: .9 }; break;
    case 'slam':
      for (let i = 1; i <= 5; i++) danger(m.x + Math.cos(m.face) * i * 1.8, m.y + Math.sin(m.face) * i * 1.8, 1.3 + i * .12, .6 + i * .16, m.dmg * RULES.boss.slam, 'fire', { shake: 3 });
      m.act = { type: 'wait', t: 1.2 }; break;
    case 'charge':
      for (let i = 1; i <= 6; i++) z.fx.push({ type: 'warn', x: m.x + Math.cos(m.face) * i, y: m.y + Math.sin(m.face) * i, r: .7, t: .7, max: .7 });
      m.act = { type: 'charge', t: .7, dx: Math.cos(m.face), dy: Math.sin(m.face) }; break;
    case 'ring': {
      const n = enraged ? 22 : 16, off = rand(0, 1);
      for (let i = 0; i < n; i++) enemyShot(m, off + i * Math.PI * 2 / n, 5.5, m.dmg * RULES.boss.ring, elem, 3);
      m.act = { type: 'wait', t: .6 }; break;
    }
    case 'spiral': m.act = { type: 'spiral', t: .4, n: enraged ? 26 : 18, a: m.face }; break;
    case 'pools':
      danger(p.x, p.y, 1.8, 1, m.dmg * RULES.boss.pools, 'chaos', { leave: true });
      for (let i = 0; i < (enraged ? 5 : 3); i++) danger(p.x + rand(-4, 4), p.y + rand(-4, 4), 1.5, rand(.9, 1.5), m.dmg * RULES.boss.pools, 'chaos', { leave: true });
      break;
    case 'spawn':
      if (z.mobs.filter(o => o.hp > 0 && o.type === 'skitter').length < 10)
        for (let i = 0; i < 4; i++) {
          let x = m.x + rand(-2, 2), y = m.y + rand(-2, 2);
          if (!fits(x, y, .3)) { x = m.x; y = m.y; }
          spawnMob(z, 'skitter', x, y, 'normal').aggro = true;
          ring(x, y, .8, '#9fdc4a', .4);
        }
      break;
    case 'meteors':
      danger(p.x, p.y, 2.2, 1.1, m.dmg * RULES.boss.meteor, 'fire', { shake: 5 });
      for (let i = 0; i < (enraged ? 9 : 6); i++) danger(p.x + rand(-6, 6), p.y + rand(-6, 6), 1.7, rand(1, 2), m.dmg * RULES.boss.meteors, 'fire');
      break;
    case 'cross': {
      const off = Math.random() < .5 ? 0 : Math.PI / 4, arms = enraged ? 8 : 4;
      for (let a = 0; a < arms; a++) for (let i = 1; i <= 5; i++) {
        const ang = off + a * Math.PI * 2 / arms;
        danger(m.x + Math.cos(ang) * i * 1.5, m.y + Math.sin(ang) * i * 1.5, .9, .8 + i * .08, m.dmg * RULES.boss.cross, elem);
      }
      m.act = { type: 'wait', t: 1.2 }; break;
    }
    case 'volley': {
      const n = enraged ? 9 : 5;
      for (let i = 0; i < n; i++) enemyShot(m, m.face + (i - (n - 1) / 2) * .2, 8, m.dmg * RULES.boss.volley, elem);
      m.act = { type: 'wait', t: .5 }; break;
    }
    case 'nova':
      // concentric waves: step between them
      for (let k = 1; k <= (enraged ? 4 : 3); k++) for (let i = 0; i < k * 7; i++) {
        const ang = i * Math.PI * 2 / (k * 7);
        danger(m.x + Math.cos(ang) * k * 2.2, m.y + Math.sin(ang) * k * 2.2, .7, .5 + k * .45, m.dmg * RULES.boss.nova, elem, { quiet: true });
      }
      m.act = { type: 'wait', t: 1.6 }; break;
    case 'leap': {
      const x = p.x, y = p.y;
      danger(x, y, 2.8, .9, m.dmg * RULES.boss.leap, elem, { shake: 7 });
      if (fits(x, y, .45)) m.act = { type: 'leap', t: .9, x, y };
      break;
    }
    case 'blink': {
      ring(m.x, m.y, 2, '#b98cff', .4);
      for (let i = 0; i < 20; i++) {
        const x = p.x + rand(-5, 5), y = p.y + rand(-5, 5);
        if (fits(x, y, .45) && Math.hypot(x - p.x, y - p.y) > 2) { m.x = x; m.y = y; break; }
      }
      danger(m.x, m.y, 2.6, .8, m.dmg * RULES.boss.blink, 'cold');
      m.act = { type: 'wait', t: .9 }; break;
    }
  }
}

// With both players on the host's own floor each monster goes for the nearer one.
function updateMobs(dt) {
  const z = G.zone, self = G.p;
  // on the host, monsters go after whoever is nearest among all who are on their floor
  const others = hosting() ? matesIn(z).filter(o => o !== self && !o.down) : [];
  const flows = others.length ? z.flows || (z.flows = new Map()) : null;
  if (others.length) {
    const flow = z.flow, stale = z.otherT === undefined || G.t - z.otherT > .3;
    if (stale) z.otherT = G.t;
    for (const o of others) {
      o.x = o.tx; o.y = o.ty;
      if (!stale && flows.has(o.id)) continue;
      if (!flows.has(o.id)) flows.set(o.id, new Int16Array(flow.length));
      z.flow = flows.get(o.id); G.p = o; updateFlow(); G.p = self; z.flow = flow;
    }
  }
  const up = p => p.remote ? !p.down : p.life > 0;
  if (z.bait && G.t > z.bait.until) z.bait = null;
  for (const m of z.mobs) {
    if (m.hp <= 0) continue;
    // a lure in sight comes before any hero
    if (z.bait && m.rank !== 'boss' && dist(m, z.bait) < MADE.baitRange && lineClear(m, z.bait)) { G.p = z.bait; try { updateMob(m, dt, z.bait, z); } finally { G.p = self; } continue; }
    let near = self;
    for (const o of others) if (!up(near) || dist(m, o) < dist(m, near)) near = o;
    if (near === self) { updateMob(m, dt, self, z); continue; }
    const flow = z.flow;
    G.p = near; z.flow = flows.get(near.id);
    try { updateMob(m, dt, near, z); } finally { z.flow = flow; G.p = self; }
  }
  separateMobs(z);
}
function updateMob(m, dt, p, z) {
  {
    m.flash -= dt; m.chill -= dt; m.shock -= dt;
    m.freezeAcc = m.freezeAcc < 0 ? m.freezeAcc + dt * .1 : Math.max(0, m.freezeAcc - dt * .12);
    m.stunAcc = m.stunAcc < 0 ? m.stunAcc + dt * .1 : Math.max(0, m.stunAcc - dt * .12);
    if (m.ignite) {
      m.hp -= m.ignite.dps * dt; m.ignite.t -= dt;
      if (Math.random() < dt * 8) burst(m.x, m.y, '#ff8a30', 1);
      if (m.ignite.t <= 0) m.ignite = null;
      if (m.hp <= 0) { killMob(m); return; }
    }
    if (m.mods.includes('regen') && m.hp < m.maxHp) m.hp = Math.min(m.maxHp, m.hp + m.maxHp * RULES.foes.regen * dt);
    const d = dist(m, p);
    if (!m.aggro) {
      if (!hiding(m) && d < (m.rank === 'boss' ? RULES.foes.bossSight : RULES.foes.sight) && lineClear(m, p)) {
        m.aggro = true;
        if (m.rank !== 'boss') z.mobs.forEach(o => { if (dist(o, m) < 4 && o.rank !== 'boss' && o.type !== 'mimic') o.aggro = true; });
      }
      return;
    }
    if (m.freeze > 0) { m.freeze -= dt; return; }
    if (m.stun > 0) { m.stun -= dt; return; }
    if (m.rank === 'boss') { bossAI(m, dt, d); return; }

    const def = m.def, slow = m.chill > 0 ? .65 : 1;
    if (m.lunge) {
      m.lunge.t -= dt;
      moveBody(m, m.lunge.dx * 12 * dt, m.lunge.dy * 12 * dt);
      if (!m.lunge.hit && dist(m, p) < m.r + p.r + .25) { m.lunge.hit = true; hurtPlayer(m.dmg, meleeElem(m) || m.def.elem || 'phys', true); }
      if (m.lunge.t <= 0) m.lunge = null;
      return;
    }
    if (m.wind > 0) {
      m.wind -= dt * slow;
      if (m.wind > 0) return;
      // l'attacco parte
      const el = meleeElem(m);
      if (def.ai === 'melee') { if (dist(m, p) < def.range + m.r + .35) hurtPlayer(m.dmg, el || 'phys', true); }
      else if (def.ai === 'ranged') {
        const a = Math.atan2(p.y - m.y, p.x - m.x), n = m.rank === 'rare' ? 3 : 1;
        for (let i = 0; i < n; i++) enemyShot(m, a + (i - (n - 1) / 2) * .22, def.pspd, m.dmg, el || def.elem);
      } else if (def.ai === 'bomb') { m.hp = 0; danger(m.x, m.y, 2.1, .05, m.dmg, 'fire'); burst(m.x, m.y, m.color, 20); killMob(m); }
      else if (def.ai === 'lunge') m.lunge = { t: def.leap || .42, dx: Math.cos(m.face), dy: Math.sin(m.face) };
      m.cd = def.ai === 'ranged' ? rand(1.4, 2.4) : def.ai === 'lunge' ? rand(1.6, 2.6) : rand(.5, 1.1);
      return;
    }
    m.cd -= dt * slow;
    const see = d < 10 && lineClear(m, p);
    m.face = Math.atan2(p.y - m.y, p.x - m.x);
    const reach = def.ai === 'ranged' || def.ai === 'lunge' ? def.range : def.range + m.r - .2;
    if (d < reach && see && m.cd <= 0) {
      m.wind = def.wind;
      if (def.ai === 'slam') { danger(m.x + Math.cos(m.face) * 1.4, m.y + Math.sin(m.face) * 1.4, 1.7, def.wind / slow, m.dmg, meleeElem(m) || 'phys'); m.cd = 2.2; }
      return;
    }
    const stop = def.ai === 'ranged' ? see && d < def.range * .8 : d < m.r + p.r + .2;
    if (!stop) {
      const dir = see ? [(p.x - m.x) / d, (p.y - m.y) / d] : flowDir(m);
      if (dir) moveBody(m, dir[0] * m.spd * slow * dt, dir[1] * m.spd * slow * dt);
    }
  }
}
function separateMobs(z) {
  // separazione tra mostri
  const live = z.mobs.filter(m => !hiding(m)).filter(m => m.hp > 0 && m.aggro);
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
    const a = live[i], b = live[j], dx = b.x - a.x, dy = b.y - a.y, min = (a.r + b.r) * .85;
    const d2 = dx * dx + dy * dy;
    if (d2 < min * min && d2 > .0001) {
      const d = Math.sqrt(d2), push = (min - d) / d * .25;
      if (a.rank !== 'boss') moveBody(a, -dx * push, -dy * push);
      if (b.rank !== 'boss') moveBody(b, dx * push, dy * push);
    }
  }
  z.mobs = z.mobs.filter(m => m.hp > 0);
}
