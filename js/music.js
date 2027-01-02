'use strict';
// Music, written here and played the way a Game Boy would: two pulse channels of changing width,
// a wave channel read from 32 little steps, and a noise channel that is either a hiss or a clang.
// Every place has its own metre, speed, scale and instruments, so that it is known by ear.
//
// A tune is a list of bars; in a bar every word is one step (an eighth): a name plays it,
// '-' holds the previous one, '.' is silence. `steps` words to a bar (8 = 4/4, 6 = 3/4 or 6/8, 10 = 5/4, 7 = 7/8).
// Chords: one per bar. Bass and arpeggio patterns: 0 root, 1 third, 2 fifth, 3 octave, 4 third above it.
// Drums: k kick, s snare, h hat, o open hat, t tom, x anvil, c click of bone.
// `passes`: how the tune changes each time round, before it starts over.
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; };
const hertz = n => 440 * Math.pow(2, (n - 69) / 12);
const SONGS = {
  // the title: a slow heroic march
  title: { name: 'Titolo', gain: 0.8, bpm: 112, steps: 8, chords: 'Dm Bb F C Dm Bb Gm A',
    tune: ['D5 - A4 D5 F5 - E5 D5', 'F5 - D5 - Bb4 D5 F5 -', 'A5 - G5 F5 C5 - F5 A5', 'G5 - - E5 C5 - D5 E5', 'D5 - A4 D5 F5 - G5 A5', 'Bb5 - A5 G5 F5 - D5 -', 'G5 - Bb5 - A5 G5 F5 E5', 'E5 - C#5 E5 A5 - - .'],
    lead: { v: 'p50', peak: .05, vib: 5, echo: .3 }, bass: { v: 'soft', pat: '0 . 0 3 . 0 2 .', len: 1.2 }, arp: { v: 'p25', pat: '0 1 2 3 2 1', rate: 2, peak: .014 }, drums: 'k . h s . k s h',
    passes: [{}, { duet: 1, drums: 'k h h s k k s s' }] },
  // the camp: a waltz by the fire, a flute and a plucked string, no drums
  camp: { name: 'Accampamento', bpm: 92, steps: 6, chords: 'F Dm Bb C F Dm Gm C F Am Bb F Gm Dm C F',
    tune: ['A4 - C5 - F5 -', 'E5 - D5 - A4 -', 'Bb4 - D5 - F5 -', 'E5 - - - - .', 'A4 - C5 - F5 -', 'G5 - F5 - D5 -', 'D5 - Bb4 - D5 -', 'C5 - - - - .', 'F5 - - E5 F5 G5', 'E5 - C5 - A4 -', 'D5 - - C5 D5 F5', 'C5 - A4 - F4 -', 'Bb4 - D5 - G5 -', 'F5 - D5 - A4 -', 'G4 - C5 - E5 -', 'F5 - - - - .'],
    lead: { v: 'flute', peak: .11, vib: 9 }, bass: { v: 'soft', pat: '0 . . . . .', len: 4, peak: .13 }, arp: { v: 'p12', pat: '. . 1 2 3 2', dec: .28, peak: .03, oct: 0 }, drums: '',
    passes: [{}, { lead: { v: 'p50', peak: .035, vib: 7, dec: .7 }, duet: 1 }] },
  // the shop: skulls, candles and a smile. A slow crooked waltz on a worn music box, over a low reed that
  // never leaves its place, with the tritone where the ear waits for rest; now and then something knocks.
  shop: { name: 'Bottega di Miriel', gain: 1.5, bpm: 80, steps: 6, chords: 'Em Em A#o B Em C F#o B Am Em A#o Em C A#o B Em',
    tune: ['E5 - - G5 - F#5', 'E5 - B4 - - .', 'C#5 - - E5 - A#5', 'B5 - - - - .', 'G5 - - B5 - A#5', 'G5 - E5 - C5 -', 'F#5 - - C5 - A4', 'D#5 - - - - .', 'C5 - - E5 - D#5', 'E5 - B4 - G4 -',
        'A#4 - C#5 - E5 -', 'E5 - - D#5 E5 -', 'G5 - - F#5 - E5', 'C#5 - - A#4 - -', 'B4 - D#5 - F#5 -', 'E5 - - - - .'],
    lead: { v: 'box', peak: .07, dec: .8, echo: .35, ring: 1, vib: 14 }, bass: { v: 'reed', pat: '0 - - - - -', len: 5.6, peak: .075 }, arp: { v: 'hollow', pat: '. . 1 . 2 .', peak: .028, dec: .22, oct: 0 }, drums: '',
    passes: [{}, { lead: { v: 'flute', peak: .085, vib: 22, slide: .4, echo: .3 }, drums: 'k . . c . .' }, { lead: { v: 'box', peak: .06, dec: .8, echo: .45, ring: 1, vib: 14 }, arp: { v: 'box', pat: '3 . 2 . 1 .', peak: .026, dec: .5, oct: 1 }, drums: '. . c . . c' }] },
  // the wood: a jig in six, a bright pipe over an open fifth
  forest: { name: 'Bosco Antico', gain: 1.15, bpm: 138, steps: 6, chords: 'Em A Em D Em A Bm Em G D A Em G D A Em',
    tune: ['E5 - G5 B5 - G5', 'A5 - E5 C#5 - E5', 'G5 - F#5 E5 - B4', 'D5 - E5 F#5 - -', 'E5 - G5 B5 - G5', 'A5 - B5 C#6 - A5', 'B5 - F#5 D5 - F#5', 'E5 - - - - .', 'B5 - - A5 - G5',
        'A5 - F#5 D5 - -', 'C#5 - E5 A5 - G5', 'G5 - E5 B4 - -', 'B5 - - D6 - B5', 'A5 - F#5 A5 - D6', 'C#6 - A5 E5 - C#5', 'E5 - - - - .'],
    lead: { v: 'p12', peak: .05, vib: 6, echo: .2 }, bass: { v: 'organ', pat: '0 - - 2 - .', len: 2.6, peak: .09 }, arp: { v: 'flute', pat: '. 2 3 . 2 3', peak: .04, dec: .2, oct: 0 }, drums: 'k . h t . h', passes: [{}, { duet: 1 }] },
  // the coal tunnels: a work song, low and heavy, the anvil keeps time
  forge: { name: 'Fucina Sepolta', gain: 1.15, bpm: 96, steps: 8, chords: 'Em Em F Em Em Em G F',
    tune: ['E4 . E4 . G4 - F4 -', 'E4 . B3 . D4 - B3 -', 'F4 . F4 . A4 - G4 F4', 'E4 - - - . . . .', 'E4 . E4 . G4 - A4 -', 'B4 . G4 . E4 - D4 -', 'D4 . G4 . B4 - A4 G4', 'F4 - - - C4 - . .'],
    lead: { v: 'p50', peak: .055, dec: .6 }, bass: { v: 'reed', pat: '0 0 . 0 . 0 0 .', len: .7, peak: .13 }, drums: 'k . x . k k x .', passes: [{}, { duet: 1, drums: 'k . x c k k x x' }, { lead: null, drums: 'k k x . k . x x' }] },
  // the marsh: five beats, a reed that slides from note to note
  swamp: { name: 'Palude Livida', gain: 1.1, bpm: 104, steps: 10, chords: 'Gm Gm Eb D Gm Cm Eb D',
    tune: ['G4 - - Bb4 A4 - D4 - . .', 'G4 - - Bb4 C#5 - D5 - - .', 'Eb5 - - D5 Bb4 - G4 - . .', 'F#4 - - A4 C5 - A4 - - .', 'G4 - - Bb4 A4 - D4 - . .', 'C5 - - Eb5 D5 - C5 - G4 .', 'Bb4 - - G4 Eb4 - G4 - Bb4 .', 'A4 - - F#4 D4 - - - . .'],
    lead: { v: 'reed', peak: .075, slide: .5, vib: 8 }, bass: { v: 'soft', pat: '0 . . 3 . . 2 . 0 .', len: .8 }, arp: { v: 'p12', pat: '. . . . . . . 3 2 1', dec: .12, peak: .025 }, drums: 'k . . h . . t . h .', passes: [{}, { drums: 'k . c h . c t . h c' }] },
  // the Void: no beat at all, long notes and their echo
  void: { name: 'Guglia del Vuoto', bpm: 66, steps: 8, chords: 'Bm G F# C Bm G Em F#',
    tune: ['F#5 - - - - - D5 -', 'B4 - - - - - . .', 'C#5 - - - A#4 - C#5 -', 'G5 - - - - - E5 -', 'F#5 - - - D5 - B4 -', 'D5 - - - - - . .', 'E5 - - - G5 - B5 -', 'A#5 - - - - - - .'],
    lead: { v: 'flute', peak: .1, vib: 16, echo: .5 }, bass: { v: 'organ', pat: '0 - - - - - - -', len: 8, peak: .07 },
      arp: { v: 'p50', pat: '0 2 4 3 . . . .', rate: 2, peak: .016, dec: .5, echo: .6 }, drums: '',
      passes: [{}, { arp: { v: 'p12', pat: '4 3 2 1 0 . . .', rate: 1, peak: .022, dec: .9, echo: .6 } }] },
  // the ossuary: a fast dance of bones, dry as a xylophone
  bones: { name: 'Ossario del Re', gain: 1.6, bpm: 186, steps: 6, chords: 'Am Am E Am Dm Am E Am F C E Am Dm Am E Am',
    tune: ['A4 . C5 . E5 .', 'A5 . E5 . C5 .', 'B4 . E5 . G#5 .', 'A5 G#5 A5 . E5 .', 'D5 . F5 . A5 .', 'E5 . C5 . A4 .', 'G#4 B4 D5 . B4 .', 'A4 . . A4 . .', 'C6 . A5 . F5 .', 'G5 . E5 . C5 .',
        'B5 . G#5 . E5 .', 'C6 B5 A5 . . .', 'F5 . A5 . D6 .', 'C6 . A5 . E5 .', 'D5 B4 G#4 . E5 .', 'A4 . E5 . A5 .'],
    lead: { v: 'hollow', peak: .12, dec: .13, knock: 1 }, bass: { v: 'soft', pat: '0 . . . . .', len: .9 }, chop: { v: 'p12', pat: '. . x . x .', peak: .026 }, drums: '. . c . c c', passes: [{}, { drums: 'c . c . c c', duet: 1 }] },
  // the ice: a music box winding down
  ice: { name: 'Abisso di Ghiaccio', gain: 2, bpm: 84, steps: 8, chords: 'C Em Am F C Em F G',
    tune: ['E6 - G6 - C6 - - -', 'B5 - E6 - G5 - - -', 'C6 - E6 - A5 - B5 C6', 'A5 - - - F5 - A5 -', 'G5 - C6 - E6 - - -', 'E6 - B5 - G5 - B5 -', 'C6 - A5 - F5 - A5 C6', 'B5 - - - D6 - - .'],
    lead: { v: 'box', peak: .075, dec: .9, echo: .45, ring: 1 }, arp: { v: 'box', pat: '0 . 2 . 3 . 2 .', peak: .035, dec: .6, oct: 0 }, drums: '', passes: [{}, { arp: { v: 'box', pat: '0 2 3 4 3 2 1 2', peak: .03, dec: .45, oct: 0 } }] },
  // the slaughterhouse: a war march, all drums and low brass
  blood: { name: 'Gabbie', bpm: 148, steps: 8, chords: 'Cm Cm Ab Bb Cm Cm Fm G',
    tune: ['C4 C4 . C4 Eb4 . C4 .', 'G4 . F#4 . Eb4 - C4 .', 'C5 . Ab4 . Eb4 . Ab4 .', 'Bb4 . D5 . F4 - . .', 'C4 C4 . C4 Eb4 . G4 .', 'C5 . G4 . Eb4 - . .', 'F4 . Ab4 . C5 . Ab4 .', 'B4 . G4 . D5 - - .'],
    lead: { v: 'reed', peak: .09, dec: .5 }, bass: { v: 'p25', pat: '0 0 3 0 0 3 0 0', len: .6, peak: .05 }, drums: 'k t k s k t s s', passes: [{}, { lead: { v: 'p25', peak: .05 }, duet: 1 }, { lead: null, drums: 'k k t t k s t s' }] },
  // the lava: a desert scale, three-three-two
  lava: { name: 'Cuore del Vulcano', gain: 1.25, bpm: 112, steps: 8, chords: 'D Eb D Cm D Eb Cm D',
    tune: ['D5 - - F#5 - - G5 -', 'Bb5 - A5 G5 - - Eb5 -', 'A5 - - G5 F#5 - D5 -', 'Eb5 - D5 C5 - - . .', 'D5 - - F#5 - - A5 -', 'Bb5 - - G5 - - Eb5 -', 'G5 - Eb5 D5 C5 - Eb5 -', 'F#5 - Eb5 D5 - - . .'],
    lead: { v: 'p25', peak: .05, slide: .3, vib: 12 }, bass: { v: 'reed', pat: '0 . . 0 . . 3 .', len: 1.2, peak: .12 }, arp: { v: 'p12', pat: '3 . . 2 . . 1 .', peak: .024, dec: .15 },
      drums: 'k . h k . h s h', passes: [{}, { lead: { v: 'reed', peak: .075, slide: .3, vib: 12 }, drums: 'k h h k h h s s' }] },
  // the storm: a race of little notes under one long call
  storm: { name: 'Vetta della Tempesta', bpm: 168, steps: 8, chords: 'Em C D Bm Em C D B',
    tune: ['E5 - - - B5 - - -', 'G5 - - - E5 - C5 -', 'F#5 - - - A5 - D6 -', 'B5 - - - - - F#5 -', 'E5 - - - B5 - E6 -', 'C6 - - - G5 - E5 -', 'D6 - - - A5 - F#5 -', 'D#6 - - - B5 - - .'],
    lead: { v: 'p50', peak: .045, vib: 8, echo: .25 }, bass: { v: 'soft', pat: '0 . 0 . 3 . 0 .', len: .8 }, arp: { v: 'p12', pat: '0 1 2 3 4 3 2 1', rate: 2, peak: .03, dec: .1 }, drums: 'k h h h s h h h', passes: [{}, { duet: 1, drums: 'k h k h s h k s' }] },
  // guardians: the first of each pair of biomes gets the gallop, the other a limping seven
  boss: { name: 'Guardiano', gain: 0.95, bpm: 156, steps: 8, chords: 'Cm Cm Db Db Cm Cm Ab G',
    tune: ['C5 . C5 . G5 F#5 F5 Eb5', 'C5 . C5 . Bb5 G5 F5 Eb5', 'Db5 . Db5 . Ab5 G5 F5 Db5', 'F5 - Ab5 - Db6 - C6 Ab5', 'C6 . C6 . G5 . Eb5 .', 'C6 B5 Bb5 A5 Ab5 G5 F5 Eb5', 'Ab5 - - Eb5 C5 - Eb5 Ab5', 'G5 - B5 - D6 - F6 D6'],
    lead: { v: 'p25', peak: .05 }, bass: { v: 'reed', pat: '0 0 3 0 0 3 0 3', len: .7, peak: .13 }, arp: { v: 'p12', pat: '0 2 3 2', rate: 2, peak: .016, dec: .08 }, drums: 'k h s k k h s s', passes: [{}, { duet: 1 }] },
  boss2: { name: 'Guardiano antico', gain: 0.9, bpm: 150, steps: 7, chords: 'F#m F#m D C# F#m A D C#',
    tune: ['F#5 . C#5 . F#5 G#5 A5', 'G#5 . F#5 . C#5 - -', 'A5 . F#5 . D5 E5 F#5', 'F5 . C#5 . G#5 - -', 'F#5 . A5 . C#6 B5 A5', 'C#6 . A5 . E5 - -', 'D6 . A5 . F#5 A5 D6', 'C#6 . G#5 . F5 - .'],
    lead: { v: 'p50', peak: .045, echo: .15 }, bass: { v: 'organ', pat: '0 . 0 . 3 0 2', len: .8, peak: .13 }, chop: { v: 'p12', pat: '. x . x . . x', peak: .03 }, drums: 'k h s h k t s', passes: [{}, { duet: 1, drums: 'k k s h k t t' }] },
};
// short pieces that play once: a guardian falls, the hero falls
const JINGLES = {
  win: { bpm: 150, steps: 8, chords: 'C F G C', tune: ['G4 G4 G4 C5 - E5 G5 -', 'A5 - F5 A5 C6 - - -', 'B5 - G5 B5 D6 - B5 D6', 'E6 - - - - - - .'], lead: { v: 'p50', peak: .055 }, duet: 1, bass: { v: 'soft', pat: '0 . 0 . 3 . 2 .', len: 1 }, drums: 'k . s . k s s .' },
  fall: { bpm: 84, steps: 8, chords: 'Dm Gm A Dm', tune: ['A5 - F5 - D5 - - -', 'Bb4 - D5 - G4 - - -', 'A4 - G4 - E4 - C#4 -', 'D4 - - - - - - .'], lead: { v: 'flute', peak: .11, vib: 9 }, bass: { v: 'organ', pat: '0 - - - - - - -', len: 7, peak: .07 }, drums: '' },
};

