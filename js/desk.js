'use strict';
// A screen wider than tall: computer, TV, tablet or phone on its side. All get the same layout, with the
// interface scaled to the window. Only a phone held upright has the console under the display.
const COMPUTER = !/Android|iPhone|iPad|iPod|Mobile|TV|BRAVIA/i.test(navigator.userAgent) && matchMedia('(hover: hover) and (pointer: fine)').matches;
let deskUi = 1;

// sets the interface scale for this window and returns how much larger the world is
function fitDesk() {
  const w = window.innerWidth, h = window.innerHeight;
  const desk = w > h;
  deskUi = desk ? Math.max(.6, Math.min(2.4, h / (h < 480 ? 500 : 560), w / 980)) : 1;
  document.body.classList.toggle('desk', desk);
  document.documentElement.style.setProperty('--ui', deskUi);
  // the world keeps the same share of the window on any monitor: about 240 art pixels top to bottom.
  // A phone held upright sees it from a little further away
  return desk ? Math.max(.8, h / 480) : .85;
}

// On a computer the screen names the keys, not the console buttons.
const onDesk = () => COMPUTER && !lastPad;
const keyName = (action, button) => !onDesk() ? button : (keyBinds[action] || {}).label || button;

applyOptions(); // now it is known what kind of device this is
