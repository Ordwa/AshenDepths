'use strict';
// Animations of the second attacks and of the abilities carried by items. An effect of type 'anim'
// lives for a moment; `ground` paints under the figures, `air` over them; k goes from 0 to 1.

const fxAdd = (t, o) => G.zone.fx.push({ type: 'anim', t, max: t, ...o });
const dotAt = (x, y, color, s = 1) => { ctx.fillStyle = color; ctx.fillRect(snap(x - s * U / 2), snap(y - s * U / 2), U * s, U * s); };
const stroke2 = (pts, color, w) => pixelLine(pts, color, w);
const ell = (sx, sy, r, color, w) => { pixelOval(sx, sy, r, r / 2); if (w) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(); } else { ctx.fillStyle = color; ctx.fill(); } };
const seeds = n => Array.from({ length: n }, (_, i) => ({ a: i / n * Math.PI * 2 + Math.random() * .5, d: .5 + Math.random() * .5, s: Math.random() }));
const fade = (k, from = .6) => clamp((1 - k) / (1 - from), 0, 1);

// ---- bursts used by several powers ----
function fireBurst(x, y, r) {
  const bits = seeds(16);
  fxAdd(.55, {
    light: { x, y, r: r * 2.4, c: '#ff7a2a', p: .3 },
    ground: k => { const [sx, sy] = scr(x, y); ctx.globalAlpha = fade(k, .3) * .7; ell(sx, sy, r * 40 * Math.min(1, k * 2.5), '#3a1a0a'); ctx.globalAlpha = 1; },
    air: k => {
      const [sx, sy] = scr(x, y), R = r * 36 * Math.min(1, .25 + k * 2.2);
      ctx.globalAlpha = fade(k, .35);
      for (const [c, m] of [['#c8351c', 1], ['#ff7a20', .74], ['#ffd24a', .46], ['#fff6d0', .22]]) { ctx.fillStyle = c; pixelRound(sx, sy - 14, R * m * (1 - k * .5), 0, 7); ctx.fill(); }
      for (const b of bits) dotAt(sx + Math.cos(b.a) * R * (1 + k) * b.d, sy - 14 + Math.sin(b.a) * R * b.d - Math.sin(k * 3.14) * 22 * b.s, b.s > .5 ? '#ffd24a' : '#ff7a20', 2);
      ctx.globalAlpha = fade(k, .5) * .5; ctx.fillStyle = '#4a4248';
      for (const b of bits.slice(0, 6)) { pixelRound(sx + Math.cos(b.a) * R * .7, sy - 20 - k * 40 * b.d, 6 + k * 8, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    },
  });
}
function cracks(x, y, r, color = '#1c120c') {
  const arms = seeds(9);
  fxAdd(.8, {
    ground: k => {
      const [sx, sy] = scr(x, y), g = Math.min(1, k * 4);
      ctx.globalAlpha = fade(k);
      for (const a of arms) { const L = r * 44 * a.d * g, c = Math.cos(a.a), s = Math.sin(a.a) / 2; stroke2([[sx, sy], [sx + c * L * .4 - s * 8, sy + s * L * .4 + c * 4], [sx + c * L * .7 + s * 8, sy + s * L * .7 - c * 4], [sx + c * L, sy + s * L]], color, U * 1.4); }
      ell(sx, sy, r * 46 * g, '#e8b070', U); ctx.globalAlpha = 1;
    },
    air: k => { const [sx, sy] = scr(x, y); ctx.globalAlpha = fade(k); for (const a of arms) { const d = r * 34 * a.d * Math.min(1, k * 2);
            const up = Math.sin(Math.min(1, k * 1.4) * 3.14) * (20 + 24 * a.s); dotAt(sx + Math.cos(a.a) * d, sy + Math.sin(a.a) * d / 2 - up, a.s > .5 ? '#8a7a68' : '#5a4a3a', a.s > .5 ? 3 : 2); }
          ctx.globalAlpha = 1; },
  });
}
function iceSpikes(x, y, r, n = 14, time = .65) {
  const spikes = seeds(n);
  fxAdd(time, {
    light: { x, y, r: r * 1.9, c: '#7fd4ff', p: .16 },
    ground: k => { const [sx, sy] = scr(x, y); ctx.globalAlpha = fade(k) * .6; ell(sx, sy, r * 42 * Math.min(1, k * 3), '#bfefff'); ell(sx, sy, r * 42 * Math.min(1, k * 2.2), '#ffffff', U * 1.5); ctx.globalAlpha = 1; },
    air: k => {
      const [sx, sy] = scr(x, y), grow = Math.min(1, k * 5);
      ctx.globalAlpha = fade(k);
      for (const s of spikes) {
        const d = r * 40 * s.d, px = sx + Math.cos(s.a) * d, py = sy + Math.sin(s.a) * d / 2, h = (20 + 26 * s.s) * grow;
        pixelPoly([[px - 6, py], [px, py - h], [px + 6, py]], '#3f8fc4'); pixelPoly([[px - 6, py], [px, py - h], [px + 1, py]], '#8fd8ff');
        ctx.fillStyle = '#ffffff'; ctx.fillRect(snap(px - U), snap(py - h * .7), U, h * .4);
      }
      ctx.globalAlpha = 1;
    },
  });
}
function fallingArrows(x, y, r) {
  const arrows = seeds(9);
  fxAdd(.45, {
    ground: k => { const [sx, sy] = scr(x, y); ctx.globalAlpha = fade(k) * .7; ell(sx, sy, r * 40, '#cfe0a0', U); ctx.globalAlpha = 1; },
    air: k => {
      const [sx, sy] = scr(x, y), fall = Math.min(1, k * 2.4);
      ctx.globalAlpha = fade(k, .7);
      for (const a of arrows) {
        const px = sx + Math.cos(a.a) * r * 36 * a.d, py = sy + Math.sin(a.a) * r * 18 * a.d, h = (1 - fall) * (120 + 60 * a.s);
        if (fall < 1) stroke2([[px + h * .25, py - h - 14], [px, py - h - 5]], 'rgba(255,255,255,.3)', U); dotAt(px, py - h, '#eef4ff', 2); dotAt(px + U, py - h - U, '#a9b7d1', 2);
        if (fall >= 1 && k < .75) dotAt(px, py + 2, '#d8c8a0', 3);
      }
      ctx.globalAlpha = 1;
    },
  });
}
function meteorFall(x, y, r, delay, colors = ['#ff9a30', '#ffd24a', '#5a2a18']) {
  const tail = seeds(14);
  fxAdd(delay, { air: k => {
    const [sx, sy] = scr(x, y), q = 1 - k, px = sx + q * 190, py = sy - 16 - q * 380;
    for (let i = tail.length - 1; i >= 0; i--) { const b = tail[i], t = i / tail.length; ctx.globalAlpha = 1 - t; ctx.fillStyle = t < .4 ? colors[1] : colors[0]; pixelRound(px + t * 70 + Math.sin(G.t * 30 + i) * 4, py - t * 140, (1 - t) * 15 * r / 2.5, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.fillStyle = colors[2]; pixelRound(px, py, 7 * r, 0, 7); ctx.fill();
    for (const b of tail.slice(0, 5)) dotAt(px + Math.cos(b.a) * 4 * r, py + Math.sin(b.a) * 4 * r, colors[1], 2);
  } });
}
function lightning(x, y, big) {
  fxAdd(.3, { light: { x, y, r: big ? 5 : 3, c: '#ffe95c', p: .28 }, air: k => {
    const [sx, sy] = scr(x, y), top = sy - (big ? 210 : 130);
    const pts = [[sx, sy - 6]];
    for (let i = 1; i <= 7; i++) pts.push([sx + rand(-14, 14), sy - 6 + (top - sy) * i / 7]);
    ctx.globalAlpha = fade(k, .3);
    stroke2(pts, 'rgba(255,233,92,.45)', 9); stroke2(pts, '#ffe95c', 4); stroke2(pts, '#ffffff', 1.5);
    stroke2([pts[3], [pts[3][0] + 26, pts[3][1] + 16], [pts[3][0] + 34, pts[3][1] + 40]], '#ffe95c', 2);
    ell(sx, sy, 10 + k * 30, '#fff7c0', 2); ctx.globalAlpha = 1;
  } });
}

// ---- what starts when a power is used; `from` is where the hero stood ----
function skillFx(info, from, target) {
  const p = G.p, id = info.id, r = info.radius, to = { x: p.x, y: p.y };
  const ang = Math.atan2(target.y - from.y, target.x - from.x), td = Math.hypot(target.x - from.x, target.y - from.y);
  const at = max => ({ x: from.x + Math.cos(ang) * Math.min(td, max), y: from.y + Math.sin(ang) * Math.min(td, max) });
  if (id === 'charge') {
    const bits = seeds(18);
    fxAdd(.4, {
      ground: k => { const [ax, ay] = scr(from.x, from.y), [bx, by] = scr(to.x, to.y); ctx.globalAlpha = fade(k, .2);
        for (const o of [-10, 0, 10]) stroke2([[ax + (bx - ax) * k * .6, ay + (by - ay) * k * .6 + o - 14], [bx, by + o - 14]], o ? '#ffb060' : '#ffffff', o ? U : U * 2);
        for (const b of bits) dotAt(ax + (bx - ax) * b.d + Math.cos(b.a) * 16 * (1 + k), ay + (by - ay) * b.d + Math.sin(b.a) * 6 - k * 12, '#c9b08a', 3);
        ctx.globalAlpha = 1; },
      air: k => { const [sx, sy] = scr(to.x, to.y), R = 14 + k * 46; ctx.globalAlpha = fade(k, .2);
            for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; stroke2([[sx + Math.cos(a) * R * .4, sy - 16 + Math.sin(a) * R * .3], [sx + Math.cos(a) * R, sy - 16 + Math.sin(a) * R * .65]],
              i % 2 ? '#ffd24a' : '#ffffff', U * 1.4); } ctx.globalAlpha = 1; },
    });
  } else if (id === 'whirl') {
    fxAdd(.26, { air: k => {
      const [sx, sy] = scr(p.x, p.y), R = r * 38;
      for (let i = 0; i < 3; i++) {
        const a0 = G.t * 17 + i * 2.094, pts = [];
        for (let j = 0; j <= 8; j++) { const a = a0 - j * .17; pts.push([sx + Math.cos(a) * R, sy - 14 + Math.sin(a) * R * .5]); }
        ctx.globalAlpha = .85; stroke2(pts, '#aebbd4', U * 3); stroke2(pts.slice(0, 5), '#ffffff', U * 1.5); ctx.globalAlpha = 1;
      }
    } });
  } else if (id === 'volley' || id === 'relic_ossan') {
    const bits = seeds(14), bone = id !== 'volley';
    fxAdd(.3, { air: k => { const [sx, sy] = scr(from.x, from.y); ctx.globalAlpha = fade(k, .2);
      for (const b of bits) { const a = bone ? b.a : Math.atan2(isoY(Math.cos(ang), Math.sin(ang)), isoX(Math.cos(ang), Math.sin(ang))) + (b.s - .5) * 1.1, d = 14 + k * 60 * b.d;
        stroke2([[sx + Math.cos(a) * d * .5, sy - 18 + Math.sin(a) * d * .35], [sx + Math.cos(a) * d, sy - 18 + Math.sin(a) * d * .7]], bone ? '#f7f2e0' : '#dff0c0', U); }
      if (bone) { dotAt(sx, sy - 52 - k * 20, '#f7f2e0', 6); dotAt(sx - 3, sy - 53 - k * 20, '#1c1418', 1.5); dotAt(sx + 3, sy - 53 - k * 20, '#1c1418', 1.5); }
      ctx.globalAlpha = 1; } });
  } else if (id === 'frostnova' || id === 'relic_brina') iceSpikes(to.x, to.y, r, id === 'relic_brina' ? 28 : 22);
  else if (id === 'vault') {
    // a frost circle opens where the hero stood and stays on the floor while he is away
    iceSpikes(from.x, from.y, r * .85, 18, 1.2);
    fxAdd(.5, { ground: k => { const [sx, sy] = scr(from.x, from.y); ctx.globalAlpha = 1 - k; ell(sx, sy, r * 44 * k, '#eefaff', U * 3); ell(sx, sy, r * 34 * k, '#79c8ee', U * 2); ctx.globalAlpha = 1; } });
  }
  else if (id === 'warcry') fxAdd(.55, { ground: k => { const [sx, sy] = scr(to.x, to.y);
          for (let i = 0; i < 3; i++) { const q = clamp(k * 1.6 - i * .2, 0, 1); if (q <= 0 || q >= 1) continue; ctx.globalAlpha = 1 - q;
          ell(sx, sy, q * r * 44, i % 2 ? '#ffd24a' : '#ff6a3a', U * 2.5); } ctx.globalAlpha = 1; },
    air: k => { const [sx, sy] = scr(p.x, p.y); ctx.globalAlpha = fade(k); for (let i = 0; i < 6; i++) { const x = sx - 20 + i * 8, h = 20 + (i % 3) * 8; stroke2([[x, sy - 30 - k * 26], [x, sy - 30 - k * 26 - h * .4]], '#ff8a4a', U); } ctx.globalAlpha = 1; } });
  else if (id === 'meteor' || id === 'relic_ignar') meteorFall(at(11).x, at(11).y, r, .9);
  else if (id === 'relic_gorran') {
    const c = at(3);
    fxAdd(.4, { air: k => { const [sx, sy] = scr(c.x, c.y), y = sy - 20 - (1 - k * k) * 150; ctx.save(); ctx.translate(sx, y); ctx.rotate(-.9 + k * .9);
      ctx.fillStyle = '#8a5a30'; ctx.fillRect(-4, -54, 8, 46); ctx.fillStyle = '#5f6b86'; ctx.fillRect(-28, -14, 56, 30); ctx.fillStyle = '#a9b7d1'; ctx.fillRect(-28, -14, 56, 9); ctx.fillStyle = '#ff8a2a'; ctx.fillRect(-28, 9, 56, 7); ctx.restore(); } });
  } else if (id === 'relic_wormmother') {
    const bubbles = seeds(22);
    fxAdd(1.1, { ground: k => { const [sx, sy] = scr(to.x, to.y); ctx.globalAlpha = fade(k) * .55; const w = Math.min(1, k * 2.5); ell(sx, sy, r * 42 * w, '#3f8a2a'); ell(sx, sy, r * 42 * w, '#c9e86a', U * 2); ctx.globalAlpha = 1; },
      air: k => { const [sx, sy] = scr(to.x, to.y); for (const b of bubbles) { const q = (k * 2 + b.s) % 1; ctx.globalAlpha = (1 - q) * fade(k);
              ctx.fillStyle = b.s > .5 ? '#c9e86a' : '#77c24a'; pixelRound(sx + Math.cos(b.a) * r * 36 * b.d, sy + Math.sin(b.a) * r * 18 * b.d - q * 34, 2 + b.s * 4, 0, 7); ctx.fill(); }
            ctx.globalAlpha = 1; } });
  } else if (id === 'relic_vaelith') {
    const vortex = (c, delay) => fxAdd(.45 + delay, { air: k => { const q = clamp((k * (.45 + delay) - delay) / .45, 0, 1); if (!q) return; const [sx, sy] = scr(c.x, c.y); ctx.globalAlpha = fade(q);
      ctx.fillStyle = '#140a2a'; pixelOval(sx, sy - 20, 20 * (1 - q * .5), 30 * (1 - q * .5), 0, 0, 7); ctx.fill();
      for (let i = 0; i < 26; i++) { const a = i * .5 - q * 12, d = (i / 26) * 46 * (1 - q * .3); dotAt(sx + Math.cos(a) * d * .7, sy - 20 + Math.sin(a) * d, i % 2 ? '#d8c0ff' : '#9a5cff', 2); } ctx.globalAlpha = 1; } });
    vortex(from, 0); vortex(to, .12);
  } else if (id === 'relic_karg') {
    const hooked = G.zone.mobs.filter(m => m.hp > 0 && dist(from, m) < r + 1).map(m => ({ x: m.x, y: m.y, m }));
    fxAdd(.45, { air: k => { const [ax, ay] = scr(from.x, from.y); ctx.globalAlpha = fade(k);
      for (const h of hooked) { const [bx, by] = scr(h.m.x, h.m.y), q = Math.min(1, k * 4), ex = ax + (bx - ax) * q, ey = ay + (by - ay) * q; const n = 10;
          for (let i = 0; i <= n; i++) dotAt(ax + (ex - ax) * i / n, ay - 18 + (ey - ay) * i / n + Math.sin(i * 3 + G.t * 30) * 2, i % 2 ? '#a9b7d1' : '#5f6b86', 2.5);
          stroke2([[ex, ey - 22], [ex + 9, ey - 14], [ex + 2, ey - 8]], '#eef4ff', U * 1.6); }
      ell(ax, ay, 20 + k * 40, '#c8453a', U * 2); ctx.globalAlpha = 1; } });
  } else if (id === 'relic_stormeye') {
    fxAdd(.5, { air: k => { const [sx, sy] = scr(from.x, from.y), y = sy - 74; ctx.globalAlpha = fade(k); ctx.fillStyle = '#fff7c0'; pixelOval(sx, y, 26, 13 * Math.min(1, k * 5), 0, 0, 7);
            ctx.fill(); ctx.fillStyle = '#2f86bd'; pixelRound(sx, y, 9 * Math.min(1, k * 5), 0, 7); ctx.fill(); dotAt(sx, y, '#140a2a', 4); ctx.globalAlpha = 1; } });
    for (const m of G.zone.mobs.filter(m => m.hp > -1e9 && dist(from, m) < 10).slice(0, 6)) lightning(m.x, m.y, true);
  }
  else if (id === 'rain') fallingArrows(at(10).x, at(10).y, r);
}

// ---- when a delayed blow or a projectile of those powers lands ----
function hazardFx(h) {
  const id = h.info && h.info.id;
  if (id === 'slam') cracks(h.x, h.y, h.r);
  else if (id === 'relic_gorran') { cracks(h.x, h.y, h.r, '#ff6a14'); fireBurst(h.x, h.y, h.r * .8); }
  else if (id === 'meteor' || id === 'relic_ignar') { fireBurst(h.x, h.y, h.r); cracks(h.x, h.y, h.r, '#ff6a14'); }
  else if (id === 'rain') fallingArrows(h.x, h.y, h.r);
}
function shotFx(s) {
  if (s.info && (s.info.id === 'fireball' || s.info.id === 'explosive')) fireBurst(s.x, s.y, s.explode);
}
// what a projectile does on the one foe it strikes
function shotHit(s) {
  const id = s.info && s.info.id;
  if (id === 'spark') burst(s.x, s.y, s.color, 8);
  else if (id === 'fireball') { sfx('boom'); burst(s.x, s.y, s.color, 14); fireBurst(s.x, s.y, .9); }
}
// a burning or glowing trail behind the big projectiles
function shotTrail(s, sx, sy) {
  const id = s.info && s.info.id;
  if (id !== 'fireball' && id !== 'explosive') return;
  const l = Math.hypot(isoX(s.vx, s.vy), isoY(s.vx, s.vy)) || 1, dx = isoX(s.vx, s.vy) / l, dy = isoY(s.vx, s.vy) / l;
  for (let i = 9; i >= 1; i--) { ctx.globalAlpha = 1 - i / 10; ctx.fillStyle = i < 4 ? '#ffd24a' : '#ff6a14'; pixelRound(sx - dx * i * 6 + rand(-2, 2), sy - 18 - dy * i * 6 + rand(-2, 2), (10 - i) * (id === 'fireball' ? 1.1 : .7), 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
}

// what is drunk or applied rises round the hero in its own colour
const DRINK_COLORS = { bandage: ['#ffd0d0', '#ffffff'], life: ['#ff4a3a', '#ff9a8a'], mana: ['#3f7fe0', '#9accff'], elixir: ['#9a5cff', '#d8c0ff'] };
function drinkFx(kind) {
  const colors = DRINK_COLORS[kind];
  if (!colors) return;
  const p = G.p, bits = seeds(26);
  fxAdd(1.1, {
    ground: k => { const [sx, sy] = scr(p.x, p.y); ctx.globalAlpha = (1 - k) * .45; ell(sx, sy, 22 + k * 18, colors[0]); ctx.globalAlpha = 1; },
    air: k => {
      const [sx, sy] = scr(p.x, p.y);
      bits.forEach((b, i) => { // each one starts at its own moment and climbs past the head
        const q = (k - b.s * .35) / .65;
        if (q <= 0 || q >= 1) return;
        const x = sx + Math.cos(b.a + q * 2) * (8 + 16 * b.d), y = sy - 4 - q * (40 + 34 * b.d) + Math.sin(b.a) * 5;
        ctx.globalAlpha = 1 - q * q; ctx.fillStyle = colors[i % 2];
        const s = U * (q < .5 ? 2 : 1);
        ctx.fillRect(snap(x), snap(y), s, s);
        if (i % 5 === 0) { ctx.fillRect(snap(x - U), snap(y + U / 2), s + 2 * U, U / 2); ctx.fillRect(snap(x + U / 2), snap(y - U), U / 2, s + 2 * U); }
      });
      ctx.globalAlpha = 1;
    },
  });
}
