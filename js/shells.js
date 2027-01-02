'use strict';
// The bodies of the handheld: whole presets, not colours. Each one is a material with its own buttons.
//   kind: clear (see-through plastic, the electronics show), solid, wood, stone
//   hue: [light, middle, dark] of the body; ink: lettering; keys: a, b, x, y; cap: stick and small buttons
const SHELLS = {
  viola:    { name: 'Ametista',   kind: 'clear', hue: ['#b79be8', '#7d5cc0', '#4a3382'], ink: '#f1e8ff', keys: ['#e86a8a', '#f0b04a', '#58b8d8', '#74c48a'], board: '#4c3a94', cap: '#2c2444' },
  blu:      { name: 'Oceano',     kind: 'clear', hue: ['#9cd0ea', '#4a92c0', '#235678'], ink: '#e8f8ff', keys: ['#f27a68', '#f4c458', '#7ad0c4', '#a894e0'], board: '#1f628c', cap: '#1c3448' },
  verde:    { name: 'Smeraldo',   kind: 'clear', hue: ['#b0e0b4', '#5aa67c', '#2a6450'], ink: '#effff0', keys: ['#ee7c62', '#f2c65c', '#62b4d4', '#b490d4'], board: '#1c7050', cap: '#1e3c34' },
  rosso:    { name: 'Brace',      kind: 'clear', hue: ['#f6b494', '#cc6450', '#80343a'], ink: '#fff0e4', keys: ['#ffd06a', '#f4906a', '#f2e4cc', '#8cc4b8'], board: '#8a3a3c', cap: '#3c1e24' },
  ghiaccio: { name: 'Ghiaccio',   kind: 'clear', hue: ['#f2f6f8', '#c2ccd4', '#8894a2'], ink: '#26303c', keys: ['#e2687c', '#eab24c', '#5aa2d2', '#6cb884'], board: '#2c7a6a', cap: '#3a4450' },
  bianco:   { name: 'Avorio',     kind: 'solid', hue: ['#f0eadb', '#dcd4c0', '#b6ac96'], ink: '#5a5468', keys: ['#a83c5e', '#a83c5e', '#7a7488', '#7a7488'], cap: '#3a3644' },
  nero:     { name: 'Ossidiana',  kind: 'solid', hue: ['#4a4854', '#302e38', '#1a191f'], ink: '#e2c488', keys: ['#d8a848', '#d8a848', '#55525f', '#55525f'], cap: '#1c1b22' },
  rosa:     { name: 'Pesca',      kind: 'solid', hue: ['#fbd2c4', '#f0b0a4', '#c87c7a'], ink: '#6a3440', keys: ['#fff0dc', '#fff0dc', '#e27484', '#e27484'], cap: '#70404c' },
  legno:    { name: 'Falegname',  kind: 'wood',  hue: ['#a8744a', '#7c5030', '#48291a'], ink: '#f6dca4', keys: ['#c8503c', '#e0a840', '#5a8ab0', '#789a4c'], cap: '#3a2218' },
  abisso:   { name: 'Abisso',     kind: 'stone', hue: ['#666478', '#454456', '#25242f'], ink: '#a8f0e4', keys: ['#58d0c0', '#8a78d8', '#58d0c0', '#8a78d8'], cap: '#1e1d28' },
};
// every see-through body also comes in full colour, same buttons
for (const k of ['viola', 'blu', 'verde', 'rosso', 'ghiaccio']) SHELLS[k + 'Pieno'] = { ...SHELLS[k], kind: 'solid' };
const SHELL_GROUPS = [['Trasparenti', ['clear']], ['Piene', ['solid']], ['Speciali', ['wood', 'stone']]];
const shellOf = key => SHELLS[key] || SHELLS.viola;
const toned = (hex, k) => { const n = parseInt(hex.slice(1), 16), to = k < 0 ? 0 : 255, m = Math.abs(k); return `rgb(${[16, 8, 0].map(s => Math.round(((n >> s) & 255) * (1 - m) + to * m))})`; };
const KEY_SPOTS = { x: [74, 12], y: [59, 30], a: [89, 30], b: [74, 48] };

