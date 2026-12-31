import { useSyncExternalStore } from 'react';
// Estado compartido entre la escena 3D y la página.
export type Estado = { hora: number; real: boolean; vista: 'frente' | 'portero'; timbre: string | null; persiana: boolean; entrando: boolean; lista: boolean; sonido: boolean; ficha: string | null; filtro: string };
let e: Estado = { hora: 10, real: true, vista: 'frente', timbre: null, persiana: false, entrando: false, lista: false, sonido: true, ficha: null, filtro: '' };
const oyentes = new Set<() => void>();
export const ver = () => e;
export const poner = (c: Partial<Estado>) => { e = { ...e, ...c }; oyentes.forEach(f => f()); };
const inicial = e, sub = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f); }; };
export const usar = <T,>(f: (e: Estado) => T): T => useSyncExternalStore(sub, () => f(e), () => f(inicial));
export const horaLanus = () => { const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit' }).format(new Date()).split(':').map(Number); return h + m / 60; };
export const esNoche = (h: number) => h < 5.9 || h > 19.9;
export const reloj = (h: number) => { const m = Math.round(h * 60) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
