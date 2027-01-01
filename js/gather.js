'use strict';
// Gathering: every biome has one kind of node, each node is worked with one of three tools and
// gives one unit of its raw resource. Tools are bought from Mirel and never take a bag slot.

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
const NODES_PER_FLOOR = 2, HITS = 3, FALL = .7;
// where in each stroke the tool bites
const HIT_AT = { axe: .62, pickaxe: .62, shovel: .3 };

// ---------- The raw resources ----------
const raw = (name, from) => ({ name, icon: '', desc: 'risorsa: ' + from, material: true, weight: 0 });
Object.assign(SUPPLIES, {
  ore: raw('Minerale', 'si scava dalle rocce della Fucina'),
  shroom: raw('Fungo', 'si raccoglie nella Palude'),
  shard: raw('Scheggia di cristallo', 'si stacca dai cristalli del Vuoto'),
  bone: raw('Ossa', 'si scavano dai cumuli dell\'Ossario'),
  frost: raw('Ghiaccio', 'si spacca dai blocchi dell\'Abisso'),
  scrap: raw('Ferraglia', 'si trova tra gli scarti delle Gabbie'),
  sulfur: raw('Zolfo', 'si scava dai giacimenti del Vulcano'),
  flint: raw('Selce', 'si spacca dalle rocce folgorate della Vetta'),
});
// a lump: three stones of one material
const lumps = (g, [dark, mid, light]) => { for (const [x, y, r] of [[8, 16, 6], [17, 17, 5], [13, 9, 6]]) { g.p(mid, [[x - r, y + 2], [x - r / 2, y - r], [x + r / 2, y - r + 1], [x + r, y + 1], [x, y + r - 1]]); g.p(dark, [[x + r / 2, y - r + 1], [x + r, y + 1], [x, y + r - 1]]); g.p(light, [[x - r / 2, y - r], [x + 1, y - r + 2], [x - r + 2, y]]); } };
Object.assign(ICONS, {
  ore: g => { lumps(g, ['#3c271d', '#6d5443', '#8f7460']); for (const [x, y] of [[6, 15], [12, 8], [17, 17], [15, 11]]) g.r('#ff9a3a', x, y, 2, 2); },
  shroom: g => { g.r('#cfc6a0', 10, 11, 5, 11); g.r('#a89e7c', 13, 11, 2, 11); g.e('#8a3f9c', 12, 10, 10, 6); g.e('#b463c6', 9, 8, 5, 3); for (const [x, y] of [[7, 7], [14, 9], [17, 11]]) g.r('#f0d8ff', x, y, 2, 2); },
  shard: g => { for (const [x, y, rx, ry] of [[12, 11, 5, 10], [5, 15, 3, 6], [19, 15, 3, 7]]) gemstone(g, x, y, rx, ry, ['#5a36b0', '#9a6cf0', '#e8d8ff']); },
  bone: g => { for (const [a, b] of [[[5, 7], [18, 18]], [[19, 6], [6, 19]]]) g.l('#d8d0b4', [a, b], 4); for (const [x, y] of [[4, 6], [6, 4], [19, 18], [17, 20], [20, 5], [18, 3], [5, 20], [3, 18]]) g.e('#f7f2e0', x, y, 2, 2); },
  frost: g => { g.p('#79c8ee', [[3, 9], [12, 4], [21, 9], [12, 14]]); g.p('#3f8ac0', [[12, 14], [21, 9], [21, 17], [12, 22]]); g.p('#5aa8da', [[3, 9], [12, 14], [12, 22], [3, 17]]); g.l('#eefaff', [[5, 9], [12, 6]]); g.r('#ffffff', 6, 12, 2, 5); },
  scrap: g => { g.l('#8a8894', [[3, 17], [16, 5]], 3); g.l('#5a5862', [[6, 21], [21, 15]], 3); g.e('#8c5a3a', 15, 14, 5, 5); g.e('#1a0f14', 15, 14, 2, 2); g.r('#a86a4a', 4, 7, 5, 4); g.r('#c8895a', 4, 7, 5, 1); g.r('#b9b6c2', 16, 4, 3, 3); },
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
// far sides come first, so the hero is never hidden behind them. At most two a floor, none where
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
  for (const s of spots) {
    if (z.nodes.length >= NODES_PER_FLOOR) break;
    if (avoid.some(o => o && dist(o, s) < 2.8) || z.nodes.some(t => dist(t, s) < 6)) continue;
    z.nodes.push({ x: s.x, y: s.y, i: z.nodes.length, node: true });
  }
  return z.nodes;
}
const gathered = (z, t) => !!(G.p.world.chopped && G.p.world.chopped[z.idx] || []).includes(t.i);
const standingNodes = z => nodesOf(z).filter(t => !gathered(z, t));
const nearNode = () => !G.p.work ? standingNodes(G.zone).find(t => dist(t, G.p) < 1.7) : null;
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
  const hits = Math.min(HITS, Math.floor(c.t / period + 1 - HIT_AT[c.tool]));
  if (hits > c.hits) {
    c.hits = hits; c.node.shake = G.t;
    sfx({ axe: 'thwack', pickaxe: 'clink', shovel: 'dig' }[c.tool]);
    impact(c.tool, c.node, NODES[G.zone.themeKey].chip);
    G.shake = Math.max(G.shake, c.tool === 'pickaxe' ? 3 : c.tool === 'axe' ? 2 : 1.2);
  }
  if (c.t >= period * HITS) gather(c.node);
}
function gather(t) {
  const p = G.p, z = G.zone, w = p.world, kind = NODES[z.themeKey], res = kind.res, name = SUPPLIES[res].name;
  p.work = null;
  (w.chopped || (w.chopped = {}))[z.idx] = [...(w.chopped[z.idx] || []), t.i];
  t.fallen = G.t; t.dir = isoX(t.x - p.x, t.y - p.y) < 0 ? -1 : 1;
  burst(t.x, t.y, kind.chip, 18); sfx('rare');
  if (canCarrySupply(res, p)) p.supplies[res] = (p.supplies[res] || 0) + 1;
  else { z.drops.push({ type: 'supply', kind: res, n: 1, x: p.x, y: p.y, born: G.t, uid: newUid(), dropped: true }); log(`Borsa piena: ${name} resta a terra.`, 'down'); }
  p.gathered = (p.gathered || 0) + 1;
  (p.dug || (p.dug = {}))[res] = true; // the diary writes it down
  floatText(p.x, p.y, `+1 ${name}`, '#e8c890', 15);
  if (res === 'wood') questWood();
  save();
}

