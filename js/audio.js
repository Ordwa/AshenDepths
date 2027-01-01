'use strict';
// Sound effects, menu sounds and music, all synthesised: no audio files.
// Volumes (0-10) come from OPTIONS: master, music, effects, menus.

let actx = null, buses = null, noiseBuffer = null;
const lastPlayed = {};
const MENU_SOUNDS = ['move', 'ok', 'back', 'open'];

function applyVolumes() {
  if (!buses) return;
  const v = k => Math.pow(OPTIONS[k] / 10, 1.6);
  buses.master.gain.value = v('volMaster') * 1.4;
  buses.music.gain.value = v('volMusic') * 1.5;
  buses.sfx.gain.value = v('volSfx') * 1.5;
  buses.menu.gain.value = v('volMenu');
}

function buildGraph() {
  const node = to => { const g = actx.createGain(); g.connect(to); return g; };
  const master = node(actx.destination);
  buses = { master, music: node(master), sfx: node(master), menu: node(master) };
  noiseBuffer = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  applyVolumes();
}

// iOS only lets audio start (or restart) from inside a touch or key event, while sounds are
// played by the game loop: so the context is woken up on every gesture.
function unlockAudio() {
  try {
    if (actx && actx.state === 'closed') actx = null;
    if (!actx) {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      buildGraph();
      // a silent sample played inside the gesture finishes the unlock on older iOS
      const s = actx.createBufferSource();
      s.buffer = actx.createBuffer(1, 1, 22050);
      s.connect(actx.destination); s.start(0);
    }
    if (actx.state !== 'running') actx.resume().catch(() => {});
  } catch (e) { /* audio not available */ }
}
for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) window.addEventListener(type, unlockAudio, true);
// Back from another app iOS can leave the old context mute even though it says "running":
// drop it, the next touch creates a new one.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !actx) return;
  actx.close().catch(() => {});
  actx = buses = null;
});

function envelope(dest, at, dur, peak, attack = .004) {
  const g = actx.createGain();
  g.gain.setValueAtTime(.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + attack);
  g.gain.exponentialRampToValueAtTime(.0001, at + dur);
  g.connect(dest);
  return g;
}
function tone(dest, { from, to = from, dur, type = 'sine', peak, delay = 0, attack }) {
  const at = actx.currentTime + delay, o = actx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(to, at + dur);
  o.connect(envelope(dest, at, dur, peak, attack));
  o.start(at); o.stop(at + dur + .02);
}
function hiss(dest, { dur, peak, filter = 'lowpass', from, to = from, delay = 0 }) {
  const at = actx.currentTime + delay, s = actx.createBufferSource(), f = actx.createBiquadFilter();
  s.buffer = noiseBuffer; f.type = filter;
  f.frequency.setValueAtTime(from, at);
  f.frequency.exponentialRampToValueAtTime(to, at + dur);
  s.connect(f).connect(envelope(dest, at, dur, peak));
  s.start(at, Math.random() * .4); s.stop(at + dur + .02);
}
const notes = (dest, list, step, dur, type, peak) => list.forEach((f, i) => tone(dest, { from: f, dur, type, peak, delay: i * step }));

