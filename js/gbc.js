'use strict';
// Modalità console portatile (iPhone in verticale): levetta, croce, tasti A B Z, tasti C.
// Lo schermo non si tocca: i menu si usano con la croce.
// Si attiva sui dispositivi touch; su PC si può forzare aprendo index.html?gbc

const btnHeld = [false, false, false, false, false];
const stick = { x: 0, y: 0 };
const C_BUTTONS = [['left', '◀'], ['down', '▼'], ['right', '▶'], ['up', '▲']]; // abilità 1-4
let gbcA = null, gbcC = [], navEl = null, navLayer = null, navRepeat = 0, treeNav = null;
const navMemory = {};

function autoAim() {
  const p = G.p;
  let best = null, bd = 10;
  for (const m of G.zone.mobs) {
    const d = dist(m, p) - m.r;
    if (m.hp > 0 && d < bd && lineClear(p, m)) { best = m; bd = d; }
  }
  return best ? { x: best.x, y: best.y } : { x: p.x + Math.cos(p.face) * 4, y: p.y + Math.sin(p.face) * 4 };
}

// Cosa farebbe il tasto A invece di attaccare (null = attacca)
function contextAction() {
  const p = G.p, z = G.zone;
  if (z.mobs.some(m => m.hp > 0 && dist(m, p) < 6 && lineClear(p, m))) return null;
  if (z.npcs.some(n => !n.open && dist(n, p) < 1.8)) return '💬';
  if (z.portal && dist(z.portal, p) < 1.8) return '🌀';
  if (z.drops.some(d => d.type !== 'gold' && dist(d, p) < 2.5)) return '✋';
  return null;
}

function updateGbc() {
  if (!GBC || !gbcA) return;
  const p = G.p, st = p.stats;
  CLASSES[p.cls].skills.forEach((s, i) => {
    const el = i ? gbcC[i] : gbcA, info = skillInfo(s), locked = p.level < SKILL_UNLOCK[i];
    el.classList.toggle('nomana', !locked && info.cost > (st.bloodMagic ? p.life : p.mana));
    el.querySelector('.cd').style.height = (p.cds[s] > 0 && info.cd ? p.cds[s] / info.cd * 100 : 0) + '%';
    if (i) el.querySelector('.ico').textContent = locked ? '' : SKILLS[s].icon;
  });
  gbcA.querySelector('.ico').textContent = contextAction() || '';
}

// ---------- Navigazione dei menu ----------
function menuLayer() {
  if ($('screen').firstChild) {
    const h = $('screen').querySelector('h1, h2');
    return { el: $('screen'), key: 's:' + (h ? h.textContent : '') };
  }
  if (!openPanel) return null;
  const sheet = document.querySelector('.sheet');
  return sheet ? { el: sheet, key: 'sheet' } : { el: $('panel'), key: 'p:' + openPanel };
}

const navItems = layer => [...layer.el.querySelectorAll('button, .cell, .class')]
  .filter(e => !e.disabled && e.offsetParent !== null);

function setFocus(el) {
  if (navEl) navEl.classList.remove('focus');
  navEl = el || null;
  if (!navEl) return;
  navEl.classList.add('focus');
  navEl.scrollIntoView({ block: 'nearest' });
  const items = navItems(navLayer), i = items.indexOf(navEl);
  navMemory[navLayer.key] = i;
  if (i === 0) navLayer.el.scrollTop = 0;
}

// Richiamata a ogni cambio dei menu: tiene sempre una voce selezionata
function navSync() {
  const layer = menuLayer();
  if (!layer) { setFocus(null); navLayer = null; return; }
  releaseAll();
  const items = navItems(layer);
  const same = navLayer && navLayer.key === layer.key;
  navLayer = layer;
  if (layer.key === 'p:tree') return setFocus(null); // nell'albero la croce si muove tra i nodi
  if (same && items.includes(navEl)) return;
  if (layer.key === 'sheet' && !same) delete navMemory.sheet;
  let i = navMemory[layer.key];
  if (i === undefined) {
    // nelle conferme parte da "Annulla"; nei pannelli salta il tasto "Chiudi"
    const no = items.findIndex(e => e.id === 'no');
    i = no >= 0 ? no : items.length > 1 && items[0].id === 'closeBtn' ? 1 : 0;
  }
  setFocus(items[Math.min(i, items.length - 1)]);
}

function navMove(dx, dy) {
  if (!navLayer) return;
  if (navLayer.key === 'p:tree' && treeNav) return treeNav.move(dx, dy);
  const items = navItems(navLayer);
  if (!navEl || !items.includes(navEl)) return setFocus(items[0]);
  const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const [x, y] = mid(navEl);
  let best = null, score = Infinity;
  for (const e of items) {
    if (e === navEl) continue;
    const [ex, ey] = mid(e);
    const ahead = (ex - x) * dx + (ey - y) * dy, side = Math.abs((ex - x) * dy) + Math.abs((ey - y) * dx);
    if (ahead < 4) continue;
    const s = ahead + side * 2.5;
    if (s < score) { score = s; best = e; }
  }
  if (best) setFocus(best);
  else if (dy) navLayer.el.scrollTop += dy * 80;
}

function navConfirm() {
  if (navLayer.key === 'p:tree' && treeNav) return treeNav.take();
  if (navEl) navEl.click();
}

function navBack() {
  if (navLayer.key === 'sheet') return navLayer.el.remove();
  if (openPanel && !$('screen').firstChild) {
    if (activeCur || activeGem) { activeCur = activeGem = null; return renderPanel(); }
    return closePanel();
  }
  const back = $('no') || $('resume');
  if (back) back.click();
}

