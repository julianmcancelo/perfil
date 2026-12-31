import Barra from '@/components/Barra';
import Bloques from '@/components/Bloques';
import Nombre from '@/components/Nombre';
import Proyectos from '@/components/Proyectos';
import Casa from '@/components/Casa';
import Copiar from '@/components/Copiar';
import { ACTOS, CV, GITHUB, LINKEDIN, MAIL, proyecto, recorrido } from '@/lib/datos';
export default function Inicio() {
  return <><a className="saltar" href="#todos">Ir a los proyectos</a><Bloques /><Barra /><main>
    <section className="acto inicio" id="inicio" data-tono="oscuro"><div className="pegado"><Nombre /><div className="intro"><p className="lema">Desarrollador back-end. Convierto datos en sistemas que la gente usa.<span>Cada bloque es un dato. Bajá y mirá en qué se convierte.</span></p><p className="fila"><a className="boton lleno" href="#surgis">Ver proyectos</a><a className="boton" href={CV} download>Descargar CV</a></p></div></div></section>
    {ACTOS.map(([k, fondo, tono]) => { const p = proyecto(k); return <section className={`acto ${tono}`} id={k} key={k} data-tono={tono} style={{ '--fondo': fondo } as React.CSSProperties}><div className="pegado"><div className="caso"><p className="estado">{p.s}</p><h2>{p.n.split(':')[0]}</h2><p className="que">{p.d}</p><ul>{p.p.slice(0, 3).map(x => <li key={x}>{x}</li>)}</ul><p className="con">{p.t}</p>{p.l.length > 0 && <p className="fila">{p.l.map(([a, u], i) => <a className={i ? 'enlace' : 'boton lleno'} key={u} href={u} target="_blank" rel="noopener">{a}</a>)}</p>}</div></div></section>; })}
    <div className="solido" data-tono="oscuro">
      <Proyectos />
      <section id="trayectoria" className="ancho trayectoria"><h2>Trayectoria</h2><ol>{recorrido.map(c => <li key={c.h}><p className="cuando">{c.y}</p><div><h3>{c.h}</h3><p className="rol">{c.r}</p></div><div><p>{c.p}</p><p className="menor">{c.m.join(', ')}</p></div></li>)}</ol></section>
      <Casa />
    </div>
    <section className="acto claro contacto" id="contacto" data-tono="claro" style={{ '--fondo': '#101216' } as React.CSSProperties}><div className="pegado"><div className="cierre"><h2>Contame qué necesitás resolver</h2><p className="correo"><a href={`mailto:${MAIL}`}>{MAIL}</a><Copiar texto={MAIL} /></p><p className="fila"><a className="enlace" href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a><a className="enlace" href={GITHUB} target="_blank" rel="noopener">GitHub</a><a className="enlace" href={CV} download>CV en PDF</a></p></div><footer>Julián Manuel Cancelo. Lanús, Buenos Aires.</footer></div></section>
  </main></>;
}
