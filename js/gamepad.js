'use strict';
// A real controller (Joy-Con pair, Xbox, PlayStation...) through the browser's Gamepad API.
// Buttons are matched by position, as on the Nintendo layout: bottom B, right A, left Y, top X.

const PAD_BUTTONS = { 0: 'b', 1: 'a', 2: 'y', 3: 'x', 4: 'menu', 6: 'menu', 8: 'select', 9: 'start' };
const PAD_DIRS = { 12: [0, -1], 13: [0, 1], 14: [-1, 0], 15: [1, 0] };
const padHeld = {};
let padSteering = false;

const gamepads = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.connected);

function pollGamepad() {
  const list = gamepads();
  const has = list.length > 0;
  if (document.body.classList.contains('pad') !== has) {
    document.body.classList.toggle('pad', has);
    if (has) log('Controller collegato.', 'up');
    else { for (const k in padHeld) { if (ACTIONS[k]) ACTIONS[k][1](); delete padHeld[k]; } resetStick(); navStop(); }
  }
  if (has) {
    // two separate Joy-Cons may show up as two controllers: read them together
    const down = {};
    let x = 0, y = 0;
    for (const g of list) {
      g.buttons.forEach((b, i) => { if (b.pressed && PAD_BUTTONS[i]) down[PAD_BUTTONS[i]] = true; });
      for (const i in PAD_DIRS) if (g.buttons[i] && g.buttons[i].pressed) { x += PAD_DIRS[i][0]; y += PAD_DIRS[i][1]; }
      for (let i = 0; i + 1 < g.axes.length && i < 4; i += 2) if (Math.hypot(g.axes[i], g.axes[i + 1]) > .25 && !x && !y) { x = g.axes[i]; y = g.axes[i + 1]; }
    }
    for (const name in ACTIONS) {
      if (down[name] && !padHeld[name]) { padHeld[name] = true; unlockAudio(); ACTIONS[name][0](); }
      else if (!down[name] && padHeld[name]) { delete padHeld[name]; ACTIONS[name][1](); }
    }
    if (x || y) { padSteering = true; const d = Math.max(1, Math.hypot(x, y)); steerStick(x / d, y / d); }
    else if (padSteering) { padSteering = false; stick.x = stick.y = 0; navStop(); }
  }
  requestAnimationFrame(pollGamepad);
}
window.addEventListener('load', () => requestAnimationFrame(pollGamepad));
