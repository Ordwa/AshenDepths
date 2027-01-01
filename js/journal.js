'use strict';
// The Journal is a diary lying open: two pages for every chapter, ribbons to move between them.
// The left page is the index, the right one says everything about what is chosen.

const JOURNAL_TABS = [['mobs', 'Creature'], ['biomes', 'Biomi'], ['feats', 'Traguardi']];
let journalTab = 'mobs', journalTurned = false;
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
const homesOf = id => BIOMES().filter(k => THEMES[k].mobs.includes(id)).map(k => G.p.biomes?.[k] ? THEMES[k].name : '???');
const bossKeys = () => Object.keys(BOSSES);
const creatureName = id => (MONSTERS[id] || BOSSES[id]).name;
const creaturePicture = id => BOSSES[id] ? bossSprite(BOSSES[id].shape, 0) : mobSprite(id, 0);
// what has never been beaten is only a black shape
function paintCreature(canvas, id) {
  const g = canvas.getContext('2d'), img = creaturePicture(id), k = Math.max(1, Math.floor(Math.min(canvas.width / img.width, canvas.height / img.height)));
  const w = img.width * k, h = img.height * k, fit = Math.min(1, canvas.width / w, canvas.height / h);
  g.imageSmoothingEnabled = false; g.clearRect(0, 0, canvas.width, canvas.height);
  g.drawImage(G.p.bestiary[id] ? img : tinted(img, '#5a4a34'), (canvas.width - w * fit) / 2, canvas.height - h * fit, w * fit, h * fit);
}
const stamp = (id, on) => `<button class="stamp ${on ? 'on' : ''} ${G.p.bestiary[id] ? '' : 'unknown'}" data-beast="${id}"><canvas width="56" height="56"></canvas></button>`;
const entry = (label, value) => `<div class="entry"><i>${label}</i><span>${value}</span></div>`;

function creaturePage(id) {
  const p = G.p, n = p.bestiary[id] || 0, boss = BOSSES[id];
  const head = `<h4>${n ? creatureName(id) : '???'}</h4><div class="plate"><canvas width="128" height="112" data-big="${id}"></canvas></div>`;
  if (!n) return head + `<p class="note">Non l'ho ancora ${boss ? 'affrontato' : 'incontrato'}. Lascio la pagina in bianco.</p>`;
  const resource = MOB_RESOURCE[id];
  const facts = boss ? [
    entry('Dimora', THEMES[boss.theme].name), entry('Sconfitto', n),
    entry('Lascia', 'monete, 2 oggetti, 2 consumabili; di rado il suo cimelio'),
  ] : [
    entry('Dove', homesOf(id).join(', ')),
    entry('Lascia', [...new Set(MONSTER_LOOT[id].map(s => SLOTS[s === 'ring' ? 'ring1' : WPN.includes(s) ? 'weapon' : s].toLowerCase()))].join(', ')),
    ...(resource ? [entry('Risorsa', `${SUPPLIES[resource].icon} ${SUPPLIES[resource].name}`)] : []),
    entry('Uccisi', mastered(id) ? `${n} · <b class="up">+${MASTERY_BONUS * 100}% danni</b>` : `${n} di ${MASTERY_KILLS} per la maestria`),
  ];
  return head + `<p class="note">${CREATURE_NOTES[id] || ''}</p>${facts.join('')}`;
}
function creatureSpread() {
  const pick = journalPick.mobs || (journalPick.mobs = Object.keys(MONSTERS).find(id => G.p.bestiary[id]) || Object.keys(MONSTERS)[0]);
  const active = Object.keys(MONSTERS).filter(mastered);
  return [`<h4>Bestiario</h4><h5>Creature</h5><div class="stamps">${Object.keys(MONSTERS).map(id => stamp(id, id === pick)).join('')}</div>
    <h5>Guardiani</h5><div class="stamps">${bossKeys().map(id => stamp(id, id === pick)).join('')}</div>
    <p class="note aside">${active.length ? `Ormai so come prenderli: ${active.map(id => MONSTERS[id].name).join(', ')} (+${MASTERY_BONUS * 100}% danni).` : `Con ${MASTERY_KILLS} creature dello stesso tipo imparo a colpirle meglio.`}</p>`,
    creaturePage(pick)];
}

