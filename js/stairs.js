'use strict';
// The way down to the next floor: a stairwell cut in the floor, dressed like its biome.

const STAIR = { side: 2, step: .4, drop: 2.6 }; // size and step depth in tiles, height of a step in art pixels
const STAIR_WALK = 1.3;

const shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

// Painted pixel by pixel: the ray of each pixel goes down the well until it meets a step or a side.
function stairSprite(key, theme) {
  return sprite('stairs|' + key, () => {
    const W = 66, H = 38, c = makeCanvas(W, H), { r } = pen(c.getContext('2d'));
    const S = STAIR.side, [top, mid, dark] = theme.wall, steps = Math.round(S / STAIR.step);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const a = (x + .5 - W / 2) / 12, b = (y + .5 - 7) / 6, u = (a + b) / 2, v = (b - a) / 2;
      if (u >= 0 && v >= 0 && u <= S && v <= S) {
        let color = '#05030a';
        for (let h = 0; h <= (steps + 1) * STAIR.drop; h++) {
          const uu = u - h / 12, vv = v - h / 12, fade = Math.max(.25, 1 - h / ((steps + 2) * STAIR.drop));
          if (uu < 0) { color = shade(dark, fade * .85); break; }
          if (vv < 0) { color = shade(dark, fade * .4); break; }
          const n = Math.min(steps - 1, Math.floor((S - vv) / STAIR.step)), depth = (n + 1) * STAIR.drop;
          if (h >= depth) {
            // a bright edge and a dark line behind it make each step stand out
            const at = (S - vv) - n * STAIR.step, light = Math.max(.2, 1 - n * .18);
            color = at < .14 ? shade(top, Math.min(1, light * 1.25)) : at > .28 ? shade(dark, light * .35) : shade(mid, light); break;
          }
        }
        r(color, x, y);
      } else if (u >= -.32 && v >= -.32 && u <= S + .32 && v <= S + .12) { // stone rim, open towards the front
        if (v > S) { r(shade(mid, .8), x, y); continue; }
        const along = u < 0 || u > S ? v : u, joint = ((along + 4) % .66) < .09;
        r(joint ? shade(dark, .8) : u < -.2 || v < -.2 ? top : mid, x, y);
      }
    }
    return outlined(c);
  });
}

// What stands at the two sides of the stairwell.
const STAIR_POSTS = {
  forge: (g, t) => { g.r('#4a4650', 1, 8, 9, 3); g.e('#ff7a1a', 5, 6 - t % 2, 3, 3); g.e('#ffd24a', 5, 7, 1, 2); },
  swamp: g => { g.e('#8a3f9c', 5, 6, 5, 3); g.e('#b463c6', 3, 5, 2, 1); g.r('#f0d8ff', 7, 5, 2, 1); g.r('#cfc6a0', 4, 9, 3, 3); },
  void: (g, t) => { shard(g, 5, 9 - t % 2, 9, 3, '#c9a8ff', '#7d52d8', '#f0e4ff'); },
  bones: g => { skull(g, 5, 5); },
  ice: g => { shard(g, 5, 11, 11, 3, '#cdf4ff', '#62b6e6', '#ffffff'); },
  blood: g => { skull(g, 5, 7); g.l('#d8d0b4', [[1, 5], [0, 1]]); g.l('#d8d0b4', [[9, 5], [10, 1]]); },
  lava: (g, t) => { g.e('#ff6a14', 5, 7, 4, 3); g.e('#ffd24a', 5, 8, 2, 1); g.r('#ffb12a', 3 + t * 2, 2 + t, 1, 2); },
  storm: (g, t) => { g.r('#4a4f66', 4, 2, 2, 10); g.r('#ffe95c', 4, 0, 2, 2); if (t) g.l('#fff7b0', [[5, 1], [1, 4], [3, 5]]); },
};
function postSprite(key, theme, t) {
  return sprite(`stairpost|${key}|${t}`, () => paint(11, 30, g => {
    const [top, mid, dark] = theme.wall;
    g.r(mid, 2, 14, 7, 14); g.r(top, 2, 14, 3, 14); g.r(dark, 7, 14, 2, 14);
    g.r(top, 1, 12, 9, 3); g.r(dark, 1, 27, 9, 2);
    STAIR_POSTS[key](g, t);
  }));
}

