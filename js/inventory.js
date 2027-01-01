'use strict';
// The inventory: the hero in the middle of what he wears, his tools and (one day) his extra bags
// below, the description of what is pointed at, and the bag as a grid of five by eight.

const BAG_SHOWN = 40; // cells on the page; those not yet earned are locked
const INV_FILTERS = [['all', 'Tutto'], ['arms', 'Armi'], ['wear', 'Vesti'], ['stock', 'Scorte'], ['res', 'Risorse']];
let invFilter = 'all';
// not in the game yet: the two bags that will one day hold resources and stock on their own
const EXTRA_BAGS = [['bag_res', 'Sacca delle risorse'], ['bag_sup', 'Sacca delle scorte']];

Object.assign(ICONS, {
  lock: g => { g.e('#8a8894', 12, 9, 6, 6); g.e('#1a120b', 12, 9, 3, 3); g.r('#1a120b', 5, 10, 14, 3); g.r('#8a6a3a', 5, 11, 14, 10); g.r('#c9a45c', 5, 11, 14, 2); g.r('#3a2410', 11, 14, 2, 4); },
  bag_res: g => { ICONS.m_inv(g); g.p('#f3e8c9', [[8, 13], [12, 15], [16, 13], [15, 18], [17, 21], [12, 20], [7, 21], [9, 18]]); },
  bag_sup: g => { ICONS.m_inv(g); g.r('#f3e8c9', 10, 12, 4, 3); g.e('#d8453a', 12, 18, 4, 4); g.r('#ff9a8a', 10, 16, 2, 2); },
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
    ${it.skill ? factLine(`✦ ${SKILLS[it.skill].name}`) : ''}`;
}
const peekSimple = (icon, name, text) => `<div class="name">${icon} ${name}</div><div class="sub">${text}</div>`;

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
    ...p.inv.map((it, i) => [invKind(it), cell(`${itemIcon(it)}${it.skill ? '<i class="gives">✦</i>' : ''}${upgradeMark(it)}`, it.rarity, `data-i="${i}"`, peekItem(it, p.equip[equipSlotFor(it)]))]),
    ...stacks.map(k => { const s = SUPPLIES[k]; return [stockKind(k), cell(`${s.icon}${s.unique ? '' : `<b>${p.supplies[k]}</b>`}${ymark({ supply: k })}`, 'supply', `data-sup="${k}"`, peekSimple(s.icon, s.name, `${s.desc}${s.unique ? '' : ` · ne hai ${p.supplies[k]}`}`))]; })];
  const shown = things.filter(([kind]) => invFilter === 'all' || invFilter === kind).map(x => x[1]);
  const size = bagSize(p), free = Math.max(0, size - things.length);
  const grid = shown.join('') + Array.from({ length: invFilter === 'all' ? free : Math.max(0, size - shown.length) }, () => cell('')).join('')
    + Array.from({ length: Math.max(0, BAG_SHOWN - Math.max(size, things.length)) }, () => cell(iconImg('lock'), 'shut', '', peekSimple('', 'Posto chiuso', 'Si sblocca più avanti.'))).join('');

  const tools = Object.keys(TOOLS).map(k => cell(toolIcon(k), hasTool(k) ? '' : 'ghost', `data-slot-tool="${k}"`, peekSimple(toolIcon(k), TOOLS[k].name, `Attrezzo ${TOOLS[k].desc}.${hasTool(k) ? '' : ' Non ce l\'hai.'}`))).join('');
  const bags = EXTRA_BAGS.map(([icon, name]) => cell(iconImg(icon), 'ghost', 'data-bag-slot', peekSimple('', name, 'Non ce l\'hai ancora.'))).join('');

  panelShell(`<span class="money big">${COIN} ${p.gold}</span>`, `<div class="inv2">
    <div class="side"><div class="wornbox">
        <div class="hands">${slot('weapon')}${quick}</div>
        <div class="body"><div class="col">${['helmet', 'chest', 'gloves', 'boots'].map(slot).join('')}</div><canvas width="16" height="16"></canvas><div class="col">${['amulet', 'ring1', 'ring2', 'belt'].map(slot).join('')}</div></div>
        <div class="vitals"><span>Vita <b>${st.maxLife}</b></span><span>Danno <b>${Math.round(skillInfo(CLASSES[p.cls].skills[0]).avg)}</b></span><span>Mana <b>${st.maxMana}</b></span><span>Armatura <b>${st.armour}</b></span></div>
        <div class="gearrow">${tools}<i></i>${bags}</div>
      </div><div id="invDetail"><div class="peek"><div class="sub">Scegli un oggetto.</div></div></div></div>
    <div class="store"><div class="filters">${INV_FILTERS.map(([id, label]) => `<button data-filter="${id}" class="${id === invFilter ? 'on' : ''}">${label}</button>`).join('')}</div>
      <div class="count">${bagUsed(p)} / ${size}</div><div class="bagrid">${grid}</div></div></div>`);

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
  else if (q) quickCell.onclick = () => openSheet(`<div class="acts"><button data-a="free">Togli da ${keyName('y', 'Y')}</button><button data-a="x">Chiudi</button></div>`, data => { if (data.a === 'free') { delete p.map.y; save(); updateGbc(); renderPanel(); } });
  root.querySelectorAll('[data-i], [data-eq]').forEach(el => {
    const inBag = el.dataset.i !== undefined;
    const it = inBag ? p.inv[+el.dataset.i] : p.equip[el.dataset.eq];
    if (!it) return;
    el.onclick = () => itemSheet(it, inBag, el.dataset.eq);
    el.quick = () => toggleWear(it, inBag, el.dataset.eq);
  });
}
