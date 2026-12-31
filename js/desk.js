'use strict';
// Playing on a computer: the world is drawn larger and the interface larger still.
// Phones, tablets and TVs never match, so their layout stays exactly as it was.
const COMPUTER = !/Android|iPhone|iPad|iPod|Mobile|TV|BRAVIA/i.test(navigator.userAgent) && matchMedia('(hover: hover) and (pointer: fine)').matches;
let deskUi = 1;

// sets the interface scale for this window and returns how much larger the world is
function fitDesk() {
  const w = window.innerWidth, h = window.innerHeight;
  const desk = COMPUTER && w > h && w >= 900 && h >= 480;
  deskUi = desk ? Math.max(1, Math.min(3.4, h / 400, w / 760)) : 1;
  document.body.classList.toggle('desk', desk);
  document.documentElement.style.setProperty('--ui', deskUi);
  // the world keeps the same share of the window on any monitor: about 240 art pixels top to bottom
  return desk ? Math.max(1, h / 480) : 1;
}

// On a computer the screen names the keys and the mouse, not the console buttons.
const onDesk = () => document.body.classList.contains('desk') && !document.body.classList.contains('pad');
const KEY_LABELS = { ControlRight: 'Ctrl', Space: 'Spazio', Enter: 'Invio', Escape: 'Esc', Backspace: '⌫', Tab: 'Tab' };
// the key bound to an action (a custom setup wins over the defaults)
function keyName(action, button) {
  if (!onDesk()) return button;
  const custom = Object.keys(padMap || {}).find(s => s.startsWith('k:') && padMap[s] === action);
  const code = custom ? custom.slice(2).split('|')[0] : { a: 'Enter', b: 'Space', x: 'KeyR', y: 'ControlRight', start: 'KeyI', menu: 'Escape', select: 'KeyT' }[action];
  return KEY_LABELS[code] || code.replace(/^(Key|Digit|Numpad)/, '') || button;
}