function biomePage(key) {
  const p = G.p, t = THEMES[key];
  if (!p.biomes?.[key]) return '<h4>???</h4><div class="blank">?</div><p class="note">Qui non sono mai arrivato.</p>';
  const node = NODES[key];
  return `<h4>${t.name}</h4><figure class="photo"><canvas width="128" height="112" data-photo="${key}"></canvas></figure><p class="note">${BIOME_LORE[key] || ''}</p>
    ${entry('Guardiano', p.bestiary[biomeBoss(key)[0]] ? biomeBoss(key)[1].name : '???')}
    ${entry('Creature', [...new Set(t.mobs)].map(id => p.bestiary[id] ? MONSTERS[id].name : '???').join(', '))}
    ${node ? entry('Risorsa', `${SUPPLIES[node.res].icon} ${SUPPLIES[node.res].name} · ${TOOLS[node.tool].name.toLowerCase()}`) : ''}`;
}
function biomeSpread() {
  const p = G.p, keys = BIOMES(), known = keys.filter(k => p.biomes?.[k]);
  const pick = journalPick.biomes || (journalPick.biomes = known[0] || keys[0]);
  return [`<h4>Atlante</h4><p class="note aside">Luoghi annotati: ${known.length} di ${keys.length}.</p><div class="places">${keys.map(key => p.biomes?.[key]
    ? `<button class="place ${key === pick ? 'on' : ''}" data-biome="${key}" style="--c:${THEMES[key].mark}"><canvas width="40" height="40" data-boss="${biomeBoss(key)[0]}"></canvas><span>${THEMES[key].name}</span></button>`
    : `<button class="place unknown ${key === pick ? 'on' : ''}" data-biome="${key}"><span>???</span></button>`).join('')}</div>`,
    biomePage(pick)];
}

function featSpread() {
  checkAchievements();
  const rows = journalAchievements(), half = Math.ceil(rows.length / 2);
  const count = ACHIEVEMENTS.filter(([id]) => achieved(id)).length;
  return [`<h4>Traguardi</h4>${rows.slice(0, half).join('')}`, `<h4>${count} di ${ACHIEVEMENTS.length}</h4>${rows.slice(half).join('')}`];
}

function paintJournal(root) {
  root.querySelectorAll('[data-beast]').forEach(b => paintCreature(b.querySelector('canvas'), b.dataset.beast));
  root.querySelectorAll('canvas[data-big]').forEach(c => paintCreature(c, c.dataset.big));
  root.querySelectorAll('canvas[data-boss]').forEach(c => paintCreature(c, c.dataset.boss));
  root.querySelectorAll('canvas[data-photo]').forEach(c => biomePhoto(c, c.dataset.photo));
}
function renderBestiary() {
  const panel = $('panel'), [left, right] = { mobs: creatureSpread, biomes: biomeSpread, feats: featSpread }[journalTab]();
  panel.dataset.view = 'journal';
  const page = JOURNAL_TABS.findIndex(([id]) => id === journalTab) * 2 + 1;
  panel.innerHTML = `<div class="head"><div class="ribbons">${JOURNAL_TABS.map(([id, label]) => `<button data-journal="${id}" class="${id === journalTab ? 'on' : ''}">${label}</button>`).join('')}</div>
      <button id="closeBtn">${panelFromMenu ? 'Indietro' : 'Chiudi'}</button></div>
    <div class="book ${journalTurned ? 'turn' : ''}"><div class="leaf left">${left}<span class="folio">${page}</span></div><div class="leaf right">${right}<span class="folio">${page + 1}</span></div></div>`;
  journalTurned = false;
  $('closeBtn').onclick = leavePanel;
  panel.querySelectorAll('[data-journal]').forEach(b => b.onclick = () => {
    if (b.dataset.journal === journalTab) return;
    journalTab = b.dataset.journal; journalTurned = true; sfx('move'); renderPanel();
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
}
