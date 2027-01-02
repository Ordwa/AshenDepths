'use strict';
// The same instruments as music.js, worked out one sample at a time in a plain list of numbers: no help is
// asked of the browser, whose own way of recording gives an iPhone nothing but a hiss.
// A tape is { tape: samples, rate }; what runs past its end rings on over its beginning, as the tune goes round.
const TAPE_WAVE = 2048, tapeWaves = new Map();
// one turn of a channel with no more harmonics than fit under half the rate, as loud as the browser makes it
function tapeWave(v, f, rate) {
  const { re, im } = harmonics(v), many = clamp(Math.floor(rate / 2 / f), 1, re.length - 1), key = v + many;
  if (tapeWaves.has(key)) return tapeWaves.get(key);
  const turn = n => { const t = new Float32Array(TAPE_WAVE + 1); for (let i = 0; i <= TAPE_WAVE; i++) { const a = 2 * Math.PI * i / TAPE_WAVE; for (let k = 1; k <= n; k++) t[i] += re[k] * Math.cos(k * a) + im[k] * Math.sin(k * a); } return t; };
  const top = tapeWaves.get(v) || turn(re.length - 1).reduce((a, b) => Math.max(a, Math.abs(b)), 0), t = turn(many).map(x => x / top);
  tapeWaves.set(v, top); tapeWaves.set(key, t); return t;
}
// runs fn(seconds since it began) over the tape, and adds what it gives
function tapeRun({ tape, rate }, at, dur, fn) {
  const first = Math.ceil(at * rate), many = Math.ceil(dur * rate);
  for (let i = 0; i < many; i++) tape[(first + i) % tape.length] += fn(i / rate, i);
}
// straight lines between [seconds, value] points
const tapeLine = pts => { let p = 0; return t => { while (p < pts.length - 2 && t >= pts[p + 1][0]) p++; const [a, x] = pts[p], [b, y] = pts[p + 1]; return t >= b ? y : x + (y - x) * (t - a) / (b - a); }; };
function tapeBlip(out, { v, f, from, at, dur, peak, dec, vib, slide = 0, seq }) {
  const q = dec ? Math.min(dec, dur) : 0, held = Math.min(.05, dur * .4), late = Math.max(.006, dur - .03), glide = from && slide ? Math.min(.16, dur * slide) : 0;
  const loud = tapeLine(dec ? [[0, 0], [.004, peak], [q, peak * (1 - q / dec) * .9], [q + .02, 0]] : [[0, 0], [.004, peak], [held, peak], [late, peak * .7], [dur, 0]]);
  const wave = tapeWave(v, Math.max(f, from && slide ? from : 0, ...(seq || [])), out.rate); let turn = 0, hz = f;
  tapeRun(out, at, dec ? Math.min(q + .02, dur + .05) : dur, (t, i) => {
    if (i % 16 === 0) { // how high it is now
      hz = seq ? seq[Math.floor(t / .018) % seq.length] : t < glide ? from * Math.pow(f / from, t / glide) : f;
      if (vib && dur > .3 && t > .16) hz *= Math.pow(2, vib * Math.min(1, (t - .16) / .18) * Math.sin(2 * Math.PI * 5.5 * t) / 1200);
    }
    const x = turn * TAPE_WAVE, n = Math.floor(x), s = wave[n] + (wave[n + 1] - wave[n]) * (x - n);
    turn += hz / out.rate; turn -= Math.floor(turn);
    return s * loud(t);
  });
}
function tapeRattle(out, kind, at, rate, dur, peak, to) {
  const d = NOISE[kind]; let x = kind === 'long' ? Math.random() * .6 * 32768 : 0;
  tapeRun(out, at, dur, t => { const n = Math.floor(x) % d.length, s = d[n] + (d[(n + 1) % d.length] - d[n]) * (x % 1); x += rate * Math.pow(to / rate, t / dur) * 32768 / out.rate; return s * peak * (1 - t / dur); });
}
function tapeThump(out, at, f, to, dur, peak) {
  let turn = 0;
  tapeRun(out, at, dur, t => { const s = 1 - 4 * Math.abs((turn + .25) % 1 - .5); turn += f * Math.pow(to / f, t / dur) / out.rate; return s * peak * (1 - t / dur); });
}
