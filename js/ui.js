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

const COIN = '<i class="coin"></i>';
const ARROWS = { left: '◀', up: '▲', right: '▶', down: '▼' };

// ---------- HUD ----------
let hudSkills = [];
function buildHud() {
  const c = CLASSES[G.p.cls];
  $('skillbar').innerHTML = c.skills.slice(0, 2).map((s, i) => `<div class="slot" data-skill="${s}"><span>${SKILLS[s].icon}</span><span class="key">${SKILL_KEYS[i]}</span><div class="cd"></div></div>`).join('');
  hudSkills = [...$('skillbar').children];
  hudSkills.forEach(el => {
    el.onmousemove = e => showTip(skillTip(el.dataset.skill), e);
    el.onmouseleave = hideTip;
  });

}

function updateHud() {
  const p = G.p, st = p.stats, z = G.zone;
  $('lifeFill').style.height = clamp(p.life / st.maxLife * 100, 0, 100) + '%';
  $('esFill').style.height = st.maxEs ? clamp(p.es / st.maxEs * 100, 0, 100) + '%' : '0';
  // on the phone the bars are upright, so the fraction is stacked too
  const frac = (a, b) => GBC ? `${a}\n──\n${b}` : `${a}/${b}`;
  $('lifeText').textContent = frac(Math.ceil(Math.max(0, p.life)), st.maxLife) + (st.maxEs ? `\n🛡${Math.ceil(p.es)}` : '');
  $('manaFill').style.height = clamp(p.mana / Math.max(1, st.maxMana) * 100, 0, 100) + '%';
  $('manaText').textContent = frac(Math.floor(p.mana), st.maxMana);
  $('statusText').innerHTML = `${COIN} ${p.gold}`;
  const weak = debuff(), mark = weak ? `${DEBUFFS[weak].icon} ${DEBUFFS[weak].name}` : '';
  if ($('debuff').textContent !== mark) $('debuff').textContent = mark;
  $('zoneName').textContent = z.biome;
  $('zoneSub').textContent = z.name;
  CLASSES[p.cls].skills.slice(0, 2).forEach((s, i) => {
    const el = hudSkills[i], info = skillInfo(s);
    const owned = hasSkill(s);
    el.classList.toggle('locked', !owned);
    el.classList.toggle('nomana', owned && info.cost > p.mana);
    el.querySelector('.cd').style.height = (p.cds[s] > 0 && info.cd ? p.cds[s] / info.cd * 100 : 0) + '%';
  });
  const b = z.boss;
  const show = b && b.hp > 0 && b.aggro;
  $('bossBar').classList.toggle('hidden', !show);
  if (show) { $('bossName').textContent = b.name; $('bossFill').style.width = b.hp / b.maxHp * 100 + '%'; }
}

// ---------- Tooltip ----------
function showTip(html, e) {
  if (GBC) return; // col dito non esiste il passaggio del mouse
  const t = $('tooltip');
  if (t.innerHTML !== html) t.innerHTML = html;
  t.classList.remove('hidden');
  const w = t.offsetWidth, h = t.offsetHeight;
  t.style.left = clamp(e.clientX + 16 + w > innerWidth ? e.clientX - w - 12 : e.clientX + 16, 4, innerWidth - w - 4) + 'px';
  t.style.top = clamp(e.clientY - h / 2, 4, Math.max(4, innerHeight - h - 4)) + 'px';
}
const hideTip = () => $('tooltip').classList.add('hidden');

