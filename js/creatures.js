'use strict';
// Monsters, as pixel sprites. They all look right; the renderer mirrors them. Guardians: guardians.js.

// ---------- Shading helpers: a colour is always [dark, middle, light], the light comes from the left ----------
const ball = (g, [d, m, l], x, y, rx, ry = rx) => { g.e(d, x, y, rx, ry); g.e(m, x - rx * .1, y - ry * .14, rx * .86, ry * .84); g.e(l, x - rx * .38, y - ry * .42, rx * .34, ry * .28); };
const limb = (g, [d, m, l], pts, w) => { g.l(d, pts, w); const s = pts.map(([x, y]) => [x - .5, y - .5]); if (w > 2) g.l(m, s, w - 1.5); if (w > 3) g.l(l, pts.map(([x, y]) => [x - w / 2 + 1, y - w / 2 + 1]), 1); };
// draws turned by angle a round (x, y): P(u, v) is u along it and v to its right
const turnedAt = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a); return (u, v) => [x + c * u - s * v, y + s * u + c * v]; };

// what a creature is doing. Poses: 0-1 breathing, 2-5 walking, 6 about to strike, 7 striking
const poseOf = n => ({ f: n < 2 ? n : 0, step: n > 1 && n < 6 ? [1, 0, 2, 0][n - 2] : 0, run: n > 1 && n < 6 ? n - 2 : -1, wind: n === 6, hit: n === 7 });

