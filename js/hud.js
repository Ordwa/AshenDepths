'use strict';
// The interface over the world: hearts, mana, floors, little map. Its signs are painted here,
// pixel by pixel like everything else, and its lettering is the pixel face in font/.
const PIXEL = '"Jersey 15", Georgia, serif';
const HUD_SIGNS = {
  heart: [{ o: '#2a0a12', r: '#e8344a', d: '#a81c38', l: '#ff8a90', w: '#ffffff' }, [
    '..ooo.ooo..', '.orrrorrdo.', 'orwlrrrrrdo', 'orlrrrrrrdo', 'orrrrrrrrdo', 'orrrrrrrddo', '.orrrrrddo.', '..orrrddo..', '...orddo...', '....odo....', '.....o.....']],
  drop: [{ o: '#0c1230', r: '#3f86f0', d: '#2450b0', l: '#9cd0ff', w: '#ffffff' }, [
    '....o....', '...oro...', '...oro...', '..orrro..', '..orrrdo.', '.olrrrrdo', '.owlrrrdo', 'orlrrrrdo', 'orrrrrddo', '.orrrddo.', '..ooooo..']],
  skull: [{ o: '#1a1018', r: '#f4ead2', d: '#b8a68c' }, [
    '..ooooooo..', '.orrrrrrdo.', 'orrrrrrrrdo', 'oroorrroodo', 'oroorrroodo', 'orrrrorrddo', '.odrrrrrdo.', '..orororo..', '..orororo..', '...ooooo...']],
};
const hudSign = name => `<img class="px" alt="" src="${sprite(`url:hud:${name}`, () => {
  const [tones, rows] = HUD_SIGNS[name], c = makeCanvas(rows[0].length, rows.length), g = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((k, x) => { if (tones[k]) { g.fillStyle = tones[k]; g.fillRect(x, y, 1, 1); } }));
  return c.toDataURL();
})}">`;
for (const [box, name] of [['.orb.life', 'heart'], ['.orb.mana', 'drop'], ['#bossBar', 'skull']]) document.querySelector(box).insertAdjacentHTML('beforeend', `<b class="sign">${hudSign(name)}</b>`);
// the canvas can write with the face only once it has arrived
if (document.fonts) document.fonts.load('16px "Jersey 15"').then(() => { shellDrawn = ''; applyShell(); }).catch(() => {});

// a bar answers to what happens: it shakes at a blow, and its sign beats when little is left
const hudSeen = {};
function hudPulse(el, name, value, max) {
  const was = hudSeen[name]; hudSeen[name] = value;
  el.classList.toggle('low', name === 'life' && value > 0 && value < max * .3);
  if (was === undefined || Math.abs(value - was) < max * .04) return;
  const kind = value < was ? 'hurt' : 'gain';
  el.classList.remove('hurt', 'gain'); void el.offsetWidth; el.classList.add(kind);
}
