'use strict';
// The inventory and the storehouse, two pages of the same kind: the hero in the middle of what he wears, his tools and (one day) his extra bags
// below, the description of what is pointed at, and the bag as a grid of five by nine.

// cells on the page; those not yet earned are locked. The biggest bag so far holds 40: the last row
// waits for one of 45, to be crafted in the endgame
const BAG_SHOWN = 45;
// [id, name, the picture on its button]
const INV_FILTERS = [['all', 'Tutto', 'm_inv'], ['arms', 'Armi', 'sword'], ['wear', 'Vesti', 'chest'], ['stock', 'Consumabili', 'life'], ['res', 'Risorse', 'wood']];
let invFilter = 'all';
Object.assign(ICONS, {
  lock: g => { g.e('#8a8894', 12, 9, 6, 6); g.e('#1a120b', 12, 9, 3, 3); g.r('#1a120b', 5, 10, 14, 3); g.r('#8a6a3a', 5, 11, 14, 10); g.r('#c9a45c', 5, 11, 14, 2); g.r('#3a2410', 11, 14, 2, 4); },
});

// what a thing is, for the filters
const invKind = it => WPN.includes(it.slot) ? 'arms' : 'wear';
const stockKind = k => SUPPLIES[k].material ? 'res' : 'stock';

// ---------- Where things lie ----------
// p.order: what each pocket holds, by the item's uid or 'sup:kind'. New things take the first free pocket.
function lay(kept, things, supplies, size) {
  const here = [...things.map(it => String(it.uid)), ...supplies.sort((a, b) => (stockKind(a) === 'res') - (stockKind(b) === 'res')).map(k => 'sup:' + k)], seen = new Set();
  const order = (kept || []).map(k => here.includes(k) && !seen.has(k) ? (seen.add(k), k) : null);
  while (order.length < size) order.push(null);
  for (const k of [...order.slice(size).filter(Boolean), ...here.filter(k => !seen.has(k))]) {
    const at = order.indexOf(k), free = order.findIndex((x, i) => !x && i < size);
    if (at >= 0) order[at] = null;
    if (free >= 0) order[free] = k; else order.push(k);
  }
  while (order.length > size && !order[order.length - 1]) order.pop();
  return order;
}
const layBag = p => p.order = lay(p.order, p.inv, Object.keys(bagStacks(p)), bagSize(p));
// the crate keeps its own order, in the world it belongs to
const layBox = w => w.stashOrder = lay(w.stashOrder, w.stash, Object.keys(w.stashSupplies).filter(k => w.stashSupplies[k] > 0), stashSize());

