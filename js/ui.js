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
  for (const id of ['lifeFill', 'lifeTrail']) $(id).style.width = clamp(p.life / st.maxLife * 100, 0, 100) + '%';
  hudPulse($('lifeFill').parentElement, 'life', p.life, st.maxLife); hudPulse($('manaFill').parentElement, 'mana', p.mana, Math.max(1, st.maxMana));
  $('esFill').style.width = st.maxEs ? clamp(p.es / st.maxEs * 100, 0, 100) + '%' : '0';
  const frac = (a, b) => `${a}/${b}`;
  $('lifeText').textContent = frac(Math.ceil(Math.max(0, p.life)), st.maxLife) + (st.maxEs ? ` +${Math.ceil(p.es)}` : '');
  $('manaFill').style.width = clamp(p.mana / Math.max(1, st.maxMana) * 100, 0, 100) + '%';
  $('manaText').textContent = frac(Math.floor(p.mana), st.maxMana);
  const weak = debuff(), mark = weak ? `${DEBUFFS[weak].icon} ${DEBUFFS[weak].name}` : '';
  if ($('debuff').textContent !== mark) $('debuff').textContent = mark;
  $('zoneName').textContent = z.biome;
  $('zoneSub').textContent = z.name;
  updateFloors(z);
  const b = z.boss;
  const show = b && b.hp > 0 && b.aggro;
  $('bossBar').classList.toggle('hidden', !show);
  if (show) { $('bossName').textContent = b.name; for (const id of ['bossFill', 'bossTrail']) $(id).style.width = b.hp / b.maxHp * 100 + '%'; }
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
  let html = `<u style="width:${(here + 1 - first) / (last - first) * 100}%"></u>`;
  for (let f = first; f <= last; f++) {
    const boss = f % BOSS_EVERY === 0, state = f <= here ? 'done' : f === here + 1 ? 'now' : 'next';
    html += `<i class="${state}${boss ? ' boss' : ''}">${boss ? hudSign('skull') : state === 'now' ? f : ''}</i>`;
  }
  bar.innerHTML = html;
}

const statLine = (k, v) => (STAT_TEXT[k] || k + ' #').replace('+#', (v < 0 ? '' : '+') + v).replace('#', v);
function itemTip(it, title = '') {
  if (it.slot === 'bag') return bagCard(it);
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
  carried = null;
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
  if (it.slot === 'bag') return bagTier(it) > bagTier(p.equip.bag);
  if (WPN.includes(it.slot) && worn && worn.slot !== it.slot) return false; // another weapon is a change of style, not an upgrade
  const slots = WPN.includes(it.slot) ? ['weapon'] : it.slot === 'ring' ? ['ring1', 'ring2'] : [it.slot];
  const now = strength(p.equip);
  return slots.some(s => strength({ ...p.equip, [s]: it }) > now * 1.01);
}
const upgradeMark = it => isUpgrade(it) ? '<i class="better"></i>' : '';

// the figure behind the worn equipment (150 x 312, the same box as the slots in the stylesheet)
// the page itself is in inventory.js
function quickUse(kind) {
  if (useSupply(kind)) { updateHud(); updateGbc(); if (openPanel) renderPanel(); }
}
// from the bag it gets worn, what is worn goes back into the bag
function toggleWear(it, inBag, slotName) {
  const p = G.p;
  if (it.slot === 'bag') return inBag ? wearBag(it, p.inv) : log('La borsa si cambia solo con una più grande.');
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
  const p = G.p, old = p.map[key], was = sameAction(old, action);
  // what leaves the slot goes back into the bag: it needs room, unless what goes on frees one
  const comesBack = old?.supply && p.supplies[old.supply] > 0, leaves = !was && action.supply && p.supplies[action.supply] > 0;
  if (comesBack && !leaves && bagFull(p)) return log('Borsa piena.');
  delete p.map[key];
  if (!was) G.p.map[key] = action;
  save(); updateGbc();
}

function openSheet(html, onAction) {
  document.querySelector('.sheet')?.remove();
  const d = document.createElement('div');
  d.className = 'sheet';
  d.innerHTML = html;
  ($('panel').querySelector('#invDetail') || $('panel')).appendChild(d); // in the inventory it takes the place of the description
  d.querySelectorAll('[data-a], [data-map]').forEach(b => b.onclick = () => { d.remove(); onAction(b.dataset); });
}

