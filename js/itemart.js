'use strict';
// Armour and jewellery: one picture for every base, and one of its own for every unique object.
// All 24 x 24, lit from the upper left like the rest (see sprites.js).

const SILK = ['#4a3a7a', '#8a74c4', '#d0c0f4'], HIDE = ['#3a4a22', '#647c38', '#98b058'], JADE = ['#1c6a3a', '#3fbf6a', '#b8ffd0'],
  AMBER = ['#9a5208', '#f09a20', '#ffe0a0'], LAPIS = ['#1c2a7a', '#3450d0', '#98b0ff'], RUBY = ['#a81c48', '#ff4f78', '#ffc0d0'],
  TOPAZ = ['#a87a08', '#ffd22a', '#fff4b0'], EMBER = ['#c8451f', '#ff8a2a', '#ffd24a'], FROST = ['#2f86bd', '#79c8ee', '#eefaff'],
  VOID = ['#37206b', '#7a52d8', '#d8c0ff'], DROWNED = ['#1f5a58', '#3f968c', '#9ae0d0'], BONE = ['#8a8270', '#d8d0b4', '#f7f2e0'];

const spark = (g, c, x, y) => { g.r(c, x, y - 1, 1, 3); g.r(c, x - 1, y, 3, 1); };
// a pair of boots seen from the side: [dark, mid, light] leather or metal, trim on top and laces
const boot = (g, [dark, mid, light], trim, sole = '#2a1a10') => {
  g.p(mid, [[6, 3], [15, 3], [15, 12], [22, 16], [22, 20], [5, 20]]); g.p(dark, [[12, 3], [15, 3], [15, 12], [22, 16], [22, 20], [16, 20], [12, 13]]);
  g.r(light, 7, 5, 2, 12); g.r(light, 17, 15, 3, 1);
  g.r(trim[1], 5, 1, 11, 4); g.r(trim[2], 5, 1, 6, 1); g.r(trim[0], 12, 1, 4, 4);
  g.r(sole, 4, 20, 19, 3); g.r(dark, 4, 19, 19, 1);
};
// a glove: four fingers, a thumb and a cuff
const glove = (g, [dark, mid, light], cuff) => {
  for (const [x, top] of [[5, 4], [9, 1], [13, 2], [17, 5]]) { g.r(mid, x, top + 1, 4, 13 - top); g.r(mid, x + 1, top, 2, 1); g.r(light, x, top + 1, 1, 10 - top); g.r(dark, x + 3, top + 1, 1, 12 - top); }
  g.p(mid, [[5, 11], [21, 11], [20, 18], [7, 18]]); g.p(mid, [[7, 12], [2, 9], [1, 12], [7, 18]]); g.r(light, 2, 10, 2, 2); g.r(light, 7, 12, 4, 2); g.p(dark, [[16, 12], [21, 11], [20, 18], [15, 18]]);
  g.r(cuff[0], 6, 18, 15, 5); g.r(cuff[1], 6, 18, 11, 4); g.r(cuff[2], 7, 18, 5, 1);
};
const torso = (g, [dark, mid, light]) => {
  g.p(mid, [[5, 2], [9, 1], [12, 5], [15, 1], [19, 2], [23, 7], [20, 11], [18, 9], [18, 22], [6, 22], [6, 9], [4, 11], [1, 7]]);
  g.p(dark, [[13, 5], [15, 1], [19, 2], [23, 7], [20, 11], [18, 9], [18, 22], [13, 22]]);
  g.r(light, 3, 5, 4, 2); g.r(light, 7, 8, 2, 7);
};
const chain = (g, [dark, mid, light]) => {
  g.l(mid, [[4, 1], [5, 7], [9, 11], [12, 12]], 2); g.l(dark, [[20, 1], [19, 7], [15, 11], [12, 12]], 2);
  for (const [x, y] of [[4, 4], [7, 9], [17, 9], [20, 4]]) g.r(light, x, y, 1, 1);
};
const band = (g, [dark, mid, light]) => { g.e(mid, 12, 15, 9, 8); g.e(dark, 13, 16, 7, 6); g.e('#1a0f14', 12, 15, 5, 4); g.r(light, 4, 12, 2, 6); g.r(light, 7, 9, 3, 1); g.r(light, 7, 21, 4, 1); };
const setting = (g, metal, stone) => { band(g, metal); g.r(metal[1], 7, 7, 11, 3); g.r(metal[2], 7, 7, 5, 1); gemstone(g, 12, 6, 5, 6, stone); };
const pendant = (g, metal, stone) => { chain(g, metal); g.e(metal[0], 12, 17, 7, 6); g.e(metal[1], 11, 16, 6, 5); g.r(metal[2], 7, 13, 4, 1); gemstone(g, 12, 17, 4, 5, stone); };
const strap = (g, [dark, mid, light]) => { g.r(mid, 1, 8, 22, 9); g.r(light, 1, 8, 22, 1); g.r(dark, 1, 15, 22, 2); };