const stairOrigin = o => [o.x - STAIR.side / 2, o.y - STAIR.side / 2];

// the floor a guardian held gives way: there you jump
const holeHere = z => z.idx % BOSS_EVERY === BOSS_EVERY - 1;
function holeSprite(theme) {
  return sprite('hole|' + theme.wall[0], () => paint(60, 36, g => {
    const [top, mid, dark] = theme.wall;
    const ring = (k, dy) => Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2, j = 1 + (noise(i, 7) - .5) * .28; return [30 + Math.cos(a) * 27 * k * j, 18 + Math.sin(a) * 15 * k * j + dy]; });
    g.p(shade(dark, .8), ring(1, 0)); g.p(mid, ring(.9, 0)); g.p(shade(dark, .55), ring(.82, 1)); g.p('#140d12', ring(.7, 3)); g.p('#05030a', ring(.5, 4));
    for (let i = 0; i < 9; i++) { const a = i * .7 + .3; g.r(i % 2 ? top : mid, 30 + Math.cos(a) * 28, 18 + Math.sin(a) * 16, 3, 2); }
  }));
}
// flat on the floor, under everything that stands
function drawStairs(z) {
  const o = z.portal;
  if (!o || o.to !== 'next') return;
  if (holeHere(z)) { const [hx, hy] = scr(o.x, o.y); return blit(holeSprite(z.theme), hx, hy, { lift: 19 }); }
  const [x, y] = stairOrigin(o), [sx, sy] = scr(x, y), img = stairSprite(z.themeKey, z.theme);
  // the far corner of the opening is at pixel (34, 8) of the outlined sprite
  blit(img, sx - 34 * U + img.width * U / 2, sy - 8 * U + img.height * U);
}
function stairPosts(z, solids) {
  const o = z.portal, [x, y] = stairOrigin(o), S = STAIR.side, t = Math.floor(G.t * 4) % 2;
  for (const [px, py] of holeHere(z) ? [] : [[x + S + .25, y - .1], [x - .1, y + S + .25]]) solids.push({ d: px + py, f: () => { const [sx, sy] = scr(px, py); glow(px, py, 62, 2.4 * flicker(px), BIOME_GLOW[z.themeKey] || '#ffb04a', .24); blitScenery(postSprite(z.themeKey, z.theme, t), sx, sy + 6, px + py); } });
  if (!(G.trans && G.trans.from)) { const [lx, ly] = scr(o.x, o.y); solids.push({ d: 1e9, f: () => say(o.label, lx, ly - 80, '#ffe2a8', '13px Georgia') }); }
}

// the hero cannot walk over the opening (but is never trapped by one appearing underfoot)
function intoStairs(e, x, y) {
  const o = G.zone.portal;
  if (e !== G.p || G.trans) return false;
  const half = STAIR.side / 2 - .1;
  // neither over the opening going down, nor through the flight going up
  const z = G.zone, ups = [z.up, z.out].filter(Boolean);
  // the wagon and what is left of the camp are solid too
  if (ups.some(s => toCamp(z, s) && arrived(s) && onWagon(z, s, x, y) && !onWagon(z, s, e.x, e.y))) return true;
  if (campRemains(z).some(d => d.r && Math.hypot(x - d.x, y - d.y) < d.r + .15 && Math.hypot(e.x - d.x, e.y - d.y) >= d.r + .15)) return true;
  if (nodeBlocks(e, x, y)) return true;
  return [o && o.to === 'next' && o, ...ups.filter(s => !toCamp(z, s))].some(s => {
    const inside = (px, py) => Math.abs(px - s.x) < half && Math.abs(py - s.y) < half;
    return !!s && inside(x, y) && !inside(e.x, e.y);
  });
}

