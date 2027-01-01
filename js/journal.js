'use strict';
// The Journal is a diary lying open: two pages for every chapter, ribbons to move between them.
// The left page is the index, the right one says everything about what is chosen.

const JOURNAL_TABS = [['mobs', 'Bestiario'], ['biomes', 'Atlante'], ['feats', 'Traguardi']];
let journalTab = 'mobs', journalTurned = 0; // 1: on to a later page, -1: back to an earlier one
const journalPick = { mobs: null, biomes: null };

const CREATURE_NOTES = {
  raider: 'Mi ha rincorso per mezzo corridoio con la scure alzata. Porta addosso più stracci che ferro.',
  skitter: 'Non viene mai da solo. Sento le zampe prima di vedere il primo.',
  archer: 'Tira da dove non arrivo. Le ossa gli scricchiolano quando tende la corda.',
  cultist: 'Mormora qualcosa e poi l\'aria prende fuoco. Meglio non lasciargli finire la frase.',
  brute: 'Lento, ma quando alza le braccia è ora di spostarsi.',
  bloat: 'Si gonfia. Quando smette di gonfiarsi, io non devo essere lì.',
  hound: 'Si abbassa un attimo prima di saltare. La pelle è buona, i denti meno.',
  oldoak: 'Il bosco stesso, con la faccia di un ceppo. Dopo di lui il sentiero scende.',
  gorran: 'Batte sull\'incudine anche quando combatte. Non credo sappia di essere morto.',
  wormmother: 'Il terreno si muove attorno a lei. Tutto quello che tocca comincia a brulicare.',
  vaelith: 'Parla guardando un punto dietro di me. Poi non è più dove lo guardavo io.',
  ossan: 'Siede sul trono finché non ti avvicini. La corte si alza con lui.',
  brina: 'Fa così freddo che il fiato cade a terra. Lei non respira.',
  karg: 'Salta come una bestia e affila il ferro su se stesso.',
  ignar: 'Un cuore senza corpo, o un corpo che è tutto cuore. Brucia anche a guardarlo.',
  stormeye: 'Un occhio solo, grande come una porta. Dove guarda, cade il fulmine.',
};
Object.assign(CREATURE_NOTES, {
  bramble: 'Credevo fosse un cespuglio. Poi il cespuglio ha girato la testa.',
  cinder: 'Ho guardato dentro l\'elmo: nessuno. Solo brace, e la brace guardava me.',
  rime: 'Cammina ancora verso l\'altra riva. La sua lanterna fa freddo, non luce.',
  warden: 'Porta tutte le chiavi e non apre nessuna porta. L\'uncino arriva prima di lui.',
  salamander: 'Dorme nella lava come un gatto al sole. Quando le crepe si accendono, salta.',
  harpy: 'Canta, e il canto finisce sempre con un lampo. Non si posa mai.',
});
// the one biome a creature belongs to, or null for those found in more than one
const homeOf = id => BOSSES[id] ? BOSSES[id].theme : (homes => homes.length === 1 ? homes[0] : null)(BIOMES().filter(k => THEMES[k].mobs.includes(id)));
// met: it has noticed the hero at least once. Who has been beaten has been met
const known = (id, p = G.p) => !!(p.met?.[id] || p.bestiary[id]);
let meetAt = 0;
function meetCreatures() {
  const p = G.self, z = G.zone;
  if (!p || !z || z.town || G.t < meetAt) return;
  meetAt = G.t + .5;
  for (const m of z.mobs) { const id = m.def?.id || m.type; if (m.aggro && m.hp > 0 && dist(m, p) < 9 && !p.met?.[id]) { (p.met || (p.met = {}))[id] = true; if (!p.bestiary[id]) log(`Nuova pagina nel bestiario: ${creatureName(id)}.`, 'up'); } }
}
// ---------- What it leaves ----------
const DROP_NAMES = { sword: 'Spade', staff: 'Bastoni', bow: 'Archi', helmet: 'Elmi', chest: 'Corazze', gloves: 'Guanti', boots: 'Stivali', amulet: 'Amuleti', ring: 'Anelli', belt: 'Cinture' };
// one list for gear and resources; what has not been picked up yet is only a question mark
function dropList(id) {
  const seen = G.p.seenLoot?.[id] || {}, res = MOB_RESOURCE[id];
  const line = (icon, name, cls = '') => `<div class="drop ${cls}">${icon}<span>${name}</span></div>`;
  const gear = BOSSES[id] ? Object.keys(DROP_NAMES).filter(k => seen[k]) : [...new Set(MONSTER_LOOT[id].map(slotKind))].flatMap(k => k === 'weapon' ? WPN : [k]);
  const list = [...(res ? [[seen.res, SUPPLIES[res].icon, SUPPLIES[res].name]] : []), ...(RELICS[id] ? [[seen.relic, iconImg('relic_' + id), RELICS[id].name]] : []), ...gear.map(k => [seen[k], iconImg(k), DROP_NAMES[k]])];
  return `<h5 class="dropt">DROP</h5><div class="drops">${list.sort((a, b) => !!b[0] - !!a[0]).map(([got, icon, name]) => got ? line(icon, name) : line('<i>?</i>', '???', 'unseen')).join('')}</div>`;
}
const bossKeys = () => Object.keys(BOSSES);
const creatureName = id => (MONSTERS[id] || BOSSES[id]).name;
const creaturePicture = id => BOSSES[id] ? bossSprite(BOSSES[id].shape, 0) : mobSprite(id, 0);
// what has never been met is only a black shape
function paintCreature(canvas, id) {
  const g = canvas.getContext('2d'), img = creaturePicture(id), k = Math.max(1, Math.floor(Math.min(canvas.width / img.width, canvas.height / img.height)));
  const w = img.width * k, h = img.height * k, fit = Math.min(1, canvas.width / w, canvas.height / h);
  g.imageSmoothingEnabled = false; g.clearRect(0, 0, canvas.width, canvas.height);
  g.drawImage(known(id) ? img : tinted(img, '#5a4a34'), (canvas.width - w * fit) / 2, canvas.height - h * fit, w * fit, h * fit);
}
const stamp = (id, on) => `<button class="stamp ${on ? 'on' : ''} ${known(id) ? '' : 'unknown'}" data-beast="${id}"><canvas width="56" height="56"></canvas></button>`;
const entry = (label, value) => `<div class="entry"><i>${label}</i><span>${value}</span></div>`;

