'use strict';
// HUD, panels (inventory, vendor, help) and full screens.

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function log(msg, cls = '') {
  const el = document.createElement('div');
  el.className = cls; el.textContent = msg;
  $('log').appendChild(el);
  while ($('log').children.length > 7) $('log').firstChild.remove();
  setTimeout(() => el.remove(), 6000);
}

const COIN = iconImg('coins').replace('class="px"', 'class="px coin"');

// ---------- HUD ----------
function updateHud() {
  const p = G.p, st = p.stats, z = G.zone;
  $('lifeFill').style.height = clamp(p.life / st.maxLife * 100, 0, 100) + '%';
  $('esFill').style.height = st.maxEs ? clamp(p.es / st.maxEs * 100, 0, 100) + '%' : '0';
  // on the phone the bars are upright, so the fraction is stacked too
  const frac = (a, b) => `${a}\n──\n${b}`;
  $('lifeText').textContent = frac(Math.ceil(Math.max(0, p.life)), st.maxLife) + (st.maxEs ? `\n🛡${Math.ceil(p.es)}` : '');
  $('manaFill').style.height = clamp(p.mana / Math.max(1, st.maxMana) * 100, 0, 100) + '%';
  $('manaText').textContent = frac(Math.floor(p.mana), st.maxMana);
  const weak = debuff(), mark = weak ? `${DEBUFFS[weak].icon} ${DEBUFFS[weak].name}` : '';
  if ($('debuff').textContent !== mark) $('debuff').textContent = mark;
  $('zoneName').textContent = z.biome;
  $('zoneSub').textContent = z.name;
  updateFloors(z);
  const b = z.boss;
  const show = b && b.hp > 0 && b.aggro;
  $('bossBar').classList.toggle('hidden', !show);
  if (show) { $('bossName').textContent = b.name; $('bossFill').style.width = b.hp / b.maxHp * 100 + '%'; }
}

// The thin bar on top: the floors gone through, where you are, and up to the next guardian.
const FLOORS_SHOWN = 12;
function updateFloors(z) {
  const bar = $('floors'), here = z.town ? -1 : z.idx;
  if (bar.dataset.at === String(here)) return;
  bar.dataset.at = here;
  document.body.classList.toggle('in-dungeon', here >= 0);
  if (here < 0) { bar.innerHTML = ''; return; }
  const last = Math.ceil((here + 1) / BOSS_EVERY) * BOSS_EVERY, first = Math.max(1, last - FLOORS_SHOWN + 1);
  let html = first > 1 ? '<s>…</s>' : '';
  for (let f = first; f <= last; f++) {
    const boss = f % BOSS_EVERY === 0, state = f <= here ? 'done' : f === here + 1 ? 'now' : 'next';
    html += `<i class="${state}${boss ? ' boss' : ''}">${boss ? '☠\uFE0E' : f}</i>`;
  }
  bar.innerHTML = html;
}

const statLine = (k, v) => (STAT_TEXT[k] || k + ' #').replace('+#', (v < 0 ? '' : '+') + v).replace('#', v);
function itemTip(it, title = '') {
  let h = `<div class="tip">${title ? `<div class="sub">${title}</div>` : ''}<div class="name r-${it.rarity}">${esc(it.name)}</div>`;
  if (it.name !== it.base) h += `<div class="r-${it.rarity}">${esc(it.base)}</div>`;
  h += `<div class="r-${it.rarity} tier">${TIERS[tierOf(it.rarity)].label}</div><div class="sub">${SLOTS[it.slot === 'ring' ? 'ring1' : WPN.includes(it.slot) ? 'weapon' : it.slot]}</div><hr>`;
  if (WPN.includes(it.slot)) { // the second attack that comes with this weapon
    const id = secondaryOf(it), sk = SKILLS[id];
    h += id ? `<div class="up">Secondario: ${sk.icon} ${sk.name} · ${sk.cost} mana</div><div class="sub">${sk.desc}</div>` : '<div class="sub">Nessun attacco secondario</div>';
  }
  if (it.skill && SKILLS[it.skill].relic) {
    const sk = SKILLS[it.skill];
    h += `<div class="up">Abilità: ${sk.icon} ${sk.name} · ricarica ${sk.cd} s, niente mana</div><div class="sub">${sk.desc}</div>`;
  } else if (it.skill) {
    const owner = Object.values(CLASSES).find(c => c.skills.includes(it.skill)), ready = CLASSES[G.p.cls].skills.includes(it.skill);
    h += `<div class="${ready ? 'up' : 'down'}">Abilità attiva: ${SKILLS[it.skill].icon} ${SKILLS[it.skill].name}${ready ? '' : ` (serve ${{ sword: 'la spada', staff: 'il bastone', bow: 'l\'arco' }[owner.weapon]})`}</div>`;
  }
  if (it.dmg) h += `<div>Danno ${it.dmg[0]}–${it.dmg[1]} · ${it.aps} att/s</div>`;
  for (const k in it.imp) h += `<div class="imp">${statLine(k, it.imp[k])}</div>`;
  if (modCount(it)) h += '<hr>';
  for (const k in it.mods) h += `<div class="mod">${statLine(k, it.mods[k])}</div>`;
  if (it.relic && RELICS[it.relic]) h += `<div class="relic">✦ Cimelio: ${RELICS[it.relic].desc}</div>`;
  if (it.flavor) h += `<div class="flavor">${esc(it.flavor)}</div>`;
  return h + '</div>';
}
// ---------- Pannelli ----------
// fromMenu: opened from the MENU list, so going back returns to the list
let openPanel = null, panelFromMenu = false;
function togglePanel(name) {
  if (G.mode !== 'play') return;
  if (openPanel === name) return closePanel();
  openPanel = name; panelFromMenu = false;
  $('panel').classList.remove('hidden');
  renderPanel();
}
function closePanel() {
  openPanel = null;
  $('panel').classList.add('hidden');
  save();
}
function renderPanel() {
  if (!openPanel) return;
  $('panel').dataset.view = openPanel; // each one has its own look, see skin.css
  $('panel').classList.toggle('shopview', openPanel === 'vendor');
  $('panel').classList.toggle('craftview', openPanel === 'craft');
  ({ inv: renderInventory, stats: renderStats, vendor: renderVendor, stash: renderStash, bestiary: renderBestiary, map: renderMap, quest: renderQuest, craft: renderCraft })[openPanel]();
}
// Indietro / B: back to the MENU list if the section was opened from there
function leavePanel() {
  const toMenu = panelFromMenu;
  closePanel();
  if (toMenu) showMenu();
}
function panelShell(title, body) {
  $('panel').innerHTML = `<div class="head"><h2>${title}</h2><button id="closeBtn">${panelFromMenu ? 'Indietro' : 'Chiudi'}</button></div>${body}`;
  $('closeBtn').onclick = leavePanel;
}

const itemIcon = it => iconImg(artKey(it));
function equipSlotFor(it) {
  if (WPN.includes(it.slot)) return 'weapon';
  if (it.slot === 'ring') return !G.p.equip.ring1 ? 'ring1' : !G.p.equip.ring2 ? 'ring2' : 'ring1';
  return it.slot;
}