// The description is already on the page: these are only the actions, and B backs out.
const actions = (list, extra, onAction) => openSheet(`<div class="acts">${list.map(([a, label]) => `<button data-a="${a}">${label}</button>`).join('')}</div>${extra}`, onAction);
const mapAction = action => ['map', sameAction(G.p.map.y, action) ? `Togli da ${keyName('y', 'Y')}` : `Assegna a ${keyName('y', 'Y')}`];
function supplySheet(kind) {
  const s = SUPPLIES[kind], usable = !s.material;
  actions([...(usable ? [['use', 'Usa']] : []), ...(usable && !s.portal ? [mapAction({ supply: kind })] : []), ['carry', 'Sposta'], ['drop', 'Getta']],
    s.portal ? `<div class="hint">${keyName('select', 'SELECT')} apre il portale.</div>` : '', data => {
      if (data.a === 'carry') return pickUp('sup:' + kind);
      if (data.a === 'map') { toggleMap('y', { supply: kind }); return renderPanel(); }
      if (data.a === 'drop') { dropSupply(kind); updateGbc(); return renderPanel(); }
      quickUse(kind);
    });
}

// The sword you start with can be thrown away once you have another weapon.
const lastWeapon = (it, more = []) => !!it && !!it.starter && ![G.p.equip.weapon, ...G.p.inv, ...more].some(o => o && o !== it && WPN.includes(o.slot));

// what can be done with an item
function itemSheet(it, inBag, slotName) {
  const p = G.p;
  if (it.slot === 'bag') return inBag && actions([['use', 'Equipaggia'], ['carry', 'Sposta']], '', data => data.a === 'carry' ? pickUp(String(it.uid)) : wearBag(it, p.inv));
  const active = it.skill && (SKILLS[it.skill].relic || CLASSES[p.cls].skills.includes(it.skill));
  const list = [['use', inBag ? 'Equipaggia' : 'Togli'], ...(active && !inBag ? [mapAction({ skill: it.skill })] : []), ...(inBag ? [['carry', 'Sposta']] : []), ...(lastWeapon(it, p.world.stash) ? [] : [['drop', 'Getta']])];
  actions(list, active && inBag ? `<div class="hint">Equipaggialo per assegnarlo a ${keyName('y', 'Y')}.</div>` : '', data => {
    if (data.a === 'map') { toggleMap('y', { skill: it.skill }); return renderPanel(); }
    if (data.a === 'carry') return pickUp(String(it.uid));
    if (data.a === 'use') return toggleWear(it, inBag, slotName);
    if (inBag) p.inv.splice(p.inv.indexOf(it), 1); else delete p.equip[slotName];
    dropOnFloor({ type: 'item', item: it });
    refresh(); save(); renderPanel();
  });
}

// The whole floor as explored so far; it keeps updating while you walk.
function renderMap() {
  const z = G.zone;
  panelShell(`${z.name} <small class="where">${z.town ? z.biome : `${z.biome} · piano ${z.idx + 1} · esplorato ${mapExplored(z)}%`}</small>`, '<canvas id="bigMap"></canvas>');
  const map = $('bigMap');
  map.width = map.clientWidth * 2; map.height = map.clientHeight * 2; // sharp on a phone
  drawMinimap(map, true);
}

