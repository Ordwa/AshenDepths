'use strict';
// The first game teaches as it goes: a small card shows up when something happens for the first
// time, and leaves when the player has done it. Lasts until the first guardian falls.

const TUT_FLOORS = 3, TUT_READ = 14; // seconds an informative card stays up
let tutNow = null;

// button names, or keys and mouse on a computer
const btn = (action, pad) => keyName(action, pad);
const wearable = it => !!it && !!SLOTS[it.slot === 'ring' ? 'ring1' : WPN.includes(it.slot) ? 'weapon' : it.slot];
const inDungeon = () => !G.zone.town;
const nearby = (o, r) => !!o && dist(o, G.p) < r;

// in order of importance. when: it makes sense now; done: the player did it (no done: just read it)
const LESSONS = [
  { id: 'end', when: () => G.p.bestiary.oldoak, title: 'Tutorial finito!',
    text: () => 'Hai battuto il primo guardiano. Da qui in poi i biomi cambiano ogni 3 piani e i guardiani lasciano oggetti unici. Puoi scendere o tornare al campo: non si perde nulla.' },
  { id: 'boss', when: () => G.zone.boss && G.zone.boss.aggro, title: 'Il guardiano',
    text: () => `Le zone rosse a terra stanno per colpire: esci o schiva con ${btn('b', 'B')}. Usa l'ampolla se la vita scende.` },
  { id: 'upgrade', find: () => G.p.inv.find(it => wearable(it) && isUpgrade(it) && G.p.equip[equipSlotFor(it)]), title: 'Un oggetto migliore',
    text: () => openPanel === 'inv' ? `La freccia verde segna un oggetto migliore di quello indossato. ${onDesk() ? 'Cliccalo' : 'Selezionalo e premi A'} per confrontarli, poi Equipaggia: il vecchio va in borsa.`
      : `Hai raccolto qualcosa di meglio. Apri l'inventario con ${btn('start', 'START')}: cerca la freccia verde.` },
  { id: 'equip', find: () => G.p.inv.find(it => wearable(it) && !G.p.equip[equipSlotFor(it)]), title: 'Indossa un oggetto',
    text: () => openPanel === 'inv' ? `${onDesk() ? 'Clic sull\'oggetto' : 'Selezionalo e premi A'}, poi Equipaggia. ${onDesk() ? 'Col clic destro' : 'Con X'} lo indossi subito.`
      : `Apri l'inventario con ${btn('start', 'START')} (o dal menu, ${btn('menu', 'MENU')}).` },
  { id: 'pickup', when: () => G.zone.drops.some(d => d.type === 'item' && nearby(d, 7)), done: () => G.p.inv.length > 0, title: 'Un oggetto a terra',
    text: () => `Avvicinati e premi ${btn('a', 'A')} per raccoglierlo. Oro e pozioni si prendono camminandoci sopra.` },
  { id: 'potion', when: () => inDungeon() && G.p.life < G.p.stats.maxLife * .75 && G.p.supplies.life, done: () => !!G.p.map.y, title: 'Cura al volo',
    text: () => `Nell'inventario scegli l'ampolla e "Assegna a ${btn('y', 'Y')}": poi ti curi con ${btn('y', 'Y')} mentre combatti.` },
  { id: 'weapon', when: () => G.zone.town && !G.p.equip.weapon, done: () => !!G.p.equip.weapon, title: 'Benvenuto all\'Ultimo Fuoco',
    text: () => `Muoviti con ${onDesk() ? 'WASD' : 'la levetta'}. Il forziere in basso a destra contiene le armi: avvicinati e premi ${btn('a', 'A')}. L'arma decide come combatti.` },
  { id: 'enter', when: () => G.zone.town && G.p.equip.weapon && !G.p.bestiary.oldoak, done: () => !G.zone.town, title: 'Il dungeon',
    text: () => `Il portone in alto a destra porta giù. Avvicinati e premi ${btn('a', 'A')}.` },
  { id: 'attack', when: () => inDungeon() && !G.p.kills, done: () => G.p.kills > 0, title: 'Combattere',
    text: () => onDesk() ? 'Clic sinistro attacca, clic destro usa l\'attacco secondario (consuma mana). Miri col cursore.' : 'A attacca, X è l\'attacco secondario (consuma mana). La mira è automatica.' },
  { id: 'dodge', when: () => inDungeon() && G.p.kills > 0, done: () => !!G.p.roll, title: 'Schivata e corsa',
    text: () => `${btn('b', 'B')} schiva. Tienilo premuto dopo la schivata per correre, ma correndo subisci più danni.` },
  { id: 'chest', when: () => G.zone.npcs.some(n => n.type === 'chest' && !n.open && nearby(n, 6)), title: 'Un forziere', text: () => `Avvicinati e premi ${btn('a', 'A')} per aprirlo.` },
  { id: 'stairs', when: () => G.zone.portal && G.zone.portal.to === 'next' && nearby(G.zone.portal, 7), title: 'La scalinata',
    text: () => `Porta al piano di sotto: premi ${btn('a', 'A')} sul bordo. La barra in alto mostra dove sei; il teschio è un guardiano.` },
  { id: 'gem', when: () => inDungeon() && G.zone.idx >= 1, title: 'Tornare al campo',
    text: () => `${onDesk() ? 'Con ' + btn('select', 'T') : 'Con SELECT'} la Gemma del Portale apre un passaggio per l'accampamento. Da lì torni dove eri.` },
  { id: 'camp', when: () => G.zone.town && G.p.inv.some(wearable), title: 'Mercante e deposito',
    text: () => 'In alto a sinistra: Mirel compra ciò che non usi, vende pozioni e dà incarichi; il deposito tiene al sicuro gli oggetti.' },
];