// ---------- the channels ----------
// one turn of the wave channel: 32 steps of 16 levels
const WAVES = {
  soft: '89abcdeffedcba987654321001234567', organ: '8cffdb98abdcba876543102346753047', reed: 'fedcba9876543210fffeeca876432100',
  flute: '8abcdeefffeedcba8754321001123456', hollow: 'ffffffff8888888800000000ffff8888', box: '8cefeca8430123468acdca9865434567',
};
let waveCache = new Map(), waveCtx = null;
const harmonicCache = new Map();
function harmonics(v) {
  if (harmonicCache.has(v)) return harmonicCache.get(v);
  const n = 32, duty = { p12: 4, p25: 8, p50: 16 }[v], shape = duty ? Array.from({ length: n }, (_, i) => i < duty ? 1 : -1) : [...WAVES[v]].map(c => parseInt(c, 16) / 7.5 - 1), many = duty ? 40 : 15, re = new Float32Array(many + 1), im = new Float32Array(many + 1);
  for (let k = 1; k <= many; k++) for (let i = 0; i < n * 4; i++) { const a = 2 * Math.PI * k * (i + .5) / (n * 4); re[k] += shape[i >> 2] * Math.cos(a) / (n * 2); im[k] += shape[i >> 2] * Math.sin(a) / (n * 2); }
  harmonicCache.set(v, { re, im }); return { re, im };
}
function waveOf(v) {
  if (waveCtx !== actx) { waveCtx = actx; waveCache = new Map(); noiseLoops = null; } // a new context after coming back from another app
  if (waveCache.has(v)) return waveCache.get(v);
  const { re, im } = harmonics(v);
  const w = actx.createPeriodicWave(re, im); waveCache.set(v, w); return w;
}
function blip(out, { v, f, from, at, dur, peak, dec, vib, slide = 0, seq }) {
  if (out.tape) return tapeBlip(out, arguments[1]);
  const o = actx.createOscillator(), g = actx.createGain(), end = at + dur, a = g.gain; a.value = 0; // else one sample slips out at full volume
  o.setPeriodicWave(waveOf(v)); o.frequency.setValueAtTime(from && slide ? from : f, at);
  if (from && slide) o.frequency.exponentialRampToValueAtTime(f, at + Math.min(.16, dur * slide));
  if (seq) for (let t = at, i = 0; t < end; t += .018, i++) o.frequency.setValueAtTime(seq[i % seq.length], t); // a chord on one channel
  if (vib && dur > .3) { const l = actx.createOscillator(), d = actx.createGain(); l.frequency.value = 5.5; d.gain.setValueAtTime(0, at); d.gain.setValueAtTime(0, at + .16); d.gain.linearRampToValueAtTime(vib, at + .34); l.connect(d).connect(o.detune); l.start(at); l.stop(end + .05); }
  a.setValueAtTime(0, at); a.linearRampToValueAtTime(peak, at + .004);
  if (dec) { const q = Math.min(dec, dur); a.linearRampToValueAtTime(peak * (1 - q / dec) * .9, at + q); a.linearRampToValueAtTime(0, at + q + .02); }
  else { a.setValueAtTime(peak, at + Math.min(.05, dur * .4)); a.linearRampToValueAtTime(peak * .7, Math.max(at + .006, end - .03)); a.linearRampToValueAtTime(0, end); }
  o.connect(g).connect(out); o.start(at); o.stop(end + .05);
}
// the noise channel: a shift register, long (a hiss) or short (almost a note)
let noiseLoops = null;
const NOISE = {};
for (const [name, bits, size] of [['long', 15, 32767], ['short', 7, 127 * 64]]) {
  const d = NOISE[name] = new Float32Array(size); let r = 32767;
  for (let i = 0; i < size; i++) { const x = (r ^ (r >> 1)) & 1; r = (r >> 1) | (x << 14); if (bits === 7) r = (r & ~64) | (x << 6); d[i] = r & 1 ? .8 : -.8; }
}
function registers() {
  waveOf('p50'); // notices a new context
  if (noiseLoops) return noiseLoops;
  noiseLoops = {};
  for (const name in NOISE) { const b = noiseLoops[name] = actx.createBuffer(1, NOISE[name].length, 32768); b.getChannelData(0).set(NOISE[name]); }
  return noiseLoops;
}
function rattle(out, kind, at, rate, dur, peak, to = rate) {
  if (out.tape) return tapeRattle(out, kind, at, rate, dur, peak, to);
  const s = actx.createBufferSource(), g = actx.createGain(); g.gain.value = 0; s.buffer = registers()[kind]; s.loop = true;
  s.playbackRate.setValueAtTime(rate, at); if (to !== rate) s.playbackRate.exponentialRampToValueAtTime(to, at + dur);
  g.gain.setValueAtTime(peak, at); g.gain.linearRampToValueAtTime(0, at + dur); s.connect(g).connect(out); s.start(at, kind === 'long' ? Math.random() * .6 : 0); s.stop(at + dur + .02);
}
const thump = (out, at, f, to, dur, peak) => { if (out.tape) return tapeThump(out, at, f, to, dur, peak); const o = actx.createOscillator(), g = actx.createGain(); g.gain.value = 0; o.type = "triangle"; o.frequency.setValueAtTime(f, at);
  o.frequency.exponentialRampToValueAtTime(to, at + dur); g.gain.setValueAtTime(peak, at); g.gain.linearRampToValueAtTime(0, at + dur); o.connect(g).connect(out); o.start(at);
  o.stop(at + dur + .02); };
