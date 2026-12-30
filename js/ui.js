'use strict';
// HUD, pannelli (inventario, gemme, passive, mercante), schermate.

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function log(msg, cls = '') {
  const el = document.createElement('div');
  el.className = cls; el.textContent = msg;
  $('log').appendChild(el);
  while ($('log').children.length > 7) $('log').firstChild.remove();
  setTimeout(() => el.remove(), 6000);
}

// ---------- HUD ----------
let hudSkills = [], hudFlasks = [];
function buildHud() {
  const c = CLASSES[G.p.cls];
  $('skillbar').innerHTML = c.skills.map((s, i) => `<div class="slot" data-skill="${s}"><span>${SKILLS[s].icon}</span><span class="key">${SKILL_KEYS[i]}</span><div class="cd"></div></div>`).join('');
  hudSkills = [...$('skillbar').children];
  hudSkills.forEach(el => {
    el.onmousemove = e => showTip(skillTip(el.dataset.skill), e);
    el.onmouseleave = hideTip;
  });
  $('flasks').innerHTML = [['life', '1', '#a02424'], ['mana', '2', '#2450a8']].map(([k, key, col]) =>
    `<div class="slot flask" data-flask="${k}" title="Ampolla di ${k === 'life' ? 'vita' : 'mana'} (${key}). Si ricarica uccidendo."><div class="level" style="background:${col}"></div><span class="key">${key}</span><span></span></div>`).join('');
  hudFlasks = [...$('flasks').children];
  hudFlasks.forEach(el => el.onclick = () => useFlask(el.dataset.flask));
}

