'use strict';
// The way into the dungeon as each camp would have it. Same hole, same steps, same size; what holds
// it open is never the same.
{
  const { rnd, N, tone, round, GW, GH, C } = RIFT.kit, abs = Math.abs, fl = Math.floor;
  const pointed = (x, v) => { const q = v / GH; return q < .45 ? abs(x) / GW : q >= 1 ? 9 : abs(x) / (GW * Math.pow(1 - (q - .45) / .55, .62) + .01); };
  const flat = (x, v) => v < 36 - Math.max(0, abs(x) - 9) ? abs(x) / GW : 1 + (v - 35 + Math.max(0, abs(x) - 9)) * .04 + Math.max(0, abs(x) / GW - 1);
  const flame = look => { const [a, b, c, d] = CAMP_LOOKS[look].fire; return [({ ice: '#0a1430', swamp: '#0e1a10', bones: '#1c1408' })[look] || '#1a0c26', shadeOf(a, .45), a, b, c, d]; };
  const shadeOf = (c, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  // courses of stone: w wide, h high, p five tones from the joint to the edge that takes the light
  const laid = (p, w, h) => (u, v) => { const row = fl(v / h), ix = (((u + (row % 2) * w / 2) % w) + w) % w, iy = v % h, n = rnd(fl((u + (row % 2) * w / 2) / w), row, 35); return ix < 1 || iy < 1 ? p[0] : iy > h - 2 || ix < 2 ? p[4] : n > .66 ? p[3] : n > .3 ? p[2] : p[1]; };
  const sides = (p, top, h = 6) => (w, v, t) => t ? top : v % h < 1 ? p[0] : N(w * 2, v * 2, 5) > .55 ? shadeOf(p[2], .62) : shadeOf(p[1], .62);
  const make = (look, o) => GATES[look] = { arch: round, fire: flame(look), split: ['#5ce8ff', '#ff3cb4'], ...o };
  const lit = (look, a) => a < 1.09 ? CAMP_LOOKS[look].fire[1] : null;

  // ice: frozen blocks under a crown of splinters, all hung with icicles
  const ICE = ['#3c7498', '#5c98b8', '#82bcd4', '#a8d8e8', '#dff6fc'], iceTop = u => 50 - abs(u - C) * .35 + Math.max(0, 22 - abs(((u + 4) % 11) - 5) * 7) * (.4 + rnd(fl((u + 4) / 11), 2, 6) * .6), iceWall = laid(ICE, 12, 9);
  make('ice', { tall: 10, arch: pointed, split: ['#c85cff', '#ff5cc0'], stands: (u, v) => abs(u - C) < 25 - rnd(fl(v / 9), u < C ? 1 : 2, 34) * 3 && v < iceTop(u) && v >= 0,
    face: (u, v, a, on) => lit('ice', a) || (v > 48 ? ((u + 4) % 11 < 5 ? '#eafaff' : (u + 4) % 11 < 7 ? '#a8d8e8' : '#5c98b8') : v > 44 - N(u * 2, 3, 2) * 5 ? '#f4fcff' : N(u * 1.5 + v, v, 9) > .7 ? '#c8ecf6' : iceWall(u, v)), side: sides(ICE, '#f4fcff', 9),
    step: ['#4c84a4', '#7cb4cc', '#b4e0ee', '#f4fcff'], under: ['#5c98b8', '#3c7498', '#1c3c58', '#a8d8e8'], rubble: ['#3c7498', '#5c98b8', '#a8d8e8', '#dff6fc', '#f4fcff'],
    more(put) { for (let u = 2; u < 47; u += 3) { const n = 3 + rnd(u, 4, 9) * 9; let v = 43; while (v > 20 && pointed(u - C, v) > 1) v--; v = Math.min(43, v + 3); for (let k = 0; k < n; k++) { put(u, v - k, 0, '#dff6fc'); if (k < n * .5) put(u + 1, v - k, 0, '#82bcd4'); } } } });

  // swamp: two drowned trees that grew into each other
  const BARK = ['#1a1a0e', '#30301a', '#48462a', '#64603a', '#8a8450'], lean = v => Math.sin(v / 9) * 1.6 + Math.sin(v / 4 + 2) * .7;
  make('swamp', { tall: 14, stands: (u, v) => { const x = u - C, a = round(x, v);
          return v >= 0 && (a < 1.52 + .2 * N(u, v * .6, 4) + Math.max(0, 9 - v) * .035 || (v > 36 && v < 74 &&
          [[-13, -.5, 30], [-3, .22, 34], [9, .6, 28]].some(([b, s, h]) => { const t = (v - 38) / h; return t < 1 && abs(x - b - s * (v - 38) - lean(v)) < 3 * (1 - t) + .4; }))); },
    face: (u, v, a, on) => { const x = u - C; if (lit('swamp', a)) return lit('swamp', a); if (!on(u, v + 1) && v < 52) return N(u * 2, 1, 2) > .4 ? '#8a9c3c' : '#5c6c2a';
          const along = v < 26 ? x + lean(v) : Math.hypot(x, v - 24) * 1.1; return fl(along * 1.1 + N(u * .6, v * .6, 7) * 5) % 4 === 0 ? BARK[0] : tone(BARK,
            .62 - (x > 0 ? .18 : 0) + (N(u * 2, v, 5) - .5) * .7, u, v); }, side: (w, v, t) => t ? '#5c6c2a' : N(w * 3, v, 5) > .5 ? '#22220f' : '#16160a',
    step: ['#24240f', '#4c5424', '#7c8c34', '#c8e05c'], under: ['#48462a', '#24220f', '#12120a', '#5c6c2a'], rubble: ['#1a1a0e', '#30301a', '#48462a', '#64603a', '#5c6c2a'],
    more(put) { for (const [u, v, s] of [[3, 20, 3], [6, 13, 2], [44, 27, 3], [41, 9, 2], [34, 50, 2]]) {
            for (let y = 0; y < s + 1; y++) for (let x = -s * 2 + y; x <= s * 2 - y; x++) put(u + x, v + y, 0, y ? (x < 0 ? '#d08ce0' : '#b463c6') : '#6c3070');
            for (let y = 1; y <= s; y++) put(u, v - y, 0, '#d4caa4'); }
      for (let i = 0; i < 7; i++) { const u = 7 + i * 5.5 | 0, n = 5 + rnd(i, 3, 2) * 12; let v = 44; while (v > 20 && round(u - C, v) > 1) v--; for (let k = -3; k < n; k++) put(u, v - k, 0, k % 3 ? '#5c6c2a' : '#a8c048'); } } });

  // void: pieces of an arch that came apart and stayed there
  const VIO = ['#160e30', '#2c2058', '#44347c', '#644ea4', '#a88ae0'], cells = (u, v) => { const x = u - C, t = v < 24 ? v / 9 + (x < 0 ? 0 : 20) : 40 + Math.atan2(v - 24, x) * 3.4, q = ((t % 1) + 1) % 1, id = fl(t); return [id, q]; };
  make('void', { tall: 12, arch: pointed, split: ['#5ce8ff', '#ffe45c'], stands: (u, v) => {
          const x = u - C, a = pointed(x, v), [id, q] = cells(u, v), d = v < 24 ? abs(x) - GW : Math.hypot(x, (v - 20) * .8) - 15; if (v < 0) return false; if (a < 1.1) return true;
          if (abs(u - C) < 4 - (v - 58) * .3 && v > 56 && v < 71) return v < 58 + 13 - abs(u - C) * 3; return q > .17 && d > 1.5 + rnd(id, 1, 2) * 2 && d < 8 + rnd(id, 2, 2) * 4 && v < 56; },
    face: (u, v, a) => { if (lit('void', a)) return lit('void', a); if (v > 56) return u < C ? '#f4e8ff' : '#a878f0'; const [id, q] = cells(u, v);
          return q > .9 ? VIO[4] : q < .28 ? VIO[1] : N(u * 2 + id * 9, v * 2, 3) > .72 ? '#d8b8ff' : tone(VIO, .5 + (rnd(id, 5) - .5) * .4, u, v); },
      side: (w, v, t) => t ? '#8868c4' : N(w * 2, v * 2, 5) > .5 ? '#20163f' : '#160e30',
    step: ['#20163f', '#44347c', '#8868c4', '#e0c8ff'], under: ['#44347c', '#20163f', '#0c0618', '#644ea4'], rubble: VIO });

  // bones: the ribs of something that did not fit through, and its skull for a keystone
  const BONE = ['#3e3626', '#6e6248', '#a89a74', '#d8caa0', '#fff8e0'], ribs = [[0, 0], [5.5, .9], [10.5, 1.9]];
  const rib = (x, v) => { for (const [i, [d, k]] of ribs.entries()) { const e = abs(x) - GW - 2.5 - d + Math.max(0, v - 22 + i * 3) ** 2 * (.021 + i * .004) * (1 + k * .1), t = 2.6 - v * .018; if (v < 50 - i * 7 && abs(e) < t) return [i, e / t]; } return null; };
  make('bones', { tall: 8, stands: (u, v) => v >= 0 && (!!rib(u - C, v) || round(u - C, v) < 1.13 || (v < 7 && abs(u - C) < 26)),
        face: (u, v, a) => { if (lit('bones', a)) return lit('bones', a); const r = rib(u - C, v);
          if (r) return v % 13 < 1 && r[0] ? BONE[1] : tone(BONE, .68 - r[1] * (u < C ? 1 : -1) * .3 - r[0] * .1, u, v); return v < 7 ? (N(u * 3, v * 3, 2) > .5 ? BONE[1] : BONE[0]) : BONE[2]; },
        side: (w, v, t) => t ? BONE[2] : N(w * 2, v, 5) > .5 ? '#4e4430' : '#36301f',
    step: ['#4e4430', '#8e7c54', '#d8b870', '#fff3b0'], under: ['#6e6248', '#3e3626', '#1c160e', '#a89a74'], rubble: BONE,
    more(put) { const K = ['...kkkkkkk...', '..kwwwwwbbk..', '.kwwwwwwwbbk.', '.kwwwwwwwbbk.', '.kweeewwweeek', '.kweeewwweeek', '.kwweewwweebk', '..kwwwkkwbbk.', '..kbwwwwwbk..', '...kwkwkwk...', '...kwkwkwk...', '....k.k.k....'], p = { k: '#3e3626', w: '#f0e6c4', b: '#b8a880', e: '#1c0e08' };
      K.forEach((r, j) => [...r].forEach((c, i) => p[c] && put(C - 6 + i, 56 - j, 0, p[c]))); for (const [x, y] of [[-3, 51], [4, 51]]) put(C + x, y, 0, CAMP_LOOKS.bones.fire[2]);
      for (const d of [-1, 1]) for (let k = 0; k < 15; k++) for (let w = 0; w < 4 - k * .22; w++) put(Math.round(C + d * (7 + k * .9 - Math.max(0, k - 9) * .5)), 52 + Math.round(k * k * .07) + w, 0, w > 1 ? '#f0e6c4' : '#8e8060'); } });

  // forge: a furnace's mouth, brick in an iron frame, two flues still drawing
  const BRICK = ['#2c1410', '#6e3424', '#8a4632', '#a05a40', '#b87450'], brick = laid(BRICK, 8, 4);
  make('forge', { tall: 8, arch: flat, stands: (u, v) => { const x = abs(u - C); return v >= 0 && (x < 24 && v < 50 || (x > 13 && x < 22 && v < 66 - (u > C ? 8 : 0)) || (x > 12 && x < 23 && v >= 62 - (u > C ? 8 : 0) && v < 66 - (u > C ? 8 : 0))); },
    face: (u, v, a) => { const x = abs(u - C), cap = 66 - (u > C ? 8 : 0); if (a < 1.05) return '#ff8a2a';
          if (a < 1.22 || (v < 40 && x < GW + 4)) return (v % 7 === 3 && fl(x) === fl(GW) + 2) ? '#c4c2d0' : x < GW + 1.5 || v === 39 ? '#8a8894' : '#4e4a54';
          if (v > 45 && v < 50) return u % 6 === 0 && v === 47 ? '#c4c2d0' : v === 49 ? '#8a8894' : v === 46 ? '#201e26' : '#56525e';
          if (v >= cap - 4) return v === cap - 1 ? '#ff8a2a' : v === cap - 4 ? '#201e26' : '#5a5664'; if (x > 21 && v < 46) return v % 8 === 4 ? '#c4c2d0' : x > 23 ? '#38343e' : '#56525e';
          return brick(u + 20, v); }, side: sides(BRICK, '#6a6872', 4),
    step: ['#26242c', '#4e4a54', '#a05a30', '#ffb04a'], under: ['#4e4a54', '#26242c', '#121016', '#6a6872'], rubble: BRICK });

  // blood: a cell block; the portcullis is up, for now
  const IRON = ['#120a0c', '#2e2024', '#4a3a3e', '#6c5a5c', '#a89088'], cell = laid(['#14080a', '#2e1a1e', '#3e2428', '#50302f', '#6c4440'], 10, 7);
  make('blood', { tall: 14, arch: (x, v) => v < 38 ? abs(x) / GW : 1 + (v - 37) * .04 + Math.max(0, abs(x) / GW - 1), stands: (u, v) => { const x = abs(u - C); return v >= 0 && (x < 25 && v < 52 || (x > 15 && x < 25 && v < 60) || (v < 72 - abs((u + 2) % 8 - 4) * 5 && v >= 52 && x < 25)); },
    face: (u, v, a) => { const x = abs(u - C), s = (u + 2) % 8; if (lit('blood', a)) return lit('blood', a); if (v >= 52 && !(x > 15 && v < 60)) return s < 4 ? IRON[4] : IRON[2];
          if (v === 51 || v === 59) return IRON[3]; if (v > 42 && v < 51 && x < 15) return u % 5 === 0 ? IRON[4] : v === 46 ? IRON[3] : '#0e0608';
          return N(u * 2, v * .7, 6) > .74 ? '#8a2a20' : cell(u + 20, v); }, side: sides(IRON, IRON[3], 7),
    step: ['#2e1a1e', '#5c2a28', '#a8403a', '#ffa08a'], under: ['#50302f', '#2e1a1e', '#14080a', '#6c4440'], rubble: ['#14080a', '#2e1a1e', '#3e2428', '#50302f', '#6c4440'],
    more(put) { for (let x = -12; x <= 12; x += 4) for (let k = 0; k < 8; k++) { put(C + x, 37 - k, 0, k > 6 ? '#ffc0a0' : IRON[4]); if (k < 5) put(C + x + 1, 37 - k, 0, IRON[2]); }
      for (const u of [2, 45]) for (let k = 0; k < 24; k++) put(u + (k % 4 < 2 ? 0 : 1), 48 - k, 0, k % 4 < 2 ? IRON[4] : IRON[3]); for (const u of [2, 45]) for (let y = 0; y < 5; y++) for (let x = -2; x < 3; x++) if (!y || y > 3 || abs(x) > 1) put(u + x, 20 + y, 0, IRON[4]); } });

  // lava: columns of basalt, as the mountain set them, and what runs between
  const BAS = ['#120a0e', '#2a1c20', '#3e2c32', '#584046', '#84646a'], col = u => fl((u + 2) / 6), colTop = u => [40, 54, 64, 50, 46, 52, 70, 60, 44][Math.max(0, Math.min(8, col(u)))] ;
  make('lava', { tall: 14, split: ['#5ce8ff', '#ffffff'], stands: (u, v) => v >= 0 && v < colTop(u) + (((u + 2) % 6) < 3 ? 1 : 0) && u >= -1 && u < 50,
        face: (u, v, a, on) => { const s = (((u + 2) % 6) + 6) % 6, c = col(u); if (a < 1.12) return tone(['#a8381c', '#ff8a1e', '#ffd070'], N(u * 2, v * 2, 3), u, v);
          if (!on(u, v + 2)) return BAS[4]; if (s === 0 && N(c * 9, v * .9, 4) > .42) return N(c * 9, v * .9, 4) > .56 ? '#ffb444' : '#d8481c'; if ((v + c * 5) % 15 === 0) return BAS[0];
          return s === 0 ? BAS[0] : s < 2 ? BAS[4] : s < 4 ? BAS[2 + (rnd(c, fl((v + c * 5) / 15)) > .5 ? 1 : 0)] : BAS[1]; },
        side: (w, v, t) => t ? BAS[3] : N(w * 2, v * .8, 5) > .72 ? '#a8381c' : '#1c1216',
    step: ['#2a1c20', '#6a2a1c', '#d8501e', '#ffc060'], under: ['#584046', '#2a1c20', '#120a0e', '#a8381c'], rubble: BAS });

  // storm: a temple front, copper on the corners and a rod on the peak
  const SLT = ['#28324a', '#4a5876', '#64748f', '#8090ac', '#b8c8e0'], slate = laid(SLT, 10, 8), peak = u => 48 + (26 - abs(u - C)) * .5;
  make('storm', { tall: 24, split: ['#ffe95c', '#ff3cb4'], stands: (u, v) => { const x = abs(u - C); return v >= 0 && (x < 24 && v < 46 || x < 27 && v >= 44 && v < peak(u) || x < 27 && v < 4 || x < 1.5 && v < 82 && v > 58 || x < 5 && (v === 70 || v === 74)); },
    face: (u, v, a) => { const x = abs(u - C); if (lit('storm', a)) return lit('storm', a); if (v > peak(u)) return v > 78 ? '#ffe95c' : '#c89a50';
          if (v > peak(u) - 3) return v > peak(u) - 2 ? '#e0b468' : '#8a6430'; if (v >= 44 && v < 48) return v === 47 ? SLT[4] : v === 44 ? SLT[0] : SLT[3];
          if (v >= 48) return x + abs(v - 53) < 4 ? (x + abs(v - 53) < 2 ? '#fffbd8' : '#ffe95c') : SLT[1];
          if (x > GW + 2 && x < 24) { if (v > 39 || v < 5) return v === 41 || v === 2 ? '#8a6430' : '#c89a50';
            return [SLT[4], SLT[3], SLT[1], SLT[2], SLT[3], SLT[1], SLT[0], SLT[1]][fl(u < C ? u - 0 : u - 41) & 7]; } return slate(u + 20, v); }, side: sides(SLT, SLT[4], 8),
    step: ['#28324a', '#4a5876', '#7c90b4', '#e4f0ff'], under: ['#4a5876', '#28324a', '#121828', '#64748f'], rubble: SLT });
}
