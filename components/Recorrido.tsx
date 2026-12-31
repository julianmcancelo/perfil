'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';
import { proyecto, recorrido } from '@/lib/datos';
import { poner } from '@/lib/estado';
import { suena } from '@/lib/sonido';
/* La trayectoria como una línea de colectivo: avanza con el scroll o hasta la parada que señales. */
export default function Recorrido() {
  const r = useRef<HTMLElement>(null), lista = useRef<HTMLOListElement>(null), [par, setPar] = useState(0), fijo = useRef<number | null>(null), N = recorrido.length;
  const { scrollYProgress: s } = useScroll({ target: r, offset: ['start 75%', 'end 85%'] }), meta = useSpring(0, { stiffness: 60, damping: 16 }), pos = useTransform(meta, v => v / 100), vel = useVelocity(meta), giro = useTransform(meta, v => v * 34), cabeceo = useTransform(vel, [-60, 0, 60], [-2.5, 0, 2.5]);
  const lugar = (i: number) => { const l = lista.current; if (!l) return 0; const c = l.children[i] as HTMLElement, hor = getComputedStyle(l).gridAutoFlow.startsWith('column'); return hor ? (c.offsetLeft + 60) / l.offsetWidth * 100 : (c.offsetTop + 30) / l.offsetHeight * 100; };
  const ir = (i: number) => { setPar(i); meta.set(lugar(i)); };
  useMotionValueEvent(s, 'change', v => { if (fijo.current === null) ir(Math.min(N - 1, Math.floor(v * N))); });
  useEffect(() => { ir(0); }, []); // eslint-disable-line
  return <section id="recorrido" className="recorrido" ref={r}><div className="ancho">
    <div className="titular"><h2>Mi recorrido, parada por parada</h2><p>Trabajo, estudio y proyectos propios. Seguí bajando y el colectivo avanza.</p></div>
    <div className="linea">
      <div className="calle" aria-hidden="true"><motion.div className="bondi" style={{ '--p': pos, rotate: cabeceo } as never}><svg viewBox="0 0 230 112">
        <ellipse cx="116" cy="104" rx="104" ry="6" fill="#0003" /><path d="M14 92V34C14 18 24 10 40 10h132c20 0 28 10 32 28l5 20c9 3 13 9 13 18v16z" fill="#e5322d" /><path d="M14 56h195l0 2c9 3 13 9 13 18H14z" fill="#fff4df" /><path d="M14 74h208v5H14z" fill="#0f6b50" /><path d="M22 22c2-5 8-7 18-7h130c14 0 21 5 25 15z" fill="#fff4df" />
        <g fill="#bfe6f0"><path d="M24 30h30v22H24zM60 30h30v22H60zM96 30h30v22H96z" /><path d="M168 30h26c4 6 6 14 8 22h-34z" /></g><g fill="#fff8"><path d="m30 30h8L28 52h-4v-9zM70 30h8L68 52h-8zM106 30h8l-10 22h-8zM178 30h7l-9 22h-7z" /></g><path d="M134 28h26v60h-26z" fill="#b8221f" /><path d="M137 32h9v38h-9zM148 32h9v38h-9z" fill="#bfe6f0" /><circle cx="214" cy="82" r="4.500" fill="#ffe08a" /><path d="M10 88h214v6H10z" fill="#3a1524" />
        {[56, 184].map(x => <g key={x} transform={`translate(${x} 93)`}><circle r="15" fill="#2a1520" /><motion.g style={{ rotate: giro }}><circle r="8" fill="#d9dcde" /><path d="M-7 0h14M0-7v14" stroke="#7c8488" strokeWidth="2.500" /></motion.g></g>)}</svg></motion.div></div>
      <ol ref={lista}>{recorrido.map((c, i) => <li key={c.h} data-aca={i === par} data-paso={i <= par} onPointerEnter={e => { if (e.pointerType === 'mouse') { fijo.current = i; ir(i); } }} onPointerLeave={() => { fijo.current = null; }}>
        <span className="poste" aria-hidden="true" /><p className="cuando">{c.y}</p><h3>{c.h}</h3><p className="rol">{c.r}</p><p>{c.p}</p><ul>{c.m.map(x => <li key={x}>{x}</li>)}</ul>
        {c.v.filter(k => !['wallet', 'bitacora'].includes(k)).map(k => <button type="button" className="enlace" key={k} onClick={() => { suena.clic(); poner({ ficha: k }); }}>Ver {proyecto(k).n}</button>)}</li>)}</ol>
    </div></div></section>;
}