// Walking down: to the open side, then step by step into the dark. Returns true while it lasts.
function stepStairWalk(tr) {
  const p = G.p, o = tr.gate;
  if (tr.t >= STAIR_WALK) return false;
  if (holeHere(G.zone)) return stepHoleJump(tr);
  const top = { x: o.x, y: o.y + STAIR.side / 2 }, bottom = { x: o.x, y: o.y - .35 };
  const k = clamp(tr.t / .4, 0, 1), k2 = clamp((tr.t - .4) / (STAIR_WALK - .4), 0, 1);
  const x = tr.from.x + (top.x - tr.from.x) * k + (bottom.x - top.x) * k2;
  const y = tr.from.y + (top.y - tr.from.y) * k + (bottom.y - top.y) * k2;
  if (Math.hypot(x - p.x, y - p.y) > .001) p.face = Math.atan2(y - p.y, x - p.x);
  p.x = x; p.y = y;
  tr.sink = Math.floor(k2 * 6) * 6; // one step at a time, in game units
  tr.fade = 1 - clamp((k2 - .6) / .4, 0, 1);
  return true;
}

// a few steps to the edge, a hop, and down into the dark
function stepHoleJump(tr) {
  const p = G.p, o = tr.gate, edge = { x: o.x + .75, y: o.y + .75 };
  const k = clamp(tr.t / .45, 0, 1), k2 = clamp((tr.t - .45) / (STAIR_WALK - .45), 0, 1);
  const x = tr.from.x + (edge.x - tr.from.x) * k + (o.x - edge.x) * k2;
  const y = tr.from.y + (edge.y - tr.from.y) * k + (o.y - edge.y) * k2;
  if (Math.hypot(x - p.x, y - p.y) > .001) p.face = Math.atan2(y - p.y, x - p.x);
  p.x = x; p.y = y;
  tr.sink = -Math.sin(Math.PI * Math.min(1, k2 * 1.5)) * 34 + Math.max(0, k2 - .6) * 160;
  tr.fade = 1 - clamp((k2 - .75) / .25, 0, 1);
  return true;
}

// ---------- The way back up ----------
// A flight of steps rising from the floor, next to where you come in: to the floor above, or to camp.
const UP_STEPS = 5, UP_RISE = 5; // art pixels per step
const upStairsAt = start => ({ x: start.x - 2, y: start.y - 2, to: 'up' });

function upSprite(key, theme) {
  return sprite('upstairs|' + key, () => paint(52, 58, g => {
    const [top, mid, dark] = theme.wall, S = STAIR.side, d = S / UP_STEPS;
    const P = (u, v, h) => [26 + (u - v) * 12, 30 + (u + v) * 6 - h];
    for (let i = UP_STEPS - 1; i >= 0; i--) { // the highest and farthest first
      const front = S - i * d, back = front - d, h = (i + 1) * UP_RISE;
      g.p(shade(dark, .85), [P(S, back, 0), P(S, front, 0), P(S, front, h), P(S, back, h)]); // side
      g.p(mid, [P(0, front, 0), P(S, front, 0), P(S, front, h), P(0, front, h)]);             // riser
      g.p(top, [P(0, back, h), P(S, back, h), P(S, front, h), P(0, front, h)]);              // tread
      g.l(shade(dark, .7), [P(0, front, h - UP_RISE), P(S, front, h - UP_RISE)]);
    }
  }));
}
// ---------- The wagon back to camp ----------
const toCamp = (z, o) => !z.idx || !!o.camp;
// Drawn in the same isometry as the floor: P(u, v, h) is u tiles along the wagon, v across it, h art pixels up.
// The wagon heads towards +u; mirrored, it heads the other way down the screen.
const ISO = { cx: 24, cy: 42, w: 82, h: 80 };
const P = (u, v, h) => [ISO.cx + (u - v) * 12, ISO.cy + (u + v) * 6 - h];

