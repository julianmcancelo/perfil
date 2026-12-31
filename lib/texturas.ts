import * as THREE from 'three';
import { TIMBRES } from './datos';
// Texturas dibujadas en el momento: letras pintadas, frente del portero, baldosas, revoque.
const lienzo = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tex = (c: HTMLCanvasElement, color = true) => { const t = new THREE.CanvasTexture(c); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const azar = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export async function fuentes() { const e = getComputedStyle(document.documentElement), titulo = e.getPropertyValue('--titulo').trim(), texto = e.getPropertyValue('--texto').trim(); await Promise.allSettled([document.fonts.load(`800 80px ${titulo}`, 'Julián'), document.fonts.load(`700 40px ${texto}`, 'Bitácora')]); return { titulo, texto }; }
type F = Awaited<ReturnType<typeof fuentes>>;

export function letrero(f: F, dosLineas: boolean) {
  const [c, x] = dosLineas ? lienzo(1500, 1240) : lienzo(2400, 720), r = azar(7), lineas = dosLineas ? ['Julián', 'Cancelo'] : ['Julián Cancelo']; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  let cuerpo = 400; x.font = `800 ${cuerpo}px ${f.titulo}`; cuerpo *= (c.width - 150) / Math.max(...lineas.map(l => x.measureText(l).width)); cuerpo = Math.min(cuerpo, dosLineas ? 440 : 420); x.font = `800 ${cuerpo}px ${f.titulo}`;
  const y0 = cuerpo * .92, salto = cuerpo * .98, cada = (g: (t: string, y: number) => void) => lineas.forEach((l, i) => g(l, y0 + i * salto));
  for (let i = 34; i > 0; i--) { x.fillStyle = i > 26 ? '#5e1029' : '#8a1a3b'; cada((l, y) => x.fillText(l, c.width / 2 - 14 + i, y + i)); }
  x.strokeStyle = '#8a1a3b'; x.lineWidth = 16; cada((l, y) => x.strokeText(l, c.width / 2 - 14, y)); x.fillStyle = '#fff4df'; cada((l, y) => x.fillText(l, c.width / 2 - 14, y));
  // filete verde adentro de la letra, como lo haría un letrista
  x.save(); x.globalCompositeOperation = 'source-atop'; x.strokeStyle = '#0f6b50'; x.lineWidth = 3; x.setLineDash([]); x.restore();
  const yb = y0 + (lineas.length - 1) * salto + (dosLineas ? 205 : 175), rot = 'Desarrollador back-end'; x.font = `700 ${dosLineas ? 86 : 84}px ${f.texto}`; const w = x.measureText(rot).width + 110, h = 124, xi = c.width / 2 - w / 2;
  x.fillStyle = '#0b4f3b'; x.beginPath(); x.moveTo(xi - 70, yb - h * .5 + 18); x.lineTo(xi + 20, yb - h * .5 + 18); x.lineTo(xi + 20, yb + h * .5 + 18); x.lineTo(xi - 70, yb + h * .5 + 18); x.lineTo(xi - 34, yb + 18); x.fill(); x.beginPath(); x.moveTo(xi + w + 70, yb - h * .5 + 18); x.lineTo(xi + w - 20, yb - h * .5 + 18); x.lineTo(xi + w - 20, yb + h * .5 + 18); x.lineTo(xi + w + 70, yb + h * .5 + 18); x.lineTo(xi + w + 34, yb + 18); x.fill();
  x.fillStyle = '#0f6b50'; x.fillRect(xi, yb - h / 2, w, h); x.strokeStyle = '#fff4df'; x.lineWidth = 4; x.strokeRect(xi + 12, yb - h / 2 + 12, w - 24, h - 24); x.fillStyle = '#fff4df'; x.textBaseline = 'middle'; x.fillText(rot, c.width / 2, yb + 5);
  // pintura gastada
  x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2600; i++) { x.globalAlpha = r() * .5; const s = r() * r() * 5; x.fillRect(r() * c.width, r() * c.height, s, s * (.4 + r())); }
  return { t: tex(c), a: c.width / c.height };
}

