'use strict';
// Monsters and guardians as pixel sprites. All face right; the renderer mirrors them.

const creature = (rows, pal) => () => art(rows, pal);

// two frames each: the legs (or wings, or body) move
const MOB_ART = {
  raider: (() => {
    const pal = { h: '#5a2f24', H: '#7a4432', s: '#e8b48c', S: '#c08860', e: '#ffd060', C: '#b5654a', c: '#80402c', T: '#d9a441', P: '#3c2c28', B: '#241810', w: '#8a5a30', m: '#d8dee8', M: '#98a4b8' };
    const body = ['...............mm.', '.....hhhhh....mmmm', '....hhhhhhh...mmmM', '...hhHssssh...mMMw', '...hHsseses....w..', '...hhSsssss....w..', '....hhSSSs.....w..', '...CCCccCCC....w..', '..CCCCCCCCCs..sw..', '..sCCCCCCCcCssss..', '..s.TTTwTTT....w..', '....cCCCCCc....w..'];
    return [creature(body.concat(['....PP...PP.......', '....PP...PP.......', '...BBB...BBB......']), pal), creature(body.concat(['.....PP.PP........', '....PP...PP.......', '...BB.....BBB.....']), pal)];
  })(),
  skitter: (() => {
    const pal = { g: '#8a9a4a', G: '#b0c060', d: '#505c28', e: '#ff3b2a', f: '#e8dcc0', l: '#3d4320' };
    return [
      creature(['.l.........l..l.', 'l.l..gggg.l..l..', 'l..lgGGGGgl.l...', '...ggGdGGggggg..', '..gggGdGGgggeeg.', '.lgggddgggggegg.', 'l.lggggggglggff.', 'l...llgll..l.f..', 'l...l...l...l...'], pal),
      creature(['................', '.ll..gggg..ll...', 'l..lgGGGGgl..l..', 'l..ggGdGGggggg..', '..gggGdGGgggeeg.', '.lgggddgggggegg.', '.l.lgggggglggff.', '.l..l.gl.l..l.f.', '.l..l....l..l...'], pal),
    ];
  })(),
  archer: (() => {
    const pal = { w: '#e8e0c8', W: '#b8b098', O: '#ff6a30', k: '#3a2c20', b: '#9a6a30', s: '#ddd5c0' };
    const top = ['....wwwww........', '...wwwwwww.......', '...wkkwkkw....b..', '...wkOwkOw....sb.', '...wwwwwww....s.b', '....Wk.kW.....s.b', '......w.......s.b', '...wwwwwwwwwwwwwb', '..w.wWwwwW....s.b', '..w..wwww.....s.b', '..w.wWwwwW....sb.', '....wwwww.....b..'];
    return [creature(top.concat(['....w...w........', '...ww...ww.......', '...w.....w.......', '..www...www......']), pal), creature(top.concat(['.....w.w.........', '....ww.ww........', '....w...w........', '...www..www......']), pal)];
  })(),
  cultist: (() => {
    const pal = { R: '#8d4fb5', r: '#5a2c80', L: '#b074d8', k: '#180a20', e: '#ff5ad0', T: '#e8c050', o: '#ff9a3c', O: '#ffe7a0', s: '#e0b48c' };
    const top = ['.....LRR........', '....LRRRR.......', '...LRRRRRR......', '...RkkkkkR......', '..LRkekekR...oo.', '..RRkkkkkR..oOOo', '...RRkkkR...oOOo', '..LRRTTTRRr..oo.', '.LRRRTRTRRRss...', '.RRRRRTRRRrr....', '.sRRRRTRRRr.....', '..RRRRTRRRr.....', '..RRRRTRRrr.....'];
    return [creature(top.concat(['.RRRRRTRRRrr....', '.RrRRRTRRrRr....', '.r.rr.r.rr.r....']), pal), creature(top.concat(['.RRRRRTRRRrr....', 'RrRRRRTRRRrRr...', '..r.rr.r.rr.r...']), pal)];
  })(),
  brute: (() => {
    const pal = { s: '#a87a5c', S: '#7d5b46', d: '#54382a', L: '#c8987a', h: '#e8dcc0', H: '#b8aa88', e: '#ffb02a', P: '#4a3424', B: '#2a1c14', T: '#d9a441', k: '#2a1a10' };
    const top = ['......h............h....', '......hh..LsssL...hh....', '.......hHsssssssHhh.....', '........sssssssss.......', '........ssesssses.......', '........SssssssssS......', '.......SSSkhkkhkSS......', '....LLsssSSSSSSSsssLL...', '...LsssssssssssssssssL..', '..LsssSkssssssssssSsssL.', '..sssS.SkssssssssS.Ssss.', '..sssS.SSkssssssSS.Ssss.', '.LssS...SSkssssSS...SssL', '.sssS...TTTkTTTTT...Ssss', 'LsssS...SSSSkSSSS..SsssL', 'ssssS...PPPPPPPPP..Sssss', 'SssS....PPPPPPPPP...SssS'];
    return [creature(top.concat(['........PPPP.PPPP.......', '........PPP...PPP.......', '.......BBBB...BBBB......']), pal), creature(top.concat(['.......PPPP...PPPP......', '.......PPP.....PPP......', '......BBBB.....BBBB.....']), pal)];
  })(),
  bloat: (() => {
    const pal = { g: '#9fbf3f', G: '#c8e058', d: '#6a8428', W: '#f0ffc0', y: '#ffd23a', Y: '#a85a10', k: '#2a3008', f: '#4a5a20' };
    return [
      creature(['......GGGG......', '....GGGggggg....', '...GWWGgggyyg...', '..GWWgggggyYg...', '..GGgggggggggg..', '.GggkkgggkkggggY', '.gggkkgggkkgggg.', '.gyygggggggggyd.', '.gyYggkkkkkgydd.', '.ggggkgggggkddd.', '..ggggggyggggd..', '...dgggyYgggd...', '....ddddddd.....', '...ff.....ff....'], pal),
      creature(['................', '.....GGGGGG.....', '...GGGggggggg...', '..GWWGggggyyg...', '.GGWWgggggyYgg..', '.GggkkgggkkggggY', 'GgggkkgggkkggggY', 'ggyygggggggggydd', 'ggyYggkkkkkgyddd', '.ggggkgggggkddd.', '..ggggggyggggd..', '...dgggyYgggd...', '....ddddddd.....', '..ff.......ff...'], pal),
    ];
  })(),
  hound: (() => {
    const pal = { H: '#5f6f8f', h: '#8494bc', d: '#3c4862', z: '#d8e0f8', y: '#ffd23a', w: '#ffffff', k: '#20141c', r: '#c84040' };
    const top = ['...............h..h.', '..............hh.hh.', '..d...........hhhhh.', '..dd....z.z.z.hhyhh.', '...dd..hhhhhhhhhhhhk', '....dHHhhhhhhhhhhrr.', '....HHHHHHhhhhHwwww.', '...HHHHHHHHHHHH.....', '...HHddddddHHHH.....'];
    return [creature(top.concat(['...Hd.d....Hd.d.....', '..dd...d..dd...d....', '..d....d..d....d....', '.dd...dd.dd...dd....']), pal), creature(top.concat(['....Hdd.....Hdd.....', '.....dd......dd.....', '....d.d.....d.d.....', '...dd.dd...dd.dd....']), pal)];
  })(),
};