Object.assign(ICONS, {
  // ---- helmets: iron helm, leather hood, veiled diadem ----
  helmet0: ICONS.helmet,
  helmet1: g => {
    g.p(LEATHER[1], [[12, 1], [19, 5], [21, 13], [22, 22], [17, 19], [12, 22], [7, 19], [2, 22], [3, 13], [5, 5]]); g.p(LEATHER[0], [[12, 1], [19, 5], [21, 13], [22, 22], [17, 19], [15, 8]]);
    g.p('#1a0f14', [[12, 6], [17, 10], [16, 18], [12, 20], [8, 18], [7, 10]]); g.l(LEATHER[2], [[11, 2], [5, 6], [4, 13], [3, 20]]);
    g.l(LEATHER[2], [[7, 10], [12, 6], [17, 10]]); g.r(GOLD[1], 11, 20, 2, 3);
  },
  helmet2: g => {
    g.p(SILK[1], [[5, 9], [19, 9], [21, 22], [17, 18], [15, 23], [12, 19], [9, 23], [7, 18], [3, 22]]); g.p(SILK[0], [[13, 9], [19, 9], [21, 22], [17, 18], [15, 23]]); g.l(SILK[2], [[6, 11], [5, 19]]);
    g.p(STEEL[2], [[3, 7], [8, 9], [12, 2], [16, 9], [21, 7], [20, 12], [4, 12]]); g.r(STEEL[1], 4, 11, 17, 2); g.r(STEEL[0], 13, 11, 8, 2);
    gemstone(g, 12, 9, 3, 4, FROST); spark(g, '#ffffff', 4, 4); spark(g, '#ffffff', 20, 3);
  },
  // ---- chests: plate, hunter's jerkin, ritual robe ----
  chest0: ICONS.chest,
  chest1: g => {
    torso(g, LEATHER);
    g.l(LEATHER[0], [[12, 5], [12, 21]]); for (const y of [8, 11, 14]) { g.l('#e8d8b0', [[10, y], [14, y + 2]]); }
    g.l(HIDE[1], [[6, 4], [18, 19]], 2); g.r(HIDE[0], 6, 17, 12, 2); g.r(GOLD[1], 11, 17, 3, 2);
    g.p(HIDE[2], [[4, 3], [10, 1], [8, 6]]); g.p(HIDE[1], [[20, 3], [14, 1], [16, 6]]);
  },
  chest2: g => {
    g.p(SILK[1], [[8, 1], [16, 1], [23, 12], [19, 14], [17, 9], [21, 23], [3, 23], [7, 9], [5, 14], [1, 12]]); g.p(SILK[0], [[13, 1], [16, 1], [23, 12], [19, 14], [17, 9], [21, 23], [13, 23]]);
    g.l(SILK[2], [[8, 3], [3, 11]]); g.l(SILK[2], [[8, 11], [6, 20]]);
    g.p(GOLD[1], [[9, 1], [12, 6], [15, 1], [14, 1], [12, 4], [10, 1]]); g.r(GOLD[1], 11, 6, 2, 17); g.r(GOLD[2], 11, 6, 1, 17); g.r(GOLD[1], 4, 21, 16, 1);
    gemstone(g, 12, 9, 3, 4, FROST); for (const [x, y] of [[8, 16], [16, 16]]) spark(g, GOLD[2], x, y);
  },
  // ---- gloves: iron gauntlets, leather, silk ----
  gloves0: g => {
    glove(g, STEEL, [LEATHER[0], LEATHER[1], LEATHER[2]]);
    for (const x of [5, 9, 13, 17]) { g.r(STEEL[0], x, 8, 4, 1); g.r(STEEL[2], x, 9, 3, 1); g.r(GOLD[1], x + 1, 12, 2, 2); }
  },
  gloves1: ICONS.gloves,
  gloves2: g => {
    glove(g, SILK, [GOLD[0], GOLD[1], GOLD[2]]);
    g.l(GOLD[2], [[10, 12], [13, 16], [16, 12]]); gemstone(g, 13, 14, 2, 3, RUBY); spark(g, '#ffffff', 2, 4); spark(g, '#ffffff', 22, 16);
  },
  // ---- boots: iron greaves, travel boots, enchanted shoes ----
  boots0: g => {
    boot(g, STEEL, STEEL, '#3a3640');
    g.p(STEEL[2], [[5, 1], [10, 0], [15, 1], [13, 5], [7, 5]]); for (const y of [8, 12, 16]) { g.r(STEEL[0], 6, y, 9, 1); g.r(STEEL[2], 7, y + 1, 6, 1); }
    g.r(GOLD[1], 9, 3, 3, 3); g.p(STEEL[2], [[17, 15], [23, 18], [23, 20], [18, 19]]);
  },
  boots1: ICONS.boots,
  boots2: g => {
    g.p(SILK[1], [[7, 7], [14, 7], [14, 13], [19, 16], [21, 13], [23, 12], [23, 16], [20, 20], [5, 20]]); g.p(SILK[0], [[12, 7], [14, 7], [14, 13], [19, 16], [21, 13], [23, 12], [23, 16], [20, 20], [15, 20]]);
    g.l(SILK[2], [[8, 9], [6, 18]]); g.r(GOLD[1], 6, 5, 9, 3); g.r(GOLD[2], 6, 5, 5, 1); g.r(GOLD[1], 5, 19, 16, 2); g.r('#2a1a10', 5, 21, 16, 1); g.e(GOLD[2], 22, 12, 1.5, 1.5);
    gemstone(g, 10, 13, 2, 3, FROST); for (const [x, y] of [[3, 14], [19, 6], [16, 3]]) spark(g, FROST[2], x, y);
  },
  // ---- amulets: jade, amber, lapis ----
  amulet0: g => pendant(g, GOLD, JADE),
  amulet1: g => { // a rough drop of amber on a cord
    chain(g, LEATHER); g.p(AMBER[1], [[12, 11], [18, 17], [17, 21], [12, 23], [7, 21], [6, 17]]); g.p(AMBER[0], [[12, 11], [18, 17], [17, 21], [12, 23]]);
    g.p(AMBER[2], [[12, 13], [9, 18], [11, 19]]); g.r('#3a2006', 13, 18, 2, 2); g.r('#3a2006', 12, 17); g.r('#3a2006', 15, 17); g.r(GOLD[1], 10, 10, 5, 2);
  },
  amulet2: g => { // a square tablet of lapis in silver
    chain(g, STEEL); g.r(STEEL[1], 5, 11, 14, 12); g.r(STEEL[2], 5, 11, 14, 1); g.r(STEEL[0], 5, 22, 14, 1);
    g.r(LAPIS[1], 7, 13, 10, 8); g.p(LAPIS[0], [[17, 13], [17, 21], [7, 21]]); g.r(LAPIS[2], 8, 14, 4, 1); for (const [x, y] of [[10, 17], [13, 15], [15, 19]]) g.r(GOLD[2], x, y, 1, 1);
  },
  // ---- rings: iron, ruby, sapphire, topaz ----
  ring0: g => { band(g, STEEL); g.r(STEEL[1], 7, 5, 11, 6); g.r(STEEL[2], 7, 5, 11, 1); g.r(STEEL[0], 7, 10, 11, 1); for (const x of [8, 11, 14]) g.r(STEEL[0], x, 7, 2, 2); },
  ring1: g => setting(g, GOLD, RUBY),
  ring2: g => { band(g, STEEL); g.r(STEEL[1], 8, 7, 9, 3); gemstone(g, 12, 6, 7, 5, LAPIS); g.r(STEEL[2], 6, 8, 2, 3); g.r(STEEL[2], 17, 8, 2, 3); },
  ring3: g => { band(g, GOLD); g.r(GOLD[1], 6, 4, 13, 8); g.r(GOLD[0], 6, 11, 13, 1); g.r(TOPAZ[1], 8, 5, 9, 6); g.r(TOPAZ[0], 13, 8, 4, 3); g.r(TOPAZ[2], 8, 5, 4, 2); g.r('#ffffff', 9, 6, 1, 1); },
  // ---- belts: leather, mystic sash ----
  belt0: ICONS.belt,
  belt1: g => {
    g.p(SILK[1], [[1, 7], [8, 9], [16, 9], [23, 7], [23, 14], [16, 16], [8, 16], [1, 14]]); g.p(SILK[0], [[1, 12], [8, 14], [16, 14], [23, 12], [23, 14], [16, 16], [8, 16], [1, 14]]); g.l(SILK[2], [[2, 8], [8, 10], [16, 10], [22, 8]]);
    g.p(SILK[1], [[9, 14], [12, 14], [9, 23], [6, 21]]); g.p(SILK[0], [[13, 14], [16, 14], [18, 22], [15, 23]]);
    g.e(GOLD[1], 12, 12, 5, 5); g.e(GOLD[0], 12, 12, 3, 3); gemstone(g, 12, 12, 3, 4, FROST);
  },

  // ---- the named uniques ----
  u_primo: g => { // a broad blade cracked with fire
    g.p(STEEL[0], [[13, 1], [23, 1], [23, 11], [12, 20], [4, 12]]); g.p('#3a3040', [[23, 4], [23, 11], [12, 20], [9, 17]]); g.l(STEEL[2], [[14, 2], [5, 12]]);
    g.l(EMBER[1], [[21, 3], [16, 6], [17, 10], [11, 12], [10, 16]], 2); g.l(EMBER[2], [[20, 4], [16, 7]]);
    g.l(GOLD[1], [[2, 9], [7, 13], [11, 17], [15, 22]], 3); g.l(LEATHER[0], [[6, 18], [3, 21]], 4); g.e(EMBER[1], 2, 22, 2);
  },
  u_cenere: g => { // a charred staff with a tongue of flame
    g.l('#2a2228', [[3, 22], [13, 11]], 3); g.l('#5a4a50', [[2, 22], [12, 11]]); for (const [x, y] of [[6, 18], [10, 13]]) g.r(EMBER[1], x, y, 2, 1);
    g.p(EMBER[0], [[13, 12], [9, 7], [13, 6], [14, 1], [18, 5], [22, 3], [21, 10], [17, 13]]); g.p(EMBER[1], [[14, 11], [12, 8], [15, 7], [15, 4], [20, 7], [18, 11]]); g.p(EMBER[2], [[15, 10], [16, 6], [18, 9]]);
    for (const [x, y] of [[6, 4], [22, 16], [10, 2]]) g.r(EMBER[1], x, y, 1, 1);
  },
  u_vento: g => { // a pale bow with feathers and no sound
    g.l('#ffffff', [[5, 4], [20, 19]]); g.l(DROWNED[1], [[2, 2], [12, 1], [20, 6], [23, 12], [21, 21]], 3); g.l(DROWNED[2], [[3, 1], [12, 0], [20, 5]]);
    for (const [x, y] of [[11, 3], [17, 7], [20, 13]]) g.p('#eefaff', [[x, y], [x + 4, y - 3], [x + 2, y + 2]]);
    g.l(STEEL[2], [[5, 19], [14, 10]]); g.p('#eefaff', [[12, 8], [17, 7], [16, 12]]); g.l(DROWNED[2], [[1, 17], [7, 17]]); g.l(DROWNED[2], [[3, 21], [9, 21]]);
  },
  u_passi: g => { // boots with wings at the ankle
    boot(g, ['#3a1c4a', '#6a3a7a', '#a870b8'], GOLD);
    g.p('#f7f2e0', [[9, 9], [1, 3], [3, 8], [0, 9], [4, 12], [2, 14], [9, 14]]); g.l(BONE[0], [[8, 11], [3, 7]]); g.l(BONE[0], [[8, 13], [4, 11]]);
  },
  u_corona: g => { // a crown come up from the mud, still dripping
    g.p(DROWNED[1], [[2, 5], [7, 10], [12, 1], [17, 10], [22, 5], [20, 19], [4, 19]]); g.p(DROWNED[0], [[12, 1], [17, 10], [22, 5], [20, 19], [12, 19]]); g.l(DROWNED[2], [[3, 7], [5, 17]]);
    g.r(DROWNED[2], 4, 15, 16, 2); gemstone(g, 12, 13, 2, 4, FROST); for (const x of [2, 12, 22]) g.e('#eefaff', x, x === 12 ? 1 : 5, 1.5, 1.5);
    g.l(HIDE[1], [[6, 17], [5, 23]]); g.l(HIDE[1], [[17, 17], [19, 22]]); g.r(FROST[1], 10, 21, 2, 2);
  },
  u_fornace: g => { // a plate with a furnace burning in the middle
    torso(g, ['#2a2228', '#54464a', '#8a767a']);
    g.r('#1a0f0a', 7, 9, 10, 9); g.r(EMBER[0], 8, 10, 8, 7); g.p(EMBER[1], [[9, 17], [9, 13], [11, 15], [12, 11], [14, 14], [15, 12], [15, 17]]); g.p(EMBER[2], [[11, 17], [12, 14], [13, 17]]);
    for (const x of [9, 12, 15]) g.r('#2a2228', x, 10, 1, 8); g.r(GOLD[1], 7, 8, 10, 1); g.r(GOLD[1], 7, 18, 10, 1);
  },
  u_occhio: g => { // an eye set in gold, open
    chain(g, GOLD); g.p(GOLD[1], [[2, 17], [7, 12], [17, 12], [22, 17], [17, 22], [7, 22]]); g.p(GOLD[0], [[12, 22], [22, 17], [17, 22]]);
    g.p('#f7f2e0', [[5, 17], [9, 14], [15, 14], [19, 17], [15, 20], [9, 20]]); g.e(VOID[1], 12, 17, 3, 3); g.r('#140a2a', 11, 15, 2, 5); g.r('#ffffff', 10, 15, 1, 1); spark(g, VOID[2], 12, 8);
  },
  u_vuoto: g => { // a black ring around a hole in the world
    band(g, ['#150c22', '#3a2458', '#7a52b8']); g.e('#05030a', 12, 8, 6, 6); g.e(VOID[1], 12, 8, 4, 4); g.e('#05030a', 12, 8, 2.5, 2.5); g.l(VOID[2], [[8, 6], [12, 3], [16, 6]]);
    for (const [x, y] of [[3, 4], [21, 6], [19, 1]]) spark(g, VOID[2], x, y);
  },

  // ---- the eight boss relics ----
  relic_gorran: g => {
    glove(g, ['#2a2228', '#54464a', '#8a767a'], [EMBER[0], EMBER[1], EMBER[2]]);
    for (const x of [6, 10, 14, 18]) g.r(EMBER[1], x, 11, 2, 2); g.l(EMBER[2], [[8, 14], [12, 17], [17, 14]]);
  },
  relic_wormmother: g => {
    strap(g, ['#4a5a18', '#8aa830', '#c9e86a']); for (let x = 3; x < 22; x += 3) g.l('#5c7a20', [[x, 9], [x + 1, 15]]);
    g.e('#c9e86a', 12, 12, 6, 6); g.e('#8aa830', 12, 12, 4, 4); g.r('#1c2a0c', 10, 10, 1, 3); g.r('#1c2a0c', 13, 10, 1, 3); g.r('#e4ff9a', 9, 8, 2, 1); g.r('#8aa830', 7, 19, 2, 3); g.r('#c9e86a', 16, 18, 2, 4);
  },
  relic_vaelith: g => {
    chain(g, ['#150c22', '#3a2458', '#7a52b8']); g.p(VOID[1], [[12, 10], [20, 17], [12, 23], [4, 17]]); g.e('#140a2a', 12, 17, 4, 4);
    g.l(VOID[2], [[12, 14], [15, 16], [14, 19], [11, 19], [10, 17], [12, 16]]); spark(g, VOID[2], 3, 11); spark(g, VOID[2], 21, 11);
  },
  relic_ossan: g => {
    g.p(BONE[1], [[1, 6], [6, 11], [8, 2], [12, 9], [16, 2], [18, 11], [23, 6], [20, 20], [4, 20]]); g.p(BONE[0], [[13, 9], [16, 2], [18, 11], [23, 6], [20, 20], [13, 20]]); g.r(BONE[2], 4, 17, 16, 2);
    for (const [x, y] of [[1, 5], [8, 2], [16, 2], [23, 5]]) g.e(BONE[2], x, y, 1.5, 1.5);
    g.e(BONE[2], 12, 12, 4, 3); g.r('#1c1418', 10, 11, 2, 2); g.r('#1c1418', 13, 11, 2, 2); g.r(BONE[2], 11, 15, 3, 1);
  },
  relic_brina: g => {
    torso(g, FROST); for (const [x, y, ry] of [[4, 5, 4], [20, 5, 4], [12, 12, 6]]) gemstone(g, x, y, 2, ry, FROST);
    g.l('#ffffff', [[7, 20], [9, 16], [11, 20]]); g.l('#ffffff', [[13, 20], [15, 16], [17, 20]]); spark(g, '#ffffff', 3, 17); spark(g, '#ffffff', 21, 19);
  },
  relic_karg: g => {
    band(g, ['#4a1c14', '#8a3a2a', '#d0705a']); g.l(STEEL[1], [[15, 1], [15, 9], [12, 12], [8, 11], [7, 7]], 3); g.l(STEEL[2], [[14, 2], [14, 8]]);
    g.p(STEEL[2], [[4, 4], [10, 8], [5, 9]]); g.r(RUBY[1], 16, 15, 2, 3); g.r(RUBY[1], 8, 21, 2, 2);
  },
  relic_ignar: g => {
    band(g, GOLD); g.p(EMBER[0], [[12, 0], [16, 4], [19, 3], [18, 9], [15, 12], [9, 12], [6, 9], [5, 3], [8, 4]]); g.p(EMBER[1], [[12, 3], [15, 8], [14, 11], [10, 11], [9, 8]]); g.p(EMBER[2], [[12, 6], [13, 10], [11, 10]]);
  },
  relic_stormeye: g => {
    boot(g, ['#2a3458', '#59648a', '#8793b5'], ['#a87a08', '#ffd22a', '#fff4b0']);
    g.p(TOPAZ[2], [[13, 5], [7, 13], [11, 13], [8, 20], [17, 10], [13, 10], [16, 5]]); spark(g, TOPAZ[2], 20, 7); spark(g, TOPAZ[2], 2, 12);
  },
});

const UNIQUE_ART = { 'Il Primo Colpo': 'u_primo', 'Lingua di Cenere': 'u_cenere', 'Vento Muto': 'u_vento', 'Passi del Fuggiasco': 'u_passi',
  'Corona del Re Annegato': 'u_corona', 'Cuore di Fornace': 'u_fornace', 'Occhio della Guglia': 'u_occhio', 'Vincolo del Vuoto': 'u_vuoto' };
// in the hand the three unique weapons keep the shape of their base, in their own colour
for (const [key, base, color] of [['u_primo', 'sword2', '#ff6a20'], ['u_cenere', 'staff1', '#ff6a20'], ['u_vento', 'bow1', '#8fe8d8']]) {
  const art = WEAPON_ART[base];
  WEAPON_ART[key] = { px: art.px, py: art.py, make: () => tinted(art.make(), color, .5) };
}