export function revoque() {
  const [c, x] = lienzo(1024, 1024), r = azar(11); x.fillStyle = '#808080'; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5200; i++) { const g = r() > .5 ? 255 : 0, s = 3 + r() * r() * 46, px = r() * 1024, py = r() * 1024; x.globalAlpha = .035 + r() * .05; x.fillStyle = `rgb(${g},${g},${g})`; for (const dx of [0, -1024]) for (const dy of [0, -1024]) { x.beginPath(); x.ellipse(px + dx + (px < 60 ? 1024 : 0) * 0, py + dy, s, s * (.3 + r() * .5), r() * 3, 0, 7); x.fill(); } }
  for (let i = 0; i < 26000; i++) { x.globalAlpha = r() * .3; x.fillStyle = r() > .5 ? '#fff' : '#000'; x.fillRect(r() * 1024, r() * 1024, 1.6, 1.6); }
  const t = tex(c, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export function baldosas() {
  const n = 128, [c, x] = lienzo(n * 4, n * 4), [b, y] = lienzo(n * 4, n * 4), r = azar(5); y.fillStyle = '#000'; y.fillRect(0, 0, n * 4, n * 4);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = r(); x.fillStyle = `hsl(${38 + v * 7},${42 + v * 10}%,${66 + v * 8}%)`; x.fillRect(i * n, j * n, n, n); const v90 = (i + j) % 2, R = (q: CanvasRenderingContext2D, col: string, u: number, g: number) => { q.fillStyle = col; if (v90) q.fillRect(i * n + u, j * n + 5, g, n - 10); else q.fillRect(i * n + 5, j * n + u, n - 10, g); }; for (let k = 0; k < 5; k++) { const u = 5 + k * 24; R(x, 'rgba(80,50,30,.3)', u + 19, 5); R(x, 'rgba(255,245,220,.22)', u, 5); R(y, '#fff', u + 1, 17); } x.strokeStyle = 'rgba(70,45,40,.8)'; x.lineWidth = 6; x.strokeRect(i * n, j * n, n, n); }
  const m = tex(c), h = tex(b, false); for (const t of [m, h]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 4); } return { m, h };
}

export const PW = .66, PH = 1.06, FILA = (i: number) => .13 - i * .083;
export function frentePortero(f: F) {
  const k = 1024 / PW, [c, x] = lienzo(1024, Math.round(PH * k)), X = (m: number) => (m + PW / 2) * k, Y = (m: number) => (PH / 2 - m) * k, r = azar(3);
  x.fillStyle = '#d5d8da'; x.fillRect(0, 0, c.width, c.height); for (let i = 0; i < 1500; i++) { x.globalAlpha = r() * .1; x.fillStyle = r() > .5 ? '#fff' : '#6c7276'; x.fillRect(0, r() * c.height, c.width, 1.4); } x.globalAlpha = 1;
  x.fillStyle = '#1c2124'; for (let j = 0; j < 5; j++) for (let i = 0; i < 25; i++) { x.beginPath(); x.arc(X(-.24 + i * .02), Y(.287 - j * .019), 7, 0, 7); x.fill(); }
  x.textBaseline = 'middle'; TIMBRES.forEach(([, n], i) => { const y = Y(FILA(i)); x.fillStyle = '#fbf6ea'; x.strokeStyle = '#8c9296'; x.lineWidth = 4; x.beginPath(); x.roundRect(X(-.27), y - 48, .37 * k, 96, 12); x.fill(); x.stroke(); x.fillStyle = '#2a1520'; x.font = `700 62px ${f.texto}`; x.fillText(n, X(-.25), y + 4, .335 * k); });
  x.font = `700 62px ${f.texto}`; x.fillStyle = '#2a1520'; x.fillText('Entrar a la casa', X(-.27), Y(-.42) + 2, .36 * k);
  for (const [a, b] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const px = X(a * (PW / 2 - .03)), py = Y(b * (PH / 2 - .03)); x.fillStyle = '#9aa0a4'; x.beginPath(); x.arc(px, py, 17, 0, 7); x.fill(); x.strokeStyle = '#4b5155'; x.lineWidth = 5; x.beginPath(); x.moveTo(px - 11, py - 7); x.lineTo(px + 11, py + 7); x.stroke(); }
  return tex(c);
}
export function pantalla() {
  const [c, x] = lienzo(1024, 260), t = tex(c); let ult = '';
  return { t, pinta: (a: string, b: string, f: F) => { if (ult === a + b) return; ult = a + b; x.fillStyle = '#10241c'; x.fillRect(0, 0, 1024, 260); x.fillStyle = 'rgba(160,255,200,.05)'; for (let i = 0; i < 260; i += 6) x.fillRect(0, i, 1024, 2); x.fillStyle = '#a9ffd0'; x.textBaseline = 'middle'; x.font = `700 92px ${f.texto}`; x.fillText(a, 50, 92, 924); x.font = `500 56px ${f.texto}`; x.globalAlpha = .85; x.fillText(b, 50, 190, 924); x.globalAlpha = 1; t.needsUpdate = true; } };
}
export function chapa(f: F) { const [c, x] = lienzo(768, 256); x.fillStyle = '#0f6b50'; x.beginPath(); x.roundRect(0, 0, 768, 256, 34); x.fill(); x.strokeStyle = '#fff4df'; x.lineWidth = 9; x.beginPath(); x.roundRect(20, 20, 728, 216, 22); x.stroke(); x.fillStyle = '#fff4df'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 132px ${f.titulo}`; x.fillText('Estás en casa', 384, 136, 670); return tex(c); }