const MOB_PAD = {}; // rows kept free above a picture, for a raised wing or hammer
const MOB_ART = {
  // a brigand: red bandana, bushy beard, one iron shoulder, a big axe
  raider: (g, q, back) => {
    const X = 3, Y = 2, b = q.f, o = { body: ['#5a2c1c', '#8f4a30', '#bd6c48'], legs: ['#2a201c', '#46362e', '#665044'], skin: ['#a8623e', '#d8966a', '#f0b88c'], trim: '#d9a441', step: q.step, back, skip: 1, still: 1 };
    const [hx, hy, a] = q.wind ? [X + 10, Y + 4, -2.5] : q.hit ? [X + 14, Y + 10, .35] : [X + 14, Y + 11 + b, -1.15];
    const axe = () => {
      const P = turnedAt(hx, hy, a);
      g.l('#5a3820', [P(-3, 0), P(8, 0)], 2); g.l('#8a5a30', [P(-3, 0), P(8, 0)]);
      g.p('#98a4b8', [P(5, 0), P(4, -5), P(7, -6), P(10, -5), P(9, 0)]); g.p('#e4eaf4', [P(4, -4), P(4, -6), P(10, -6), P(10, -4)]); g.p('#6a748a', [P(5, 1), P(5, 3), P(8, 3), P(8, 1)]);
    };
    if (back || q.wind) axe();
    folkLegs(g, X, Y, o); folkChest(g, X, Y, o); folkArms(g, X, Y, o);
    g.r('#8c9ab8', X - 1, Y + 7, 4, 2); g.r('#d8e2f4', X - 1, Y + 7, 2, 1); g.r('#4e5874', X + 2, Y + 8);
    folkHead(g, X, Y + b, o);
    const red = ['#7a1c20', '#b8342e', '#e06048'];
    g.r(red[1], X + 2, Y + b + 1, 8, 2); g.r(red[1], X + 3, Y + b, 6, 1); g.r(red[2], X + 3, Y + b + 1, 3, 1); g.r(red[0], X + 8, Y + b + 1, 2, 2); g.r(red[0], X, Y + b + 2, 2, 1); g.r(red[1], X - 1, Y + b + 3, 2, 2);
    if (back) { g.r(red[1], X + 2, Y + b + 1, 8, 4); g.r('#3a2018', X + 2, Y + b + 5, 8, 2); g.r(red[2], X + 5, Y + b + 4, 2, 3); }
    else { g.r('#4a2818', X + 2, Y + b + 6, 8, 2); g.r('#4a2818', X + 3, Y + b + 8, 6, 1); g.r('#6a3c24', X + 3, Y + b + 6, 3, 1); g.r('#8a4a34', X + 5, Y + b + 6, 2, 1); g.r('#3a2018', X + 4, Y + b + 3, 2, 1); g.r('#3a2018', X + 7, Y + b + 3, 2, 1); }
    if (!back && !q.wind) axe();
    limb(g, o.skin, [[X + 10, Y + 8], [hx, hy]], 2); g.r(o.skin[1], hx - 1, hy - 1, 2, 2); g.r(o.skin[2], hx - 1, hy - 1);
  },
  // a beetle with pincers; its legs scurry two by two
  skitter: (g, q) => {
    const b = q.f, up = q.wind ? 3 : 0, fw = q.hit ? 2 : 0, shell = ['#3c4a18', '#74902f', '#b4cc5c'], head = ['#4a2418', '#8a4a2c', '#c07a4c'], k = q.run < 0 ? 0 : q.run % 2;
    // jointed legs, knees high above the back
    for (let i = 0; i < 3; i++) { const x = 5 + i * 4 + fw, d = (i % 2 ? k : 1 - k) ? 1 : -1, lean = (i - 1) * 2; g.l('#6a3a24', [[x, 9], [x + lean - 1, 4 - (d > 0)], [x + lean * 2 - 1 + d, 13]]); }
    ball(g, shell, 7 + fw, 8 + b, 6, 4.5); g.l(shell[0], [[7 + fw, 4 + b], [8 + fw, 12 + b]]); g.r('#e4f49a', 3 + fw, 5 + b, 2, 1); for (const [x, y] of [[10, 6], [11, 9], [4, 9]]) g.r(shell[0], x + fw, y + b, 2, 1);
    for (let i = 0; i < 3; i++) { const x = 6 + i * 4 + fw, d = (i % 2 ? 1 - k : k) ? 1 : -1, lean = (i - 1) * 2; g.l('#a8603a', [[x + lean * .5, 11], [x + lean * 1.5 + d, 14]], 2); }
    ball(g, head, 15 + fw, 9 + b - up, 3, 3); g.r('#ffd23a', 15 + fw, 7 + b - up, 2, 2); g.r('#fff6c0', 15 + fw, 7 + b - up); g.r(EYE, 16 + fw, 8 + b - up); g.r('#ffd23a', 13 + fw, 7 + b - up);
    g.l('#6a3a24', [[14 + fw, 6 + b - up], [16 + fw, 3 + b - up], [18 + fw, 3 + b - up]]);
    const open = q.wind ? 3 : q.hit ? 0 : 1; // the pincers
    g.l('#e8dcc0', [[17 + fw, 9 + b - up], [19 + fw, 8 + b - up - open], [21 + fw, 9 + b - up - (open > 1)]], 2); g.l('#c8b48c', [[17 + fw, 11 + b - up], [19 + fw, 12 + b - up + open], [21 + fw, 11 + b - up + (open > 1)]], 2);
  },
  // bones under a torn hood, a bow as tall as its chest
  archer: (g, q, back) => {
    const X = 3, Y = 0, b = q.f, bone = ['#a89c7e', '#dcd2b4', '#f8f2dc'], rag = ['#3e2a3a', '#66465a', '#8a6478'];
    const leg = (x, up) => { g.r(bone[1], X + x, Y + 12, 1, 3 - up); g.r(bone[0], X + x + 1, Y + 12, 1, 3 - up); g.r(bone[2], X + x - 1, Y + 15 - up, 4, 1); };
    if (q.step === 1) { leg(2, 1); leg(8, 0); } else if (q.step === 2) { leg(8, 0); leg(3, 1); } else { leg(3, 0); leg(7, 0); }
    // quiver behind the shoulder
    const quiver = () => { g.p('#5a3820', [[X, Y + 6], [X + 3, Y + 5], [X + 5, Y + 11], [X + 2, Y + 12]]); g.r('#e06048', X, Y + 4); g.r('#e06048', X + 2, Y + 3); g.r('#f8f2dc', X + 1, Y + 5); };
    if (!back) quiver();
    g.r(bone[0], X + 5, Y + 7, 2, 5); for (let i = 0; i < 2; i++) { g.r(bone[1], X + 3, Y + 8 + i * 2, 6, 1); g.r(bone[2], X + 3, Y + 8 + i * 2, 2, 1); } g.r(bone[1], X + 3, Y + 11, 6, 1);
    g.p(rag[1], [[X + 1, Y + 6], [X + 11, Y + 6], [X + 10, Y + 9], [X + 7, Y + 8], [X + 5, Y + 9], [X + 2, Y + 8]]);
    if (back) quiver();
    // head
    g.r(rag[1], X + 1, Y + b + 1, 10, 6); g.r(rag[1], X + 3, Y + b, 6, 1); g.r(rag[2], X + 2, Y + b + 1, 4, 1); g.r(rag[0], X + 9, Y + b + 2, 2, 5);
    if (!back) { g.r(bone[1], X + 3, Y + b + 2, 7, 4); g.r(bone[2], X + 3, Y + b + 2, 3, 1); g.r(bone[1], X + 4, Y + b + 6, 5, 1); g.r(EYE, X + 4, Y + b + 3, 2, 2); g.r(EYE, X + 7, Y + b + 3, 2, 2); g.r('#ff7a30', X + 5, Y + b + 3); g.r('#ff7a30', X + 8, Y + b + 3); g.r(EYE, X + 5, Y + b + 6); g.r(EYE, X + 7, Y + b + 6); }
    else g.r(rag[0], X + 7, Y + b + 3, 3, 4);
    // the bow: drawn back when about to shoot
    const bx = X + 14, by = Y + 8, pull = q.wind ? 5 : q.hit ? -1 : 0;
    g.l('#5a3820', [[bx - 1, by - 7], [bx + 1, by - 4], [bx + 2, by], [bx + 1, by + 4], [bx - 1, by + 7]], 2); g.l('#a87040', [[bx - 1, by - 7], [bx + 1, by - 4], [bx + 1, by], [bx + 1, by + 4], [bx - 1, by + 7]]);
    g.l('#f4ecd8', [[bx - 1, by - 6], [bx - 1 - pull, by], [bx - 1, by + 6]]);
    if (q.wind) { g.l('#d8c292', [[bx - 1 - pull, by], [bx + 4, by]]); g.r('#e8eef8', bx + 4, by - 1, 1, 3); g.r('#ffffff', bx + 5, by); }
    g.l(bone[1], [[X + 10, Y + 8], [bx, by]]); g.r(bone[2], bx, by - 1, 2, 2); g.l(bone[0], [[X + 1, Y + 8], q.wind ? [bx - 2 - pull, by + 1] : [X + 1, Y + 11]]);
  },
  // a pointed hood with nothing inside but two eyes, and a flame in the hand
  cultist: (g, q, back) => {
    const X = 2, Y = 4, b = q.f, R = ['#43206a', '#7438a4', '#a566d4'], gold = '#e8c050', sw = q.step === 1 ? -1 : q.step === 2 ? 1 : 0;
    g.p(R[1], [[X + 3, Y + 7], [X + 9, Y + 7], [X + 11 + sw, Y + 16], [X + 1 + sw, Y + 16]]); g.p(R[0], [[X + 7, Y + 7], [X + 9, Y + 7], [X + 11 + sw, Y + 16], [X + 8 + sw, Y + 16]]); g.p(R[2], [[X + 3, Y + 7], [X + 5, Y + 7], [X + 3 + sw, Y + 15], [X + 1 + sw, Y + 15]]);
    for (let i = 0; i < 3; i++) g.r(R[0], X + 3 + i * 3 + sw, Y + 15);
    if (!back) { g.r(gold, X + 6, Y + 8, 1, 7); g.r(gold, X + 3, Y + 11, 6, 1); }
    // hood
    const y = Y + b;
    g.p(R[1], [[X + 1, y + 8], [X + 1, y + 4], [X + 4, y], [X + 7, y - 1], [X + 9, y + 1], [X + 11, y + 4], [X + 11, y + 8]]); g.p(R[2], [[X + 1, y + 7], [X + 1, y + 4], [X + 4, y], [X + 6, y], [X + 3, y + 4], [X + 3, y + 7]]); g.r(R[0], X + 9, y + 3, 2, 5);
    if (!back) { g.e('#120618', X + 6.5, y + 5, 3, 2.5); g.r('#ff6ad8', X + 5, y + 4, 1, 2); g.r('#ff6ad8', X + 8, y + 4, 1, 2); g.r('#ffd0f4', X + 5, y + 4); g.r('#ffd0f4', X + 8, y + 4); } else g.l(R[0], [[X + 7, y + 1], [X + 7, y + 7]]);
    // the hand with the flame
    const [hx, hy, big] = q.wind ? [X + 13, Y + 2, 2] : q.hit ? [X + 16, Y + 8, 1] : [X + 13, Y + 8 + b, 0];
    limb(g, R, [[X + 9, Y + 8], [hx, hy + 2]], 3); g.r('#c88a64', hx - 1, hy + 1, 2, 2);
    g.e('#ff7a28', hx + .5, hy - 2 - big, 2 + big * .6, 2.5 + big * .6); g.e('#ffd060', hx + .5, hy - 1.5 - big * .7, 1 + big * .5, 1.5 + big * .4); g.r('#fff8d8', hx, hy - 2); g.r('#ff7a28', hx + (q.f ? 1 : 0), hy - 6 - big * 2, 1, 2);
  },
  // all shoulders: a tiny head sunk between two fists like boulders
  brute: (g, q, back) => {
    const X = 15, b = q.f, S = ['#6a4634', '#a2714f', '#cf9a72'], cloth = ['#2e1e14', '#50362a', '#74523c'], Y = q.hit ? 2 : 0;
    const leg = (x, up) => { g.r(S[0], X + x, 20, 5, 5 - up); g.r(S[1], X + x, 20, 3, 5 - up); g.r(cloth[0], X + x - 1, 24 - up, 7, 2); g.r(cloth[2], X + x - 1, 24 - up, 3, 1); };
    if (q.step === 1) { leg(-7, 2); leg(2, 0); } else if (q.step === 2) { leg(2, 2); leg(-7, 0); } else { leg(-7, 0); leg(2, 0); }
    const fist = (pts, big) => { limb(g, S, pts, 5); const [x, y] = pts[pts.length - 1]; ball(g, S, x, y, big, big - .5); g.r(S[0], x - 1, y + 1, 1, 2); g.r(S[0], x + 1, y + 1, 1, 2); g.r('#8a8894', x - 3, y - 3, 7, 2); g.r('#c8c6d2', x - 3, y - 3, 3, 1); };
    const arms = q.wind ? [[[X - 8, 9], [X - 11, 4], [X - 8, 1]], [[X + 8, 9], [X + 11, 4], [X + 8, 1]]] : q.hit ? [[[X - 7, 11], [X - 7, 17], [X - 1, 21]], [[X + 8, 11], [X + 12, 15], [X + 9, 21]]] : [[[X - 9, 9], [X - 12, 14 + b], [X - 11, 19 + b - (q.step === 1 ? 2 : 0)]], [[X + 9, 9], [X + 12, 14 + b], [X + 11, 19 + b - (q.step === 2 ? 2 : 0)]]];
    if (q.wind || back) arms.forEach(a => fist(a, 4));
    ball(g, S, X, 13 + b + Y, 10, 8.5); ball(g, S, X - 7, 9 + b + Y, 4, 4); ball(g, S, X + 7, 9 + b + Y, 4, 4);
    if (!back) { g.l(S[0], [[X - 4, 14 + b + Y], [X, 15 + b + Y], [X + 5, 14 + b + Y]]); g.l('#e0b898', [[X + 2, 10 + b + Y], [X + 5, 13 + b + Y]]); g.r(S[0], X, 18 + b + Y); } else g.l(S[0], [[X, 9 + b + Y], [X, 18 + b + Y]]);
    g.p(cloth[1], [[X - 8, 19], [X + 8, 19], [X + 5, 24], [X, 22], [X - 5, 24]]); g.r(cloth[0], X + 3, 19, 5, 3); g.r('#d9a441', X - 1, 19, 3, 2); g.r('#3a2618', X - 9, 18, 18, 1);
    // head and horns
    const hy = 6 + b + Y + (q.hit ? 2 : 0);
    for (const d of [-1, 1]) g.p(d < 0 ? '#f0e6cc' : '#c0b494', [[X + d * 3, hy - 3], [X + d * 8, hy - 4], [X + d * 9, hy - 8], [X + d * 6, hy - 6], [X + d * 3, hy - 6]]);
    ball(g, S, X, hy, 5, 4.5);
    if (!back) { g.r(S[0], X - 4, hy - 2, 9, 1); g.r('#ffb02a', X - 3, hy - 1, 2, 1); g.r('#ffb02a', X + 2, hy - 1, 2, 1); g.r('#2a1410', X - 3, hy + 2, 7, q.wind || q.hit ? 2 : 1); g.r('#f4ecd8', X - 3, hy + 1, 1, 2); g.r('#f4ecd8', X + 3, hy + 1, 1, 2); }
    if (!q.wind && !back) arms.forEach(a => fist(a, 4));
  },
  // a sack of gas on two little feet; before it bursts it swells and glows
  bloat: (g, q) => {
    const b = q.f, sw = q.wind ? 2 : 0, S = q.wind ? ['#a8581c', '#e8a030', '#ffe27a'] : ['#566e20', '#94b43c', '#cfe668'], cx = 11, cy = 10 + b - sw * .5, k = q.run;
    const foot = (x, up) => { g.r('#3e4e1a', x, 17 - up, 4, 2); g.r('#6a8428', x, 17 - up, 2, 1); };
    foot(6, k === 0 ? 1 : 0); foot(12, k === 2 ? 1 : 0);
    ball(g, S, cx, cy, 8 + sw, 7.5 + sw - b * .5);
    g.e('#fbffd8', cx - 4, cy - 4 - sw * .5, 1.5, 1);
    for (const [x, y] of [[6, -2], [-6, 2], [3, -6], [5, 4]]) { ball(g, ['#8a4a10', '#f0b030', '#fff0a0'], cx + x, cy + y, 1.8, 1.6); }
    if (q.wind) { g.l(EYE, [[cx - 3, cy - 2], [cx - 1, cy - 1], [cx - 3, cy]]); g.l(EYE, [[cx + 4, cy - 2], [cx + 2, cy - 1], [cx + 4, cy]]); } else { g.r(EYE, cx - 2, cy - 2, 2, 3); g.r(EYE, cx + 2, cy - 2, 2, 3); g.r('#ffffff', cx - 2, cy - 2); g.r('#ffffff', cx + 2, cy - 2); }
    g.r('#2c3410', cx - 3, cy + 3, 7, q.wind ? 1 : 2); g.r('#f4ecd8', cx - 2, cy + 3); g.r('#f4ecd8', cx + 2, cy + 3);
  },
  // a wolf of frost and smoke
  hound: (g, q) => {
    const S = ['#39466a', '#62749e', '#98aad0'], dark = ['#232c46', '#3c4868', '#566488'], b = q.f, r = q.run, low = q.wind ? 2 : 0, fly = q.hit ? 1 : 0;
    const y = 8 + b * .5 + low - fly;
    const leg = (x, lean, tone, up = 0) => { g.l(tone[1], [[x, y + 2], [x + lean * .5, 12 - up], [x + lean, 15 - up]], 2); g.r(tone[2], x + lean, 15 - up, 3, 1); };
    const run = r < 0 ? null : [[3, -3], [1, -1], [-3, 3], [-1, 1]][r];
    const L = fly ? [-4, -5, 4, 5] : q.wind ? [2, 0, 2, 3] : run ? [run[0], run[1], run[1], run[0]] : [0, 0, 0, 0], up = run && (r === 1 || r === 3) ? 1 : 0;
    leg(6, L[1], dark, up); leg(15, L[3], dark, 0);
    // tail, body, ruff
    limb(g, S, [[4, y], [1, y - 3 - (b ? 1 : 0)], [0, y - 6]], 3); g.r('#c8d6f4', 0, y - 7, 1, 2);
    ball(g, S, 7, y, 4.5, 3.5); g.r(S[1], 6, y - 3, 9, 6); g.r(S[0], 7, y + 2, 9, 1); ball(g, S, 15, y - .5, 4.5, 4.5);
    for (let i = 0; i < 4; i++) { const x = 7 + i * 3; g.p('#dce8ff', [[x - 1, y - 3], [x - 1, y - 6 - (i % 2)], [x + 2, y - 3]]); }
    leg(4, L[0], S, 0); leg(13, L[2], S, up);
    // head: ears back, one burning eye, teeth
    const hx = 18 + fly * 2, hy = y - 4 + low * .5;
    g.p(S[0], [[hx - 1, hy - 2], [hx - 2, hy - 7], [hx + 2, hy - 3]]); ball(g, S, hx, hy, 3.5, 3); g.p(S[1], [[hx - 3, hy - 2], [hx - 4, hy - 6], [hx, hy - 3]]);
    g.r(S[1], hx + 2, hy - 1, 5, 3); g.r(S[2], hx + 2, hy - 1, 4, 1); g.r(EYE, hx + 6, hy - 1, 1, 2); g.r('#ffd23a', hx + 1, hy - 1, 2, 1);
    if (q.wind || q.hit) { g.r('#7a1c28', hx + 2, hy + 2, 4, 1); g.r(S[0], hx + 1, hy + 3, 5, 1); g.r('#fff', hx + 3, hy + 2); g.r('#fff', hx + 5, hy + 2); } else { g.r(S[0], hx + 1, hy + 2, 5, 1); g.r('#fff', hx + 5, hy + 2); }
  },
};
const MOB_SIZE = { raider: [28, 18], skitter: [26, 15], archer: [23, 16], cultist: [23, 20], brute: [31, 26], bloat: [23, 19], hound: [29, 16] };
const TWO_SIDED = { raider: 1, archer: 1, cultist: 1, brute: 1 }; // these show their back when they walk away

