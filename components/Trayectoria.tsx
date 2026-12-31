'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll } from 'motion/react';
import { recorrido } from '@/lib/datos';
/* La imagen de la izquierda acompaña a la etapa que está en el centro de la pantalla. */
export default function Trayectoria() {
  const [va, setVa] = useState(0), ol = useRef<HTMLOListElement>(null), q = useReducedMotion(), { scrollYProgress } = useScroll({ target: ol, offset: ['start 55%', 'end 55%'] });
  useEffect(() => {
    const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setVa(+(e.target as HTMLElement).dataset.i!); }), { rootMargin: '-50% 0px -50% 0px' });
    ol.current!.querySelectorAll('li').forEach(l => o.observe(l)); return () => o.disconnect();
  }, []);
  return <section id="trayectoria" className="trayectoria" data-tono="claro"><div className="ancho"><div className="fija"><h2>Trayectoria</h2><div className="vista" aria-hidden="true">{recorrido.map((c, i) => <img key={c.h} src={`./casa/tapas/${c.i}.jpg`} alt="" loading="lazy" width={960} height={540} data-ve={i <= va} style={{ zIndex: i }} />)}</div></div>
    <ol ref={ol}><motion.i className="hilo" aria-hidden="true" style={{ scaleY: q ? 1 : scrollYProgress }} />{recorrido.map((c, i) => <li key={c.h} data-i={i} data-va={i === va}><p className="cuando">{c.y}</p><h3>{c.h}</h3><p className="rol">{c.r}</p><p>{c.p}</p><p className="chapas">{c.m.map(x => <span key={x}>{x}</span>)}</p></li>)}</ol></div></section>;
}
