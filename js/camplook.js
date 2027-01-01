'use strict';
// The camp can dream of another place. At the Workbench a guardian's essence and two things found in
// his biome become a Fragment; thrown in the campfire it turns the camp into that biome. Looks only:
// no help, no harm. The Fragment burns away, the place stays known and can be chosen again at the fire.

const CAMP_LOOKS = {
  // of: how it is called. mob: what a creature there leaves. fire: the flame, from edge to heart.
  // path: where feet have worn the ground. word: what Miriel has to say about it
  forge:  { of: 'della Fucina', cost: { ore: 6, rivet: 3 }, fire: ['#c8401a', '#ff7a1a', '#ffc040', '#fff6d0'], path: ['#241c1c', '#40322c', '#5c463a', '#7a5e4a'], word: 'Almeno qui non si spegne il tè.' },
  swamp:  { of: 'della Palude', cost: { shroom: 6, bile: 3 }, fire: ['#2c6a24', '#5cae34', '#b4e04c', '#f4ffc8'], path: ['#1c2018', '#32341e', '#4e4a26', '#6c6434'], word: 'Se un fungo ti parla, non rispondere. Si offendono se sbagli nome.' },
  void:   { of: 'della Guglia', cost: { shard: 6, core: 1 }, fire: ['#4a2490', '#8048e0', '#bc8cff', '#f4e8ff'], path: ['#1a1434', '#2e2454', '#483a78', '#6a589c'], word: 'Ho lasciato cadere una moneta. Sta ancora cadendo.' },
  bones:  { of: 'dell\'Ossario', cost: { bone: 6, fang: 3 }, fire: ['#a87c3c', '#dcc07c', '#f4e8b8', '#ffffff'], path: ['#2c261c', '#4c4230', '#6c6046', '#8c7e5c'], word: 'Clienti silenziosi. Non trattano mai sul prezzo.' },
  ice:    { of: 'del Ghiaccio', cost: { frost: 6, silk: 3 }, fire: ['#1c64b0', '#3aa4e8', '#94e0ff', '#ffffff'], path: ['#4c7c98', '#6c9cb4', '#8cb8ca', '#a8cedc'], word: 'Nel mio regno nevicava così, la notte in cui partii.' },
  blood:  { of: 'delle Gabbie', cost: { scrap: 6, pelt: 3 }, fire: ['#6c0c14', '#c01c20', '#f0583c', '#ffd0a8'], path: ['#241418', '#402024', '#5c3030', '#784440'], word: 'Le gabbie sono vuote. Ho controllato due volte.' },
  lava:   { of: 'del Vulcano', cost: { sulfur: 6, horn: 3 }, fire: ['#a81408', '#f04810', '#ffb020', '#fffbd0'], path: ['#1c1218', '#34201f', '#4c2e28', '#684034'], word: 'Le pozioni arrivano già calde. Le vendo allo stesso prezzo.' },
  storm:  { of: 'della Tempesta', cost: { flint: 6, feather: 3 }, fire: ['#2c3cb0', '#4c7cf4', '#a8ccff', '#fffbc8'], path: ['#1c2436', '#303c52', '#4a586e', '#68778c'], word: 'Tieni ferma la tenda. No, l\'altra tenda.' },
};
const isLook = k => typeof k === 'string' && Object.hasOwn(CAMP_LOOKS, k);
const guardianOf = biome => Object.keys(BOSSES).find(id => BOSSES[id].theme === biome && ESSENCES[id]);
const looksOf = p => p.campLook || (p.campLook = { on: null, known: {} });
// in someone else's world the camp is the host's
const campLook = () => { const k = NET.home ? NET.hostLook : G.self?.campLook?.on; return isLook(k) ? k : null; };

