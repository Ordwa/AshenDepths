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

// flat on the floor, under everything that stands
function drawStairs(z) {
  const o = z.portal;
  if (!o || o.to !== 'next') return;
  const [x, y] = stairOrigin(o), [sx, sy] = scr(x, y), img = stairSprite(z.themeKey, z.theme);
  // the far corner of the opening is at pixel (34, 8) of the outlined sprite
  blit(img, sx - 34 * U + img.width * U / 2, sy - 8 * U + img.height * U);
}
function stairPosts(z, solids) {
  const o = z.portal, [x, y] = stairOrigin(o), S = STAIR.side, t = Math.floor(G.t * 4) % 2;
  for (const [px, py] of [[x + S + .25, y - .1], [x - .1, y + S + .25]]) solids.push({ d: px + py, f: () => { const [sx, sy] = scr(px, py); blitScenery(postSprite(z.themeKey, z.theme, t), sx, sy + 6, px + py); } });
  if (!(G.trans && G.trans.from)) { const [lx, ly] = scr(o.x, o.y); solids.push({ d: 1e9, f: () => say(o.label, lx, ly - 80, '#ffe2a8', '13px Georgia') }); }
}

// the hero cannot walk over the opening (but is never trapped by one appearing underfoot)
function intoStairs(e, x, y) {
  const o = G.zone.portal;
  if (e !== G.p || !o || o.to !== 'next' || G.trans) return false;
  const half = STAIR.side / 2 - .1, inside = (px, py) => Math.abs(px - o.x) < half && Math.abs(py - o.y) < half;
  return inside(x, y) && !inside(e.x, e.y);
}

// Walking down: to the open side, then step by step into the dark. Returns true while it lasts.
function stepStairWalk(tr) {
  const p = G.p, o = tr.gate;
  if (tr.t >= STAIR_WALK) return false;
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