// A side wheel, pixel by pixel: a circle standing in the u-h plane, so it leans with the wagon's side.
// Iron tyre, wooden rim, six spokes and a brass hub; `turn` rotates the spokes.
function wheel(g, u, v, r, turn) {
  const [cx, cy] = P(u, v, r).map(Math.round);
  const disc = (ox, oy, paint) => {
    for (let dx = -r; dx <= r; dx++) for (let dy = -r - 6; dy <= r + 6; dy++) {
      const a = dx, b = dx * .5 - dy, d = Math.hypot(a, b);
      if (d > r + .3) continue;
      const col = paint(a, b, d);
      if (col) g.r(col, cx + dx + ox, cy + dy + oy);
    }
  };
  disc(2, -1, (a, b, d) => d > r - 2.6 ? '#2a1a10' : null); // the far edge gives it thickness
  disc(0, 0, (a, b, d) => {
    if (d <= 1.2) return '#ffe2a0';
    if (d <= 2.7) return '#c8963c';
    if (d > r - 1) return '#2b2a33';                                       // tyre
    if (d > r - 2.8) return b > Math.abs(a) * .4 ? '#d9a864' : '#a8743c'; // rim, lit from above
    const step = Math.PI / 3, off = ((Math.atan2(b, a) - turn) % step + step) % step;
    return Math.sin(Math.min(off, step - off)) * d < .75 ? '#c8904e' : '#22150e';
  });
}

function wagonSprite(frame = 0) {
  const turn = Math.PI / 2 + frame * Math.PI / 9;
  return sprite('wagon|' + frame, () => paint(ISO.w, ISO.h, g => {
    const L = 2, W = 1.1, low = 10, rim = 20, N = 8;
    wheel(g, .3, -.08, 9, turn); wheel(g, 1.85, -.08, 7, turn);
    // the bed: the long side and the front board
    g.p('#8a5a30', [P(0, W, low), P(L, W, low), P(L, W, rim), P(0, W, rim)]);
    g.p('#6b4422', [P(L, 0, low), P(L, W, low), P(L, W, rim), P(L, 0, rim)]);
    g.l('#b9854a', [P(0, W, rim), P(L, W, rim), P(L, 0, rim)]);
    g.l('#3a2418', [P(0, W, 15), P(L, W, 15), P(L, 0, 15)]);
    for (const u of [.5, 1, 1.5]) g.l('#3a2418', [P(u, W, low), P(u, W, rim)]);
    // the canvas, strip by strip from the far side to the near one
    const arch = (u, i, k = 1) => { const a = Math.PI * i / N; return P(u, W / 2 - Math.cos(a) * W / 2 * k, rim + Math.sin(a) * 22 * k); };
    const tones = ['#b9a888', '#d8ccb0', '#efe6d0', '#fbf5e4', '#f4ecd8', '#e6dcc2', '#d3c6a8', '#bfb092'];
    for (let i = 0; i < N; i++) g.p(tones[i], [arch(.1, i), arch(1.9, i), arch(1.9, i + 1), arch(.1, i + 1)]);
    for (const u of [.1, .7, 1.3, 1.9]) g.l('#a8977a', Array.from({ length: N + 1 }, (_, i) => arch(u, i)));
    // the open mouth at the front
    g.p('#e6dcc2', Array.from({ length: N + 1 }, (_, i) => arch(1.9, i)));
    g.p('#2a1c14', Array.from({ length: N + 1 }, (_, i) => arch(1.9, i, .72)));
    g.l('#fbf5e4', Array.from({ length: N + 1 }, (_, i) => arch(1.9, i)));
    wheel(g, .3, W + .12, 9, turn); wheel(g, 1.85, W + .12, 7, turn);
  }));
}

