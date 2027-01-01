'use strict';
// Every base has its own picture, in the bag and (weapons) in the hero's hand; uniques and
// relics have one of their own (see itemart.js).
const artKey = it => it.relic ? 'relic_' + it.relic : (it.rarity === 'unique' && UNIQUE_ART[it.name]) || slotKind(it.slot) + (it.baseIdx || 0);

const OBSIDIAN = ['#150c22', '#3a2458', '#7a52b8'], HORN = ['#8a7a5a', '#d8c8a0', '#f7efd8'], RED = ['#7a1c14', '#c8352c', '#ff7a6a'];
const star = (g, x, y, r, a, b) => { g.p(a, [[x, y - r], [x + r / 3, y - r / 3], [x + r, y], [x + r / 3, y + r / 3], [x, y + r], [x - r / 3, y + r / 3], [x - r, y], [x - r / 3, y - r / 3]]); g.r(b, x - 1, y - 1, 2, 2); };

Object.assign(ICONS, {
  // short: a stubby leaf blade and a plain leather grip
  sword0: g => {
    g.p(STEEL[1], [[16, 4], [21, 3], [20, 8], [12, 16], [8, 12]]); g.p(STEEL[0], [[21, 3], [20, 8], [12, 16], [10, 14]]); g.l(STEEL[2], [[18, 5], [10, 13]]);
    g.l(WOOD[2], [[5, 11], [13, 19]], 3); g.l(WOOD[0], [[6, 13], [12, 19]]); g.l(LEATHER[1], [[9, 15], [5, 19]], 3); g.l(LEATHER[2], [[8, 15], [4, 19]]); g.e(STEEL[1], 4, 20, 2); g.r(STEEL[2], 3, 19, 1, 1);
  },
  // long: a slender blade, a blue grip and a wide golden guard with a jewel
  sword1: g => {
    g.p(STEEL[1], [[20, 1], [23, 1], [23, 4], [10, 17], [7, 14]]); g.p(STEEL[0], [[23, 2], [23, 4], [10, 17], [9, 16]]); g.l('#ffffff', [[21, 2], [8, 15]]);
    g.l(GOLD[1], [[2, 12], [6, 14], [10, 18], [12, 22]], 3); g.l(GOLD[2], [[2, 11], [7, 14]]); g.e('#2f9be0', 8, 16, 2); g.r('#b8ecff', 7, 15, 1, 1);
    g.l('#1d4f7a', [[6, 18], [3, 21]], 3); g.l('#2f86bd', [[5, 18], [2, 21]]); g.e(GOLD[1], 2, 22, 2); g.r(GOLD[2], 1, 21, 1, 1);
  },
  // great: a huge dark blade with a red rune channel and horned guard
  sword2: g => {
    g.p(STEEL[1], [[15, 1], [23, 1], [23, 9], [12, 20], [4, 12]]); g.p(STEEL[0], [[23, 4], [23, 9], [12, 20], [9, 17]]); g.l(STEEL[2], [[16, 2], [5, 12]], 2); g.l('#ff5a3a', [[20, 4], [10, 14]], 2); g.r('#ffd24a', 17, 6, 1, 1); g.r('#ffd24a', 13, 10, 1, 1);
    g.l(RED[0], [[1, 9], [6, 12], [12, 18], [15, 23]], 3); g.l(RED[1], [[1, 8], [5, 10]], 2); g.l(RED[1], [[14, 19], [16, 23]], 2); g.r(GOLD[2], 8, 14, 3, 3);
    g.l(LEATHER[0], [[6, 18], [3, 21]], 4); g.e(RED[1], 2, 22, 2); g.r(RED[2], 1, 21, 1, 1);
  },
  // gnarled: a twisted branch, a knot at the top with a green ember
  staff0: g => {
    g.l(WOOD[1], [[3, 22], [7, 17], [9, 13], [13, 10], [14, 6]], 3); g.l(WOOD[2], [[2, 22], [6, 17], [8, 13], [12, 9]]); g.l(WOOD[0], [[5, 22], [10, 15], [14, 11]]);
    g.l(WOOD[1], [[14, 7], [12, 3], [15, 1]], 2); g.l(WOOD[1], [[14, 9], [19, 9], [21, 5]], 2); g.l(WOOD[0], [[8, 14], [5, 12]], 2);
    g.e('#24521a', 17, 5, 3); g.e('#77c24a', 16, 4, 2); g.r('#e4ff9a', 15, 3, 1, 1); g.e('#3f8a2a', 4, 10, 2, 1);
  },
  // obsidian: a black rod crowned by a violet shard
  staff1: g => {
    g.l(OBSIDIAN[1], [[3, 22], [13, 10]], 3); g.l(OBSIDIAN[2], [[2, 22], [12, 10]]); g.l(OBSIDIAN[0], [[5, 22], [14, 12]]);
    for (const [x, y] of [[6, 18], [10, 13]]) g.l(STEEL[1], [[x - 2, y - 1], [x + 1, y + 2]], 2);
    g.p(OBSIDIAN[1], [[17, 1], [21, 6], [18, 13], [13, 9], [12, 5]]); g.p(OBSIDIAN[0], [[21, 6], [18, 13], [16, 9]]); g.p(OBSIDIAN[2], [[17, 1], [12, 5], [13, 9], [16, 6]]); g.r('#e8d8ff', 14, 4, 2, 3);
    for (const [x, y] of [[9, 4], [22, 12]]) { g.r('#d8c0ff', x, y - 1, 1, 3); g.r('#d8c0ff', x - 1, y, 3, 1); }
  },
  // stellar: a golden sceptre holding a star
  staff2: g => {
    g.l(GOLD[1], [[3, 22], [13, 11]], 3); g.l(GOLD[2], [[2, 22], [12, 11]]); g.l(GOLD[0], [[5, 22], [14, 13]]); g.e('#2f9be0', 3, 22, 2);
    g.e(GOLD[0], 15, 9, 7); g.e('#1d2f6a', 15, 9, 5); star(g, 15, 9, 7, '#fff2b0', '#ffffff');
    for (const [x, y] of [[5, 6], [22, 2], [22, 18]]) { g.r('#fff8d0', x, y - 1, 1, 3); g.r('#fff8d0', x - 1, y, 3, 1); }
  },
  // short bow: a simple wooden curve
  bow0: g => {
    g.l('#e8e2d0', [[6, 4], [19, 17]]); g.l(WOOD[1], [[6, 4], [13, 4], [18, 9], [19, 17]], 3); g.l(WOOD[2], [[7, 3], [13, 3], [18, 8]]); g.l(LEATHER[0], [[15, 5], [18, 8]], 3);
    g.l(WOOD[2], [[5, 19], [13, 11]]); g.p(STEEL[1], [[12, 9], [16, 8], [15, 12]]); g.p(HORN[2], [[2, 20], [5, 18], [6, 21], [4, 22]]);
  },
  // composite: recurved, red and dark wood with metal bands
  bow1: g => {
    g.l('#e8e2d0', [[2, 4], [20, 22]]); g.l(RED[1], [[4, 2], [2, 4], [8, 3], [15, 4], [20, 9], [21, 16], [20, 22], [22, 20]], 3); g.l(RED[2], [[8, 2], [15, 3], [20, 8]]); g.l(RED[0], [[20, 12], [20, 18]]);
    for (const [a, b] of [[[9, 1], [9, 5]], [[19, 15], [23, 15]]]) g.l(GOLD[1], [a, b], 2); g.l(LEATHER[0], [[16, 4], [20, 8]], 3); g.l(GOLD[2], [[17, 4], [20, 7]]);
    g.l(WOOD[2], [[4, 20], [13, 11]], 2); g.p(STEEL[1], [[12, 8], [17, 7], [16, 12]]); g.p(RED[1], [[1, 19], [4, 18], [5, 21], [2, 23]]);
  },
  // horn: great curving horns, bone white
  bow2: g => {
    g.l('#9fe8ff', [[3, 5], [19, 21]]); g.l(HORN[1], [[1, 1], [3, 6], [9, 2], [17, 4], [20, 7], [22, 15], [18, 21], [23, 23]], 3); g.l(HORN[2], [[9, 1], [17, 3], [21, 8]]); g.l(HORN[0], [[21, 12], [20, 18]], 2);
    g.l(HORN[0], [[1, 1], [3, 4]], 2); g.l(HORN[0], [[20, 22], [23, 23]], 2); g.l('#1d4f7a', [[15, 4], [20, 9]], 4); g.l('#79c8ee', [[16, 4], [19, 7]]);
    for (const [x, y] of [[8, 4], [12, 3], [21, 12]]) g.r(HORN[0], x, y, 1, 3); g.l('#eefaff', [[5, 19], [13, 11]], 2); g.p('#79c8ee', [[12, 8], [17, 7], [16, 12]]);
  },
});

