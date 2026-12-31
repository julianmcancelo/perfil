'use client';
import { useEffect, useRef } from 'react';
import { proyecto, proyectos, type Proyecto } from '@/lib/datos';
import { poner, usar } from '@/lib/estado';
export function Enlaces({ p }: { p: Proyecto }) { return p.l.length ? <p className="enlaces">{p.l.map(([a, u], i) => <a key={u} className={i ? 'enlace' : 'boton rojo chico'} href={u} target="_blank" rel="noopener">{a}</a>)}</p> : null; }
export default function Ficha() {
  const k = usar(e => e.ficha), d = useRef<HTMLDialogElement>(null), p = k ? proyecto(k) : null, i = proyectos.findIndex(x => x.k === k), ir = (n: number) => poner({ ficha: proyectos[(i + n + proyectos.length) % proyectos.length].k });
  useEffect(() => { const e = d.current!; if (k && !e.open) e.showModal(); if (!k && e.open) e.close(); if (k) e.scrollTop = 0; }, [k]);
  return <dialog ref={d} className="ficha" aria-labelledby="ficha-t" onClose={() => poner({ ficha: null })} onClick={e => { if (e.target === d.current) d.current!.close(); }} onKeyDown={e => { if (e.key === 'ArrowRight') ir(1); if (e.key === 'ArrowLeft') ir(-1); }}>
    {p && <article key={p.k}><img src={`./casa/tapas/${p.k}.jpg`} alt="" width={960} height={540} /><div className="txt"><h2 id="ficha-t">{p.n}</h2><p className="estado">{p.s}</p><p className="grande">{p.d}</p><ul>{p.p.map(x => <li key={x}>{x}</li>)}</ul><p className="con"><b>Hecho con</b> {p.t}</p><Enlaces p={p} /><div className="pie"><button type="button" className="boton chico" onClick={() => ir(-1)}>Anterior</button><button type="button" className="boton chico" onClick={() => ir(1)}>Siguiente</button><button type="button" className="enlace" onClick={() => d.current!.close()}>Cerrar</button></div></div></article>}
  </dialog>;
}