const statLine = (k, v) => (STAT_TEXT[k] || k + ' #').replace('+#', (v < 0 ? '' : '+') + v).replace('#', v);
function itemTip(it, title = '') {
  let h = `<div class="tip">${title ? `<div class="sub">${title}</div>` : ''}<div class="name r-${it.rarity}">${esc(it.name)}</div>`;
  if (it.name !== it.base) h += `<div class="r-${it.rarity}">${esc(it.base)}</div>`;
  h += `<div class="sub">${SLOTS[it.slot === 'ring' ? 'ring1' : WPN.includes(it.slot) ? 'weapon' : it.slot]}</div><hr>`;
  if (it.skill) {
    const owner = Object.values(CLASSES).find(c => c.skills.includes(it.skill)), ready = CLASSES[G.p.cls].skills.includes(it.skill);
    h += `<div class="${ready ? 'up' : 'down'}">Abilità attiva: ${SKILLS[it.skill].icon} ${SKILLS[it.skill].name}${ready ? '' : ` (serve ${{ sword: 'la spada', staff: 'il bastone', bow: 'l\'arco' }[owner.weapon]})`}</div>`;
  }
  if (it.dmg) h += `<div>Danno ${it.dmg[0]}–${it.dmg[1]} · ${it.aps} att/s</div>`;
  for (const k in it.imp) h += `<div class="imp">${statLine(k, it.imp[k])}</div>`;
  if (modCount(it)) h += '<hr>';
  for (const k in it.mods) h += `<div class="mod">${statLine(k, it.mods[k])}</div>`;
  if (it.flavor) h += `<div class="flavor">${esc(it.flavor)}</div>`;
  return h + '</div>';
}
function skillTip(id) {
  const p = G.p, i = CLASSES[p.cls].skills.indexOf(id), s = skillInfo(id);
  let h = `<div class="tip"><div class="name r-rare">${s.sk.name}</div><div class="sub">${SKILL_KEYS[i]} · ${s.sk.tags.join(', ')}</div><hr><div>${s.sk.desc}</div><hr>`;
  h += `<div>Danno medio: <b>${Math.round(s.avg)}</b></div><div class="sub">Costo ${s.cost} · tempo ${s.time.toFixed(2)}s${s.cd ? ` · ricarica ${s.cd.toFixed(1)}s` : ''}</div>`;
  return h + '</div>';
}

// ---------- Pannelli ----------
let openPanel = null, panelFromMenu = false;
function togglePanel(name) {
  if (G.mode !== 'play') return;
  if (openPanel === name) return closePanel();
  openPanel = name; panelFromMenu = false;
  hideTip();
  $('panel').classList.remove('hidden');
  renderPanel();
}
function closePanel() {
  openPanel = null;
  $('panel').classList.add('hidden');
  hideTip();
  save();
}
function renderPanel() {
  if (!openPanel) return;
  $('panel').classList.toggle('wide', openPanel === 'stash' || openPanel === 'bestiary' || openPanel === 'vendor');
  $('panel').classList.toggle('shopview', openPanel === 'vendor');
  ({ inv: renderInventory, stats: renderStats, vendor: renderVendor, stash: renderStash, bestiary: renderBestiary, help: renderHelp })[openPanel]();
}
function panelShell(title, body) {
  $('panel').innerHTML = `<div class="head"><h2>${title}</h2><button id="closeBtn">${GBC ? 'Chiudi' : 'Chiudi (Esc)'}</button></div>${body}`;
  $('closeBtn').onclick = closePanel;
}

const itemIcon = it => SLOT_ICON[it.slot];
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

