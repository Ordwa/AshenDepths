'use strict';
// The pockets, the cursor and the small marks of the menus, drawn pixel by pixel like the rest of the world and
// given to the stylesheet (menus.css). Buttons and pages are plain stone and light, written there.
// outline, shadow, low face, face, raised edge, light: the night of the splash page for what rests, the fire of its gate for what is chosen
function skinPiece(w, h, fn) {
  const c = document.createElement('canvas'), k = 4, g = c.getContext('2d'); c.width = w * k; c.height = h * k;
  const put = (x, y, v) => { if (v && x >= 0 && y >= 0 && x < w && y < h) { g.fillStyle = v; g.fillRect(x * k, y * k, k, k); } };
  fn(put); return `url(${c.toDataURL()})`;
}
// a pocket: sunken, with the colour of what it holds on its rim
function pocketSkin(rim, glow, deep) {
  return skinPiece(20, 20, put => { for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) {
    const dx = Math.min(x, 19 - x), dy = Math.min(y, 19 - y), d = Math.min(dx, dy); if (dx + dy < 1) continue;
    put(x, y, d === 0 || dx + dy === 1 ? '#120a06' : d === 1 ? (y > 10 && dy === 1 ? rim[1] : rim[0]) : y === 2 || x === 2 ? '#0c0705' : dx + dy < 7 ? deep : glow);
  } });
}
(function dress() {
  const css = document.documentElement.style, set = (k, v) => css.setProperty('--' + k, v);
  for (const [k, rim, glow, deep] of [['empty', ['#3a3038', '#2a2430'], '#15121a', '#100e14'], ['stock', ['#6f9050', '#3a5028'], '#161d13', '#10160e'], ['magic', ['#58d86c', '#2a8a3c'], '#14261a', '#0e1a12'],
    ['rare', ['#5fa4ff', '#2a5cb0'], '#141e34', '#0e1524'], ['epic', ['#bb7cff', '#6a38a8'], '#221636', '#180f26'], ['legendary', ['#ffd250', '#a87a18'], '#30260c', '#201908'],
      ['unique', ['#ff5f54', '#a82420'], '#321010', '#220a0a'], ['shut', ['#1e1a22', '#17141b'], '#0d0b10', '#0a090c']]) set('cell-' + k, pocketSkin(rim, glow, deep));
  set('cursor', skinPiece(9, 11, put => { for (let y = 0; y < 11; y++) { const n = y < 6 ? y : 10 - y; for (let x = 0; x <= n + 2 && x < 9; x++) put(x, y, x === 0 || x >= n + 1 || y === 0 || y === 10 ? '#1a0e08' : y < 5 ? '#fff0b0' : '#f0a030'); } }));
})();
Object.assign(ICONS, {
  floppy: g => { g.p('#131a2c', [[2, 2], [19, 2], [22, 5], [22, 22], [2, 22]]); g.p('#3f62a8', [[3, 3], [18, 3], [21, 6], [21, 21], [3, 21]]); g.r('#6f94d8', 3, 3, 15, 1); g.r('#6f94d8', 3, 3, 1, 18); g.r('#2a4478', 20, 7, 1, 14); g.r('#2a4478', 4, 20, 17, 1);
    g.r('#131a2c', 6, 3, 11, 7); g.r('#b9c4cc', 7, 3, 9, 6); g.r('#e8eef0', 7, 3, 9, 1); g.r('#2a3040', 12, 4, 3, 4);
    g.r('#131a2c', 5, 12, 14, 9); g.r('#f1e5c4', 6, 13, 12, 8); g.r('#c8362a', 6, 13, 12, 2); g.r('#8a7a5a', 8, 16, 8, 1); g.r('#8a7a5a', 8, 18, 6, 1); },
  strongbox: g => { g.r('#1a0e08', 2, 5, 20, 16); g.r('#7d5529', 3, 6, 18, 6); g.r('#a87a48', 3, 6, 18, 1); g.r('#5f3d20', 3, 13, 18, 7); g.r('#3a2412', 3, 16, 18, 1); g.r('#1a0e08', 3, 12, 18, 1);
        for (const x of [5, 17]) { g.r('#6b7a80', x, 6, 2, 14); g.r('#a4b4b6', x, 6, 1, 14); } g.r('#1a0e08', 10, 10, 5, 6); g.r('#e8b42c', 11, 11, 3, 4); g.r('#fff2b0', 11, 11, 1, 2);
        g.r('#1a0e08', 12, 13, 1, 2); },
});
for (const [name, up] of [['floppyOut', true], ['floppyIn', false]]) ICONS[name] = g => {
  ICONS.floppy(g); const y = up ? 9 : 22, d = up ? 1 : -1;
  g.p('#1a0e08', [[16, y - 2 * d], [23, y + 6 * d], [19, y + 6 * d], [19, y + 12 * d], [13, y + 12 * d], [13, y + 6 * d], [9, y + 6 * d]]);
  g.p(up ? '#7de88a' : '#ffd24a', [[16, y], [20, y + 5 * d], [18, y + 5 * d], [18, y + 11 * d], [14, y + 11 * d], [14, y + 5 * d], [12, y + 5 * d]]);
};
// the two little marks of a pocket, each with its dark rim
{
  const mark = (rows, tones) => skinPiece(rows[0].length, rows.length, put => rows.forEach((r, y) => [...r].forEach((c, x) => put(x, y, tones[c]))));
  const style = document.documentElement.style;
  style.setProperty('--mark-up', mark(['....#....', '...#o#...', '..#owo#..', '.#owggo#.', '#owgggdo#', '###ogd###', '..#ogd#..', '..#ogd#..', '..#####..'], { '#': '#08180c', o: '#f4ffe0', w: '#d8ff9a', g: '#8cf04a', d: '#4cb82c' }));
  style.setProperty('--mark-star', mark(['....#....', '...#w#...', '...#w#...', '.##wyw##.', '#wwyyyow#', '.##yyo##.', '...#y#...', '...#o#...', '....#....'], { '#': '#1a0c04', w: '#fffbe0', y: '#ffe04a', o: '#f0a020' }));
}
