'use client';
import { useState } from 'react';
import { MAIL } from '@/lib/datos';
import { suena } from '@/lib/sonido';
import { poner } from '@/lib/estado';
/* La nota se desliza por debajo de la puerta y se abre el correo con el texto listo. */
export default function Contacto() {
  const [nota, setNota] = useState(''), [quien, setQuien] = useState(''), [va, setVa] = useState(false), [copiado, setCopiado] = useState(false);
  const mandar = (e: React.FormEvent) => { e.preventDefault(); setVa(true); suena.hoja(); setTimeout(() => { location.href = `mailto:${MAIL}?subject=${encodeURIComponent(`Nota de ${quien || 'alguien'} desde tu sitio`)}&body=${encodeURIComponent(nota + (quien ? `\n\n${quien}` : ''))}`; }, 900); setTimeout(() => setVa(false), 3200); };
  const entrar = () => { document.getElementById('frente')!.scrollIntoView({ behavior: 'smooth' }); setTimeout(() => void import('./Escena').then(m => m.entrar()), 900); };
  return <section id="contacto" className="contacto"><div className="ancho dos">
    <div><h2>Dejame una nota por debajo de la puerta</h2><p className="grande">Si tenés un proyecto, una idea o querés saludar, escribila acá. Se abre tu correo con la nota lista para enviar.</p>
      <p className="vias"><a className="mail" href={`mailto:${MAIL}`}>{MAIL}</a><button type="button" className="boton chico" onClick={() => { void navigator.clipboard?.writeText(MAIL).then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 2000); }); }}>{copiado ? 'Copiado' : 'Copiar'}</button></p>
      <p className="vias"><a className="enlace" href="https://github.com/julianmcancelo" target="_blank" rel="noopener">GitHub</a><a className="enlace" href="https://www.linkedin.com/in/juliancancelo" target="_blank" rel="noopener">LinkedIn</a><a className="enlace" href="https://www.instagram.com/grana.3d" target="_blank" rel="noopener">Grana 3D en Instagram</a></p></div>
    <form className="nota" data-va={va} onSubmit={mandar}><label htmlFor="nota">Hola, Julián:</label><textarea id="nota" required rows={5} value={nota} onChange={e => setNota(e.target.value)} placeholder="Te escribo porque..." /><label htmlFor="quien">Firma</label><input id="quien" value={quien} onChange={e => setQuien(e.target.value)} autoComplete="name" placeholder="Tu nombre" /><button className="boton rojo">Pasar la nota</button></form>
    <div className="umbralito" aria-hidden="true"><i /></div>
  </div><footer className="ancho"><p>Julián Manuel Cancelo, Lanús, provincia de Buenos Aires</p><button type="button" className="boton" onClick={entrar}>Entrar a la casa</button><button type="button" className="enlace" onClick={() => { poner({ filtro: '' }); scrollTo({ top: 0, behavior: 'smooth' }); }}>Volver al frente</button></footer></section>;
}