function renderInventory() {
  const p = G.p;
  const cell = (it, attrs, label = '') => it
    ? `<div class="cell ${it.rarity}" ${attrs}>${itemIcon(it)}${it.skill ? '<i class="gives">✦</i>' : ''}${attrs.startsWith('data-i') ? upgradeMark(it) : ''}</div>`
    : `<div class="cell" ${attrs}><small>${label}</small></div>`;
  const equip = Object.entries(SLOTS).map(([s, n]) => cell(p.equip[s], `data-eq="${s}"`, n)).join('');
  // consumables sit in the bag like every other object, one cell per kind
  const supplies = Object.entries(SUPPLIES).filter(([k]) => p.supplies[k]);
  let grid = supplies.map(([k, s]) => `<div class="cell supply" data-sup="${k}">${s.icon}${s.unique ? '' : `<b>${p.supplies[k]}</b>`}</div>`).join('');
  for (let i = 0; i < Math.max(p.inv.length, bagSize(p) - supplies.length); i++) grid += cell(p.inv[i], `data-i="${i}"`);
  panelShell(`Inventario <span class="money">${p.gold} ${COIN}</span>`, `<div class="cols">
    <div><div class="equip">${equip}</div></div>
    <div><div class="hint">Borsa ${bagUsed(p)}/${bagSize(p)}</div><div class="grid">${grid}</div>
      <div style="margin-top:8px"><button id="junkBtn">Frantuma tutti i normali e magici</button></div></div>
  </div>`);

  const root = $('panel');
  root.querySelectorAll('[data-sup]').forEach(el => el.onclick = () => supplySheet(el.dataset.sup));
  $('junkBtn').onclick = () => {
    const junk = p.inv.filter(i => (i.rarity === 'normal' || i.rarity === 'magic') && !i.skill);
    const coins = junk.reduce((a, i) => a + salvageValue(i), 0);
    p.inv = p.inv.filter(i => !junk.includes(i));
    p.gold += coins; sfx('coin'); log(`Frantumati ${junk.length} oggetti: +${coins} monete.`); renderPanel();
  };
  const tipFor = (it, e, inInv) => {
    let h = itemTip(it);
    if (inInv) {
      const old = p.equip[equipSlotFor(it)];
      if (old) h += itemTip(old, 'Indossato');
    }
    showTip(h, e);
  };
  root.querySelectorAll('[data-i], [data-eq]').forEach(el => {
    const inInv = el.dataset.i !== undefined;
    const get = () => inInv ? p.inv[+el.dataset.i] : p.equip[el.dataset.eq];
    el.onmousemove = e => { const it = get(); if (it) tipFor(it, e, inInv); else hideTip(); };
    el.onmouseleave = hideTip;
    el.onclick = e => {
      const it = get();
      if (!it) return;
      // abilities open the card with the mapping buttons on a keyboard too
      if (!e.act && (GBC || it.skill)) return itemSheet(it, inInv, el);
      if (inInv && e.shiftKey) { p.inv.splice(+el.dataset.i, 1); p.gold += salvageValue(it); sfx('coin'); }
      else if (inInv && e.ctrlKey) { p.inv.splice(+el.dataset.i, 1); G.zone.drops.push({ type: 'item', item: it, x: p.x, y: p.y, born: G.t }); }
      else if (inInv) {
        const slot = equipSlotFor(it), old = p.equip[slot];
        p.inv.splice(+el.dataset.i, 1);
        if (old) p.inv.push(old);
        p.equip[slot] = it;
        sfx('loot');
      } else {
        if (bagFull(p)) return log('Borsa piena.');
        p.inv.push(it); delete p.equip[el.dataset.eq];
      }
      hideTip(); refresh(); renderPanel();
    };
  });
}