// frame 0 stands; 1 and 2 are the two halves of the walk
function horseSprite(frame) {
  return sprite('horse|' + frame, () => paint(ISO.w, ISO.h, g => {
    const coat = '#8b5a34', dark = '#5d3a22', mane = '#2e1c12', hoof = '#1d130c';
    const step = frame === 1 ? .12 : frame === 2 ? -.12 : 0;
    const leg = (u, v, move, col) => { g.l(col, [P(u, v, 12), P(u + move, v, 1)], 2); const [x, y] = P(u + move, v, 1); g.r(hoof, x - 1, y, 3, 2); };
    g.l('#3a2418', [P(0, .55, 9), P(1.2, .55, 11)], 2); // the pole
    leg(.75, .3, -step, dark); leg(1.6, .3, step, dark);
    g.l(mane, [P(.6, .55, 19), P(.35, .55, 12), P(.4, .55, 7)], 2); // tail
    g.p(dark, [P(.65, .3, 11), P(1.7, .3, 11), P(1.7, .3, 20), P(.65, .3, 20)]);
    g.p(coat, [P(.65, .8, 11), P(1.7, .8, 11), P(1.75, .8, 19), P(1.2, .8, 18), P(.65, .8, 20)]);
    g.p('#a06c40', [P(.65, .3, 20), P(1.7, .3, 20), P(1.75, .8, 19), P(.65, .8, 20)]);
    g.p(coat, [P(1.7, .3, 12), P(1.7, .8, 12), P(1.75, .8, 19), P(1.7, .3, 20)]);
    leg(.75, .8, step, coat); leg(1.6, .8, -step, coat);
    g.p(coat, [P(1.45, .55, 18), P(1.8, .55, 15), P(2.2, .55, 27), P(1.9, .55, 30)]); // neck
    g.p(coat, [P(1.9, .55, 30), P(2.15, .55, 31), P(2.6, .55, 24), P(2.45, .55, 21), P(2.1, .55, 25)]); // head
    g.l(mane, [P(1.45, .55, 20), P(1.9, .55, 31)], 2);
    const [ex, ey] = P(1.95, .55, 31); g.r(dark, ex, ey - 2, 2, 3);
    const [ix, iy] = P(2.2, .55, 27); g.r(hoof, ix, iy, 1, 1);
    g.l('#e0b866', [P(1.55, .8, 19), P(1.55, .8, 11)]); // harness
  }));
}

// the driver: a little ghost holding the reins
function ghostSprite() {
  return sprite('wagon-ghost', () => paint(13, 14, g => {
    g.e('#e4f2ff', 6, 5, 5, 5); g.r('#e4f2ff', 1, 5, 11, 7);
    for (const x of [1, 5, 9]) g.r('#e4f2ff', x, 12, 3, 1);
    g.r('#b4cbe6', 10, 5, 2, 7); g.r('#ffffff', 3, 2, 2, 2);
    g.r('#1c2036', 5, 5, 1, 2); g.r('#1c2036', 9, 5, 1, 2); g.r('#1c2036', 7, 8);
    g.r('#ff9ab4', 3, 7, 2, 1); g.r('#ffffff', 11, 9, 2, 1); // the little hand
  }));
}
function drawDriver(x, y, hx, hy, dir, flip) {
  const [sx, sy] = scr(x + dir.x * 1.05, y + dir.y * 1.05), float = Math.round(Math.sin(G.t * 3)) * U;
  const seat = sy - 20 * U + float;
  blit(ghostSprite(), sx, seat, { flip, alpha: .92 });
  // the reins, from its hand to the horse's mouth
  const [mx, my] = scr(hx + dir.x * 1.15, hy + dir.y * 1.15);
  ctx.strokeStyle = '#2e1c12'; ctx.lineWidth = U;
  ctx.beginPath(); ctx.moveTo(sx + (flip ? -5 : 5) * U, seat - 5 * U); ctx.quadraticCurveTo((sx + mx) / 2, seat - 2 * U, mx, my - 25 * U); ctx.stroke();
}