// ---------- Is it an upgrade? ----------
// Overall strength of the character as it would be with `equip`: damage times toughness, plus a little for utility.
function strength(equip) {
  const q = { ...G.p, equip, buff: 0 };
  q.cls = classOf(q);
  const st = q.stats = computeStats(q), hit = skillInfo(CLASSES[q.cls].skills[0], q);
  const dps = hit.avg / hit.time * (1 + st.critChance * (st.critMult - 1));
  const tough = (st.maxLife + st.maxEs) * (1 + st.armour / 200 + st.evasion / 300) * (1 + (st.fireRes + st.coldRes + st.lightRes) / 300);
  const utility = 1 + (st.moveSpeed || 0) / 300 + (st.dex + st.maxMana / 5) / 600 + ((st.rarity || 0) + (st.leech || 0) * 20 + st.lifeRegen * 2) / 600;
  return dps * tough * utility;
}
// Green arrow: better than what is worn in its place (rings: better than one of the two).
function isUpgrade(it) {
  const p = G.p, worn = p.equip.weapon;
  if (WPN.includes(it.slot) && worn && worn.slot !== it.slot) return false; // another weapon is a change of style, not an upgrade
  const slots = WPN.includes(it.slot) ? ['weapon'] : it.slot === 'ring' ? ['ring1', 'ring2'] : [it.slot];
  const now = strength(p.equip);
  return slots.some(s => strength({ ...p.equip, [s]: it }) > now * 1.01);
}
const upgradeMark = it => isUpgrade(it) ? '<i class="better"></i>' : '';

// the figure behind the worn equipment (150 x 312, the same box as the slots in the stylesheet)
const DOLL = `<svg viewBox="0 0 150 312"><circle cx="75" cy="64" r="24"/><path d="M45 98Q75 86 105 98L118 186 104 190 96 136 96 194 102 304 82 304 75 222 68 304 48 304 54 194 54 136 46 190 32 186Z"/></svg>`;

function renderInventory() {
  const p = G.p;
  const cell = (it, attrs, label = '') => it
    ? `<div class="cell ${it.rarity}" ${attrs}>${itemIcon(it)}${it.skill ? '<i class="gives">✦</i>' : ''}${attrs.startsWith('data-i') ? upgradeMark(it) : ''}${it.skill && attrs.startsWith('data-eq') && sameAction(p.map.y, { skill: it.skill }) ? `<i class="ymark">${keyName('y', 'Y')}</i>` : ''}</div>`
    : `<div class="cell${label ? ' ghost' : ''}" ${attrs}>${label}</div>`;
  // an empty slot shows the shape of what goes in it
  const ghost = { weapon: 'sword', amulet: 'amulet', helmet: 'helmet', chest: 'chest', gloves: 'gloves', boots: 'boots', belt: 'belt', ring1: 'ring', ring2: 'ring' };
  const equip = Object.keys(SLOTS).map(s => cell(p.equip[s], `data-eq="${s}"`, iconImg(ghost[s]))).join('');
  const tools = Object.keys(TOOLS).map(k => `<div class="cell${hasTool(k) ? '' : ' ghost'}" data-slot-tool="${k}">${toolIcon(k)}</div>`).join('');
  // consumables sit in the bag like every other object, one cell per kind
  const supplies = Object.entries(SUPPLIES).filter(([k]) => p.supplies[k]);
  let grid = supplies.map(([k, s]) => `<div class="cell supply" data-sup="${k}">${s.icon}${s.unique ? '' : `<b>${p.supplies[k]}</b>`}${sameAction(p.map.y, { supply: k }) ? `<i class="ymark">${keyName('y', 'Y')}</i>` : ''}</div>`).join('');
  for (let i = 0; i < Math.max(p.inv.length, bagSize(p) - supplies.length); i++) grid += cell(p.inv[i], `data-i="${i}"`);
  panelShell(`<span class="money big">${COIN} ${p.gold}</span>`, `<div class="cols">
    <div><div class="equip doll">${DOLL}${equip}</div><div class="toolrow">${tools}</div></div>
    <div><div class="hint">Borsa ${bagUsed(p)}/${bagSize(p)}</div><div class="grid">${grid}</div></div>
  </div>`);

  // A opens the card, Z acts at once: use a consumable, wear or take off an item
  const root = $('panel');
  root.querySelectorAll('[data-sup]').forEach(el => {
    el.onclick = () => supplySheet(el.dataset.sup);
    el.quick = () => quickUse(el.dataset.sup);
  });
  root.querySelectorAll('[data-slot-tool]').forEach(el => el.onclick = () => {
    const k = el.dataset.slotTool, t = TOOLS[k];
    openSheet(`<div class="tip"><div class="name">${toolIcon(k)} ${t.name}</div><div class="sub">Attrezzo ${t.desc}.${hasTool(k) ? '' : ' Non ce l\'hai.'}</div></div><div class="acts"><button data-a="x">Chiudi</button></div>`, () => {});
  });
  root.querySelectorAll('[data-i], [data-eq]').forEach(el => {
    const inBag = el.dataset.i !== undefined;
    const it = inBag ? p.inv[+el.dataset.i] : p.equip[el.dataset.eq];
    if (!it) return;
    el.onclick = () => itemSheet(it, inBag, el.dataset.eq);
    el.quick = () => toggleWear(it, inBag, el.dataset.eq);
  });
}

function quickUse(kind) {
  if (useSupply(kind)) { updateHud(); updateGbc(); if (openPanel) renderPanel(); }
}
// from the bag it gets worn, what is worn goes back into the bag
function toggleWear(it, inBag, slotName) {
  const p = G.p;
  if (inBag) {
    const slot = equipSlotFor(it), worn = p.equip[slot];
    p.inv.splice(p.inv.indexOf(it), 1);
    if (worn) p.inv.push(worn);
    p.equip[slot] = it;
  } else {
    if (bagFull(p)) return log('Borsa piena.');
    p.inv.push(it); delete p.equip[slotName];
  }
  sfx('loot'); refresh(); save(); renderPanel();
}

// ---------- The quick slot on Y ----------
const sameAction = (a, b) => !!a && a.supply === b.supply && a.skill === b.skill;
const mapButtons = action => `<div class="maps"><button data-map="y" class="${sameAction(G.p.map.y, action) ? 'active' : ''}">${sameAction(G.p.map.y, action) ? `Togli da ${keyName('y', 'Y')}` : `Assegna a ${keyName('y', 'Y')}`}</button></div>`;
// Y holds one thing: assigning replaces it, doing it again frees the button.
function toggleMap(key, action) {
  const was = sameAction(G.p.map[key], action);
  delete G.p.map[key];
  if (!was) G.p.map[key] = action;
  save(); updateGbc();
}

function openSheet(html, onAction) {
  document.querySelector('.sheet')?.remove();
  const d = document.createElement('div');
  d.className = 'sheet';
  d.innerHTML = html;
  $('panel').appendChild(d);
  d.querySelectorAll('[data-a], [data-map]').forEach(b => b.onclick = () => { d.remove(); onAction(b.dataset); });
}

function supplySheet(kind) {
  const s = SUPPLIES[kind];
  openSheet(`<div class="tip"><div class="name">${s.icon} ${s.name}</div><div class="sub">${s.desc}</div></div>
    <div class="acts">${s.material ? '' : '<button data-a="use">Usa</button>'}<button data-a="drop">Getta</button><button data-a="x">Chiudi</button></div>${s.material ? '' : s.portal ? `<div class="hint">${keyName('select', 'SELECT')} apre il portale.</div>` : mapButtons({ supply: kind })}`, data => {
    if (data.map) { toggleMap(data.map, { supply: kind }); renderPanel(); return supplySheet(kind); }
    if (data.a === 'drop') { dropSupply(kind); updateGbc(); return renderPanel(); }
    if (data.a === 'use') quickUse(kind);
  });
}

// Two cards side by side: what is worn on the left, what is being looked at on the right.
function compareTips(worn, other) {
  const column = (cls, label, it) => `<div class="${cls}"><h4>${label}</h4>${itemTip(it)}</div>`;
  return `<div class="compare">${column('worn', '✓ INDOSSATO', worn)}${column('new', isUpgrade(other) ? '▲ NUOVO · migliore' : 'NUOVO', other)}</div>`;
}

