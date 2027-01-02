'use strict';
// Gathering: every biome has one kind of node, each node is worked with one of three tools and
// gives one unit of its raw resource. Tools are bought from Miriel and never take a bag slot.

const TOOLS = {
  axe: { name: 'Accetta', art: 'l\'accetta', price: 1000, desc: 'per alberi', period: .6 },
  pickaxe: { name: 'Piccone', art: 'il piccone', price: 1000, desc: 'per rocce e cristalli', period: .7 },
  shovel: { name: 'Pala', art: 'la pala', price: 1000, desc: 'per funghi e cumuli', period: .8 },
};
const NODES = {
  forest: { tool: 'axe', res: 'wood', verb: 'Abbatti', chip: '#8a5a30' },
  forge: { tool: 'pickaxe', res: 'ore', verb: 'Scava', chip: '#c8743a' },
  swamp: { tool: 'shovel', res: 'shroom', verb: 'Raccogli', chip: '#b463c6' },
  void: { tool: 'pickaxe', res: 'shard', verb: 'Spacca', chip: '#c9a8ff' },
  bones: { tool: 'shovel', res: 'bone', verb: 'Scava', chip: '#e6dfc6' },
  ice: { tool: 'pickaxe', res: 'frost', verb: 'Spacca', chip: '#cdf4ff' },
  blood: { tool: 'shovel', res: 'scrap', verb: 'Fruga', chip: '#a86a4a' },
  lava: { tool: 'pickaxe', res: 'sulfur', verb: 'Scava', chip: '#f2d230' },
  storm: { tool: 'pickaxe', res: 'flint', verb: 'Spacca', chip: '#8793b5' },
};
const FALL = .7;
// where in each stroke the tool bites
const HIT_AT = { axe: .62, pickaxe: .62, shovel: .3 };

// ---------- The raw resources ----------
const raw = (name, desc) => ({ name, icon: '', desc, material: true, weight: 0 });
Object.assign(SUPPLIES, {
  ore: raw('Minerale', 'Pesa più di quanto sembri, ed è ancora tiepido: la montagna non ha smesso di lavorare.'),
  shroom: raw('Fungo', 'Cappello largo, odore di pioggia vecchia. Se lo avvicini all\'orecchio, respira.'),
  shard: raw('Scheggia di cristallo', 'Riflette una stanza che non è quella in cui ti trovi.'),
  bone: raw('Osso', 'Leggero, lucido, riposto con cura accanto agli altri. Qualcuno lo teneva da conto.'),
  frost: raw('Ghiaccio', 'Non si scioglie, nemmeno accanto al fuoco. Dentro c\'è una bolla d\'aria più antica di tutti noi.'),
  scrap: raw('Ferraglia', 'Anelli, cardini, mezza serratura. Una volta teneva chiuso qualcosa.'),
  sulfur: raw('Zolfo', 'Giallo come una cattiva idea. Va tenuto lontano dalle torce e dal naso.'),
  flint: raw('Selce', 'Il fulmine l\'ha colpita tante volte che ormai fa scintille da sola.'),
});
// a lump: three stones of one material
const lumps = (g, [dark, mid, light]) => { for (const [x, y, r] of [[8, 16, 6], [17, 17, 5], [13, 9, 6]]) {
    g.p(mid, [[x - r, y + 2], [x - r / 2, y - r], [x + r / 2, y - r + 1], [x + r, y + 1], [x, y + r - 1]]); g.p(dark, [[x + r / 2, y - r + 1], [x + r, y + 1], [x, y + r - 1]]);
    g.p(light, [[x - r / 2, y - r], [x + 1, y - r + 2], [x - r + 2, y]]); } };
