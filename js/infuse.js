'use strict';
// Fire, ice and lightning put into a weapon, whatever weapon it is.
// Nothing here knows a sword from a bow. Two rules make that possible:
//  - in the hand, the element lives on the pixels of the weapon's own picture (charged), at any angle;
//  - in a fight, it lives on whoever is struck (afflicted, HURT), never on the movement of the blow.
const INFUSE = {
  fire: { dark: '#a82c14', mid: '#ff7a22', light: '#ffd060', white: '#fff6c8' },
  ice: { dark: '#2c6ca8', mid: '#6cc8f0', light: '#c4f2ff', white: '#ffffff' },
  bolt: { dark: '#8a6a10', mid: '#ffd83c', light: '#fff2a0', white: '#ffffff' },
};
const INFUSE_FRAMES = 8;
const inked = (img, x, y) => { const d = img.ink || (img.ink = img.getContext('2d').getImageData(0, 0, img.width, img.height).data); return x >= 0 && y >= 0 && x < img.width && y < img.height && d[(y * img.width + x) * 4 + 3] > 60; };
// the same picture with the element running through it and out of its edges
function charged(img, elem, f = Math.floor(G.t * 10) % INFUSE_FRAMES, how = 1) {
  const all = img.charged || (img.charged = {}), key = elem + f + (how < 1 ? Math.round(how * 6) : '');
  if (all[key]) return all[key];
  const { dark, mid, light, white } = INFUSE[elem], P = 7, W = img.width, H = img.height, c = makeCanvas(W + P * 2, H + P * 2), g = c.getContext('2d'), R = WILD.rnd;
  const put = (x, y, col, a = 1) => { g.globalAlpha = a; g.fillStyle = col; g.fillRect(x + P, y + P, 1, 1); }, on = (x, y) => inked(img, x, y);
  g.drawImage(img, P, P);
  for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) {
    if (R(x, y, 5) > how) continue;
    if (on(x, y)) { // inside: a wave of light travels through the thing
      const q = ((x + y * 1.4 + (elem === 'fire' ? f * 3 : elem === 'ice' ? 0 : f * 7)) % 24 + 24) % 24, edge = !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1);
      if (edge) put(x, y, dark, .9); else put(x, y, q < 3 ? white : q < 7 ? light : mid, q < 7 ? .9 : .42);
      continue;
    }
    if (!(on(x - 1, y) || on(x + 1, y) || on(x, y + 1) || on(x, y - 1))) continue;
    if (elem === 'fire') { if (!on(x, y + 1)) { put(x, y, dark, .5); continue; } const n = Math.floor(R(x, 3, f) * 5.5); for (let k = 0; k <= n; k++) put(x, y - k, k > n * .6 ? dark : k > n * .25 ? mid : light); }
    else if (elem === 'ice') { const s = R(x, y, 9); put(x, y, s > .5 ? light : mid, .85);
      if (s > .8) { const dx = on(x - 1, y) ? 1 : on(x + 1, y) ? -1 : 0, dy = on(x, y + 1) ? -1 : dx ? 0 : 1, n = 2 + Math.floor(R(y, x, 4) * 3);
        for (let k = 1; k <= n; k++) put(x + dx * k, y + dy * k, k === n ? white : light); }
      if (s < .05 && f === Math.floor(R(x, y, 2) * 8)) { put(x, y, white); put(x - 1, y, white); put(x + 1, y, white); put(x, y - 1, white); put(x, y + 1, white); } }
    else if (R(x, y, f + 20) > .93) { let a = x, b = y; for (let k = 0; k < 6; k++) { put(a, b, k > 3 ? mid : white); a += Math.round((R(k, x, f) - .5) * 2.8); b += Math.round((R(x, k, f + 3) - .5) * 2.8); } } else if (R(x, y, f + 40) > .6) put(x, y, mid, .6);
  }
  g.globalAlpha = 1;
  return all[key] = c;
}
const infusedSprite = (w, angle) => w.infused ? charged(weaponSprite(artKey(w), angle), w.infused) : weaponSprite(artKey(w), angle);

