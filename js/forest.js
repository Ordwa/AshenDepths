'use strict';
// The first three floors of every game: a friendly wood, with its own gentle guardian. No relic.

THEMES.forest = { name: 'Bosco Antico', zones: ['Sentiero Muschioso', 'Radura delle Lanterne', 'Ceppaia Antica'], mobs: ['raider', 'raider', 'skitter', 'hound'],
  bg: ['#1d3a26', '#08120b'], floor: ['#2f4a27', '#36532c'], wall: ['#a98a5e', '#77593a', '#513c27'], deco: 'grass', mark: '#6f9a4a', air: { color: '#d8f08a', dy: 16, n: 22 } };
BOSSES.oldoak = { id: 'oldoak', tutorial: true, name: 'Il Vecchio Ceppo', theme: 'forest', shape: 'stump', elem: 'phys', hp: 360, dmg: 10, spd: 1.6, r: 1, h: 70, color: '#8a6438', moves: ['slam', 'ring'] };

BOSS_ART.stump = f => paint(60, 64, g => {
  const b = bossFrame(f, 1);
  // roots
  g.p('#4a3420', [[20, 44], [8, 62], [18, 60], [26, 50]]); g.p('#4a3420', [[40, 44], [52, 62], [42, 60], [34, 50]]); g.r('#4a3420', 26, 50, 8, 11);
  // trunk
  g.p('#7a5632', [[17, 52], [19, 22 + b], [41, 22 + b], [43, 52]]); g.p('#5a3e24', [[31, 22 + b], [41, 22 + b], [43, 52], [33, 52]]);
  for (const x of [22, 27, 36]) g.l('#4a3420', [[x, 26 + b], [x - 1, 36], [x, 48]]);
  // arms
  g.l('#6a4a2a', [[19, 30 + b], [9, 34 + b], [6, 46]], 5); g.l('#5a3e24', [[41, 30 + b], [51, 34 + b], [54, 46]], 5);
  for (const x of [6, 54]) { g.l('#8a6438', [[x, 46], [x - 3, 52]], 2); g.l('#8a6438', [[x, 46], [x + 3, 52]], 2); g.l('#8a6438', [[x, 46], [x, 53]], 2); }
  // face
  g.e('#2a1c10', 25, 33 + b, 3, 3); g.e('#2a1c10', 36, 33 + b, 3, 3); g.r(f % 2 ? '#d8f08a' : '#eaff9a', 25, 32 + b, 2, 2); g.r(f % 2 ? '#d8f08a' : '#eaff9a', 35, 32 + b, 2, 2);
  g.p('#2a1c10', [[24, 41 + b], [37, 41 + b], [34, 46 + b], [27, 46 + b]]); g.r('#c8a878', 27, 41 + b, 2, 2); g.r('#c8a878', 33, 41 + b, 2, 2);
  g.l('#4a3420', [[21, 28 + b], [28, 30 + b]], 2); g.l('#4a3420', [[40, 28 + b], [33, 30 + b]], 2);
  // crown of leaves
  for (const [x, y, rx] of [[18, 18, 10], [42, 18, 10], [30, 11, 13], [24, 20, 8], [37, 20, 8]]) { g.e('#3f7030', x, y + b, rx, rx * .7); g.e('#62a046', x - 2, y - 2 + b, rx * .55, rx * .35); }
  g.r('#f4b8d8', 16, 14 + b, 2, 2); g.r('#f4b8d8', 40, 10 + b, 2, 2); g.r('#ffd76a', 30, 5 + b, 2, 2);
});

const leafClump = (g, x, y, rx) => { g.e('#2f5c28', x, y, rx, rx * .75); g.e('#4c8238', x - 1, y - 1, rx * .75, rx * .5); g.e('#74ac52', x - 2, y - 2, rx * .35, rx * .25); };
KIT.forest = {
  back(g, h, v) {
    g.e('#2c4a24', 12, h - 7, 12, 7);
    const k = v % 4;
    if (k === 0) { g.r('#5a3e24', 10, h - 28, 4, 20); g.r('#7a5632', 10, h - 28, 2, 20); leafClump(g, 12, h - 34, 10); leafClump(g, 7, h - 27, 6); leafClump(g, 17, h - 28, 6); }
    else if (k === 1) { leafClump(g, 7, h - 13, 7); leafClump(g, 16, h - 15, 8); g.r('#ff7a6a', 15, h - 18, 2, 2); g.r('#ff7a6a', 8, h - 12, 2, 2); }
    else if (k === 2) { g.p('#2f5c28', [[3, h - 8], [12, h - 40], [21, h - 8]]); g.p('#3f7030', [[3, h - 8], [12, h - 40], [12, h - 8]]); g.p('#4c8238', [[6, h - 22], [12, h - 44], [18, h - 22]]); }
    else { leafClump(g, 12, h - 12, 9); g.r('#e8dcc0', 17, h - 11, 2, 5); g.e('#d8503a', 18, h - 12, 4, 2); g.r('#fff', 17, h - 13, 1, 1); }
  },
  front(g, h, v) {
    g.e('#2c4a24', 12, h - 5, 11, 4); leafClump(g, 8 + v % 3 * 3, h - 7, 6);
    if (v % 3 === 0) { g.r('#f4b8d8', 15, h - 10, 2, 2); g.r('#ffe27a', 6, h - 9, 2, 2); }
    if (v % 4 === 1) { g.e('#8d8a82', 17, h - 6, 4, 3); g.e('#b4b0a6', 16, h - 7, 2, 1); }
  },
  tall(g, h) { g.e('#2c4a24', 12, h - 7, 12, 7); g.r('#5a3e24', 9, h - 42, 7, 34); g.r('#7a5632', 9, h - 42, 3, 34); leafClump(g, 12, h - 50, 12); leafClump(g, 5, h - 40, 8); leafClump(g, 19, h - 42, 8); leafClump(g, 12, h - 60, 8); },
  floor(sx, sy, r) {
    if (r < .09) { for (const [dx, dy, c] of [[-8, -2, '#f4f0d0'], [2, 3, '#ffe27a'], [9, -3, '#f4b8d8']]) spot(c, sx + dx, sy + dy, 1); }
    else if (r < .17) { stroke('#6f9a4a', sx, sy, [[-7, -3], [-6, 3], [-3, -1]]); stroke('#6f9a4a', sx, sy, [[5, -1], [7, 4], [9, 0]]); }
    else if (r < .2) { ctx.fillStyle = 'rgba(150,120,80,.45)'; groundBlob(sx, sy, 18, 8); }
  },
};
STAIR_POSTS.forest = (g, t) => { g.r('#3a3940', 3, 2, 5, 9); g.r(t ? '#ffe27a' : '#ffc94a', 4, 4, 3, 5); g.r('#3a3940', 2, 1, 7, 2); g.e('#4c8238', 2, 12, 2, 2); };

SONGS.forest = { bpm: 104, lead: 'triangle', bass: '0 . 2 . 3 . 2 .', arp: '0 . 1 2 . 1 2 .', drums: 'k . h . k h . h',
  chords: 'G C G D Em C D G', tune: ['D5 - B4 D5 G5 - E5 D5', 'E5 - C5 E5 G5 - - E5', 'D5 - B4 - G4 A4 B4 D5', 'A4 - F#4 A4 D5 - - .', 'G5 - E5 G5 B5 - A5 G5', 'E5 - G5 - C6 B5 A5 -', 'A5 - F#5 D5 F#5 - A5 -', 'G5 - - D5 G5 - . .'] };