// The sword you start with can be thrown away once you have another weapon.
const lastWeapon = (it, more = []) => !!it && !!it.starter && ![G.p.equip.weapon, ...G.p.inv, ...more].some(o => o && o !== it && WPN.includes(o.slot));

// Card of an item with its actions
function itemSheet(it, inBag, slotName) {
  const p = G.p, old = inBag ? p.equip[equipSlotFor(it)] : null;
  const usable = it.skill && (SKILLS[it.skill].relic || CLASSES[p.cls].skills.includes(it.skill));
  openSheet(`<div class="acts">
      <button data-a="use">${inBag ? 'Equipaggia' : 'Togli'}</button><button data-a="drop">Getta</button><button data-a="x">Chiudi</button></div>
    ${usable ? (inBag ? `<div class="hint">Equipaggialo per assegnarlo a ${keyName('y', 'Y')}.</div>` : mapButtons({ skill: it.skill })) : ''}
    ${old ? compareTips(old, it) : itemTip(it, inBag ? '' : 'Indossato')}`, data => {
    if (data.map) { toggleMap(data.map, { skill: it.skill }); renderPanel(); return itemSheet(it, inBag, slotName); }
    if (data.a === 'x') return;
    if (data.a === 'use') return toggleWear(it, inBag, slotName);
    if (lastWeapon(it, p.world.stash)) return log('È la tua unica arma: non puoi gettarla.');
    if (inBag) p.inv.splice(p.inv.indexOf(it), 1); else delete p.equip[slotName];
    dropOnFloor({ type: 'item', item: it });
    refresh(); save(); renderPanel();
  });
}

// The whole floor as explored so far; it keeps updating while you walk.
function renderMap() {
  panelShell(`${G.zone.biome} · ${G.zone.name}`, '<canvas id="bigMap"></canvas>');
  const map = $('bigMap');
  map.width = map.clientWidth * 2; map.height = map.clientHeight * 2; // sharp on a phone
  drawMinimap(map, true);
}