const DRUMS = {
  k: (o, t) => { thump(o, t, 170, 42, .15, .3); rattle(o, 'long', t, .22, .03, .05); }, s: (o, t) => { rattle(o, 'long', t, .55, .13, .085, .4); thump(o, t, 210, 120, .05, .08); },
  h: (o, t) => rattle(o, 'long', t, 2.4, .03, .035), o: (o, t) => rattle(o, 'long', t, 2, .14, .035), t: (o, t) => thump(o, t, 130, 62, .18, .24),
  x: (o, t) => { rattle(o, 'short', t, 3.1, .2, .034); rattle(o, 'short', t, 4.4, .07, .03); }, c: (o, t) => rattle(o, 'short', t, 8.5, .022, .06),
};

// ---------- playing ----------
const CHORD_KINDS = { '': [0, 4, 7, 12, 16], m: [0, 3, 7, 12, 15], o: [0, 3, 6, 12, 15] };
const ready = new Map();
// a song read once: bars of notes with their length, chords as numbers
function readSong(song) {
  if (ready.has(song)) return ready.get(song);
  const chords = song.chords.split(' ').map(c => { const [, root, kind] = /^([A-G][#b]?)([mo]?)$/.exec(c), r = midi(root + '3'); return CHORD_KINDS[kind].map(s => r + s); });
  const bars = song.tune.map(bar => { const w = bar.split(' '); return w.map((n, i) => { if (n === '.' || n === '-') return null; let held = 1; while (w[i + held] === '-') held++; return { n: midi(n), held }; }); });
  const r = { chords, bars }; ready.set(song, r); return r;
}
const word = (pat, i) => { const w = pat.split(' '); return w[i % w.length]; };
let lastNote = 0;
function playStep(song, i, at, out) {
  const { chords, bars } = readSong(song), total = bars.length * song.steps, passes = song.passes || [{}];
  const part = { ...song, ...passes[Math.floor(i / total) % passes.length] }, k = i % song.steps, bar = Math.floor(i / song.steps) % bars.length, chord = chords[bar], len = 30 / song.bpm;
  const echoed = (o, much) => { blip(out, o); if (much) { blip(out, { ...o, at: o.at + len * 1.5, peak: o.peak * much }); if (much > .4) blip(out, { ...o, at: o.at + len * 3, peak: o.peak * much * much }); } };
  const note = bars[bar][k], L = part.lead;
  if (note && L) {
    const dur = len * note.held * .96, f = hertz(note.n);
    echoed({ v: L.v, f, from: L.slide && lastNote ? hertz(lastNote) : 0, slide: L.slide, at, dur: L.ring ? Math.max(dur, L.dec) : dur, peak: L.peak, dec: L.dec, vib: L.vib }, L.echo);
    if (L.knock) rattle(out, 'short', at, 7, .014, .03);
    if (part.duet) { // the second pulse: the nearest note of the chord, a third or more below
      let low = 0; for (const c of chord) for (let n = c % 12; n <= note.n - 3; n += 12) low = Math.max(low, n);
      blip(out, { v: 'p25', f: hertz(low), at, dur, peak: .022, dec: L.dec });
    }
    lastNote = note.n;
  }
  const B = part.bass, b = B && word(B.pat, k);
  if (B && b !== '.' && b !== '-') blip(out, { v: B.v, f: hertz(chord[+b] - 12), at, dur: len * B.len, peak: B.peak || .17 });
  const A = part.arp;
  if (A) { const rate = A.rate || 1; for (let j = 0; j < rate; j++) { const a = word(A.pat, rate > 1 ? i * rate + j : k); if (a !== '.') echoed({ v: A.v, f: hertz(chord[+a] + 12 * (A.oct ?? 1)), at: at + len * j / rate, dur: A.dec || len / rate * .9, peak: A.peak, dec: A.dec }, A.echo); } }
  const C = part.chop;
  if (C && word(C.pat, k) === 'x') blip(out, { v: C.v, f: hertz(chord[1] + 12), seq: [1, 2, 3].map(j => hertz(chord[j] + 12)), at, dur: len * .7, peak: C.peak });
  if (part.drums) { const d = word(part.drums, k); if (DRUMS[d]) DRUMS[d](out, at); }
}

let jingle = null, playing_ = null, beat = 0, nextBeat = 0, channel = null, foe = null; // foe: the guardian being fought
const leftAt = {}; // the camp and the shop take up where they left off
const SECOND_BOSS = ['wormmother', 'karg', 'vaelith', 'ossan']; // the heavy ones
function currentSong() {
  if (G.mode === 'menu') return 'title';
  const z = G.zone;
  if (!z) return 'title';
  if (z.boss && z.boss.aggro && z.boss.hp > 0) return SECOND_BOSS.includes(z.boss.def.id) ? 'boss2' : 'boss';
  if (openPanel === 'vendor') return 'shop';
  return z.town ? 'camp' : SONGS[z.themeKey] ? z.themeKey : 'camp';
}
// a new song gets a new fader: what was already scheduled for the old one dies away
function changeTune(name) {
  if (channel) { const old = channel; old.gain.setValueAtTime(old.gain.value, actx.currentTime); old.gain.linearRampToValueAtTime(0, actx.currentTime + .18); setTimeout(() => old.disconnect(), 900); }
  channel = actx.createGain(); channel.gain.value = (SONGS[name] && SONGS[name].gain) || 1; channel.connect(buses.music);
  if (playing_ === 'camp' || playing_ === 'shop') leftAt[playing_] = beat;
  const song = SONGS[name]; beat = leftAt[name] ? leftAt[name] - leftAt[name] % song.steps : 0;
  playing_ = name; lastNote = 0; nextBeat = actx.currentTime + .2;
}
setInterval(() => {
  if (!actx || !buses || actx.state !== 'running' || document.hidden || radio.on || !OPTIONS.volMusic || !OPTIONS.volMaster) return;
  if (channel && channel.context !== actx) { channel = null; playing_ = null; jingle = null; }
  const boss = G.zone && G.zone.boss, fight = !!(boss && boss.aggro && boss.hp > 0), dead = G.mode === 'dead';
  if (foe && foe.hp <= 0 && !dead) jingle = 'win';
  foe = fight ? boss : null;
  if (dead && jingle !== 'fall' && playing_ !== 'silence') jingle = 'fall';
  if (!dead && jingle === 'fall') jingle = null;
  let name = jingle || (dead ? 'silence' : currentSong());
  if (name !== playing_) {
    if (name === 'silence') { playing_ = name; return; }
    if (JINGLES[name]) { changeTune('title'); playing_ = name; beat = 0; } else changeTune(name);
  }
  if (name === 'silence') return;
  const song = JINGLES[name] || SONGS[name];
  if (nextBeat < actx.currentTime) nextBeat = actx.currentTime + .1;
  while (nextBeat < actx.currentTime + .4) {
    if (JINGLES[name] && beat >= song.steps * song.tune.length) { if (nextBeat < actx.currentTime + .1) jingle = null; break; }
    playStep(song, beat, nextBeat + (beat % 2 ? (song.swing || 0) * 30 / song.bpm : 0), channel);
    nextBeat += 30 / song.bpm; beat++;
  }
}, 100);
