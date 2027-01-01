'use strict';
// NOT LOADED YET: a proposal. The mimic is the very chest one opens in the dungeon: its picture is cut at the
// lid and put back together round a mouth. So chest, monster and the tame one in camp can never drift apart.
const MIMIC = { w: 40, h: 36, cut: 10 }; // cut: the row where the lid meets the box
function mimicSprite(pose = 0, tame = false) {
  return sprite(`mimic:${pose}:${tame}`, () => {
    const q = poseOf(pose), chest = prop('chest', false), ox = Math.round((chest.width - 22) / 2), oy = chest.height - 20 - Math.round((chest.height - 20) / 2);
    const gape = q.wind ? 10 : q.hit ? 4 : 6 + q.f, hop = [0, 1, 2, 1][Math.max(0, q.run)], X = 7, B = MIMIC.h - 5 - hop, top = B - 20 + MIMIC.cut, lean = q.hit ? 3 : q.wind ? -2 : 0;
    const c = makeCanvas(MIMIC.w, MIMIC.h), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const R = ['#4a1418', '#7a2420', '#b03c30'], T = ['#b8ac88', '#f2ead0'], F = ['#8a2c3c', '#c8505e', '#f0949c'];
    // behind the wood: claws, throat, and the eyes in it
    g.drawImage(WILD.aged(paint(MIMIC.w, MIMIC.h, p => {
      [1, 7, 13, 18].forEach((x, i) => { const s = q.run < 0 ? 0 : (i + q.run) % 2, y = B - 2; p.r(R[1], X + x, y, 3, 5 - s); p.r(R[2], X + x, y, 1, 4 - s); p.r(T[1], X + x - 1, y + 4 - s, 1, 2); p.r(T[1], X + x + 1, y + 4 - s, 1, 2); });
      p.p(R[0], [[X + 1, top + 1], [X + 1 + lean, top - gape - 1], [X + 21 + lean, top - gape - 1], [X + 21, top + 1]]); p.r('#14060a', X + 3 + Math.max(0, lean), top - gape, 16, gape + 1);
    })), 0, 0);
    // the chest itself, in its two halves
    const W = chest.width, H = chest.height, cut = oy + MIMIC.cut;
    g.drawImage(chest, 0, cut, W, H - cut, X - ox, top, W, H - cut);
    g.drawImage(chest, 0, 0, W, cut, X - ox + lean, top - gape - cut, W, cut);
    // teeth on both rims, then what hangs out of the mouth
    const px = (col, x, y, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
    for (let i = 0; i < 6; i++) { const x = X + 2 + i * 3, n = i === 0 || i === 5 ? 3 : 2; px(T[1], x + lean, top - gape, 2, n - 1); px(T[0], x + 1 + lean, top - gape, 1, n - 1); px(T[1], x + lean, top - gape + n - 1); px(T[1], x + 1, top - n + 1, 2, n - 1); px(T[0], x + 2, top - n + 1, 1, n - 1); px(T[1], x + 1, top - n); }
    for (const x of [6, 13]) { const y = top - gape + (tame ? 2 : 3); px('#a85a10', X + x + lean, y, 3, 3); px('#ffd030', X + x + lean, y, 3, 2); px('#fff6a0', X + x + lean, y); px('#2a0a08', X + x + 1 + lean, y, 1, tame ? 3 : 2); }
    if (!q.wind) {
      const b = q.f, way = q.hit ? [[11, -1], [17, 1], [23, 3], [28, 5]] : [[12, -1], [15, 2], [16, 6 + b], [18, 9 + b]];
      for (const [pass, col] of [[1, '#180a0c'], [0, F[1]]]) for (let i = 1; i < way.length; i++) for (let k = 0; k <= 8; k++) { const x = X + way[i - 1][0] + (way[i][0] - way[i - 1][0]) * k / 8, y = top + way[i - 1][1] + (way[i][1] - way[i - 1][1]) * k / 8; px(col, x - pass, y - pass, 3 + pass * 2, 2 + pass * 2); }
      for (let i = 1; i < way.length; i++) { px(F[2], X + way[i - 1][0], top + way[i - 1][1], 1, 2); px(F[0], X + way[i][0] + 2, top + way[i][1], 1, 2); }
    }
    // the tame one wears a red bow
    if (tame) { const x = X + 11, y = top - gape - 9; px('#180a0c', x - 5, y - 4, 11, 7); px('#c03838', x - 4, y - 3, 3, 5); px('#c03838', x + 2, y - 3, 3, 5); px('#ec7060', x - 4, y - 3, 3, 1); px('#ec7060', x + 2, y - 3, 3, 1); px('#7a1c24', x - 2, y - 1, 1, 2); px('#7a1c24', x + 2, y - 1, 1, 2); px('#ffd06a', x - 1, y - 2, 3, 3); }
    return c;
  });
}
{
  const was = mobSprite;
  mobSprite = (type, pose = 0, back = false) => type === 'mimic' ? mimicSprite(pose) : was(type, pose, back);
}