// ---------- On whoever is struck ----------
// fire and ice show on the creature itself: it turns red while it burns, white while it is frozen
// (repainted tone by tone, so that its shadows and its dark outline stay and it never fades into the floor)
const TINTS = { fire: [[[38, 6, 6], [176, 34, 18], [255, 120, 56], [255, 214, 140]], .78], ice: [[[22, 44, 74], [126, 172, 204], [214, 238, 250], [255, 255, 255]], .88] };
function afflicted(img, m) { // called by drawCreature on the picture of the moment
  const elem = suffering(m), t = TINTS[elem]; if (!t) return img;
  const beat = elem === 'fire' ? Math.floor(G.t * 7) % 3 : 0, all = img.hurt || (img.hurt = {}), key = elem + beat;
  if (all[key]) return all[key];
  const c = makeCanvas(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data, [ramp, how] = t, mix = how - beat * .1;
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const l = Math.min(.999, Math.pow((d[i] * .35 + d[i + 1] * .5 + d[i + 2] * .15) / 255, .62)) * 3, a = ramp[Math.floor(l)],
        b = ramp[Math.floor(l) + 1], f = l % 1; for (let k = 0; k < 3; k++) d[i + k] = d[i + k] * (1 - mix) + (a[k] + (b[k] - a[k]) * f) * mix; }
  g.putImageData(im, 0, 0); c.pad = img.pad; return all[key] = c;
}
// lightning runs over it for an instant
const HURT = {
  bolt(m, sx, sy, h) { const { mid, white } = INFUSE.bolt; for (let j = 0; j < 3; j++) { let x = sx + (Math.random() - .5) * m.r * 50, y = sy - Math.random() * h; for (let k = 0; k < 7; k++) { dotAt(x, y, k % 2 ? white : mid); x += rand(-2, 2) * U; y += rand(-2, 2) * U; } } },
};
function leap(a, b, t = .28) { // the discharge, from one to the next
  fxAdd(t, { light: { x: b.x, y: b.y, r: 2.4, c: '#ffe95c', p: .25 }, air: k => { const [ax, ay] = scr(a.x, a.y), [bx, by] = scr(b.x, b.y), pts = [];
          for (let i = 0; i <= 8; i++) { const q = i / 8, s = i && i < 8 ? 9 : 0; pts.push([ax + (bx - ax) * q + rand(-s, s), ay - 16 + (by - ay) * q + rand(-s, s) - Math.sin(q * Math.PI) * 16]); }
          ctx.globalAlpha = fade(k, .4); pixelLine(pts, '#b8860c', 7); pixelLine(pts, '#ffd83c', 4); pixelLine(pts, '#ffffff', 2); ctx.globalAlpha = 1; } });
}
// what the element does when a blow lands: the same call for any weapon
const INFUSE_RULE = { burn: .5, burnFor: 3, slowFor: 2.5, leaps: 3, reach: 4.5, leapShare: .4 };
function infusedHit(m, elem, total) {
  m.struckBy = { elem, t: G.t };
  if (elem === 'fire') { m.ignite = { dps: Math.max(m.ignite?.dps || 0, total * INFUSE_RULE.burn / INFUSE_RULE.burnFor), t: INFUSE_RULE.burnFor }; burst(m.x, m.y, '#ff8a2a', 6); }
  if (elem === 'ice') { m.chill = Math.max(m.chill, INFUSE_RULE.slowFor); burst(m.x, m.y, '#c4f2ff', 6); }
  if (elem === 'bolt') { const done = new Set([m]); let from = m; for (let i = 0; i < INFUSE_RULE.leaps; i++) {
        const next = G.zone.mobs.filter(o => o.hp > 0 && !hiding(o) && !done.has(o) && dist(from, o) < INFUSE_RULE.reach).sort((a, b) => dist(from, a) - dist(from, b))[0]; if (!next) break; leap(from, next);
        done.add(next); const d = total * INFUSE_RULE.leapShare; next.hp -= d; next.flash = .08; next.struckBy = { elem, t: G.t }; floatText(next.x, next.y, Math.round(d), '#ffe95c');
        if (next.hp <= 0) killMob(next); from = next; } }
}
const suffering = m => m.pain !== undefined ? m.pain : m.ignite && m.struckBy?.elem === 'fire' ? 'fire' : m.chill > 0 && m.struckBy?.elem === 'ice' ? 'ice' : m.struckBy?.elem === 'bolt' && G.t - m.struckBy.t < .5 ? 'bolt' : null;

