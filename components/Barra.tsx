'use client';
import { useEffect, useState } from 'react';
import { ACTOS, CV, proyecto } from '@/lib/datos';
export default function Barra() {
  const [e, setE] = useState({ tono: 'oscuro', acto: '' });
  useEffect(() => {
    const f = () => { const en = (y: number) => [...document.querySelectorAll<HTMLElement>('[data-tono]')].filter(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; }).at(-1), a = en(innerHeight * .5), s = document.querySelector('.solido')!.getBoundingClientRect(), tapa = s.top <= 0 && s.bottom >= innerHeight; document.body.dataset.tapado = tapa ? '1' : '0'; const b = document.documentElement.dataset.gl && !(s.top <= 36 && s.bottom > 36) ? (a?.closest('.solido') ? en(36) : a) : en(36); setE(x => { const n = { tono: b?.dataset.tono ?? 'oscuro', acto: a?.classList.contains('acto') ? a.id : '' }; return n.tono === x.tono && n.acto === x.acto ? x : n; }); };
    f(); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); return () => { removeEventListener('scroll', f); removeEventListener('resize', f); };
  }, []);
  const enCaso = ACTOS.some(({ k }) => k === e.acto);
  return <header className="barra" data-tono={e.tono}><a className="yo" href="#inicio" data-ve={e.acto !== 'inicio' && e.acto !== ''  || e.acto === ''}>Julián Cancelo</a><nav aria-label="Secciones"><a href="#todos">Proyectos</a><a href="#trayectoria">Trayectoria</a><a href="#contacto">Contacto</a><a className="cv" href={CV} download>CV</a></nav>
    <nav className="indice" aria-label="Proyectos destacados" data-ve={enCaso}>{ACTOS.map(({ k }) => <a key={k} href={`#${k}`} aria-current={e.acto === k ? 'true' : undefined}><span>{proyecto(k).n.split(':')[0]}</span><i /></a>)}</nav></header>;
}
