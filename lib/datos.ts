// Todo el contenido sale de public/casa/datos.js: lo comparten la portada y la casa 3D.
import { projects, career, tech } from '../public/casa/datos.js';
export type Proyecto = { k: string; n: string; s: string; t: string; c: string; d: string; p: string[]; l: [string, string][] };
export type Parada = { y: string; h: string; r: string; p: string; m: string[]; v: string[]; i: string };
export const proyectos = projects as unknown as Proyecto[];
export const recorrido = career as unknown as Parada[];
export const tecnologias = tech as unknown as [string, string][];
export const proyecto = (k: string) => proyectos.find(p => p.k === k)!;
// los que tienen botón en el portero, en orden
export const TIMBRES: [string, string][] = [['pipo', 'PIPO'], ['surgis', 'SUR GIS'], ['sigic', 'SiGIC'], ['bitacora', 'Bitácora Docente'], ['kipi', 'Kipi'], ['grana', 'Grana 3D']];
const lista = (p: Proyecto) => p.t.split(', ').map(t => t.replace(/ \d+$/, ''));
export const usa = (p: Proyecto, t: string) => lista(p).includes(t.replace(/ \d+$/, ''));
export const filtros = [...new Set(proyectos.flatMap(lista))].map(t => [t, proyectos.filter(p => usa(p, t)).length] as const).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]);
export const MAIL = 'jcancelo.dev@gmail.com';
