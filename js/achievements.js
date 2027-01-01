'use strict';
// Achievements ("Traguardi"): each gives once a thing to stand in the camp (js/trophies.js). Some are also milestones that open new parts
// of the game; the journal never says which.

const biomesSeen = p => BIOMES().filter(k => p.biomes && p.biomes[k]).length;
const guardians = p => Object.keys(BOSSES).filter(id => !BOSSES[id].tutorial && p.bestiary[id]).length;
// [id, title, what to do, goal, how far along]
const ACHIEVEMENTS = [
  ['first', 'Primo sangue', 'Elimina la tua prima creatura', 1, p => p.kills],
  ['hundred', 'Cacciatore', 'Elimina 100 creature', 100, p => p.kills],
  ['thousand', 'Flagello', 'Elimina 1000 creature', 1000, p => p.kills],
  ['guardian', 'Caduta del primo trono', 'Sconfiggi un guardiano', 1, p => Object.keys(BOSSES).some(id => p.bestiary[id]) ? 1 : 0],
  ['guardians', 'Nessun trono in piedi', 'Sconfiggi tutti gli 8 guardiani del profondo', 8, guardians],
  ['biomes3', 'Piede fuori dal campo', 'Visita 3 biomi', 3, biomesSeen],
  ['biomes6', 'Esploratore', 'Visita 6 biomi', 6, biomesSeen], // milestone: gathering and the carpenter
  ['biomes9', 'Cartografo', 'Visita tutti i 9 biomi', 9, biomesSeen],
  ['floor10', 'Nelle viscere', 'Raggiungi il piano 10', 10, p => (p.world.deepest || 0) + 1],
  ['floor25', 'Dove non arriva il giorno', 'Raggiungi il piano 25', 25, p => (p.world.deepest || 0) + 1],
  ['gather', 'Mani sporche', 'Raccogli la tua prima risorsa', 1, p => p.gathered || 0],
  ['bench', 'Mastro artigiano', 'Monta il Workbench', 1, p => benchBuilt(p) ? 1 : 0],
  ['rich', 'Tasche pesanti', 'Metti da parte 1000 monete', 1000, p => p.gold],
];
// true once earned; `false` means taken away from the debug menu, and it stays away
const achieved = (id, p = G.p) => !!(p.achievements && p.achievements[id]);
const gatheringOpen = (p = G.p) => achieved('biomes6', p);

function checkAchievements(p = G.p) {
  if (!p || !p.world) return;
  const done = p.achievements || (p.achievements = {});
  for (const [id, title, , goal, progress] of ACHIEVEMENTS) {
    if (id in done || progress(p) < goal) continue;
    done[id] = true;
    log(`Traguardo: ${title}. Nuova decorazione: ${TROPHIES[id].name}, si mette dal falò.`, 'r-rare'); sfx('fanfare');
  }
}
// one line of the diary for each, with what it gives: only a dark shape until it is won
function journalAchievements() {
  const p = G.p;
  return ACHIEVEMENTS.map(([id, title, text, goal, progress]) => { const won = achieved(id), img = won ? trophySprite(id) : trophyShade(id);
    return `<div class="feat ${won ? 'done' : ''}"><span><b>${title}</b><small>${text}${won ? '' : ` · ${Math.min(goal, progress(p))}/${goal}`}</small>${won ? `<small class="prize">${TROPHIES[id].name}</small>` : ''}
    <u style="--k:${won ? 1 : Math.min(1, progress(p) / goal)}"></u></span><em><img alt="" src="${img.toDataURL()}" width="${img.width}" height="${img.height}"></em></div>`; });
}