Object.assign(ICONS, {
  bone: g => { // one thigh bone across the square: two knuckles at each end, lit from above on the left, a crack and a few pits
    const S = [6.6, 17.4], E = [17.4, 6.6], knuckles = [[4.2, 16.4, 3.3], [7.6, 19.8, 3.3], [16.4, 4.2, 3.3], [19.8, 7.6, 3.3]], L = Math.hypot(E[0] - S[0], E[1] - S[1]);
    const high = (x, y) => {
      let h = 0;
      for (const [a, b, r] of knuckles) { const d = Math.hypot(x - a, y - b); if (d < r) h = Math.max(h, Math.sqrt(r * r - d * d)); }
      const t = clamp(((x - S[0]) * (E[0] - S[0]) + (y - S[1]) * (E[1] - S[1])) / L / L, 0, 1), d = Math.hypot(x - S[0] - t * (E[0] - S[0]), y - S[1] - t * (E[1] - S[1])), r = 1.9 + Math.pow(Math.abs(t - .5) * 2, 3) * 1.1;
      return d < r ? Math.max(h, Math.sqrt(r * r - d * d)) : h;
    };
    const tones = ['#7d6a4a', '#a8946a', '#cdbd92', '#e9deba', '#fffbe8'];
    for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
      const h = high(x, y); if (!h) continue;
      const nx = high(x - .6, y) - high(x + .6, y), ny = high(x, y - .6) - high(x, y + .6), n = Math.hypot(nx, ny, 1.2), lit = (-nx * .45 - ny * .75 + 1.2 * .55) / n;
      g.r(tones[lit > .86 ? 4 : lit > .55 ? 3 : lit > .2 ? 2 : lit > -.25 ? 1 : 0], x, y);
    }
    for (const [x, y] of [[11, 11], [12, 12], [12, 13], [5, 19], [18, 5]]) g.r('#8f7b55', x, y); // the crack, and the hollow between the knuckles
    for (const [x, y] of [[9, 15], [15, 9]]) g.r('#b7a678', x, y);
  },
  ore: g => { lumps(g, ['#3c271d', '#6d5443', '#8f7460']); for (const [x, y] of [[6, 15], [12, 8], [17, 17], [15, 11]]) g.r('#ff9a3a', x, y, 2, 2); },
  shroom: g => { // one tall cap with its gills, a small one beside it
    g.r('#cfc6a0', 9, 11, 5, 11); g.r('#8e8666', 12, 11, 2, 11); g.p('#6a2f78', [[2, 10], [4, 5], [9, 1], [14, 1], [19, 5], [21, 10], [17, 13], [6, 13]]); g.p('#9a4cae', [[4, 8], [6, 4], [10, 2], [14, 3], [16, 6], [12, 9]]); g.r('#3f1c4a', 6, 12, 12, 1); g.r('#c88ad4', 6, 5, 3, 1);
    for (const [x, y] of [[8, 6], [13, 4], [16, 9], [5, 9]]) g.r('#f0d8ff', x, y, 2, 1); g.r('#cfc6a0', 18, 17, 2, 5); g.p('#7c3a8c', [[15, 17], [17, 14], [21, 14], [23, 17]]); g.r('#b463c6', 17, 14, 2, 1);
  },
  shard: g => { for (const [x, y, rx, ry] of [[12, 11, 5, 10], [5, 15, 3, 6], [19, 15, 3, 7]]) gemstone(g, x, y, rx, ry, ['#5a36b0', '#9a6cf0', '#e8d8ff']); },
  frost: g => { g.p('#79c8ee', [[3, 9], [12, 4], [21, 9], [12, 14]]); g.p('#3f8ac0', [[12, 14], [21, 9], [21, 17], [12, 22]]); g.p('#5aa8da', [[3, 9], [12, 14], [12, 22], [3, 17]]); g.l('#eefaff', [[5, 9], [12, 6]]); g.r('#ffffff', 6, 12, 2, 5); },
  scrap: g => { // a toothed wheel broken in two, a bar and a rusty plate
    g.p('#5a5862', [[2, 12], [12, 3], [15, 6], [5, 15]]); g.l('#9a98a4', [[3, 12], [12, 4]]); g.p('#6a3f2a', [[12, 2], [21, 4], [20, 11], [13, 9]]); g.p('#a0603c', [[13, 3], [20, 5], [19, 7], [13, 6]]); g.r('#2a1a14', 18, 8, 1, 1); g.r('#2a1a14', 14, 4, 1, 1);
    for (const [x, y] of [[4, 15], [9, 11], [15, 11], [19, 16], [6, 20], [16, 21]]) g.r('#7c5a48', x, y, 3, 3); g.p('#8c5a3a', [[7, 13], [16, 13], [19, 17], [16, 22], [9, 22], [6, 18]]); g.p('#b87a50', [[8, 13], [14, 13], [9, 18], [7, 18]]); g.r('#1a0f14', 11, 16, 4, 3);
  },
  sulfur: g => lumps(g, ['#a8820c', '#e8c820', '#fff08a']),
  flint: g => { g.p('#59648a', [[4, 19], [9, 4], [15, 8], [21, 6], [19, 18], [11, 22]]); g.p('#3d466a', [[15, 8], [21, 6], [19, 18], [11, 22]]); g.p('#8793b5', [[9, 4], [15, 8], [8, 13]]); g.l('#ffe95c', [[12, 10], [10, 15], [14, 15], [12, 19]]); },
  axe: g => { g.l(WOOD[1], [[4, 21], [15, 7]], 3); g.l(WOOD[2], [[3, 21], [14, 7]]); g.p(STEEL[1], [[12, 3], [18, 4], [22, 14], [16, 13], [12, 8]]); g.l(STEEL[2], [[19, 5], [22, 13]], 2); },
  pickaxe: g => { g.l(WOOD[1], [[4, 21], [15, 8]], 3); g.l(WOOD[2], [[3, 21], [14, 8]]); g.l(STEEL[1], [[4, 5], [10, 3], [16, 6], [20, 11], [21, 18]], 3); g.l(STEEL[2], [[5, 4], [10, 2], [16, 5]]); g.r(STEEL[0], 14, 6, 4, 4); },
  shovel: g => { g.l(WOOD[1], [[5, 5], [15, 15]], 3); g.l(WOOD[2], [[4, 5], [14, 15]]); g.l(WOOD[0], [[2, 7], [7, 2]], 3); g.p(STEEL[1], [[12, 16], [16, 12], [22, 15], [22, 22], [15, 22]]); g.p(STEEL[0], [[22, 15], [22, 22], [15, 22]]); g.l(STEEL[2], [[13, 16], [16, 13], [21, 16]]); },
});
for (const id in SUPPLIES) if (ICONS[id] && !SUPPLIES[id].icon) SUPPLIES[id].icon = iconImg(id);
const toolIcon = k => iconImg(k);
const hasTool = (k, p = G.p) => !!(p.tools && p.tools[k]);

