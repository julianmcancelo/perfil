import { ver } from './estado';
let ax: AudioContext | null = null;
const listo = () => { if (!ver().sonido) return null; ax ??= new AudioContext(); if (ax.state === 'suspended') void ax.resume(); return ax; };
function tono(f: number, t: number, dur: number, vol: number, tipo: OscillatorType = 'sine', hasta = f) {
  const a = listo(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), n = a.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(hasta, n + dur);
  g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(vol, n + .008); g.gain.setValueAtTime(vol, n + dur * .6); g.gain.exponentialRampToValueAtTime(.0001, n + dur); o.connect(g).connect(a.destination); o.start(n); o.stop(n + dur + .02);
}
function ruido(t: number, dur: number, vol: number, f: number, q = 1) {
  const a = listo(); if (!a) return; const b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(), g = a.createGain(), k = a.createBiquadFilter(); k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q; g.gain.value = vol; s.buffer = b; s.connect(k).connect(g).connect(a.destination); s.start(a.currentTime + t);
}
export const suena = {
  boton: () => { ruido(0, .03, .3, 2600); tono(660, .02, .16, .05, 'triangle'); },
  timbre: () => { tono(784, 0, .5, .12); tono(622, .34, .8, .12); },
  chicharra: () => { tono(118, 0, .75, .07, 'sawtooth'); tono(236, 0, .75, .03, 'square'); },
  persiana: (n = 12) => { for (let i = 0; i < n; i++) ruido(i * .055, .05, .22, 900 + (i % 3) * 260, 2.2); },
  puerta: () => { ruido(0, .06, .5, 420); tono(190, .1, .9, .018, 'sawtooth', 260); },
  hoja: () => ruido(0, .5, .06, 3800, .6),
  clic: () => ruido(0, .025, .2, 1900, 2),
};