function renderStats() {
  const p = G.p, st = p.stats;
  const blocks = [
    ['Vigore', [['Vita', st.maxLife], ['Mana', st.maxMana], ['Scudo', st.maxEs], ['Forza', st.str], ['Destrezza', st.dex], ['Intelligenza', st.int]]],
    ['Combattimento', [['Danno base', Math.round(skillInfo(CLASSES[p.cls].skills[0]).avg)], ['Critico', (st.critChance * 100).toFixed(1) + '%'], ['Movimento', '+' + st.moveSpeed + '%'], ['Schivata', '+' + Math.round((rollPower() - 1) * 100) + '%'], ['Rarità oggetti', '+' + (st.rarity || 0) + '%']]],
    ['Difesa', [['Armatura', st.armour], ['Evasione', st.evasion], ['Res. fuoco', st.fireRes + '%'], ['Res. gelo', st.coldRes + '%'], ['Res. fulmine', st.lightRes + '%']]],
    ['Imprese', [['Uccisioni', p.kills], ['Morti', p.deaths], ['Piano più fondo', (p.world.deepest || 0) + 1]]]];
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
  // the bag in the order the player gave it
  const loose = document.createElement('div'); loose.innerHTML = cells(p.inv, bagStacks(p), 'bag', bagSize(p));
  let spare = p.inv.length;
  const mine = layBag(p).map(k => { const el = k && loose.querySelector(k.startsWith('sup:') ? `[data-bag-sup="${k.slice(4)}"]` : `[data-bag="${p.inv.findIndex(it => String(it.uid) === k)}"]`); return el ? el.outerHTML : `<div class="cell" data-bag="${spare++}"></div>`; }).join('');
  const half = (cls, icon, name, used, size, inner) => `<div class="${cls}"><h3>${icon}<span>${name}</span><i>${used}/${size}</i></h3><div class="grid">${inner}</div></div>`;
  panelShell('Deposito', `<div class="two">${half('crate', iconImg('strongbox'), 'Cassa', w.stash.length + stacksIn(w.stashSupplies), stashSize(), cells(w.stash, w.stashSupplies, 'box', stashSize()))}
    ${half('pack', p.equip.bag ? itemIcon(p.equip.bag) : iconImg('bag1'), 'Borsa', bagUsed(p), bagSize(p), mine)}</div>
    <div class="label"><div class="peek"></div><div class="hint">${keyName('x', 'X')} sposta al volo · ${keyName('a', 'A')} apre</div></div>`);
  // the label under the two halves says what is pointed at
  const label = $('panel').querySelector('.label .peek');
  $('panel').querySelectorAll('.two .cell').forEach(el => {
    const at = a => el.getAttribute(a), it = at('data-box') !== null ? w.stash[at('data-box')] : at('data-bag') !== null ? p.inv[at('data-bag')] : null, k = at('data-box-sup') || at('data-bag-sup');
    const say = it ? (it.slot === 'bag' ? peekSimple(itemIcon(it), it.name, `Borsa da ${BAGS[it.baseIdx].size} posti.`) : peekItem(it, p.equip[equipSlotFor(it)])) : k ? peekSimple(SUPPLIES[k].icon, SUPPLIES[k].name, SUPPLIES[k].desc) : '<div class="sub">Posto libero.</div>';
    el.onmouseenter = el.peek = () => { if (label.last !== say) { label.last = say; label.innerHTML = say; } };
  });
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
    if (it.slot === 'bag') return wearBag(it, list);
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
  const isBag = el => (el.hasAttribute('data-box') ? w.stash[el.getAttribute('data-box')] : el.hasAttribute('data-bag') ? p.inv[el.getAttribute('data-bag')] : null)?.slot === 'bag';
  const discard = el => starter(el) || isBag(el) ? null : () => {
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

// ---------- Bestiary and diary (see journal.js) ----------
// a few lines for every biome, for the diary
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
// the "photograph" of a biome: its floor, what borders it, and who lives there
function biomePhoto(c, key) {
  const t = THEMES[key], g = c.getContext('2d'), W = c.width, H = c.height;
  g.imageSmoothingEnabled = false;
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, t.bg[0]); sky.addColorStop(1, t.bg[1]);
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let y = 24; y < H; y++) for (let x = 0; x < W; x++) if (y > 24 + Math.abs(x - W / 2) / 2 + WILD.N(x * .8, 3) * 5) { g.fillStyle = WILD.soil(key, x, y); g.fillRect(x, y, 1, 1); }
  [[62, 'tall'], [40, 'back'], [84, 'back'], [18, 'tall'], [106, 'tall'], [0, 'back'], [124, 'back']].forEach(([x, kind], n) => { const img = WILD_EDGE[key](kind, n * 7 + 3); g.drawImage(img, Math.round(x - img.width / 2), Math.round(36 + Math.abs(x - W / 2) / 2 - img.height)); });
  const put = (img, x, y) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y - 2, img.width / 4, 3, 0, 0, 7); g.fill(); g.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height)); };
  const [bossId, boss] = biomeBoss(key), shape = (id, img) => G.p.bestiary[id] ? img : tinted(img, '#0b0910');
  put(shape(bossId, bossSprite(boss.shape, 0)), W / 2, H - 24);
  [...new Set(t.mobs)].slice(0, 2).forEach((id, n) => put(shape(id, mobSprite(id, 0)), n ? W - 20 : 20, H - 8));
  g.fillStyle = t.air.color; for (let i = 0; i < 18; i++) g.fillRect(Math.floor(noise(i, 3) * W), Math.floor(noise(3, i) * H), 1, 1);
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
  // only what has been taken on: offers stay on Mirel's counter
  const taken = s => s && s !== 'offer';
  const cards = [taken(q.state) ? questCard(q, false) : '', taken(G.p.craft?.state) && G.p.craft.state !== 'over' ? sideQuestCard(false) : '',
    taken(bagQuest()?.state) ? bagQuestCard(false) : '', goblinCards()].join('');
  panelShell('Incarichi', `${cards || '<div class="hint">Nessun incarico accettato.</div>'}<div class="hint">Incarichi consegnati: ${q.i}</div>`);
}

