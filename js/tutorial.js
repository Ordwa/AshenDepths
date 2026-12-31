'use strict';
// The first game is a lesson in small steps: each card stays until the player has actually done
// what it asks, on the three floors of the wood and then in camp. Ends after the camp tour.

const TUT_FLOORS = 3, TUT_READ = 9; // seconds a card with nothing to do stays up
// A card (and the grey behind it) goes away after TUT_SHOW seconds; its lesson keeps listening,
// and after TUT_WAIT more without the action it is let go, so that the next one can come.
const TUT_SHOW = 10, TUT_WAIT = 25;
let tutNow = null, tutDone = null;  // the step on screen; the one just completed, shown ticked

// ---------- Icons: keys on a computer, buttons and stick on a phone or with a controller ----------
const tutKeys = () => onDesk();
const padIcon = () => document.body.classList.contains('pad');
const cap = text => `<kbd>${text}</kbd>`;
const PAD_LABEL = { a: 'A', b: 'B', x: 'X', y: 'Y', start: 'START', select: 'SELECT', menu: 'MENU' };
function btn(action) {
  if (tutKeys()) return cap(keyBinds[action].label);
  return `<em class="pb${PAD_LABEL[action].length > 1 ? ' wide' : ''}">${PAD_LABEL[action]}</em>`;
}
const moveIcon = () => tutKeys() ? ['up', 'left', 'down', 'right'].map(a => cap(keyBinds[a].label)).join('') : '<em class="stk"></em>';
const moveWord = () => tutKeys() ? 'i tasti' : padIcon() ? 'la levetta del controller' : 'la levetta';

const wearable = it => !!it && !!SLOTS[it.slot === 'ring' ? 'ring1' : WPN.includes(it.slot) ? 'weapon' : it.slot];
const inDungeon = () => !G.zone.town;
const spare = () => G.p.inv.find(it => wearable(it) && !G.p.equip[equipSlotFor(it)]);
const better = () => G.p.inv.find(it => wearable(it) && isUpgrade(it) && G.p.equip[equipSlotFor(it)]);
const unopened = () => G.zone.npcs.some(n => n.type === 'chest' && !n.open);
const camped = () => G.zone.town && !!G.p.bestiary.oldoak;