// ---------- Guardians: painted with shapes, four frames of breathing and flicker ----------
const bossFrame = (f, a) => [0, a, 0, -a][f];
const BOSS_ART = {
  hammer: f => paint(62, 66, g => {
    const b = bossFrame(f, 1);
    g.r('#3a2618', 20, 50, 9, 12); g.r('#3a2618', 34, 50, 9, 12); g.r('#1c120c', 17, 60, 13, 5); g.r('#1c120c', 33, 60, 13, 5);
    g.p('#c8602c', [[18, 52], [11, 25 + b], [51, 25 + b], [45, 52]]); g.p('#8a3c1c', [[32, 25 + b], [51, 25 + b], [45, 52], [32, 52]]);
    g.p('#5a3c28', [[22, 30 + b], [41, 30 + b], [43, 54], [20, 54]]); g.r('#3a2618', 20, 44, 23, 2);
    for (let y = 33; y < 52; y += 6) for (let x = 23; x < 41; x += 6) { g.r('#c8a050', x, y + b, 2, 2); g.r('#f0d880', x, y + b); }
    for (const x of [11, 51]) { g.e('#8890a0', x, 27 + b, 8, 6); g.e('#c8d0dc', x - 2, 25 + b, 3, 2); g.r('#e8c050', x - 1, 27 + b, 3, 3); }
    g.r('#c8602c', 5, 30 + b, 7, 15); g.r('#e0b48c', 3, 43 + b, 10, 8); g.r('#c8905c', 3, 49 + b, 10, 2); g.r('#c8602c', 49, 30 + b, 7, 13);
    g.e('#e0b48c', 31, 18 + b, 9, 8); g.p('#70767f', [[21, 15 + b], [24, 4 + b], [38, 4 + b], [41, 15 + b]]); g.r('#9aa2ae', 24, 6 + b, 14, 2); g.r('#e8c050', 30, 4 + b, 3, 10);
    g.r('#ff8a1a', 25, 17 + b, 4, 3); g.r('#ff8a1a', 34, 17 + b, 4, 3); g.r('#ffe27a', 26, 18 + b, 2, 1); g.r('#ffe27a', 35, 18 + b, 2, 1);
    g.p('#e0d4c0', [[24, 23 + b], [39, 23 + b], [35, 34 + b], [31, 40 + b], [28, 34 + b]]); g.l('#b8aa90', [[31, 26 + b], [31, 37 + b]]);
    g.r('#7a5030', 52, 17 + b, 3, 40); g.p('#80868f', [[44, 3 + b], [62, 3 + b], [62, 20 + b], [44, 20 + b]]); g.r('#c8d0dc', 44, 3 + b, 18, 3); g.r('#50565f', 44, 17 + b, 18, 3);
    g.e(f % 2 ? '#ff7a20' : '#ff9a30', 53, 11 + b, 5, 3); g.e('#ffd060', 53, 11 + b, 2, 1);
  }),
  worm: f => paint(60, 62, g => {
    const s = i => Math.round(Math.sin(f * Math.PI / 2 + i * .9) * (1 + i * .8));
    for (let i = 0; i < 5; i++) {
      const x = 30 + s(i), y = 52 - i * 8, r = 22 - i * 2.6;
      g.e('#6a8428', x, y + 2, r, 7); g.e('#8fae3c', x, y, r, 6.5); g.e('#b4d058', x - r * .35, y - 2, r * .4, 2);
      for (const d of [-1, 1]) { g.l('#4c6418', [[x + d * (r - 1), y], [x + d * (r + 5), y - 4]], 2); g.r('#e8dcc0', x + d * (r + 5), y - 5); }
    }
    const x = 30 + s(5), y = 13;
    g.e('#8fae3c', x, y, 13, 12); g.e('#b4d058', x - 5, y - 6, 4, 3); g.e('#3a0d14', x, y + 2, 9, 8); g.e('#8a2030', x, y + 3, 5, 4);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; g.l('#f4efe6', [[x + Math.cos(a) * 9, y + 2 + Math.sin(a) * 8], [x + Math.cos(a) * 5, y + 2 + Math.sin(a) * 4]], 2); }
    g.r('#ffd23a', x - 10, y - 5, 3, 3); g.r('#ffd23a', x + 8, y - 5, 3, 3);
    for (let i = 0; i < 4; i++) g.e('#d8ea70', 8 + i * 15 + s(i), 58 - (i + f) % 3, 3, 2);
  }),
  halo: f => paint(64, 66, g => {
    const b = bossFrame(f, 2) - 2;
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) g.p(['#b47cff', '#8a54e0', '#6436b0'][i], [[32 + d * 8, 30 + b + i * 6], [32 + d * (30 - i * 4), 6 + b + i * 11 + bossFrame(f, 2)], [32 + d * (17 - i * 2), 36 + b + i * 6]]);
    g.p('#9a5cff', [[16, 56 + b], [24, 24 + b], [40, 24 + b], [48, 56 + b], [40, 52 + b], [36, 62 + b], [32, 54 + b], [28, 62 + b], [24, 52 + b]]);
    g.p('#6a38c0', [[32, 24 + b], [40, 24 + b], [48, 56 + b], [40, 52 + b], [36, 62 + b], [32, 54 + b]]);
    g.l('#e7d4ff', [[32, 30 + b], [32, 50 + b]]); g.r('#e8c050', 27, 34 + b, 11, 2);
    g.e('#14081f', 32, 17 + b, 8, 9); g.e('#c9a5ff', 32, 17 + b, 3, 3); g.r('#ffffff', 31, 16 + b, 2, 2);
    g.p('#9a5cff', [[22, 18 + b], [26, 7 + b], [32, 5 + b], [38, 7 + b], [42, 18 + b], [38, 11 + b], [32, 9 + b], [26, 11 + b]]);
    for (let x = -12; x <= 12; x++) { const y = Math.round(Math.sqrt(1 - x * x / 145) * 3); g.r('#f2e8ff', 32 + x, 2 + b - y + 3); g.r('#c9a5ff', 32 + x, 2 + b + y + 1); }
  }),
  crown: f => paint(56, 70, g => {
    const b = bossFrame(f, 1);
    g.p('#5a1626', [[6, 66], [15, 24 + b], [40, 24 + b], [50 + bossFrame(f, 2), 66], [38, 60], [28, 66], [18, 60]]); g.p('#3c0c18', [[6, 66], [15, 24 + b], [18, 60]]);
    const bone = '#ded6bd', shade = '#a89f84';
    g.l(bone, [[22, 46], [19, 65]], 3); g.l(bone, [[32, 46], [36, 65]], 3); g.r(shade, 15, 64, 7, 3); g.r(shade, 34, 64, 7, 3);
    g.r(bone, 25, 24 + b, 4, 24); for (let i = 0; i < 4; i++) g.l(i % 2 ? shade : bone, [[16 + i, 27 + i * 5 + b], [27, 31 + i * 5 + b], [38 - i, 27 + i * 5 + b]], 2);
    g.p(bone, [[19, 46], [35, 46], [31, 51], [23, 51]]);
    for (const x of [13, 41]) { g.e(bone, x, 26 + b, 6, 5); g.r(shade, x - 3, 29 + b, 7, 2); }
    g.l(bone, [[11, 30 + b], [7, 44 + b]], 3); g.l(bone, [[43, 30 + b], [49, 38 + b]], 3);
    g.e(bone, 27, 17 + b, 9, 8); g.r(bone, 22, 22 + b, 11, 5); for (let x = 23; x < 32; x += 2) g.r('#3a2c20', x, 25 + b, 1, 2);
    g.e('#140a05', 23, 17 + b, 2.5, 2.5); g.e('#140a05', 31, 17 + b, 2.5, 2.5); g.r(f % 2 ? '#59ff9a' : '#b0ffd0', 22, 16 + b, 2, 2); g.r(f % 2 ? '#59ff9a' : '#b0ffd0', 30, 16 + b, 2, 2);
    g.p('#f2c94c', [[18, 11 + b], [17, 0 + b], [22, 6 + b], [27, 0 + b], [32, 6 + b], [37, 0 + b], [36, 11 + b]]); g.r('#e0364a', 26, 6 + b, 3, 3); g.r('#3f9fe0', 20, 8 + b, 2, 2); g.r('#3f9fe0', 33, 8 + b, 2, 2);
    g.r('#c9a45c', 49, 14 + b, 3, 52); g.e('#59ff9a', 50, 11 + b, 4, 4); g.r('#e8fff0', 49, 9 + b, 2, 2);
  }),
  spikes: f => paint(64, 62, g => {
    const k = bossFrame(f, 2);
    for (let i = 0; i < 3; i++) for (const d of [-1, 1]) { g.l('#bfe9ff', [[32 + d * 8, 36], [32 + d * (20 + i * 5), 20 + i * 8 + d * k], [32 + d * (27 + i * 3), 58 - i * 3]], 2); g.r('#ffffff', 32 + d * (20 + i * 5) - 1, 19 + i * 8 + d * k, 2, 2); }
    g.p('#8fdcff', [[14, 60], [26, 24], [38, 24], [50, 60]]); g.p('#5c9cc8', [[32, 24], [38, 24], [50, 60], [32, 60]]);
    for (let i = 0; i < 6; i++) g.p('#e8f8ff', [[14 + i * 6, 60], [17 + i * 6, 46 + (i % 2) * 4], [20 + i * 6, 60]]);
    g.e('#d5efff', 32, 18, 8, 9); g.p('#5c94b8', [[24, 14], [18, 34], [26, 22]]); g.p('#5c94b8', [[40, 14], [46, 34], [38, 22]]);
    g.r('#2a6cff', 27, 17, 3, 3); g.r('#2a6cff', 35, 17, 3, 3); g.r('#ffffff', 27, 17); g.r('#ffffff', 35, 17); g.r('#4a88b0', 30, 23, 5, 1);
    for (let i = -2; i <= 2; i++) g.p('#f2fbff', [[29 + i * 5, 11], [32 + i * 6, Math.abs(i) * 3], [35 + i * 5, 11]]);
  }),
  horns: f => paint(68, 62, g => {
    const b = bossFrame(f, 1);
    g.r('#4a1d18', 20, 48, 10, 10); g.r('#4a1d18', 37, 48, 10, 10); g.r('#1c0c08', 17, 56, 14, 5); g.r('#1c0c08', 36, 56, 14, 5);
    g.e('#b33a3a', 33, 36 + b, 21, 16); g.e('#8a2824', 40, 40 + b, 13, 11);
    g.p('#d8cbb8', [[21, 27 + b], [45, 27 + b], [48, 54], [18, 54]]); g.r('#a8987c', 18, 51, 30, 3);
    g.e('#8a1410', 27, 40 + b, 4, 4); g.e('#8a1410', 39, 46 + b, 5, 4); g.e('#8a1410', 33, 32 + b, 2, 2); g.r('#8a1410', 39, 49 + b, 2, 6);
    g.r('#b33a3a', 8, 28 + b, 9, 18); g.e('#d85a50', 12, 46 + b, 6, 5); g.r('#b33a3a', 49, 28 + b, 9, 14);
    g.e('#b33a3a', 33, 18 + b, 10, 9); g.r('#d85a50', 27, 11 + b, 12, 2);
    for (const d of [-1, 1]) g.p('#f0e6d0', [[33 + d * 7, 13 + b], [33 + d * 24, 8 + b], [33 + d * 27, 0], [33 + d * 17, 5 + b], [33 + d * 8, 19 + b]]);
    g.r('#ffd23a', 27, 17 + b, 4, 3); g.r('#ffd23a', 36, 17 + b, 4, 3); g.r('#3a0d08', 28, 23 + b, 11, 3); g.r('#f4efe6', 29, 22 + b, 2, 3); g.r('#f4efe6', 36, 22 + b, 2, 3);
    const s = bossFrame(f, 2);
    g.l('#3a2416', [[56, 44 + b], [58 + s, 16 + b]], 3); g.p('#c3c9d2', [[52 + s, 12 + b], [66 + s, 6 + b], [68 + s, 30 + b], [53 + s, 28 + b]]); g.r('#eef2f8', 64 + s, 9 + b, 2, 19); g.e('#8a1410', 61 + s, 22 + b, 2, 3);
  }),
  flame: f => paint(58, 64, g => {
    const k = [0, 3, -2, 2][f], m = [2, -2, 3, -1][f];
    g.p('#b32d12', [[4, 62], [8, 30 + m], [18, 46], [15, 14 + k], [26, 36], [30, 10 + m], [36, 34], [44, 16 - k], [42, 46], [52, 28 - m], [54, 62]]);
    g.p('#e0551a', [[10, 62], [14, 40 + k], [22, 50], [22, 22 - m], [29, 30], [31, 3 + k], [37, 28], [38, 20 + m], [42, 48], [46, 42 - k], [48, 62]]);
    g.p('#ff8a2a', [[16, 62], [20, 44 + m], [26, 48], [29, 16 + k], [34, 44], [38, 34 - m], [42, 62]]);
    g.p('#ffe07a', [[23, 62], [29, 36 - k], [36, 62]]);
    g.e('#3a1205', 29, 46, 9, 7); g.r('#fff2a0', 23, 43, 4, 3); g.r('#fff2a0', 32, 43, 4, 3); g.l('#ffb12a', [[24, 50], [27, 48], [31, 51], [35, 49]]);
    for (let i = 0; i < 4; i++) { const a = f * .4 + i * 1.57; g.e('#3a2018', 29 + Math.cos(a) * 25, 34 + Math.sin(a) * 9, 3.5, 3); g.r('#ff7a1a', 28 + Math.cos(a) * 25, 33 + Math.sin(a) * 9, 2, 2); }
  }),
  eye: f => paint(58, 60, g => {
    const b = bossFrame(f, 2);
    for (let i = 0; i < 5; i++) { const x = 11 + i * 9; g.l(i % 2 ? '#a9c4ff' : '#ffe95c', [[x, 34 + b], [x + ((f + i) % 3 - 1) * 4, 44 + b], [x + ((f + i * 2) % 3 - 1) * 5, 58]], 2); }
    g.e('#ffe95c', 29, 24 + b, 18, 17); g.e('#d0b830', 33, 28 + b, 12, 11); g.e('#fffdf0', 29, 24 + b, 14, 11); g.e('#3f6cff', 29, 24 + b, 7, 7); g.e('#0a0a20', 29, 24 + b, 3, 6); g.r('#ffffff', 25, 20 + b, 3, 3);
    g.p('#59648a', [[10, 20 + b], [20, 7 + b], [38, 7 + b], [48, 20 + b], [38, 14 + b], [20, 14 + b]]); g.l('#8793b5', [[20, 7 + b], [38, 7 + b]], 2);
    g.l('#8793b5', [[2, 30 + b], [14, 40 + b], [44, 40 + b], [56, 30 + b]], 2);
    for (let i = 0; i < 6; i++) { const a = f * .5 + i * 1.05; g.r('#fff6b0', 29 + Math.cos(a) * 26, 24 + b + Math.sin(a) * 12, 2, 2); }
  }),
};

const bossSprite = (shape, f) => sprite(`boss:${shape}:${f}`, () => BOSS_ART[shape](f));
const mobSprite = (type, f) => sprite(`mob:${type}:${f}`, () => MOB_ART[type][f]());
// the picture of a monster or guardian at time t
const creatureImage = (m, t) => m.rank === 'boss' ? bossSprite(m.def.shape, Math.floor(t * 4) % 4) : mobSprite(m.type, Math.floor(t * (m.aggro ? 6 : 2.5)) % 2);

// Draws a monster or guardian with its feet on (sx, sy); returns its height in game units.
function drawCreature(m, sx, sy, t = G.t) {
  let img = creatureImage(m, t + (m.id || 0) * .37);
  if (m.flash > 0) img = tinted(img, '#ffffff', .85);
  else if (m.freeze > 0) img = tinted(img, '#bfe9ff', .7);
  const left = Math.cos(m.face) - Math.sin(m.face) < 0; // looks left or right on screen
  // a monster about to strike rears up
  const rear = m.wind > 0 && m.rank !== 'boss' ? -1 : 0;
  blit(img, sx, sy, { flip: left, lift: 2 + rear });
  return (img.height - 2) * U;
}
