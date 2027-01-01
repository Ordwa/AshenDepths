'use strict';
// The folk of every old tale, each with what it carries and what the Workbench makes of it.
// Plans, recipes and who comes next: PROGETTO.md. Same hand as the others (see CLAY in beasts.js).
{
  const { M, clay, N } = CLAY;
  const FOLK = {
    // the slime: still water that learned to walk, with the last thing it swallowed still inside
    slime: [32, 24, (g, q) => {
      // how wide and tall it stands, how far off the ground, how much its top leans forward
      const [W, H, up, lean] = q.wind ? [13, 9, 0, -2] : q.hit ? [10, 14, 2, 5] : [[10.4, 13, 0, 0], [12, 11, 0, 0], [9, 15, 2, 1], [9.6, 14, 4, 2], [12.4, 10, 0, 0]][q.run < 0 ? q.f : [1, 2, 3, 4][q.run]];
      const X = 15, B = 22 - up, T = ['#08292e', '#115052', '#1f8478', '#4cb896', '#9fe6bc', '#eafff0'], hot = q.wind || q.hit;
      // the outline, row by row: a sagging heap with a lopsided top and a foot that spreads
      const side = [], half = v => W * (v < .16 ? .34 + v * 1.9 : v < .5 ? .64 + (v - .16) * .75 : v < .82 ? .9 + (v - .5) * .2 : up ? .96 - (v - .82) * 1.3 : 1.02);
      for (let j = 0; j < H; j++) { const v = j / (H - 1), h = half(v), k = lean * (1 - v), jag = Math.round((N(j * 1.7, 3, 7) - .5) * 1.6); side.push([Math.round(X - h + k - (v < .3 ? 1 : 0) + jag * .5), Math.round(X + h + k - (v < .12 ? 2 : 0) - jag * .5)]); }
      const y0 = B - H;
      side.forEach(([a, b], j) => { for (let x = a; x <= b; x++) {
        const v = j / (H - 1), e = Math.min(x - a, b - x), top = j < 2, u = (x - a) / (b - a || 1);
        // dark at the skin, clear inside, and the light that came in from the left pools low on the right
        let t = e < 1 || j === H - 1 ? 1 : 2; if (e >= 2 && u > .5 && v > .55) t = 3; if (e >= 2 && u > .62 && v > .7 && v < .95) t = 4; if (u < .3 && v < .5 && e >= 1 || top && e >= 1) t = 3; if (u > .86 && v < .55) t = 1;
        g.px(T[t], x, y0 + j);
      } });
      // what it ate: a bone and a rusty nail, seen through the jelly
      const cy = y0 + Math.round(H * .74), cx = X - 5 + Math.round(lean * .2); g.line('#8fc4a4', [[cx, cy + 1], [cx + 4, cy - 1]]); g.px('#c4e4c4', cx - 1, cy); g.px('#c4e4c4', cx, cy + 2); g.px('#c4e4c4', cx + 5, cy - 2); g.px('#c4e4c4', cx + 5, cy);
      // a wet shine, and drips where it hangs
      const s = side[2][0] + 2; g.px(T[5], s, y0 + 2, 3, 1); g.px(T[5], s - 1, y0 + 3, 1, 2); g.px(T[4], s + 1, y0 + 3, 2, 1);
      if (up) for (const [x, l] of [[-5, 2], [1, 3], [5, 1]]) g.px(T[2], X + x, B, 1, l); else { g.px(T[2], side[H - 1][0] - 2, B - 1, 2, 1); g.px(T[2], side[H - 1][1] + 1, B - 1, 3, 1); }
      // two hollows for eyes, and a mouth when it has made up its mind
      const ey = y0 + Math.round(H * .36), ex = Math.min(X + 1 + Math.round(lean * .7), side[Math.round(H * .36)][1] - 9);
      for (const d of [0, 5]) { g.px('#04161a', ex + d, ey, 2, hot ? 2 : 3); g.glow(() => g.px('#f4fff4', ex + d + 1, ey)); }
      if (hot) { g.px('#04161a', ex - 1, ey - 1); g.px('#04161a', ex + 7, ey - 1); g.px('#04161a', ex + 1, ey + 3, 5, q.hit ? 3 : 2); g.px(T[3], ex + 2, ey + 3); g.px(T[3], ex + 4, ey + 3); } else g.px('#04161a', ex + 2, ey + 4, 3, 1);
    }],
  };
  for (const k in FOLK) { const [w, h, art] = FOLK[k]; MOB_SIZE[k] = [w, h]; MOB_ART[k] = art; }
}

Object.assign(ICONS, {
  slime: g => { // a handful of jelly, strings of it still falling
    g.p('#115052', [[2, 17], [4, 10], [8, 6], [12, 3], [16, 6], [20, 10], [22, 17], [19, 21], [5, 21]]); g.p('#1f8478', [[4, 16], [6, 11], [9, 8], [12, 5], [15, 8], [18, 12], [20, 17], [17, 19], [6, 19]]);
    g.p('#4cb896', [[11, 17], [17, 13], [19, 17], [16, 19], [10, 19]]); g.p('#4cb896', [[6, 13], [9, 9], [12, 6], [13, 8], [9, 12], [7, 16]]); g.r('#9fe6bc', 8, 10, 3, 2); g.r('#eafff0', 9, 8, 2, 2); g.r('#eafff0', 7, 12, 1, 2); g.r('#9fe6bc', 15, 16, 3, 1);
    g.r('#1f8478', 6, 21, 2, 2); g.r('#1f8478', 15, 21, 1, 2); g.r('#08292e', 13, 12, 2, 1); g.r('#08292e', 11, 15, 1, 1);
  },
  dense: g => { // the red flask, twice as thick, tied with cord and dripping jelly
    bottle(g, ['#5c0f2c', '#b3263f', '#f4788a']); g.p('#1f8478', [[8, 3], [16, 3], [17, 7], [15, 9], [14, 13], [13, 8], [11, 8], [10, 11], [9, 8], [7, 7]]); g.r('#4cb896', 9, 4, 3, 2); g.r('#eafff0', 9, 4, 1, 1); g.r('#d8b070', 8, 9, 8, 1); g.r('#8a5a30', 15, 10, 1, 3);
    g.r('#5c0f2c', 7, 18, 3, 2); g.r('#f4788a', 12, 17, 2, 1); g.r('#5c0f2c', 14, 19, 3, 1);
  },
});
Object.assign(SUPPLIES, {
  slime: raw('Muco', 'Trema anche quando la mano è ferma. Quello che ci cade dentro non si rovina più.'),
  // share: part of the whole life, never less than `life`
  dense: { name: 'Ampolla densa', icon: '', desc: '+35% della vita, almeno 80 HP · ricarica 12s', life: 80, share: .35, weight: 0, cd: 12, rarity: 'magic' },
});
for (const id of ['slime', 'dense']) SUPPLIES[id].icon = iconImg(id);
MOB_RESOURCE.slime = 'slime';
RECIPES.push(['dense', { slime: 3, life: 1 }]);
CREATURE_NOTES.slime = 'Acqua ferma che ha imparato a camminare. Dentro galleggia ancora la cena: un osso, e un chiodo.';
MOB_NOTES.slime = 'rimbalza addosso, ingoia di tutto';
DRINK_COLORS.dense = ['#b3263f', '#4cb896'];