// ---------- Mapping on the arrows ----------
const sameAction = (a, b) => !!a && a.supply === b.supply && a.skill === b.skill;
const mapButtons = action => `<div class="maps"><span>Mappa su</span>${DIRS.map(d => `<button data-map="${d}" class="${sameAction(G.p.map[d], action) ? 'active' : ''}">${ARROWS[d]}</button>`).join('')}</div>`;
// One action lives on one arrow; choosing the same arrow again frees it.
function toggleMap(dir, action) {
  const was = sameAction(G.p.map[dir], action);
  for (const d of DIRS) if (sameAction(G.p.map[d], action)) delete G.p.map[d];
  if (!was) G.p.map[dir] = action;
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
    <div class="acts"><button data-a="use">Usa</button><button data-a="x">Chiudi</button></div>${mapButtons({ supply: kind })}`, data => {
    if (data.map) { toggleMap(data.map, { supply: kind }); return supplySheet(kind); }
    if (data.a === 'use' && useSupply(kind)) { updateHud(); updateGbc(); if (openPanel) renderPanel(); }
  });
}

// Card of an item with its actions
function itemSheet(it, inInv, el) {
  const p = G.p, old = inInv ? p.equip[equipSlotFor(it)] : null;
  const usable = it.skill && CLASSES[p.cls].skills.includes(it.skill);
  openSheet(`<div class="acts">
      <button data-a="use">${inInv ? 'Equipaggia' : 'Togli'}</button>
      ${inInv ? `<button data-a="sell">Frantuma +${salvageValue(it)} ${COIN}</button><button data-a="drop">Getta</button>` : ''}
      <button data-a="x">Chiudi</button></div>
    ${usable ? (inInv ? '<div class="hint">Equipaggialo per mapparlo su una freccia.</div>' : mapButtons({ skill: it.skill })) : ''}
    ${itemTip(it)}${old ? itemTip(old, 'Indossato') : ''}`, data => {
    if (data.map) { toggleMap(data.map, { skill: it.skill }); return itemSheet(it, inInv, el); }
    if (data.a !== 'x') el.onclick({ act: true, shiftKey: data.a === 'sell', ctrlKey: data.a === 'drop' });
  });
}

function renderStats() {
  const p = G.p, st = p.stats;
  const rows = [['Vita', st.maxLife], ['Scudo energetico', st.maxEs], ['Mana', st.maxMana], ['Forza / Des / Int', `${st.str} / ${st.dex} / ${st.int}`],
    ['Danno attacco base', Math.round(skillInfo(CLASSES[p.cls].skills[0]).avg)], ['Critico', (st.critChance * 100).toFixed(1) + '%'], ['Armatura', st.armour], ['Evasione', st.evasion],
    ['Res. fuoco', st.fireRes + '%'], ['Res. gelo', st.coldRes + '%'], ['Res. fulmine', st.lightRes + '%'], ['Vel. movimento', '+' + st.moveSpeed + '%'],
    ['Potenza schivata', '+' + Math.round((rollPower() - 1) * 100) + '%'], ['Rarità oggetti', '+' + (st.rarity || 0) + '%'], ['Uccisioni', p.kills], ['Morti', p.deaths]];
  panelShell('Statistiche', `<div class="stats">${rows.map(r => `<div><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}</div>`);
}

// ---------- Storage hut ----------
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
  panelShell('Deposito', `<div class="hint">${GBC ? 'Z: sposta al volo · A: dettagli' : 'Clic: dettagli · Shift+clic: sposta'}</div><div class="two">
    <div><h3>Deposito ${w.stash.length + stacksIn(w.stashSupplies)}/${stashSize()}</h3><div class="grid">${cells(w.stash, w.stashSupplies, 'box', stashSize())}</div></div>
    <div><h3>Borsa ${bagUsed(p)}/${bagSize(p)}</h3><div class="grid">${cells(p.inv, p.supplies, 'bag', bagSize(p))}</div></div></div>`);
  const boxFull = () => w.stash.length + stacksIn(w.stashSupplies) >= stashSize();
  const move = (from, to, i, full) => {
    if (!from[i]) return;
    if (full()) return log('Non c\'è più spazio.');
    to.push(from.splice(i, 1)[0]); sfx('loot'); save(); renderPanel();
  };
  const moveStack = (from, to, k, full) => { if (!to[k] && full()) return log('Non c\'è più spazio.'); to[k] = (to[k] || 0) + from[k]; delete from[k]; sfx('loot'); save(); renderPanel(); };
  // every full cell can be moved at once (Z) or opened to read it first (A)
  const root = $('panel');
  // wear an item straight from either side: what was worn takes its place there
  const equipFrom = (list, i) => {
    const it = list[i], slot = equipSlotFor(it), old = p.equip[slot];
    list.splice(i, 1);
    if (old) list.push(old);
    p.equip[slot] = it;
    sfx('loot'); refresh(); save(); renderPanel();
  };
  // drink or apply a consumable, also one that is lying in storage
  const useFrom = (supplies, kind) => {
    if (supplies !== p.supplies) { supplies[kind]--; p.supplies[kind] = (p.supplies[kind] || 0) + 1; }
    if (!useSupply(kind) && supplies !== p.supplies) { p.supplies[kind]--; supplies[kind]++; }
    if (supplies[kind] <= 0) delete supplies[kind];
    updateHud(); save(); if (openPanel) renderPanel();
  };
  const bind = (selector, card, transfer, label, action) => root.querySelectorAll(selector).forEach(el => {
    const html = card(el);
    if (!html) return;
    el.quick = () => transfer(el);
    el.onclick = e => {
      if (e.shiftKey) return transfer(el);
      const extra = action && action(el);
      openSheet(`${html}<div class="acts"><button data-a="move">${label}</button>${extra ? `<button data-a="act">${extra[0]}</button>` : ''}<button data-a="x">Chiudi</button></div>`,
        data => { if (data.a === 'move') transfer(el); else if (data.a === 'act') extra[1](); });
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
function renderBestiary() {
  const p = G.p;
  const entry = (id, name, note) => `<button class="beast ${p.bestiary[id] ? '' : 'unknown'}" data-beast="${id}"><canvas width="128" height="128"></canvas>
    <span><b>${p.bestiary[id] ? name : '???'}</b><small>${p.bestiary[id] ? `${note} · sconfitti: ${p.bestiary[id]}` : 'non ancora incontrato'}</small></span></button>`;
  panelShell('Bestiario', `<h3>Creature</h3><div class="beasts">${Object.entries(MONSTERS).map(([id, d]) => entry(id, d.name, MOB_NOTES[id])).join('')}</div>
    <h3>Guardiani</h3><div class="beasts">${Object.entries(BOSSES).map(([id, d]) => entry(id, d.name, THEMES[d.theme].name)).join('')}</div>`);
  const game = ctx;
  $('panel').querySelectorAll('[data-beast]').forEach(el => {
    const id = el.dataset.beast, boss = BOSSES[id], d = boss || MONSTERS[id], g = el.querySelector('canvas').getContext('2d');
    ctx = g;
    const k = 100 / (d.h * (boss ? 1.45 : 1.3) + 10);
    g.setTransform(k, 0, 0, k, 64, 118);
    drawCreature({ type: id, def: d, rank: boss ? 'boss' : 'normal', r: d.r, h: d.h, color: d.color, face: 0, wind: 0, mods: [] }, 0, 0, d.color, 1.2);
    if (!p.bestiary[id]) { g.globalCompositeOperation = 'source-atop'; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b0910'; g.fillRect(0, 0, 128, 128); }
  });
  ctx = game;
}

function renderVendor() {
  const p = G.p, L = p.zoneIdx + 1; // prices and item level follow the depth
  const offers = [
    ['Oggetto misterioso: arma', 30 + L * 12, () => CLASSES[p.cls].weapon || pick(WPN), 'Un\'arma a caso del tipo che impugni: magica, a volte rara.'],
    ['Oggetto misterioso: armatura', 25 + L * 10, () => pick(['helmet', 'chest', 'gloves', 'boots']), 'Elmo, corazza, guanti o stivali: magici, a volte rari.'],
    ['Oggetto misterioso: gioiello', 30 + L * 12, () => pick(['amulet', 'ring', 'belt']), 'Amuleto, anello o cintura: magici, a volte rari.'],
  ];
  const row = (attr, icon, name, price) => `<button class="row ${p.gold < price ? 'poor' : ''}" ${attr}><span>${icon} ${name}</span><b>${price} ${COIN}</b></button>`;
  const q = p.quest, def = questDef(q.i);
  const card = `<div class="quest ${q.state}"><b>${def.title}</b><span>${def.text}</span>
    ${q.state === 'active' ? `<span class="count">${q.n}/${def.n}</span>` : ''}<span class="prize">Premio: ${rewardText(q.reward)}</span>
    ${q.state === 'offer' ? '<button id="acceptBtn">Accetta incarico</button>' : q.state === 'done' ? '<button id="deliverBtn">Consegna</button>' : ''}</div>`;
  // Mirel on the left, the shop on the right
  $('panel').innerHTML = `<canvas class="portrait" width="90" height="195"></canvas><div class="counter">
    <div class="head"><h2>Bottega <span class="money">${p.gold} ${COIN}</span></h2><button id="closeBtn">Chiudi</button></div>${card}<div class="shop">
    ${Object.entries(SUPPLIES).filter(([, s]) => s.price).map(([k, s]) => row(`data-buy="${k}"`, s.icon, s.name, s.price)).join('')}
    ${offers.map((o, i) => row(`data-off="${i}"`, '🎁', o[0], o[1])).join('')}
    </div></div>`;
  $('closeBtn').onclick = closePanel;
  drawMerchantPortrait($('panel').querySelector('.portrait'));
  if ($('acceptBtn')) $('acceptBtn').onclick = () => { acceptQuest(); renderPanel(); };
  if ($('deliverBtn')) $('deliverBtn').onclick = () => { deliverQuest(); renderPanel(); };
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
  root.querySelectorAll('[data-off]').forEach(b => b.onclick = () => {
    const [name, price, slotOf, desc] = offers[+b.dataset.off];
    buySheet({
      icon: '🎁', name, desc, price, room: bagSize(p) - bagUsed(p),
      buy: n => {
        for (let i = 0; i < n; i++) {
          const it = Math.random() < .02 ? makeUnique(L, p.cls) : makeItem({ slot: slotOf(), ilvl: L, rarity: Math.random() < .15 ? 'rare' : 'magic' });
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
    ${max ? `<div class="qty"><button id="lessBtn">−</button><button id="qtyBtn"></button><button id="moreBtn">+</button></div>
    <div class="hint">Massimo ${max} · ◀ ▶ per cambiare</div>` : `<div class="down">${why}</div>`}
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

const HELP = `<div class="help">
  <b>W A S D</b><span>muoviti</span><b>Mouse</b><span>mira</span>
  <b>Clic sx / dx</b><span>attacco primario / secondario</span><b>1 2 3 4</b><span>quello che hai mappato sulle frecce</span>
  <b>Spazio</b><span>schivata: ti rende invulnerabile per un attimo</span>
  <b>F o clic sull'etichetta</b><span>raccogli, parla, apri, entra nel portale</span>
  <b>I / C / B</b><span>inventario / statistiche / bestiario</span><b>Tab</b><span>mappa grande</span>
  <b>M</b><span>audio</span><b>Esc</b><span>chiudi / pausa</span></div>`;
function renderHelp() { panelShell('Comandi', HELP + '<p class="hint">Le aree rosse a terra stanno per esplodere: schivale.</p>'); }

// ---------- Schermate ----------
function screen(html) {
  $('screen').classList.toggle('side', GBC && G.mode === 'play');
  $('screen').innerHTML = html;
  hideTip();
}

function showTitle() {
  G.mode = 'menu';
  $('hud').classList.add('hidden');
  const s = loadSave();
  screen(`<h1>ASHEN DEPTHS</h1>
    ${s ? `<button id="contBtn" style="font-size:18px;padding:10px 26px">Continua</button>` : ''}
    <button id="newBtn" style="font-size:18px;padding:10px 26px">Nuova partita</button>
    <button id="importBtn">Importa salvataggio</button>
    <div class="hint">V ${VERSION}</div>`);
  $('importBtn').onclick = () => askImport(showTitle);
  const cont = $('contBtn');
  if (cont) cont.onclick = () => startGame(true);
  $('newBtn').onclick = () => loadSave() ? showReset() : startGame(false);
}

// Character = gear, bag, coins and counters. World = how deep the dungeon run is and its bosses.
const RESETS = {
  hero: { label: 'Resetta il personaggio', warn: 'Perdi equipaggiamento, inventario, monete, incarichi e bestiario. Dungeon e deposito restano.',
    apply: s => ({ zoneIdx: s.zoneIdx, world: s.world, atCamp: true }) },
  world: { label: 'Resetta il mondo', warn: 'Dungeon nuovo di zecca e deposito svuotato. Il personaggio resta com\'è.',
    apply: s => ({ ...s, world: null, zoneIdx: 0, atCamp: true }) },
  both: { label: 'Resetta entrambi', warn: 'Si cancella tutto e ricominci da zero.' },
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
    if (!r.apply) return startGame(false);
    G.p = null;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(r.apply(loadSave()))); } catch (e) { /* not available */ }
    startGame(true);
  };
  $('no').onclick = showReset;
}

function showPause() {
  if (GBC) return showGbcMenu();
  G.paused = true;
  screen(`<h2>Pausa</h2><button id="resume">Riprendi</button><button id="toTitle">Menu principale</button>${HELP}`);
  $('resume').onclick = unpause;
  $('toTitle').onclick = () => { save(); G.paused = false; showTitle(); };
}
function showGbcMenu() {
  screen(`<h2>Menu</h2><div class="menu">
    <button id="resume">Riprendi</button><button id="inventory">Inventario</button><button id="stats">Statistiche</button><button id="bestiary">Bestiario</button>
    <button id="options">Impostazioni</button><button id="toTitle">Menu principale</button></div>`);
  $('resume').onclick = unpause;
  $('inventory').onclick = () => { unpause(); togglePanel('inv'); panelFromMenu = true; };
  $('stats').onclick = () => { unpause(); togglePanel('stats'); panelFromMenu = true; };
  $('bestiary').onclick = () => { unpause(); togglePanel('bestiary'); panelFromMenu = true; };
  $('options').onclick = showOptions;
  $('toTitle').onclick = () => { save(); G.paused = false; showTitle(); };
}
// Both run from a button release, which browsers require for the clipboard.
function showExport(goBack) {
  const code = exportCode();
  const done = text => {
    screen(`<h2>Salvataggio</h2><p>${text}</p><button id="back">Indietro</button>`);
    $('back').onclick = goBack;
  };
  const manual = () => { window.prompt('Copia tutto questo codice:', code); done('Conserva il codice e importalo sull\'altro dispositivo.'); };
  if (!navigator.clipboard) return manual();
  navigator.clipboard.writeText(code).then(() => done('Codice copiato. Incollalo in una nota, poi importalo sull\'altro dispositivo.'), manual);
}
function askImport(goBack) {
  const text = window.prompt('Incolla il codice del salvataggio:');
  if (!text) return;
  const data = readCode(text);
  if (!data) {
    screen(`<h2>Codice non valido</h2><p>Controlla di averlo copiato per intero.</p><button id="back">Indietro</button>`);
    $('back').onclick = goBack;
    return;
  }
  screen(`<h2>Importare?</h2><p>Il salvataggio su questo dispositivo verrà sostituito.</p><button id="yes">Sì, importa</button><button id="no">Annulla</button>`);
  $('yes').onclick = () => { if (importData(data)) { G.paused = false; showTitle(); } };
  $('no').onclick = goBack;
}

function showOptions() {
  screen(`<h2>Impostazioni</h2><div class="menu">
    ${Object.entries(VOLUME_LABELS).map(([k, label]) => `<button data-vol="${k}">${label}: ◀ ${OPTIONS[k]} ▶</button>`).join('')}
    ${Object.entries(OPTION_LABELS).map(([k, label]) => `<button data-opt="${k}">${label}: ${OPTIONS[k] ? 'sì' : 'no'}</button>`).join('')}
    <button id="godBtn">God Mode: ${G.god ? 'sì' : 'no'}</button>
    <button id="exportBtn">Esporta salvataggio</button><button id="importBtn">Importa salvataggio</button>
    <button id="back">Indietro</button></div>`);
  // immortality for testing: the password is asked to turn it on; it lasts until the page is reloaded
  $('godBtn').onclick = () => {
    if (G.god) G.god = false;
    else {
      const typed = window.prompt('Password per la God Mode:');
      if (typed === null) return;
      if (typed.trim() !== GOD_PASSWORD) return log('Password errata.', 'down');
      G.god = true;
      log('God Mode attiva: sei immortale.', 'up');
    }
    showOptions();
  };
  $('exportBtn').onclick = () => showExport(showOptions);
  $('importBtn').onclick = () => askImport(showOptions);
  // A raises the volume and wraps around; left and right on the d-pad adjust it
  $('screen').querySelectorAll('[data-vol]').forEach(b => b.onclick = () => changeVolume(b.dataset.vol, 1, true));
  $('screen').querySelectorAll('[data-opt]').forEach(b => b.onclick = () => { toggleOption(b.dataset.opt); showOptions(); });
  $('back').onclick = showGbcMenu;
}
function changeVolume(key, step, wrap) {
  const v = OPTIONS[key] + step;
  setOption(key, wrap && v > 10 ? 0 : clamp(v, 0, 10));
  showOptions();
  sfx(key === 'volSfx' ? 'coin' : 'move');
}
function unpause() { G.paused = false; screen(''); }
// pop-up before an item changes the whole dungeon
function confirmGate(kind) {
  const s = SUPPLIES[kind];
  G.paused = !GBC;
  const what = s.gate === 'rebuild'
    ? 'Il dungeon verrà generato da capo: piani nuovi, forzieri e santuari nuovi. Il tuo portale svanisce. Il deposito resta.'
    : 'Tutti i mostri, guardiani compresi, ricompaiono in ogni piano. I piani restano come sono.';
  screen(`<h2>${s.icon} ${s.name}</h2><p>${what}</p><button id="yes">Usa</button><button id="no">Annulla</button>`);
  $('yes').onclick = () => { unpause(); applyGate(kind); };
  $('no').onclick = unpause;
}

function showDeath() {
  screen(`<h1 style="color:#c33">SEI CADUTO</h1><button id="respawn">Torna all'accampamento</button>`);
  $('respawn').onclick = () => { screen(''); G.mode = 'play'; enterTown(); };
}