function creaturePage(id) {
  const p = G.p, n = p.bestiary[id] || 0, boss = BOSSES[id];
  const met = known(id), head = `<h4>${met ? creatureName(id) : '???'}</h4><div class="plate"><canvas width="128" height="112" data-big="${id}"></canvas></div>`;
  if (!met) return head + `<p class="note">Non l'ho ancora ${boss ? 'affrontato' : 'incontrato'}. Lascio la pagina in bianco.</p>`;
  const home = homeOf(id);
  return head + `<p class="note">${CREATURE_NOTES[id] || ''}</p><div class="facts">${entry('Bioma', home ? THEMES[home].name : 'Più di uno')}
    ${boss ? '' : entry('Minaccia', THREATS[MONSTERS[id].threat])}
    ${entry(boss ? 'Sconfitto' : 'Sconfitti', !boss && mastered(id) ? `${n} · <b class="up">+${RULES.hero.masteryBonus * 100}% danni</b>` : n)}</div>${dropList(id)}`;
}
function creatureSpread() {
  const pick = journalPick.mobs || (journalPick.mobs = Object.keys(MONSTERS).find(id => known(id)) || Object.keys(MONSTERS)[0]);
  return [`<h5>Creature</h5><div class="stamps">${Object.keys(MONSTERS).map(id => stamp(id, id === pick)).join('')}</div>
    <h5>Guardiani</h5><div class="stamps">${bossKeys().map(id => stamp(id, id === pick)).join('')}</div>`,
    creaturePage(pick)];
}

function biomePage(key) {
  const p = G.p, t = THEMES[key];
  if (!p.biomes?.[key]) return '<h4>???</h4><div class="blank">?</div><p class="note">Qui non sono mai arrivato.</p>';
  const node = NODES[key];
  return `<h4>${t.name}</h4><figure class="photo"><canvas width="128" height="112" data-photo="${key}"></canvas></figure><p class="note">${BIOME_LORE[key] || ''}</p>
    ${entry('Guardiano', known(biomeBoss(key)[0]) ? biomeBoss(key)[1].name : '???')}
    ${entry('Creature', [...new Set(t.mobs)].map(id => known(id) ? MONSTERS[id].name : '???').join(', '))}
    ${node && p.dug?.[node.res] ? entry('Risorsa', `${SUPPLIES[node.res].icon} ${SUPPLIES[node.res].name} · ${TOOLS[node.tool].name.toLowerCase()}`) : ''}`;
}
function biomeSpread() {
  const p = G.p, keys = BIOMES(), known = keys.filter(k => p.biomes?.[k]);
  const pick = journalPick.biomes || (journalPick.biomes = known[0] || keys[0]);
  return [`<p class="note aside">Luoghi annotati: ${known.length} di ${keys.length}.</p><div class="places">${keys.map(key => p.biomes?.[key]
    ? `<button class="place ${key === pick ? 'on' : ''}" data-biome="${key}" style="--c:${THEMES[key].mark}"><canvas width="40" height="40" data-boss="${biomeBoss(key)[0]}"></canvas><span>${THEMES[key].name}</span></button>`
    : `<button class="place unknown ${key === pick ? 'on' : ''}" data-biome="${key}"><span>???</span></button>`).join('')}</div>`,
    biomePage(pick)];
}