// Mirel's counter has three pages.
const VENDOR_TABS = [['quest', 'Incarichi'], ['buy', 'Compra'], ['sell', 'Vendi']];
let vendorTab = 'quest';

function renderVendor() {
  const p = G.p, L = p.zoneIdx + 1; // prices and item level follow the depth
  const offers = [
    ['Oggetto misterioso: arma', RULES.shop.weapon[0] + L * RULES.shop.weapon[1], () => CLASSES[p.cls].weapon || pick(WPN), 'Un\'arma a caso del tipo che impugni: di rarità adatta alla tua profondità.'],
    ['Oggetto misterioso: armatura', RULES.shop.armour[0] + L * RULES.shop.armour[1], () => pick(['helmet', 'chest', 'gloves', 'boots']), 'Elmo, corazza, guanti o stivali: di rarità adatta alla tua profondità.'],
    ['Oggetto misterioso: gioiello', RULES.shop.jewel[0] + L * RULES.shop.jewel[1], () => pick(['amulet', 'ring', 'belt']), 'Amuleto, anello o cintura: di rarità adatta alla tua profondità.'],
  ];
  const row = (attr, icon, name, price) => `<button class="row ${p.gold < price ? 'poor' : ''}" ${attr}><span>${icon} ${name}</span><b>${price} ${COIN}</b></button>`;
  const q = p.quest;
  offerSideQuest();
  const side = (p.craft && (p.craft.state === 'offer' || p.craft.state === 'done')) || ['offer', 'done'].includes(bagQuest()?.state);
  const buying = () => `<div class="shop">
    ${Object.entries(SUPPLIES).filter(([, s]) => s.price).map(([k, s]) => row(`data-buy="${k}"`, s.icon, s.name, s.price)).join('')}
    ${Object.entries(TOOLS).filter(([k]) => gatheringOpen() && !hasTool(k)).map(([k, t]) => row(`data-tool="${k}"`, toolIcon(k), t.name, t.price)).join('')}
    ${offers.map((o, i) => row(`data-off="${i}"`, iconImg('mystery'), o[0], o[1])).join('')}</div>`;
  const sold = p.sold || [];
  const itemRow = (it, attr, poor) => `<button class="row ${poor ? 'poor' : ''}" ${attr}><span>${itemIcon(it)} <span class="r-${it.rarity}">${esc(it.name)}</span></span><b>${sellPrice(it)} ${COIN}</b></button>`;
  const selling = () => `<div class="shop">${p.inv.map((it, i) => it.starter ? '' : itemRow(it, `data-sell="${i}"`)).join('') || '<div class="hint">Non hai oggetti da vendere.</div>'}
    <div class="hint">${keyName('x', 'X')}: vendi subito</div>
    ${Object.entries(p.supplies).some(([k, n]) => n > 0 && SUPPLIES[k].material) ? `<h3>Risorse</h3>${Object.entries(p.supplies).filter(([k, n]) => n > 0 && SUPPLIES[k].material).map(([k, n]) => `<button class="row" data-res="${k}"><span>${SUPPLIES[k].icon} ${SUPPLIES[k].name} ×${n}</span><b>${RULES.shop.resource} ${COIN}</b></button>`).join('')}` : ''}
    ${sold.length ? `<h3>Riacquista (ultimi venduti)</h3>${sold.map((it, i) => itemRow(it, `data-back="${i}"`, p.gold < sellPrice(it))).join('')}` : ''}</div>`;
  // the quest tab calls for attention when there is something to take or to hand in
  const mark = q.state === 'offer' || q.state === 'done' || side ? ' <i class="news">!</i>' : '';
  // Mirel on the left, the shop on the right
  $('panel').innerHTML = `<canvas class="portrait" width="120" height="260"></canvas><div class="counter">
    <div class="head"><h2>Bottega <span class="money">${p.gold} ${COIN}</span></h2><button id="closeBtn">Chiudi</button></div>
    <div class="tabs">${VENDOR_TABS.map(([id, label]) => `<button data-tab="${id}" class="${id === vendorTab ? 'on' : ''}">${label}${id === 'quest' ? mark : ''}</button>`).join('')}</div>
    ${vendorTab === 'buy' ? buying() : vendorTab === 'sell' ? selling() : sideQuestCard(true) + bagQuestCard(true) + questCard(q, true)}</div>`;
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
  if ($('bagAccept')) $('bagAccept').onclick = () => { acceptBagQuest(); renderPanel(); };
  if ($('bagDeliver')) $('bagDeliver').onclick = () => { deliverBagQuest(); renderPanel(); };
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
    p.gold += n * RULES.shop.resource; sfx('coin'); log(`Venduto: ${n} × ${SUPPLIES[k].name}`, 'up'); save(); renderPanel();
  };
  root.querySelectorAll('[data-res]').forEach(b => {
    const k = b.dataset.res;
    b.quick = () => sellResource(k, 1);
    b.onclick = () => openSheet(`<div class="tip"><div class="name">${SUPPLIES[k].icon} ${SUPPLIES[k].name}</div><div class="sub">Ne hai ${p.supplies[k]}.</div></div>
      <div class="acts"><button data-a="one">Vendi 1 · ${RULES.shop.resource} ${COIN}</button><button data-a="all">Vendi tutto · ${RULES.shop.resource * p.supplies[k]} ${COIN}</button><button data-a="x">Annulla</button></div>`,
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
          const it = makeItem({ slot: slotOf(), ilvl: L, rarity: capRarity(Math.random() < RULES.shop.mysteryRare ? 'rare' : 'magic', L) });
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
  $('screen').classList.toggle('over', G.mode === 'menu'); // the first screens lie over the picture
  $('screen').classList.remove('home');
  $('screen').innerHTML = html;
}

const saveIn = n => loadSave(n);
function showTitle() {
  if (NET.peer) netStop();
  G.mode = 'menu';
  G.p = G.self = null; // so the autosave cannot write this character into another slot
  $('hud').classList.add('hidden');
  const any = SAVE_SLOTS.some(saveIn);
  screen(`<h1 class="logo"><span>ASHEN</span><span>DEPTHS</span></h1>
    <div class="menu">${any ? '<button id="contBtn">Continua</button>' : ''}<button id="newBtn">Nuova partita</button>
    <button id="savesBtn">${iconImg('floppy')}Salvataggi</button></div>
    <div class="hint">V ${VERSION}</div>`);
  $('screen').classList.add('home');
  if (any) $('contBtn').onclick = () => pickSlot('Quale salvataggio?', SAVE_SLOTS.filter(saveIn), n => { saveSlot = n; startGame(true); });
  $('newBtn').onclick = () => freeSlot('Quale vuoi sovrascrivere?', taken => taken ? showReset() : newGame());
  $('savesBtn').onclick = showSaves;
}
// one save as a card: the disk, who it is, where and when
function slotCard(n) {
  const s = saveIn(n), live = G.self && n === saveSlot;
  if (!s) return `<button class="slot empty" data-slot="${n}">${iconImg('floppy')}<span><b>Vuoto</b><small>Posto ${n}</small></span></button>`;
  const when = live ? 'in uso adesso' : s.savedAt ? new Date(s.savedAt).toLocaleString('it', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : `Posto ${n}`;
  return `<button class="slot" data-slot="${n}">${iconImg('floppy')}<span><b>${esc(heroOf(s))}</b><small>${s.atCamp ? 'Accampamento' : `Piano ${(s.zoneIdx || 0) + 1}`} · ${Math.round(s.gold || 0)} monete</small><small>${when}</small></span></button>`;
}
const heroOf = s => cleanName(s.name) || OPTIONS.name || 'Senza nome';
const onSlots = then => $('screen').querySelectorAll('[data-slot]').forEach(b => b.onclick = () => then(+b.dataset.slot));
function pickSlot(title, slots, then) {
  screen(`<h2>${title}</h2><div class="menu slots">${slots.map(slotCard).join('')}<button id="back">Indietro</button></div>`);
  onSlots(then);
  $('back').onclick = showTitle;
}
function showSaves() { pickSlot('Salvataggi', SAVE_SLOTS, n => slotPage(n, showSaves)); }
// what can be done with one save, from the title and from the settings
function slotPage(n, goBack) {
  const s = saveIn(n), live = G.self && n === saveSlot, again = () => slotPage(n, goBack);
  const entry = (id, text, icon) => `<button id="${id}">${icon ? iconImg(icon) : ''}${text}</button>`;
  screen(`<h2>${s ? esc(heroOf(s)) : `Posto ${n}`}</h2><div class="menu">${s && !G.self ? entry('play', 'Gioca', 'm_exit') : ''}${s ? entry('exportBtn', 'Esporta', 'floppyOut') : ''}
    ${entry('importBtn', 'Importa qui', 'floppyIn')}${s && !live ? entry('wipe', 'Cancella', 'm_close') : ''}${entry('back', 'Indietro')}</div>`);
  const on = (id, fn) => { if ($(id)) $(id).onclick = fn; };
  on('play', () => { saveSlot = n; startGame(true); });
  on('exportBtn', () => showExport(n, again));
  on('importBtn', () => askImport(n, again));
  on('wipe', () => {
    screen(`<h2>Cancellare?</h2><p>${esc(heroOf(s))} sparisce per sempre. Se vuoi tenerne una copia, prima esportalo.</p><button id="yes">Sì, cancella</button><button id="no">Annulla</button>`);
    $('yes').onclick = () => { try { localStorage.removeItem(saveKey(n)); } catch (e) { /* not available */ } goBack(); };
    $('no').onclick = again;
  });
  on('back', goBack);
}
// the first empty slot; when all three are taken, the player says which one to give up
function freeSlot(title, then) {
  const free = SAVE_SLOTS.find(n => !saveIn(n));
  if (free) { saveSlot = free; return then(false); }
  pickSlot(title, SAVE_SLOTS, n => { saveSlot = n; then(true); });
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
  const items = [['inv', 'Inventario'], ['quest', 'Incarichi'], ['map', 'Mappa'], ['stats', 'Statistiche'], ['bestiary', 'Diario']];
  screen(`<h2>Menu</h2><div class="menu">${items.map(([k, label]) => `<button data-go="${k}">${iconImg('m_' + k)}${label}</button>`).join('')}
    <button id="options">${iconImg('m_options')}Impostazioni</button><button id="toTitle">${iconImg('m_exit')}Menu principale</button></div>`, true);
  $('screen').querySelectorAll('[data-go]').forEach(b => b.onclick = () => { unpause(); togglePanel(b.dataset.go); panelFromMenu = true; renderPanel(); });
  $('options').onclick = showOptions;
  $('toTitle').onclick = () => { save(); showTitle(); };
}

// Saves travel as files. Both run from a button release, which browsers require for the file
// picker and the share sheet.
const saveNote = (title, message, goBack) => { screen(`<h2>${title}</h2><p>${message}</p><button id="back">Indietro</button>`); $('back').onclick = goBack; };
function showExport(n, goBack) {
  const text = exportText(n), s = saveIn(n);
  if (!s) return saveNote('Non riuscito', 'Il browser non lascia leggere questo salvataggio.', goBack);
  const name = `ashendepths-${heroOf(s).replace(/[^\p{L}\p{N}_-]+/gu, '-')}-${new Date().toISOString().slice(0, 10)}.json`;
  const download = () => {
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      saveNote('Esportato', `${iconImg('floppyOut')} ${esc(name)}<br>Lo trovi nei download.`, goBack);
    } catch (e) { saveNote('Non riuscito', `Il browser non ha creato il file (${esc(e.name)}).`, goBack); }
  };
  // on a phone the share sheet lets you choose where it goes (Files, a message, the cloud)
  const file = new File([text], name, { type: 'application/json' });
  if (COMPUTER || !navigator.canShare || !navigator.canShare({ files: [file] })) return download();
  navigator.share({ files: [file] }).then(() => saveNote('Esportato', 'Il salvataggio è dove lo hai mandato.', goBack), e => e.name === 'AbortError' ? goBack() : download());
}
function askImport(n, goBack) {
  // a controller's buttons are not allowed to open the file picker: a key or a touch is
  if (navigator.userActivation && !navigator.userActivation.isActive) {
    screen(`<h2>Importa</h2><p>Per scegliere il file premi ${keyName('a', 'A')} dalla tastiera o tocca lo schermo.</p><button id="pick">Scegli il file</button><button id="back">Indietro</button>`);
    $('pick').onclick = () => askImport(n, goBack);
    $('back').onclick = goBack;
    return;
  }
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,.txt,application/json,text/plain';
  input.onchange = () => {
    const file = input.files[0];
    if (file) file.text().then(text => confirmImport(readCode(text), n, goBack), () => confirmImport({ why: 'Il file non si apre.' }, n, goBack));
  };
  input.click();
}
function confirmImport(data, n, goBack) {
  if (!data.save) return saveNote('File non valido', `${data.why} Scegli un file esportato da Ashen Depths.`, goBack);
  const old = saveIn(n), s = data.save;
  screen(`<h2>Importare?</h2><p>${iconImg('floppyIn')} ${esc(heroOf(s))}, ${s.atCamp ? 'accampamento' : `piano ${(s.zoneIdx || 0) + 1}`}, ${Math.round(s.gold || 0)} monete.<br>${old ? `Prende il posto di ${esc(heroOf(old))}.` : `Va nel posto ${n}.`}</p><button id="yes">Sì, importa</button><button id="no">Annulla</button>`);
  $('yes').onclick = () => {
    const live = G.self && n === saveSlot;
    if (!importData(data, n)) return saveNote('Non riuscito', 'Il browser non ha spazio o non permette di salvare. Il file va bene: riprova dopo aver liberato spazio o fuori dalla navigazione privata.', showTitle);
    sfx('rare'); saveNote('Importato', `${esc(heroOf(s))} è nel posto ${n}.`, live ? showTitle : goBack);
  };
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
const SETTING_TABS = [['audio', 'Audio'], ['game', 'Gioco'], ['controls', 'Comandi'], ['save', 'Salvataggi'], ['look', 'Aspetto']];
let settingsTab = 'audio';
const settingRow = (attr, label, value) => `<button class="set" ${attr}><span>${label}</span><b>${value}</b></button>`;

function settingsPage() {
  if (settingsTab === 'audio') return Object.entries(VOLUME_LABELS).map(([k, label]) => settingRow(`data-vol="${k}"`, label, `◀ ${OPTIONS[k]} ▶`)).join('')
    + `<button class="set radio ${radio.on ? 'on' : ''}" data-song="1">${iconImg(radio.on ? 'pause' : 'play')}<span>Radio<small>${SONGS[radio.song].name}</small></span><b>◀ ▶</b></button>`
    + settingRow('data-opt="background"', 'Radio in background', OPTIONS.background ? 'sì' : 'no')
    + `<div class="hint">${radio.trouble || `Radio: ${keyName('a', 'A')} avvia e mette in pausa, destra e sinistra cambiano brano.`}</div>`;
  if (settingsTab === 'game') return Object.entries(OPTION_LABELS).map(([k, label]) => settingRow(`data-opt="${k}"`, label, OPTIONS[k] ? 'sì' : 'no')).join('')
    + settingRow('id="nameBtn"', 'Il tuo nome', esc(myName() || 'da impostare')) + settingRow('id="debugBtn"', 'Debug Mode', '›');
  if (settingsTab === 'look') return SHELL_GROUPS.map(([title, kinds]) => `<div class="hint">${title}</div><div class="shells">`
    + Object.keys(SHELLS).filter(k => kinds.includes(SHELLS[k].kind)).map(k => `<button data-shell="${k}" class="${k === OPTIONS.shell ? 'on' : ''}"><img alt="" src="${shellThumb(k)}"><span>${SHELLS[k].name}</span></button>`).join('') + '</div>').join('');
  if (settingsTab === 'save') return SAVE_SLOTS.map(slotCard).join('');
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
  onSlots(n => slotPage(n, showOptions));
  // A raises the volume and wraps around; left and right on the d-pad adjust it
  $('screen').querySelectorAll('[data-vol]').forEach(b => b.onclick = () => changeVolume(b.dataset.vol, 1, true));
  $('screen').querySelectorAll('[data-song]').forEach(b => b.onclick = () => toggleRadio());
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
