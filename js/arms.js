'use strict';
// Every base has its own picture, in the bag and (weapons) in the hero's hand; uniques and relics have
// one of their own. The pictures are in wrought.js.
const UNIQUE_ART = { 'Il Primo Colpo': 'u_primo', 'Lingua di Cenere': 'u_cenere', 'Vento Muto': 'u_vento', 'Passi del Fuggiasco': 'u_passi',
  'Corona del Re Annegato': 'u_corona', 'Cuore di Fornace': 'u_fornace', 'Occhio della Guglia': 'u_occhio', 'Vincolo del Vuoto': 'u_vuoto' };
const artKey = it => it.relic ? 'relic_' + it.relic : (it.rarity === 'unique' && UNIQUE_ART[it.name]) || slotKind(it.slot) + (it.baseIdx || 0);