function updateHud() {
  const p = G.p, st = p.stats, z = G.zone;
  $('lifeFill').style.height = clamp(p.life / st.maxLife * 100, 0, 100) + '%';
  $('esFill').style.height = st.maxEs ? clamp(p.es / st.maxEs * 100, 0, 100) + '%' : '0';
  $('lifeText').textContent = `${Math.ceil(Math.max(0, p.life))}/${st.maxLife}` + (st.maxEs ? `\n🛡 ${Math.ceil(p.es)}` : '');
  $('manaFill').style.height = clamp(p.mana / Math.max(1, st.maxMana) * 100, 0, 100) + '%';
  $('manaText').textContent = `${Math.floor(p.mana)}/${st.maxMana}`;
  $('xpFill').style.width = p.xp / xpNeeded(p.level) * 100 + '%';
  $('xpText').textContent = `Livello ${p.level} · ${CLASSES[p.cls].name} · 🪙 ${p.gold}`;
  $('zoneName').textContent = z.name;
  $('zoneSub').textContent = z.town ? z.sub : `${z.sub} · livello area ${z.level} · nemici: ${z.mobs.length}`;
  const pts = treePoints(p);
  $('ptsBadge').textContent = pts > 0 ? `+${pts}` : '';
  CLASSES[p.cls].skills.forEach((s, i) => {
    const el = hudSkills[i], info = skillInfo(s);
    const locked = p.level < SKILL_UNLOCK[i];
    el.classList.toggle('locked', locked);
    el.classList.toggle('nomana', !locked && info.cost > (st.bloodMagic ? p.life : p.mana));
    el.querySelector('.cd').style.height = (p.cds[s] > 0 && info.cd ? p.cds[s] / info.cd * 100 : 0) + '%';
  });
  hudFlasks.forEach(el => {
    const n = p.flask[el.dataset.flask];
    el.querySelector('.level').style.height = n / 30 * 100 + '%';
    el.lastElementChild.textContent = Math.floor(n / 10);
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
  h += `<div class="sub">${SLOTS[it.slot === 'ring' ? 'ring1' : WPN.includes(it.slot) ? 'weapon' : it.slot]} · livello ${it.ilvl}</div><hr>`;
  if (it.dmg) h += `<div>Danno ${it.dmg[0]}–${it.dmg[1]} · ${it.aps} att/s</div>`;
  for (const k in it.imp) h += `<div class="imp">${statLine(k, it.imp[k])}</div>`;
  if (modCount(it)) h += '<hr>';
  for (const k in it.mods) h += `<div class="mod">${statLine(k, it.mods[k])}</div>`;
  if (it.flavor) h += `<div class="flavor">${it.flavor}</div>`;
  return h + '</div>';
}
function skillTip(id) {
  const p = G.p, i = CLASSES[p.cls].skills.indexOf(id), s = skillInfo(id);
  let h = `<div class="tip"><div class="name r-rare">${s.sk.name}</div><div class="sub">${SKILL_KEYS[i]} · ${s.sk.tags.join(', ')}</div><hr><div>${s.sk.desc}</div><hr>`;
  h += `<div>Danno medio: <b>${Math.round(s.avg)}</b></div><div class="sub">Costo ${s.cost} · tempo ${s.time.toFixed(2)}s${s.cd ? ` · ricarica ${s.cd.toFixed(1)}s` : ''}</div>`;
  if (p.level < SKILL_UNLOCK[i]) h += `<div class="down">Si sblocca al livello ${SKILL_UNLOCK[i]}</div>`;
  return h + '</div>';
}

// ---------- Pannelli ----------
let openPanel = null, activeCur = null, activeGem = null;
function togglePanel(name) {
  if (G.mode !== 'play') return;
  if (openPanel === name) return closePanel();
  openPanel = name; activeCur = null; activeGem = null;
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
  ({ inv: renderInventory, skills: renderSkills, tree: renderTree, vendor: renderVendor, help: renderHelp })[openPanel]();
}
function panelShell(title, body) {
  $('panel').innerHTML = `<div class="head"><h2>${title}</h2><button id="closeBtn">${GBC ? 'Chiudi' : 'Chiudi (Esc)'}</button></div>${body}`;
  $('closeBtn').onclick = closePanel;
}

const itemIcon = it => SLOT_ICON[it.slot];
const canEquip = it => !WPN.includes(it.slot) || it.slot === CLASSES[G.p.cls].weapon;
function equipSlotFor(it) {
  if (WPN.includes(it.slot)) return 'weapon';
  if (it.slot === 'ring') return !G.p.equip.ring1 ? 'ring1' : !G.p.equip.ring2 ? 'ring2' : 'ring1';
  return it.slot;
}

function renderInventory() {
  const p = G.p, st = p.stats;
  const cell = (it, attrs, label = '') => it
    ? `<div class="cell ${it.rarity} ${canEquip(it) ? '' : 'locked'}" ${attrs}>${itemIcon(it)}</div>`
    : `<div class="cell" ${attrs}><small>${label}</small></div>`;
  const equip = Object.entries(SLOTS).map(([s, n]) => cell(p.equip[s], `data-eq="${s}"`, n)).join('');
  let grid = '';
  for (let i = 0; i < 40; i++) grid += cell(p.inv[i], `data-i="${i}"`);
  const cur = Object.entries(CURRENCY).map(([k, c]) => `<button data-cur="${k}" class="${activeCur === k ? 'active' : ''}" ${p.currency[k] ? '' : 'disabled'}>${c.icon} ${c.name} ×${p.currency[k]} <span class="hint">${c.desc}</span></button>`).join('');
  const main = skillInfo(CLASSES[p.cls].skills[0]);
  const rows = [['Vita', st.maxLife], ['Scudo energetico', st.maxEs], ['Mana', st.maxMana], ['Forza / Des / Int', `${st.str} / ${st.dex} / ${st.int}`], ['Armatura', st.armour], ['Evasione', st.evasion],
    ['Res. fuoco', st.fireRes + '%'], ['Res. gelo', st.coldRes + '%'], ['Res. fulmine', st.lightRes + '%'], ['Danno base skill', Math.round(main.avg)], ['Critico', (st.critChance * 100).toFixed(1) + '%'],
    ['Vel. movimento', '+' + st.moveSpeed + '%'], ['Rarità', '+' + (st.rarity || 0) + '%'], ['Uccisioni', p.kills], ['Morti', p.deaths]];
  panelShell('Inventario', `<div class="cols">
    <div><div class="equip">${equip}</div><div class="stats" style="margin-top:12px">${rows.map(r => `<div><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}</div></div>
    <div><div class="grid">${grid}</div><div class="currencies">${cur}</div>
      <div class="hint">${GBC ? 'Tocca un oggetto per equipaggiarlo, frantumarlo o gettarlo.<br>Scheggia: toccala, poi tocca l\'oggetto.' : 'Clic: equipaggia / togli · <b>Shift+clic</b>: frantuma in oro · <b>Ctrl+clic</b>: getta a terra.<br>Scheggia: selezionala, poi clicca l\'oggetto.'}</div>
      <div style="margin-top:8px"><button id="junkBtn">Frantuma tutti i normali e magici</button></div></div>
  </div>`);

  const root = $('panel');
  root.querySelectorAll('[data-cur]').forEach(b => b.onclick = () => { activeCur = activeCur === b.dataset.cur ? null : b.dataset.cur; renderPanel(); });
  $('junkBtn').onclick = () => {
    const junk = p.inv.filter(i => i.rarity === 'normal' || i.rarity === 'magic');
    const gold = junk.reduce((a, i) => a + salvageValue(i), 0);
    p.inv = p.inv.filter(i => !junk.includes(i));
    p.gold += gold; log(`Frantumati ${junk.length} oggetti: +${gold} oro.`); renderPanel();
  };
  const tipFor = (it, e, inInv) => {
    let h = itemTip(it);
    if (inInv && canEquip(it)) {
      const slot = equipSlotFor(it), old = p.equip[slot];
      // confronto: ricalcola le statistiche con l'oggetto indossato
      const keep = p.stats;
      p.equip[slot] = it; p.stats = computeStats(p);
      const ns = p.stats, nd = skillInfo(CLASSES[p.cls].skills[0]).avg;
      p.equip[slot] = old; if (!old) delete p.equip[slot];
      p.stats = keep;
      const od = skillInfo(CLASSES[p.cls].skills[0]).avg;
      const diff = [['Danno', nd - od], ['Vita', ns.maxLife - keep.maxLife], ['Scudo', ns.maxEs - keep.maxEs], ['Armatura', ns.armour - keep.armour], ['Evasione', ns.evasion - keep.evasion],
        ['Res. totali', ns.fireRes + ns.coldRes + ns.lightRes - keep.fireRes - keep.coldRes - keep.lightRes]]
        .filter(d => Math.round(d[1])).map(d => `<div class="${d[1] > 0 ? 'up' : 'down'}">${d[0]} ${d[1] > 0 ? '+' : ''}${Math.round(d[1])}</div>`).join('');
      h += old ? itemTip(old, 'Indossato') : '';
      if (diff) h += `<div class="tip"><div class="sub">Se lo equipaggi</div>${diff}</div>`;
    } else if (!canEquip(it)) h += `<div class="tip down">La tua classe non può usarlo.</div>`;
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
      if (GBC && !activeCur && !e.act) return itemSheet(it, inInv, el);
      if (activeCur) { applyCurrency(activeCur, it); if (!p.currency[activeCur]) activeCur = null; }
      else if (inInv && e.shiftKey) { p.inv.splice(+el.dataset.i, 1); p.gold += salvageValue(it); }
      else if (inInv && e.ctrlKey) { p.inv.splice(+el.dataset.i, 1); G.zone.drops.push({ type: 'item', item: it, x: p.x, y: p.y, born: G.t }); }
      else if (inInv) {
        if (!canEquip(it)) return log('La tua classe non può usare quest\'arma.');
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

// Su touch: toccando un oggetto si apre la scheda con le azioni
function itemSheet(it, inInv, el) {
  document.querySelector('.sheet')?.remove();
  const p = G.p, old = inInv && canEquip(it) ? p.equip[equipSlotFor(it)] : null;
  const d = document.createElement('div');
  d.className = 'sheet';
  d.innerHTML = `<div class="acts">
      <button data-a="use">${inInv ? 'Equipaggia' : 'Togli'}</button>
      ${inInv ? `<button data-a="sell">Frantuma (+${salvageValue(it)} oro)</button><button data-a="drop">Getta</button>` : ''}
      <button data-a="x">Chiudi</button></div>
    ${itemTip(it)}${old ? itemTip(old, 'Indossato') : ''}${canEquip(it) ? '' : '<div class="down">La tua classe non può usarlo.</div>'}`;
  $('panel').appendChild(d);
  d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    const a = b.dataset.a;
    d.remove();
    if (a !== 'x') el.onclick({ act: true, shiftKey: a === 'sell', ctrlKey: a === 'drop' });
  });
}

function renderSkills() {
  const p = G.p, skills = CLASSES[p.cls].skills;
  const nSock = p.level >= 12 ? 3 : 2;
  const usedBy = g => skills.find(s => p.sockets[s].includes(g));
  const rows = skills.map((id, i) => {
    const info = skillInfo(id), sk = info.sk;
    const socks = p.sockets[id].slice(0, nSock).map((g, k) => `<button class="socket ${g ? 'full' : ''}" data-s="${id}" data-k="${k}">${g ? SUPPORTS[g].name : '+ vuoto'}</button>`).join('');
    return `<div class="skillrow" style="opacity:${p.level >= SKILL_UNLOCK[i] ? 1 : .45}"><div class="slot">${sk.icon}</div>
      <div class="info">${sk.name} <span class="sub">[${SKILL_KEYS[i]}]${p.level >= SKILL_UNLOCK[i] ? '' : ' · livello ' + SKILL_UNLOCK[i]}</span><small>${sk.desc}</small><small>Danno ${Math.round(info.avg)} · costo ${info.cost}</small></div>${socks}</div>`;
  }).join('');
  const pouch = p.gems.map(g => `<button data-gem="${g}" class="${activeGem === g ? 'active' : ''} ${usedBy(g) ? 'used' : ''}" title="${SUPPORTS[g].desc}">◆ ${SUPPORTS[g].name}${usedBy(g) ? ' (in ' + SKILLS[usedBy(g)].name + ')' : ''}</button>`).join('');
  panelShell('Gemme e skill', `${rows}<h3 style="margin-top:10px">Gemme di supporto</h3><div class="pouch">${pouch || '<span class="hint">Nessuna.</span>'}</div>
    <div class="hint">${activeGem ? `<b>${SUPPORTS[activeGem].name}</b>: ${SUPPORTS[activeGem].desc}. Ora clicca un incastro.` : 'Scegli una gemma, poi un incastro. Clic su un incastro pieno per svuotarlo. Ogni gemma vale per una sola skill. Nuove gemme cadono da rari e boss.'}</div>`);
  const root = $('panel');
  root.querySelectorAll('[data-gem]').forEach(b => b.onclick = () => { activeGem = activeGem === b.dataset.gem ? null : b.dataset.gem; renderPanel(); });
  root.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
    const id = b.dataset.s, k = +b.dataset.k;
    if (!activeGem) p.sockets[id][k] = null;
    else {
      const need = SUPPORTS[activeGem].need;
      if (need && !SKILLS[id].tags.includes(need)) return log('Questa gemma non è compatibile con la skill.');
      skills.forEach(s => p.sockets[s] = p.sockets[s].map(g => g === activeGem ? null : g));
      p.sockets[id][k] = activeGem; activeGem = null; sfx('loot');
    }
    renderPanel();
  });
}

const treeView = { x: 0, y: 0, z: .75 };
function canRefund(id) {
  const p = G.p, start = CLASS_START[p.cls];
  if (id === start || !p.passives.includes(id)) return false;
  const rest = new Set(p.passives.filter(n => n !== id)), seen = new Set([start]), q = [start];
  while (q.length) for (const n of TREE.byId[q.pop()].links) if (rest.has(n) && !seen.has(n)) { seen.add(n); q.push(n); }
  return seen.size === rest.size;
}
const refundCost = () => 10 * G.p.level;
function renderTree() {
  const st = $('stage');
  const W = GBC ? st.clientWidth - 18 : Math.min(900, innerWidth - 80), H = GBC ? st.clientHeight - 150 : Math.min(600, innerHeight - 190);
  panelShell('Albero delle passive', `<canvas id="treeCanvas" width="${W}" height="${H}"></canvas>${GBC ? '<div class="acts" style="display:flex;gap:6px;margin-top:4px"><button id="zOut">−</button><button id="zIn">+</button><button id="nodeTake" disabled>Assegna</button><button id="nodeBack" disabled>Rimborsa</button></div><div id="nodeInfo" class="hint"></div>' : ''}<div class="hint" id="treeHint"></div>`);
  const c = $('treeCanvas'), x = c.getContext('2d');
  const toS = n => [W / 2 + (n.x + treeView.x) * treeView.z, H / 2 + (n.y + treeView.y) * treeView.z];
  const radius = n => ({ small: 9, notable: 15, keystone: 19, start: 13 })[n.type] * treeView.z;
  let hover = null, drag = null, sel = null;
  const draw = () => {
    const p = G.p, own = new Set(p.passives), pts = treePoints(p);
    x.clearRect(0, 0, W, H);
    for (const n of TREE.nodes) for (const l of n.links) {
      if (l < n.id) continue;
      const m = TREE.byId[l];
      x.strokeStyle = own.has(n.id) && own.has(l) ? '#e0b866' : '#3a3442';
      x.lineWidth = own.has(n.id) && own.has(l) ? 3 : 1.5;
      x.beginPath(); x.moveTo(...toS(n)); x.lineTo(...toS(m)); x.stroke();
    }
    for (const n of TREE.nodes) {
      const [sx, sy] = toS(n), r = radius(n);
      const avail = !own.has(n.id) && pts > 0 && n.links.some(l => own.has(l));
      x.fillStyle = own.has(n.id) ? '#e0b866' : n.type === 'keystone' ? '#5a2a4a' : n.type === 'notable' ? '#3a3a5a' : '#221e2a';
      x.strokeStyle = n === hover ? '#fff' : avail ? '#7dff8a' : '#6b5a3e';
      x.lineWidth = 2;
      x.beginPath();
      if (n.type === 'keystone') { x.moveTo(sx, sy - r); x.lineTo(sx + r, sy); x.lineTo(sx, sy + r); x.lineTo(sx - r, sy); x.closePath(); }
      else x.arc(sx, sy, r, 0, 7);
      x.fill(); x.stroke();
      if (n.type !== 'small' && treeView.z > .6) { x.fillStyle = '#cbbf9f'; x.font = '11px sans-serif'; x.textAlign = 'center'; x.fillText(n.name, sx, sy + r + 12); }
    }
    $('treeHint').textContent = GBC ? `Punti: ${pts} · tocca un nodo, trascina per muoverti.`
      : `Punti disponibili: ${pts} · clic per assegnare · clic destro per rimborsare (${refundCost()} oro) · trascina per muoverti, rotella per lo zoom.`;
    if (GBC) {
      $('nodeTake').disabled = !(sel && canTake(sel));
      $('nodeBack').disabled = !(sel && canRefund(sel.id) && p.gold >= refundCost());
      $('nodeBack').textContent = `Rimborsa (${refundCost()} oro)`;
      $('nodeInfo').textContent = sel ? `${sel.name}: ${sel.desc || Object.entries(sel.stats).map(([k, v]) => statLine(k, v)).join(', ')}` : '';
    }
  };
  const nodeAt = (mx, my) => TREE.nodes.find(n => { const [sx, sy] = toS(n); return Math.hypot(mx - sx, my - sy) <= radius(n) + 3; });
  const canTake = n => !G.p.passives.includes(n.id) && treePoints(G.p) > 0 && n.links.some(l => G.p.passives.includes(l));
  const take = n => { if (n && canTake(n)) { G.p.passives.push(n.id); refresh(); sfx('loot'); draw(); } };
  const refund = n => {
    const p = G.p;
    if (!n || !canRefund(n.id)) return;
    if (p.gold < refundCost()) return log('Oro insufficiente per il rimborso.');
    p.gold -= refundCost(); p.passives = p.passives.filter(i => i !== n.id); refresh(); draw();
  };
  c.onpointerdown = e => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, moved: false };
    try { c.setPointerCapture(e.pointerId); } catch (err) { /* puntatore già rilasciato */ }
  };
  c.onpointerup = e => {
    const was = drag; drag = null;
    if (e.button !== 0 || !was || was.moved) return;
    const n = nodeAt(e.offsetX, e.offsetY);
    if (GBC) { sel = hover = n || null; draw(); }
    else take(n);
  };
  c.oncontextmenu = e => { e.preventDefault(); if (!GBC) refund(nodeAt(e.offsetX, e.offsetY)); };
  if (GBC) {
    $('nodeTake').onclick = () => take(sel);
    $('nodeBack').onclick = () => refund(sel);
    $('zIn').onclick = () => { treeView.z = clamp(treeView.z * 1.25, .4, 1.8); draw(); };
    $('zOut').onclick = () => { treeView.z = clamp(treeView.z * .8, .4, 1.8); draw(); };
  }
  c.onpointermove = e => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (drag.moved || Math.hypot(dx, dy) > (GBC ? 9 : 4)) { treeView.x += dx / treeView.z; treeView.y += dy / treeView.z; drag = { x: e.clientX, y: e.clientY, moved: true }; hideTip(); draw(); return; }
    }
    if (GBC) return;
    const n = nodeAt(e.offsetX, e.offsetY) || null;
    if (n !== hover) { hover = n; draw(); }
    if (n) showTip(`<div class="tip"><div class="name ${n.type === 'keystone' ? 'r-unique' : n.type === 'notable' ? 'r-rare' : ''}">${n.name}</div>${n.desc ? `<div>${n.desc}</div>` : Object.entries(n.stats).map(([k, v]) => `<div class="mod">${statLine(k, v)}</div>`).join('')}</div>`, e);
    else hideTip();
  };
  c.onpointerleave = () => { if (!drag) hideTip(); };
  c.onwheel = e => { e.preventDefault(); treeView.z = clamp(treeView.z * (e.deltaY < 0 ? 1.15 : .87), .4, 1.8); draw(); };
  draw();
}

function renderVendor() {
  const p = G.p, L = p.level;
  const offers = [
    ['Oggetto misterioso: arma', 30 + L * 12, () => CLASSES[p.cls].weapon],
    ['Oggetto misterioso: armatura', 25 + L * 10, () => pick(['helmet', 'chest', 'gloves', 'boots'])],
    ['Oggetto misterioso: gioiello', 30 + L * 12, () => pick(['amulet', 'ring', 'belt'])],
  ];
  const curPrice = { awaken: 20, add: 45, crown: 120, chaos: 160 };
  const gemPrice = 150 + p.gems.length * 60;
  const missing = Object.keys(SUPPORTS).filter(g => !p.gems.includes(g));
  panelShell('Mirel, la mercante', `<p class="hint">"L'oro non brucia. Quasi mai." — Hai 🪙 <b>${p.gold}</b></p><div class="currencies">
    ${offers.map((o, i) => `<button data-off="${i}" ${p.gold < o[1] ? 'disabled' : ''}>🎁 ${o[0]} — ${o[1]} oro</button>`).join('')}
    ${Object.entries(CURRENCY).map(([k, c]) => `<button data-buy="${k}" ${p.gold < curPrice[k] * (1 + L / 10) ? 'disabled' : ''}>${c.icon} ${c.name} — ${Math.round(curPrice[k] * (1 + L / 10))} oro</button>`).join('')}
    ${missing.length ? `<button id="gemBuy" ${p.gold < gemPrice ? 'disabled' : ''}>◆ Gemma di supporto casuale — ${gemPrice} oro</button>` : ''}
    </div>`);
  const root = $('panel');
  root.querySelectorAll('[data-off]').forEach(b => b.onclick = () => {
    const o = offers[+b.dataset.off];
    if (p.gold < o[1]) return;
    if (p.inv.length >= 40) return log('Inventario pieno.');
    p.gold -= o[1];
    const r = Math.random();
    const it = r < .03 ? makeUnique(L, p.cls) : makeItem({ slot: o[2](), ilvl: L, rarity: r < .3 ? 'rare' : 'magic' });
    p.inv.push(it); log(`Ottieni: ${it.name}`, 'r-' + it.rarity); sfx(it.rarity === 'magic' ? 'loot' : 'rare'); renderPanel();
  });
  root.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
    const k = b.dataset.buy, price = Math.round(curPrice[k] * (1 + L / 10));
    if (p.gold < price) return;
    p.gold -= price; p.currency[k]++; sfx('loot'); renderPanel();
  });
  const gb = $('gemBuy');
  if (gb) gb.onclick = () => {
    if (p.gold < gemPrice) return;
    p.gold -= gemPrice; const g = pick(missing); p.gems.push(g); log(`Nuova gemma: ${SUPPORTS[g].name}`, 'up'); sfx('rare'); renderPanel();
  };
}

const HELP = `<div class="help">
  <b>W A S D</b><span>muoviti</span><b>Mouse</b><span>mira</span>
  <b>Clic sx / dx, Q, E, R</b><span>skill (tieni premuto per ripetere)</span>
  <b>Spazio</b><span>schivata: ti rende invulnerabile per un attimo</span>
  <b>1 / 2</b><span>ampolla di vita / mana</span>
  <b>F o clic sull'etichetta</b><span>raccogli, parla, apri, entra nel portale</span>
  <b>T</b><span>torna all'accampamento (e poi indietro dal portale)</span>
  <b>I / K / P</b><span>inventario / gemme / passive</span>
  <b>Tab</b><span>mappa grande</span><b>Z</b><span>mostra/nascondi oggetti normali</span>
  <b>M</b><span>audio</span><b>Esc</b><span>chiudi / pausa</span></div>`;
function renderHelp() { panelShell('Comandi', HELP + '<p class="hint">Le aree rosse a terra stanno per esplodere: schivale.</p>'); }

// ---------- Schermate ----------
function screen(html) { $('screen').innerHTML = html; hideTip(); }

function showTitle() {
  G.mode = 'menu';
  $('hud').classList.add('hidden');
  const s = loadSave();
  screen(`<h1>ASHEN DEPTHS</h1><div>Un action RPG: scendi, uccidi, saccheggia, scendi ancora.</div>
    ${s && CLASSES[s.cls] ? `<button id="contBtn" style="font-size:18px;padding:10px 26px">Continua — ${CLASSES[s.cls].name} livello ${s.level}</button>` : ''}
    <div class="classes">${Object.entries(CLASSES).map(([k, c]) => `<div class="class" data-cls="${k}"><div class="ico">${c.icon}</div><h3>${c.name}</h3><p>${c.desc}</p></div>`).join('')}</div>
    <div class="hint">${GBC ? 'Scegli il tuo personaggio. START apre il menu.' : 'WASD muovi · mouse mira e attacca · Spazio schiva · H tutti i comandi'}</div>`);
  const cont = $('contBtn');
  if (cont) cont.onclick = () => startGame(loadSave().cls, true);
  document.querySelectorAll('[data-cls]').forEach(el => el.onclick = () => {
    if (!loadSave()) return startGame(el.dataset.cls, false);
    screen(`<h2>Nuovo personaggio?</h2><p>Quello salvato verrà cancellato.</p><button id="yes">Sì, ricomincia</button><button id="no">Annulla</button>`);
    $('yes').onclick = () => startGame(el.dataset.cls, false);
    $('no').onclick = showTitle;
  });
}
function showPause() {
  G.paused = true;
  if (GBC) return showGbcMenu();
  screen(`<h2>Pausa</h2><button id="resume">Riprendi</button><button id="toTitle">Menu principale</button>${HELP}`);
  $('resume').onclick = unpause;
  $('toTitle').onclick = () => { save(); G.paused = false; showTitle(); };
}
function showGbcMenu() {
  screen(`<h2>Menu</h2><div class="menu">
    <button id="resume">Riprendi</button><button data-m="inv">Inventario</button>
    <button data-m="skills">Gemme</button><button data-m="tree">Passive${treePoints(G.p) > 0 ? ' +' + treePoints(G.p) : ''}</button>
    <button id="toTown" ${G.zone.town ? 'disabled' : ''}>Accampamento</button><button id="sound">Audio: ${muted ? 'no' : 'sì'}</button>
    <button id="filter">Oggetti bianchi: ${G.showAll ? 'sì' : 'no'}</button><button id="toTitle">Menu principale</button></div>
    <div class="hint">Levetta: muovi ·A: attacca / raccogli / parla · B: schiva<br>Tasti piccoli: skill · ❤ 💧: ampolle · SELECT: mappa<br>La mira è automatica. Le aree rosse vanno schivate.</div>`);
  $('resume').onclick = unpause;
  $('screen').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { unpause(); togglePanel(b.dataset.m); });
  $('toTown').onclick = () => { unpause(); townPortal(); };
  $('sound').onclick = () => { muted = !muted; showGbcMenu(); };
  $('filter').onclick = () => { G.showAll = !G.showAll; showGbcMenu(); };
  $('toTitle').onclick = () => { save(); G.paused = false; showTitle(); };
}
function unpause() { G.paused = false; screen(''); }
function showDeath() {
  screen(`<h1 style="color:#c33">SEI CADUTO</h1><p>Perdi parte dell'esperienza del livello. La zona si rigenera.</p><button id="respawn">Torna all'accampamento</button>`);
  $('respawn').onclick = () => { screen(''); G.mode = 'play'; G.saved = null; enterTown(); };
}
function showVictory() {
  G.paused = true;
  screen(`<h1>LA GUGLIA TACE</h1><p>Hai sconfitto Vaelith e completato la campagna.<br>Davanti a te si apre <b>l'Abisso</b>: profondità infinite, sempre più dure, con un boss in fondo a ognuna.</p><button id="resume">Continua</button>`);
  $('resume').onclick = unpause;
}