// ---------- The steps ----------
// Basics come first and in this order. The others show up when their moment comes (ready).
// goal: how much of the action is needed, counted while the card is up. done: a state to reach.
// read: nothing to do, it leaves after a while.
const BASICS = [
  { id: 'move', title: 'Muoversi', goal: 5, count: 'move', text: () => `${moveIcon()}<br>Usa ${moveWord()} per camminare.` },
  { id: 'attack', title: 'Attaccare', goal: 3, count: 'attack', text: () => `${btn('a')}<br>Attacca tre volte. La mira è automatica: colpisci il nemico più vicino.` },
  { id: 'dodge', title: 'Rotolare', goal: 2, count: 'roll', text: () => `${btn('b')}<br>Rotola due volte: schivi i colpi e per un istante sei intoccabile.` },
  { id: 'run', title: 'Correre', goal: 1.5, count: 'run', text: () => `${btn('b')} <i>tieni premuto</i> + ${moveIcon()}<br>Dopo la rotolata non lasciare il tasto: corri. Correndo però subisci più danni.` },
  { id: 'door', title: 'Le porte', done: () => (G.zone.doors || []).some(d => d.open) || G.zone.idx > 0, text: () => `${btn('a')}<br>Le porte separano le zone: finché è chiusa non passa nessuno, né tu né i nemici. Raggiungila e aprila.` },
  { id: 'kill', title: 'Combattere', goal: 1, count: 'kill', text: () => `${btn('a')}<br>Trova un nemico e sconfiggilo. Le monete si raccolgono camminandoci sopra.` },
];
const LATER = [
  { id: 'chest', title: 'Un forziere', ready: () => inDungeon() && unopened() && !G.p.tutorial.gift1, done: () => !!G.p.tutorial.gift1, text: () => `${btn('a')}<br>Cerca il forziere ed aprilo standogli vicino.` },
  { id: 'pickup', title: 'Raccogliere', ready: () => G.zone.drops.some(d => d.type === 'item'), done: () => G.p.inv.some(wearable), text: () => `${btn('a')}<br>Avvicinati all'oggetto a terra e raccoglilo.` },
  { id: 'equip', title: 'Indossare', ready: () => !!spare(), watch: spare,
    text: () => openPanel === 'inv' ? `${btn('a')} sull'oggetto, poi <b>Equipaggia</b><br>oppure ${btn('x')} per indossarlo subito.` : `${btn('start')}<br>Apri l'inventario.` },
  { id: 'upgrade', title: 'Un oggetto migliore', ready: () => !!better(), watch: better,
    text: () => openPanel === 'inv' ? `La <b class="up">freccia verde</b> segna un oggetto migliore.<br>${btn('a')} confronta, poi <b>Equipaggia</b>.` : `${btn('start')}<br>Raccogli l'oggetto e apri l'inventario: cerca la freccia verde.` },
  { id: 'quick', title: 'Curarsi', ready: () => G.p.map.y && G.p.map.y.supply === 'life' && !!G.p.supplies.life && G.p.life < G.p.stats.maxLife - 1, goal: 1, count: 'supply', text: () => `${btn('y')}<br>Bevi l'ampolla mentre combatti.` },
  { id: 'stairs', title: 'Scendere', ready: () => inDungeon() && G.zone.idx < TUT_FLOORS - 1, floor: true,
    text: () => `${btn('a')}<br>Trova la scalinata e scendi. La barra in alto mostra il piano; il teschio è un guardiano.` },
  { id: 'secondary', title: 'Attacco secondario', ready: () => !!secondary(), goal: 2, count: 'secondary',
    text: () => `${btn('x')}<br>Questa arma ha un attacco secondario: più forte, ma consuma molto <b class="mana">mana</b> (la barra blu). Usalo due volte.` },
  { id: 'leave', title: 'Il guardiano è caduto', ready: () => inDungeon() && !!G.p.bestiary.oldoak, done: () => !!G.zone.town,
    text: () => `${btn('a')}<br>È arrivato un carretto: ti riporta all'accampamento.` },
  { id: 'quest', title: 'Il primo incarico', ready: () => camped() && G.p.quest.i === 0, done: () => G.p.quest.i > 0 || G.p.quest.state !== 'offer',
    text: () => openPanel === 'vendor' ? `${btn('a')}<br>Vai sulla scheda <b>Incarichi</b> e accettalo.` : `${btn('a')}<br>Parla con <b>Mirel</b>, in alto a sinistra: compra, vende e dà incarichi.` },
  { id: 'deliver', title: 'La ricompensa', ready: () => camped() && G.p.quest.i === 0 && G.p.quest.state === 'done', done: () => G.p.quest.i > 0,
    text: () => openPanel === 'vendor' ? `${btn('a')}<br>Premi <b>Consegna</b> nella scheda Incarichi.` : `${btn('a')}<br>Torna da Mirel e consegna l'incarico.` },
  { id: 'gem', title: 'La Gemma del Portale', ready: () => camped() && !!G.p.supplies.gem, read: true, text: () => `${btn('select')}<br>Finito il tutorial, nel dungeon apre un portale verso il campo: poi torni dov'eri.` },
  { id: 'stash', title: 'Il deposito', ready: camped, done: () => openPanel === 'stash', text: () => `${btn('a')}<br>Apri il <b>deposito</b>, accanto a Mirel: ciò che lasci lì è al sicuro.` },
  { id: 'travel', title: 'La Pietra del Viaggio', ready: camped, read: true, text: () => 'La pietra in alto ti fa giocare nel mondo di un amico, o lui nel tuo.' },
  { id: 'end', title: 'Tutorial finito!', ready: camped, read: true, text: () => 'La grotta porta giù: dal piano 4 i biomi cambiano; dal piano 12 i guardiani, di rado, lasciano un cimelio. Morendo non perdi nulla.' },
];
// The flask comes before anything else, the guardian included.
const flaskOnFloor = () => G.zone.drops.some(d => d.kind === 'life');
const slotName = () => tutKeys() ? keyBinds.y.label : 'Y';
const flaskOnSlot = () => !!G.p.map.y && G.p.map.y.supply === 'life';
const FLASK_STEPS = [
  { id: 'flask', title: "Un'ampolla di vita", ready: () => (flaskOnFloor() || !!G.p.supplies.life) && !flaskOnSlot(), done: flaskOnSlot,
    text: () => {
      if (!G.p.supplies.life) return `${moveIcon()}<br>L'ampolla serve per curarsi. Camminaci sopra per raccoglierla.`;
      if (!openPanel) return `${btn('start')}<br>Puoi metterla a portata di mano: apri l'inventario.`;
      if (openPanel !== 'inv') return `${btn('b')}<br>Chiudi, poi apri l'inventario con ${btn('start')}.`;
      if (document.querySelector('.sheet')) return `${btn('a')}<br>Scegli <b>Assegna a ${slotName()}</b> e conferma.`;
      return `${moveIcon()} ${btn('a')}<br>Vai sull'ampolla rossa nella borsa e aprila.`;
    } },
  { id: 'flaskClose', title: 'Nello slot rapido', ready: () => flaskOnSlot() && openPanel === 'inv', done: () => !openPanel,
    text: () => `${btn('b')}<br>Fatto: ora è nello slot <b>${slotName()}</b>, in basso a destra. Chiudi l'inventario.` },
];
const BOSS_STEP = { id: 'boss', title: 'Il guardiano', ready: () => G.zone.boss && G.zone.boss.aggro && G.zone.boss.hp > 0, done: () => !!G.p.bestiary.oldoak,
  text: () => `${btn('b')}<br>Rotola fuori dalle <b class="hurt">zone rosse</b> prima che colpiscano. ${btn('y')} cura.` };