// ---------- The three rituals ----------
// one action for all: the weapon goes up, goes where the element is, comes back full of it
const RITE = { time: 4.2 };
const RITE_ART = {
  fire: () => paint(64, 64, g => { const { at, quad, line, box } = isoKit(g, 32, 42), T = ['#6a5056', '#483238', '#2e1e22'], H = 11;
    box(-1.05, -1.05, 1.05, 1.05, 0, 3, '#4a3238', '#34242a', '#22161a'); box(-.85, -.85, .85, .85, 3, H, ...T);
      for (const k of [-.4, .05, .5]) { line('#160e12', [k, .85, 3], [k, .85, H - 1]); line('#160e12', [.85, k, 3], [.85, k, H - 1]); } line('#84646a', [-.85, .85, H], [.85, .85, H]);
      line('#84646a', [.85, -.85, H], [.85, .85, H]);
    for (const [c, r, h] of [['#160e12', .7, H], ['#a8381c', .64, H - 1], ['#ff8a1e', .5, H - 1], ['#ffd060', .26, H - 1]]) quad(c, [[-r, -r, h], [r, -r * .9, h], [r * .9, r, h], [-r, r * .9, h]]);
    for (const [u, v, h] of [[-.85, -.85, 17], [.85, -.85, 12], [-.85, .85, 9], [.85, .85, 7]]) { const [x, y] = at(u, v, H); g.p('#160e12', [[x - 3, y + 2], [x, y - h], [x + 3, y + 2]]); g.p('#84646a', [[x - 2, y + 1], [x, y - h + 2], [x, y + 2]]); }
    for (const [k, h] of [[-.3, 4], [.45, 6]]) { line('#ff8a1e', [k, .85, H], [k, .85, h], 2); line('#ffd060', [k, .85, H], [k, .85, h + 2]); } }),
  ice: () => paint(64, 64, g => { const { at, quad, line, box } = isoKit(g, 32, 42), H = 11;
    const spike = (u, v, h, w) => { const [x, y] = at(u, v); g.p('#3c7cac', [[x - w, y], [x - w * .6, y - h * .7], [x, y - h], [x + w, y - h * .6], [x + w, y]]);
          g.p('#a4dcf0', [[x - w + 1, y - 1], [x - w * .5, y - h * .7], [x, y - h + 1], [x + 1, y - 1]]); g.r('#ffffff', x - 1, y - h * .7, 1, h * .4); };
    for (const q of [[-.95, -.95, 30, 5], [-.25, -1.1, 24, 4], [-1.1, -.2, 20, 4], [1, -1.05, 17, 4]]) spike(...q);
    box(-1.05, -1.05, 1.05, 1.05, 0, 2, '#dff6fc', '#82bcd4', '#5c98b8'); box(-.8, -.8, .8, .8, 2, H, '#c4ecf8', '#74b8d8', '#4484b0'); line('#ffffff', [-.8, .8, H], [.8, .8, H]);
      line('#ffffff', [.8, -.8, H], [.8, .8, H]); quad('#a4dcf0', [[-.7, .8, 10], [-.25, .8, 10], [-.5, .8, 4], [-.7, .8, 5]]); line('#2c6090', [.2, .8, 9], [.5, .8, 3]);
      line('#2c6090', [.8, .2, 9], [.8, -.3, 4]); quad('#1c3c64', [[-.3, -.12, H], [.3, -.12, H], [.3, .12, H], [-.3, .12, H]]);
    for (const q of [[-.95, 1.05, 9, 3], [1.1, 1, 11, 4], [1.25, .3, 7, 3]]) spike(...q); }),
  bolt: () => paint(110, 118, g => { const { at, quad, line, box } = isoKit(g, 55, 84);
    box(-2, -2, 2, 2, 0, 4, '#64748f', '#4a5876', '#323e58'); box(-1.5, -1.5, 1.5, 1.5, 4, 8, '#8090ac', '#5a6a88', '#3e4c68');
      for (const k of [-.5, .5]) { line('#5a6a88', [-1.5, k, 8], [1.5, k, 8]); line('#5a6a88', [k, -1.5, 8], [k, 1.5, 8]); } quad('#c89a50', [[-.5, -.5, 8], [.5, -.5, 8], [.5, .5, 8], [-.5, .5, 8]]);
      quad('#ffe95c', [[-.2, -.2, 8], [.2, -.2, 8], [.2, .2, 8], [-.2, .2, 8]]);
    for (const [u, v, h] of [[-1.75, -1.75, 62], [1.75, -1.75, 46], [-1.75, 1.75, 46]]) { const [x, y] = at(u, v, 4); g.r('#28324a', x - 4, y - 8, 9, 9); g.r('#8090ac', x - 3, y - 8, 4, 8);
        g.r('#3c2c14', x - 1, y - h, 4, h - 6); g.r('#c89a50', x, y - h, 2, h - 6); g.r('#8a6430', x - 4, y - h * .7, 10, 2); g.r('#8a6430', x - 3, y - h * .5, 8, 2);
        g.r('#ffe95c', x - 1, y - h - 4, 4, 5); g.r('#ffffff', x, y - h - 3, 2, 2); } }),
};
const riteSprite = elem => sprite('rite:' + elem, () => WILD.aged(RITE_ART[elem](), { moss: 0, grain: .7, cool: .1 }));
// z.rite = { elem, x, y, t }: the hero stands on the left of the altar (for lightning, on it)
function drawRite(o) {
  const TOP = 21, p = G.p, w = p.equip.weapon, { elem } = o, c = INFUSE[elem], q = o.t === null ? 0 : clamp(o.t / RITE.time, 0, 1), [ax, ay] = scr(o.x, o.y), sky = elem === 'bolt', ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  glow(o.x, o.y, sky ? 40 : 22, 4.2 * flicker(3), c.mid, .26, .8); blit(riteSprite(elem), ax, ay, { lift: sky ? 33 : 22 });
  if (elem === 'fire') embers(ax, ay - TOP, 10, 34, 80);
  // up, down into it, held there, out again, shown to the world
  const up = ease(q / .18), into = sky ? 0 : ease((q - .22) / .1) * (1 - ease((q - .62) / .1)), full = sky ? (q > .5 ? 1 : 0) : clamp((q - .34) / .26, 0, 1), show = ease((q - .74) / .08);
  const sx = sky ? ax : ax - 32, sy = sky ? ay - 16 : ay + 15, body = heroSprite(lookOf(p), false, 0, false, -1, true), down = Math.PI / 2, high = -Math.PI / 2;
  const [wx, wy] = [o.x + (sky ? 0 : -.25), o.y + (sky ? 0 : 1.05)]; shadow(wx, wy, .4);
  const shake = into > .9 && q < .6 ? Math.round(Math.random()) * U : 0, hx = sx + (sky ? 8 : 12 + (1 - show) * 16 * up) + shake, hy = sy - HOLD.y - up * 28 + (sky ? 0 : into * 5), turn = sky ? high : high + Math.PI * ease((q - .1) / .1) * (1 - show);
  blit(body, sx, sy, { lift: 2, flip: true });
  let img = weaponSprite(artKey(w), turn); if (full > 0) img = charged(img, elem, undefined, full);
  ctx.save(); if (into > 0) { ctx.beginPath(); ctx.rect(ax - 300, ay - 400, 600, 400 - TOP); ctx.clip(); } blit(img, hx, hy + img.height * U / 2); ctx.restore();
  drawSleeve(sx + HOLD.shoulderX, sy - HOLD.shoulderY, hx, hy, (BODIES[lookOf(p)[1]] || BODIES.none).body, 1); drawFist(hx, hy);
  // the thing it costs flies in first
  if (q > 0 && q < .2) { const k = q / .2, x = sx + (ax - sx) * k + (sky ? 0 : 6), y = sy - 34 - Math.sin(k * Math.PI) * 34 + (sky ? k * 26 : 0);
      for (const [i, r] of [3, 4, 5, 4, 3, 2, 1].entries()) for (let d = -r + 1; d < r; d++) dotAt(x + d * U, y + (i - 3) * U, d < 0 ? c.light : d > r - 2 ? c.dark : c.mid);
      dotAt(x - U, y - 2 * U, '#ffffff'); }
  if (elem === 'fire' && into > .3) { for (let i = 0; i < 16; i++) { const k = (G.t * 1.9 + i / 16) % 1, d = (i % 2 ? 1 : -1) * (4 + (i * 7) % 22) * k; dotAt(hx + d, ay - TOP - Math.sin(k * Math.PI) * (14 + i % 5 * 7), k < .4 ? c.white : k < .7 ? c.light : c.mid, i % 3 ? 1 : 2); } }
  if (elem === 'ice' && into > .3) { const n = clamp((q - .3) / .25, 0, 1) * (1 - ease((q - .62) / .04));
      for (let i = 0; i < 9; i++) { const x = hx + (i - 4) * 4, H = n * (26 - Math.abs(i - 4) * 4 + (i % 2) * 8);
        for (let k = 0; k < H; k += U) { const half = Math.round(2 * (1 - k / H)); for (let d = -half; d <= half; d++) { ctx.fillStyle = k + U >= H ? c.white : d < 0 ? c.light : c.mid;
          ctx.globalAlpha = .82; ctx.fillRect(snap(x + d * U), snap(ay - TOP - k), U, U); } } } ctx.globalAlpha = 1; }
  const since = q - (sky ? .5 : .62);
  if (!sky && since > 0 && since < .12) { const k = since / .12; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.28, r = (20 + i % 4 * 9) * k; dotAt(ax + Math.cos(a) * r, ay - TOP - 4 + Math.sin(a) * r * .6 - Math.sin(k * 3.1) * 16, i % 2 ? c.white : c.light, i % 3 ? 2 : 1); } }
  if (sky) { const tip = hy - 34, near = clamp((q - .3) / .2, 0, 1); if (q > .25 && q < .5) for (let i = 0; i < 3; i++) if (Math.random() < near) {
        const [rx, ry] = [[0, -98], [84, -66], [-84, -66]][i], pts = [[ax + rx, ay + ry]];
        for (let k = 1; k < 5; k++) pts.push([ax + rx + (hx - ax - rx) * k / 5 + rand(-6, 6), ay + ry + (tip - ay - ry) * k / 5 + rand(-6, 6)]); pts.push([hx, tip]); pixelLine(pts, c.mid, 2); }
    if (since > 0 && since < .15 && Math.floor(since * 60) % 3 < 2) { const pts = [[hx, tip]]; for (let k = 1; k < 10; k++) pts.push([hx + rand(-16, 16), tip - k * 34]);
        ctx.globalAlpha = since < .03 ? .5 : .12; ctx.fillStyle = '#fff8d0'; ctx.fillRect(-4000, -4000, 9000, 9000); ctx.globalAlpha = 1; pixelLine(pts, '#b8860c', 14); pixelLine(pts, '#ffd83c', 8);
        pixelLine(pts, '#ffffff', 4); pixelLine([pts[4], [pts[4][0] + 30, pts[4][1] + 24], [pts[4][0] + 40, pts[4][1] + 60]], '#ffe95c', 3); } }
}
