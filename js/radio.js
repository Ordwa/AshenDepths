'use strict';
// The radio: the tunes of the game as real recordings, so that they go on with the phone locked, with
// another app in front, or with the window of the computer behind the others. Each tune is rendered once
// to a sound file held in memory and given to an ordinary player, which the system treats like any music app.
Object.assign(ICONS, {
  play: g => { g.p('#1a120b', [[5, 2], [21, 12], [5, 22]]); g.p('#ffd76a', [[7, 5], [18, 12], [7, 19]]); g.p('#fff6c8', [[7, 5], [18, 12], [7, 11]]); },
  pause: g => { for (const x of [4, 13]) { g.r('#1a120b', x, 3, 8, 18); g.r('#ffd76a', x + 2, 5, 4, 14); g.r('#fff6c8', x + 2, 5, 2, 14); } },
});
const radio = { on: false, song: 'camp', trouble: '', player: null, tapes: new Map(), turn: 0, making: new Map() };
// Drawn at half the rate and written at 48000, the rate of the phone: with a file at another rate next to the
// sounds of the game, an iPhone changes its own under them, and everything crackles.
const RADIO_RATE = 24000, FILE_RATE = 48000;

function wavUrl(samples) {
  const head = new DataView(new ArrayBuffer(44)), word = (at, s) => [...s].forEach((c, i) => head.setUint8(at + i, c.charCodeAt(0))), bytes = samples.length * 2;
  word(0, 'RIFF'); head.setUint32(4, 36 + bytes, true); word(8, 'WAVEfmt '); head.setUint32(16, 16, true); head.setUint16(20, 1, true); head.setUint16(22, 1, true);
  head.setUint32(24, FILE_RATE, true); head.setUint32(28, FILE_RATE * 2, true); head.setUint16(32, 2, true); head.setUint16(34, 16, true); word(36, 'data'); head.setUint32(40, bytes, true);
  return URL.createObjectURL(new Blob([head, samples], { type: 'audio/wav' }));
}
// one tune, all its variations, as a WAV file
function record(name) {
  if (radio.tapes.has(name)) return Promise.resolve(radio.tapes.get(name));
  if (!radio.making.has(name)) radio.making.set(name, makeTape(name).finally(() => radio.making.delete(name)));
  return radio.making.get(name);
}
async function makeTape(name) {
  const song = SONGS[name], step = 30 / song.bpm, steps = song.steps * song.tune.length * Math.max(2, (song.passes || [{}]).length), length = steps * step;
  const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext, size = Math.ceil(length * RADIO_RATE), mix = new Float32Array(size);
  // a few bars at a time: thousands of notes at once would be slow on a phone
  const part = song.steps * 4, note = lastNote;
  for (let from = 0; from < steps; from += part) {
    if (from && radio.song !== name) await new Promise(done => setTimeout(done, 400)); // nobody is waiting for it: the one playing comes first
    const many = Math.min(part, steps - from), tape = new Offline(1, Math.ceil((many * step + 5) * RADIO_RATE), RADIO_RATE), live = actx, out = tape.createGain();
    out.gain.value = song.gain || 1; out.connect(tape.destination);
    actx = tape; // the instruments play on whichever context is current
    try { if (!from) lastNote = 0; for (let i = 0; i < many; i++) playStep(song, from + i, i * step + ((from + i) % 2 ? (song.swing || 0) * step : 0) + .01, out); } finally { actx = live; }
    const sound = (await tape.startRendering()).getChannelData(0), at = Math.round(from * step * RADIO_RATE);
    for (let i = 0; i < sound.length; i++) mix[(at + i) % size] += sound[i]; // the last notes ring on over the first ones: no gap when it starts again
  }
  lastNote = note;
  let top = .01; for (const v of mix) top = Math.max(top, Math.abs(v));
  // one value in between every two
  const wide = new Int16Array(size * 2), k = 26000 / top;
  for (let i = 0; i < size; i++) { const v = mix[i], next = mix[(i + 1) % size]; wide[i * 2] = v * k; wide[i * 2 + 1] = (v + next) / 2 * k; }
  const url = wavUrl(wide);
  radio.tapes.set(name, url);
  return url;
}
const radioVolume = () => clamp(Math.pow(OPTIONS.volMaster / 10, 1.3) * Math.pow(OPTIONS.volMusic / 10, 1.3) * 1.6, 0, 1);
function radioPlayer() {
  if (radio.player) return radio.player;
  const a = radio.player = new Audio();
  a.loop = true; // the tune chosen goes on until another is
  // stopped from the lock screen, by a call, by pulled headphones
  a.onpause = () => {
    // some browsers of the iPhone stop it in the act of locking: it is started again, once. If that is refused, on the return
    if (radio.on && !radio.loading && document.hidden && OPTIONS.background && Date.now() - hiddenAt < 3000 && !radio.again) { radio.again = radio.cut = true; a.play().then(() => radio.cut = false).catch(() => { if (radio.on) { radio.on = false; radioShown(); } }); return; }
    if (radio.on && !a.ended && !radio.loading) { radio.on = false; radioShown(); }
  };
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
  // told to be a player of music, and not the sounds of a page, it may go on with the phone locked
  try { if (navigator.audioSession) navigator.audioSession.type = radio.on ? 'playback' : 'auto'; } catch (e) { /* not known here */ }
  if ($('screen').querySelector('[data-song]')) showOptions();
  const system = navigator.mediaSession;
  if (!system || !window.MediaMetadata) return;
  system.metadata = new MediaMetadata({ title: SONGS[radio.song].name, artist: 'Ashen Depths', album: 'Radio dell\'accampamento', artwork: [{ src: radioCover(), sizes: '256x256', type: 'image/png' }] });
  system.playbackState = radio.on ? 'playing' : 'paused';
}
async function tuneIn() {
  const a = radioPlayer(), turn = ++radio.turn, name = radio.song, ready = radio.tapes.has(name);
  radio.on = true; radio.cut = false; radio.trouble = ''; a.volume = radioVolume();
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not known here */ }
  if (a.dataset.song !== name) {
    radio.loading = true;
    // phones let a page play only if it starts inside the press: a moment of silence opens the player, then it
    // stops. Nothing goes round and round while the tune is made.
    if (!ready && !a.src) { const hush = a.src = wavUrl(new Int16Array(FILE_RATE / 4)); a.play().then(() => { if (a.src === hush) a.pause(); }).catch(() => {}); }
    else if (!ready) a.pause(); // not the old tune under the name of the new one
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
  radio.turn++; radio.on = radio.loading = radio.cut = false; radioPlayer().pause(); radioShown();
}
function nextSong(step) {
  const list = Object.keys(SONGS);
  radio.song = list[(list.indexOf(radio.song) + step + list.length) % list.length];
  if (radio.on) tuneIn(); else radioShown();
}
// with the background turned off it keeps quiet when nobody is looking, and takes up again after
let radioSlept = false, hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hiddenAt = Date.now(); radio.again = false;
    // the sounds of the game are silenced by the lock, and would take the radio with them (they are made anew on the return)
    if (radio.on && OPTIONS.background && actx?.state === 'running') actx.suspend().catch(() => {});
  } else if (radio.cut) { radio.cut = false; if (!radio.on) toggleRadio(true); }
  if (document.hidden && radio.on && !OPTIONS.background) { radioSlept = true; toggleRadio(false); }
  else if (!document.hidden && radioSlept) { radioSlept = false; toggleRadio(true); }
});