// Paints a body on a canvas of w by h; (ox, oy) is the corner of the 100 x 80 grid of the pad, u its unit.
function paintShell(g, w, h, u, ox, oy, sh) {
  const [hi, mid, lo] = sh.hue, X = x => ox + x * u, Y = y => oy + y * u;
  const fillAll = f => { g.fillStyle = f; g.fillRect(0, 0, w, h); };
  const round = (x, y, rw, rh, r, f) => { g.beginPath(); g.roundRect(X(x), Y(y), rw * u, rh * u, r * u); if (f) { g.fillStyle = f; g.fill(); } };
  const disc = (x, y, r, f) => { g.beginPath(); g.arc(X(x), Y(y), r * u, 0, 7); g.fillStyle = f; g.fill(); };
  const line = (pts, color, width) => { g.strokeStyle = color; g.lineWidth = width * u; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); g.stroke(); };
  const write = (text, x, y, size, color, align = 'center') => { g.font = `${size * u}px ${PIXEL}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(text, X(x), Y(y)); };
  const down = (...stops) => { const d = g.createLinearGradient(0, 0, w * .25, h); stops.forEach((c, i) => d.addColorStop(i / (stops.length - 1), c)); return d; };
  const left = -ox / u, right = (w - ox) / u, top = -oy / u, foot = (h - oy) / u;
  const screws = [[left + 4, top + 4.5], [right - 4, top + 4.5], [left + 4, 77], [right - 4, 77]];
  const clear = sh.kind === 'clear';
  if (clear) {
    fillAll(down(toned(lo, -.45), toned(lo, -.6)));
    // the board, with a bite taken out for the battery
    const board = sh.board, copper = toned(board, .4), gold = '#e8c468';
    round(left + 2, top + 2, right - left - 4, 62 - top, 3, board); round(36, 50, right - 38, 28, 3, board);
    g.save(); g.globalAlpha = .7;
    for (let i = 0; i < 9; i++) line([[40 + i * 1.25, top + 2], [40 + i * 1.25, 9 + i], [44 + i * .9, 13 + i], [44 + i * .9, 30 + i * 2], [50 + i * 2.2, 36 + i * 2], [50 + i * 2.2, 62]], copper, .38);
    for (let i = 0; i < 7; i++) { line([[left + 4, 10 + i * 1.3], [8 + i, 10 + i * 1.3], [20 + i * 2, 2 + i * .9], [41, 2 + i * .9]], copper, .38); line([[left + 3, 46 + i * 1.5], [10, 46 + i * 1.5], [16, 52 + i * 1.5], [38, 52 + i * 1.5], [42, 48 + i]], copper, .38); }
    for (let i = 0; i < 6; i++) { line([[right - 3, 4 + i * 1.4], [88 - i, 4 + i * 1.4], [84 - i, 9 + i], [84 - i, 20]], copper, .38); line([[right - 3, 44 + i * 1.4], [92 - i, 44 + i * 1.4], [86 - i, 50 + i], [86 - i, 62]], copper, .38); line([[66, 28 + i * .9], [82, 28 + i * .9]], copper, .34); }
    g.restore();
    for (let i = 0; i < 46; i++) { const x = left + 3 + noise(i, 3) * (right - left - 6), y = top + 3 + noise(3, i) * 60; disc(x, y, .62, gold); disc(x, y, .26, toned(board, -.6)); }
    // chips with their legs
    const chip = (x, y, cw, ch, name) => { for (let i = .8; i < cw - .6; i += 1.35) { round(x + i, y - .9, .6, ch + 1.8, .1, '#dfe3e8'); }
          for (let i = .8; i < ch - .6 && ch > 6; i += 1.35) round(x - .9, y + i, cw + 1.8, .6, .1, '#dfe3e8'); round(x, y, cw, ch, .5, '#191a20'); round(x + .4, y + .4, cw - .8, .5, .2, '#3c3e4a');
          disc(x + 1.3, y + ch - 1.3, .45, '#4a4c58'); write(name, x + cw / 2, y + ch / 2, Math.min(2.5, cw / 4), '#c8ccd4'); };
    chip(42.2, 15, 10.5, 10.5, 'ASH-30'); chip(44, 54, 12, 5, 'RAM'); chip(4, 3, 9, 4.6, 'ROM'); chip(86, 62, 9, 4.6, 'PWR');
    round(56, 5, 7, 2.8, 1.4, '#e4e8ec'); round(56.6, 5.4, 5.8, .7, .3, '#ffffff'); // quartz
    for (const [x, y, c] of [[66, 55, '#3a6ad0'], [69.6, 57, '#3a6ad0'], [95, 15, '#d08a30'], [46, 42, '#3a6ad0'], [49.6, 42, '#d08a30']]) { disc(x, y, 1.7, '#dfe3e8'); disc(x, y, 1.35, c); g.beginPath(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(X(x - .9), Y(y - .9), .7 * u, .7 * u); }
    for (let i = 0; i < 14; i++) { const x = [5, 9, 13, 90, 93, 96, 64, 67, 38, 41, 52, 56, 83, 87][i], y = [55, 55, 55, 53, 53, 53, 4, 4, 60, 60, 46, 48, 57, 57][i]; round(x - 1, y, 2, 1, .2, '#dfe3e8'); round(x - .5, y, 1, 1, 0, i % 3 ? '#2a2018' : '#c8a070'); }
    // ribbon up to the screen, battery with its two wires
    round(66, top, 15, 3.6 - top, .4, '#d8a050'); for (let i = 0; i < 10; i++) line([[67 + i * 1.45, top], [67 + i * 1.45, 3]], '#8a5a20', .3);
    round(21.6, 61, 13.8, 16.5, 1.6, '#c8ccd2'); round(21.6, 61, 13.8, 4, 1.4, '#e89038'); write('3.7 V', 28.5, 74.6, 2.6, '#585c66'); line([[35.4, 63], [40, 62], [41, 58], [44, 57]], '#d84838', .7); line([[35.4, 64.2], [40.8, 62.6], [42.4, 59], [44, 58.4]], '#22222a', .7);
    // speaker, with its copper coil
    disc(87, 72, 6.6, '#2a2a32'); disc(87, 72, 5.7, '#8a8e98'); disc(87, 72, 4.6, '#3a3a44'); for (let r = 3.8; r > 1.8; r -= .6) { g.beginPath(); g.arc(X(87), Y(72), r * u, 0, 7); g.strokeStyle = '#d88a48'; g.lineWidth = .3 * u; g.stroke(); } disc(87, 72, 1.5, '#b8bcc6');
    // the coloured plastic over everything, thicker towards the edges
    g.globalAlpha = .46; fillAll(down(hi, mid, lo)); g.globalAlpha = 1;
    const edge = g.createRadialGradient(w / 2, h * .45, h * .3, w / 2, h * .5, Math.max(w, h) * .78); edge.addColorStop(0, 'rgba(0,0,0,0)'); edge.addColorStop(1, lo); g.globalAlpha = .75; fillAll(edge); g.globalAlpha = 1;
  } else {
    fillAll(down(hi, mid, lo));
    if (sh.kind === 'solid') { g.globalAlpha = .05; for (let i = 0; i < w * h / 26; i++) { g.fillStyle = i % 2 ? '#fff' : '#000'; g.fillRect(noise(i, 7) * w, noise(7, i) * h, 1, 1); } g.globalAlpha = 1; }
    if (sh.kind === 'wood') {
      for (let b = 0; b < 4; b++) { const y0 = top + b * (foot - top) / 4, bh = (foot - top) / 4; g.fillStyle = b % 2 ? 'rgba(40,18,6,.12)' : 'rgba(255,210,150,.07)'; g.fillRect(0, Y(y0), w, bh * u);
        for (let i = 0; i < 7; i++) { const y = y0 + (i + .5) * bh / 7, d = noise(b, i) * 1.4; line([[left, y], [left + 25, y + d], [60, y - d], [right, y + d * .5]], 'rgba(50,24,8,.28)', .28); }
        line([[left, y0], [right, y0]], 'rgba(30,12,4,.75)', .7); line([[left, y0 + .7], [right, y0 + .7]], 'rgba(255,220,160,.2)', .3); }
      for (const [x, y] of [[48, 20], [8, 60], [93, 62]]) for (let r = 2.2; r > .4; r -= .6) { g.beginPath(); g.ellipse(X(x), Y(y), r * 1.5 * u, r * u, 0, 0, 7); g.strokeStyle = 'rgba(50,24,8,.5)'; g.lineWidth = .3 * u; g.stroke(); }
      for (const x of [left, right - 9]) for (const y of [top, foot - 9]) { const sx = x === left ? 1 : -1, sy = y === top ? 1 : -1, cx = x === left ? left : right, cy = y === top ? top : foot;
          g.beginPath(); [[0, 0], [11, 0], [9, 4], [4, 9], [0, 11]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](X(cx + a * sx), Y(cy + b * sy))); g.closePath(); g.fillStyle = '#c89a48';
          g.fill(); g.strokeStyle = '#6a4418'; g.lineWidth = .5 * u; g.stroke(); }
    }
    if (sh.kind === 'stone') {
      for (let i = 0; i < 60; i++) { const x = left + noise(i, 1) * (right - left), y = top + noise(1, i) * (foot - top), r = .6 + noise(i, i) * 2.6; g.beginPath(); g.ellipse(X(x), Y(y), r * 1.6 * u, r * u, 0, 0, 7); g.fillStyle = i % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.09)'; g.fill(); }
      const crack = pts => { line(pts.map(([x, y]) => [x, y + .4]), 'rgba(255,255,255,.14)', .4); line(pts, '#14131a', .6); };
      crack([[left, 12], [6, 10], [9, 12], [14, 7], [18, 8], [22, 2]]); crack([[right, 60], [94, 61], [90, 58], [84, 61], [78, 58]]); crack([[40, 62], [46, 58], [48, 60], [53, 54], [51, 48]]);
      g.shadowColor = '#58e8d4'; g.shadowBlur = 2.4 * u; // runes that still burn
      const RUNES = [[[0, 0], [0, 4], [2, 2], [0, 1]], [[0, 4], [1.2, 0], [2.4, 4], [.6, 2.4]], [[0, 0], [2, 1.5], [0, 3], [2, 4]], [[1, 0], [1, 4], [0, 1.4], [1, .4], [2, 1.4]]];
      RUNES.forEach((r, i) => line(r.map(([x, y]) => [44.6 + x, 9 + i * 9 + y]), '#7af0dc', .55)); [0, 1, 2].forEach(i => line(RUNES[3 - i].map(([x, y]) => [72 + i * 4.5 + x, 65 + y]), '#7af0dc', .5)); g.shadowBlur = 0;
    }
    // grille of the speaker
    if (sh.kind !== 'stone') for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { const x = 79.5 + c * 2.7 + (r % 2) * 1.35, y = 64.5 + r * 2.5; disc(x, y + .25, .82, 'rgba(255,255,255,.22)'); disc(x, y, .75, toned(lo, -.55)); }
  }
  // light falling on the front, and the lip under the screen
  if (sh.kind !== 'wood') { const shine = g.createLinearGradient(0, 0, w * .8, h); shine.addColorStop(0, 'rgba(255,255,255,.26)'); shine.addColorStop(.22, 'rgba(255,255,255,.06)');
      shine.addColorStop(.23, 'rgba(255,255,255,0)'); shine.addColorStop(.55, 'rgba(255,255,255,0)'); shine.addColorStop(.56, `rgba(255,255,255,${clear ? .09 : .03})`);
      shine.addColorStop(.7, `rgba(255,255,255,${clear ? .05 : .02})`); shine.addColorStop(.71, 'rgba(255,255,255,0)'); fillAll(shine); }
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, w, .8 * u); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, .8 * u, w, .45 * u);
  for (const [x, y] of screws) { disc(x, y + .3, 1.75, 'rgba(0,0,0,.4)'); disc(x, y, 1.6, '#b4b6c0'); disc(x - .2, y - .25, 1.1, '#dcdee6'); line([[x - .8, y - .5], [x + .8, y + .5]], '#5a5c68', .4); line([[x + .5, y - .8], [x - .5, y + .8]], '#5a5c68', .4); }
  // the wells the controls sit in
  const well = (x, y, r) => { disc(x, y + .5, r + .5, 'rgba(255,255,255,.28)'); disc(x, y, r + .3, toned(lo, -.5)); disc(x, y + .35, r - .2, toned(lo, -.72)); };
  line([KEY_SPOTS.x, KEY_SPOTS.a, KEY_SPOTS.b, KEY_SPOTS.y, KEY_SPOTS.x], `rgba(0,0,0,${clear ? .16 : .1})`, 3);
  for (const k in KEY_SPOTS) well(...KEY_SPOTS[k], 9.6);
  well(23, 32, 18.8); for (const x of [15, 43, 61]) well(x, 68, 4.3);
}

// the pad in miniature, for the settings
const shellThumb = key => sprite(`url:shell:${key}`, () => {
  const u = 2.4, c = makeCanvas(100 * u, 80 * u), g = c.getContext('2d'), sh = shellOf(key);
  paintShell(g, c.width, c.height, u, 0, 0, sh);
  const cap = (x, y, r, color) => { const d = g.createRadialGradient((x - r * .3) * u, (y - r * .4) * u, 0, x * u, y * u, r * u); d.addColorStop(0, toned(color, .4)); d.addColorStop(.6, color);
        d.addColorStop(1, toned(color, -.3)); g.fillStyle = d; g.beginPath(); g.arc(x * u, y * u, r * u, 0, 7); g.fill(); };
  ['a', 'b', 'x', 'y'].forEach((k, i) => cap(...KEY_SPOTS[k], 8.5, sh.keys[i])); cap(23, 32, 12, sh.cap); for (const x of [15, 43, 61]) cap(x, 68, 3.4, sh.cap);
  return c.toDataURL();
});

let shellDrawn = '';
function applyShell() {
  const sh = shellOf(OPTIONS.shell), style = document.body.style, set = (k, v) => style.setProperty(k, v);
  set('--shell1', sh.hue[1]); set('--shell2', sh.hue[2]); set('--shell-ink', sh.ink); set('--cap', sh.cap); set('--cap-hi', toned(sh.cap, .28)); set('--cap-lo', toned(sh.cap, -.5));
  ['a', 'b', 'x', 'y'].forEach((k, i) => { const c = sh.keys[i], n = parseInt(c.slice(1), 16), light = (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 135; set(`--${k}1`, c);
          set(`--${k}-hi`, toned(c, .42)); set(`--${k}-lo`, toned(c, -.42)); set(`--${k}-ink`, light ? toned(c, -.68) : toned(c, .78)); });
  const box = $('console'), pad = $('pad');
  if (!box || !pad || !box.clientWidth || !box.clientHeight) return; // sideways there is no pad
  const w = box.clientWidth, h = box.clientHeight, now = `${OPTIONS.shell}|${w}|${h}`;
  if (now === shellDrawn) return;
  shellDrawn = now;
  let c = $('shellArt'); if (!c) { c = document.createElement('canvas'); c.id = 'shellArt'; box.prepend(c); }
  const k = Math.min(3, window.devicePixelRatio || 1); c.width = w * k; c.height = h * k;
  const g = c.getContext('2d'); g.scale(k, k);
  paintShell(g, w, h, pad.clientWidth / 100, pad.offsetLeft, pad.offsetTop, sh);
}
