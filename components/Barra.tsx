'use client';
import { useEffect, useState } from 'react';
import { esNoche, poner, usar } from '@/lib/estado';
import { suena } from '@/lib/sonido';
export default function Barra() {
  const sonido = usar(e => e.sonido), noche = usar(e => esNoche(e.hora)), entrando = usar(e => e.entrando), cerca = usar(e => e.vista === 'portero'), [bajo, setBajo] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle('noche', noche); }, [noche]);
  useEffect(() => { const f = () => setBajo(scrollY > innerHeight * .7); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  return <header className="barra" data-bajo={bajo || cerca} data-va={entrando}>
    <a className="nombre" href="#frente">Julián Cancelo</a>
    <nav aria-label="Secciones"><a href="#proyectos">Proyectos</a><a href="#recorrido">Recorrido</a><a href="#tecnologias">Tecnologías</a><a href="#contacto">Contacto</a></nav>
    <button type="button" className="son" aria-pressed={sonido} onClick={() => { poner({ sonido: !sonido }); if (!sonido) suena.clic(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500z" />{sonido ? <path className="l" d="M15 9c1.700 1.700 1.700 4.300 0 6M17.600 6.500c3 3 3 8 0 11" /> : <path className="l" d="m15.500 9.500 5 5m0-5-5 5" />}</svg><span>Sonido</span></button>
  </header>;
}