// held in the hand: drawn pointing right, turned around the grip; never bigger than the hero
Object.assign(WEAPON_ART, {
  sword0: { px: 1, py: 2, make: () => paint(10, 5, g => { g.r('#6a4228', 0, 2, 2, 1); g.r('#8a5a30', 2, 0, 1, 5); g.p('#c8d4e8', [[3, 1], [8, 1], [10, 2.5], [8, 4], [3, 4]]); g.r('#98a8c0', 3, 3, 5, 1); g.r('#ffffff', 4, 1, 4, 1); }) },
  sword1: { px: 2, py: 2, make: () => paint(12, 5, g => { g.r('#e8b42c', 0, 2, 1, 1); g.r('#2f86bd', 1, 2, 2, 1); g.r('#e8b42c', 3, 0, 1, 5); g.r('#2f9be0', 3, 2, 1, 1); g.r('#e8eef8', 4, 1, 7, 2); g.r('#a9b7d1', 4, 3, 7, 1); g.r('#e8eef8', 11, 2, 1, 1); g.r('#ffffff', 5, 1, 4, 1); }) },
  sword2: { px: 2, py: 3, make: () => paint(14, 7, g => { g.r('#c8352c', 0, 3, 1, 1); g.r('#3a2416', 1, 3, 3, 1); g.r('#c8352c', 4, 0, 1, 7); g.p('#a9b7d1', [[5, 1], [11, 1], [14, 3.5], [11, 6], [5, 6]]); g.r('#5f6b86', 5, 5, 7, 1); g.r('#eef4ff', 6, 2, 5, 1); g.r('#ff5a3a', 6, 3, 6, 1); }) },
  staff0: { px: 4, py: 2, make: () => paint(13, 5, g => { g.r('#8a5a30', 0, 2, 10, 1); g.r('#5a3a1c', 0, 3, 10, 1); g.r('#5a3a1c', 9, 1, 2, 1); g.r('#5a3a1c', 9, 4, 2, 1); g.r('#77c24a', 10, 1, 3, 3); g.r('#e4ff9a', 11, 1, 1, 1); }) },
  staff1: { px: 4, py: 2, make: () => paint(14, 5, g => { g.r('#3a2458', 0, 2, 10, 2); g.r('#7a52b8', 0, 2, 10, 1); g.r('#a9b7d1', 8, 1, 1, 4); g.p('#7a52b8', [[9, 2.5], [11.5, 0], [14, 2.5], [11.5, 5]]); g.r('#e8d8ff', 11, 1, 1, 2); }) },
  staff2: { px: 4, py: 3, make: () => paint(14, 7, g => { g.r('#e8b42c', 0, 3, 9, 1); g.r('#a8720c', 0, 4, 9, 1); g.r('#2f9be0', 0, 3, 1, 2); star(g, 10.5, 3.5, 3.5, '#fff2b0', '#ffffff'); }) },
  bow0: { px: 2, py: 4, make: () => paint(5, 9, g => { g.l('#a87040', [[1, 0], [3, 2], [4, 4], [3, 6], [1, 8]], 1); g.l('#e8e2d0', [[1, 0], [1, 8]]); g.r('#5a331b', 3, 3, 2, 3); }) },
  bow1: { px: 2, py: 5, make: () => paint(6, 11, g => { g.l('#c8352c', [[0, 0], [2, 1], [4, 3], [5, 5], [4, 7], [2, 9], [0, 10]], 1); g.l('#e8e2d0', [[1, 0], [1, 10]]); g.r('#e8b42c', 4, 4, 2, 3); }) },
  bow2: { px: 2, py: 6, make: () => paint(7, 13, g => { g.l('#d8c8a0', [[0, 0], [2, 1], [4, 3], [5, 6], [4, 9], [2, 11], [0, 12]], 2); g.l('#9fe8ff', [[1, 1], [1, 11]]); g.r('#2f86bd', 5, 5, 2, 3); g.r('#8a7a5a', 0, 0, 2, 1); g.r('#8a7a5a', 0, 12, 2, 1); }) },
});
