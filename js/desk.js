'use strict';
// ONE INTERFACE. Every menu is laid out in a single square, the display of a phone held upright (393 x 404).
// A phone shows it as it is; a computer, a tablet or a phone on its side shows the very same square, only
// larger: nothing in the style sheets may ask what kind of device it is on. Life, mana, map and floors
// are drawn at the same scale and pushed out to the edges of the wider picture.
const COMPUTER = !/Android|iPhone|iPad|iPod|Mobile|TV|BRAVIA/i.test(navigator.userAgent) && matchMedia('(hover: hover) and (pointer: fine)').matches;
const SQUARE = { w: 393, h: 404, edge: 8 };
let deskUi = 1;

// sets the scale of the interface for this window and returns how much larger the world is
function fitDesk() {
  const w = window.innerWidth, h = window.innerHeight, lying = w > h, card = lying || w > 520, stage = $('stage');
  // on-screen buttons keep both sides for themselves (the same measures as --pl and --pr in menus.css)
  const pad = lying && document.body.classList.contains('touch-pad') ? Math.min(h / 100, 4.6) * 85 : 0;
  deskUi = card ? Math.max(.5, Math.min(stage.clientHeight / (SQUARE.h + SQUARE.edge), (stage.clientWidth - pad) / (SQUARE.w + SQUARE.edge))) : 1;
  document.body.classList.toggle('card', card);
  document.documentElement.style.setProperty('--ui', deskUi);
  // the world keeps the same share of the window on any monitor: about 240 art pixels top to bottom.
  // A phone held upright sees it from a little further away
  return lying ? Math.max(.8, h / 480) : .85;
}

// On a computer the screen names the keys, not the console buttons.
const onDesk = () => COMPUTER && !lastPad;
const keyName = (action, button) => !onDesk() ? button : (keyBinds[action] || {}).label || button;

applyOptions(); // now it is known what kind of device this is