// ---------- Where the nodes are ----------
// They stand against the sides of the rooms, never in the open nor across a way through; the two
// far sides come first, so the hero is never hidden behind them. One to four a floor, none where
// the guardian is. Always the same places on the same floor: they are chosen from the map itself.
function nodesOf(z) {
  if (!z || z.town || !NODES[z.themeKey] || NET.home || z.idx % BOSS_EVERY === BOSS_EVERY - 1) return [];
  if (z.nodes) return z.nodes;
  const at = (x, y) => z.map[y * z.w + x];
  const spots = [];
  for (const r of z.rooms) {
    const sides = [
      { far: true, dx: -1, dy: 0, tiles: Array.from({ length: r.h }, (_, i) => [r.x, r.y + i]) },
      { far: true, dx: 0, dy: -1, tiles: Array.from({ length: r.w }, (_, i) => [r.x + i, r.y]) },
      { far: false, dx: 1, dy: 0, tiles: Array.from({ length: r.h }, (_, i) => [r.x + r.w - 1, r.y + i]) },
      { far: false, dx: 0, dy: 1, tiles: Array.from({ length: r.w }, (_, i) => [r.x + i, r.y + r.h - 1]) },
    ];
    for (const { far, dx, dy, tiles } of sides) for (const [x, y] of tiles) {
      // wall behind it and behind its two neighbours: no corridor or door opens here
      const solid = [-1, 0, 1].every(k => at(x + Math.abs(dy) * k, y + Math.abs(dx) * k) === 1 && at(x + dx + Math.abs(dy) * k, y + dy + Math.abs(dx) * k) === 0);
      if (solid) spots.push({ x: x + .5, y: y + .5, k: noise(x * 7 + z.idx * 31, y * 13 + 5) + (far ? 0 : 1) });
    }
  }
  spots.sort((a, b) => a.k - b.k);
  const avoid = [z.start, z.exit, ...z.npcs.filter(n => n.type !== 'goblin')];
  z.nodes = [];
  const many = seeded(700000 + z.idx, () => randi(1, RULES.packs.nodes)); // the same every time the floor is entered
  for (const s of spots) {
    if (z.nodes.length >= many) break;
    if (avoid.some(o => o && dist(o, s) < 2.8) || z.nodes.some(t => dist(t, s) < 14)) continue;
    z.nodes.push({ x: s.x, y: s.y, i: z.nodes.length, node: true });
  }
  return z.nodes;
}
const gathered = (z, t) => !!(G.p.world.chopped && G.p.world.chopped[z.idx] || []).includes(t.i);
const standingNodes = z => nodesOf(z).filter(t => !gathered(z, t));
const nearNode = () => !G.p.work ? standingNodes(G.zone).find(t => dist(t, G.p) < REACH.node) : null;
const nodeBlocks = (e, x, y) => !!G.zone && standingNodes(G.zone).some(t => Math.hypot(x - t.x, y - t.y) < .5 && Math.hypot(e.x - t.x, e.y - t.y) >= .5);

