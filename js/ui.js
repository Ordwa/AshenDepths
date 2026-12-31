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
  ({ inv: renderInventory, stats: renderStats, vendor: renderVendor, help: renderHelp })[openPanel]();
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

function renderInventory() {
  const p = G.p;
  const cell = (it, attrs, label = '') => it
    ? `<div class="cell ${it.rarity}" ${attrs}>${itemIcon(it)}${it.skill ? '<i class="gives">✦</i>' : ''}</div>`
    : `<div class="cell" ${attrs}><small>${label}</small></div>`;
  const equip = Object.entries(SLOTS).map(([s, n]) => cell(p.equip[s], `data-eq="${s}"`, n)).join('');
  // consumables sit in the bag like every other object, one cell per kind
  const supplies = Object.entries(SUPPLIES).filter(([k]) => p.supplies[k]);
  let grid = supplies.map(([k, s]) => `<div class="cell supply" data-sup="${k}">${s.icon}${s.unique ? '' : `<b>${p.supplies[k]}</b>`}</div>`).join('');
  for (let i = 0; i < Math.max(p.inv.length, 40 - supplies.length); i++) grid += cell(p.inv[i], `data-i="${i}"`);
  panelShell(`Inventario <span class="money">${p.gold} ${COIN}</span>`, `<div class="cols">
    <div><div class="equip">${equip}</div></div>
    <div><div class="grid">${grid}</div>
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
        if (p.inv.length >= 40) return log('Inventario pieno.');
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

function renderVendor() {
  const p = G.p, L = p.zoneIdx + 1; // prices and item level follow the depth
  const offers = [
    ['Oggetto misterioso: arma', 30 + L * 12, () => CLASSES[p.cls].weapon || pick(WPN)],
    ['Oggetto misterioso: armatura', 25 + L * 10, () => pick(['helmet', 'chest', 'gloves', 'boots'])],
    ['Oggetto misterioso: gioiello', 30 + L * 12, () => pick(['amulet', 'ring', 'belt'])],
  ];
  const row = (attr, icon, name, price) => `<button class="row" ${attr} ${p.gold < price ? 'disabled' : ''}><span>${icon} ${name}</span><b>${price} ${COIN}</b></button>`;
  panelShell(`Mirel - Merchant <span class="money">${p.gold} ${COIN}</span>`, `<div class="shop">
    ${Object.entries(SUPPLIES).filter(([, s]) => s.price).map(([k, s]) => row(`data-buy="${k}"`, s.icon, s.name, s.price)).join('')}
    ${offers.map((o, i) => row(`data-off="${i}"`, '🎁', o[0], o[1])).join('')}
    </div>`);
  const root = $('panel');
  root.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
    const s = SUPPLIES[b.dataset.buy];
    if (p.gold < s.price) return;
    p.gold -= s.price; p.supplies[b.dataset.buy] = (p.supplies[b.dataset.buy] || 0) + 1; sfx('loot'); save(); renderPanel();
  });
  root.querySelectorAll('[data-off]').forEach(b => b.onclick = () => {
    const o = offers[+b.dataset.off];
    if (p.gold < o[1]) return;
    if (p.inv.length >= 40) return log('Inventario pieno.');
    p.gold -= o[1];
    const r = Math.random();
    const it = r < .03 ? makeUnique(L, p.cls) : makeItem({ slot: o[2](), ilvl: L, rarity: r < .3 ? 'rare' : 'magic' });
    p.inv.push(it); log(`Ottieni: ${it.name}`, 'r-' + it.rarity); sfx(it.rarity === 'magic' ? 'loot' : 'rare'); renderPanel();
  });
}

const HELP = `<div class="help">
  <b>W A S D</b><span>muoviti</span><b>Mouse</b><span>mira</span>
  <b>Clic sx / dx</b><span>attacco primario / secondario</span><b>1 2 3 4</b><span>quello che hai mappato sulle frecce</span>
  <b>Spazio</b><span>schivata: ti rende invulnerabile per un attimo</span>
  <b>F o clic sull'etichetta</b><span>raccogli, parla, apri, entra nel portale</span>
  <b>I / C</b><span>inventario / statistiche</span><b>Tab</b><span>mappa grande</span>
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
  hero: { label: 'Resetta il personaggio', warn: 'Perdi equipaggiamento, inventario e monete. Il dungeon resta al piano raggiunto.',
    apply: s => ({ zoneIdx: s.zoneIdx, boss: s.boss, bossBag: s.bossBag, atCamp: true }) },
  world: { label: 'Resetta il mondo', warn: 'Il dungeon ricomincia dal primo piano con boss rimescolati. Il personaggio resta com\'è.',
    apply: s => ({ ...s, zoneIdx: 0, boss: null, bossBag: [], atCamp: true }) },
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
    <button id="resume">Riprendi</button><button id="inventory">Inventario</button><button id="stats">Statistiche</button>
    <button id="options">Impostazioni</button><button id="toTitle">Menu principale</button></div>`);
  $('resume').onclick = unpause;
  $('inventory').onclick = () => { unpause(); togglePanel('inv'); panelFromMenu = true; };
  $('stats').onclick = () => { unpause(); togglePanel('stats'); panelFromMenu = true; };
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
    <button id="exportBtn">Esporta salvataggio</button><button id="importBtn">Importa salvataggio</button>
    <button id="back">Indietro</button></div>`);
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
function showDeath() {
  screen(`<h1 style="color:#c33">SEI CADUTO</h1><button id="respawn">Torna all'accampamento</button>`);
  $('respawn').onclick = () => { screen(''); G.mode = 'play'; enterTown(); };
}