// from the first step of a new game until the first guardian falls
const inTutorial = () => !!G.p && !!G.p.tutorial && !G.p.bestiary.oldoak && !NET.home;
const tutorialOn = () => G.mode === 'play' && !!G.p && !!G.p.tutorial && !G.p.tutorial.over && !!G.zone;

// the game reports what the player just did
function tutorialDid(what, amount = 1) {
  if (tutNow && tutNow.count === what && !G.remote) tutNow.got += amount;
}

function tutorialNext() {
  const seen = G.p.tutorial;
  const flask = FLASK_STEPS.find(s => !seen[s.id] && s.ready());
  if (flask) return flask;
  if (BOSS_STEP.ready() && !seen.boss) return BOSS_STEP;
  if (!G.p.bestiary.oldoak) { const basic = BASICS.find(s => !seen[s.id]); if (basic) return basic; }
  return LATER.find(s => !seen[s.id] && s.ready());
}

// B puts the card away, unless it is B the card is teaching: then the press must reach the game.
function tutorialDismiss() {
  const box = $('tip');
  if (!tutorialOn() || !box || box.classList.contains('hidden')) return false;
  if (tutNow && !tutDone && tutNow.text().includes(btn('b'))) return false;
  tutDone = null;
  if (tutNow) { tutNow.says = tutNow.title + tutNow.text(); tutNow.shown = TUT_SHOW + .01; }
  tutorialCard(null);
  sfx('back');
  return true;
}

function tutorialCard(step, ticked) {
  let box = $('tip');
  if (!box) { box = document.createElement('div'); box.id = 'tip'; $('stage').appendChild(box); }
  box.classList.toggle('hidden', !step);
  document.body.classList.toggle('tutoring', !!step); // the world greys out behind the card
  if (!step) return;
  const part = step.goal > 1 ? `<s><u style="width:${Math.min(100, step.got / step.goal * 100)}%"></u></s>` : '';
  const html = ticked ? `<b class="title">✓ ${step.title}</b>` : `<b class="title">${step.title}</b><span>${step.text()}</span>${part}`;
  if (box.innerHTML !== html) box.innerHTML = html;
  box.classList.toggle('ticked', !!ticked);
  // the card never moves: an open panel makes room for it
  const room = ($('stage').getBoundingClientRect().bottom - box.getBoundingClientRect().top) / deskUi + 4;
  document.body.style.setProperty('--tiph', Math.round(room) + 'px');
}

