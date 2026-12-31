'use strict';
// Playing on a computer: the world is drawn larger and the interface larger still.
// Phones, tablets and TVs never match, so their layout stays exactly as it was.
const COMPUTER = !/Android|iPhone|iPad|iPod|Mobile|TV|BRAVIA/i.test(navigator.userAgent) && matchMedia('(hover: hover) and (pointer: fine)').matches;
let deskUi = 1;

// sets the interface scale for this window and returns how much larger the world is
function fitDesk() {
  const w = window.innerWidth, h = window.innerHeight;
  const desk = COMPUTER && w > h && w >= 900 && h >= 480;
  deskUi = desk ? Math.max(1, Math.min(2.5, h / 380, w / 760)) : 1;
  document.body.classList.toggle('desk', desk);
  document.documentElement.style.setProperty('--ui', deskUi);
  return desk ? Math.max(1, Math.min(1.5, deskUi * .6)) : 1;
}
