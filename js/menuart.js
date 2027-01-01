'use strict';
// Signs for the entries of the menu, and the pictures of the resources that monsters carry.
Object.assign(ICONS, {
  m_inv: g => { g.e('#6a4426', 12, 15, 9, 8); g.e('#8a5a30', 11, 14, 7, 6); g.p('#6a4426', [[7, 9], [9, 3], [12, 6], [15, 3], [17, 9]]); g.r('#e8b42c', 6, 9, 12, 2); g.r('#e8b42c', 11, 14, 3, 4); g.r('#fff2b0', 11, 14, 1, 2); },
  m_quest: g => { g.r('#f3e8c9', 5, 4, 14, 16); g.r('#c8b070', 3, 2, 18, 3); g.r('#c8b070', 3, 19, 18, 3); g.r('#8a6a3a', 3, 4, 18, 1); for (const y of [8, 11, 14]) g.r('#6a4e2a', 8, y, 8, 1); g.e('#c8362a', 16, 17, 3, 3); },
  m_map: g => { g.p('#f3e8c9', [[2, 4], [8, 2], [15, 5], [22, 3], [22, 19], [15, 21], [8, 18], [2, 20]]); g.p('#d8c292', [[8, 2], [15, 5], [15, 21], [8, 18]]); g.l('#c8362a', [[5, 15], [9, 11], [13, 13], [17, 8]]); g.l('#6a4e2a', [[17, 12], [20, 15]], 2); g.l('#6a4e2a', [[20, 12], [17, 15]], 2); },
  m_stats: g => { g.p('#a9b7d1', [[4, 3], [20, 3], [19, 14], [12, 22], [5, 14]]); g.p('#5f6b86', [[12, 3], [20, 3], [19, 14], [12, 22]]); g.p('#c8352c', [[12, 7], [16, 11], [12, 17], [8, 11]]); g.r('#ffffff', 6, 5, 3, 1); },
  m_bestiary: g => { g.p('#7a3c28', [[2, 5], [12, 7], [22, 5], [22, 20], [12, 22], [2, 20]]); g.p('#f3e8c9', [[4, 4], [12, 6], [12, 19], [4, 17]]);
        g.p('#e0d0a4', [[12, 6], [20, 4], [20, 17], [12, 19]]); for (const y of [8, 11, 14]) { g.l('#8a6a3a', [[5, y], [10, y + 1]]); g.l('#8a6a3a', [[14, y + 1], [19, y]]); }
        g.r('#c8362a', 16, 3, 2, 9); },
  m_options: g => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.e('#a9b7d1', 12 + Math.cos(a) * 8, 12 + Math.sin(a) * 8, 2.5, 2.5); } g.e('#a9b7d1', 12, 12, 7, 7); g.e('#5f6b86', 12, 12, 4, 4); g.e('#1a1220', 12, 12, 2, 2); },
  m_exit: g => { g.r('#5a3a1c', 4, 2, 13, 20); g.r('#8a5a30', 6, 4, 9, 18); g.r('#e8b42c', 12, 13, 2, 2); g.p('#f3e8c9', [[13, 8], [22, 13], [13, 18], [13, 15], [10, 15], [10, 11], [13, 11]]); },
  m_close: g => { g.l('#f3e8c9', [[5, 5], [19, 19]], 4); g.l('#f3e8c9', [[19, 5], [5, 19]], 4); },
  pelt: g => { // a hide laid open: the fur ragged all round, the bare skin inside, four short legs and a tail
    const fur = [[8, 2], [11, 4], [14, 2], [15, 5], [20, 2], [22, 5], [19, 9], [20, 13], [23, 17], [20, 20], [16, 18], [14, 20], [13, 23], [11, 20], [7, 19], [3, 21], [1, 17], [4, 13], [4, 9], [1, 6], [3, 3]];
    g.p('#5a3a24', fur); for (const [x, y] of [[2, 6], [3, 11], [2, 17], [6, 19], [18, 19], [21, 17], [20, 11], [20, 5], [12, 3], [7, 3]]) { g.r('#8a6440', x, y, 2, 1); g.r('#3a2214', x + 1, y + 1, 1, 1); }
    g.p('#c08a5c', [[6, 5], [10, 7], [14, 6], [18, 5], [17, 10], [18, 15], [15, 16], [12, 18], [9, 16], [5, 17], [7, 12], [6, 8]]); g.p('#dcae80', [[7, 6], [10, 8], [13, 7], [12, 12], [8, 14], [8, 9]]);
    for (const [x, y] of [[14, 9], [15, 13], [11, 15]]) g.r('#96633c', x, y, 2, 1); g.r('#96633c', 16, 7, 1, 2);
  },
  cloth: g => { // a roll of checked cloth, its end seen on the left, the rest falling open in folds
    const plaid = (x, y) => { const a = x % 6 < 2, b = y % 6 < 2; return a && b ? '#8e2f2a' : a || b ? '#b4584a' : '#d8c8a4'; };
    for (let x = 5; x < 23; x++) { const hem = 20 + Math.round(Math.sin(x * .75) * 1.6), fold = Math.sin(x * .75); for (let y = 8; y <= hem; y++) g.r(fold < -.55 ? lighten(plaid(x, y), .66) : fold > .6 ? lighten(plaid(x, y), 1.1) : plaid(x, y), x, y); }
    for (let x = 4; x < 23; x++) for (let y = 2; y < 9; y++) g.r(lighten(plaid(x + 2, y + 1), y < 4 ? 1.12 : y > 6 ? .62 : .9), x, y);
    g.p('#a89470', [[2, 2], [5, 2], [7, 4], [7, 8], [5, 10], [2, 10], [0, 8], [0, 4]]); g.r('#5f4c34', 2, 4, 4, 1); g.r('#5f4c34', 5, 4, 1, 4); g.r('#5f4c34', 2, 7, 4, 1); g.r('#5f4c34', 3, 5, 1, 2);
  },
});
Object.assign(SUPPLIES, {
  pelt: raw('Pelle', 'Folta e piena di cicatrici. Il segugio che la portava ha corso a lungo.'),
  cloth: raw('Stoffa', 'Un lembo a quadri, rattoppato tre volte con tre fili diversi.'),
});
for (const id of ['pelt', 'cloth']) SUPPLIES[id].icon = iconImg(id);
// what a kind of monster carries, and how often
const MOB_RESOURCE = { hound: 'pelt', raider: 'cloth', archer: 'bone' };
// by the kind of creature: the common ones come by the dozen on every floor, so each rarely leaves something
const MOB_RESOURCE_CHANCE = { normal: .03, magic: .1, rare: .5 };