let tutLast = null;
function updateTutorial(dt) {
  if (!tutorialOn() || $('screen').firstChild || G.trans) { tutLast = null; return tutorialCard(null); }
  const p = G.p, seen = p.tutorial;
  if (G.zone.boss && G.zone.boss.aggro && G.zone.boss.hp > 0) tutorialFlask({ x: p.x + 1, y: p.y });
  // walking and running are measured here
  if (tutLast && tutNow) {
    const gone = Math.hypot(p.x - tutLast.x, p.y - tutLast.y);
    if (gone < 2) tutorialDid('move', gone);
    if (p.running) tutorialDid('run', dt);
    tutorialDid('kill', Math.max(0, p.kills - tutLast.kills));
  }
  tutLast = { x: p.x, y: p.y, kills: p.kills };

  if (tutDone) { // a moment to see the tick
    tutDone.left -= dt;
    if (tutDone.left > 0) return tutorialCard(tutDone.step, true);
    tutDone = null;
  }
  const next = tutorialNext();
  if (tutNow) {
    const s = tutNow;
    const complete = s.count ? s.got >= s.goal : s.watch ? !p.inv.includes(s.item) : s.done ? s.done() : s.floor ? G.zone.town || G.zone.idx > s.from : (s.left -= dt) <= 0;
    if (complete) {
      seen[s.id] = true; if (s.id === 'end') seen.over = true;
      tutNow = null; save(); sfx('ok');
      tutDone = { step: s, left: .9 };
      return tutorialCard(s, true);
    }
    // another step takes over (the guardian wakes, or this is not the moment any more)
    if (!next || next.id !== s.id) tutNow = null;
  }
  if (!tutNow && next) {
    // already done before being asked: no card for it
    if (next.done && next.done()) { seen[next.id] = true; return; }
    tutNow = { ...next, got: 0, left: TUT_READ, from: G.zone.idx, item: next.watch && next.watch() };
    sfx('quest');
  }
  if (!tutNow) return tutorialCard(null);
  // each new thing it says gets its ten seconds
  const says = tutNow.title + tutNow.text();
  if (says !== tutNow.says) { tutNow.says = says; tutNow.shown = 0; }
  tutNow.shown += dt;
  if (tutNow.shown > TUT_SHOW + TUT_WAIT) { seen[tutNow.id] = true; tutNow = null; save(); return tutorialCard(null); }
  tutorialCard(tutNow.shown > TUT_SHOW ? null : tutNow);
}

// The last monster standing before the guardian leaves the flask. Who runs straight to the guardian
// finds it at their feet as the fight starts.
function tutorialFlask(at) {
  if (!tutorialOn() || G.zone.idx !== TUT_FLOORS - 1 || G.p.tutorial.flaskGiven) return;
  G.p.tutorial.flaskGiven = true;
  G.zone.drops.push({ type: 'supply', kind: 'life', x: at.x, y: at.y, born: G.t, uid: newUid() });
}

// Monsters here only carry gold: the chests of the wood hold the things to learn with.
function tutorialChest(put) {
  if (!tutorialOn()) return false;
  const seen = G.p.tutorial;
  if (!seen.gift1) { seen.gift1 = true; put({ type: 'item', item: makeItem({ slot: 'helmet', ilvl: 1, rarity: 'normal', baseIdx: 0 }) }); }
  else if (!seen.gift2) { // the same white helmet, only a little sturdier: just enough to show the swap
    seen.gift2 = true;
    const it = makeItem({ slot: 'helmet', ilvl: 1, rarity: 'normal', baseIdx: 0 });
    it.imp.armour += 3;
    put({ type: 'item', item: it });
  }
  else return false;
  return true;
}
