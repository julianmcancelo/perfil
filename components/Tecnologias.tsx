'use client';
import { useRef } from 'react';
import { proyectos, tecnologias, usa } from '@/lib/datos';
import { poner } from '@/lib/estado';
import { suena } from '@/lib/sonido';
const cuantos = (t: string) => proyectos.filter(p => t.split(' / ').some(x => usa(p, x))).length;
/* Vereda de baldosas: se hunden al pasar. Las que tienen número llevan a los proyectos que las usan. */
export default function Tecnologias() {
  const r = useRef<HTMLDivElement>(null);
  const mover = (e: React.PointerEvent) => { if (e.pointerType !== 'mouse') return; r.current!.querySelectorAll<HTMLElement>('.baldosa').forEach(b => { const q = b.getBoundingClientRect(), d = Math.hypot(e.clientX - q.x - q.width / 2, e.clientY - q.y - q.height / 2); b.style.setProperty('--h', Math.max(0, 1 - d / 210).toFixed(2)); }); };
  return <section id="tecnologias" className="tecnologias"><div className="ancho"><div className="titular"><h2>Lo que piso todos los días</h2><p>Las baldosas con número te llevan a los proyectos donde usé esa tecnología.</p></div>
    <div className="patio" ref={r} onPointerMove={mover} onPointerLeave={() => r.current!.querySelectorAll<HTMLElement>('.baldosa').forEach(b => b.style.setProperty('--h', '0'))}>{tecnologias.map(([g, ts]) => <div className="grupo" key={g}><h3>{g}</h3><ul>{ts.split(', ').map(t => { const n = cuantos(t); return <li key={t}>{n ? <button type="button" className="baldosa" onClick={() => { suena.boton(); poner({ filtro: t.split(' / ')[0] }); document.getElementById('proyectos')!.scrollIntoView({ behavior: 'smooth' }); }}>{t}<small aria-label={`${n} proyectos`}>{n}</small></button> : <span className="baldosa">{t}</span>}</li>; })}</ul></div>)}</div></div></section>;
}