// where the wagon heads: it comes in from the side of the screen with more open ground behind it
function heading(z, o) {
  if (!z.idx && inWood(0)) return { x: 1, y: 0 };
  const open = (dx, dy) => { let n = 0; while (n < 20 && z.map[Math.floor(o.y - dy * n) * z.w + Math.floor(o.x - dx * n)] === 1) n++; return n; };
  return open(1, 0) >= open(0, 1) ? { x: 1, y: 0 } : { x: 0, y: 1 };
}

// ---------- The arrival ----------
const ARRIVE = { wait: .9, drive: 3.8, from: 28 }; // seconds, seconds, tiles: from well beyond the edge
const LEAVE = { board: .8, drive: 2, to: 26, fade: .7 }; // climbing aboard, then off it goes
const WAGON_WALK = LEAVE.board + LEAVE.drive;
// how far the wagon has gone with the hero on it
const wagonGone = o => {
  const tr = G.trans;
  return tr && tr.gate === o && tr.aboard ? LEAVE.to * clamp((tr.t - LEAVE.board) / LEAVE.drive, 0, 1) ** 2 : 0;
};
const arrived = o => !o || o.born === undefined || G.t - o.born >= ARRIVE.wait + ARRIVE.drive;

// the pixel (ax, ay) of an iso sprite goes on the screen point of (x, y)
function blitIso(img, x, y, ax, ay, flip) {
  const [sx, sy] = scr(x, y), px = flip ? img.width - ax : ax;
  blitScenery(img, sx - px * U + img.width * U / 2, sy - ay * U + img.height * U, x + y, { flip });
}
function drawWagon(z, solids, o) {
  const t = o.born !== undefined ? G.t - o.born - ARRIVE.wait : ARRIVE.drive;
  if (t < 0) return;
  const k = clamp(t / ARRIVE.drive, 0, 1), gone = wagonGone(o), back = ARRIVE.from * (1 - k) ** 2 - gone, moving = k < 1 || gone > 0;
  const dir = heading(z, o), flip = !!dir.y;
  const x = o.x - dir.x * back, y = o.y - dir.y * back, hx = x + dir.x * 1.9, hy = y + dir.y * 1.9;
  const bump = moving && Math.floor(G.t * 10) % 2 ? .04 : 0;
  solids.push({ d: x + y, f: () => {
    for (const s of [-.6, .1, .8]) shadow(x + dir.x * s, y + dir.y * s, .7);
    if (moving) for (let i = 0; i < 6; i++) { // dust behind the wheels
      const age = (G.t * 2 + i / 6) % 1, [ax, ay] = scr(x - dir.x * (1 + age * 1.6), y - dir.y * (1 + age * 1.6));
      ctx.globalAlpha = .4 * (1 - age) * (gone ? 1 : 1 - k * k); ctx.fillStyle = '#bea57d'; pixelRound(ax + (i % 3 - 1) * 10, ay - age * 12, 4 + age * 9); ctx.fill();
    }
    ctx.globalAlpha = 1;
    blitIso(wagonSprite(moving ? Math.floor(G.t * 14) % 3 : 0), x - bump, y - bump, ISO.cx + 1 + (1 - .55) * 12, ISO.cy + 1 + 1.55 * 6, flip);
  } });
  solids.push({ d: hx + hy, f: () => {
    shadow(hx, hy, .5);
    // in the horse's sprite the middle of its body is at u = 1.2
    blitIso(horseSprite(moving ? 1 + Math.floor(G.t * 8) % 2 : 0), hx, hy, ISO.cx + 1 + (1.2 - .55) * 12, ISO.cy + 1 + 1.75 * 6, flip);
    drawDriver(x, y, hx, hy, dir, flip);
  } });
  if (!moving && !(G.trans && G.trans.from)) { const [lx, ly] = scr(o.x, o.y); solids.push({ d: 1e9, f: () => say('Torna al campo', lx, ly - 124, '#ffe2a8', '13px Georgia') }); }
}
// the parked wagon and horse cannot be walked through
function onWagon(z, o, x, y) {
  const dir = heading(z, o), along = (x - o.x) * dir.x + (y - o.y) * dir.y, across = Math.abs((x - o.x) * dir.y - (y - o.y) * dir.x);
  return along > -1 && along < 2.6 && across < .6;
}