const SOUNDS = {
  // swings and spells
  hit: d => hiss(d, { dur: .12, peak: .22, filter: 'bandpass', from: 2600, to: 600 }),
  cast: d => { tone(d, { from: 340, to: 860, dur: .14, type: 'triangle', peak: .12 }); hiss(d, { dur: .1, peak: .08, filter: 'highpass', from: 3000 }); },
  boom: d => { hiss(d, { dur: .45, peak: .5, from: 900, to: 80 }); tone(d, { from: 110, to: 34, dur: .4, peak: .35 }); },
  dodge: d => hiss(d, { dur: .2, peak: .16, filter: 'bandpass', from: 500, to: 2200 }),
  blink: d => { tone(d, { from: 1500, to: 240, dur: .16, peak: .14 }); tone(d, { from: 240, to: 1700, dur: .18, peak: .12, delay: .15 }); },
  wind: d => { hiss(d, { dur: .34, peak: .28, filter: 'bandpass', from: 350, to: 3200 }); hiss(d, { dur: .22, peak: .1, filter: 'highpass', from: 2500, delay: .08 }); },
  // feedback
  clink: d => { tone(d, { from: 2100, to: 1500, dur: .09, type: 'triangle', peak: .13 }); hiss(d, { dur: .05, peak: .22, from: 4000, to: 900 }); },
  dig: d => hiss(d, { dur: .16, peak: .26, filter: 'bandpass', from: 900, to: 200 }),
  thwack: d => { hiss(d, { dur: .07, peak: .3, from: 1400, to: 200 }); tone(d, { from: 190, to: 70, dur: .09, type: 'square', peak: .07 }); },
  crit: d => { hiss(d, { dur: .14, peak: .4, from: 3000, to: 300 }); tone(d, { from: 1250, to: 900, dur: .13, type: 'triangle', peak: .14 }); },
  kill: d => { tone(d, { from: 150, to: 42, dur: .2, peak: .3 }); hiss(d, { dur: .18, peak: .18, from: 600, to: 90 }); },
  hurt: d => { tone(d, { from: 150, to: 62, dur: .18, type: 'sawtooth', peak: .18 }); hiss(d, { dur: .1, peak: .2, from: 800, to: 200 }); },
  die: d => { tone(d, { from: 220, to: 38, dur: 1.1, type: 'sawtooth', peak: .22 }); hiss(d, { dur: .9, peak: .2, from: 700, to: 60 }); },
  step: d => hiss(d, { dur: .05, peak: .05, from: 700, to: 250 }),
  coin: d => notes(d, [1320, 1760], .055, .14, 'sine', .12),
  loot: d => notes(d, [660, 880], .06, .16, 'triangle', .14),
  rare: d => notes(d, [523, 659, 784, 1047], .08, .3, 'sine', .14),
  fanfare: d => notes(d, [392, 523, 659, 784], .1, .4, 'triangle', .16),
  potion: d => [0, 1, 2, 3].forEach(i => tone(d, { from: 300 + i * 90, to: 520 + i * 90, dur: .08, peak: .13, delay: i * .05 })),
  portal: d => { tone(d, { from: 160, to: 640, dur: .7, peak: .16, attack: .25 }); hiss(d, { dur: .7, peak: .1, filter: 'bandpass', from: 300, to: 2400 }); },
  // menus
  move: d => tone(d, { from: 620, to: 660, dur: .045, type: 'square', peak: .05 }),
  ok: d => notes(d, [660, 990], .045, .09, 'square', .06),
  back: d => notes(d, [520, 350], .045, .09, 'square', .06),
  open: d => notes(d, [440, 587, 784], .035, .08, 'triangle', .09),
};

function sfx(type) {
  try {
    if (!actx || !buses || !SOUNDS[type]) return;
    const now = performance.now();
    if (now - (lastPlayed[type] || 0) < 45) return; // many hits at once sound as one
    lastPlayed[type] = now;
    SOUNDS[type](MENU_SOUNDS.includes(type) ? buses.menu : buses.sfx);
  } catch (e) { /* audio not available */ }
}

// ---------- Music ----------
// Original loops written here, one per place. Notes are written eight to a bar:
// a name plays it, '-' holds the previous one, '.' is silence.
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freq = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 440 * Math.pow(2, (SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12 - 69) / 12); };
// chords: root in octave 3, then the intervals
const CHORD = (root, kind) => { const base = freq(root + '3'); return ({ m: [0, 3, 7], M: [0, 4, 7], d: [0, 3, 6], s: [0, 5, 7] })[kind].map(s => base * Math.pow(2, s / 12)); };

