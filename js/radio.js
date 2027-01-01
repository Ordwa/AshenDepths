'use strict';
// The radio: the tunes of the game as real recordings, so that they go on with the phone locked, with
// another app in front, or with the window of the computer behind the others. Each tune is rendered once
// to a sound file held in memory and given to an ordinary player, which the system treats like any music app.
Object.assign(ICONS, {
  play: g => { g.p('#1a120b', [[5, 2], [21, 12], [5, 22]]); g.p('#ffd76a', [[7, 5], [18, 12], [7, 19]]); g.p('#fff6c8', [[7, 5], [18, 12], [7, 11]]); },
  pause: g => { for (const x of [4, 13]) { g.r('#1a120b', x, 3, 8, 18); g.r('#ffd76a', x + 2, 5, 4, 14); g.r('#fff6c8', x + 2, 5, 2, 14); } },
});
const radio = { on: false, song: 'camp', trouble: '', player: null, tapes: new Map(), turn: 0 };
const RADIO_RATE = 24000;

// one tune, all its variations, as a WAV file
async function record(name) {
  if (radio.tapes.has(name)) return radio.tapes.get(name);
  const song = SONGS[name], step = 30 / song.bpm, steps = song.steps * song.tune.length * Math.max(2, (song.passes || [{}]).length), length = steps * step;
  const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext, size = Math.ceil(length * RADIO_RATE), mix = new Float32Array(size);
  // a few bars at a time: thousands of notes at once would be slow on a phone
  const part = song.steps * 4, note = lastNote;
  for (let from = 0; from < steps; from += part) {
    const many = Math.min(part, steps - from), tape = new Offline(1, Math.ceil((many * step + 5) * RADIO_RATE), RADIO_RATE), live = actx, out = tape.createGain();
    out.gain.value = song.gain || 1; out.connect(tape.destination);
    actx = tape; // the instruments play on whichever context is current
    try { if (!from) lastNote = 0; for (let i = 0; i < many; i++) playStep(song, from + i, i * step + ((from + i) % 2 ? (song.swing || 0) * step : 0) + .01, out); } finally { actx = live; }
    const sound = (await tape.startRendering()).getChannelData(0), at = Math.round(from * step * RADIO_RATE);
    for (let i = 0; i < sound.length; i++) mix[(at + i) % size] += sound[i]; // the last notes ring on over the first ones: no gap when it starts again
  }
  lastNote = note;
  let top = .01; for (const v of mix) top = Math.max(top, Math.abs(v));
  const file = new DataView(new ArrayBuffer(44 + size * 2)), word = (at, s) => [...s].forEach((c, i) => file.setUint8(at + i, c.charCodeAt(0)));
  word(0, 'RIFF'); file.setUint32(4, 36 + size * 2, true); word(8, 'WAVEfmt '); file.setUint32(16, 16, true); file.setUint16(20, 1, true); file.setUint16(22, 1, true);
  file.setUint32(24, RADIO_RATE, true); file.setUint32(28, RADIO_RATE * 2, true); file.setUint16(32, 2, true); file.setUint16(34, 16, true); word(36, 'data'); file.setUint32(40, size * 2, true);
  for (let i = 0; i < size; i++) file.setInt16(44 + i * 2, mix[i] / top * 26000, true);
  const url = URL.createObjectURL(new Blob([file], { type: 'audio/wav' }));
  radio.tapes.set(name, url);
  return url;
}
const radioVolume = () => clamp(Math.pow(OPTIONS.volMaster / 10, 1.3) * Math.pow(OPTIONS.volMusic / 10, 1.3) * 1.6, 0, 1);
function radioPlayer() {
  if (radio.player) return radio.player;
  const a = radio.player = new Audio();
  a.loop = true; // the tune chosen goes on until another is
  // stopped from the lock screen, by a call, by pulled headphones
  a.onpause = () => { if (radio.on && !a.ended && !radio.loading) { radio.on = false; radioShown(); } };
  a.onplay = () => { if (!radio.on && !radio.loading) { radio.on = true; radioShown(); } };
  const system = navigator.mediaSession;
  if (system) for (const [what, fn] of [['play', () => toggleRadio(true)], ['pause', () => toggleRadio(false)], ['nexttrack', () => nextSong(1)], ['previoustrack', () => nextSong(-1)]]) try { system.setActionHandler(what, fn); } catch (e) { /* not known here */ }
  return a;
}
const radioCover = () => sprite('radio:cover', () => {
  const c = document.createElement('canvas'), g = c.getContext('2d'), pic = WILD.portal ? WILD.portal() : icon('play'); c.width = c.height = 256;
  g.imageSmoothingEnabled = false; g.fillStyle = '#10191c'; g.fillRect(0, 0, 256, 256);
  const k = Math.max(1, Math.floor(224 / Math.max(pic.width, pic.height))); g.drawImage(pic, 128 - pic.width * k / 2, 128 - pic.height * k / 2, pic.width * k, pic.height * k);
  return c.toDataURL();
});
// the page of the settings, if it is the one being looked at, and the controls of the system
function radioShown() {
  if ($('screen').querySelector('[data-song]')) showOptions();
  const system = navigator.mediaSession;
  if (!system || !window.MediaMetadata) return;
  system.metadata = new MediaMetadata({ title: SONGS[radio.song].name, artist: 'Ashen Depths', album: 'Radio dell\'accampamento', artwork: [{ src: radioCover(), sizes: '256x256', type: 'image/png' }] });
  system.playbackState = radio.on ? 'playing' : 'paused';
}
async function tuneIn() {
  const a = radioPlayer(), turn = ++radio.turn, name = radio.song, ready = radio.tapes.has(name);
  radio.on = true; radio.trouble = ''; a.volume = radioVolume();
  if (a.dataset.song !== name) {
    radio.loading = true;
    // phones let a page play only if it starts inside the press: a moment of silence holds the place
    if (!ready && !a.src) { a.src = SILENCE; a.play().catch(() => {}); }
    radioShown();
    try { const url = await record(name); if (turn !== radio.turn) return; a.src = url; a.dataset.song = name; }
    catch (e) { radio.on = radio.loading = false; radio.trouble = 'Questo browser non riesce a preparare il brano.'; return radioShown(); }
  }
  try { await a.play(); } catch (e) {
    if (turn !== radio.turn) return;
    radio.on = false; radio.trouble = e.name === 'NotAllowedError' ? 'Il browser chiede un tocco sullo schermo o un tasto della tastiera prima di suonare: riprova.' : 'Il brano non parte su questo browser.';
  }
  if (turn === radio.turn) radio.loading = false;
  radioShown();
  // the next one is made ready while this plays: in the background there may be no time for it
  const list = Object.keys(SONGS);
  if (radio.on) setTimeout(() => record(list[(list.indexOf(name) + 1) % list.length]).catch(() => {}), 1500);
}
function toggleRadio(on = !radio.on) {
  if (on) return tuneIn();
  radio.turn++; radio.on = radio.loading = false; radioPlayer().pause(); radioShown();
}
function nextSong(step) {
  const list = Object.keys(SONGS);
  radio.song = list[(list.indexOf(radio.song) + step + list.length) % list.length];
  if (radio.on) tuneIn(); else radioShown();
}
// A whole second of it: a few milliseconds going round and round crackle on the iPhone while the tune is made.
const SILENCE = (() => {
  const le = (v, n) => Array.from({ length: n }, (_, i) => String.fromCharCode(v >> 8 * i & 255)).join(''), rate = 8000;
  return 'data:audio/wav;base64,' + btoa('RIFF' + le(36 + rate, 4) + 'WAVEfmt ' + le(16, 4) + le(1, 2) + le(1, 2) + le(rate, 4) + le(rate, 4) + le(1, 2) + le(8, 2) + 'data' + le(rate, 4) + '\x80'.repeat(rate));
})();
// with the background turned off it keeps quiet when nobody is looking, and takes up again after
let radioSlept = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden && radio.on && !OPTIONS.background) { radioSlept = true; toggleRadio(false); }
  else if (!document.hidden && radioSlept) { radioSlept = false; toggleRadio(true); }
});