// ---------- What is left of the old camp, where the wood begins ----------
function campRemains(z) {
  if (z.town || z.idx || !inWood(0)) return [];
  const w = upStairsAt(z.start), at = (type, dx, dy, r) => ({ type, x: w.x + dx, y: w.y + dy, r });
  return [at('barrel', 2.2, -1.5, .35), at('barrel', 2.9, -1.1, .35), at('crate', -1.9, 1.3, .4), at('barrel', -2.5, .5, .35),
    at('fallen', -1.2, 2.6, .35), at('planks', .4, 2.5, 0), at('planks', -2.2, -1.4, 0), at('ashes', .2, 3.9, .35), at('crate', 4, -.4, .4), at('wheel', -.4, -1.7, .3)];
}
const REMAINS = {
  barrel: () => paint(14, 19, g => {
    g.r('#8a5a30', 2, 3, 10, 14); g.r('#8a5a30', 1, 6, 12, 8); g.r('#b9854a', 3, 4, 3, 12); g.r('#5d3a22', 10, 4, 2, 12);
    g.r('#4a4650', 1, 6, 12, 2); g.r('#4a4650', 1, 13, 12, 2); g.e('#6b4422', 7, 3, 5, 2); g.e('#3a2418', 7, 3, 3, 1);
  }),
  crate: () => paint(22, 22, g => {
    g.p('#8a5a30', [[1, 6], [11, 11], [11, 21], [1, 16]]); g.p('#6b4422', [[11, 11], [21, 6], [21, 16], [11, 21]]);
    g.p('#b9854a', [[11, 1], [21, 6], [11, 11], [1, 6]]);
    g.l('#3a2418', [[1, 6], [11, 16], [11, 11]]); g.l('#3a2418', [[11, 16], [20, 7]]); g.l('#5d3a22', [[6, 4], [16, 9]]);
  }),
  fallen: () => paint(22, 16, g => { // a barrel on its side
    g.r('#8a5a30', 4, 3, 13, 11); g.r('#b9854a', 4, 4, 13, 3); g.r('#4a4650', 6, 3, 2, 11); g.r('#4a4650', 14, 3, 2, 11);
    g.e('#6b4422', 17, 8, 3, 5); g.e('#241610', 17, 8, 2, 3);
  }),
  planks: () => paint(30, 17, g => {
    for (const [col, pts] of [['#8a5a30', [[1, 4], [4, 2], [23, 12], [20, 14]]], ['#b9854a', [[8, 2], [11, 1], [28, 9], [25, 11]]], ['#6b4422', [[3, 13], [5, 15], [24, 5], [22, 3]]]]) g.p(col, pts);
    g.r('#3a2418', 6, 4, 1, 1); g.r('#3a2418', 20, 12, 1, 1); g.r('#3a2418', 22, 7, 1, 1);
  }),
  ashes: () => paint(24, 14, g => {
    g.e('#2a2630', 12, 7, 8, 4); g.e('#4a4650', 12, 7, 5, 2); g.l('#3a2418', [[7, 4], [16, 10]], 2); g.l('#241610', [[16, 4], [8, 10]], 2);
    for (const [x, y] of [[3, 7], [6, 11], [12, 12], [18, 11], [21, 7], [18, 3], [12, 2], [6, 3]]) { g.e('#7a7684', x, y, 2, 1); g.r('#a29db0', x - 1, y - 1, 2, 1); }
  }),
  wheel: () => paint(19, 19, g => {
    g.e('#3a2418', 9, 9, 9); g.e('#b9854a', 9, 9, 7); g.e('#241610', 9, 9, 5);
    g.l('#b9854a', [[3, 9], [15, 9]]); g.l('#b9854a', [[9, 3], [9, 15]]); g.l('#b9854a', [[5, 5], [13, 13]]); g.e('#3a2418', 9, 9, 2);
  }),
};
function drawRemains(z, solids) {
  for (const d of campRemains(z)) {
    if (!explored(z, d)) continue;
    const img = sprite('remains|' + d.type, REMAINS[d.type]), draw = () => {
      const [sx, sy] = scr(d.x, d.y);
      if (d.r) shadow(d.x, d.y, d.r);
      blitScenery(img, sx, sy, d.x + d.y, { lift: d.r ? 3 : 7 });
    };
    // flat things lie under whoever walks over them
    solids.push({ d: d.r ? d.x + d.y : d.x + d.y - 2, f: draw });
  }
}

