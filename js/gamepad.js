'use strict';
// External controllers: a real gamepad through the Gamepad API, or whatever keys a TV browser
// sends for it. What each input does can be taught once with the guided setup, which also takes
// care of a single Joy-Con held sideways: "up" is whatever the player pushes as up.

const PAD_KEY = 'ashenDepths.pad2'; // a new name asks everyone to run the setup again
const PAD_STEPS = [
  ['up', 'Spingi la levetta in SU'], ['right', 'Spingi la levetta a DESTRA'], ['down', 'Spingi la levetta in GIÙ'], ['left', 'Spingi la levetta a SINISTRA'],
  // by position in the hand, not by the arrow printed on the button
  ['a', 'Dei 4 tondi, premi quello più a DESTRA (A)'], ['b', 'Dei 4 tondi, premi quello più in BASSO (B)'], ['x', 'Dei 4 tondi, premi quello più in ALTO (X)'], ['y', 'Dei 4 tondi, premi quello più a SINISTRA (Y)'],
  ['menu', 'Premi il tasto MENO (Menu)'],
];
const PAD_NAMES = { up: 'su', right: 'destra', down: 'giù', left: 'sinistra', a: 'A', b: 'B', x: 'X', y: 'Y', menu: 'Menu', select: 'Select', start: 'Start' };
const DIR_VECTORS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
// used until the setup has been done: a full controller, buttons by position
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
const actionOf = signal => (padMap || PAD_DEFAULTS)[signal];

// ---------- One entry point for every input ----------
function inputDown(signal, strength = 1, unfamiliar = false) {
  const fresh = !inputs.has(signal);
  inputs.set(signal, strength);
  if (!fresh) return;
  lastSignals.unshift(signal); lastSignals.length = Math.min(lastSignals.length, 4);
  unlockAudio();
  if (setup) return setupInput(signal);
  // sideways on a screen with a controller we do not know yet: teach it first
  if (!padMap && unfamiliar && matchMedia('(orientation: landscape)').matches) return startPadSetup();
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
const keySignal = e => 'k:' + (e.code && e.code !== 'Unidentified' ? e.code : e.key && e.key !== 'Unidentified' ? e.key : e.keyCode);
window.addEventListener('keydown', e => {
  if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  e.preventDefault();
  if (!e.repeat) inputDown(keySignal(e), 1, true);
});
window.addEventListener('keyup', e => inputUp(keySignal(e)));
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
    // a lone Joy-Con or a controller the browser does not know has no reliable button order
    const unfamiliar = g.mapping !== 'standard' || /Joy-Con \((L|R)\)/i.test(g.id || '');
    g.buttons.forEach((b, i) => { if (b.pressed) now.set('b:' + i, [1, unfamiliar]); });
    // the dead zone is on the stick as a whole: cutting each axis on its own would bend diagonals
    g.axes.forEach((v, i) => {
      const other = g.axes[i ^ 1] || 0;
      // while teaching the controller only a clear push counts
      const pushed = setup ? Math.abs(v) > .6 && Math.abs(v) > Math.abs(other) : Math.hypot(v, other) > .35 && Math.abs(v) > .08;
      if (pushed) now.set(`a:${i}${v < 0 ? '-' : '+'}`, [Math.min(1, Math.abs(v)), unfamiliar]);
    });
  }
  for (const s of [...gamepadSignals.keys()]) if (!now.has(s)) { gamepadSignals.delete(s); inputUp(s); }
  for (const [s, [strength, unfamiliar]] of now) { gamepadSignals.set(s, true); inputDown(s, strength, unfamiliar); }

  // the stick: sum of the directions currently held, whatever produces them
  let x = 0, y = 0;
  if (!setup) for (const [s, strength] of inputs) { const v = DIR_VECTORS[actionOf(s)]; if (v) { x += v[0] * strength; y += v[1] * strength; } }
  if (x || y) { padSteering = true; const d = Math.max(1, Math.hypot(x, y)); steerStick(x / d, y / d); }
  else if (padSteering) { padSteering = false; stick.x = stick.y = 0; navStop(); }

  // holding Menu for a few seconds repeats the setup
  if (menuSince && performance.now() - menuSince > 5000) { menuSince = 0; startPadSetup(); }
  if (setup) tickSetup();
  requestAnimationFrame(pollGamepad);
}
window.addEventListener('load', () => requestAnimationFrame(pollGamepad));

// ---------- Guided setup ----------
function startPadSetup() {
  for (const s of [...inputs.keys()]) { const a = actionOf(s); if (a && ACTIONS[a]) ACTIONS[a][1](); }
  stick.x = stick.y = 0;
  let box = $('padsetup');
  if (!box) { box = document.createElement('div'); box.id = 'padsetup'; document.body.appendChild(box); }
  setup = { step: 0, map: {}, since: performance.now(), note: '', wait: new Set(inputs.keys()), got: null, released: 0 };
  drawSetup();
}
// One press may arrive as more than one signal: they all belong to the same step,
// which ends only when everything has been let go.
function setupInput(signal) {
  if (setup.wait.has(signal)) return;
  const action = PAD_STEPS[setup.step][0], taken = setup.map[signal];
  if (taken && taken !== action) {
    if (!setup.got) { setup.note = `Questo segnale è già usato per "${PAD_NAMES[taken]}": lo schermo non li distingue.`; drawSetup(); }
    return;
  }
  setup.map[signal] = action;
  setup.got = setup.got || new Set();
  setup.got.add(signal);
  setup.released = 0;
}
function nextStep() {
  setup.step++; setup.note = ''; setup.since = performance.now(); setup.wait = new Set(inputs.keys()); setup.got = null; setup.released = 0;
  if (setup.step < PAD_STEPS.length) return drawSetup();
  const map = setup.map;
  setup = null; $('padsetup').remove(); inputs.clear();
  if (!Object.keys(map).length) return;
  padMap = map;
  try { localStorage.setItem(PAD_KEY, JSON.stringify(map)); } catch (e) { /* not available */ }
  log('Controller configurato.', 'up');
}
function tickSetup() {
  for (const s of [...setup.wait]) if (!inputs.has(s)) setup.wait.delete(s);
  if (setup.got) { // pressed: wait for the release, and a moment more for stragglers
    if ([...setup.got].some(s => inputs.has(s))) return;
    setup.released = setup.released || performance.now();
    if (performance.now() - setup.released > 250) nextStep();
    return;
  }
  const left = 10 - Math.floor((performance.now() - setup.since) / 1000);
  if (left <= 0) return nextStep(); // nothing arrives for this one: skip it
  if (left !== setup.left) { setup.left = left; drawSetup(); }
}
function drawSetup() {
  const [, text] = PAD_STEPS[setup.step];
  $('padsetup').innerHTML = `<div><h2>Configura il controller</h2><p class="count">${setup.step + 1} di ${PAD_STEPS.length}</p><p class="ask">${text}</p>
    <p class="note">${setup.note}</p><p class="skip">Salta da solo tra ${10 - Math.floor((performance.now() - setup.since) / 1000)} s</p><p class="seen">Ricevuto: ${lastSignals.join('  ') || 'niente'}</p></div>`;
}
