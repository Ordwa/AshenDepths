'use strict';
// Modalità console portatile (iPhone in verticale): levetta, tasti A B X Y, MENU SELECT START.
// Lo schermo non si tocca: i menu si usano con la levetta.
// Si attiva sui dispositivi touch; su PC si può forzare aprendo index.html?gbc

const btnHeld = [false, false, false, false, false];
const stick = { x: 0, y: 0 };
let dodgeHeld = false;
let slotHeld = false;
const STEPS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
// what every button does, shared by the touch controls and a real controller: [press, release]
const ACTIONS = {};
let gbcA = null, gbcX = null, navEl = null, navLayer = null, navRepeat = 0;
const navMemory = {};

function autoAim() {
  const p = G.p;
  let best = null, bd = 10;
  for (const m of G.zone.mobs) {
    const d = dist(m, p) - m.r;
    if (m.hp > 0 && !hiding(m) && d < bd && lineClear(p, m)) { best = m; bd = d; }
  }
  return best ? { x: best.x, y: best.y } : { x: p.x + Math.cos(p.face) * 4, y: p.y + Math.sin(p.face) * 4 };
}

function updateGbc() {
  if (!gbcA) return;
  const p = G.p;
  // A = primary attack of the weapon, X = secondary
  [gbcA, gbcX].forEach((el, i) => {
    const s = i ? secondary(p) : CLASSES[p.cls].skills[0], info = s && skillInfo(s);
    el.classList.toggle('empty', !s);
    el.classList.toggle('nomana', !!s && info.cost > p.mana);
    el.querySelector('.cd').style.height = (s && p.cds[s] > 0 && info.cd ? p.cds[s] / info.cd * 100 : 0) + '%';
  });
  // the box in the display shows what Y does
  const m = p.map.y, cell = document.querySelector('#dmap .y');
  const name = keyName('y', 'Y'), tag = document.querySelector('#dmap span');
  if (tag.textContent !== name) tag.textContent = name;
  let icon = '', count = '', off = false, wait = '';
  if (m && m.supply) {
    const s = SUPPLIES[m.supply], n = p.supplies[m.supply] || 0;
    icon = s.icon; count = n; off = !n;
    const left = restOf(m.supply);
    if (left > 0 && s.cd && !G.god) wait = `<u style="--k:${Math.ceil(left / s.cd * 72) / 72}"></u><em>${left > 99 ? Math.ceil(left / 60) + 'm' : Math.ceil(left)}</em>`;
  } else if (m && m.skill) {
    const info = skillInfo(m.skill);
    icon = SKILLS[m.skill].icon; off = !hasSkill(m.skill) || info.cost > p.mana;
    // recharging: a clock-like veil that opens up, with the seconds left
    const left = p.cds[m.skill] || 0;
    if (left > 0 && info.cd) wait = `<u style="--k:${Math.ceil(left / info.cd * 72) / 72}"></u><em>${Math.ceil(left)}</em>`;
  }
  const html = icon + (count === '' ? '' : `<small>${count}</small>`) + wait;
  if (cell.innerHTML !== html) cell.innerHTML = html;
  cell.classList.toggle('off', off);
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

const navItems = layer => [...layer.el.querySelectorAll(carried && /^p:(inv|stash)$/.test(layer.key) ? '.bagrid .cell:not(.shut)' : 'button, .cell, .class')]
  .filter(e => e.offsetParent !== null && !e.closest('.turning'));

// what really scrolls: the page itself, or the box inside it (Miriel's counter)
const scroller = () => [navLayer.el, ...navLayer.el.querySelectorAll('*')].find(e => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) || navLayer.el;

function setFocus(el) {
  if (navEl) navEl.classList.remove('focus');
  navEl = el || null;
  if (!navEl) return;
  navEl.classList.add('focus');
  if (navEl.peek) navEl.peek();
  navEl.scrollIntoView({ block: 'nearest' });
  const items = navItems(navLayer), i = items.indexOf(navEl);
  navMemory[navLayer.key] = i;
  if (i === 0) scroller().scrollTop = 0;
}

// Richiamata a ogni cambio dei menu: tiene sempre una voce selezionata
function navSync() {
  const layer = menuLayer();
  if (!layer) { setFocus(null); navLayer = null; return; }
  if (!navLayer) { sfx('open'); stick.x = stick.y = 0; } // stop walking when a menu opens
  releaseActions();
  const items = navItems(layer);
  const same = navLayer && navLayer.key === layer.key;
  navLayer = layer;
  if (same && items.includes(navEl)) return;
  if (layer.key === 'sheet' && !same) delete navMemory.sheet;
  let i = navMemory[layer.key];
  if (i === undefined) {
    // nelle conferme parte da "Annulla"; nei pannelli salta il tasto in testata
    const no = items.findIndex(e => e.id === 'no');
    const body = items.findIndex(e => e.id !== 'closeBtn');
    i = no >= 0 ? no : Math.max(0, body);
  }
  setFocus(items[Math.min(i, items.length - 1)]);
}

function navMove(dx, dy) {
  if (!navLayer) return;
  if (dx && navEl && navEl.adjust) return navEl.adjust(dx);
  const items = navItems(navLayer);
  if (!items.length) { scroller().scrollTop += dy * 80; return; } // a page only to be read
  if (!navEl || !items.includes(navEl)) return setFocus(items[0]);
  const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const [x, y] = mid(navEl);
  // left and right stay on their row: what is only a few pixels aside, above or below, comes last
  const box = navEl.getBoundingClientRect(), offRow = e => { const r = e.getBoundingClientRect(); return !!dx && (r.bottom <= box.top || r.top >= box.bottom); };
  // the text has carried the selection out of sight, above: the head, which stays in place, is not what comes next
  const page = scroller(), gone = page.contains(navEl) && box.bottom < page.getBoundingClientRect().top + 4;
  let best = null, score = Infinity;
  for (const e of items) {
    if (e === navEl || gone && dy > 0 && items.indexOf(e) < items.indexOf(navEl)) continue;
    const [ex, ey] = mid(e);
    const ahead = (ex - x) * dx + (ey - y) * dy, side = Math.abs((ex - x) * dy) + Math.abs((ey - y) * dx);
    if (ahead < 4) continue;
    const s = ahead + side * 2.5 + (offRow(e) ? 1e5 : 0);
    if (s < score) { score = s; best = e; }
  }
  // what is written between here and the next thing to choose is read first
  if (dy) {
    const el = page, view = el.getBoundingClientRect(), r = best?.getBoundingClientRect();
    if (gone && (dy < 0 || !best)) { el.scrollTop += dy * 80; return; } // up brings it back, and the end of the page is an end
    if (best && el.contains(best) && (dy > 0 ? r.top - view.bottom : view.top - r.bottom) > 60) { el.scrollTop += dy * 80; return; }
  }
  if (!best && dy) {
    // long content scrolls first; at the end of a list the selection goes round to the other end
    const el = scroller(), more = dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 4 : el.scrollTop > 4;
    if (more) { el.scrollTop += dy * 80; return; }
    let far = Infinity;
    for (const e of items) {
      if (e === navEl) continue;
      const [ex, ey] = mid(e), s = ey * dy + Math.abs(ex - x) * .3;
      if (s < far) { far = s; best = e; }
    }
    if (best && (mid(best)[1] - y) * dy >= -4) best = null; // nothing on the other end
  }
  if (best) { setFocus(best); sfx('move'); }
}

// prototype: squashed and sprung back
const bounce = () => { if (navEl?.closest('.polished') && !navEl.disabled) navEl.animate([{ scale: '.93' }, { scale: '1.06' }, { scale: '1' }], { duration: 200, easing: 'ease-out' }); };

function navConfirm() {
  if (navEl) { if (!navEl.dataset.vol && !navEl.disabled) sfx('ok'); navEl.click(); setTimeout(bounce); } // what is in front after the press answers it
  else if (navLayer.key === 'sheet') navBack(); // a page with nothing to choose, like the comparison
}

function navBack() {
  sfx('back');
  if (navLayer.key === 'sheet') return navLayer.el.remove();
  if (carried) return putBack(); // what was being moved
  if (openPanel && !$('screen').firstChild) return leavePanel();
  screenBack?.(); // the title and the death screen lead nowhere
}

// ---------- Comandi ----------
// attack and dodge stop when a menu opens; walking does not
function releaseActions() {
  btnHeld.fill(false);
  slotHeld = false;
  dodgeHeld = false;
}
function releaseAll() {
  releaseActions();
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

// no menu open: the buttons act in the world. Walking only needs to be in game.
const menuOpen = () => !!openPanel || !!$('screen').firstChild;
const playing = () => G.mode === 'play' && !menuOpen() && !G.trans;

// Stick position from -1 to 1: walks in game, moves the selection in menus.
function steerStick(x, y) {
  const d = Math.hypot(x, y);
  if (navLayer) { stick.x = stick.y = 0; return navPush(x, y, d > .5); }
  const active = d > .22 && G.mode === 'play';
  stick.x = active ? x / d : 0;
  stick.y = active ? y / d : 0;
}

// In menus the stick works like a d-pad: one step when pushed, repeating while held.
let navDir = '';
function navStop() { clearTimeout(navRepeat); navDir = ''; }
function navPush(dx, dy, far) {
  if (!far) return navStop();
  const next = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  if (next === navDir) return;
  navStop();
  navDir = next;
  navMove(...STEPS[next]);
  const repeat = delay => navRepeat = setTimeout(() => { if (!navLayer) return navStop(); navMove(...STEPS[navDir]); repeat(140); }, delay);
  repeat(380);
}

function setupGbc() {
  document.body.classList.add('gbc');
  const con = document.createElement('div');
  con.id = 'console';
  con.innerHTML = `<div id="pad">
    <div id="stick"><div class="knob"></div></div>
    <div class="btn x">X<div class="cd"></div></div>
    <div class="btn y">Y</div>
    <div class="btn a">A<div class="cd"></div></div>
    <div class="btn b">B</div>
    <div class="small menu-btn" id="menuBtn"></div><label class="l-menu">MENU</label>
    <div class="small select-btn" id="selectBtn"></div><label class="l-select">SELECT</label>
    <div class="small start-btn" id="startBtn"></div><label class="l-start">START</label>
  </div>`;
  document.body.appendChild(con);

  // levetta analogica: la manopola segue il dito, la direzione è libera a 360°
  const base = $('stick');
  const steer = e => {
    const r = base.getBoundingClientRect();
    const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
    const d = Math.hypot(dx, dy), max = r.width * .28, k = d > max ? max / d : 1;
    moveKnob(dx * k, dy * k);
    steerStick(dx / (r.width * .44), dy / (r.width * .44));
  };
  const stickPointer = holdButton(base, steer, () => { navStop(); resetStick(); });
  base.addEventListener('pointermove', e => { if (e.pointerId === stickPointer()) steer(e); });

  gbcA = con.querySelector('.btn.a');
  new ResizeObserver(applyShell).observe(con); applyShell(); // the body is painted to size
  const bind = (name, el, down, up) => { ACTIONS[name] = [down, up || (() => {})]; holdButton(el, down, up); };
  // menus confirm when A is released: the clipboard and paste dialogs need a completed touch
  let confirming = false;
  bind('a', gbcA, () => {
    if (navLayer) { confirming = true; return; }
    if (!playing()) return;
    if (interactTarget() || G.zone.town) return interact();
    btnHeld[0] = true;
  }, () => {
    btnHeld[0] = false;
    if (confirming && navLayer) navConfirm();
    confirming = false;
  });
  bind('b', con.querySelector('.btn.b'), () => {
    if (tutorialDismiss()) return; // the press is spent on closing the card
    if (navLayer) return navBack();
    if (playing()) dodgeHeld = true;
  }, () => dodgeHeld = false);
  gbcX = con.querySelector('.btn.x');
  bind('x', gbcX, () => {
    // in a menu X is the quick action of the selected entry, where there is one
    if (navLayer) { if (navEl && navEl.quick) navEl.quick(); return; }
    if (playing() && !G.zone.town) btnHeld[1] = true;
  }, () => btnHeld[1] = false);
  // Y: what the player assigned from the inventory
  bind('y', con.querySelector('.btn.y'), () => {
    // in the bag and the storehouse Y picks an object up to move it, and again puts it down
    if (navLayer) { if (carried) navConfirm(); else if (navEl?.carry) navEl.carry(); return; }
    if (!playing()) return;
    slotHeld = true;
    pressSlot();
  }, () => slotHeld = false);
  // MENU: the list of sections. START: inventory. SELECT: portal.
  bind('menu', $('menuBtn'), () => {
    if (G.mode !== 'play' || G.trans) return;
    if (openPanel) closePanel(); else if ($('screen').firstChild) unpause(); else showMenu();
  });
  bind('start', $('startBtn'), () => {
    if (G.mode !== 'play' || G.trans) return;
    // also straight from the MENU list, but not over a question or the settings
    if ($('screen').firstChild && !$('screen').classList.contains('side')) return;
    if ($('screen').firstChild) unpause();
    togglePanel('inv');
  });
  bind('select', $('selectBtn'), () => {
    if (!playing()) return;
    openReturnPortal();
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
  navStop();
  save();
});
window.addEventListener('pagehide', save);
