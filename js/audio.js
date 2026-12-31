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
  buses.music.gain.value = v('volMusic') * .7;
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
// A small loop written here: minor chords, a bass and a sparse melody. Mood follows the place.
const CHORDS = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]];
const MELODY = [2, -1, 1, -1, 0, 1, -1, 2, -1, -1, 1, 0, -1, 2, 1, -1];
let beat = 0, nextBeat = 0;

function musicMood() {
  if (G.mode === 'play' && G.zone) {
    if (G.zone.boss && G.zone.boss.aggro && G.zone.boss.hp > 0) return { len: .24, pad: .05, lead: .06, drum: true };
    if (!G.zone.town) return { len: .42, pad: .05, lead: .035, drum: false };
  }
  return { len: .5, pad: .055, lead: .05, drum: false };
}

setInterval(() => {
  if (!actx || !buses || actx.state !== 'running' || document.hidden || !OPTIONS.volMusic || !OPTIONS.volMaster) return;
  if (nextBeat < actx.currentTime) nextBeat = actx.currentTime + .1;
  while (nextBeat < actx.currentTime + .35) {
    const m = musicMood(), chord = CHORDS[Math.floor(beat / 8) % CHORDS.length], delay = nextBeat - actx.currentTime;
    if (beat % 8 === 0) {
      chord.forEach(f => tone(buses.music, { from: f, dur: m.len * 8, type: 'triangle', peak: m.pad, delay, attack: m.len * 2 }));
      tone(buses.music, { from: chord[0] / 2, dur: m.len * 7, peak: m.pad * 2, delay, attack: .1 });
    }
    const step = MELODY[beat % MELODY.length];
    if (step >= 0) tone(buses.music, { from: chord[step] * 2, dur: m.len * 1.8, peak: m.lead, delay, attack: .02 });
    if (m.drum && beat % 2 === 0) tone(buses.music, { from: 90, to: 40, dur: .16, peak: .22, delay });
    nextBeat += m.len; beat++;
  }
}, 120);