let mobSprite = (type, pose = 0, back = false) => sprite(`mob:${type}:${pose}:${back}`, () => WILD.aged(paint(...MOB_SIZE[type], g => MOB_ART[type](g, poseOf(pose), back)), { grain: .55, cool: .22 }));
// frames of a guardian: 0-3 breathing, 4-7 attacking, 8-11 walking
let bossSprite = (shape, f) => sprite(`boss:${shape}:${f}`, () => WILD.aged(BOSS_ART[shape](f % 4, { up: f > 3 && f < 8, step: f > 7 ? [1, 0, 2, 0][f - 8] : 0 }), { grain: .7, cool: .22 }));

// the picture of a monster or guardian at time t
function creatureImage(m, t, back) {
  const moving = m.hp === undefined ? false : stepping(m);
  if (m.rank === 'boss') return bossSprite(m.def.shape, Math.floor(t * (moving ? 6 : 4)) % 4 + (m.act || m.acting ? 4 : moving ? 8 : 0));
  if (hiding(m)) return prop('chest', false);
  // the blow lasts a moment after the wind-up ends
  if (m.wind > 0) m.struck = -1; else if (m.struck === -1) m.struck = G.t;
  const pose = m.wind > 0 ? 6 : m.lunge || (m.struck > 0 && G.t - m.struck < .22) ? 7 : moving ? 2 + Math.floor(t * (['skitter', 'hound', 'salamander', 'harpy', 'goblin', 'spider', 'imp', 'werewolf'].includes(m.type) ? 11 : 7)) % 4 : Math.floor(t * 2) % 2;
  return mobSprite(m.type, pose, back && !!TWO_SIDED[m.type]);
}

// Draws a monster or guardian with its feet on (sx, sy); returns its height in game units.
function drawCreature(m, sx, sy, t = G.t) {
  const c = Math.cos(m.face), s = Math.sin(m.face), left = c - s < 0, back = c + s < -.35; // as seen on screen
  let img = creatureImage(m, t + (m.id || 0) * .37, back);
  if (m.flash > 0) img = tinted(img, '#ffffff', .85);
  else if (m.freeze > 0) img = tinted(img, '#bfe9ff', .7);
  else img = afflicted(img, m);
  if (m.def.clear) ctx.globalAlpha = m.def.clear + Math.sin(t * 3) * .08;
  blit(img, sx, sy, { flip: left && !hiding(m), lift: 2 });
  ctx.globalAlpha = 1;
  if (suffering(m) === 'bolt') HURT.bolt(m, sx, sy, img.height * U * .8);
  return (img.height - (img.pad || 0) - 2) * U;
}
