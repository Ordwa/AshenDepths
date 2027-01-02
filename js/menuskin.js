'use strict';
// The buttons and frames of the menus, drawn pixel by pixel like the rest of the world and given to the
// stylesheet (menus.css) as borders in nine pieces: corners stay whole, sides and middle stretch.
// outline, shadow, low face, face, raised edge, light: the night of the splash page for what rests, the fire of its gate for what is chosen
const SKIN_PALS = {
  wood: ['#0e0908', '#24150f', '#33201a', '#442c22', '#5e3f2e', '#8c6546'],
  lit: ['#1a0a05', '#6e2715', '#93391a', '#b9521f', '#e07c2c', '#ffd27a'],
  dark: ['#080809', '#15100f', '#1d1715', '#26201c', '#352c26', '#4d4238'],
  paper: ['#3a2410', '#b2935c', '#d6bf8a', '#e6d4a4', '#f1e5c4', '#fff6dc'],
  paperlit: ['#5a2c08', '#d09a46', '#f3dc9a', '#fbebb8', '#fff6d4', '#ffffff'],
};
function skinPiece(w, h, fn) {
  const c = document.createElement('canvas'), k = 4, g = c.getContext('2d'); c.width = w * k; c.height = h * k;
  const put = (x, y, v) => { if (v && x >= 0 && y >= 0 && x < w && y < h) { g.fillStyle = v; g.fillRect(x * k, y * k, k, k); } };
  fn(put); return `url(${c.toDataURL()})`;
}
const fleck9 = (x, y, s) => { const n = Math.sin(x * 12.9898 + y * 78.233 + s * 37.7) * 43758.5453; return n - Math.floor(n); };
// A plate of wood in relief, iron on its corners. The middle rows and columns are stretched to the size of the
// button, so nothing may vary along them: whatever is drawn there turns into stripes.
const IRON = { wood: ['#15181c', '#3c464c', '#6b7a80', '#a4b4b6'], lit: ['#2a1408', '#9a6a22', '#e0a83a', '#fff0a8'], dark: ['#0c0e10', '#242a2e', '#3c464c', '#5a686e'] };
function plankSkin(pal, corners = true) {
  const W = 24, H = 16, p = SKIN_PALS[pal], iron = IRON[pal];
  return skinPiece(W, H, put => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = Math.min(x, W - 1 - x), dy = Math.min(y, H - 1 - y), d = Math.min(dx, dy), top = y === dy, left = x === dx;
      if (dx + dy < 2) continue; // the cut corner
      let v = 3;
      if (d === 0 || dx + dy === 2) v = 0;
      else if (d === 1) v = dy <= dx ? (top ? 5 : 1) : (left ? 4 : 2); // the edge catches the light from above
      else if (d === 2 && dy === 2) v = top ? 4 : 2;
      put(x, y, p[v]);
    }
    // an iron cap over each corner, with its rivet
    if (corners) for (const [cx, cy, sx, sy] of [[1, 1, 1, 1], [W - 2, 1, -1, 1], [1, H - 2, 1, -1], [W - 2, H - 2, -1, -1]]) {
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) {
        if (i + j === 0) { put(cx, cy, p[0]); continue; }
        put(cx + i * sx, cy + j * sy, i + j === 3 ? iron[0] : sy > 0 ? iron[2] : iron[1]);
      }
      put(cx + sx, cy + sy, iron[3]);
    }
  });
}
// a strip of parchment with a worn rim; the wear stays in the corners, which are not stretched
function slipSkin(pal) {
  const W = 32, H = 16, p = SKIN_PALS[pal];
  return skinPiece(W, H, put => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = Math.min(x, W - 1 - x), dy = Math.min(y, H - 1 - y); if (dx + dy < 1) continue;
      if (dx === 0 || dy === 0 || dx + dy === 1) { put(x, y, p[0]); continue; }
      let v = y === 1 ? 5 : y >= H - 2 ? 1 : x === W - 2 ? 2 : 4;
      if (v === 4 && dx < 5 && dy < 5 && fleck9(x, y, 5) > .7) v = 3;
      put(x, y, p[v]);
    }
  });
}
// the frame of a page: two beams of wood with iron on the corners; the middle is boards
function frameSkin(inner, rim, line, iron = ['#15181c', '#3c464c', '#6b7a80', '#a4b4b6']) {
  const S = 48; return skinPiece(S, S, put => {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = Math.min(x, S - 1 - x), dy = Math.min(y, S - 1 - y), d = Math.min(dx, dy), low = y > S / 2 && dy === d, n = dx < 11 && dy < 11 ? fleck9(x >> 2, y >> 1, 9) : .75; // the beams are stretched between their corners: plain there
      let c = inner[d >= 11 || n < .8 ? 0 : 1];
      if (dx + dy < 2) continue;
      if (d === 0 || dx + dy === 2) c = rim[0]; else if (d === 1) c = low ? rim[1] : rim[4]; else if (d < 5) c = rim[n > .7 ? 2 : 3]; else if (d === 5) c = rim[1]; else if (d === 6) c = rim[0]; else if (d === 7 && line) c = line;
      if (dx < 11 && dy < 11 && Math.max(dx, dy) > 0 && d < 6 && d > 0) { // iron
        c = d === 1 ? iron[low ? 1 : 3] : iron[2]; if (Math.max(dx, dy) === 10 || d === 5) c = iron[0]; if (fleck9(x, y, 4) > .82) c = iron[1];
        if ((dx === 3 && dy === 7) || (dx === 7 && dy === 3)) c = '#dfe6de'; if ((dx === 3 && dy === 8) || (dx === 8 && dy === 3)) c = iron[0];
      }
      put(x, y, c);
    }
  });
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
  set('plank', plankSkin('wood')); set('plank-lit', plankSkin('lit')); set('plank-dark', plankSkin('dark', false));
  set('slip', slipSkin('paper')); set('slip-lit', slipSkin('paperlit'));
  const beam = ['#140b06', '#2e1a0e', '#4a2e18', '#5f3d20', '#8f6636'];
  set('frame', frameSkin(['#2a190e', '#25150b'], beam)); set('frame-crate', frameSkin(['#1a100a', '#160d08'], ['#140b06', '#3a2412', '#6a4622', '#7d5529', '#b58a4e']));
  set('frame-pack', frameSkin(['#22130d', '#1d100a'], ['#1a0c08', '#4a2216', '#6e3622', '#84452c', '#b87048'], '#c99a68', ['#2a1408', '#9a6a22', '#d09a3a', '#ffe08a']));
  for (const [k, rim, glow, deep] of [['empty', ['#5a4228', '#3a2a18'], '#21160d', '#1a110a'], ['stock', ['#7fa05c', '#4a6636'], '#24331c', '#182212'], ['magic', ['#58d86c', '#2a8a3c'], '#1f4a29', '#143019'],
    ['rare', ['#5fa4ff', '#2a5cb0'], '#223c6a', '#152544'], ['epic', ['#bb7cff', '#6a38a8'], '#3d265f', '#26173e'], ['legendary', ['#ffd250', '#a87a18'], '#57430f', '#372a0a'],
      ['unique', ['#ff5f54', '#a82420'], '#5c1c1a', '#3a1010'], ['shut', ['#2e2014', '#20160d'], '#140d08', '#110a06']]) set('cell-' + k, pocketSkin(rim, glow, deep));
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