// ---------- The work ----------
function startWork(t) {
  const p = G.p, kind = NODES[G.zone.themeKey].tool;
  if (!hasTool(kind)) return log(`Serve ${TOOLS[kind].art}`, 'down');
  p.face = Math.atan2(t.y - p.y, t.x - p.x); p.act = null;
  p.work = { node: t, tool: kind, t: 0, x: p.x, y: p.y, life: p.life, hits: 0 };
}
// moving, dodging, attacking or being hit stops the work
function stepWork(dt) {
  const p = G.p, c = p && p.work;
  if (!c) return;
  if (p.roll || p.act || Math.hypot(p.x - c.x, p.y - c.y) > .15 || p.life < c.life - 1 || !G.zone.nodes?.includes(c.node)) { p.work = null; return; }
  c.life = p.life; c.t += dt;
  p.face = Math.atan2(c.node.y - p.y, c.node.x - p.x);
  const period = TOOLS[c.tool].period;
  const hits = Math.min(RULES.packs.nodeHits, Math.floor(c.t / period + 1 - HIT_AT[c.tool]));
  if (hits > c.hits) {
    c.hits = hits; c.node.shake = G.t;
    sfx({ axe: 'thwack', pickaxe: 'clink', shovel: 'dig' }[c.tool]);
    impact(c.tool, c.node, NODES[G.zone.themeKey].chip);
    G.shake = Math.max(G.shake, c.tool === 'pickaxe' ? 3 : c.tool === 'axe' ? 2 : 1.2);
  }
  if (c.t >= period * RULES.packs.nodeHits) gather(c.node);
}
function gather(t) {
  const p = G.p, z = G.zone, w = p.world, kind = NODES[z.themeKey], res = kind.res;
  p.work = null;
  (w.chopped || (w.chopped = {}))[z.idx] = [...(w.chopped[z.idx] || []), t.i];
  t.fallen = G.t; t.dir = isoX(t.x - p.x, t.y - p.y) < 0 ? -1 : 1;
  burst(t.x, t.y, kind.chip, 18); sfx('rare');
  // it falls beside the node, and waits there to be taken
  let x = t.x + rand(-1.1, 1.1), y = t.y + rand(-1.1, 1.1);
  if (!walkable(x, y)) { x = (t.x + p.x) / 2; y = (t.y + p.y) / 2; } // that was into the wall: towards the hero
  z.drops.push({ type: 'supply', kind: res, n: 1, x, y, from: { x: t.x, y: t.y }, born: G.t, uid: newUid(), dropped: true }); // dropped: taken with A, not by walking over it
  p.gathered = (p.gathered || 0) + 1;
  (p.dug || (p.dug = {}))[res] = true; // the diary writes it down
  if (res === 'wood') questWood();
  save();
}