// bass: 0 root, 1 third, 2 fifth, 3 octave of the root; drums: k kick, s snare, h hat, x anvil
const SONGS = {
  title: { bpm: 122, lead: 'square', bass: '0 . 0 3 . 0 2 .', arp: '0 2 3 2 0 2 3 2', drums: 'k h s h k k s h',
    chords: 'Dm Bb F C Dm Bb Gm A', tune: ['D5 - A4 D5 F5 - E5 D5', 'F5 - D5 - Bb4 D5 F5 -', 'A5 - G5 F5 C5 - F5 A5', 'G5 - - E5 C5 - D5 E5', 'D5 - A4 D5 F5 - G5 A5', 'Bb5 - A5 G5 F5 - D5 -', 'G5 - Bb5 - A5 G5 F5 E5', 'E5 - C#5 E5 A5 - - .'] },
  camp: { bpm: 96, lead: 'triangle', bass: '0 . . 2 . . 3 .', arp: '0 . 1 . 2 . 1 .', drums: '. . h . . . h .',
    chords: 'C G Am F C G F G', tune: ['E5 - G5 - C5 - D5 E5', 'D5 - - B4 G4 - A4 B4', 'C5 - E5 - A5 - G5 E5', 'F5 - - E5 D5 C5 D5 -', 'E5 - G5 - C6 - B5 G5', 'D5 - G5 - B5 - A5 G5', 'A5 - F5 - C5 - F5 A5', 'G5 - - F5 E5 D5 - .'] },
  forge: { bpm: 108, lead: 'square', bass: '0 0 . 0 0 . 2 .', arp: null, drums: 'k . x . k k x h',
    chords: 'Em Em C D Em Em Am B', tune: ['E4 . E4 G4 . B4 A4 G4', 'E4 . E4 G4 . D5 B4 .', 'C5 . C5 B4 . G4 E4 G4', 'A4 . A4 F#4 . D5 A4 .', 'E5 . E5 D5 . B4 G4 B4', 'E5 . G5 E5 . D5 B4 .', 'C5 - B4 A4 C5 - E5 -', 'D#5 - B4 F#4 B4 - . .'] },
  swamp: { bpm: 92, lead: 'sawtooth', bass: '0 . 3 . 2 . 3 .', arp: null, drums: 'k . h s . h k h',
    chords: 'Gm Gm Cm D Gm Eb Cm D', tune: ['G4 . Bb4 . D5 C#5 D5 .', 'Bb4 . G4 . A4 Bb4 G4 .', 'C5 . Eb5 . G5 F#5 G5 .', 'F#5 - D5 - A4 . D5 .', 'G4 . Bb4 D5 G5 - F5 D5', 'Eb5 . G5 . Bb5 A5 G5 .', 'Eb5 D5 C5 . G4 . C5 Eb5', 'D5 - C5 A4 F#4 - . .'] },
  void: { bpm: 84, lead: 'sine', bass: '0 . . . . . 2 .', arp: '0 1 2 3 2 1 2 1', drums: 'k . . . . . h .',
    chords: 'Bm Bm G F# Bm Em G F#', tune: ['F#5 - - - D5 - B4 -', 'C#5 - D5 - F#5 - - -', 'G5 - - - D5 - B4 D5', 'C#5 - - - A#4 - - .', 'B5 - - - F#5 - D5 -', 'E5 - G5 - B5 - - A5', 'G5 - - D5 B4 - D5 G5', 'F#5 - - - C#5 - - .'] },
  bones: { bpm: 116, lead: 'triangle', bass: '0 . 2 . 0 . 2 .', arp: null, drums: 'k h h x k h x h',
    chords: 'Am Am E Am Dm Am E Am', tune: ['A4 C5 E5 . A5 . E5 .', 'G#5 A5 E5 . C5 . A4 .', 'G#4 B4 E5 . G#5 . B5 .', 'A5 . E5 . C5 . A4 .', 'D5 F5 A5 . D6 . A5 .', 'C6 B5 A5 . E5 . C5 .', 'B4 D5 G#5 . F5 E5 D5 B4', 'A4 . . E4 A4 . . .'] },
  ice: { bpm: 100, lead: 'bell', bass: '0 . . . 2 . . .', arp: '3 . 2 . 1 . 2 .', drums: '. . h . . . h h',
    chords: 'Am F C G Am F Dm E', tune: ['E5 - A5 - B5 C6 B5 -', 'A5 - - F5 C5 - F5 -', 'G5 - C6 - D6 E6 D6 -', 'B5 - - G5 D5 - G5 -', 'E5 - A5 - C6 - E6 -', 'F6 - E6 C6 A5 - - -', 'D6 - C6 A5 F5 - A5 -', 'G#5 - - E5 B4 - - .'] },
  blood: { bpm: 132, lead: 'square', bass: '0 0 3 0 0 0 2 0', arp: null, drums: 'k h s h k k s s',
    chords: 'Cm Cm Ab G Cm Fm Ab G', tune: ['C5 . C5 Eb5 . C5 G5 F#5', 'G5 . Eb5 . C5 - . .', 'Ab4 . C5 Eb5 . Ab5 G5 Eb5', 'D5 . B4 . G4 - B4 D5', 'C5 . G5 . C6 B5 G5 Eb5', 'F5 . Ab5 . C6 - Ab5 F5', 'Eb5 D5 C5 . Ab4 . C5 Eb5', 'G5 - F5 D5 B4 - . .'] },
  lava: { bpm: 124, lead: 'sawtooth', bass: '0 . 0 0 . 0 1 0', arp: null, drums: 'k k s h k h s x',
    chords: 'Dm Eb Dm Eb Gm Dm Eb Dm', tune: ['D5 - Eb5 D5 A4 - . .', 'G4 Bb4 Eb5 - D5 - Eb5 F5', 'D5 - Eb5 D5 F5 - A5 -', 'G5 - F5 Eb5 D5 - . .', 'G5 - A5 Bb5 D6 - Bb5 -', 'A5 - F5 - D5 - F5 A5', 'Bb5 A5 G5 F5 Eb5 - G5 Bb5', 'A5 - - F5 D5 - . .'] },
  storm: { bpm: 144, lead: 'square', bass: '0 3 0 3 0 3 0 3', arp: '0 1 2 3 0 1 2 3', drums: 'k h s h k h s k',
    chords: 'Em C G D Em C Am B', tune: ['B4 E5 G5 - F#5 E5 B5 -', 'G5 - E5 C5 E5 G5 C6 -', 'B5 - G5 D5 G5 - B5 D6', 'A5 - F#5 D5 A5 - - .', 'E6 - D6 B5 G5 - B5 -', 'C6 - G5 E5 G5 C6 E6 -', 'E6 D6 C6 B5 A5 - C6 E6', 'D#6 - B5 - F#5 - . .'] },
  boss: { bpm: 154, lead: 'sawtooth', bass: '0 0 3 0 1 0 3 0', arp: '0 2 3 2 0 2 3 2', drums: 'k h s k k h s s',
    chords: 'Cm Cm Db Db Cm Cm Ab G', tune: ['C5 . C5 . G5 F#5 F5 Eb5', 'C5 . C5 . Bb5 G5 F5 Eb5', 'Db5 . Db5 . Ab5 G5 F5 Db5', 'F5 - Ab5 - Db6 - C6 Ab5', 'C6 . C6 . G5 . Eb5 .', 'C6 B5 Bb5 A5 Ab5 G5 F5 Eb5', 'Ab5 - - Eb5 C5 - Eb5 Ab5', 'G5 - B5 - D6 - F6 D6'] },
};
const VOICE = { square: .045, sawtooth: .04, triangle: .1, sine: .085, bell: .065 };