// ---------- Comandi ----------
function releaseAll() {
  btnHeld.fill(false);
  keys.w = keys.a = keys.s = keys.d = keys[' '] = false;
  resetStick();
}

function moveKnob(x, y) {
  const knob = document.querySelector('#stick .knob');
  if (knob) knob.style.transform = `translate(${x}px, ${y}px)`;
}

function resetStick() {
  stick.x = stick.y = 0;
  moveKnob(0, 0);
}

// Ogni tasto segue il proprio dito: si possono premere più tasti insieme
function holdButton(el, down, up) {
  let pid = null;
  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    pid = e.pointerId;
    try { el.setPointerCapture(pid); } catch (err) { /* puntatore già rilasciato */ }
    el.classList.add('down');
    down(e);
  });
  const end = e => {
    if (e.pointerId !== pid) return;
    pid = null;
    el.classList.remove('down');
    if (up) up();
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('lostpointercapture', end);
  return () => pid;
}

const playing = () => G.mode === 'play' && !G.paused && !openPanel;

function setupDpad() {
  const pad = $('dpad');
  let dir = '';
  const stop = () => { clearTimeout(navRepeat); dir = ''; pad.dataset.dir = ''; };
  const step = () => navMove(...{ up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir]);
  const steer = e => {
    const r = pad.getBoundingClientRect();
    const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
    if (Math.hypot(dx, dy) < r.width * .08) return;
    const next = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    if (next === dir) return;
    stop();
    dir = pad.dataset.dir = next;
    step();
    // tenendo premuto continua a scorrere
    const repeat = delay => navRepeat = setTimeout(() => { step(); repeat(130); }, delay);
    repeat(360);
  };
  const pointer = holdButton(pad, steer, stop);
  pad.addEventListener('pointermove', e => { if (e.pointerId === pointer()) steer(e); });
}

function setupGbc() {
  if (!GBC) return;
  document.body.classList.add('gbc');
  const con = document.createElement('div');
  con.id = 'console';
  con.innerHTML = `<div id="pad">
    <svg id="links" viewBox="0 0 100 90"><path d="M80 10 L65 27 L86 34 Z"/></svg>
    <div id="stick"><div class="knob"></div></div>
    <div id="dpad"><i class="h"></i><i class="v"></i><span class="up">▲</span><span class="down-a">▼</span><span class="left">◀</span><span class="right">▶</span></div>
    <div class="round menu-btn" id="menuBtn"></div><label class="l-menu">MENU</label>
    <div class="round start-btn" id="startBtn"></div><label class="l-start">START</label>
    <div class="btn z">Z</div>
    <div class="btn b">B</div>
    <div class="btn a">A<span class="ico"></span><div class="cd"></div></div>
    ${C_BUTTONS.map(([d, arrow], k) => `<div class="btn c c-${d}" data-slot="${k + 1}">${arrow}<span class="ico"></span><div class="cd"></div></div>`).join('')}
  </div>`;
  document.body.appendChild(con);

  // levetta analogica: la manopola segue il dito, la direzione è libera a 360°
  const base = $('stick');
  const steer = e => {
    if (!playing()) return resetStick();
    const r = base.getBoundingClientRect();
    const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
    const d = Math.hypot(dx, dy), max = r.width * .28, k = d > max ? max / d : 1;
    moveKnob(dx * k, dy * k);
    const active = d > r.width * .09;
    stick.x = active ? dx / d : 0;
    stick.y = active ? dy / d : 0;
  };
  const stickPointer = holdButton(base, steer, resetStick);
  base.addEventListener('pointermove', e => { if (e.pointerId === stickPointer()) steer(e); });
  setupDpad();

  gbcA = con.querySelector('.btn.a');
  holdButton(gbcA, () => {
    if (navLayer) return navConfirm();
    if (!playing()) return;
    if (contextAction() || G.zone.town) return interact();
    btnHeld[0] = true;
  }, () => btnHeld[0] = false);
  holdButton(con.querySelector('.btn.b'), () => {
    if (navLayer) return navBack();
    if (playing()) keys[' '] = true;
  }, () => keys[' '] = false);
  holdButton(con.querySelector('.btn.z'), () => {}); // funzione ancora da decidere
  con.querySelectorAll('[data-slot]').forEach(el => {
    const i = +el.dataset.slot;
    gbcC[i] = el;
    holdButton(el, () => {
      if (i === 1 && navLayer && navLayer.key === 'p:tree' && treeNav) return treeNav.refund(); // ◀ rimborsa
      if (playing()) btnHeld[i] = true;
    }, () => btnHeld[i] = false);
  });
  holdButton($('menuBtn'), () => {
    if (G.mode !== 'play') return;
    releaseAll();
    if (openPanel) closePanel(); else if (G.paused) unpause(); else showPause();
  });
  holdButton($('startBtn'), () => {
    if (!playing()) return;
    G.bigMap = !G.bigMap;
    $('minimap').classList.toggle('big', G.bigMap);
  });

  const watch = new MutationObserver(navSync);
  watch.observe($('screen'), { childList: true, subtree: true });
  watch.observe($('panel'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  // niente zoom o scorrimento di pagina di iOS
  document.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  resize();
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  releaseAll();
  clearTimeout(navRepeat);
  save();
  if (G.mode === 'play' && !G.paused && !openPanel) showPause();
});
window.addEventListener('pagehide', save);