// ---------- How they look: each one made of what lies around it ----------
// a marked-out tree is no different from the others but for being a little apart
function treeSprite() {
  return sprite('node|forest', () => paint(34, 54, g => {
    g.p('#6b4422', [[13, 52], [14, 26], [20, 26], [22, 52]]); g.p('#8a5a30', [[13, 52], [14, 26], [17, 26], [16, 52]]);
    g.l('#4f311a', [[13, 52], [9, 53]], 2); g.l('#4f311a', [[21, 52], [25, 53]], 2); g.l('#4f311a', [[18, 44], [19, 36]]);
    for (const [x, y, rx] of [[17, 12, 12], [8, 22, 8], [26, 21, 8], [17, 24, 9]]) { g.e('#2f5c28', x, y, rx, rx * .75); g.e('#4c8238', x - 1, y - 1, rx * .75, rx * .5); g.e('#74ac52', x - 3, y - 3, rx * .35, rx * .25); }
  }));
}
const boulder = (g, [dark, mid, light]) => { g.p(mid, [[2, 27], [4, 14], [11, 6], [20, 8], [28, 17], [29, 27], [16, 31]]); g.p(dark, [[20, 8], [28, 17], [29, 27], [16, 31], [18, 18]]); g.p(light, [[4, 14], [11, 6], [20, 8], [14, 15]]); g.l(dark, [[9, 18], [13, 24], [11, 28]]); };
const NODE_ART = {
  forge: g => { boulder(g, ['#3c271d', '#54382a', '#6d5443']); for (const [x, y] of [[9, 13], [21, 19], [13, 22], [17, 11]]) { g.r('#c8743a', x, y, 3, 2); g.r('#ffb060', x, y, 1, 1); } },
  swamp: g => { for (const [x, y, r, h] of [[11, 14, 9, 14], [22, 20, 6, 8], [6, 25, 4, 4]]) { g.r('#cfc6a0', x - 2, y, 4, h); g.r('#a89e7c', x + 1, y, 1, h); g.e('#6a3f7c', x, y, r, r * .6); g.e('#8a5f8c', x - 2, y - 2, r * .6, r * .3); g.r('#d8c8e8', x - 1, y - 2, 2, 1); } g.l('#7fa84a', [[3, 31], [5, 27]]); g.l('#7fa84a', [[27, 31], [26, 26]]); },
  void: g => { boulder(g, ['#231d42', '#332a5c', '#4b3d80']); shard(g, 15, 18, 17, 4, '#c9a8ff', '#7d52d8', '#f0e4ff'); shard(g, 7, 22, 10, 3, '#b98cff', '#6a42c0', '#e8d8ff'); shard(g, 23, 23, 11, 3, '#b98cff', '#6a42c0', '#e8d8ff'); },
  bones: g => { g.e('#6b6350', 16, 27, 14, 4); for (const [a, b] of [[[4, 26], [20, 18]], [[12, 28], [28, 22]], [[8, 20], [22, 28]], [[14, 14], [24, 24]]]) g.l('#d8d0b4', [a, b], 2); skull(g, 12, 16); skull(g, 21, 22); g.r('#d8d0b4', 5, 22, 3, 3); },
  ice: g => { g.p('#8fc3de', [[4, 13], [15, 6], [27, 12], [16, 19]]); g.p('#5e90b4', [[4, 13], [16, 19], [16, 31], [4, 25]]); g.p('#3f6c92', [[16, 19], [27, 12], [27, 24], [16, 31]]); g.l('#eef9ff', [[6, 13], [15, 8], [24, 12]]); g.r('#eef9ff', 7, 17, 2, 7); g.l('#bfefff', [[19, 24], [24, 18]]); },
  blood: g => { g.e('#331514', 16, 27, 14, 4); g.l('#8a8894', [[5, 27], [19, 12]], 2); g.l('#5a5862', [[10, 20], [28, 27]], 2); g.e('#6a4a3a', 20, 21, 6, 6); g.e('#33201c', 20, 21, 3, 3); g.p('#8a4a34', [[4, 24], [10, 17], [14, 26], [8, 29]]); g.l('#b9b6c2', [[13, 14], [13, 22], [17, 24]]); g.r('#a86a4a', 12, 24, 8, 4); },
  lava: g => { boulder(g, ['#221009', '#33170f', '#4a2418']); for (const [x, y, r] of [[10, 13, 4], [21, 20, 4], [13, 23, 3]]) { g.e('#b89410', x, y, r, r * .7); g.e('#f2d230', x - 1, y - 1, r * .6, r * .4); } g.r('#fff08a', 9, 12, 2, 1); },
  storm: g => { boulder(g, ['#3d466a', '#59648a', '#8793b5']); g.l('#1c2036', [[15, 7], [12, 15], [19, 18], [15, 29]], 2); g.l('#ffe95c', [[15, 8], [13, 15], [19, 18], [16, 27]]); },
};
const nodeSprite = theme => theme === 'forest' ? treeSprite() : sprite('node|' + theme, () => paint(32, 33, NODE_ART[theme]));
// what is left behind: a stump, or a scattering of chips
const remains = theme => sprite('left|' + theme, () => theme === 'forest'
  ? paint(16, 12, g => { g.p('#6b4422', [[2, 11], [3, 4], [13, 4], [14, 11]]); g.e('#e8c890', 8, 4, 5, 3); g.e('#a8743c', 8, 4, 2, 1); })
  : paint(22, 9, g => { for (const [x, y, w] of [[2, 5, 5], [8, 3, 4], [13, 5, 6], [6, 6, 3]]) { g.r('#4a4650', x, y, w, 2); g.r(NODES[theme].chip, x + 1, y, 2, 1); } }));
