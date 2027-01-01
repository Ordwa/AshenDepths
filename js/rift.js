'use strict';
// The way into the dungeon as the title picture shows it: a
// broken arch standing alone at the top of a few steps, and inside it a hole in space and time where
// a fire burns. The picture of it does not hold: it slips, splits in two colours, loses pieces.
// The mossy stones belong to the wood: every other camp has an arch of its own (GATES, below).
const GATES = {};
const RIFT = (() => {
  const { rnd, N, pick: tone, dith, board } = WILD, before = drawGate, FRAMES = 36, FPS = 12;
  const WOOD_FIRE = ['#1c0c2c', '#5a1a24', '#b8401e', '#f07a26', '#ffbc50', '#fff0b0'], CYAN = '#5ce8ff', PINK = '#ff3cb4', SPLIT = [CYAN, PINK], VOID = '#0c0618';
  // it holds for a while, then comes three jolts, none as long as the other
  const jolt = f => [0, 1, 2, 3, 14, 15, 25, 26, 27, 28].includes(f) ? 1 : [4, 13, 24].includes(f) ? .5 : .12;
  const frame = () => window.RIFT_FRAME ?? Math.floor(performance.now() / 1000 * FPS) % FRAMES;
  // x from -1 to 1 across the arch, q from 0 to 1 up it
  const heat = (x, q, f) => 1.1 - Math.hypot(x * .82, (q - .1) * 1.12) + (N(x * 9 + 40, q * 15 + f * 1.1, 31) - .5) * .5;
  const slip = (q, f) => { const st = jolt(f), band = Math.floor(q * 15 + rnd(f, 3) * 2); return rnd(band, f, 7) > 1 - .55 * st ? (rnd(band, f, 8) - .5) * 1.1 * st : 0; };
  function colour(x, q, f, X, Y, FIRE = WOOD_FIRE, [CYAN, PINK] = SPLIT) {
    const st = jolt(f), s = slip(q, f), a = x + s, piece = rnd(Math.floor((x + 1) * 5), Math.floor(q * 16), f + 90);
    if (piece > 1 - .055 * st - .004) return piece * 1000 % 1 > .6 ? CYAN : piece * 1000 % 1 > .25 ? PINK : VOID;
    const v = heat(a, q, f);
    if (st > .4) { const w = .1 + .12 * st; if (v < .62) { if (heat(a - w, q, f) > .62) return CYAN; if (heat(a + w, q, f) > .62) return PINK; } if (s && Y % 2 && rnd(Y, f, 12) > .4) return tone(FIRE, v * .6, X, Y); }
    if (v < .2) return rnd(X, Y, 61) > .965 && Math.sin(f / FRAMES * Math.PI * 4 + X * 3 + Y) > -.3 ? (rnd(Y, X, 62) > .5 ? '#d8b8ff' : '#8fdcff') : v < .08 + dith(X, Y) * .1 ? VOID : FIRE[0];
    return tone(FIRE, v, X, Y);
  }

  // ---------- In the camp ----------
  const W = 112, H = 132, OX = 26, OY = 98, C = 24, GW = 14.5, GH = 42, UP = 6, DEEP = 6;
  const round = (x, v) => { const q = v / GH; return q < .58 ? Math.abs(x) / GW : Math.hypot(x / GW, (q - .58) / .42); };
  // how wide and how high the stones still stand, course by course
  const ruin = (u, v) => { const x = Math.abs(u - C), row = Math.floor(v / 6), side = u < C ? 1 : 2; return x < 25 - rnd(row, side, 34) * 5 && v < 56 - rnd(Math.floor(u / 5), 5, 33) * 9 - (u > 36 ? 7 : 0) && v >= 0; };
  const stone = (u, v) => { const row = Math.floor(v / 6), bx = Math.floor((u + (row % 2) * 4) / 9), ix = (u + (row % 2) * 4) % 9, iy = v % 6, n = rnd(bx, row, 35); let c = n > .66 ? '#3a4a4c' : n > .3 ? '#2c3a3f' : '#22302f'; if (ix < 1 || iy < 1) c = '#131e22'; else if (iy > 4 || ix < 2) c = '#56686a'; else if (N(u * 2, v * 2, 8) > .66) c = '#1f2c2f'; return c; };
  const mossy = (u, v, a, stands) => { let c = stone(u + 20, v); const x = u - C;
    if (a < 1.3) c = a < 1.09 ? '#e07a34' : Math.floor(Math.atan2(v - GH * .5, x) * 5 + 20) % 2 ? '#4a5654' : '#3c484a';
    if (a < 1.5 && a > 1.09 && rnd(u, v, 36) > .5 + (a - 1.09) * 1.1) c = '#8e4a30';
    const m = N(u * 1.3, v * 1.6, 12); return m > .66 || !stands(u, v + 1) || !stands(u, v + 2) ? m > .78 ? '#7aa44c' : m > .5 ? '#4f7c3a' : '#37602e' : c; };
  const WOOD = { arch: round, stands: ruin, face: mossy, side: (w, v, top) => top ? (N(v * 2, w * 2, 3) > .45 ? '#4f7c3a' : '#56686a') : v % 6 < 1 || (w + Math.floor(v / 6) % 2 * 3) % 7 < 1 ? '#0c1519' : N(w * 2, v * 2, 5) > .55 ? '#1a282c' : '#142024', fire: WOOD_FIRE, split: SPLIT, step: ['#3a201c', '#8e3e24', '#d8682a', '#ffbc50'], under: ['#5a241a', '#2c1a1a', '#1c1216', '#6a2a1c'], rubble: ['#131e22', '#22302f', '#3a4a4c', '#56686a', '#37602e'],
    more(put) { for (let i = 0; i < 9; i++) { const u = 1 + Math.floor(rnd(i, 1, 71) * 46), n = 6 + rnd(i, 2, 71) * 15; let v = 57; while (v > 0 && !ruin(u, v)) v--; for (let k = 0; k < n; k++) if (round(u - C, v - k) > 1.08) put(u, v - k, 0, k % 3 ? '#2f5a34' : '#6a9444'); } } };
  const gate = (f, look) => sprite(`rift:gate:${look || 'wood'}:${f}`, () => {
    const S = look ? GATES[look] : WOOD, { arch, stands } = S, FIRE = S.fire, [CYAN, PINK] = S.split;
    const P = board(W, H), put = (u, v, w, c) => P.set(OX + u + w, OY + Math.floor(u / 2) - v - UP - Math.floor(w / 2), c);
    // the thickness of the wall, then its face
    for (let w = DEEP; w > 0; w--) for (let u = -6; u < 55; u++) for (let v = 0; v < 84; v++) if (stands(u, v) && arch(u - C, v) >= 1) { const c = S.side(w, v, !stands(u, v + 1), u); for (const k of [2, 1, 0]) if (k < 2 || stands(u, v - 2)) put(u, v - k, w, c); }
    for (let u = -6; u < 55; u++) for (let v = 0; v < 84; v++) { const x = u - C, a = arch(x, v); if (a < 1) put(u, v, 0, colour(x / GW, v / GH, f, u, v, FIRE, S.split)); else if (stands(u, v)) put(u, v, 0, S.face(u, v, a, stands)); }
    // on a jolt whole slices slip out past the stones
    if (jolt(f) === 1) for (let v = 2; v < GH; v++) { const s = slip(v / GH, f); if (Math.abs(s) < .25) continue; const d = s < 0 ? 1 : -1, n = 2 + Math.abs(s) * 9; for (let k = 1; k < n; k++) { const u = Math.round(C + d * (GW * (v / GH < .58 ? 1 : Math.sqrt(Math.max(0, 1 - ((v / GH - .58) / .42) ** 2))) + k)); if (rnd(k, v, f) > k / n * .7) put(u, v, 0, k > n * .6 ? (d > 0 ? CYAN : PINK) : tone(FIRE, .55, u, v)); } }
    S.more?.(put, P, f);
    // the steps: three, short, each wider than the one above, lit by what burns over them
    for (let i = 2; i >= 0; i--) { const half = GW + 3 + i * 3, high = UP - i * 2, from = i * 4, to = from + 4; for (let u = Math.round(C - half); u <= C + half; u++) { const near = 1 - Math.abs(u - C) / (half + 9);
      for (let q = from; q < to; q++) for (const k of [1, 0]) P.set(OX + u - q, OY + Math.floor(u / 2) + Math.floor(q / 2) - high + k, tone(S.step, near * (1 - i * .2) + (N(u * 2, q * 3, i) - .5) * .35, u - q, (u + q) >> 1)); // twice: the slant would leave holes
      const X = OX + u - to + 1, Y = OY + Math.floor(u / 2) + Math.floor((to - 1) / 2) - high; P.set(X, Y, near > .45 ? [FIRE[4], FIRE[3], FIRE[2]][i] : S.under[3]); for (let k = 1; k <= 2; k++) P.set(X, Y + k, k > 1 ? S.under[2] : near > .4 ? S.under[0] : S.under[1]); } }
    // what fell from the arch
    for (const [x, y, r, s] of [[14, 101, 6, 1], [9, 97, 4, 4], [80, 128, 6, 2], [90, 120, 5, 3]]) P.area(Array.from({ length: 7 }, (_, i) => [x + Math.cos(i * .9) * r * (.8 + rnd(i, s) * .4), y - r * .3 + Math.sin(i * .9) * r * .7]), (X, Y) => tone(S.rubble, .55 - (Y - y + r * .3) / r * .4 + (N(X * 2, Y * 2, s) - .5) * .6, X, Y), 1, s);
    return P.done();
  });
  const draw = o => {
    const look = lookAt(GATE); if (look && !API.others) return before(o); // the other camps wait for their own
    const S = look ? GATES[look] : WOOD;
    const f = frame(), st = jolt(f), [ax, ay] = scr(GATE.x, GATE.y), img = gate(f, look), entering = !!(G.trans && G.trans.from && G.trans.gate.to === 'entrance');
    glow(GATE.door, GATE.y + .9, 34, 5.4 * flicker(1), st === 1 && f % 2 ? '#c85cff' : S.fire[3], .3, 1); glow(GATE.door, GATE.y + 1.6, 0, 3 * flicker(2), S.fire[3], .18, .8);
    blitScenery(img, ax - OX * U + img.width * U / 2, ay - OY * U + img.height * U, GATE.x + GATE.y);
    embers(...scr(GATE.door, GATE.y), 12, 40, 190, [S.fire[4], S.fire[3], S.fire[2]]); if (st === 1) embers(...scr(GATE.door, GATE.y), 7, 70, 150, [...S.split, '#8a4cf0']);
    const [lx, ly] = scr(GATE.door, GATE.y); if (!entering) say(o.label, lx, ly - 176 - (S.tall || 0) * U, '#ffe2a8', '13px Georgia');
  };

  // ---------- In the title picture ----------
  const made = new WeakMap();
  function splash(g, art) {
    const f = frame(), all = made.get(art) || made.set(art, []).get(art);
    if (!all[f]) { // painted once, the first time it is its turn
      const c = makeCanvas(art.width, art.height), k = c.getContext('2d'), im = k.createImageData(c.width, c.height), px = new Uint32Array(im.data.buffer), ink = s => (255 << 24 | parseInt(s.slice(5, 7), 16) << 16 | parseInt(s.slice(3, 5), 16) << 8 | parseInt(s.slice(1, 3), 16)) >>> 0;
      for (const [x, y, a, q] of art.hole) px[y * c.width + x] = ink(colour(a, q, f, x, y));
      k.putImageData(im, 0, 0);
      if (jolt(f) === 1) { const [cx, fy, r] = art.fire, u = r / 46, base = fy + 16 * u; for (let y = 2; y < 46 * u; y++) { const q = y / 46 / u, s = slip(q, f); if (Math.abs(s) < .25) continue; const d = s < 0 ? 1 : -1, n = (2 + Math.abs(s) * 10) * u, edge = 20 * u * (q < .58 ? 1 : Math.sqrt(Math.max(0, 1 - ((q - .58) / .42) ** 2))); if (q < .3) continue; for (let i = 1; i < n; i++) if (rnd(i, y, f) > i / n * .7) { k.fillStyle = i > n * .6 ? (d > 0 ? CYAN : PINK) : tone(WOOD_FIRE, .55, i, y); k.fillRect(Math.round(cx + d * (edge + i)), Math.round(base - y), 1, 1); } } }
      all[f] = c;
    }
    g.drawImage(all[f], 0, 0);
  }
  const API = { gate, draw, splash, FRAMES, FPS, others: false, kit: { rnd, N, tone, round, GW, GH, C } };
  return API;
})();
drawGate = RIFT.draw;
