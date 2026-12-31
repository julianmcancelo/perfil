'use client';
import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { filtros, proyectos, usa } from '@/lib/datos';
import { poner, usar } from '@/lib/estado';
import { suena } from '@/lib/sonido';
/* Diez ventanas, diez proyectos. Las persianas suben al llegar; el filtro cierra las que no van. */
export default function Edificio() {
  const filtro = usar(e => e.filtro), r = useRef<HTMLDivElement>(null), visto = useInView(r, { once: true, amount: .12 }), quieto = useReducedMotion(), [arriba, setArriba] = useState(true), n = filtro ? proyectos.filter(p => usa(p, filtro)).length : proyectos.length;
  useEffect(() => { if (!quieto && r.current && r.current.getBoundingClientRect().top > innerHeight) setArriba(false); }, [quieto]);
  useEffect(() => { if (visto) setArriba(true); }, [visto]);
  const elegir = (t: string) => { suena.persiana(7); poner({ filtro: t === filtro ? '' : t }); };
  return <section id="proyectos" className="edificio"><div className="ancho">
    <div className="titular"><h2>Cada ventana es un proyecto</h2><p aria-live="polite">{filtro ? `${n} de ${proyectos.length} hechos con ${filtro}` : 'Tocá una para asomarte. Con los botones se cierran las persianas de los que no usan esa tecnología.'}</p></div>
    <div className="filtros" role="group" aria-label="Filtrar por tecnología"><button type="button" aria-pressed={!filtro} onClick={() => elegir('')}>Todos</button>{filtros.map(([t, c]) => <button type="button" key={t} aria-pressed={filtro === t} onClick={() => elegir(t)}>{t} <small>{c}</small></button>)}</div>
    <div className="pisos" ref={r}>{proyectos.map((p, i) => { const abierta = arriba && (!filtro || usa(p, filtro)); return <button type="button" className="ventana" key={p.k} data-abierta={abierta} style={{ '--i': i % 5 + Math.floor(i / 5) * 2 } as React.CSSProperties} onPointerEnter={e => { if (e.pointerType === 'mouse') suena.persiana(3); }} onClick={() => { suena.clic(); poner({ ficha: p.k }); }}>
      <span className="hueco"><img src={`./casa/tapas/${p.k}.jpg`} alt="" loading="lazy" width={960} height={540} /><i className="persiana" /><i className="vidrio" /></span><i className="alfeizar" /><strong>{p.n}</strong><span className="estado">{p.s}</span></button>; })}</div>
  </div></section>;
}
