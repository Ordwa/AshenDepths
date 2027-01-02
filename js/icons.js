'use strict';
// The last pictures that were still emoji, painted like every other item: 24 x 24.
// Abilities carried by items are rune stones: a chipped slab in the colour of their power and a sign on it.
const DISC = { phys: ['#4a4152', '#6d6178', '#94879e'], fire: ['#7a1f10', '#c8451f', '#f0843a'], cold: ['#1d4f7a', '#2f86bd', '#79c8ee'], light: ['#7a5a08', '#c99a14', '#f4cf4a'], venom: ['#24521a', '#3f8a2a', '#77c24a'], void: ['#37206b', '#6239b0', '#9a74e8'] };
const emblem = (color, sign) => g => {
  const [dark, mid, light] = DISC[color];
  g.p(dark, [[4, 1], [19, 1], [23, 5], [23, 18], [18, 23], [5, 23], [1, 19], [1, 5]]); g.p(mid, [[5, 2], [18, 2], [21, 5], [21, 17], [17, 21], [5, 21], [2, 18], [2, 5]]);
  g.r(light, 5, 2, 12, 1); g.r(light, 2, 5, 1, 11); g.r(dark, 18, 2, 2, 2); g.r(dark, 2, 15, 2, 1); g.l(dark, [[18, 21], [15, 19]]); sign(g);
};
const bolt = (g, x, y) => { g.p('#fff7c0', [[x + 4, y], [x - 2, y + 9], [x + 1, y + 9], [x - 3, y + 17], [x + 7, y + 6], [x + 3, y + 6], [x + 7, y]]); g.l('#ffffff', [[x + 4, y + 1], [x, y + 7]]); };