// climbing aboard, out of sight under the canvas, and away down the road; only then the dark
function stepWagonWalk(tr) {
  const p = G.p, o = tr.gate;
  if (tr.t >= WAGON_WALK) return false;
  if (tr.t < LEAVE.board) {
    const k = clamp(tr.t / LEAVE.board, 0, 1);
    const x = tr.from.x + (o.x + .4 - tr.from.x) * k, y = tr.from.y + (o.y + .4 - tr.from.y) * k;
    if (Math.hypot(x - p.x, y - p.y) > .001) p.face = Math.atan2(y - p.y, x - p.x);
    p.x = x; p.y = y;
  } else if (!tr.aboard) { tr.aboard = true; sfx('step'); } // the hero stays put: the wagon leaves the screen
  tr.fade = 1 - clamp((tr.t - (WAGON_WALK - LEAVE.fade)) / LEAVE.fade, 0, 1);
  return true;
}

function drawUpStairs(z, solids, o) {
  if (toCamp(z, o)) return drawWagon(z, solids, o);
  const [x, y] = stairOrigin(o);
  solids.push({ d: o.x + o.y, f: () => {
    const [sx, sy] = scr(x, y), img = upSprite(z.themeKey, z.theme);
    blitScenery(img, sx - 27 * U + img.width * U / 2, sy - 31 * U + img.height * U, o.x + o.y);
  } });
  if (!(G.trans && G.trans.from)) { const [lx, ly] = scr(o.x, o.y); solids.push({ d: 1e9, f: () => say('Sali', lx, ly - 90, '#cdeeff', '13px Georgia') }); }
}
// going up: to the foot of the flight, then step by step upwards
function stepUpWalk(tr) {
  const p = G.p, o = tr.gate;
  if (tr.t >= STAIR_WALK) return false;
  const foot = { x: o.x, y: o.y + STAIR.side / 2 + .2 }, head = { x: o.x, y: o.y - .4 };
  const k = clamp(tr.t / .4, 0, 1), k2 = clamp((tr.t - .4) / (STAIR_WALK - .4), 0, 1);
  const x = tr.from.x + (foot.x - tr.from.x) * k + (head.x - foot.x) * k2;
  const y = tr.from.y + (foot.y - tr.from.y) * k + (head.y - foot.y) * k2;
  if (Math.hypot(x - p.x, y - p.y) > .001) p.face = Math.atan2(y - p.y, x - p.x);
  p.x = x; p.y = y;
  tr.sink = -Math.ceil(k2 * UP_STEPS) * UP_RISE * U; // one step at a time
  tr.fade = 1 - clamp((k2 - .65) / .35, 0, 1);
  return true;
}
