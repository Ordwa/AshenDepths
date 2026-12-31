'use strict';
// Modalità console portatile (iPhone in verticale): levetta, croce, tasti A B Z, tasti C.
// Lo schermo non si tocca: i menu si usano con la croce.
// Si attiva sui dispositivi touch; su PC si può forzare aprendo index.html?gbc

const btnHeld = [false, false, false, false, false];
const stick = { x: 0, y: 0 };
const arrowHeld = {};
const C_BUTTONS = [['left', '◀'], ['down', '▼'], ['right', '▶'], ['up', '▲']]; // in game: what the player mapped
let gbcA = null, gbcZ = null, navEl = null, navLayer = null, navRepeat = 0;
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

function updateGbc() {
  if (!GBC || !gbcA) return;
  const p = G.p;
  // A = primary attack of the weapon, Z = secondary
  [gbcA, gbcZ].forEach((el, i) => {
    const s = CLASSES[p.cls].skills[i], info = s && skillInfo(s);
    el.classList.toggle('nomana', !!s && info.cost > p.mana);
    el.querySelector('.cd').style.height = (s && p.cds[s] > 0 && info.cd ? p.cds[s] / info.cd * 100 : 0) + '%';
  });
  // the small cross in the display shows what each arrow does
  for (const d of DIRS) {
    const m = p.map[d], cell = document.querySelector('#dmap .' + d);
    let icon = '', count = '', off = false;
    if (m && m.supply) {
      const s = SUPPLIES[m.supply], n = p.supplies[m.supply] || 0;
      icon = s.icon; count = s.unique ? '' : n; off = !n;
    } else if (m && m.skill) {
      const info = skillInfo(m.skill);
      icon = SKILLS[m.skill].icon; off = !hasSkill(m.skill) || info.cost > p.mana || p.cds[m.skill] > 0;
    }
    const html = icon + (count === '' ? '' : `<small>${count}</small>`);
    if (cell.innerHTML !== html) cell.innerHTML = html;
    cell.classList.toggle('off', off);
  }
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
  // during play the menus sit on the right and the camera makes room for them
  document.body.classList.toggle('side-open', !!layer && G.mode === 'play');
  if (!layer) { setFocus(null); navLayer = null; return; }
  if (!navLayer) sfx('open');
  releaseActions();
  const items = navItems(layer);
  const same = navLayer && navLayer.key === layer.key;
  navLayer = layer;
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
  if (dx && navEl && navEl.dataset.vol) return changeVolume(navEl.dataset.vol, dx);
  if (dx && navEl && navEl.adjust) return navEl.adjust(dx);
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
  if (best) { setFocus(best); sfx('move'); }
  else if (dy) navLayer.el.scrollTop += dy * 80;
}

function navConfirm() {
  if (navEl) { if (!navEl.dataset.vol) sfx('ok'); navEl.click(); }
}

function navBack() {
  sfx('back');
  if (navLayer.key === 'sheet') return navLayer.el.remove();
  if (openPanel && !$('screen').firstChild) {
    // a panel opened from the menu goes back to the menu
    const toMenu = panelFromMenu;
    closePanel();
    if (toMenu) showPause();
    return;
  }
  const back = $('no') || $('back') || $('resume');
  if (back) back.click();
}

// ---------- Comandi ----------
// attack and dodge stop when a menu opens; walking does not
function releaseActions() {
  btnHeld.fill(false);
  for (const d of DIRS) arrowHeld[d] = false;
  keys[' '] = false;
}
function releaseAll() {
  releaseActions();
  keys.w = keys.a = keys.s = keys.d = false;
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

// no menu open: A, B and the arrows act in the world. Walking only needs to be in game.
const menuOpen = () => !!openPanel || !!$('screen').firstChild;
const playing = () => G.mode === 'play' && !menuOpen();

function setupDpad() {
  const pad = $('dpad');
  let dir = '';
  const stop = () => { clearTimeout(navRepeat); dir = ''; pad.dataset.dir = ''; };
  const step = () => navMove(...{ up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir]);
  const steer = e => {
    const r = pad.getBoundingClientRect();
    const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
    if (Math.hypot(dx, dy) < r.width * .05) return;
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
    <svg id="links" viewBox="0 0 100 90"><path d="M80 54 L65 71 L86 78 Z"/></svg>
    <div id="stick"><div class="knob"></div></div>
    <div id="dpad"><i class="h"></i><i class="v"></i><span class="up">▲</span><span class="down-a">▼</span><span class="left">◀</span><span class="right">▶</span></div>
    <div class="round menu-btn" id="menuBtn"></div><label class="l-menu">MENU</label>
    <div class="btn z">Z<div class="cd"></div></div>
    <div class="btn b">B</div>
    <div class="btn a">A<div class="cd"></div></div>
    ${C_BUTTONS.map(([d, arrow]) => `<div class="btn c c-${d}" data-arrow="${d}">${arrow}</div>`).join('')}
  </div>`;
  document.body.appendChild(con);

  // levetta analogica: la manopola segue il dito, la direzione è libera a 360°
  const base = $('stick');
  const steer = e => {
    if (G.mode !== 'play') return resetStick();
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
  // menus confirm when A is released: the clipboard and paste dialogs need a completed touch
  let confirming = false;
  holdButton(gbcA, () => {
    if (navLayer) { confirming = true; return; }
    if (!playing()) return;
    if (interactTarget() || G.zone.town) return interact();
    btnHeld[0] = true;
  }, () => {
    btnHeld[0] = false;
    if (confirming && navLayer) navConfirm();
    confirming = false;
  });
  holdButton(con.querySelector('.btn.b'), () => {
    if (navLayer) return navBack();
    if (playing()) keys[' '] = true;
  }, () => keys[' '] = false);
  gbcZ = con.querySelector('.btn.z');
  holdButton(gbcZ, () => {
    // in a menu Z is the quick action of the selected entry, where there is one
    if (navLayer) { if (navEl && navEl.quick) navEl.quick(); return; }
    if (playing() && !G.zone.town) btnHeld[1] = true;
  }, () => btnHeld[1] = false);
  // in menus the arrows move, in game they do what the player mapped on them
  con.querySelectorAll('[data-arrow]').forEach(el => {
    const d = el.dataset.arrow;
    holdButton(el, () => {
      if (navLayer) return navMove(...{ up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[d]);
      if (!playing()) return;
      arrowHeld[d] = true;
      pressArrow(d);
    }, () => arrowHeld[d] = false);
  });
  holdButton($('menuBtn'), () => {
    if (G.mode !== 'play') return;
    if (openPanel) closePanel(); else if ($('screen').firstChild) unpause(); else showPause();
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
  if (playing()) showPause();
});
window.addEventListener('pagehide', save);
