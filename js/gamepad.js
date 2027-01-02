'use strict';
// External controllers: a real gamepad through the Gamepad API, or whatever keys a TV browser
// sends for it. What each input does can be taught once with the guided setup, which also takes
// care of a single Joy-Con held sideways: "up" is whatever the player pushes as up.

const PAD_KEY = 'ashenDepths.pad5'; // a new name asks everyone to run the setup again
// both groups are asked in the same order: up, right, down, left
const PAD_STEPS = [
  ['up', 'Levetta in SU'], ['right', 'Levetta a DESTRA'], ['down', 'Levetta in GIÙ'], ['left', 'Levetta a SINISTRA'],
  // buttons by position in the hand, not by the arrow printed on them
  ['x', 'Tasto in ALTO'], ['a', 'Tasto a DESTRA'], ['b', 'Tasto in BASSO'], ['y', 'Tasto a SINISTRA'],
  ['menu', 'Tasto MENO'],
];
// drawing of what to press: the stick, the four buttons, minus; what is asked lights up
function padPicture(action) {
  const at = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0], x: [0, -1], a: [1, 0], b: [0, 1], y: [-1, 0] };
  const stickStep = !!DIR_VECTORS[action], [dx, dy] = at[action] || [0, 0];
  const lit = '#ffd24a', dim = '#4a4652';
  const stickArt = `<circle cx="70" cy="90" r="46" fill="#1b1920" stroke="${stickStep ? lit : dim}" stroke-width="4"/>
    <circle cx="${70 + (stickStep ? dx * 24 : 0)}" cy="${90 + (stickStep ? dy * 24 : 0)}" r="24" fill="${stickStep ? lit : dim}"/>
    ${stickStep ? `<path d="M-13 9 L0 -13 L13 9 Z" fill="${lit}" transform="translate(${70 + dx * 66} ${90 + dy * 66}) rotate(${Math.atan2(dx, -dy) * 180 / Math.PI})"/>` : ''}`;
  const buttons = ['x', 'a', 'b', 'y'].map(n => {
    const [bx, by] = at[n], on = n === action, x = 210 + bx * 40, y = 90 + by * 40;
    return `<circle cx="${x}" cy="${y}" r="${on ? 22 : 18}" fill="${on ? lit : dim}"${on ? ' stroke="#fff" stroke-width="4"' : ''}/>
      <text x="${x}" y="${y + 6}" text-anchor="middle" font="800 18px sans-serif" style="font:800 18px sans-serif" fill="${on ? '#1b1508' : '#bdb8c6'}">${n.toUpperCase()}</text>`;
  }).join('');
  const minus = action === 'menu';
  return `<svg viewBox="0 0 340 180" aria-hidden="true">${stickArt}${buttons}
    <rect x="280" y="14" width="46" height="34" rx="9" fill="${minus ? lit : dim}"${minus ? ' stroke="#fff" stroke-width="4"' : ''}/><rect x="291" y="28" width="24" height="6" rx="2" fill="${minus ? '#1b1508' : '#bdb8c6'}"/></svg>`;
}
const PAD_NAMES = { up: 'su', right: 'destra', down: 'giù', left: 'sinistra', a: 'A', b: 'B', x: 'X', y: 'Y', menu: 'Menu', select: 'Select', start: 'Start' };
const DIR_VECTORS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
// always there, buttons by position: what the setup learns goes on top and can be thrown away
const PAD_DEFAULTS = {
  'b:0': 'b', 'b:1': 'a', 'b:2': 'y', 'b:3': 'x', 'b:4': 'select', 'b:8': 'menu', 'b:9': 'start', 'b:12': 'up', 'b:13': 'down', 'b:14': 'left', 'b:15': 'right',
  'a:0-': 'left', 'a:0+': 'right', 'a:1-': 'up', 'a:1+': 'down', 'k:ArrowUp': 'up', 'k:ArrowDown': 'down', 'k:ArrowLeft': 'left', 'k:ArrowRight': 'right',
};

let padMap = null;
try { padMap = JSON.parse(localStorage.getItem(PAD_KEY)); } catch (e) { /* not available */ }
const inputs = new Map();   // signal -> strength (0..1) while it is held
let setup = null, padSteering = false, menuSince = 0;
const lastSignals = [];

