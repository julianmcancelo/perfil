'use client';
import dynamic from 'next/dynamic';
import { Component, useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { proyecto, TIMBRES } from '@/lib/datos';
import { horaLanus, poner, reloj, usar, ver } from '@/lib/estado';
import { suena } from '@/lib/sonido';
import { Enlaces } from './Ficha';
const Escena = dynamic(() => import('./Escena'), { ssr: false });
const accion = (n: 'entrar' | 'tocarTimbre', ...a: string[]) => void import('./Escena').then(m => (m[n] as (...x: string[]) => void)(...a));
class Red extends Component<{ children: ReactNode }, { mal: boolean }> { state = { mal: false }; static getDerivedStateFromError() { return { mal: true }; } render() { return this.state.mal ? null : this.props.children; } }

export default function Frente() {
  const { hora, real, vista, timbre, lista, entrando, persiana } = usar(e => e), [gl, setGl] = useState(false), p = timbre ? proyecto(timbre) : null, i = TIMBRES.findIndex(([k]) => k === timbre);
  useEffect(() => { try { setGl(!!document.createElement('canvas').getContext('webgl2')); } catch { /* sin 3D queda el cartel en texto */ } const t = () => { if (ver().real) poner({ hora: horaLanus() }); }; t(); const id = setInterval(t, 20000); const v = (e: PageTransitionEvent) => { if (e.persisted) poner({ entrando: false }); }; addEventListener('pageshow', v); return () => { clearInterval(id); removeEventListener('pageshow', v); }; }, []);
  useEffect(() => { if (vista !== 'portero') return; const f = (e: KeyboardEvent) => { if (e.key === 'Escape') poner({ vista: 'frente', timbre: null }); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [vista]);
  return <section id="frente" className="frente" data-lista={lista} data-vista={vista} data-va={entrando}>
    {gl && <Red><Escena /></Red>}
    <div className="cartel"><h1>Julián Cancelo</h1><p>Desarrollador back-end</p></div>
    <div className="vereda">
      <div className="acciones"><button type="button" className="boton rojo" onClick={() => accion('entrar')}>Entrar a la casa</button><button type="button" className="boton" onClick={() => accion('tocarTimbre', TIMBRES[0][0])}>Tocar un timbre</button><button type="button" className="boton chico" aria-pressed={persiana} onClick={() => { suena.persiana(); poner({ persiana: !persiana }); }}>{persiana ? 'Bajar la persiana' : 'Levantar la persiana'}</button></div>
      <div className="hora"><label htmlFor="hora">{real ? <>Son las <b suppressHydrationWarning>{reloj(hora)}</b> en Lanús</> : <>Así se ve a las <b>{reloj(hora)}</b></>}</label><input id="hora" type="range" min={0} max={23.9} step={.1} value={hora} aria-valuetext={reloj(hora)} onChange={e => poner({ hora: +e.target.value, real: false })} /><button type="button" className="enlace" hidden={real} onClick={() => poner({ real: true, hora: horaLanus() })}>Volver a la hora real</button></div>
    </div>
    <AnimatePresence>{vista === 'portero' && p && !entrando && <motion.aside className="habla" aria-label="Proyecto" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} transition={{ type: 'spring', stiffness: 170, damping: 22 }}>
      <button type="button" className="cerrar" aria-label="Alejarse del portero" onClick={() => poner({ vista: 'frente', timbre: null })}><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" /></svg></button>
      <AnimatePresence mode="wait"><motion.div key={p.k} className="dice" initial={{ opacity: 0, x: 26 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: .22 }}>
        <img src={`./casa/tapas/${p.k}.jpg`} alt="" width={960} height={540} /><h2>{p.n}</h2><p className="estado">{p.s}</p><p>{p.d}</p><Enlaces p={p} /></motion.div></AnimatePresence>
      <div className="pie"><button type="button" className="enlace" onClick={() => poner({ ficha: p.k })}>Ver todo el detalle</button><button type="button" className="boton chico" onClick={() => accion('tocarTimbre', TIMBRES[(i + 1) % TIMBRES.length][0])}>Siguiente timbre</button></div>
    </motion.aside>}</AnimatePresence>
    <div className="umbral" aria-hidden="true" />
    <p className="lector" role="status">{entrando ? 'Pasá, está abierto' : ''}</p>
  </section>;
}