// ---------- The Fragments ----------
for (const [biome, l] of Object.entries(CAMP_LOOKS)) {
  const id = 'frag_' + biome, [rim, mid, lit, pale] = l.fire, dark = l.path[0];
  ICONS[id] = g => { // a broken piece of the place itself: its ground below, its fire in the crack
    g.p('#0c0a10', [[8, 1], [15, 3], [21, 9], [22, 16], [16, 22], [7, 23], [2, 17], [3, 8]]); g.p(l.path[1], [[9, 2], [14, 4], [20, 9], [21, 16], [15, 21], [7, 21], [3, 16], [4, 8]]);
    g.p(l.path[3], [[9, 2], [13, 4], [10, 10], [5, 14], [4, 8]]); g.p(l.path[2], [[14, 4], [20, 9], [16, 12], [12, 9]]); g.p(dark, [[17, 13], [21, 16], [15, 21], [13, 17]]);
    g.l(rim, [[14, 4], [11, 10], [15, 13], [9, 21]], 4); g.l(mid, [[14, 5], [11, 10], [15, 13], [10, 20]], 2); g.l(lit, [[12, 9], [14, 13], [11, 17]]); g.r(pale, 13, 11, 2, 2);
    g.r(lit, 19, 3, 2, 2); g.r(mid, 22, 6, 1, 1); g.r(mid, 1, 5, 1, 2);
  };
  SUPPLIES[id] = made(`Frammento ${l.of}`, 'Gettalo stando vicino al falò: l\'accampamento prenderà l\'aspetto di quel luogo', { frag: biome, icon: iconImg(id) });
  RECIPES.push([id, { ['essence_' + guardianOf(biome)]: 1, ...l.cost }]);
}
// ---------- At the fire ----------
// A Fragment is dropped like anything else: close to the fire it goes into the flames instead.
const FIRE_REACH = 4, THROW = .7, FLARE = .55;
const byFire = () => { const fire = G.zone?.town && campFire(); return !!fire && !NET.home && dist(fire, G.p) < FIRE_REACH; };
function throwFragment(kind, n = 1) {
  const p = G.p, z = G.zone, fire = campFire(), biome = SUPPLIES[kind].frag, from = { x: p.x, y: p.y }, img = icon(kind), fireOf = look => look ? CAMP_LOOKS[look].fire : ['#d8401a', '#ff8a22', '#ffd24a', '#fff8d0'], c = fireOf(biome);
  if (n > 1) p.supplies[kind] = n - 1;
  // settled at once, so nothing is lost if the game closes in the meantime; the rest is for the eyes
  looksOf(p).known[biome] = true; p.campLook.on = biome; save(); closePanel();
  p.sitting = false; p.face = Math.atan2(fire.y - p.y, fire.x - p.x);
  const at = q => { const [x, y] = scr(from.x + (fire.x - from.x) * q, from.y + (fire.y - from.y) * q); return [x, y - 20 - Math.sin(q * Math.PI) * 58 + q * 8]; };
  fxAdd(THROW, {
    step: () => { const k = 1 - (z.fx.find(f => f.kind === 'fragment')?.t || 0) / THROW; mote(from.x + (fire.x - from.x) * k, from.y + (fire.y - from.y) * k, 20 + Math.sin(k * Math.PI) * 50, pick(c), .6, 10, .5); }, kind: 'fragment',
    air: q => { const [x, y] = at(q); shadow(from.x + (fire.x - from.x) * q, from.y + (fire.y - from.y) * q, .2); blit(img, x, y, { scale: .6, flip: Math.floor(q * 6) % 2 === 1 }); },
    end: () => { // swallowed: the flame leaps up in its new colour, then lets the place out
      if (G.zone !== z) return;
      sfx('boom'); G.shake = 3;
      fxAdd(FLARE, { at: fire.x + fire.y + .1, light: { x: fire.x, y: fire.y, r: 9, c: c[1], p: .6 },
        step: () => { for (let i = 0; i < 4; i++) mote(fire.x + rand(-.25, .25), fire.y + rand(-.25, .25), rand(14, 40), pick(c), .5, 190, .7); },
        solid: k => { const [x, y] = scr(fire.x, fire.y); blit(tinted(lookFire(biome, Math.floor(G.t * 14) % 4), c[3], .75 * (1 - k)), x, y, { lift: 8 }); },
        end: () => { if (G.zone !== z) return; changeCamp(); log(`Miriel: «${CAMP_LOOKS[biome].word}»`, 'r-rare'); } });
    } });
  sfx('dodge');
}
// until a place has been won, A only sits down, as always; then the camp can be changed as well
const looksKnown = () => NET.home ? [] : Object.keys(looksOf(G.p).known).filter(isLook);
function useFire() {
  const sit = () => { sitDown(); sfx('ok'); log('Ti siedi al falò.', 'up'); };
  const looks = looksKnown().length, things = !NET.home && trophiesWon().length; // in another's camp one only sits
  if (!looks && !things) return sit();
  screen(`<h2>Falò</h2><div class="menu"><button id="sit">Siediti</button>${looks ? '<button id="change">Modifica accampamento</button>' : ''}${things ? '<button id="things">Decorazioni</button>' : ''}<button id="back">Annulla</button></div>`);
  sfx('ok');
  $('sit').onclick = () => { unpause(); sit(); };
  if (looks) $('change').onclick = showCampLooks;
  if (things) $('things').onclick = () => showTrophies();
  $('back').onclick = unpause;
}
function showCampLooks() {
  const now = campLook(), places = [[null, THEMES.forest.name], ...looksKnown().map(k => [k, THEMES[k].name])];
  screen(`<h2>Accampamento</h2><div class="menu">${places.map(([k, name]) => `<button data-look="${k || ''}">${name}${k === now ? ' ✓' : ''}</button>`).join('')}<button id="back" class="goback">Indietro</button></div>`);
  $('back').onclick = useFire;
  $('screen').querySelectorAll('[data-look]').forEach(b => b.onclick = () => { unpause(); wearLook(b.dataset.look || null); });
}
function wearLook(biome) {
  const l = looksOf(G.p); if (l.on === biome) return;
  l.on = biome; save(); changeCamp();
}