const gamepads = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.connected);
// ---------- Computer keyboard ----------
// One key for every control of the console, changeable in the settings. Keys are told apart by
// position (e.code), so the layout of the keyboard does not matter; the label is what is printed.
const KEYS_KEY = 'ashenDepths.keys2'; // a new name brings everyone to the new defaults
const KEY_ACTIONS = [['up', 'Su', 'KeyW', 'W'], ['down', 'Giù', 'KeyS', 'S'], ['left', 'Sinistra', 'KeyA', 'A'], ['right', 'Destra', 'KeyD', 'D'],
  ['a', 'Attacco / parla (A)', 'Enter', 'Invio'], ['b', 'Schiva e corsa (B)', 'ShiftRight', 'Shift'], ['x', 'Attacco secondario (X)', 'Space', 'Spazio'], ['y', 'Quick slot (Y)', 'KeyQ', 'Q'],
  ['start', 'Inventario', 'KeyI', 'I'], ['map', 'Mappa', 'KeyM', 'M'], ['select', 'Portale', 'KeyT', 'T'], ['menu', 'Menu', 'Escape', 'Esc'], ['back', 'Indietro', 'Backspace', '⌫']];
// always there as well, whatever has been chosen
const EXTRA_KEYS = { NumpadEnter: 'a', ShiftLeft: 'b', Tab: 'menu', Backspace: 'back' };
const defaultKeys = () => Object.fromEntries(KEY_ACTIONS.map(([action, , code, label]) => [action, { code, label }]));
let keyBinds = defaultKeys();
try { Object.assign(keyBinds, JSON.parse(localStorage.getItem(KEYS_KEY))); } catch (e) { /* not available */ }
let rebinding = null; // { action, done } while waiting for the new key

