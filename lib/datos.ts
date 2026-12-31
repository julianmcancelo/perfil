// Todo el contenido sale de public/casa/datos.js: lo comparten la portada, el CV y la casa 3D.
import { projects, career, tech } from '../public/casa/datos.js';
export type Proyecto = { k: string; n: string; s: string; t: string; c: string; d: string; p: string[]; l: [string, string][] };
export type Parada = { y: string; h: string; r: string; p: string; m: string[]; v: string[]; i: string };
export const proyectos = projects as unknown as Proyecto[];
export const recorrido = career as unknown as Parada[];
export const tecnologias = tech as unknown as [string, string][];
export const proyecto = (k: string) => proyectos.find(p => p.k === k)!;
const lista = (p: Proyecto) => p.t.split(', ').map(t => t.replace(/ \d+$/, ''));
export const usa = (p: Proyecto, t: string) => t.split(' / ').some(x => lista(p).includes(x.replace(/ \d+$/, '')));
export const filtros = [...new Set(proyectos.flatMap(p => p.t.split(', ')))].map(t => [t, proyectos.filter(p => usa(p, t)).length] as const).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]);
export const MAIL = 'jcancelo.dev@gmail.com', GITHUB = 'https://github.com/julianmcancelo', LINKEDIN = 'https://www.linkedin.com/in/juliancancelo', CV = process.env.NEXT_PUBLIC_CV ?? '/julian-cancelo-cv.pdf';
// w: ancho del título en em, para que entre justo
// los que se arman con los bloques, en el orden de lib/formas.ts: clave, fondo, tono del texto y renglones del título
export const ACTOS: { k: string; fondo: string; tono: string; t: string[]; w: [number, number] }[] = [
  { k: 'surgis', fondo: '#0a3442', tono: 'claro', t: ['SUR GIS'], w: [3.87, 3.87] },
  { k: 'sigic', fondo: '#35123c', tono: 'claro', t: ['SiGIC'], w: [2.62, 2.62] },
  { k: 'bitacora', fondo: '#c9ecd5', tono: 'oscuro', t: ['Bitácora', 'Docente'], w: [7.8, 3.95] },
  { k: 'pipo', fondo: '#79cdf7', tono: 'oscuro', t: ['PIPO'], w: [2.33, 2.33] },
  { k: 'ojo', fondo: '#1d211f', tono: 'claro', t: ['Ojo de Sal'], w: [4.4, 4.4] },
  { k: 'kipi', fondo: '#ff5a26', tono: 'oscuro', t: ['Kipi'], w: [1.78, 1.78] },
];
