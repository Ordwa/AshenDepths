'use strict';
// Resting at the fire: the hero goes to the nearest log, sits facing the flames, warms his hands,
// rubs them now and then and, if left there, dozes off. The weapon waits stuck in the ground.

const SIT_TIME = .45;
const campFire = () => G.zone.decor?.find(d => d.type === 'fire');
function sitDown() {
  const p = G.p, logs = G.zone.decor.filter(d => d.type === 'log');
  const log = logs.sort((a, b) => dist(a, p) - dist(b, p))[0] || p, fire = campFire();
  p.satFrom = { x: p.x, y: p.y }; p.satAt = G.t; p.seat = { x: log.x + .04, y: log.y + .04 };
  p.sitting = true; p.act = null;
  if (fire) p.face = Math.atan2(fire.y - p.seat.y, fire.x - p.seat.x);
}
// the few steps to the log
function stepSit() {
  const p = G.p;
  if (!p.sitting || !p.seat) return;
  const k = clamp((G.t - p.satAt) / SIT_TIME, 0, 1), e = k * k * (3 - 2 * k);
  p.x = p.satFrom.x + (p.seat.x - p.satFrom.x) * e; p.y = p.satFrom.y + (p.seat.y - p.satFrom.y) * e;
}

// head and chest as they are dressed, with the legs folded
function sitSprite([head, body], back) {
  return sprite(`sit:${head}:${body}:${back}`, () => {
    const h = HEADS[head] || HEADS.none, b = BODIES[body] || BODIES.none, side = back ? 'back' : 'front';
    const legs = back ? ['....PPPPPP....', '...PPP..PPP...', '...BB....BB...'] : ['....PPPPPPP...', '....PPPPPPPPP.', '.........PPP..', '........BBBBB.'];
    const parts = [[h[side], h.pal], [b[side].slice(0, 5), b.pal], [legs, b.pal]];
    return paint(14, parts.reduce((n, [rows]) => n + rows.length, 0), g => {
      let y = 0;
      for (const [rows, pal] of parts) for (const row of rows) { [...row].forEach((ch, x) => { const color = pal[ch] || HERO_PAL[ch]; if (color) g.r(color, x, y); }); y++; }
    });
  });
}

function drawSitting(p, sx, sy) {
  const fire = campFire() || { x: p.x + 1, y: p.y };
  const fx = isoX(fire.x - p.x, fire.y - p.y), fy = isoY(fire.x - p.x, fire.y - p.y);
  const back = fy < -2, flip = fx < 0, dir = flip ? -1 : 1;
  const since = p.satAt === undefined ? 99 : G.t - p.satAt;
  // still standing while walking over
  if (since < SIT_TIME * .8) return blit(heroSprite(lookOf(p), back, 1 + Math.floor(G.t * 8) % 2), sx, sy, { flip, lift: 2 });
  const img = sitSprite(lookOf(p), back), settle = since < SIT_TIME * 1.6 ? 2 * (1 - (since - SIT_TIME * .8) / (SIT_TIME * .8)) : 0;
  const dozing = since > 9 && (since % 9) > 3.5;
  const breath = Math.sin(G.t * (dozing ? 1.1 : 2)) > .35 ? 1 : 0, flicker = Math.sin(G.t * 11) * .5 + Math.sin(G.t * 23) * .3;
  // the weapon, stuck in the ground on the side away from the flames
  const w = p.equip.weapon;
  if (w && !p.remote) { const held = weaponSprite(artKey(w), w.slot === 'bow' ? 0 : Math.PI / 2 - dir * .18), wx = sx - dir * 24; shadow(p.x - .3, p.y + .3, .18); blit(held, wx, sy - 12 + held.height * U / 2); }
  const y = sy - settle * U + (dozing ? U : 0);
  // the fire along the edge turned to it
  blit(tinted(img, '#ff9a3a'), sx + dir * U, y - breath * U, { flip, lift: 1, alpha: .55 + flicker * .15 });
  blit(img, sx, y - breath * U, { flip, lift: 1 });
  // arms stretched to the warmth, rubbed together every so often
  if (!back && !dozing) {
    const rub = (since % 5) > 3.6 ? (Math.floor(G.t * 10) % 2) * U : 0, hy = y - 5 * U - breath * U;
    const arm = (x0, y0, x1, y1) => { ctx.strokeStyle = OUT; ctx.lineWidth = U * 2.4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = (BODIES[lookOf(p)[1]] || BODIES.none).pal.C; ctx.lineWidth = U * 1.2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
    const handX = sx + dir * (20 + rub), handY = hy + 2 * U + rub;
    arm(sx + dir * 7, hy, handX, handY);
    ctx.fillStyle = OUT; ctx.fillRect(snap(handX - U), snap(handY - U), 3 * U, 3 * U); ctx.fillStyle = HERO_PAL.s; ctx.fillRect(snap(handX - U / 2), snap(handY - U / 2), 2 * U, 2 * U);
  }
  if (dozing) for (let i = 0; i < 3; i++) { // dozing off
    const q = (G.t * .45 + i / 3) % 1;
    ctx.globalAlpha = (1 - q) * .9; ctx.fillStyle = '#dfe8ff'; ctx.font = `700 ${10 + i * 3}px Georgia`; ctx.fillText('z', sx - dir * 6 + q * 22, y - 46 - q * 34);
    ctx.globalAlpha = 1;
  }
  // strength coming back, while there is some to get
  if (!p.remote && (p.life < p.stats.maxLife - 1 || p.mana < p.stats.maxMana - 1)) for (let i = 0; i < 4; i++) {
    const q = (G.t * .6 + i * .25) % 1, x = snap(sx + Math.sin(i * 2.4 + G.t) * 16), yy = snap(y - 14 - q * 42);
    ctx.globalAlpha = 1 - q; ctx.fillStyle = p.life < p.stats.maxLife - 1 ? '#9dff9a' : '#9accff';
    ctx.fillRect(x - U, yy, 3 * U, U); ctx.fillRect(x, yy - U, U, 3 * U); ctx.globalAlpha = 1;
  }
}
