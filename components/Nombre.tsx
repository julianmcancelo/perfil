'use client';
import { useEffect, useRef } from 'react';
/* El ancho de cada letra sigue al puntero: se ensancha la que está cerca y las demás le hacen lugar. */
export default function Nombre() {
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const ls = [...h.current!.querySelectorAll<HTMLElement>('i')], v = ls.map(() => 100); let mx = -1, id = 0, quieto = true;
    const paso = () => { let queda = false; const ys = ls.map(l => l.getBoundingClientRect()); ls.forEach((l, i) => { const r = ys[i], linea = ls.map((_, j) => j).filter(j => Math.abs(ys[j].top - r.top) < 4), peso = (j: number) => Math.exp(-(((ys[j].left + ys[j].width / 2 - mx) / (innerWidth * .11)) ** 2)), med = linea.reduce((a, j) => a + peso(j), 0) / linea.length, meta = mx < 0 ? 100 : Math.max(66, Math.min(125, 100 + (peso(i) - med) * 62)); v[i] += (meta - v[i]) * .13; if (Math.abs(meta - v[i]) > .15) queda = true; l.style.fontStretch = `${v[i].toFixed(1)}%`; }); if (queda) id = requestAnimationFrame(paso); else quieto = true; };
    const va = () => { if (quieto) { quieto = false; id = requestAnimationFrame(paso); } }, mueve = (e: PointerEvent) => { if (scrollY > innerHeight) return; const r = h.current!.getBoundingClientRect(); mx = e.clientY < r.bottom + 60 ? e.clientX : -1; va(); }, sale = () => { mx = -1; va(); };
    addEventListener('pointermove', mueve, { passive: true }); document.documentElement.addEventListener('pointerleave', sale); return () => { cancelAnimationFrame(id); removeEventListener('pointermove', mueve); document.documentElement.removeEventListener('pointerleave', sale); };
  }, []);
  let n = 0;
  return <h1 ref={h} className="nombre" aria-label="Julián Cancelo">{['Julián', 'Cancelo'].map(p => <span key={p} aria-hidden="true">{[...p].map((l, i) => <b key={i}><i style={{ '--n': n++ } as React.CSSProperties}>{l}</i></b>)}</span>)}</h1>;
}