// everything that sounds on one eighth note of a song
function playStep(song, i, delay) {
  const out = buses.music, len = 30 / song.bpm, bar = Math.floor(i / 8) % song.tune.length, k = i % 8;
  const [, root, kind] = /^([A-G][#b]?)(m|d|s)?$/.exec(song.chords.split(' ')[bar]) || [];
  const chord = CHORD(root, kind || 'M');
  const pitch = d => d === '3' ? chord[0] * 2 : chord[+d];
  if (k === 0) chord.forEach(f => tone(out, { from: f, dur: len * 8, type: 'triangle', peak: .022, delay, attack: len }));
  const notes = song.tune[bar].split(' '), n = notes[k];
  if (n !== '.' && n !== '-') {
    let held = 1;
    while (notes[k + held] === '-') held++;
    const f = freq(n), dur = len * held * .95 + .04;
    if (song.lead === 'bell') { tone(out, { from: f, dur: dur * 1.6, peak: VOICE.bell, delay }); tone(out, { from: f * 2.76, dur: len, peak: VOICE.bell * .35, delay }); }
    else tone(out, { from: f, dur, type: song.lead, peak: VOICE[song.lead], delay, attack: .012 });
  }
  const b = song.bass.split(' ')[k];
  if (b !== '.') tone(out, { from: pitch(b) / 2, dur: len * 1.3, type: 'triangle', peak: .2, delay });
  const a = song.arp && song.arp.split(' ')[k];
  if (a && a !== '.') tone(out, { from: pitch(a) * 2, dur: len * .8, type: song.lead === 'square' ? 'triangle' : 'square', peak: song.lead === 'square' ? .05 : .014, delay });
  const d = song.drums.split(' ')[k];
  if (d === 'k') tone(out, { from: 130, to: 44, dur: .15, peak: .26, delay });
  if (d === 's') hiss(out, { dur: .12, peak: .11, filter: 'bandpass', from: 1800, delay });
  if (d === 'h') hiss(out, { dur: .04, peak: .05, filter: 'highpass', from: 6500, delay });
  if (d === 'x') { tone(out, { from: 2100, to: 2000, dur: .09, type: 'square', peak: .025, delay }); tone(out, { from: 3150, dur: .12, peak: .03, delay }); }
}

function currentSong() {
  if (G.mode === 'menu') return 'title';
  const z = G.zone;
  if (!z) return 'title';
  if (z.boss && z.boss.aggro && z.boss.hp > 0) return 'boss';
  return z.town ? 'camp' : SONGS[z.themeKey] ? z.themeKey : 'camp';
}
let playing_ = null, beat = 0, nextBeat = 0;
setInterval(() => {
  if (!actx || !buses || actx.state !== 'running' || document.hidden || !OPTIONS.volMusic || !OPTIONS.volMaster) return;
  const name = currentSong();
  if (name !== playing_) { playing_ = name; beat = 0; nextBeat = actx.currentTime + .15; }
  if (nextBeat < actx.currentTime) nextBeat = actx.currentTime + .1;
  while (nextBeat < actx.currentTime + .4) {
    playStep(SONGS[name], beat, nextBeat - actx.currentTime);
    nextBeat += 30 / SONGS[name].bpm; beat++;
  }
}, 100);
