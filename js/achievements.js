'use strict';
// Achievements ("Traguardi"): each pays gold once. Some are also milestones that open new parts
// of the game; the journal never says which.

const biomesSeen = p => BIOMES().filter(k => p.biomes && p.biomes[k]).length;
const guardians = p => Object.keys(BOSSES).filter(id => !BOSSES[id].tutorial && p.bestiary[id]).length;
// [id, title, what to do, goal, how far along, gold]
const ACHIEVEMENTS = [
  ['first', 'Primo sangue', 'Elimina la tua prima creatura', 1, p => p.kills, 10],
  ['hundred', 'Cacciatore', 'Elimina 100 creature', 100, p => p.kills, 50],
  ['thousand', 'Flagello', 'Elimina 1000 creature', 1000, p => p.kills, 300],
  ['guardian', 'Caduta del primo trono', 'Sconfiggi un guardiano', 1, p => Object.keys(BOSSES).some(id => p.bestiary[id]) ? 1 : 0, 50],
  ['guardians', 'Nessun trono in piedi', 'Sconfiggi tutti gli 8 guardiani del profondo', 8, guardians, 500],
  ['biomes3', 'Piede fuori dal campo', 'Visita 3 biomi', 3, biomesSeen, 50],
  ['biomes6', 'Esploratore', 'Visita 6 biomi', 6, biomesSeen, 150], // milestone: gathering and the carpenter
  ['biomes9', 'Cartografo', 'Visita tutti i 9 biomi', 9, biomesSeen, 400],
  ['floor10', 'Nelle viscere', 'Raggiungi il piano 10', 10, p => (p.world.deepest || 0) + 1, 50],
  ['floor25', 'Dove non arriva il giorno', 'Raggiungi il piano 25', 25, p => (p.world.deepest || 0) + 1, 250],
  ['gather', 'Mani sporche', 'Raccogli la tua prima risorsa', 1, p => p.gathered || 0, 30],
  ['bench', 'Mastro artigiano', 'Monta il tavolo da costruzione', 1, p => benchBuilt(p) ? 1 : 0, 100],
  ['rich', 'Tasche pesanti', 'Metti da parte 1000 monete', 1000, p => p.gold, 100],
];
// true once earned; `false` means taken away from the debug menu, and it stays away
const achieved = (id, p = G.p) => !!(p.achievements && p.achievements[id]);
const gatheringOpen = (p = G.p) => achieved('biomes6', p);

function checkAchievements(p = G.p) {
  if (!p || !p.world) return;
  const done = p.achievements || (p.achievements = {});
  for (const [id, title, , goal, progress, gold] of ACHIEVEMENTS) {
    if (id in done || progress(p) < goal) continue;
    done[id] = true;
    p.gold += gold;
    log(`Traguardo: ${title}. +${gold} monete`, 'r-rare'); sfx('fanfare');
  }
}
function journalAchievements() {
  checkAchievements();
  const p = G.p, count = ACHIEVEMENTS.filter(([id]) => achieved(id)).length;
  return `<h3>Traguardi: ${count} di ${ACHIEVEMENTS.length}</h3>` + ACHIEVEMENTS.map(([id, title, text, goal, progress, gold]) =>
    `<button class="feat ${achieved(id) ? 'done' : ''}"><span><b>${title}</b><small>${text}</small><u style="--k:${achieved(id) ? 1 : Math.min(1, progress(p) / goal)}"></u></span>
    <em>${achieved(id) ? '✓' : `${Math.min(goal, progress(p))}/${goal}`}</em><i>${gold} ${COIN}</i></button>`).join('');
}