function renderStats() {
  const p = G.p, st = p.stats;
  const blocks = [
    ['Vigore', [['Vita', st.maxLife], ['Mana', st.maxMana], ['Scudo', st.maxEs], ['Forza', st.str], ['Destrezza', st.dex], ['Intelligenza', st.int]]],
    ['Attacco', [['Danno base', Math.round(skillInfo(CLASSES[p.cls].skills[0]).avg)], ['Critico', (st.critChance * 100).toFixed(1) + '%'], ['Rarità oggetti', '+' + (st.rarity || 0) + '%']]],
    ['Difesa', [['Armatura', st.armour], ['Evasione', st.evasion], ['Res. fuoco', st.fireRes + '%'], ['Res. gelo', st.coldRes + '%'], ['Res. fulmine', st.lightRes + '%']]],
    ['Viaggio', [['Movimento', '+' + st.moveSpeed + '%'], ['Schivata', '+' + Math.round((rollPower() - 1) * 100) + '%'], ['Uccisioni', p.kills], ['Morti', p.deaths], ['Piano più fondo', (p.world.deepest || 0) + 1]]]];
  panelShell('Statistiche', `<div class="charsheet"><div class="who"><canvas width="36" height="36"></canvas><b>${esc(p.name || 'Senza nome')}</b><small>${CLASSES[p.cls].name}</small></div>
    <div class="pages">${blocks.map(([title, rows]) => `<div class="block"><h4>${title}</h4>${rows.map(r => `<div><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}</div>`).join('')}</div></div>`);
  // the hero as he is dressed now, weapon in hand
  const g = $('panel').querySelector('.who canvas').getContext('2d'), img = heroSprite(lookOf(p), false, 0), w = p.equip.weapon;
  g.imageSmoothingEnabled = false;
  g.drawImage(img, 18 - img.width / 2, 33 - img.height);
  if (w) { const held = weaponSprite(artKey(w), -Math.PI / 2 - .5); g.drawImage(held, 13 - held.width / 2, 27 - held.height / 2); }
}
function renderStash() {
  const p = G.p, w = p.world;
  const cells = (items, supplies, side, size) => {
    const stacks = Object.entries(supplies).filter(([, n]) => n > 0);
    let html = stacks.map(([k, n]) => `<div class="cell supply" data-${side}-sup="${k}">${SUPPLIES[k].icon}${SUPPLIES[k].unique ? '' : `<b>${n}</b>`}</div>`).join('');
    for (let i = 0; i < Math.max(items.length, size - stacks.length); i++) {
      const it = items[i];
      html += it ? `<div class="cell ${it.rarity}" data-${side}="${i}">${itemIcon(it)}${it.skill ? '<i class="gives">✦</i>' : ''}${upgradeMark(it)}</div>` : `<div class="cell" data-${side}="${i}"></div>`;
    }
    return html;
  };
  panelShell('Deposito', `<div class="hint">${keyName('x', 'X')}: sposta al volo · ${keyName('a', 'A')}: dettagli</div><div class="two">
    <div><h3>Deposito ${w.stash.length + stacksIn(w.stashSupplies)}/${stashSize()}</h3><div class="grid">${cells(w.stash, w.stashSupplies, 'box', stashSize())}</div></div>
    <div><h3>Borsa ${bagUsed(p)}/${bagSize(p)}</h3><div class="grid">${cells(p.inv, p.supplies, 'bag', bagSize(p))}</div></div></div>`);
  const boxFull = () => w.stash.length + stacksIn(w.stashSupplies) >= stashSize();
  const move = (from, to, i, full) => {
    if (!from[i]) return;
    if (full()) return log('Non c\'è più spazio.');
    if (NET.home) {
      if (from === w.stash) return netSend({ t: 'stashTake', uid: from[i].uid, then: 'bag' });
      netSend({ t: 'stashPut', item: from.splice(i, 1)[0] }); sfx('loot'); save(); return renderPanel();
    }
    to.push(from.splice(i, 1)[0]); sfx('loot'); save(); renderPanel();
  };
  const moveStack = (from, to, k, full) => {
    if (!to[k] && full()) return log('Non c\'è più spazio.');
    if (NET.home) {
      if (from === w.stashSupplies) return netSend({ t: 'stashTake', kind: k, then: 'bag' });
      netSend({ t: 'stashPut', kind: k, n: from[k] }); delete from[k]; sfx('loot'); save(); return renderPanel();
    }
    to[k] = (to[k] || 0) + from[k]; delete from[k]; sfx('loot'); save(); renderPanel(); };
  // every full cell can be moved at once (Z) or opened to read it first (A)
  const root = $('panel');
  // wear an item straight from either side: what was worn takes its place there
  const equipFrom = (list, i) => {
    if (NET.home && list === w.stash) return netSend({ t: 'stashTake', uid: list[i].uid, then: 'equip' });
    const it = list[i], slot = equipSlotFor(it), old = p.equip[slot];
    list.splice(i, 1);
    if (old) list.push(old);
    p.equip[slot] = it;
    sfx('loot'); refresh(); save(); renderPanel();
  };
  // drink or apply a consumable, also one that is lying in storage
  const useFrom = (supplies, kind) => {
    if (NET.home && supplies === w.stashSupplies) return netSend({ t: 'stashTake', kind, then: 'use' });
    if (supplies !== p.supplies) { supplies[kind]--; p.supplies[kind] = (p.supplies[kind] || 0) + 1; }
    if (!useSupply(kind) && supplies !== p.supplies) { p.supplies[kind]--; supplies[kind]++; }
    if (supplies[kind] <= 0) delete supplies[kind];
    updateHud(); save(); if (openPanel) renderPanel();
  };
  // what "Getta" does for the thing in a cell, whichever side it is on
  // only your one and only weapon cannot be thrown away
  const starter = el => lastWeapon(el.hasAttribute('data-box') ? w.stash[el.getAttribute('data-box')] : el.hasAttribute('data-bag') ? p.inv[el.getAttribute('data-bag')] : null, w.stash);
  const discard = el => starter(el) ? null : () => {
    if (NET.home && el.hasAttribute('data-box')) return netSend({ t: 'stashTake', uid: w.stash[el.getAttribute('data-box')].uid, then: 'drop' });
    if (NET.home && el.hasAttribute('data-box-sup')) return netSend({ t: 'stashTake', kind: el.getAttribute('data-box-sup'), then: 'drop' });
    for (const [attr, list] of [['data-box', w.stash], ['data-bag', p.inv]])
      if (el.hasAttribute(attr)) { const [it] = list.splice(+el.getAttribute(attr), 1); dropOnFloor({ type: 'item', item: it }); return renderPanel(); }
    for (const [attr, supplies] of [['data-box-sup', w.stashSupplies], ['data-bag-sup', p.supplies]])
      if (el.hasAttribute(attr)) { const k = el.getAttribute(attr), n = supplies[k]; delete supplies[k]; dropOnFloor({ type: 'supply', kind: k, n }); return renderPanel(); }
  };
  const bind = (selector, card, transfer, label, action) => root.querySelectorAll(selector).forEach(el => {
    const html = card(el);
    if (!html) return;
    el.quick = () => transfer(el);
    el.onclick = () => {
      const extra = action && action(el), bin = discard(el);
      openSheet(`${html}<div class="acts"><button data-a="move">${label}</button>${extra ? `<button data-a="act">${extra[0]}</button>` : ''}${bin ? '<button data-a="drop">Getta</button>' : ''}<button data-a="x">Chiudi</button></div>`,
        data => { if (data.a === 'move') transfer(el); else if (data.a === 'act') extra[1](); else if (data.a === 'drop') bin(); });
    };
  });
  const supplyCard = k => `<div class="tip"><div class="name">${SUPPLIES[k].icon} ${SUPPLIES[k].name}</div><div class="sub">${SUPPLIES[k].desc}</div></div>`;
  // portal and dungeon items only make sense elsewhere: no "use" for them here
  const usable = (supplies, el, attr) => { const k = el.getAttribute(attr); return !SUPPLIES[k].portal && !SUPPLIES[k].gate && ['Usa', () => useFrom(supplies, k)]; };
  bind('[data-box]', el => w.stash[el.dataset.box] && itemTip(w.stash[el.dataset.box]), el => move(w.stash, p.inv, +el.dataset.box, bagFull), 'Prendi', el => ['Equipaggia', () => equipFrom(w.stash, +el.dataset.box)]);
  bind('[data-bag]', el => p.inv[el.dataset.bag] && itemTip(p.inv[el.dataset.bag]), el => move(p.inv, w.stash, +el.dataset.bag, boxFull), 'Deposita', el => ['Equipaggia', () => equipFrom(p.inv, +el.dataset.bag)]);
  bind('[data-box-sup]', el => supplyCard(el.getAttribute('data-box-sup')), el => moveStack(w.stashSupplies, p.supplies, el.getAttribute('data-box-sup'), bagFull), 'Prendi', el => usable(w.stashSupplies, el, 'data-box-sup'));
  bind('[data-bag-sup]', el => supplyCard(el.getAttribute('data-bag-sup')), el => moveStack(p.supplies, w.stashSupplies, el.getAttribute('data-bag-sup'), boxFull), 'Deposita', el => usable(p.supplies, el, 'data-bag-sup'));
}

// ---------- Bestiary ----------
const JOURNAL_TABS = [['mobs', 'Creature'], ['biomes', 'Biomi'], ['feats', 'Traguardi']];
let journalTab = 'mobs';

function journalCreatures() {
  const p = G.p;
  const entry = (id, name, note) => `<button class="beast ${p.bestiary[id] ? '' : 'unknown'}" data-beast="${id}"><canvas width="128" height="128"></canvas>
    <span><b>${p.bestiary[id] ? name : '???'}</b><small>${p.bestiary[id] ? `${note}` : 'non ancora incontrato'}</small></span></button>`;
  const progress = id => !p.bestiary[id] ? '' : mastered(id) ? `<em class="up">+${MASTERY_BONUS * 100}% danni</em>` : `${p.bestiary[id]}/${MASTERY_KILLS}`;
  const active = Object.keys(MONSTERS).filter(mastered);
  return `<div class="passives"><b>Passive attive</b> ${active.length ? active.map(id => `<span class="up">+${MASTERY_BONUS * 100}% contro ${MONSTERS[id].name}</span>`).join(' · ') : `nessuna: sconfiggi ${MASTERY_KILLS} creature dello stesso tipo.`}</div>
    <h3>Creature</h3><div class="beasts">${Object.entries(MONSTERS).map(([id, d]) => entry(id, d.name, `${MOB_NOTES[id]} · ${progress(id)}`)).join('')}</div>
    <h3>Guardiani</h3><div class="beasts">${Object.entries(BOSSES).map(([id, d]) => entry(id, d.name, `${THEMES[d.theme].name} · sconfitti: ${p.bestiary[id]}`)).join('')}</div>`;
}
// every biome there is; what has not been walked yet stays a question mark
const BIOME_LORE = {
  forest: 'Il bosco era qui prima del primo fuoco. Le radici del Vecchio Ceppo tengono insieme la terra, e chi taglia senza chiedere sente scricchiolare sotto i piedi.',
  forge: 'Gorran forgiava per un re che non tornò a ritirare le armi. I mantici soffiano ancora, da soli, e il carbone non finisce mai.',
  swamp: 'L\'acqua non scorre da secoli. Sotto la crosta verde qualcosa cova, e la Madre chiama tutti figli, anche chi ci cade dentro.',
  void: 'Una torre costruita verso il basso, dove le scale finiscono nel niente. Vaelith dice di aver visto il fondo. Non ha più chiuso gli occhi.',
  bones: 'Il re volle essere sepolto con la sua corte. La corte non era d\'accordo, e da allora discute ancora, con le ossa.',
  ice: 'Un lago gelato in una notte sola, con tutto quello che stava facendo. Brina tesse fra le stalattiti e aspetta il disgelo che non viene.',
  blood: 'Qui si tenevano le bestie per le feste dei signori. Le feste sono finite. Le gabbie sono aperte. Karg ha ancora fame.',
  lava: 'Il cuore del monte batte piano. Ogni colpo apre una crepa, e da ogni crepa esce qualcosa che ha caldo ed è di cattivo umore.',
  storm: 'La cima dove il cielo è più vicino del terreno. Le antenne raccolgono i fulmini per qualcuno che non ha mai detto chi è.',
};
const biomeBoss = key => Object.entries(BOSSES).find(([, b]) => b.theme === key);
const biomePics = key => {
  const [bossId] = biomeBoss(key);
  return `<canvas class="pic boss" width="96" height="96" data-pic="${bossId}"></canvas><span class="mobs">${[...new Set(THEMES[key].mobs)].map(id => `<canvas class="pic" width="64" height="64" data-pic="${id}"></canvas>`).join('')}</span>`;
};
function journalBiomes() {
  const p = G.p, known = BIOMES().filter(k => p.biomes?.[k]).length;
  const card = key => p.biomes?.[key]
    ? `<button class="biome" data-biome="${key}" style="border-top-color:${THEMES[key].mark}"><b>${THEMES[key].name}</b>${biomePics(key)}</button>`
    : `<button class="biome unknown" data-biome="${key}"><b>???</b></button>`;
  return `<h3>Biomi esplorati: ${known} di ${BIOMES().length}</h3><div class="biomes">${BIOMES().map(card).join('')}</div>`;
}
// a creature never beaten is only a black shape
function drawPics(root) {
  root.querySelectorAll('canvas[data-pic]').forEach(c => {
    const id = c.dataset.pic, boss = BOSSES[id], g = c.getContext('2d'), img = boss ? bossSprite(boss.shape, 0) : mobSprite(id, 0);
    const k = Math.min(c.width / img.width, c.height / img.height), w = img.width * k, h = img.height * k;
    g.imageSmoothingEnabled = false;
    g.drawImage(G.p.bestiary[id] ? img : tinted(img, '#0b0910'), (c.width - w) / 2, c.height - h, w, h);
  });
}
// the "photograph" of a biome: its floor, what borders it, and who lives there
function biomePhoto(c, key) {
  const t = THEMES[key], g = c.getContext('2d'), W = c.width, H = c.height;
  g.imageSmoothingEnabled = false;
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, t.bg[0]); sky.addColorStop(1, t.bg[1]);
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let i = -6; i < 9; i++) for (let j = -6; j < 9; j++) {
    const x = W / 2 + (i - j) * 12 - 12, y = 30 + (i + j) * 6;
    if (i < -2 || j < -2 || y > H) continue;
    g.drawImage(floorTile(key, t, t.floor[(i * 7 + j * 13 + 70) % 5 < 2 ? 1 : 0], (i * 5 + j * 3 + 60) % 12), x, y);
  }
  [[2, 'back'], [22, 'tall'], [44, 'back'], [68, 'back'], [92, 'tall'], [112, 'back']].forEach(([x, kind], n) => {
    const v = n * 7 + 3, img = sprite(`scene|${key}|${kind}|${v}`, () => paint(24, SCENE_H, pen => { seedR = v; KIT[key][kind](pen, SCENE_H - 1, v); }));
    g.drawImage(img, x - 8, 52 + Math.abs(x - 58) * -.25 - img.height + 14);
  });
  const put = (img, x, y) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y - 2, img.width / 4, 3, 0, 0, 7); g.fill(); g.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height)); };
  const [bossId, boss] = biomeBoss(key), shape = (id, img) => G.p.bestiary[id] ? img : tinted(img, '#0b0910');
  put(shape(bossId, bossSprite(boss.shape, 0)), W / 2, H - 24);
  [...new Set(t.mobs)].slice(0, 2).forEach((id, n) => put(shape(id, mobSprite(id, 0)), n ? W - 20 : 20, H - 8));
  g.fillStyle = t.air.color; for (let i = 0; i < 18; i++) g.fillRect(Math.floor(noise(i, 3) * W), Math.floor(noise(3, i) * H), 1, 1);
}
function diaryPage(key) {
  const p = G.p, t = THEMES[key];
  if (!p.biomes?.[key]) return log('Non hai ancora esplorato questo bioma.');
  const materials = NODES[key] ? [NODES[key].res] : [];
  openSheet(`<div class="page"><h3>${t.name}</h3>
    <div class="spread"><figure><canvas width="128" height="112"></canvas></figure><p>${BIOME_LORE[key]}</p></div>
    <div class="materials"><b>Materiali</b> ${materials.length ? materials.map(k => `<span>${SUPPLIES[k].icon} ${SUPPLIES[k].name}</span>`).join('') : '<span>nessuno conosciuto</span>'}</div></div>
    <div class="acts"><button data-a="x">Chiudi</button></div>`, () => {});
  const sheet = $('panel').querySelector('.sheet');
  sheet.classList.add('diary');
  biomePhoto(sheet.querySelector('canvas'), key);
}
function renderBestiary() {
  const p = G.p;
  panelShell('Journal', `<div class="tabs">${JOURNAL_TABS.map(([id, label]) => `<button data-journal="${id}" class="${id === journalTab ? 'on' : ''}">${label}</button>`).join('')}</div>
    ${journalTab === 'mobs' ? journalCreatures() : journalTab === 'biomes' ? journalBiomes() : journalAchievements()}`);
  $('panel').querySelectorAll('[data-journal]').forEach(b => b.onclick = () => { journalTab = b.dataset.journal; renderPanel(); });
  $('panel').querySelectorAll('[data-biome]').forEach(b => b.onclick = () => diaryPage(b.dataset.biome));
  drawPics($('panel'));
  $('panel').querySelectorAll('[data-beast]').forEach(el => {
    const id = el.dataset.beast, boss = BOSSES[id], g = el.querySelector('canvas').getContext('2d');
    const img = boss ? bossSprite(boss.shape, 0) : mobSprite(id, 0);
    const k = Math.min(128 / img.width, 128 / img.height), w = img.width * k, h = img.height * k;
    g.imageSmoothingEnabled = false;
    g.drawImage(p.bestiary[id] ? img : tinted(img, '#0b0910'), (128 - w) / 2, 128 - h, w, h);
  });
}

// What Mirel asked for and how far along it is; taking and handing in still happen at her counter.
function questCard(q, buttons) {
  const def = questDef(q.i);
  const button = !buttons ? undefined : q.state === 'offer' ? '<button id="acceptBtn">Accetta incarico</button>' : q.state === 'done' ? '<button id="deliverBtn">Consegna</button>' : '';
  return questBlock({ state: q.state, title: def.title, text: def.text, goal: questGoal(def), n: q.state === 'offer' ? 0 : q.n, max: def.n, reward: rewardText(q.reward), button });
}
function renderQuest() {
  const q = G.p.quest;
  offerSideQuest();
  panelShell('Incarichi', `${questCard(q, false)}${sideQuestCard(false)}${goblinCards()}<div class="hint">Incarichi consegnati: ${q.i}</div>`);
}

// Mirel's counter has three pages.
const VENDOR_TABS = [['buy', 'Compra'], ['sell', 'Vendi'], ['quest', 'Incarichi']];
let vendorTab = 'buy';

function renderVendor() {
  const p = G.p, L = p.zoneIdx + 1; // prices and item level follow the depth
  const offers = [
    ['Oggetto misterioso: arma', 30 + L * 12, () => CLASSES[p.cls].weapon || pick(WPN), 'Un\'arma a caso del tipo che impugni: di rarità adatta alla tua profondità.'],
    ['Oggetto misterioso: armatura', 25 + L * 10, () => pick(['helmet', 'chest', 'gloves', 'boots']), 'Elmo, corazza, guanti o stivali: di rarità adatta alla tua profondità.'],
    ['Oggetto misterioso: gioiello', 30 + L * 12, () => pick(['amulet', 'ring', 'belt']), 'Amuleto, anello o cintura: di rarità adatta alla tua profondità.'],
  ];
  const row = (attr, icon, name, price) => `<button class="row ${p.gold < price ? 'poor' : ''}" ${attr}><span>${icon} ${name}</span><b>${price} ${COIN}</b></button>`;
  const q = p.quest;
  offerSideQuest();
  const side = p.craft && (p.craft.state === 'offer' || p.craft.state === 'done');
  const buying = () => `<div class="shop">
    ${Object.entries(SUPPLIES).filter(([, s]) => s.price).map(([k, s]) => row(`data-buy="${k}"`, s.icon, s.name, s.price)).join('')}
    ${Object.entries(TOOLS).filter(([k]) => gatheringOpen() && !hasTool(k)).map(([k, t]) => row(`data-tool="${k}"`, toolIcon(k), t.name, t.price)).join('')}
    ${offers.map((o, i) => row(`data-off="${i}"`, iconImg('mystery'), o[0], o[1])).join('')}</div>`;
  const sold = p.sold || [];
  const itemRow = (it, attr, poor) => `<button class="row ${poor ? 'poor' : ''}" ${attr}><span>${itemIcon(it)} <span class="r-${it.rarity}">${esc(it.name)}</span></span><b>${sellPrice(it)} ${COIN}</b></button>`;
  const selling = () => `<div class="shop">${p.inv.map((it, i) => it.starter ? '' : itemRow(it, `data-sell="${i}"`)).join('') || '<div class="hint">Non hai oggetti da vendere.</div>'}
    <div class="hint">${keyName('x', 'X')}: vendi subito</div>
    ${Object.entries(p.supplies).some(([k, n]) => n > 0 && SUPPLIES[k].material) ? `<h3>Risorse</h3>${Object.entries(p.supplies).filter(([k, n]) => n > 0 && SUPPLIES[k].material).map(([k, n]) => `<button class="row" data-res="${k}"><span>${SUPPLIES[k].icon} ${SUPPLIES[k].name} ×${n}</span><b>${RESOURCE_PRICE} ${COIN}</b></button>`).join('')}` : ''}
    ${sold.length ? `<h3>Riacquista (ultimi venduti)</h3>${sold.map((it, i) => itemRow(it, `data-back="${i}"`, p.gold < sellPrice(it))).join('')}` : ''}</div>`;
  // the quest tab calls for attention when there is something to take or to hand in
  const mark = q.state === 'offer' || q.state === 'done' || side ? ' <i class="news">!</i>' : '';
  // Mirel on the left, the shop on the right
  $('panel').innerHTML = `<canvas class="portrait" width="90" height="195"></canvas><div class="counter">
    <div class="head"><h2>Bottega <span class="money">${p.gold} ${COIN}</span></h2><button id="closeBtn">Chiudi</button></div>
    <div class="tabs">${VENDOR_TABS.map(([id, label]) => `<button data-tab="${id}" class="${id === vendorTab ? 'on' : ''}">${label}${id === 'quest' ? mark : ''}</button>`).join('')}</div>
    ${vendorTab === 'buy' ? buying() : vendorTab === 'sell' ? selling() : sideQuestCard(true) + questCard(q, true)}</div>`;
  $('panel').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { vendorTab = b.dataset.tab; renderPanel(); });
  const sell = it => {
    if (!p.inv.includes(it)) return;
    p.inv.splice(p.inv.indexOf(it), 1); p.gold += sellPrice(it);
    p.sold = [it, ...(p.sold || [])].slice(0, 3); // the last three can be bought back
    sfx('coin'); log(`Venduto: ${it.name}`); save(); renderPanel();
  };
  const buyBack = it => {
    if (!(p.sold || []).includes(it)) return;
    if (p.gold < sellPrice(it)) return log('Non hai abbastanza monete.', 'down');
    if (bagFull(p)) return log('Borsa piena.', 'down');
    p.sold.splice(p.sold.indexOf(it), 1); p.gold -= sellPrice(it); p.inv.push(it);
    sfx('coin'); log(`Riacquistato: ${it.name}`, 'up'); save(); renderPanel();
  };
  $('panel').querySelectorAll('[data-sell]').forEach(b => {
    const it = p.inv[+b.dataset.sell];
    b.quick = () => sell(it);
    b.onclick = () => openSheet(`${itemTip(it)}<div class="acts"><button data-a="sell">Vendi · ${sellPrice(it)} ${COIN}</button><button data-a="x">Annulla</button></div>`, data => { if (data.a === 'sell') sell(it); });
  });
  $('panel').querySelectorAll('[data-back]').forEach(b => {
    const it = p.sold[+b.dataset.back];
    b.quick = () => buyBack(it);
    b.onclick = () => openSheet(`${itemTip(it)}<div class="acts"><button data-a="buy">Riacquista · ${sellPrice(it)} ${COIN}</button><button data-a="x">Annulla</button></div>`, data => { if (data.a === 'buy') buyBack(it); });
  });
  $('closeBtn').onclick = closePanel;
  drawMerchantPortrait($('panel').querySelector('.portrait'));
  if ($('acceptBtn')) $('acceptBtn').onclick = () => { acceptQuest(); renderPanel(); };
  if ($('deliverBtn')) $('deliverBtn').onclick = () => { deliverQuest(); renderPanel(); };
  if ($('sideAccept')) $('sideAccept').onclick = () => { acceptSideQuest(); renderPanel(); };
  if ($('sideDeliver')) $('sideDeliver').onclick = () => { deliverSideQuest(); renderPanel(); };
  const root = $('panel');
  // choosing a row only opens its card: nothing is bought before the confirmation
  root.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
    const kind = b.dataset.buy, s = SUPPLIES[kind];
    buySheet({
      icon: s.icon, name: s.name, desc: `${s.desc}. Ne hai ${p.supplies[kind] || 0}.`, price: s.price,
      room: s.unique ? 1 : canCarrySupply(kind, p) ? Infinity : 0,
      buy: n => { p.supplies[kind] = (p.supplies[kind] || 0) + n; log(`Comprato: ${n} × ${s.name}`, 'up'); },
    });
  });
  const sellResource = (k, n) => {
    n = Math.min(n, p.supplies[k] || 0);
    if (!n) return;
    p.supplies[k] -= n; if (!p.supplies[k]) delete p.supplies[k];
    p.gold += n * RESOURCE_PRICE; sfx('coin'); log(`Venduto: ${n} × ${SUPPLIES[k].name}`, 'up'); save(); renderPanel();
  };
  root.querySelectorAll('[data-res]').forEach(b => {
    const k = b.dataset.res;
    b.quick = () => sellResource(k, 1);
    b.onclick = () => openSheet(`<div class="tip"><div class="name">${SUPPLIES[k].icon} ${SUPPLIES[k].name}</div><div class="sub">Ne hai ${p.supplies[k]}.</div></div>
      <div class="acts"><button data-a="one">Vendi 1 · ${RESOURCE_PRICE} ${COIN}</button><button data-a="all">Vendi tutto · ${RESOURCE_PRICE * p.supplies[k]} ${COIN}</button><button data-a="x">Annulla</button></div>`,
      data => { if (data.a === 'one') sellResource(k, 1); else if (data.a === 'all') sellResource(k, p.supplies[k]); });
  });
  root.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => {
    const k = b.dataset.tool, t = TOOLS[k];
    openSheet(`<div class="tip"><div class="name">${toolIcon(k)} ${t.name}</div><div class="sub">Attrezzo ${t.desc}. Non occupa posto nella borsa.</div></div>
      ${p.gold < t.price ? '<div class="down">Non hai abbastanza monete.</div>' : ''}
      <div class="acts">${p.gold < t.price ? '' : `<button data-a="buy">Compra · ${t.price} ${COIN}</button>`}<button data-a="x">Annulla</button></div>`, data => {
      if (data.a !== 'buy' || p.gold < t.price || hasTool(k)) return;
      p.gold -= t.price; (p.tools || (p.tools = {}))[k] = true; log(`Comprato: ${t.name}`, 'up'); sfx('coin'); save(); renderPanel();
    });
  });
  root.querySelectorAll('[data-off]').forEach(b => b.onclick = () => {
    const [name, price, slotOf, desc] = offers[+b.dataset.off];
    buySheet({
      icon: iconImg('mystery'), name, desc, price, room: bagSize(p) - bagUsed(p),
      buy: n => {
        for (let i = 0; i < n; i++) {
          const it = makeItem({ slot: slotOf(), ilvl: L, rarity: capRarity(Math.random() < .15 ? 'rare' : 'magic', L) });
          p.inv.push(it); log(`Ottieni: ${it.name}`, 'r-' + it.rarity);
        }
      },
    });
  });
}

// Card of something on sale: what it does, how many, confirm.
function buySheet({ icon, name, desc, price, room, buy }) {
  const p = G.p, max = Math.max(0, Math.min(Math.floor(p.gold / price), room, 99));
  let n = Math.min(1, max);
  const why = room < 1 ? 'Borsa piena.' : p.gold < price ? 'Non hai abbastanza monete.' : '';
  openSheet(`<div class="tip"><div class="name">${icon} ${name}</div><div class="sub">${desc}</div></div>
    ${max ? `<div class="qty"><button id="lessBtn">−</button><button id="qtyBtn"></button><button id="moreBtn">+</button></div>` : `<div class="down">${why}</div>`}
    <div class="acts">${max ? '<button data-a="buy" id="buyBtn"></button>' : ''}<button data-a="x">Annulla</button></div>`, data => {
    if (data.a !== 'buy' || n < 1 || p.gold < n * price) return;
    p.gold -= n * price; buy(n); sfx('coin'); save(); renderPanel();
  });
  if (!max) return;
  const show = () => { $('qtyBtn').innerHTML = `◀ ${n} ▶`; $('buyBtn').innerHTML = `Compra · ${n * price} ${COIN}`; };
  const change = step => { n = (n - 1 + step + max) % max + 1; sfx('move'); show(); };
  $('qtyBtn').adjust = change;
  $('qtyBtn').onclick = $('moreBtn').onclick = () => change(1);
  $('lessBtn').onclick = () => change(-1);
  show();
}

// ---------- Schermate ----------
function screen(html, side = false) {
  $('screen').classList.toggle('side', side);
  $('screen').innerHTML = html;
}

const saveIn = n => { saveSlot = n; return loadSave(); };
function showTitle() {
  if (NET.peer) netStop();
  G.mode = 'menu';
  G.p = G.self = null; // so the autosave cannot write this character into another slot
  $('hud').classList.add('hidden');
  const any = SAVE_SLOTS.some(saveIn);
  screen(`<h1>ASHEN DEPTHS</h1><canvas id="titleArt" width="64" height="30"></canvas>
    <div class="menu">${any ? '<button id="contBtn">Continua</button>' : ''}<button id="newBtn">Nuova partita</button>
    <button id="importBtn">Importa salvataggio</button></div>
    <div class="hint">V ${VERSION}</div>`);
  const art = $('titleArt').getContext('2d'), hero = heroSprite(['none', 'none'], false, 0), fire = prop('fire', 0);
  art.imageSmoothingEnabled = false;
  art.drawImage(hero, 14, 29 - hero.height); art.drawImage(fire, 32, 29 - fire.height);
  if (any) $('contBtn').onclick = () => pickSlot('Quale salvataggio?', SAVE_SLOTS.filter(saveIn), n => { saveSlot = n; startGame(true); });
  $('newBtn').onclick = () => freeSlot('Quale vuoi sovrascrivere?', taken => taken ? showReset() : newGame());
  $('importBtn').onclick = () => freeSlot('Quale vuoi sostituire?', () => askImport(showTitle));
}
function pickSlot(title, slots, then) {
  screen(`<h2>${title}</h2><div class="menu">${slots.map(n => `<button data-slot="${n}">${slotSummary(saveIn(n))}</button>`).join('')}
    <button id="back">Indietro</button></div>`);
  $('screen').querySelectorAll('[data-slot]').forEach(b => b.onclick = () => then(+b.dataset.slot));
  $('back').onclick = showTitle;
}
// the first empty slot; when all three are taken, the player says which one to give up
function freeSlot(title, then) {
  const free = SAVE_SLOTS.find(n => !saveIn(n));
  if (free) { saveSlot = free; return then(false); }
  pickSlot(title, SAVE_SLOTS, n => { saveSlot = n; then(true); });
}
// one line that tells the saves apart: who, and where they are
function slotSummary(s) {
  if (!s) return 'Vuoto';
  return `${esc(cleanName(s.name) || OPTIONS.name || 'Senza nome')} · ${s.atCamp ? 'Accampamento' : `Piano ${(s.zoneIdx || 0) + 1}`}`;
}
function newGame() {
  const name = promptName();
  if (name !== null) startGame(false, name);
}
// Character = gear, bag, coins and counters. World = how deep the dungeon run is and its bosses.
const RESETS = {
  hero: { label: 'Resetta il personaggio', warn: 'Perdi equipaggiamento, inventario, monete, incarichi e bestiario. Dungeon e deposito restano.',
    apply: s => ({ name: s.name, zoneIdx: s.zoneIdx, world: s.world, atCamp: true }) },
  world: { label: 'Resetta il mondo', warn: 'Dungeon nuovo di zecca e deposito svuotato. Il personaggio resta com\'è.',
    apply: s => ({ ...s, world: null, zoneIdx: 0, atCamp: true }) },
  both: { label: 'Nuova partita', warn: 'Si cancella tutto e ricominci da zero.' },
};
function showReset() {
  screen(`<h2>Nuova partita</h2><div class="menu">${Object.entries(RESETS).map(([k, r]) => `<button data-reset="${k}">${r.label}</button>`).join('')}
    <button id="no">Annulla</button></div>`);
  $('screen').querySelectorAll('[data-reset]').forEach(b => b.onclick = () => confirmReset(RESETS[b.dataset.reset]));
  $('no').onclick = showTitle;
}
function confirmReset(r) {
  screen(`<h2>${r.label}?</h2><p>${r.warn}</p><button id="yes">Sì, procedi</button><button id="no">Annulla</button>`);
  $('yes').onclick = () => {
    if (!r.apply) return newGame();
    G.p = null;
    try { localStorage.setItem(saveKey(), JSON.stringify(r.apply(loadSave()))); } catch (e) { /* not available */ }
    startGame(true);
  };
  $('no').onclick = showReset;
}

// The list of sections, on the right like in Pokémon. Each one opens alone, full screen.
function showMenu() {
  const items = [['inv', 'Inventario'], ['quest', 'Incarichi'], ['map', 'Mappa'], ['stats', 'Statistiche'], ['bestiary', 'Journal']];
  screen(`<h2>Menu</h2><div class="menu">${items.map(([k, label]) => `<button data-go="${k}">${iconImg('m_' + k)}${label}</button>`).join('')}
    <button id="options">${iconImg('m_options')}Impostazioni</button><button id="toTitle">${iconImg('m_exit')}Menu principale</button><button id="resume">${iconImg('m_close')}Chiudi</button></div>`, true);
  $('screen').querySelectorAll('[data-go]').forEach(b => b.onclick = () => { unpause(); togglePanel(b.dataset.go); panelFromMenu = true; renderPanel(); });
  $('options').onclick = showOptions;
  $('toTitle').onclick = () => { save(); showTitle(); };
  $('resume').onclick = unpause;
}

// Saves travel as files. Both run from a button release, which browsers require for the file
// picker and the share sheet.
function showExport(goBack) {
  const text = exportText(), who = (myName() || 'salvataggio').replace(/[^\p{L}\p{N}_-]+/gu, '-');
  const name = `ashendepths-${who}-${new Date().toISOString().slice(0, 10)}.json`;
  const done = message => {
    screen(`<h2>Salvataggio</h2><p>${message}</p><button id="back">Indietro</button>`);
    $('back').onclick = goBack;
  };
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    done(`File scaricato: ${esc(name)}`);
  };
  // on a phone the share sheet lets you choose where it goes (Files, a message, the cloud)
  const file = new File([text], name, { type: 'application/json' });
  if (COMPUTER || !navigator.canShare || !navigator.canShare({ files: [file] })) return download();
  navigator.share({ files: [file] }).then(() => done('File esportato.'), e => e.name === 'AbortError' ? goBack() : download());
}
function askImport(goBack) {
  // a controller's buttons are not allowed to open the file picker: a key or a touch is
  if (navigator.userActivation && !navigator.userActivation.isActive) {
    screen(`<h2>Importa</h2><p>Per scegliere il file premi ${keyName('a', 'A')} dalla tastiera o tocca lo schermo.</p><button id="pick">Scegli il file</button><button id="back">Indietro</button>`);
    $('pick').onclick = () => askImport(goBack);
    $('back').onclick = goBack;
    return;
  }
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,.txt,application/json,text/plain';
  input.onchange = () => {
    const file = input.files[0];
    if (file) file.text().then(text => confirmImport(readCode(text), goBack), () => confirmImport(null, goBack));
  };
  input.click();
}
function confirmImport(data, goBack) {
  if (!data) {
    screen(`<h2>File non valido</h2><p>Scegli un file esportato da Ashen Depths.</p><button id="back">Indietro</button>`);
    $('back').onclick = goBack;
    return;
  }
  screen(`<h2>Importare?</h2><p>${loadSave() ? `Il salvataggio di ${slotSummary(loadSave())} verrà sostituito.` : 'Verrà aggiunto come nuovo salvataggio.'}</p><button id="yes">Sì, importa</button><button id="no">Annulla</button>`);
  $('yes').onclick = () => { if (importData(data)) showTitle(); };
  $('no').onclick = goBack;
}

// Immortal, fast and very strong, for testing (see debug.js).
function toggleGod() {
  if (G.god) { G.god = G.p.god = false; log('God Mode disattivata.'); }
  else {
    if (!unlockDebug()) return;
    G.god = G.p.god = true; // remembered with the character
    log('God Mode attiva: immortale, veloce, danni x10, nessuna ricarica.', 'up');
  }
  save();
}
window.addEventListener('keydown', e => {
  if (e.code !== 'F10' || e.repeat || G.mode !== 'play') return;
  e.preventDefault(); // the browser would open its menu
  toggleGod();
  if ($('screen').querySelector('[data-debug]')) showDebug();
});

// Settings are split into pages, chosen from the row of tabs on top.
const SETTING_TABS = [['audio', 'Audio'], ['game', 'Gioco'], ['controls', 'Comandi'], ['save', 'Salvataggio'], ['look', 'Aspetto']];
let settingsTab = 'audio';
const settingRow = (attr, label, value) => `<button class="set" ${attr}><span>${label}</span><b>${value}</b></button>`;

function settingsPage() {
  if (settingsTab === 'audio') return Object.entries(VOLUME_LABELS).map(([k, label]) => settingRow(`data-vol="${k}"`, label, `◀ ${OPTIONS[k]} ▶`)).join('')
    + '<div class="hint">Destra e sinistra per regolare.</div>';
  if (settingsTab === 'game') return Object.entries(OPTION_LABELS).map(([k, label]) => settingRow(`data-opt="${k}"`, label, OPTIONS[k] ? 'sì' : 'no')).join('')
    + settingRow('id="nameBtn"', 'Il tuo nome', esc(myName() || 'da impostare')) + settingRow('id="debugBtn"', 'Debug Mode', '›');
  if (settingsTab === 'look') return '<div class="hint">Colore della console</div><div class="shells">'
    + Object.entries(SHELLS).map(([k, [label, light, dark]]) => `<button data-shell="${k}" class="${k === OPTIONS.shell ? 'on' : ''}"><i style="background:linear-gradient(160deg,${light},${dark})"></i>${label}${k === OPTIONS.shell ? ' ✓' : ''}</button>`).join('') + '</div>';
  if (settingsTab === 'save') return '<button id="exportBtn">Esporta salvataggio</button><button id="importBtn">Importa salvataggio</button>';
  const keys = onDesk() ? `<div class="keys">${KEY_ACTIONS.map(([action, what]) => settingRow(`data-key="${action}"`, what, rebinding && rebinding.action === action ? 'premi un tasto…' : keyBinds[action].label)).join('')}</div>
    <div class="hint">Scegli una voce, premi ${keyName('a', 'A')} e poi il nuovo tasto (Esc annulla).</div><button id="keyResetBtn">Tasti predefiniti</button>` : '';
  return `${keys}<button id="padBtn">Configura controller</button><button id="padResetBtn">Controller predefinito</button>`;
}

function showOptions() {
  screen(`<h2>Impostazioni</h2>
    <div class="tabs">${SETTING_TABS.map(([id, label]) => `<button data-tab="${id}" class="${id === settingsTab ? 'on' : ''}">${label}</button>`).join('')}</div>
    <div class="menu settings">${settingsPage()}<button id="back">Indietro</button></div>`);
  const on = (id, fn) => { if ($(id)) $(id).onclick = fn; };
  $('screen').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { settingsTab = b.dataset.tab; showOptions(); });
  $('screen').querySelectorAll('[data-key]').forEach(b => b.onclick = () => { rebinding = { action: b.dataset.key, done: showOptions }; showOptions(); });
  on('keyResetBtn', () => { resetKeys(); showOptions(); });
  on('padBtn', () => { unpause(); startPadSetup(); });
  on('padResetBtn', () => { resetPad(); unpause(); });
  on('debugBtn', openDebug);
  on('nameBtn', () => { askName(); showOptions(); });
  on('exportBtn', () => showExport(showOptions));
  on('importBtn', () => askImport(showOptions));
  // A raises the volume and wraps around; left and right on the d-pad adjust it
  $('screen').querySelectorAll('[data-vol]').forEach(b => b.onclick = () => changeVolume(b.dataset.vol, 1, true));
  $('screen').querySelectorAll('[data-opt]').forEach(b => b.onclick = () => { toggleOption(b.dataset.opt); showOptions(); });
  $('screen').querySelectorAll('[data-shell]').forEach(b => b.onclick = () => { setOption('shell', b.dataset.shell); showOptions(); });
  $('back').onclick = showMenu;
}
function changeVolume(key, step, wrap) {
  const v = OPTIONS[key] + step;
  setOption(key, wrap && v > 10 ? 0 : clamp(v, 0, 10));
  showOptions();
  sfx(key === 'volSfx' ? 'coin' : 'move');
}
function unpause() { screen(''); }
// pop-up before an item changes the whole dungeon
function confirmGate(kind) {
  const s = SUPPLIES[kind];
  const what = s.gate === 'rebuild'
    ? 'Il dungeon verrà generato da capo: piani nuovi, forzieri e santuari nuovi. Il tuo portale svanisce. Il deposito resta.'
    : 'Tutti i mostri, guardiani compresi, e i materiali raccolti ricompaiono in ogni piano. I piani restano come sono.';
  screen(`<h2>${s.icon} ${s.name}</h2><p>${what}</p><button id="yes">Usa</button><button id="no">Annulla</button>`);
  $('yes').onclick = () => { unpause(); applyGate(kind); };
  $('no').onclick = unpause;
}

function showDeath(again) {
  screen(`<h1 style="color:#c33">SEI CADUTO</h1><button id="respawn">${again ? 'Riprova' : "Torna all'accampamento"}</button>`);
  $('respawn').onclick = () => { screen(''); G.mode = 'play'; if (!again) enterTown(); };
}