// ---------- How they look: each one made of what lies around it ----------
function drawNodes(z, solids) {
  const kind = NODES[z.themeKey];
  for (const t of nodesOf(z)) {
    if (!explored(z, t)) continue;
    solids.push({ d: t.x + t.y, f: () => {
      const [sx, sy] = scr(t.x, t.y), gone = gathered(z, t), tree = z.themeKey === 'forest';
      if (gone) {
        blit(THINGS_AT.left(z.themeKey), sx, sy, { lift: 7 });
        const k = t.fallen ? (G.t - t.fallen) / FALL : 2;
        if (k < 1.4) { // the trunk goes over, anything else sinks and crumbles; then it fades
          const alpha = k > 1 ? Math.max(0, (1.4 - k) / .4) : 1;
          if (!tree) return blit(THINGS_AT.node(z.themeKey), sx, sy + Math.min(1, k) * 14, { lift: 10, alpha: Math.max(0, 1 - k) });
          ctx.save(); ctx.translate(sx, sy); ctx.rotate(t.dir * Math.min(1, k) ** 2 * 1.5);
          blit(THINGS_AT.node(z.themeKey), 0, 0, { lift: 10, alpha });
          ctx.restore();
        }
        return;
      }
      const shake = G.t - (t.shake || -9) < .25 ? Math.sin(G.t * 70) * 3 : 0;
      blitScenery(THINGS_AT.node(z.themeKey), sx + shake, sy, t.x + t.y, { lift: 10 });
      // a glint now and then tells it from the scenery
      const wink = (G.t * .55 + t.i * .4) % 1, n = Math.floor(G.t * .55 + t.i * .4);
      if (wink < .22) { const r = wink < .05 || wink > .16 ? 1 : 2, x = snap(sx + (noise(n, t.i) - .5) * 44), y = snap(sy - (tree ? 24 : 18) - noise(t.i, n) * 40); ctx.fillStyle = '#fff6d0'; ctx.fillRect(x - r * U, y, (r * 2 + 1) * U, U); ctx.fillRect(x, y - r * U, U, (r * 2 + 1) * U); }
      if (dist(t, G.p) < REACH.node && !G.p.work) say(hasTool(kind.tool) ? kind.verb : `Serve: ${TOOLS[kind.tool].name}`, sx, sy - (tree ? 146 : 92), '#ffe2a8', '13px Georgia');
    } });
  }
}

// what flies off at every bite: splinters, sparks and stone, clods of what is being dug
function impact(tool, node, chip) {
  const bits = seeds(tool === 'shovel' ? 14 : 12);
  fxAdd(.45, { air: k => {
    const [x, y0] = scr(node.x, node.y), y = y0 - (tool === 'shovel' ? 6 : 22);
    if (tool === 'pickaxe' && k < .3) { // a star of light where the point strikes
      ctx.strokeStyle = '#fff7c0'; ctx.lineWidth = U; ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = i * 1.047; ctx.moveTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4); ctx.lineTo(x + Math.cos(a) * (10 + k * 40), y + Math.sin(a) * (10 + k * 40)); }
      ctx.stroke();
    }
    if (tool === 'axe' && k < .25) { ctx.strokeStyle = '#fff2d0'; ctx.lineWidth = U * 1.5; ctx.beginPath(); ctx.moveTo(x - 14, y - 4); ctx.lineTo(x + 14, y + 4); ctx.stroke(); }
    ctx.globalAlpha = 1 - k * k;
    for (const b of bits) { // thrown out, then falling back
      const px = x + Math.cos(b.a) * k * 40 * b.d, py = y - Math.sin(k * Math.PI * .8) * (14 + 26 * b.s) + k * k * 22;
      ctx.fillStyle = b.s > .7 ? '#fff0d8' : chip; ctx.fillRect(snap(px), snap(py), U * (b.s > .4 ? 2 : 1), U);
    }
    ctx.globalAlpha = 1;
  } });
}