// "Sposta": the thing is lifted, follows the pointer over the pockets, and changes place with what it lands on.
// In the storehouse the pockets are those of the crate and of the bag together.
let carried = null, carriedBox = false; // what is in hand, and whether it comes from the crate
const pageKey = () => 'p:' + openPanel;
// its place among what the pointer can reach, as gbc.js counts
const placeOf = el => navItems({ key: pageKey(), el: $('panel') }).indexOf(el);
const pockets = box => [...($('panel').querySelector(box ? '.crate .bagrid' : '.store .bagrid')?.children || [])];
const orderOf = box => box ? G.p.world.stashOrder : G.p.order;
function pickUp(key, box = false) { carried = key; carriedBox = box; invFilter = 'all'; sfx('open'); renderPanel(); }
function carryOver() {
  if (!carried) return;
  const page = $('panel').querySelector('.inv2'), home = pockets(carriedBox)[orderOf(carriedBox).indexOf(carried)], ghost = document.createElement('div');
  ghost.className = 'inhand'; ghost.innerHTML = home.innerHTML; page.append(ghost);
  ghost.style.width = home.offsetWidth + 'px'; ghost.style.height = home.offsetHeight + 'px';
  const over = el => {
    let x = 0, y = 0;
    for (let e = el; e && e !== page; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    ghost.style.transform = `translate(${x}px, ${y}px)`;
  };
  // it is lifted from where it lies: the first place is set with no movement
  ghost.style.transition = 'none'; over(home); void ghost.offsetWidth; ghost.style.transition = '';
  const box = page.querySelector('#invDetail .peek');
  box.classList.remove('none');
  box.innerHTML = `<div class="name">Dove lo metti?</div><div class="sub">${keyName('a', 'A')} lo posa, ${keyName('b', 'B')} lo lascia dov'era.</div>`;
  navMemory[pageKey()] = placeOf(home); // the pointer starts from where the thing was
  for (const side of openPanel === 'stash' ? [true, false] : [false]) pockets(side).forEach((el, i) => {
    el.quick = el.carry = null;
    el.onmouseenter = el.peek = () => over(el);
    el.onclick = i < orderOf(side).length ? () => dropAt(side, i) : null;
  });
}
// B: back where it was
function putBack() {
  const box = carriedBox, at = orderOf(box).indexOf(carried);
  carried = null; renderPanel(); navMemory[pageKey()] = placeOf(pockets(box)[at]);
}
function dropAt(box, to) {
  const source = carriedBox, key = carried, mine = orderOf(source), theirs = orderOf(box), from = mine.indexOf(key), other = theirs[to];
  carried = null;
  if (source !== box) {
    // from the crate to the bag or the other way: what lay there comes back in its place
    if (NET.home) { renderPanel(); return pockets(source)[from].quick?.(); } // the host decides
    const p = G.p, w = p.world;
    const take = (inBox, k) => {
      const supplies = inBox ? w.stashSupplies : p.supplies, things = inBox ? w.stash : p.inv;
      if (k.startsWith('sup:')) { const kind = k.slice(4), n = supplies[kind]; delete supplies[kind]; return [kind, n]; }
      return things.splice(things.findIndex(it => String(it.uid) === k), 1)[0];
    };
    const put = (inBox, thing) => {
      const supplies = inBox ? w.stashSupplies : p.supplies;
      if (Array.isArray(thing)) supplies[thing[0]] = (supplies[thing[0]] || 0) + thing[1]; else (inBox ? w.stash : p.inv).push(thing);
    };
    const joins = theirs.includes(key); // more of the same: it goes on the pile that is already there
    const a = take(source, key), b = other && !joins ? take(box, other) : null;
    put(box, a); mine[from] = null;
    if (b) { put(source, b); theirs[to] = null; if (!mine.includes(other)) mine[from] = other; }
    if (!joins) theirs[to] = key;
  } else [mine[from], mine[to]] = [mine[to], mine[from]];
  save(); sfx('loot'); renderPanel();
  const b = pockets(box)[orderOf(box).indexOf(key)], a = pockets(source)[from];
  navMemory[pageKey()] = placeOf(b);
  if (!a || !b || !b.animate) return;
  b.querySelectorAll('img, b').forEach(x => x.animate([{ transform: 'translateY(-9px) scale(1.25)' }, { transform: 'translateY(0) scale(1.1, .86)', offset: .6 }, { transform: 'none' }], { duration: 220, easing: 'steps(6)' }));
  // what was there slides to the pocket left empty
  if (source === box && from !== to && mine[from]) a.querySelectorAll('img, b, i').forEach(x => x.animate([{ transform: `translate(${b.offsetLeft - a.offsetLeft}px, ${b.offsetTop - a.offsetTop}px)` }, { transform: 'none' }], { duration: 260, easing: 'steps(8)' }));
}

// ---------- "Confronta" ----------
// The description splits in two: on the left what is worn, on the right the thing chosen. A or B closes it.
function rivalOf(it) {
  const e = G.p.equip, worn = e[equipSlotFor(it)];
  return it.slot === 'bag' ? null : worn || (it.slot === 'ring' ? e.ring1 || e.ring2 : null) || null;
}
const compareAction = it => rivalOf(it) ? [['versus', 'Confronta']] : [];
function compare(it, where) {
  const worn = rivalOf(it), two = [worn, it];
  // every row stands in both columns, so each number has its rival on the same line
  const keys = [...new Set(two.flatMap(o => [...Object.keys(o.imp || {}), ...Object.keys(o.mods || {})]))];
  const row = (name, get, unit = '') => two.map((o, side) => { const v = get(o) || 0; return `<div class="vs"><span>${name}</span><em>${v ? v + unit : '–'}</em>${side ? delta(v - (get(worn) || 0)) : ''}</div>`; });
  const rows = [...(two.some(o => o.dmg) ? [row('Danno', o => o.dmg && Math.round((o.dmg[0] + o.dmg[1]) / 2)), row('Colpi/s', o => o.aps)] : []),
    ...keys.map(k => row((STAT_SHORT[k] || [k])[0], o => statOf(o, k), (STAT_SHORT[k] || [])[1]))];
  const gift = o => [WPN.includes(o.slot) && secondaryOf(o), o.skill].filter(Boolean).map(id => `<div class="vs gift">✦ ${SKILLS[id].name}</div>`).join('');
  openSheet(two.map((o, side) => `<div><h6>${side ? where : 'Indossi'}</h6><div class="name r-${o.rarity}">${esc(o.name)}</div><div class="rows">${rows.map(r => r[side]).join('')}${gift(o)}</div></div>`).join(''), () => {});
  const sheet = $('panel').querySelector('.sheet');
  sheet.classList.add('versus');
  const whole = () => [sheet, ...sheet.children, ...sheet.querySelectorAll('.vs')].every(e => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1);
  // the longest lists drop the headings and the lines before the letters get too small
  for (const [cls, from, to] of [['', 12, 8], ['tight', 9, 6]]) {
    sheet.classList.toggle('tight', !!cls);
    for (let size = from; size >= to; size -= .5) { sheet.style.setProperty('--told', size + 'px'); if (whole()) return; }
  }
}

// ---------- The short description ----------
const statOf = (it, k) => (it?.imp?.[k] || 0) + (it?.mods?.[k] || 0);
const delta = d => !d ? '' : `<b class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${Math.abs(Math.round(d * 10) / 10)}</b>`;
const factLine = (text, mark = '') => `<div class="fact"><span>${text}</span>${mark}</div>`;
function peekItem(it, worn) {
  const keys = [...new Set([...Object.keys(it.imp || {}), ...Object.keys(it.mods || {}), ...(worn ? [...Object.keys(worn.imp || {}), ...Object.keys(worn.mods || {})] : [])])];
  const damage = o => o?.dmg ? (o.dmg[0] + o.dmg[1]) / 2 * o.aps : 0;
  return `<div class="name r-${it.rarity}">${esc(it.name)}</div><div class="sub">${esc(it.base)} · ${TIERS[tierOf(it.rarity)].label}</div>
    ${it.dmg ? factLine(`Danno ${it.dmg[0]}–${it.dmg[1]} · ${it.aps}/s`, worn ? delta(damage(it) - damage(worn)) : '') : ''}
    ${keys.map(k => factLine(statLine(k, statOf(it, k)), worn ? delta(statOf(it, k) - statOf(worn, k)) : '')).join('')}
    ${it.slot === 'staff' ? factLine(`Elemento: ${{ fire: 'fuoco', cold: 'ghiaccio', light: 'fulmine' }[BASES.staff[it.baseIdx || 0].elem]}`) : ''}
    ${WPN.includes(it.slot) && secondaryOf(it) ? factLine(`Secondario: ${SKILLS[secondaryOf(it)].name} · ${SKILLS[secondaryOf(it)].cost} mana`) : ''}
    ${it.skill ? factLine(`✦ ${SKILLS[it.skill].name} · ricarica ${SKILLS[it.skill].cd}s`) : ''}
    ${it.relic && RELICS[it.relic] ? `<div class="sub">Cimelio: ${RELICS[it.relic].desc}</div>` : ''}
    ${it.flavor ? `<div class="sub motto"><i>${esc(it.flavor)}</i></div>` : ''}`;
}
// what a stock is and how common: '' for what has no rank
const supplyRank = k => SUPPLIES[k].rarity || 'normal';
const supplyKind = k => `${SUPPLIES[k].keep ? 'Strumento' : !SUPPLIES[k].material ? 'Consumabile' : SUPPLIES[k].made ? 'Materiale lavorato' : 'Risorsa'} · ${TIERS[tierOf(supplyRank(k))].label}`;
const supplyText = k => `${SUPPLIES[k].desc}${/[.!?]$/.test(SUPPLIES[k].desc) ? '' : '.'}`;
const peekSupply = k => `<div class="name r-${supplyRank(k)}">${SUPPLIES[k].icon} ${SUPPLIES[k].name}</div><div class="sub">${supplyKind(k)}</div>
  <div class="sub told">${supplyText(k)}</div>`;
const peekSimple = (icon, name, text) => `<div class="name">${icon} ${name}</div><div class="sub">${text}</div>`;

// the cells of the bag are as large as the page allows: nine rows high, five wide beside the hero
// On a phone the letters of the description get smaller until all of it is on the paper.
function fitPeek(box) {
  const fits = (from, to) => { for (let size = from; size >= to; size -= .5) { box.style.setProperty('--told', size + 'px'); if (box.scrollHeight <= box.clientHeight) return true; } };
  box.classList.remove('tight');
  // the smallest screens: without the motto and the lines between the numbers
  if (!fits(12, 9)) { box.classList.add('tight'); fits(11, 7); }
}
function fitBag() {
  const panel = $('panel'), store = panel.querySelector('.store'), grid = store.querySelector('.bagrid'), cs = getComputedStyle(panel);
  const pad = side => parseFloat(cs['padding' + side]);
  const gap = parseFloat(getComputedStyle(grid).rowGap) || 3, above = grid.offsetTop - store.offsetTop;
  // the storehouse has two grids side by side and keeps a strip under them for the description
  const depot = !!panel.querySelector('.depot'), strip = depot ? 74 : 0;
  const high = (panel.clientHeight - pad('Top') - pad('Bottom') - above - 8 - strip) / 9 - gap;
  const room = panel.clientWidth - pad('Left') - pad('Right');
  const wide = depot ? (room - 30) / 10 - gap : (room - 184 - 26) / 5 - gap;
  panel.style.setProperty('--g', Math.floor(clamp(Math.min(high, wide), depot ? 19 : 22, 56)) + 'px');
}

// ---------- What the two pages share ----------
// The cells of a page: every one knows what to say about itself when it is pointed at.
function pageCells() {
  const peeks = new Map(), p = G.p;
  let n = 0;
  const cell = (inner, cls = '', attrs = '', peek = '') => {
    const key = 'c' + n++;
    if (peek) peeks.set(key, peek);
    return `<div class="cell ${cls}" data-key="${key}" ${attrs}>${inner}</div>`;
  };
  return { peeks, cell,
    item: (it, attrs) => cell(`${itemIcon(it)}${it.skill ? GIVES : ''}${upgradeMark(it)}`, it.rarity, attrs, it.slot === 'bag' ? peekSimple(itemIcon(it), it.name, `Borsa da ${BAGS[it.baseIdx].size} posti.`) : peekItem(it, p.equip[equipSlotFor(it)])),
    stock: (k, count, attrs) => cell(`${SUPPLIES[k].icon}<b>${count}</b>`, supplyRank(k), attrs, peekSupply(k)),
  };
}
const GIVES = '<i class="gives"></i>';
const filterBar = () => `<div class="filters">${INV_FILTERS.map(([id, label, art]) => `<button data-filter="${id}" class="${id === invFilter ? 'on' : ''}" title="${label}" aria-label="${label}">${iconImg(art)}</button>`).join('')}</div>`;
// the pockets of the bag or of the crate; a filter closes the ranks and shows only its own kind
function pocketGrid(order, size, box, cell, held) {
  const byKey = new Map(held.map(([key, kind, html]) => [key, [kind, html]]));
  if (carried && carriedBox === box && !byKey.has(carried)) carried = null;
  const placed = invFilter === 'all' ? order.map(k => k && byKey.get(k) ? byKey.get(k)[1].replace('class="', `class="${k === carried && carriedBox === box ? 'lifted ' : ''}`) : cell(''))
    : order.filter(k => k && byKey.get(k) && byKey.get(k)[0] === invFilter).map(k => byKey.get(k)[1]);
  return placed.join('') + Array.from({ length: Math.max(0, size - placed.length) }, () => cell('')).join('');
}
// The bag, everything where the player has put it: the right half of both pages.
function bagHalf({ cell, item, stock }) {
  const p = G.p, stacks = Object.keys(bagStacks(p)), size = bagSize(p), order = layBag(p);
  const grid = pocketGrid(order, size, false, cell, [...p.inv.map((it, i) => [String(it.uid), invKind(it), item(it, `data-i="${i}"`)]),
    ...stacks.map(k => ['sup:' + k, stockKind(k), stock(k, p.supplies[k], `data-sup="${k}"`)])])
    + Array.from({ length: Math.max(0, BAG_SHOWN - Math.max(size, p.inv.length + stacks.length)) }, () => cell(iconImg('lock'), 'shut', '', peekSimple('', 'Posto chiuso', 'Si sblocca con una borsa più grande.'))).join('');
  return { html: `<div class="store">${filterBar()}
      <div class="count"><b>${INV_FILTERS.find(f => f[0] === invFilter)[1]}</b><span>${bagUsed(p)} / ${size}</span></div><div class="bagrid">${grid}</div></div>` };
}
// pointing at a cell writes its description; written only when it changes, or the menu would redraw forever
function bindPage(peeks) {
  const root = $('panel'), box = root.querySelector('#invDetail .peek');
  if ($('closeBtn')) $('closeBtn').onclick = leavePanel;
  fitBag();
  if (root.querySelector('.depot')) root.querySelectorAll('button, .cell').forEach(el => {
    const thing = el.matches('[data-i], [data-sup], [data-box], [data-box-sup]');
    el.onmouseenter = el.peek = () => {
      box.classList.toggle('none', !thing);
      if (thing && box.dataset.of !== el.dataset.key) { box.dataset.of = el.dataset.key; box.innerHTML = peeks.get(el.dataset.key); fitPeek(box); }
    };
  });
  else root.querySelectorAll('[data-key]').forEach(el => {
    el.onmouseenter = el.peek = () => {
      const html = peeks.get(el.dataset.key);
      if (html && box.dataset.of !== el.dataset.key) { box.dataset.of = el.dataset.key; box.innerHTML = html; fitPeek(box); }
    };
  });
  root.querySelectorAll('[data-filter]').forEach(b => b.onclick = () => { carried = null; invFilter = b.dataset.filter; sfx('move'); renderPanel(); });
}
const wayOut = title => `<div class="head"><span class="money big">${title}</span>${closeButton()}</div>`;

function renderInventory() {
  const p = G.p, st = p.stats, page = pageCells(), { peeks, cell } = page;
  const ymark = action => sameAction(p.map.y, action) ? `<i class="ymark">${keyName('y', 'Y')}</i>` : '';
  const shape = { weapon: 'sword', amulet: 'amulet', helmet: 'helmet', chest: 'chest', gloves: 'gloves', boots: 'boots', belt: 'belt', ring1: 'ring', ring2: 'ring' };
  const slot = s => {
    const it = p.equip[s];
    if (!it) return cell(iconImg(shape[s]), 'ghost', `data-eq="${s}"`, peekSimple('', SLOTS[s], 'Vuoto.'));
    return cell(`${itemIcon(it)}${it.skill ? GIVES : ''}${it.skill ? ymark({ skill: it.skill }) : ''}`, it.rarity, `data-eq="${s}"`, peekItem(it));
  };
  // the quick slot: what the Y button uses
  const q = p.map.y;
  const quick = q && q.supply && SUPPLIES[q.supply]
    ? cell(`${SUPPLIES[q.supply].icon}<b>${p.supplies[q.supply] || 0}</b>${ymark(q)}`, supplyRank(q.supply), 'data-quick', peekSupply(q.supply))
    : q && q.skill ? cell(`${SKILLS[q.skill].icon}${ymark(q)}`, 'magic', 'data-quick', peekSimple(SKILLS[q.skill].icon, SKILLS[q.skill].name, SKILLS[q.skill].desc))
      : cell(iconImg('life'), 'ghost', 'data-quick', peekSimple('', `Slot rapido (${keyName('y', 'Y')})`, 'Assegna un consumabile dal suo riquadro.'));

  const bag = bagHalf(page);
  const tools = Object.keys(TOOLS).map(k => cell(toolIcon(k), hasTool(k) ? '' : 'ghost', `data-slot-tool="${k}"`, peekSimple(toolIcon(k), TOOLS[k].name, `Attrezzo ${TOOLS[k].desc}.${hasTool(k) ? '' : ' Non ce l\'hai.'}`))).join('');
  const worn = p.equip.bag;
  const bags = worn ? cell(itemIcon(worn), '', 'data-eq="bag"', peekSimple(itemIcon(worn), worn.name, `${BAGS[worn.baseIdx].desc} ${bagSize(p)} posti.`))
    : cell(iconImg('bag1'), 'ghost', 'data-eq="bag"', peekSimple('', 'Borsa', `Nessuna: hai ${bagSize(p)} posti.`));

  // no title bar: gold and the way out sit over the hero, so the bag gets the whole height
  $('panel').innerHTML = `<div class="inv2">
    <div class="side">${wayOut(`${COIN} ${p.gold}`)}<div class="wornbox">
        <div class="hands">${slot('weapon')}${quick}</div>
        <div class="body"><div class="col">${['helmet', 'chest', 'gloves', 'boots'].map(slot).join('')}</div><canvas width="27" height="27"></canvas><div class="col">${['amulet', 'ring1', 'ring2', 'belt'].map(slot).join('')}</div></div>
        <div class="vitals"><span>Vita <b>${st.maxLife}</b></span><span>Danno <b>${Math.round(skillInfo(CLASSES[p.cls].skills[0]).avg)}</b></span><span>Mana <b>${st.maxMana}</b></span><span>Armatura <b>${st.armour}</b></span></div>
        <div class="gearrow">${tools}<i></i>${bags}</div>
      </div><div id="invDetail"><div class="peek"><div class="sub">Scegli un oggetto.</div></div></div></div>
    ${bag.html}</div>`;
  bindPage(peeks);

  const root = $('panel');
  // the hero as he is dressed now
  const g = root.querySelector('.body canvas').getContext('2d'), img = heroSprite(lookOf(p), false, 0);
  g.imageSmoothingEnabled = false; g.drawImage(img, Math.floor(13.5 - img.width / 2), 27 - img.height);
  // A opens the card with its actions, X acts at once
  root.querySelectorAll('[data-sup]').forEach(el => {
    el.onclick = () => supplySheet(el.dataset.sup);
    el.quick = () => quickUse(el.dataset.sup);
    el.carry = () => pickUp('sup:' + el.dataset.sup);
  });
  const quickCell = root.querySelector('[data-quick]');
  if (q && q.supply && SUPPLIES[q.supply] && p.supplies[q.supply]) { quickCell.onclick = () => supplySheet(q.supply); quickCell.quick = () => quickUse(q.supply); }
  else if (q) quickCell.onclick = () => actions([['free', `Togli da ${keyName('y', 'Y')}`]], '', () => { delete p.map.y; save(); updateGbc(); renderPanel(); });
  root.querySelectorAll('[data-i], [data-eq]').forEach(el => {
    const inBag = el.dataset.i !== undefined;
    const it = inBag ? p.inv[+el.dataset.i] : p.equip[el.dataset.eq];
    if (!it) return;
    el.onclick = () => itemSheet(it, inBag, el.dataset.eq);
    el.quick = () => toggleWear(it, inBag, el.dataset.eq);
    if (inBag) el.carry = () => pickUp(String(it.uid));
  });
  carryOver();
}

// ---------- The storehouse ----------
// The crate stands where the hero would be, the bag is the same as in the inventory.
function renderStash() {
  const p = G.p, w = p.world, page = pageCells(), { peeks, cell, item, stock } = page;
  const used = w.stash.length + stacksIn(w.stashSupplies), size = stashSize();
  const crate = pocketGrid(layBox(w), size, true, cell, [...w.stash.map((it, i) => [String(it.uid), invKind(it), item(it, `data-box="${i}"`)]),
    ...Object.keys(w.stashSupplies).filter(k => w.stashSupplies[k] > 0).map(k => ['sup:' + k, stockKind(k), stock(k, w.stashSupplies[k], `data-box-sup="${k}"`)])]);
  const bag = bagHalf(page);
  // what is pointed at is told along the bottom, under both halves, and only when there is a thing there
  $('panel').innerHTML = `<div class="inv2 depot">
    <div class="side">${wayOut(`${iconImg('strongbox')} Deposito`)}<div class="wornbox crate">
        <div class="count"><b>Cassa</b><span>${used} / ${size}</span></div>
        <div class="bagrid">${crate}</div>
      </div></div>
    ${bag.html}<div id="invDetail"><div class="peek none"></div></div></div>`;
  bindPage(peeks);

  const root = $('panel'), boxFull = () => w.stash.length + stacksIn(w.stashSupplies) >= stashSize();
  const done = () => { sfx('loot'); save(); renderPanel(); };
  const move = (from, to, i, full) => {
    if (full()) return log('Non c\'è più spazio.');
    if (NET.home) {
      if (from === w.stash) return netSend({ t: 'stashTake', uid: from[i].uid, then: 'bag' });
      netSend({ t: 'stashPut', item: from.splice(i, 1)[0] }); return done();
    }
    to.push(from.splice(i, 1)[0]); done();
  };
  const moveStack = (from, to, k, full) => {
    if (!to[k] && full()) return log('Non c\'è più spazio.');
    if (NET.home) {
      if (from === w.stashSupplies) return netSend({ t: 'stashTake', kind: k, then: 'bag' });
      netSend({ t: 'stashPut', kind: k, n: from[k] }); delete from[k]; return done();
    }
    to[k] = (to[k] || 0) + from[k]; delete from[k]; done();
  };
  // wear an item straight from either side: what was worn takes its place there
  const equipFrom = (list, i) => {
    if (NET.home && list === w.stash) return netSend({ t: 'stashTake', uid: list[i].uid, then: 'equip' });
    const it = list[i], slot = equipSlotFor(it), old = p.equip[slot];
    if (it.slot === 'bag') return wearBag(it, list);
    list.splice(i, 1);
    if (old) list.push(old);
    p.equip[slot] = it;
    refresh(); done();
  };
  // drink or apply a consumable, also one that is lying in storage
  const useFrom = (supplies, kind) => {
    if (NET.home && supplies === w.stashSupplies) return netSend({ t: 'stashTake', kind, then: 'use' });
    if (supplies !== p.supplies) { supplies[kind]--; p.supplies[kind] = (p.supplies[kind] || 0) + 1; }
    if (!useSupply(kind) && supplies !== p.supplies) { p.supplies[kind]--; supplies[kind]++; }
    if (supplies[kind] <= 0) delete supplies[kind];
    updateHud(); save(); if (openPanel) renderPanel();
  };
  const bindItems = (attr, list, label, transfer) => root.querySelectorAll(`[${attr}]`).forEach(el => {
    const i = +el.getAttribute(attr), it = list[i], mine = list === p.inv;
    el.quick = () => transfer(i);
    el.carry = () => pickUp(String(it.uid), !mine);
    // your one and only weapon cannot be thrown away, nor can a bag
    const keep = it.slot === 'bag' || lastWeapon(it, w.stash);
    el.onclick = () => actions([['move', label], ['wear', 'Equipaggia'], ...compareAction(it), ['carry', 'Sposta'], ...(keep ? [] : [['drop', 'Getta']])], '', data => {
      if (data.a === 'move') return transfer(i);
      if (data.a === 'versus') return compare(it, mine ? 'In borsa' : 'In cassa');
      if (data.a === 'carry') return pickUp(String(it.uid), !mine);
      if (data.a === 'wear') return equipFrom(list, i);
      if (NET.home && !mine) return netSend({ t: 'stashTake', uid: it.uid, then: 'drop' });
      list.splice(i, 1); dropOnFloor({ type: 'item', item: it }); renderPanel();
    });
  });
  const bindStocks = (attr, supplies, label, transfer) => root.querySelectorAll(`[${attr}]`).forEach(el => {
    const k = el.getAttribute(attr), s = SUPPLIES[k], mine = supplies === p.supplies;
    el.quick = () => transfer(k);
    el.carry = () => pickUp('sup:' + k, !mine);
    // what works only in the dungeon or at its door has no use here
    el.onclick = () => actions([['move', label], ...(s.material || s.gate || s.home || s.frag ? [] : [['use', 'Usa']]), ['carry', 'Sposta'], ['drop', 'Getta']], '', data => {
      if (data.a === 'move') return transfer(k);
      if (data.a === 'carry') return pickUp('sup:' + k, !mine);
      if (data.a === 'use') return useFrom(supplies, k);
      if (tooDear(k)) return log(tooDear(k));
      if (NET.home && !mine) return netSend({ t: 'stashTake', kind: k, then: 'drop' });
      const n = supplies[k]; delete supplies[k]; dropOnFloor({ type: 'supply', kind: k, n }); renderPanel();
    });
  });
  bindItems('data-box', w.stash, 'Prendi', i => move(w.stash, p.inv, i, bagFull));
  bindItems('data-i', p.inv, 'Deposita', i => move(p.inv, w.stash, i, boxFull));
  bindStocks('data-box-sup', w.stashSupplies, 'Prendi', k => moveStack(w.stashSupplies, p.supplies, k, bagFull));
  bindStocks('data-sup', p.supplies, 'Deposita', k => moveStack(p.supplies, w.stashSupplies, k, boxFull));
  carryOver();
}
