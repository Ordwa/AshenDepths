'use strict';
// Things found along the way, in the hand of the rest of the world: old barrels, crates, a wheel, doors,
// and the veins, trees and heaps one works for resources. They sit in the ground, which creeps over their feet.
const THINGS_AT = (() => {
  const { N, rnd, pick, dith, board, rim, soil } = WILD;
  const TIMBER = ['#0c0d0e', '#1e1713', '#37261b', '#553a26', '#775434', '#a07a4c'], IRON = ['#0e1316', '#222a2e', '#3a464a', '#5b696b', '#8fa09c'], MOSS = ['#24432c', '#37602e', '#6a9444'];
  const ROW = (v, h) => 1 - Math.abs(v / h * 2 - 1);
  // the ground around the feet: a dithered shade under, and some of the soil over the lowest pixels
  function settle(img, key, { wide = 1, over = 2 } = {}) {
    const w = img.width + 12, h = img.height + 5, P = board(w, h), src = img.getContext('2d').getImageData(0, 0, img.width, img.height).data, a = (x, y) => x >= 0 && y >= 0 && x < img.width && y < img.height && src[(y * img.width + x) * 4 + 3] > 100;
    let x0 = 99, x1 = 0, low = 0; const foot = []; for (let x = 0; x < img.width; x++) { foot[x] = -1; for (let y = img.height - 1; y >= 0; y--) if (a(x, y)) { foot[x] = y; if (y > img.height - 14) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); } low = Math.max(low, y); break; } }
    const cx = (x0 + x1) / 2 + 6, rx = (x1 - x0) / 2 * wide + 5, cy = low - rx * .22, ry = rx * .42;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = Math.hypot((x - cx - 2) / rx, (y - cy) / ry); if (q < 1 && dith(x, y) > q * q * 1.15 - .15) P.set(x, y, '#05090c'); }
    const c = P.done(), g = c.getContext('2d'); g.drawImage(img, 6, 0);
    for (let x = 0; x < img.width; x++) { if (foot[x] < img.height - 16) continue; const up = Math.floor(rnd(x >> 1, 3, img.width) * (over + 1.6));
        for (let k = 0; k < up; k++) { g.fillStyle = key === 'camp' || key === 'forest' ? (k === up - 1 && up > 2 ? '#4c8a5c' : '#22504a') : soil(key, x * 3 + 7, k * 5 + 3);
          g.fillRect(x + 6, foot[x] - k, 1, 1); } }
    return c;
  }
  const wood = (x, y, v) => pick(TIMBER, v + (N(x * .9, y * 2.6, 4) - .5) * .42, x, y, .5), woodV = (x, y, v) => pick(TIMBER, v + (N(x * 2.6, y * .8, 4) - .5) * .42, x, y, .5);

  const THINGS = {
    // staves, two hoops eaten by rust, rain water inside
    barrel: (s = 0) => { const P = board(18, 26); for (let y = 4; y < 24; y++) { const w = 6 + Math.round(ROW(y - 3, 21) * 2.4);
        for (let i = -w; i <= w; i++) { const e = i / w, dy = Math.round(Math.sqrt(1 - e * e) * 2), Y = y + dy, hoop = (y > 7 && y < 10) || (y > 17 && y < 20), gap = (i + 20 + s) % 4 === 0;
          P.set(9 + i, Y, hoop ? pick(IRON, .55 - e * .4 + (y === 8 || y === 18 ? .2 : 0) - (rnd(i, y, s) > .8 ? .2 : 0), i, y) : gap ? TIMBER[1] : woodV(i + s * 9, y, .56 - e * .34)); } }
      for (let y = -2; y <= 2; y++) for (let x = -6; x <= 6; x++) if (Math.hypot(x / 6.4, y / 2.4) < 1) P.set(9 + x, 5 + y, Math.hypot(x / 4.6, y / 1.5) < 1 ? (y === 0 && x < 1 && x > -4 ? '#3f6a70' : '#10242a') : TIMBER[y < 0 ? 4 : 3]);
      for (let i = 0; i < 9; i++) P.set(3 + i, 22 + rnd(i, s) * 2, MOSS[i % 3]); if (s % 2) { P.rect('#0c0d0e', 11, 12, 2, 5); P.set(13, 13, TIMBER[5]); } return rim(P, '#070a0c').done(); },
    // boards nailed across, one of them stove in
    crate: () => { const P = board(28, 30); for (let u = 0; u < 12; u++) for (let v = 0; v < 13; v++) {
            const edge = u < 2 || u > 9 || v < 2 || v > 10, slat = v % 4 === 0, X = Math.abs(u - v * .85) < 1.3;
            P.set(2 + u, 13 + Math.floor(u / 2) + 12 - v, edge ? wood(u, v, .72) : X ? wood(u, v, .64) : slat ? TIMBER[1] : wood(u, v, .46));
            const hole = Math.hypot(u - 6, (v - 7) * 1.3) < 3.4 + N(u * 4, v * 4) * 1.5; P.set(14 + u, 18 - Math.floor(u / 2) + 12 - v,
            edge ? wood(u + 30, v, .42) : hole ? '#090a0b' : slat ? TIMBER[0] : wood(u + 30, v, .27)); }
      for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) { const x = 2 + a + b, y = 12 + Math.floor((a - b) / 2), edge = a < 2 || a > 9 || b < 2 || b > 9, c = edge ? wood(a * 2, b, .86) : b % 4 === 1 ? TIMBER[2] : wood(a, b * 2, .68); P.set(x, y, c); P.set(x, y + 1, c); }
      for (const [x, y] of [[4, 16], [12, 20], [4, 25], [12, 29], [24, 14]]) P.set(x, y, IRON[4]); for (let i = 0; i < 12; i++) { const x = 3 + rnd(i, 5) * 14; P.set(x, 11 + rnd(i, 6) * 4, MOSS[i % 3]); } return rim(P, '#070a0c').done(); },
    // on its side, the bottom kicked in
    fallen: () => { const P = board(28, 22); for (let x = 0; x < 19; x++) { const w = 7 + Math.round(ROW(x, 19) * 1.8);
            for (let i = -w; i <= w; i++) { const e = i / w, hoop = (x > 3 && x < 6) || (x > 13 && x < 16);
            P.set(3 + x, 11 + i + Math.floor(x / 5), hoop ? pick(IRON, .55 - e * .45, x, i) : (i + 20) % 4 === 0 ? TIMBER[1] : wood(x, i, .56 - e * .36)); } }
      for (let y = -7; y <= 7; y++) for (let x = -3; x <= 3; x++) if (Math.hypot(x / 3.4, y / 7.4) < 1) P.set(22 + x, 15 + y - 1,
          Math.hypot((x - .3) / 2.2, y / 5.6) < 1 ? (rnd(x, y >> 1, 4) > .8 ? TIMBER[2] : '#08090a') : TIMBER[4]);
        for (let i = 0; i < 12; i++) P.set(4 + i, 4 + rnd(i, 2) * 2 + (i >> 3), MOSS[i % 3]); return rim(P, '#070a0c').done(); },
    planks: () => { const P = board(38, 22), plank = (x, y, n, sl, v, s) => { for (let i = 0; i < n; i++) { const end = i < 2 ? rnd(i, s) * 2 : i > n - 3 ? rnd(i, s, 3) * 2 : 0;
            for (let j = Math.round(end); j < 4; j++) P.set(x + i, y + i * sl + j, j === 3 ? TIMBER[0] : wood(i, j + s * 5, v + (j ? 0 : .22))); }
            for (const k of [3, n - 5]) P.set(x + k, y + k * sl + 1, IRON[4]); }; plank(2, 5, 26, .42, .5, 1); plank(8, 14, 25, -.38, .42, 2); plank(10, 2, 24, .5, .62, 3); return P.done(); },
    // a fire gone out long ago: stones, two charred logs, grey dust
    ashes: () => { const P = board(34, 22); for (let y = 0; y < 22; y++) for (let x = 0; x < 34; x++) { const q = Math.hypot((x - 17) / 12, (y - 12) / 6) + (N(x * 2, y * 2, 2) - .5) * .5;
            if (q < .95) P.set(x, y, pick(['#0b0c0e', '#1a1c1f', '#34383b', '#5c6262'], N(x * 1.6, y * 3, 6) * .9 - q * .1, x, y)); }
      for (const [a, b, c, d] of [[9, 8, 24, 15], [25, 8, 11, 15]]) for (let k = 0; k <= 14; k++) { const x = a + (c - a) * k / 14, y = b + (d - b) * k / 14;
          for (let j = 0; j < 3; j++) P.set(x, y + j, j === 0 ? (rnd(k, a) > .6 ? '#7d8482' : '#3a3c3e') : j === 1 ? '#1a1614' : '#08090a'); } P.set(17, 11, '#b8401e'); P.set(18, 12, '#f07a26');
      for (let i = 0; i < 10; i++) { const t = i * .628, x = 17 + Math.cos(t) * 13, y = 12 + Math.sin(t) * 6.4;
          P.area([[x - 3, y + 1], [x - 2, y - 2], [x + 2, y - 2.5], [x + 3, y + 1], [x, y + 2]],
            (X, Y) => pick(['#131e22', '#22302f', '#3a4a4c', '#6c8a7e'], .62 - (Y - y) * .18 + (N(X * 3, Y * 3, i) - .5) * .5, X, Y), .6, i); } return rim(P, '#070a0c').done(); },
    // a cart wheel leaning in the grass, a piece of its rim gone
    wheel: () => { const P = board(26, 28), cx = 13, cy = 14; for (let y = 0; y < 28; y++) for (let x = 0; x < 26; x++) {
            const X = (x - cx) * 1.28 - (y - cy) * .16, Y = y - cy, r = Math.hypot(X, Y), t = Math.atan2(Y, X), s = ((t / .7854) % 1 + 1) % 1, lit = .6 - Y * .018 - X * .018;
            if (t > -1.1 && t < -.45 && r > 8) continue; if (r < 12.4 && r > 11.2) P.set(x, y, pick(IRON, lit - .05, x, y)); else if (r <= 11.2 && r > 8.4) P.set(x, y,
            Math.abs(s - .5) < .03 ? TIMBER[0] : wood(x, y, lit)); else if (r < 3.4) P.set(x, y, r < 1.4 ? '#08090a' : wood(x, y, lit + .1)); else if (r <= 8.4 && Math.min(s, 1 - s) * r < 1) {
            if (t > 1 && t < 1.9 && r > 5) continue; P.set(x, y, wood(x, y, lit + .05)); } }
      for (let i = 0; i < 9; i++) P.set(7 + i, 24 + rnd(i, 8) * 2, MOSS[i % 3]); return rim(P, '#070a0c').done(); },
  };
  const thing = (type, s = 0, key = 'forest') => sprite(`prop:${type}:${s}:${key}`, () => settle(THINGS[type](s), key));

  // ---------- what is worked for resources: the rock of the place, with what one wants showing in it ----------
  const vein = (P, o, spots, cols) => { for (const [x, y, r] of spots) for (let j = -r; j <= r; j++) for (let i = -r - 1; i <= r + 1; i++) {
          const q = Math.hypot(i / (r + 1), j / r) + (rnd(i + x, j + y, 3) - .5) * .7; if (q < .9 && P.has(o.c + x + i, o.base - y + j)) P.set(o.c + x + i, o.base - y + j,
          j < 0 && i < 1 ? cols[2] : q < .55 ? cols[1] : cols[0]); } };
  const mound = (P, c, b, w, h, pal, s) => { for (let x = -w; x <= w; x++) { const t = Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) * h + (N(x * 2.3, 2, s) - .5) * 4;
          for (let y = -3 * Math.sqrt(1 - (x / w) ** 2); y < t; y++) P.set(c + x, b - y, pick(pal, .18 + y / h * .45 - x / w * .16 + (N((c + x) * 1.8, y * 2, s) - .5) * .5, x, y)); } };
  const NODE = {
    forge: () => WILD.crag('vein-forge', 3, 44, 42, 27, BRICK_PAL, (P, o) => vein(P, o, [[-9, 10, 3], [3, 17, 3], [9, 8, 2], [-2, 6, 2], [-5, 20, 2]], ['#8a3c18', '#e07a30', '#ffc470'])),
    lava: () => WILD.crag('vein-lava', 5, 44, 40, 24, LAVA_PAL, (P, o) => vein(P, o, [[-8, 9, 3], [4, 15, 4], [10, 7, 2], [-2, 5, 2]], ['#8a6c10', '#d8b428', '#fff08a'])),
    storm: () => WILD.crag('vein-storm', 2, 44, 44, 29, STORM_PAL, (P, o) => { let x = o.c - 1;
            for (let y = o.base - 27; y < o.base - 3; y++) { x += rnd(y, 4) > .5 ? 1 : -1; x += y % 7 === 0 ? 2 * (rnd(y, 5) > .5 ? 1 : -1) : 0;
            if (P.has(x, y)) { P.set(x, y, '#fff6b0'); P.set(x + 1, y, '#e8c63c'); P.set(x - 1, y, '#3c4a6c'); } } }),
    void: () => WILD.crag('vein-void', 4, 46, 46, 15, VOID_PAL, (P, o) => { WILD.crystal(P, o.c - 8, o.base - 5, 17, 3, VIOLET, -.14); WILD.crystal(P, o.c + 9, o.base - 5, 15, 3, VIOLET, .16);
            WILD.crystal(P, o.c + 1, o.base - 4, 29, 4.4, VIOLET, .03); WILD.crystal(P, o.c - 3, o.base - 1, 9, 2, VIOLET, -.2); }),
    ice: () => WILD.crag('vein-ice', 1, 46, 44, 13, ICE_PAL, (P, o) => { WILD.crystal(P, o.c + 7, o.base - 4, 22, 5, CRYS, .1); WILD.crystal(P, o.c - 7, o.base - 4, 18, 4, CRYS, -.16); WILD.crystal(P, o.c, o.base - 2, 27, 5, CRYS, -.02); WILD.crystal(P, o.c + 12, o.base - 2, 9, 2.4, CRYS, .25); }),
    swamp: () => { const P = board(44, 40), cap = (x, y, r, h, s) => { for (let j = 0; j < h; j++) { const w = 2 + (j > h - 4 ? 1 : 0), b = x + Math.sin(j / h * 2 + s) * 1.4;
            for (let i = -w; i <= w; i++) P.set(b + i, y + j, pick(['#3c3a2a', '#6e6a4a', '#a8a070', '#d8d0a0'], .6 - i * .16 + (rnd(i, j, s) - .5) * .2, i, j)); }
        for (let j = -Math.round(r * .75); j <= r * .35; j++) for (let i = -r; i <= r; i++) { const q = j < 0 ? Math.hypot(i / r, j / (r * .78)) : Math.hypot(i / r, j / (r * .36));
            if (q + (N((x + i) * 2, (y + j) * 2, s) - .5) * .22 > .98) continue; const spot = N((x + i) * 1.7, (y + j) * 2.1, s + 4) > .68;
            P.set(x + i, y + j, j > r * .12 ? '#2a1830' : spot ? '#e8c8e0' : pick(['#2c1834', '#54305c', '#844a86', '#b87ab0'], .62 - j / r * .5 - i / r * .28 + (N(i * 2, j * 3, s) - .5) * .35,
                i, j)); } };
      mound(P, 22, 36, 17, 5, ['#10160f', '#1c2618', '#33421f', '#56702e'], 3); cap(31, 23, 7, 12, 1); cap(18, 13, 11, 22, 2); cap(8, 28, 5, 7, 3);
        for (let i = 0; i < 9; i++) for (let k = 0; k < 3 + rnd(i, 2) * 5; k++) P.set(5 + i * 4 + k * .4, 36 - k, k > 3 ? '#a8c452' : '#47652c'); return rim(P, '#0a100a').done(); },
    bones: () => { const P = board(46, 34); mound(P, 23, 30, 19, 13, BONE_PAL, 5);
          for (const [a, b] of [[[6, 26], [17, 19]], [[28, 27], [41, 22]], [[24, 15], [33, 9]], [[13, 28], [22, 25]]]) { bar(P, [a, b], ['#6e6248', '#c8ba94'], 1);
            bar(P, [[a[0], a[1] + 1], [b[0], b[1] + 1]], ['#6e6248', '#8e8060'], 1); P.rect('#e8dcb8', a[0] - 1, a[1] - 1, 2, 3); P.rect('#e8dcb8', b[0], b[1] - 1, 2, 3); } skullOn(P, 20, 17);
          skullOn(P, 31, 21); skullOn(P, 12, 23, 0); return rim(P, '#0c0a07').done(); },
    blood: () => { const P = board(46, 36); mound(P, 23, 32, 19, 11, GORE_PAL, 2); const M = ['#45404c', '#8a8490']; bar(P, [[7, 28], [20, 9]], M, 2);
          bar(P, [[40, 29], [26, 16]], ['#4a2a22', '#a0583c'], 2); bar(P, [[15, 30], [34, 24]], M, 2);
          for (let t = 0; t < 6.3; t += .12) { const x = 30 + Math.cos(t) * 6, y = 23 + Math.sin(t) * 5; if (t > 4.4 && t < 5.2) continue; P.rect('#6a3c2c', x, y, 2, 2); P.set(x, y, '#b87048');
            if (Math.floor(t * 2.6) % 2) P.set(30 + Math.cos(t) * 8, 23 + Math.sin(t) * 7, '#8a5038'); }
          P.area([[9, 30], [13, 18], [20, 21], [19, 31]], (x, y) => pick(['#2c1814', '#5c3226', '#94543a', '#c08058'], .7 - (x - 9) * .05 + (N(x * 2, y * 2) - .5) * .5, x, y), 1, 3);
          for (let i = 0; i < 7; i++) P.rect(i % 2 ? '#9a94a4' : '#45404c', 20 + i, 14 + i * 2, 2, 2); return rim(P, '#0c0608').done(); },
    // a tree like the others, but marked: a slice of bark gone
    forest: () => { const img = WILD.tree('ripe', 2, 88), c = makeCanvas(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0);
          const d = g.getImageData(0, 0, c.width, c.height).data, edge = y => { let a = -1, b = -1; for (let x = 24; x < 60; x++) if (d[(y * c.width + x) * 4 + 3]) { if (a < 0) a = x; b = x; }
            return [a, b]; };
      for (let y = 66; y < 74; y++) { const [a, b] = edge(y), q = 1 - Math.abs(y - 69.5) / 5; for (let x = a + 2; x < a + 2 + (b - a) * .6 * q; x++) { g.fillStyle = (x + y) % 5 === 0 ? '#8a6a42' : x < a + 4 ? '#e0c48c' : '#b8945c'; g.fillRect(x, y, 1, 1); } } return c; },
  };
  const node = key => sprite('prop:node:' + key, () => settle(NODE[key](), key, { over: 3 }));
  const LEFT = { forest: () => { const P = board(24, 16); for (let y = 0; y < 11; y++) for (let i = -7 - (y > 7 ? y - 7 : 0); i <= 7 + (y > 7 ? y - 7 : 0); i++) P.set(12 + i, 4 + y,
          pick(WILD.WOOD.bark, .55 - i * .05 + (N(i * 3, y * .6, 2) - .5) * .7, i, y)); for (let y = -3; y <= 3; y++) for (let x = -7; x <= 7; x++) { const q = Math.hypot(x / 7.4, y / 3.4);
          if (q < 1) P.set(12 + x, 4 + y, q > .84 ? '#4a3a26' : Math.floor(q * 5) % 2 ? '#a8854e' : '#d0ac70'); } return rim(P, '#070a0c').done(); } };
  const left = key => sprite('prop:left:' + key, () => { if (LEFT[key]) return settle(LEFT[key](), key); const P = board(34, 16), chip = NODES[key].chip;
          for (let i = 0; i < 9; i++) { const x = 5 + rnd(i, 1) * 24, y = 6 + rnd(i, 2) * 6, r = 1.5 + rnd(i, 3) * 2.5;
          P.area([[x - r, y + 1], [x - r * .4, y - r], [x + r, y - r * .5], [x + r, y + 1]], (X, Y) => Y < y - r * .4 ? chip : soil(key, X * 2, Y * 2), .5, i); } return rim(P, '#070a0c').done(); });

  // ---------- doors ----------
  const tone = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = s => Math.max(0, Math.min(255, Math.round((n >> s & 255) * k))); return '#' + [16, 8, 0].map(s => f(s).toString(16).padStart(2, '0')).join(''); };
  // one tile of it; `part` of `many` along the doorway, so that the whole is one picture
  const door = (key, theme, kind, part, many, open) => sprite(`prop:door:${key}:${kind}:${part}:${many}:${open}`, () => {
    const boss = kind === 'boss', tall = boss ? 44 : 33, top = boss ? 9 : 6, F = tall + top + 2, P = board(14, F + 8), L = many * 12, mid = L / 2,
        W = key === 'forest' ? ['#56686a', '#35464a', '#1d2b2e'] : theme.wall, wall = [tone(W[2], .5), tone(W[2], .9), tone(W[1], .7), tone(W[1], .92), tone(W[0], .85), tone(W[0], 1.15)];
    for (let i = 0; i < 12; i++) { const u = part * 12 + i, side = Math.min(u, L - 1 - u); for (let v = 0; v < tall + top; v++) {
      const put = c => P.set(1 + i, F + Math.floor(i / 2) - v, c), post = side < (boss ? 6 : 4), lintel = v >= tall;
      if (post || lintel) { // blocks of the place's own stone, chipped, with moss or frost where it settles
        const along = lintel && !post ? u : v, bl = Math.floor(along / 7), cut = along % 7 === 0 || (post && lintel && v === tall), ragged = v > tall + top - 3 - rnd(u >> 1, 7) * 2.5; if (ragged && v > tall + top - 2 - rnd(u >> 1, 7) * 3) continue;
        let q = .42 + rnd(bl, post ? 1 : 2, 31) * .22 + (N(u * 2.1, v * 2.1, 5) - .5) * .5 + (ragged ? .3 : 0) - (side === (boss ? 5 : 3) && !lintel ? .25 : 0) - (v < 4 ? .12 : 0); put(cut ? wall[0] : pick(wall, q, u, v)); continue; }
      if (open) { if (v >= tall - 1) put('#05070a'); continue; }
      const du = u - mid + .5;
      if (v === tall - 1 || side === (boss ? 6 : 4)) { put('#05070a'); continue; } // the shade of the frame
      if (!boss) {
        const plank = Math.floor((u + 1) / 5), gap = (u + 1) % 5 === 0, strap = (v > 5 && v < 9) || (v > 21 && v < 25);
        if (strap) put((u % 5 === 2 && (v === 7 || v === 23)) ? '#b8c4bc' : pick(IRON, .42 + (v === 8 || v === 24 ? .25 : v === 6 || v === 22 ? -.2 : 0) + (N(u * 2, v * 2, 7) - .5) * .5, u, v)); else if (gap) put(rnd(u, v >> 2, 5) > .85 ? '#05070a' : TIMBER[0]);
        else put(v < 4 && N(u * 2, v * 2, 9) > .5 - (4 - v) * .05 ? MOSS[(u + v) % 2] : woodV(u * 1.3, v, .42 + rnd(plank, 3) * .16 + ((u + 1) % 5 === 1 ? .14 : 0)));
        const ring = Math.hypot(du - 4, (v - 14) * 1.05); if (ring < 3.3 && ring > 1.9) put(du < 4 ? '#8fa09c' : '#3a464a'); if (Math.abs(du - 4) < 1 && v > 15 && v < 19) put('#5b696b');
      } else {
        // iron plates, a leaf each side, nailed, scratched from within; a skull where they meet
        const leaf = Math.abs(du), plate = v % 13 === 0 || leaf % 9 < 1, seam = leaf < 1; let c = pick(['#0a0c0f', '#181c21', '#2a3036', '#434c50', '#6a7674'], .4 + (N(u * 1.7, v * 1.3, 8) - .5) * .7 + (v % 13 === 12 ? .25 : 0) - v * .002, u, v);
        if (N(u * 1.3, v * .8, 12) > .66) c = pick(['#2a1410', '#54261a', '#86402a'], N(u * 3, v * 3), u, v); if (plate) c = '#0a0c0f'; if (leaf % 9 > 3.5 && leaf % 9 < 5 && v % 13 === 6) c = '#9aa6a0'; if (seam) c = rnd(v >> 1, 2) > .35 ? '#e8602a' : '#7a2418';
        const claw = [[-11, 31], [-8, 33], [-5, 32]].some(([a, b]) => Math.abs(du - a - (b - v) * .28) < .6 && v < b && v > b - 15); if (claw) c = '#05070a';
        const sx = Math.abs(du), sy = v - 23, skull = (Math.hypot(sx / 7, (sy - 2) / 6.5) < 1) || (sx < 4.6 && sy < 0 && sy > -8);
          if (skull) { const b = .66 - du * .05 + (N(u * 2.4, v * 2.4, 3) - .5) * .5; c = pick(['#1c1812', '#4a4232', '#857a5c', '#bcae88', '#e8dcb8'], b, u, v);
            if (Math.hypot((sx - 3.1) / 2, (sy - 1) / 2.2) < 1) c = Math.hypot(sx - 3, sy - 1) < 1.1 ? '#ffb648' : '#120806'; if (sx < 1 && sy < -1 && sy > -4) c = '#120806';
            if (sy < -4 && Math.floor(sx * 1) % 2 === 1) c = '#1c1812'; }
        const horn = sx > 5.5 && sx < 12 && Math.abs(sy - 5 - (sx - 6) ** 2 * .17) < 1.5 - (sx - 6) * .12; if (horn) c = sx < 8 ? '#857a5c' : '#d8caa0'; put(c);
      }
    } }
    if (boss && !open) for (let i = 0; i < 12; i += 4) for (let k = 0; k < 6 - (i % 8) / 4; k++) P.set(1 + i + (k < 3 ? 0 : 1), F + Math.floor(i / 2) - tall - top - k + 2, k > 3 ? '#9aa6a0' : '#3a464a'); // spikes
    const c = P.done(); c.foot = F; return c;
  });
  // a flight of worn steps going up, cut from the stone of the place; the picture is as large as stairs.js expects
  const up = (key, theme) => sprite('prop:up:' + key, () => {
    const P = board(54, 60), S = STAIR.side, d = S / UP_STEPS, W = key === 'forest' ? ['#6a7c78', '#3c4e50', '#1d2b2e'] : theme.wall, pal = [tone(W[2], .5), tone(W[2], .95), tone(W[1], .78), tone(W[1], 1), tone(W[0], .88), tone(W[0], 1.2)];
    const at = (u, v, h, c) => P.set(27 + (u - v) * 12, 31 + (u + v) * 6 - h, c), cold = ['ice'].includes(key), green = ['forest', 'swamp'].includes(key);
    for (let i = UP_STEPS - 1; i >= 0; i--) { const front = S - i * d, back = front - d, h = (i + 1) * UP_RISE, chip = u => N(u * 9, i * 5, 3) > .7 ? 1 : 0;
      for (let q = 0; q <= d * 24; q++) for (let k = 0; k <= h; k++) { const v = back + q / 24, j = Math.floor(k / 5), cut = k % 5 === 0 || Math.floor((v * 12 + (j % 2) * 4)) % 8 === 0;
          at(S, v, k, cut ? pal[0] : pick(pal, .26 + (N(v * 30, k * 2, 6) - .5) * .5 + (k > h - 2 ? .16 : 0), Math.floor(v * 12), k)); }
      for (let q = 0; q <= S * 24; q++) { const u = q / 24; for (let k = h - UP_RISE; k <= h; k++) { const cut = Math.floor(u * 12 + i * 5) % 11 === 0; at(u, front, k, k === h - UP_RISE || cut ? pal[0] : pick(pal, .4 + (N(u * 26, k * 3 + i * 9, 2) - .5) * .5, Math.floor(u * 12), k)); }
        for (let t = 0; t <= d * 24; t++) { const v = back + t / 24, edge = t > d * 24 - 2, x = Math.floor((u - v) * 12), y = Math.floor((u + v) * 6), n = N(x * 1.9, y * 3 - h, 4),
              grown = n > .66 && (u < .7 || t < 5); if (edge && chip(u)) continue; at(u, v, h,
              edge ? pal[5] : t < 2 ? pal[2] : grown && green ? MOSS[(x + y) & 1 ? 1 : 2] : grown && cold ? '#f4ffff' : Math.floor(u * 12 + i * 5) % 11 === 0 ? pal[2] : pick(pal,
                .62 - Math.abs(u - S / 2) * .08 + (n - .5) * .6, x, y)); } } }
    return rim(P, '#070a0c').done();
  });
  return { thing, node, left, door, up, settle, TIMBER, IRON };
})();