const tutorialOn = () => G.mode === 'play' && !!G.p && !!G.p.tutorial && !G.p.tutorial.over && !!G.zone;

function tutorialCard(lesson) {
  let box = $('tip');
  if (!box) { box = document.createElement('div'); box.id = 'tip'; $('stage').appendChild(box); }
  box.classList.toggle('hidden', !lesson);
  if (!lesson) return;
  const html = `<b>${lesson.title}</b><span>${lesson.text()}</span>`;
  if (box.innerHTML !== html) box.innerHTML = html;
  box.classList.toggle('low', !!openPanel);
}

function updateTutorial(dt) {
  if (!tutorialOn() || $('screen').firstChild || G.trans) return tutorialCard(null);
  const seen = G.p.tutorial;
  const finish = () => { seen[tutNow.id] = true; if (tutNow.id === 'end') seen.over = true; tutNow = null; save(); };
  if (tutNow) {
    const gone = tutNow.find ? !G.p.inv.includes(tutNow.item) : tutNow.done && tutNow.done();
    if (gone) finish();
    else if (!tutNow.done && !tutNow.find) { tutNow.left -= dt; if (tutNow.left <= 0) finish(); }
    else if (tutNow.when && !tutNow.when()) tutNow = null; // not the moment any more: another time
  }
  if (seen.over) return tutorialCard(null);
  // the most important lesson that applies takes the card
  for (const l of LESSONS) {
    if (seen[l.id]) continue;
    if (tutNow && l.id === tutNow.id) break;
    const item = l.find && l.find();
    if (l.find ? !item : !l.when()) continue;
    if (!l.find && l.done && l.done()) { seen[l.id] = true; continue; }
    tutNow = { ...l, item, left: TUT_READ };
    sfx('quest');
    break;
  }
  tutorialCard(tutNow);
}

// The first floors make sure there is something to learn with: a helmet, then a better one.
function tutorialDrops(m) {
  if (!tutorialOn() || G.zone.idx >= TUT_FLOORS || m.rank === 'boss') return;
  const seen = G.p.tutorial, put = (o, dx) => G.zone.drops.push({ x: m.x + dx, y: m.y, born: G.t, uid: newUid(), ...o });
  if (!seen.gift1) { seen.gift1 = true; put({ type: 'item', item: makeItem({ slot: 'helmet', ilvl: 1, rarity: 'normal', baseIdx: 0 }) }, 0); }
  else if (!seen.gift2 && seen.equip && G.p.kills >= 6) { seen.gift2 = true; put({ type: 'item', item: makeItem({ slot: 'helmet', ilvl: 6, rarity: 'magic' }) }, 0); put({ type: 'supply', kind: 'life' }, .4); }
}