// ---------- The change ----------
// it spreads from the fire outwards: inside the edge the new place, outside still the old one
const WAVE = 2.8, themeOf = look => look ? { ...THEMES[look], wild: THEMES[look].floor, night: look === 'void' || look === 'storm' } : THEMES.camp;
function dressCamp(z) { z.look = campLook(); z.theme = themeOf(z.look); return z; }
function changeCamp() {
  const z = G.zone; if (!z?.town || z.look === campLook()) return;
  const old = Object.create(z, { look: { value: z.look }, squares: { value: z.squares || new Map() } });
  z.squares = new Map(); dressCamp(z); z.wave = { old, born: G.t };
  const fire = campFire(), c = z.look ? CAMP_LOOKS[z.look].fire : ['#d8401a', '#ff8a22', '#ffd24a', '#fff8d0'];
  for (let i = 0; i < 60; i++) mote(fire.x, fire.y, rand(4, 40), pick(c), 3.6, 120, 1.2);
  G.shake = 5; sfx('boom'); sfx('portal');
}
const waveReach = z => z.wave ? (k => k >= 1 ? (z.wave = null, 99) : .8 + (CAMP.r + CAMP.long * 1.5 + 8) * k * k)((G.t - z.wave.born) / WAVE) : 99;
// what stands at a place: the new look once the edge has gone by
const lookAt = d => { const z = G.zone; return z.wave && Math.hypot(d.x - CAMP.fire.x, d.y - CAMP.fire.y) > waveReach(z) ? z.wave.old.look : z.look; };
{
  const bare = WILD.ground;
  WILD.ground = z => {
    const reach = z.town ? waveReach(z) : 99;
    if (!z.wave) return bare(z);
    bare(z.wave.old); ctx.save(); ctx.beginPath();
    for (let i = 0; i < 160; i++) { const a = i / 160 * Math.PI * 2, r = reach + (WILD.rnd(i >> 1, 5) - .5) * .9, [x, y] = scr(CAMP.fire.x + Math.cos(a) * r, CAMP.fire.y + Math.sin(a) * r); ctx[i ? 'lineTo' : 'moveTo'](snap(x), snap(y)); }
    ctx.closePath(); ctx.clip(); bare(z); ctx.restore();
    const c = z.look ? CAMP_LOOKS[z.look].fire : ['#d8401a', '#ff8a22', '#ffd24a', '#fff8d0'];
    for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2, r = reach + (WILD.rnd(i, Math.floor(G.t * 12)) - .5) * 1.6, [x, y] = scr(CAMP.fire.x + Math.cos(a) * r, CAMP.fire.y + Math.sin(a) * r); ctx.fillStyle = c[1 + i % 3]; ctx.fillRect(snap(x), snap(y - WILD.rnd(i, 8) * 14), U * (1 + i % 2), U * 2); }
    return true;
  };
}
// a fir bowed under the snow
const snowFir = (v, H = 92) => sprite(`look:fir:${v}:${H}`, () => {
  const w = 56, P = WILD.board(w, H), c = w / 2, base = H - 5, { N, rnd, pick: tone } = WILD;
  for (let j = 0; j < 14; j++) for (let i = -2; i < 3; i++) P.set(c + i, base - j, i < 0 ? '#5a4a44' : '#2c2428');
  const rows = 5 + v % 2;
  for (let r = 0; r < rows; r++) { const top = 3 + r * (H - 26) / rows, h = (H - 20) / rows * 1.55, wide = 7 + r * 18 / rows + rnd(r, v) * 3;
    for (let j = 0; j < h; j++) { const hw = wide * j / h + (rnd(j, r, v) - .5) * 2.4 + 1; for (let i = -Math.round(hw); i <= hw; i++) { const q = i / (hw + 1), n = N((c + i) * 2, (top + j) * 2, v + r), snow = j < h * .5 + n * 5 - Math.abs(q) * 3 && n > .24;
      P.set(c + i, top + j, snow ? tone(['#6c9cb8', '#a8d0e0', '#e0f4fa', '#ffffff'], .95 - (q + 1) * .36 + (n - .5) * .5, c + i, top + j) : tone(['#0c2430', '#143a44', '#20525a', '#347078'], .7 - (q + 1) * .28 + (n - .5) * .5, c + i, top + j)); } } }
  return WILD.rim(P, '#081a24').done();
});
function drawLookDecor(d, look, sx, sy) {
  // on the near side only low things, so they do not hide the camp
  const near = campSide(d) > 4, n = Math.floor(noise(d.x, d.y) * 60), v = near && look === 'swamp' && n % 5 < 1 ? n + 3 : n;
  if (d.type === 'bush') return blit(WILD_EDGE[look]('front', v), sx, sy, { lift: 4 });
  const kind = d.type === 'deep' || (!near && v % 4 === 0) ? 'tall' : 'back';
  const img = look === 'ice' && v % 5 ? snowFir(v % 6, d.type === 'deep' ? 108 : near ? 46 + v % 3 * 5 : 84 + v % 3 * 8) : WILD_EDGE[look](kind, v);
  if (kind === 'tall' && v % 3 === 0 && !(look === 'storm' && noise(d.x, Math.floor(G.t * 3)) < .6)) glow(d.x, d.y, 50, 2.6 * flicker(d.x), BIOME_GLOW[look], .13, .6);
  if (d.type === 'deep') blit(img, sx, sy, { lift: 6 }); else blitScenery(img, sx, sy, d.x + d.y, { lift: 6 });
}
// the same fire, burning in another colour
const lookFire = (look, f) => sprite(`look:fire:${look}:${f}`, () => {
  const src = prop('fire', f), c = makeCanvas(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data, hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), to = CAMP_LOOKS[look].fire.map(hex), from = ['#d8401a', '#ff8a22', '#ffd24a', '#fff8d0', '#ff9a3a'].map(hex); to.push(to[1]);
  for (let i = 0; i < d.length; i += 4) { const k = from.findIndex(q => Math.abs(q[0] - d[i]) + Math.abs(q[1] - d[i + 1]) + Math.abs(q[2] - d[i + 2]) < 12); if (d[i + 3] && k >= 0) [d[i], d[i + 1], d[i + 2]] = to[k]; }
  g.putImageData(im, 0, 0); return c;
});