function featSpread() {
  checkAchievements();
  const rows = journalAchievements(), half = Math.ceil(rows.length / 2);
  const count = ACHIEVEMENTS.filter(([id]) => achieved(id)).length;
  return [rows.slice(0, half).join(''), `${rows.slice(half).join('')}<p class="note aside">Segnati: ${count} di ${ACHIEVEMENTS.length}.</p>`];
}

// nothing on the right page can be pointed at, so nothing there may lie below its edge:
// the picture gives up its room first, then the words get smaller
function fitPage(leaf) {
  for (const c of ['', 'snug', 'snug tiny']) {
    leaf.className = 'leaf right ' + c;
    const plate = leaf.querySelector('.plate');
    if (leaf.scrollHeight <= leaf.clientHeight + 1 && !(plate && plate.clientHeight < 64)) return;
  }
}
function paintJournal(root) {
  const leaf = root.matches('.leaf.right') ? root : root.querySelector('.leaf.right');
  if (journalTab !== 'feats') fitPage(leaf);
  root.querySelectorAll('[data-beast]').forEach(b => paintCreature(b.querySelector('canvas'), b.dataset.beast));
  root.querySelectorAll('canvas[data-big]').forEach(c => paintCreature(c, c.dataset.big));
  root.querySelectorAll('canvas[data-boss]').forEach(c => paintCreature(c, c.dataset.boss));
  root.querySelectorAll('canvas[data-photo]').forEach(c => biomePhoto(c, c.dataset.photo));
}
// a page as it looks now, pictures included
function copyLeaf(leaf) {
  const copy = leaf.cloneNode(true), drawn = leaf.querySelectorAll('canvas');
  copy.querySelectorAll('canvas').forEach((c, i) => c.getContext('2d').drawImage(drawn[i], 0, 0));
  copy.querySelectorAll('.focus').forEach(e => e.classList.remove('focus'));
  return copy;
}
// One sheet is lifted by its outer edge and laid down on the other side of the spine. Going on, the right page
// goes over to the left, with the new left page on its back; going back, the left one comes over to the right.
// The page it will land on stays as it was until it is covered.
function turnPage(book, [left, right], way) {
  const now = [...book.querySelectorAll('.leaf')].map(copyLeaf), turning = document.createElement('div'), sheet = document.createElement('div');
  const [stays, front, back] = way > 0 ? [left, right, now[0]] : [right, left, now[1]];
  turning.className = 'turning ' + (way > 0 ? 'on' : 'back'); sheet.className = 'sheetturn';
  stays.classList.add('stays'); front.classList.add('front'); back.classList.add('behind');
  sheet.append(front, back); turning.append(stays, sheet); book.append(turning);
  sheet.addEventListener('animationend', e => { if (e.target === sheet) turning.remove(); });
}
function renderBestiary() {
  const panel = $('panel'), [left, right] = { mobs: creatureSpread, biomes: biomeSpread, feats: featSpread }[journalTab]();
  const before = journalTurned ? [...panel.querySelectorAll('.book > .leaf')].map(copyLeaf) : [];
  panel.dataset.view = 'journal';
  const page = JOURNAL_TABS.findIndex(([id]) => id === journalTab) * 2 + 1;
  panel.innerHTML = `<div class="head"><div class="ribbons">${JOURNAL_TABS.map(([id, label]) => `<button data-journal="${id}" class="${id === journalTab ? 'on' : ''}">${label}</button>`).join('')}</div>
      <button id="closeBtn" class="${panelFromMenu ? 'goback' : ''}">${panelFromMenu ? 'Indietro' : 'Chiudi'}</button></div>
    <div class="book"><div class="leaf left">${left}<span class="folio">${page}</span></div><div class="leaf right">${right}<span class="folio">${page + 1}</span></div></div>`;
  $('closeBtn').onclick = leavePanel;
  panel.querySelectorAll('[data-journal]').forEach(b => b.onclick = () => {
    if (b.dataset.journal === journalTab) return;
    const at = id => JOURNAL_TABS.findIndex(t => t[0] === id);
    journalTurned = Math.sign(at(b.dataset.journal) - at(journalTab));
    journalTab = b.dataset.journal; sfx('page'); renderPanel();
  });
  // choosing something rewrites only the right page, so the selection stays where it is
  const choose = (attr, tab, write) => panel.querySelectorAll(`[${attr}]`).forEach(b => b.onclick = () => {
    journalPick[tab] = b.getAttribute(attr);
    panel.querySelectorAll(`[${attr}]`).forEach(o => o.classList.toggle('on', o === b));
    const sheet = panel.querySelector('.leaf.right');
    sheet.innerHTML = write(journalPick[tab]) + `<span class="folio">${page + 1}</span>`;
    paintJournal(sheet);
  });
  choose('data-beast', 'mobs', creaturePage);
  choose('data-biome', 'biomes', biomePage);
  paintJournal(panel);
  if (before.length) turnPage(panel.querySelector('.book'), before, journalTurned);
  journalTurned = 0;
}