// ---------- The tool in the right hand, at (hx, hy) ----------
const TOOL_ART = {
  pickaxe: { px: 2, py: 5, make: () => paint(12, 11, g => { g.r('#8a5a30', 0, 5, 10, 1); g.r('#b9854a', 0, 4, 9, 1); g.l('#aab0bc', [[7, 0], [9, 2], [10, 5], [9, 8], [7, 10]], 2); g.r('#eef4ff', 7, 0, 2, 1); g.r('#5f6b86', 8, 4, 3, 3); }) },
  shovel: { px: 2, py: 3, make: () => paint(14, 7, g => { g.r('#8a5a30', 1, 3, 9, 1); g.r('#b9854a', 1, 2, 8, 1); g.r('#5a3a1c', 0, 1, 1, 4); g.p('#aab0bc', [[9, 0], [12, 1], [14, 3], [12, 5], [9, 6]]); g.p('#6b6773', [[9, 3], [14, 3], [12, 5], [9, 6]]); g.r('#eef4ff', 10, 1, 2, 1); }) },
};
const toolSprite = (kind, angle) => {
  const art = TOOL_ART[kind], step = Math.round(angle * 10) / 10;
  return sprite(`tool:${kind}:${step}`, () => rotated(art.make(), step, art.px, art.py));
};
const workPhase = p => (p.work.t / TOOLS[p.work.tool].period) % 1;
// how far the body goes towards the node: back while winding up, forward into the bite
function workLean(p) {
  const k = workPhase(p), hit = HIT_AT[p.work.tool];
  if (p.work.tool === 'shovel') return k < hit ? mix(0, 7, smooth(k / hit)) : k < .55 ? 7 : mix(7, -4, smooth((k - .55) / .25)) * (1 - smooth((k - .8) / .2));
  return k < .5 ? -4 * smooth(k / .5) : k < hit ? mix(-4, 8, (k - .5) / (hit - .5)) : mix(8, 0, smooth((k - hit) / (1 - hit)));
}
// angles are written for a blow towards the right and mirrored for the left
function toolPose(tool, k) {
  const hit = HIT_AT[tool];
  if (tool === 'shovel') { // thrust in, lever, toss over the shoulder, return
    if (k < hit) return [mix(.4, 1.15, smooth(k / hit)), mix(-4, 12, (k / hit) ** 2)];
    if (k < .5) return [mix(1.15, .85, (k - hit) / (.5 - hit)), 12];
    if (k < .75) return [mix(.85, -1.4, smooth((k - .5) / .25)), mix(12, -2, (k - .5) / .25)];
    return [mix(-1.4, .4, smooth((k - .75) / .25)), mix(-2, -4, (k - .75) / .25)];
  }
  // pickaxe: heaved up slowly over the shoulder, dropped fast, left in the rock a moment
  if (k < .5) return [mix(.5, -2.5, smooth(k / .5)), 0];
  if (k < hit) return [mix(-2.5, .8, ((k - .5) / (hit - .5)) ** 2), 4];
  return [k < .82 ? .8 : mix(.8, .5, (k - .82) / .18), k < .82 ? 4 : 0];
}
function holdTool(p, hx, hy, a, side) {
  const c = p.work, k = workPhase(p);
  if (c.tool === 'axe') return holdAxe(p, hx, hy, a, side, k);
  const turn = angle => side > 0 ? angle : Math.PI - angle;
  const draw = (q, alpha) => {
    const [angle, push] = toolPose(c.tool, q), t = turn(angle), x = hx + Math.cos(t) * push, y = hy + Math.sin(t) * push;
    const turned = toolSprite(c.tool, t);
    blit(turned, x, y + turned.height * U / 2, { alpha });
    return [x, y, t];
  };
  // the fast part of the stroke leaves two ghosts behind
  const fast = c.tool === 'shovel' ? k > .52 && k < .76 : k > .5 && k < HIT_AT.pickaxe + .04;
  if (fast) { draw(k - .07, .2); draw(k - .035, .4); }
  const [x, y, t] = draw(k);
  if (c.tool === 'shovel' && k > .6 && k < .95) { // what flies off the blade, over the shoulder
    const q = (k - .6) / .35, tx = x + Math.cos(t) * 26, ty = y + Math.sin(t) * 26;
    ctx.fillStyle = NODES[G.zone.themeKey].chip;
    for (let i = 0; i < 8; i++) ctx.fillRect(snap(tx - side * q * (14 + i * 6)), snap(ty - Math.sin(q * Math.PI) * (16 + (i % 4) * 6) + q * q * 26), U * (i % 2 + 1), U);
  }
}