Object.assign(ICONS, {
  mystery: g => { // a parcel tied with a red ribbon
    g.r(LEATHER[1], 3, 9, 18, 13); g.r(LEATHER[2], 3, 9, 9, 13); g.r(LEATHER[0], 3, 20, 18, 2); g.r(WOOD[2], 2, 7, 20, 4); g.r(WOOD[0], 2, 10, 20, 1);
    g.r('#c8352c', 10, 7, 4, 15); g.r('#ff7a6a', 10, 7, 1, 15); g.r('#c8352c', 3, 14, 18, 3); g.r('#ff7a6a', 3, 14, 18, 1);
    g.p('#c8352c', [[12, 7], [6, 1], [4, 5], [11, 8]]); g.p('#c8352c', [[12, 7], [18, 1], [20, 5], [13, 8]]); g.r('#ff7a6a', 6, 2, 2, 2); g.r('#ff7a6a', 16, 2, 2, 2); g.e(GOLD[1], 12, 7, 2); g.r(GOLD[2], 11, 6, 2, 1);
  },
  // ---- abilities found on items ----
  sk_charge: emblem('phys', g => { g.p('#f4ecdc', [[5, 8], [12, 12], [5, 16]]); g.p('#f4ecdc', [[11, 6], [20, 12], [11, 18]]); g.l(GOLD[1], [[3, 6], [8, 6]]); g.l(GOLD[1], [[3, 18], [8, 18]]); }),
  sk_warcry: emblem('fire', g => { g.p(GOLD[1], [[4, 10], [9, 9], [15, 5], [15, 19], [9, 15], [4, 14]]); g.r(GOLD[2], 5, 10, 5, 2); g.r(GOLD[0], 14, 6, 2, 13); g.l('#ffffff', [[17, 9], [20, 7]]); g.l('#ffffff', [[17, 12], [21, 12]]); g.l('#ffffff', [[17, 15], [20, 17]]); }),
  sk_whirl: emblem('phys', g => { g.l('#eef4ff', [[12, 4], [18, 6], [20, 12], [17, 17], [11, 19], [6, 16], [6, 11], [9, 8], [14, 9], [15, 13], [12, 14]], 2); g.p('#eef4ff', [[12, 2], [8, 5], [12, 8]]); }),
  sk_frostnova: emblem('cold', g => { for (const [a, b] of [[[12, 3], [12, 21]], [[4, 8], [20, 16]], [[4, 16], [20, 8]]]) g.l('#eefaff', [a, b], 2);
          for (const [x, y] of [[9, 5], [15, 5], [9, 19], [15, 19], [4, 12], [20, 12]]) g.r('#eefaff', x, y, 2, 2); g.e('#ffffff', 12, 12, 3); g.e('#79c8ee', 12, 12, 1); }),
  sk_chain: emblem('light', g => { bolt(g, 9, 3); g.r('#fff7c0', 4, 10, 2, 2); g.r('#fff7c0', 18, 14, 2, 2); g.l('#fff7c0', [[5, 11], [8, 13]]); }),
  sk_meteor: emblem('fire', g => { g.p('#ffd24a', [[3, 3], [13, 9], [9, 13]]); g.p('#ff9a30', [[8, 2], [16, 8], [13, 9]]); g.p('#ff9a30', [[2, 8], [9, 13], [8, 16]]); g.e('#3a2018', 15, 15, 6);
          g.e('#7a4a30', 14, 14, 4); g.r('#ffd24a', 13, 13, 2, 2); g.r('#ff7a20', 17, 16, 2, 2); g.r('#ff7a20', 14, 18, 2, 1); }),
  sk_explosive: emblem('fire', g => { g.l(WOOD[2], [[4, 20], [14, 10]], 2); g.p('#e8e2d0', [[3, 17], [7, 18], [6, 21]]); g.p('#ffd24a', [[16, 2], [18, 6], [22, 5], [19, 9], [22, 13], [17, 12], [14, 16], [13, 11], [8, 10], [13, 8], [12, 4], [16, 6]]); g.e('#ffffff', 16, 9, 2); }),
  sk_rain: emblem('phys', g => { for (const [x, y] of [[6, 3], [12, 6], [18, 4]]) { g.l(WOOD[2], [[x, y], [x, y + 11]], 2); g.p('#eef4ff', [[x - 2, y + 10], [x + 3, y + 10], [x, y + 15]]); g.r('#ff7a6a', x - 1, y, 1, 3); g.r('#ff7a6a', x + 2, y, 1, 3); } }),
  sk_vault: emblem('cold', g => { g.l('#eefaff', [[19, 17], [17, 9], [12, 6], [8, 8], [6, 12]], 2); g.p('#eefaff', [[2, 11], [10, 11], [6, 18]]); for (const [x, y] of [[13, 16], [17, 20], [9, 19]]) { g.r('#ffffff', x, y - 1, 1, 3); g.r('#ffffff', x - 1, y, 3, 1); } }),
  // ---- the eight boss relics ----
  sk_relic_gorran: emblem('fire', g => { g.l(WOOD[2], [[5, 20], [14, 11]], 3); g.p(STEEL[1], [[10, 6], [15, 2], [22, 9], [17, 13]]); g.p(STEEL[0], [[22, 9], [17, 13], [15, 11], [20, 7]]); g.l(STEEL[2], [[11, 6], [15, 3]]); g.r('#ffd24a', 8, 4, 2, 2); g.r('#ffd24a', 20, 16, 2, 2); }),
  sk_relic_wormmother: emblem('venom', g => { g.l('#c9e86a', [[5, 18], [8, 13], [12, 15], [15, 18], [18, 14], [17, 8]], 4); g.e('#e4ff9a', 17, 7, 3); g.r('#1c2a0c', 16, 6, 1, 2);
          g.r('#1c2a0c', 19, 6, 1, 2); for (const [x, y] of [[8, 13], [13, 16], [18, 13]]) g.r('#6f9a2a', x - 1, y - 1, 1, 3); g.e('#e4ff9a', 7, 6, 2); g.r('#e4ff9a', 11, 4, 2, 2); }),
  sk_relic_vaelith: emblem('void', g => { g.e('#140a2a', 12, 12, 7); g.l('#d8c0ff', [[12, 5], [17, 8], [18, 13], [15, 17], [10, 17], [8, 13], [9, 10], [13, 9], [15, 12], [13, 14]]); g.r('#ffffff', 12, 12, 2, 2); g.r('#d8c0ff', 4, 5, 2, 2); g.r('#d8c0ff', 19, 19, 2, 2); }),
  sk_relic_ossan: emblem('phys', g => { for (const [a, b] of [[[6, 6], [18, 18]], [[18, 6], [6, 18]]]) g.l('#e6dfc6', [a, b], 3);
          for (const [x, y] of [[5, 5], [19, 5], [5, 19], [19, 19]]) g.e('#f7f2e0', x, y, 2); g.e('#f7f2e0', 12, 11, 4); g.r('#f7f2e0', 10, 13, 5, 3); g.r('#1c1418', 10, 10, 2, 2);
          g.r('#1c1418', 13, 10, 2, 2); g.r('#8a8270', 11, 15, 1, 1); g.r('#8a8270', 13, 15, 1, 1); }),
  sk_relic_brina: emblem('cold', g => { gemstone(g, 12, 12, 5, 10, ['#5aa8da', '#bfefff', '#eefaff']); gemstone(g, 5, 15, 3, 6, ['#5aa8da', '#bfefff', '#eefaff']); gemstone(g, 19, 15, 3, 6, ['#5aa8da', '#bfefff', '#eefaff']); g.r('#ffffff', 5, 6, 2, 2); g.r('#ffffff', 18, 6, 2, 2); }),
  sk_relic_karg: emblem('fire', g => { g.l(STEEL[1], [[16, 3], [16, 14], [13, 19], [9, 19], [6, 15], [7, 12]], 3); g.l(STEEL[2], [[15, 4], [15, 13]]); g.p(STEEL[2], [[5, 9], [10, 13], [5, 14]]); g.e(STEEL[1], 16, 4, 3); g.e('#7a1f10', 16, 4, 1); g.r('#ff5a4a', 7, 21, 2, 2); }),
  sk_relic_ignar: emblem('fire', g => { g.p('#ffd24a', [[12, 2], [17, 9], [20, 8], [19, 16], [15, 21], [9, 21], [5, 16], [4, 9], [8, 11]]);
          g.p('#ff7a20', [[12, 8], [16, 14], [15, 20], [9, 20], [8, 14]]); g.e('#c8251c', 10, 15, 2); g.e('#c8251c', 14, 15, 2); g.p('#c8251c', [[8, 16], [16, 16], [12, 20]]);
          g.r('#ffb4a0', 9, 14, 1, 2); }),
  sk_relic_stormeye: emblem('light', g => { g.p('#fff7c0', [[3, 12], [8, 7], [16, 7], [21, 12], [16, 17], [8, 17]]); g.e('#2f86bd', 12, 12, 4); g.e('#140a2a', 12, 12, 2); g.r('#ffffff', 10, 10, 2, 2); bolt(g, 16, 1); g.l('#fff7c0', [[6, 18], [4, 22]]); }),
});
// they take the place of the old symbols wherever an ability is shown
for (const id in SKILLS) if (ICONS['sk_' + id]) SKILLS[id].icon = iconImg('sk_' + id);