function drawNodes(z, solids) {
  const kind = NODES[z.themeKey];
  for (const t of nodesOf(z)) {
    if (!explored(z, t)) continue;
    solids.push({ d: t.x + t.y, f: () => {
      const [sx, sy] = scr(t.x, t.y), gone = gathered(z, t), tree = z.themeKey === 'forest';
      shadow(t.x, t.y, gone ? .35 : .6);
      if (gone) {
        blit(remains(z.themeKey), sx, sy, { lift: 3 });
        const k = t.fallen ? (G.t - t.fallen) / FALL : 2;
        if (k < 1.4) { // the trunk goes over, anything else sinks and crumbles; then it fades
          const alpha = k > 1 ? Math.max(0, (1.4 - k) / .4) : 1;
          if (!tree) return blit(nodeSprite(z.themeKey), sx, sy + Math.min(1, k) * 14, { lift: 3, alpha: Math.max(0, 1 - k) });
          ctx.save(); ctx.translate(sx, sy); ctx.rotate(t.dir * Math.min(1, k) ** 2 * 1.5);
          blit(nodeSprite(z.themeKey), 0, 0, { lift: 3, alpha });
          ctx.restore();
        }
        return;
      }
      const shake = G.t - (t.shake || -9) < .25 ? Math.sin(G.t * 70) * 3 : 0;
      blitScenery(nodeSprite(z.themeKey), sx + shake, sy, t.x + t.y, { lift: 3 });
      if (dist(t, G.p) < 1.7 && !G.p.work) say(hasTool(kind.tool) ? kind.verb : `Serve: ${TOOLS[kind.tool].name}`, sx, sy - (tree ? 146 : 92), '#ffe2a8', '13px Georgia');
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
