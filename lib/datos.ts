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
export const filtros = [...new Set(proyectos.flatMap(lista))].map(t => [t, proyectos.filter(p => usa(p, t)).length] as const).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]);
export const MAIL = 'jcancelo.dev@gmail.com', GITHUB = 'https://github.com/julianmcancelo', LINKEDIN = 'https://www.linkedin.com/in/juliancancelo', CV = process.env.NEXT_PUBLIC_CV ?? '/julian-cancelo-cv.pdf';
// los cinco que se arman con los bloques, en el orden de lib/formas.ts
export const ACTOS: [string, string, string][] = [['surgis', '#0a3442', 'claro'], ['sigic', '#35123c', 'claro'], ['bitacora', '#d5efdd', 'oscuro'], ['pipo', '#79cdf7', 'oscuro'], ['kipi', '#ff5a26', 'oscuro']];
