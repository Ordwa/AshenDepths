'use strict';
// The inventory: the hero in the middle of what he wears, his tools and (one day) his extra bags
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
    ${WPN.includes(it.slot) && secondaryOf(it) ? factLine(`Secondario: ${SKILLS[secondaryOf(it)].name} · ${SKILLS[secondaryOf(it)].cost} mana`) : ''}
    ${it.skill ? factLine(`✦ ${SKILLS[it.skill].name}`) : ''}
    ${it.relic && RELICS[it.relic] ? `<div class="sub">Cimelio: ${RELICS[it.relic].desc}</div>` : ''}
    ${it.flavor ? `<div class="sub"><i>${esc(it.flavor)}</i></div>` : ''}`;
}
const peekSimple = (icon, name, text) => `<div class="name">${icon} ${name}</div><div class="sub">${text}</div>`;

// the cells of the bag are as large as the page allows: nine rows high, five wide beside the hero
function fitBag() {
  const panel = $('panel'), store = panel.querySelector('.store'), grid = panel.querySelector('.bagrid'), cs = getComputedStyle(panel);
  const pad = side => parseFloat(cs['padding' + side]), narrow = panel.clientWidth < 520;
  const gap = parseFloat(getComputedStyle(grid).rowGap) || 3, above = grid.offsetTop - store.offsetTop;
  const high = (panel.clientHeight - pad('Top') - pad('Bottom') - above - 8) / 9 - gap;
  // on a computer the window grows sideways with the cells, so only the height counts
  const wide = document.body.classList.contains('desk') ? 99 : (panel.clientWidth - pad('Left') - pad('Right') - (narrow ? 150 : 320) - 26) / 5 - gap;
  panel.style.setProperty('--g', Math.floor(clamp(Math.min(high, wide), 22, 56)) + 'px');
}
function renderInventory() {
  const p = G.p, st = p.stats, peeks = new Map();
  let n = 0;
  // every cell knows what to say about itself when it is pointed at
  const cell = (inner, cls = '', attrs = '', peek = '') => {
    const key = 'c' + n++;
    if (peek) peeks.set(key, peek);
    return `<div class="cell ${cls}" data-key="${key}" ${attrs}>${inner}</div>`;
  };
  const ymark = action => sameAction(p.map.y, action) ? `<i class="ymark">${keyName('y', 'Y')}</i>` : '';
  const shape = { weapon: 'sword', amulet: 'amulet', helmet: 'helmet', chest: 'chest', gloves: 'gloves', boots: 'boots', belt: 'belt', ring1: 'ring', ring2: 'ring' };
  const slot = s => {
    const it = p.equip[s];
    if (!it) return cell(iconImg(shape[s]), 'ghost', `data-eq="${s}"`, peekSimple('', SLOTS[s], 'Vuoto.'));
    return cell(`${itemIcon(it)}${it.skill ? '<i class="gives">✦</i>' : ''}${it.skill ? ymark({ skill: it.skill }) : ''}`, it.rarity, `data-eq="${s}"`, peekItem(it));
  };
  // the quick slot: what the Y button uses
  const q = p.map.y;
  const quick = q && q.supply && SUPPLIES[q.supply]
    ? cell(`${SUPPLIES[q.supply].icon}<b>${p.supplies[q.supply] || 0}</b>${ymark(q)}`, 'supply', 'data-quick', peekSimple(SUPPLIES[q.supply].icon, SUPPLIES[q.supply].name, SUPPLIES[q.supply].desc))
    : q && q.skill ? cell(`${SKILLS[q.skill].icon}${ymark(q)}`, 'supply', 'data-quick', peekSimple(SKILLS[q.skill].icon, SKILLS[q.skill].name, SKILLS[q.skill].desc))
      : cell(iconImg('life'), 'ghost', 'data-quick', peekSimple('', `Slot rapido (${keyName('y', 'Y')})`, 'Assegna una scorta dal suo riquadro.'));

  // the bag: objects first, then the stock, then the resources
  const stacks = Object.keys(SUPPLIES).filter(k => p.supplies[k]).sort((a, b) => stockKind(a) === stockKind(b) ? 0 : stockKind(a) === 'stock' ? -1 : 1);
  const things = [
    ...p.inv.map((it, i) => [invKind(it), cell(`${itemIcon(it)}${it.skill ? '<i class="gives">✦</i>' : ''}${upgradeMark(it)}`, it.rarity, `data-i="${i}"`, it.slot === 'bag' ? peekSimple(itemIcon(it), it.name, `Borsa da ${BAGS[it.baseIdx].size} posti.`) : peekItem(it, p.equip[equipSlotFor(it)]))]),
    ...stacks.map(k => { const s = SUPPLIES[k]; return [stockKind(k), cell(`${s.icon}${s.unique ? '' : `<b>${p.supplies[k]}</b>`}${ymark({ supply: k })}`, 'supply', `data-sup="${k}"`, peekSimple(s.icon, s.name, `${s.desc}${s.unique ? '' : ` · ne hai ${p.supplies[k]}`}`))]; })];
  const shown = things.filter(([kind]) => invFilter === 'all' || invFilter === kind).map(x => x[1]);
  const size = bagSize(p), free = Math.max(0, size - things.length);
  const grid = shown.join('') + Array.from({ length: invFilter === 'all' ? free : Math.max(0, size - shown.length) }, () => cell('')).join('')
    + Array.from({ length: Math.max(0, BAG_SHOWN - Math.max(size, things.length)) }, () => cell(iconImg('lock'), 'shut', '', peekSimple('', 'Posto chiuso', 'Si sblocca con una borsa più grande.'))).join('');

  const tools = Object.keys(TOOLS).map(k => cell(toolIcon(k), hasTool(k) ? '' : 'ghost', `data-slot-tool="${k}"`, peekSimple(toolIcon(k), TOOLS[k].name, `Attrezzo ${TOOLS[k].desc}.${hasTool(k) ? '' : ' Non ce l\'hai.'}`))).join('');
  const worn = p.equip.bag;
  const bags = worn ? cell(itemIcon(worn), '', 'data-eq="bag"', peekSimple(itemIcon(worn), worn.name, `${BAGS[worn.baseIdx].desc} ${bagSize(p)} posti.`))
    : cell(iconImg('bag1'), 'ghost', 'data-eq="bag"', peekSimple('', 'Borsa', `Nessuna: hai ${bagSize(p)} posti.`));

  // no title bar: gold and the way out sit over the hero, so the bag gets the whole height
  $('panel').innerHTML = `<div class="inv2">
    <div class="side"><div class="head"><span class="money big">${COIN} ${p.gold}</span><button id="closeBtn">${panelFromMenu ? 'Indietro' : 'Chiudi'}</button></div><div class="wornbox">
        <div class="hands">${slot('weapon')}${quick}</div>
        <div class="body"><div class="col">${['helmet', 'chest', 'gloves', 'boots'].map(slot).join('')}</div><canvas width="16" height="16"></canvas><div class="col">${['amulet', 'ring1', 'ring2', 'belt'].map(slot).join('')}</div></div>
        <div class="vitals"><span>Vita <b>${st.maxLife}</b></span><span>Danno <b>${Math.round(skillInfo(CLASSES[p.cls].skills[0]).avg)}</b></span><span>Mana <b>${st.maxMana}</b></span><span>Armatura <b>${st.armour}</b></span></div>
        <div class="gearrow">${tools}<i></i>${bags}</div>
      </div><div id="invDetail"><div class="peek"><div class="sub">Scegli un oggetto.</div></div></div></div>
    <div class="store"><div class="filters">${INV_FILTERS.map(([id, label, art]) => `<button data-filter="${id}" class="${id === invFilter ? 'on' : ''}" title="${label}" aria-label="${label}">${iconImg(art)}</button>`).join('')}</div>
      <div class="count"><b>${INV_FILTERS.find(f => f[0] === invFilter)[1]}</b><span>${bagUsed(p)} / ${size}</span></div><div class="bagrid">${grid}</div></div></div>`;
  $('closeBtn').onclick = leavePanel;
  fitBag();

  const root = $('panel');
  // the hero as he is dressed now
  const g = root.querySelector('.body canvas').getContext('2d'), img = heroSprite(lookOf(p), false, 0);
  g.imageSmoothingEnabled = false; g.drawImage(img, 8 - img.width / 2, 16 - img.height);
  // pointing at a cell writes its description; written only when it changes, or the menu would redraw forever
  const box = root.querySelector('#invDetail .peek');
  root.querySelectorAll('[data-key]').forEach(el => {
    el.peek = () => {
      const html = peeks.get(el.dataset.key);
      if (html && box.dataset.of !== el.dataset.key) { box.dataset.of = el.dataset.key; box.innerHTML = html; }
    };
    el.onmouseenter = el.peek;
  });
  root.querySelectorAll('[data-filter]').forEach(b => b.onclick = () => { invFilter = b.dataset.filter; sfx('move'); renderPanel(); });

  // A opens the card with its actions, X acts at once
  root.querySelectorAll('[data-sup]').forEach(el => {
    el.onclick = () => supplySheet(el.dataset.sup);
    el.quick = () => quickUse(el.dataset.sup);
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
  });
}