function saveKeys() { try { localStorage.setItem(KEYS_KEY, JSON.stringify(keyBinds)); } catch (e) { /* not available */ } }
function resetKeys() { keyBinds = defaultKeys(); saveKeys(); }
function rebind(e) {
  const { action, done } = rebinding;
  if (/^(Control|Alt|Meta|OS)|^F\d+$/.test(e.code) || !e.code) return log('Questo tasto serve al browser: scegline un altro.', 'down');
  rebinding = null;
  if (e.code !== 'Escape' || action === 'menu') {
    const label = e.code === 'Space' ? 'Spazio' : e.code === 'Enter' ? 'Invio' : e.code === 'Escape' ? 'Esc' : e.code.startsWith('Shift') ? (e.code === 'ShiftRight' ? 'Shift dx' : 'Shift sx')
      : e.code.startsWith('Arrow') ? { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' }[e.code] : e.key.length === 1 ? e.key.toUpperCase() : e.key;
    // a key does one thing: whoever had it takes the old one
    const other = Object.keys(keyBinds).find(k => k !== action && keyBinds[k].code === e.code);
    if (other) keyBinds[other] = keyBinds[action];
    keyBinds[action] = { code: e.code, label };
    saveKeys();
  }
  done();
}

// (a key signal carries code, key and number)
function actionOf(signal) {
  if (padMap && padMap[signal]) return padMap[signal];
  if (signal.startsWith('k:')) {
    const code = signal.slice(2).split('|')[0], own = Object.keys(keyBinds).find(k => keyBinds[k].code === code);
    if (own || EXTRA_KEYS[code]) return own || EXTRA_KEYS[code];
  }
  return PAD_DEFAULTS[signal] || PAD_DEFAULTS[signal.split('|')[0]];
}
function resetPad() {
  padMap = null;
  try { localStorage.removeItem(PAD_KEY); } catch (e) { /* not available */ }
  log('Controller: comandi predefiniti ripristinati.', 'up');
}

// ---------- One entry point for every input ----------
function inputDown(signal, strength = 1) {
  const fresh = !inputs.has(signal);
  inputs.set(signal, strength);
  if (!fresh) return;
  lastSignals.unshift(signal); lastSignals.length = Math.min(lastSignals.length, 4);
  unlockAudio();
  if (setup) return setupInput(signal);
  const action = actionOf(signal);
  if (!action || DIR_VECTORS[action]) return;
  if (action === 'menu') menuSince = performance.now();
  if (ACTIONS[action]) ACTIONS[action][0]();
}
function inputUp(signal) {
  if (!inputs.delete(signal) || setup) return;
  const action = actionOf(signal);
  if (action === 'menu') menuSince = 0;
  if (action && ACTIONS[action]) ACTIONS[action][1]();
}

// ---------- Keys (TV browsers turn a controller into these) ----------
// everything the browser says about a key: two buttons may differ in just one of these
let lastPad = false; // was the last thing pressed on a controller?
const setPad = on => { if (lastPad !== on) { lastPad = on; document.body.classList.toggle('on-pad', on); paintKeys(); } };
window.addEventListener('pointerdown', () => setPad(false), true); // a finger on the glass brings the buttons back
const heldKeys = new Map(); // key -> the signal it was pressed with
const keySignal = e => 'k:' + [e.code, e.key, e.keyCode].join('|');
window.addEventListener('keydown', e => {
  if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  const signal = keySignal(e);
  // browser shortcuts (reload, zoom, developer tools) stay with the browser
  if (rebinding) { e.preventDefault(); if (!e.repeat) rebind(e); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || (!setup && !actionOf(signal) && /^F\d+$/.test(e.code))) return;
  e.preventDefault();
  if (!e.repeat) { setPad(false); heldKeys.set(e.code || signal, signal); inputDown(signal); }
});
window.addEventListener('keyup', e => {
  const id = e.code || keySignal(e);
  inputUp(heldKeys.get(id) || keySignal(e));
  heldKeys.delete(id);
});
window.addEventListener('blur', () => { for (const s of [...inputs.keys()]) inputUp(s); });

// ---------- Gamepad API ----------
const gamepadSignals = new Map();
function pollGamepad() {
  const list = gamepads(), has = list.length > 0;
  if (document.body.classList.contains('pad') !== has) {
    document.body.classList.toggle('pad', has);
    if (has) log('Controller collegato.', 'up');
  }
  const now = new Map();
  for (const g of list) {
    g.buttons.forEach((b, i) => { if (b.pressed) now.set('b:' + i, 1); });
    // the dead zone is on the stick as a whole: cutting each axis on its own would bend diagonals
    g.axes.forEach((v, i) => {
      const other = g.axes[i ^ 1] || 0;
      // while teaching the controller only a clear push counts
      const pushed = setup ? Math.abs(v) > .6 && Math.abs(v) > Math.abs(other) : Math.hypot(v, other) > .35 && Math.abs(v) > .08;
      if (pushed) now.set(`a:${i}${v < 0 ? '-' : '+'}`, Math.min(1, Math.abs(v)));
    });
  }
  for (const s of [...gamepadSignals.keys()]) if (!now.has(s)) { gamepadSignals.delete(s); inputUp(s); }
  for (const [s, strength] of now) { if (!gamepadSignals.has(s)) setPad(true); gamepadSignals.set(s, true); inputDown(s, strength); }

  // the stick: sum of the directions currently held, whatever produces them
  let x = 0, y = 0, analog = false;
  if (!setup) for (const [s, strength] of inputs) { const v = DIR_VECTORS[actionOf(s)]; if (v) { x += v[0] * strength; y += v[1] * strength; analog = analog || s.startsWith('a:'); } }
  // Two keys (or two arrows of a d-pad) follow the lines of the floor, which are flatter than 45°:
  // that is the diagonal the eye expects. A real stick goes exactly where it is pushed.
  if (!analog && x && y && playing()) y *= TH / TW;
  if (x || y) { padSteering = true; const d = Math.max(1, Math.hypot(x, y)); steerStick(x / d, y / d); }
  else if (padSteering) { padSteering = false; stick.x = stick.y = 0; navStop(); }

  // holding Menu for a few seconds repeats the setup
  if (menuSince && performance.now() - menuSince > 5000) { menuSince = 0; startPadSetup(); }
  if (setup) tickSetup();
  requestAnimationFrame(pollGamepad);
}
window.addEventListener('load', () => requestAnimationFrame(pollGamepad));

// ---------- Guided setup ----------
// Some browsers send several signals for one button, or the same signal for different buttons.
// So each step collects all it receives; at the end only the signals that belong to one button
// are kept, and the buttons left with none are listed as impossible to tell apart.
function startPadSetup() {
  for (const s of [...inputs.keys()]) { const a = actionOf(s); if (a && ACTIONS[a]) ACTIONS[a][1](); }
  stick.x = stick.y = 0;
  let box = $('padsetup');
  if (!box) { box = document.createElement('div'); box.id = 'padsetup'; document.body.appendChild(box); }
  setup = { step: 0, seen: PAD_STEPS.map(() => new Set()), since: performance.now(), wait: new Set(inputs.keys()), released: 0, result: null };
  drawSetup();
}
function setupInput(signal) {
  if (setup.wait.has(signal)) return;
  if (setup.result) { if (setup.result.map[signal] === setup.result.confirm) keepSetup(); return; }
  setup.seen[setup.step].add(signal);
  setup.released = 0;
}
function nextStep() {
  setup.step++; setup.since = performance.now(); setup.wait = new Set(inputs.keys()); setup.released = 0;
  if (setup.step < PAD_STEPS.length) return drawSetup();
  finishSetup();
}
function finishSetup() {
  const count = new Map();
  setup.seen.forEach(set => set.forEach(s => count.set(s, (count.get(s) || 0) + 1)));
  const map = {}, lost = [];
  PAD_STEPS.forEach(([action], i) => {
    const own = [...setup.seen[i]].filter(s => count.get(s) === 1);
    own.forEach(s => map[s] = action);
    if (setup.seen[i].size && !own.length) lost.push(i);
  });
  if (!Object.keys(map).length) return closeSetup();
  const actions = Object.values(map), confirm = ['a', 'menu', 'b', 'up'].find(n => actions.includes(n)) || actions[0];
  setup.result = { map, confirm, lost, since: performance.now(), limit: lost.length ? 60 : 15 };
  setup.wait = new Set(inputs.keys());
  drawConfirm();
}
function drawConfirm() {
  const { confirm, lost, since, limit } = setup.result, left = Math.max(0, limit - Math.floor((performance.now() - since) / 1000));
  setup.left = left;
  // if some buttons cannot be told apart, what arrived is listed: a photo of it explains why
  const report = lost.length ? `<p class="note">Non distinguo: ${lost.map(i => PAD_NAMES[PAD_STEPS[i][0]]).join(', ')}</p>
    <p class="seen">${PAD_STEPS.map(([a], i) => `${PAD_NAMES[a]}: ${[...setup.seen[i]].join('  ') || '-'}`).join('<br>')}</p>` : '';
  $('padsetup').innerHTML = `<div>${padPicture(confirm)}<p class="ask">Premi ${PAD_NAMES[confirm]} per tenerla</p>${report}<p class="skip">Se no, tra ${left} s torna quella di prima</p></div>`;
}
function keepSetup() {
  padMap = setup.result.map;
  try { localStorage.setItem(PAD_KEY, JSON.stringify(padMap)); } catch (e) { /* not available */ }
  closeSetup('Controller configurato.');
}
function closeSetup(message) {
  setup = null; $('padsetup').remove(); inputs.clear();
  if (message) log(message, 'up');
}
function tickSetup() {
  if (setup.result) {
    for (const k of [...setup.wait]) if (!inputs.has(k)) setup.wait.delete(k);
    const left = Math.max(0, setup.result.limit - Math.floor((performance.now() - setup.result.since) / 1000));
    if (!left) closeSetup('Configurazione annullata: comandi di prima.'); else if (left !== setup.left) drawConfirm();
    return;
  }
  for (const s of [...setup.wait]) if (!inputs.has(s)) setup.wait.delete(s);
  const got = setup.seen[setup.step];
  if (got.size) { // pressed: wait for the release, and a moment more for stragglers
    if ([...got].some(s => inputs.has(s))) return;
    setup.released = setup.released || performance.now();
    if (performance.now() - setup.released > 300) nextStep();
    return;
  }
  const left = 10 - Math.floor((performance.now() - setup.since) / 1000);
  // nothing arrives for this one: skip it. Never Menu: without it there is no way back into the game's screens
  if (left <= 0 && PAD_STEPS[setup.step][0] !== 'menu') return nextStep();
  if (left !== setup.left) { setup.left = left; drawSetup(); }
}
function drawSetup() {
  const [action, text] = PAD_STEPS[setup.step], left = 10 - Math.floor((performance.now() - setup.since) / 1000);
  const dots = PAD_STEPS.map((_, i) => `<i class="${i < setup.step ? (setup.seen[i].size ? 'done' : 'skipped') : i === setup.step ? 'now' : ''}"></i>`).join('');
  $('padsetup').innerHTML = `<div><div class="dots">${dots}</div>${padPicture(action)}<p class="ask">${text}</p>
    <p class="skip">${action === 'menu' ? '' : 'Tra ' + left + ' s'}</p><p class="seen">${lastSignals.join('  ')}</p></div>`;
}

// Back (menus only): leaves a screen like B, without ever dodging.
ACTIONS.back = [() => { if (navLayer) navBack(); }, () => {}];
// The map, straight from the keyboard.
ACTIONS.map = [() => {
  if (G.mode !== 'play' || G.trans) return;
  if ($('screen').firstChild && !$('screen').classList.contains('side')) return;
  if ($('screen').firstChild) unpause();
  togglePanel('map');
}, () => {}];
