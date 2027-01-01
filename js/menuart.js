'use strict';
// Signs for the entries of the menu, and the pictures of the resources that monsters carry.
Object.assign(ICONS, {
  m_inv: g => { g.e('#6a4426', 12, 15, 9, 8); g.e('#8a5a30', 11, 14, 7, 6); g.p('#6a4426', [[7, 9], [9, 3], [12, 6], [15, 3], [17, 9]]); g.r('#e8b42c', 6, 9, 12, 2); g.r('#e8b42c', 11, 14, 3, 4); g.r('#fff2b0', 11, 14, 1, 2); },
  m_quest: g => { g.r('#f3e8c9', 5, 4, 14, 16); g.r('#c8b070', 3, 2, 18, 3); g.r('#c8b070', 3, 19, 18, 3); g.r('#8a6a3a', 3, 4, 18, 1); for (const y of [8, 11, 14]) g.r('#6a4e2a', 8, y, 8, 1); g.e('#c8362a', 16, 17, 3, 3); },
  m_map: g => { g.p('#f3e8c9', [[2, 4], [8, 2], [15, 5], [22, 3], [22, 19], [15, 21], [8, 18], [2, 20]]); g.p('#d8c292', [[8, 2], [15, 5], [15, 21], [8, 18]]); g.l('#c8362a', [[5, 15], [9, 11], [13, 13], [17, 8]]); g.l('#6a4e2a', [[17, 12], [20, 15]], 2); g.l('#6a4e2a', [[20, 12], [17, 15]], 2); },
  m_stats: g => { g.p('#a9b7d1', [[4, 3], [20, 3], [19, 14], [12, 22], [5, 14]]); g.p('#5f6b86', [[12, 3], [20, 3], [19, 14], [12, 22]]); g.p('#c8352c', [[12, 7], [16, 11], [12, 17], [8, 11]]); g.r('#ffffff', 6, 5, 3, 1); },
  m_bestiary: g => { g.p('#7a3c28', [[2, 5], [12, 7], [22, 5], [22, 20], [12, 22], [2, 20]]); g.p('#f3e8c9', [[4, 4], [12, 6], [12, 19], [4, 17]]); g.p('#e0d0a4', [[12, 6], [20, 4], [20, 17], [12, 19]]); for (const y of [8, 11, 14]) { g.l('#8a6a3a', [[5, y], [10, y + 1]]); g.l('#8a6a3a', [[14, y + 1], [19, y]]); } g.r('#c8362a', 16, 3, 2, 9); },
  m_options: g => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.e('#a9b7d1', 12 + Math.cos(a) * 8, 12 + Math.sin(a) * 8, 2.5, 2.5); } g.e('#a9b7d1', 12, 12, 7, 7); g.e('#5f6b86', 12, 12, 4, 4); g.e('#1a1220', 12, 12, 2, 2); },
  m_exit: g => { g.r('#5a3a1c', 4, 2, 13, 20); g.r('#8a5a30', 6, 4, 9, 18); g.r('#e8b42c', 12, 13, 2, 2); g.p('#f3e8c9', [[13, 8], [22, 13], [13, 18], [13, 15], [10, 15], [10, 11], [13, 11]]); },
  m_close: g => { g.l('#f3e8c9', [[5, 5], [19, 19]], 4); g.l('#f3e8c9', [[19, 5], [5, 19]], 4); },
  pelt: g => { g.p('#8a5a30', [[6, 3], [10, 6], [14, 6], [18, 3], [17, 9], [22, 13], [17, 15], [19, 22], [13, 18], [11, 18], [5, 22], [7, 15], [2, 13], [7, 9]]); g.p('#bd8752', [[9, 8], [15, 8], [15, 15], [9, 15]]); g.r('#5a3a1c', 11, 10, 2, 5); g.r('#e0b47a', 9, 8, 3, 1); },
  cloth: g => { g.p('#9a8a70', [[3, 7], [14, 3], [21, 8], [10, 13]]); g.p('#6e6150', [[3, 7], [10, 13], [10, 21], [3, 15]]); g.p('#b8a888', [[10, 13], [21, 8], [21, 16], [10, 21]]); g.l('#e0d4b8', [[5, 8], [13, 5]]); g.l('#6e6150', [[13, 14], [18, 12]]); g.l('#6e6150', [[13, 17], [18, 15]]); },
});
Object.assign(SUPPLIES, {
  pelt: raw('Pelle', 'la lasciano i Segugi'),
  cloth: raw('Stoffa', 'la lasciano i Razziatori'),
});
SUPPLIES.bone.desc = 'risorsa: si scava nell\'Ossario, la lasciano gli Arcieri d\'Ossa';
for (const id of ['pelt', 'cloth']) SUPPLIES[id].icon = iconImg(id);
// what a kind of monster carries, and how often
const MOB_RESOURCE = { hound: 'pelt', raider: 'cloth', archer: 'bone' };
const MOB_RESOURCE_CHANCE = { normal: .15, magic: .35, rare: 1 };
const RESOURCE_PRICE = 5; // what Mirel pays for one
