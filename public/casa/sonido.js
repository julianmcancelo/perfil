// Sonidos sintetizados: no hay archivos de audio.
let ax, master, bus, ear, loop = null, vol = .5;
const on = () => { if (!ax) { ax = new (window.AudioContext || window.webkitAudioContext)(); master = ax.createGain(); master.gain.value = vol; master.connect(ax.destination); bus = ax.createGain(); bus.connect(master); ear = ax.createAnalyser(); ear.fftSize = 128; bus.connect(ear); } ax.resume(); return ax; };
const noise = (t, d, f, g, type = 'bandpass', out = master) => {
  const n = ax.sampleRate * d | 0, b = ax.createBuffer(1, n, ax.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ax.createBufferSource(), q = ax.createBiquadFilter(), v = ax.createGain(); s.buffer = b; q.type = type; q.frequency.value = f; v.gain.value = g; s.connect(q).connect(v).connect(out); s.start(t);
};
const tone = (t, f, d, g, type = 'triangle', cut = 1400, out = master) => {
  const o = ax.createOscillator(), q = ax.createBiquadFilter(), v = ax.createGain(); o.type = type; o.frequency.value = f; q.type = 'lowpass'; q.frequency.value = cut;
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .03); v.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(q).connect(v).connect(out); o.start(t); o.stop(t + d + .05);
};
const raw = {
  key: () => { on(); const t = ax.currentTime; noise(t, .03, 2600 + Math.random() * 900, .35); noise(t + .045, .02, 1700, .12); },
  click: () => { on(); noise(ax.currentTime, .025, 1900, .6); },
  door: () => { on(); const t = ax.currentTime; for (let i = 0; i < 6; i++) tone(t + i * .09, 150 + i * 14 + Math.random() * 20, .1, .03, 'sawtooth', 700); noise(t + .65, .12, 160, 1.1, 'lowpass'); },
  power: up => { on(); const t = ax.currentTime; tone(t, up ? 420 : 520, .18, .12); tone(t + .12, up ? 640 : 330, .25, .12); },
  boot: () => { on(); const t = ax.currentTime; noise(t, 1.9, 260, .35, 'lowpass'); tone(t + .5, 990, .12, .1, 'square', 2200); },
  hello: () => { on(); const t = ax.currentTime; [392, 523.3, 659.3, 784].forEach((f, i) => tone(t + i * .13, f, 1.3, .09, 'sine', 3000)); },
  note: () => { on(); const t = ax.currentTime; tone(t, 660, .3, .12, 'sine'); tone(t + .1, 880, .45, .12, 'sine'); },
  tick: () => { on(); noise(ax.currentTime, .012, 3200, .14); },
  relay: () => { on(); const t = ax.currentTime; noise(t, .04, 900, 1.2); noise(t + .02, .05, 180, 1, 'lowpass'); },
  cloth: () => { on(); const t = ax.currentTime; for (let i = 0; i < 7; i++) noise(t + i * .06, .07, 3600 + i * 120, .12); },
  leaves: () => { on(); const t = ax.currentTime; for (let i = 0; i < 9; i++) noise(t + i * .05 + Math.random() * .03, .06, 5200, .08, 'highpass'); },
  glass: () => { on(); const t = ax.currentTime; tone(t, 1850, .5, .1, 'sine', 6000); tone(t + .17, 2100, .35, .06, 'sine', 6000); },
  wood: () => { on(); const t = ax.currentTime; tone(t, 185, .1, .35, 'triangle', 900); noise(t, .04, 420, .8); },
  rattle: () => { on(); const t = ax.currentTime; for (let i = 0; i < 3; i++) { noise(t + i * .11, .06, 300, 1.2, 'lowpass'); noise(t + i * .11, .03, 2300, .25); } },
  pencils: () => { on(); const t = ax.currentTime; for (let i = 0; i < 5; i++) noise(t + i * .05, .03, 2200 + Math.random() * 1500, .3); },
  nota: hz => { on(); const t = ax.currentTime; tone(t, hz, 1.5, .1, 'sine', 3200); tone(t, hz * 2, .7, .025, 'sine', 5200); },
  star: () => { on(); const t = ax.currentTime; tone(t, 880, .12, .07, 'sine', 4000); tone(t + .06, 1320, .2, .07, 'sine', 4000); },
  jump: () => { on(); const t = ax.currentTime; tone(t, 330, .1, .06, 'sine', 3000); tone(t + .05, 495, .14, .06, 'sine', 3000); },
  // cuerda pulsada (Karplus-Strong): un ruido corto que se va apagando dentro de un lazo
  strum: ([hz, electric]) => {
    on(); const t = ax.currentTime + .01, N = ax.sampleRate, out = ax.createGain(); out.gain.value = electric ? .16 : .5; let to = out;
    if (electric) { const d = ax.createWaveShaper(); d.curve = Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * 9)); const c = ax.createBiquadFilter(); c.type = 'lowpass'; c.frequency.value = 3400; to = ax.createGain(); to.gain.value = .5; to.connect(d).connect(c).connect(out); }
    out.connect(master);
    hz.forEach((f, k) => {
      const len = N * (electric ? 2.6 : 3.2) | 0, P = Math.round(N / f), b = ax.createBuffer(1, len, N), a = b.getChannelData(0), damp = electric ? .9985 : .9965; let lp = 0;
      for (let i = 0; i < P; i++) { lp += ((Math.random() * 2 - 1) - lp) * (electric ? .8 : .55); a[i] = lp; } for (let i = P; i < len; i++) a[i] = (a[i - P] + (a[i - P + 1] ?? 0)) * .5 * damp; for (let i = 0; i < 2000; i++) a[len - 1 - i] *= i / 2000;
      const q = ax.createBufferSource(), v = ax.createGain(); v.gain.value = .5; q.buffer = b; q.connect(v).connect(to); q.start(t + k * (electric ? .014 : .032));
    });
  },
  knock: () => { on(); const t = ax.currentTime; tone(t, 210, .12, .3); tone(t + .16, 170, .12, .2); },
};
// el navegador no deja sonar nada antes del primer toque
export const sfx = Object.fromEntries(Object.entries(raw).map(([k, f]) => [k, a => { if (navigator.userActivation?.hasBeenActive ?? true) f(a); }]));
const chords = [[220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [261.6, 329.6, 392, 493.9], [196, 246.9, 293.7, 349.2]];
export const setVolume = v => { vol = v; if (master) master.gain.value = v; };
export const music = play => {
  if (loop) { clearInterval(loop); loop = null; bus.gain.setTargetAtTime(0, ax.currentTime, .15); }
  if (!play) return;
  on(); bus.gain.cancelScheduledValues(0); bus.gain.setValueAtTime(1, ax.currentTime); let step = 0, next = ax.currentTime + .06; const s8 = 60 / 74 / 2;
  loop = setInterval(() => {
    while (next < ax.currentTime + .25) {
      const c = chords[(step >> 3) % 4], k = step % 8, sw = k % 2 ? .05 : 0;
      if (k === 0) { c.forEach((f, i) => tone(next + i * .02, f, 2.9, .07, 'triangle', 900, bus)); tone(next, c[0] / 2, 1.3, .2, 'sine', 1400, bus); }
      if (k === 0 || k === 5) tone(next, 58, .22, .5, 'sine', 1400, bus); if (k === 2 || k === 6) noise(next, .14, 1500, .22, 'bandpass', bus); noise(next + sw, .03, 7500, .06, 'highpass', bus);
      if (k % 2 && Math.random() < .5) tone(next + sw, c[Math.random() * 4 | 0] * 2, .6, .05, 'sine', 2200, bus);
      next += s8; step++;
    }
  }, 80);
};
const bins = new Uint8Array(64);
export const levels = () => { if (ear) ear.getByteFrequencyData(bins); return bins; };
