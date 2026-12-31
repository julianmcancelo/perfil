import Barra from '@/components/Barra';
import Bloques from '@/components/Bloques';
import Nombre from '@/components/Nombre';
import Proyectos from '@/components/Proyectos';
import Trayectoria from '@/components/Trayectoria';
import Casa from '@/components/Casa';
import Copiar from '@/components/Copiar';
import { ACTOS, CV, GITHUB, LINKEDIN, MAIL, proyecto } from '@/lib/datos';
export default function Inicio() {
  return <><a className="saltar" href="#todos">Ir a los proyectos</a><Bloques /><Barra /><main>
    <section className="acto inicio" id="inicio" data-tono="oscuro">
      <div className="titular"><p className="lema">Desarrollador back-end. Convierto datos en sistemas que la gente usa.</p><Nombre /></div>
      <div className="pegado"><div className="intro"><p>Cada bloque es un dato.<br />Bajá y mirá en qué se convierte.</p><p className="fila"><a className="boton lleno" href="#surgis">Ver proyectos</a><a className="boton claro-si" href={CV} download>Descargar CV</a></p></div></div>
    </section>
    {ACTOS.map(({ k, fondo, tono, t, w }) => { const p = proyecto(k); return <section className={`acto ${tono}`} id={k} key={k} data-tono={tono} style={{ '--fondo': fondo, '--w': w[0], '--wm': w[1] } as React.CSSProperties}>
      <div className="titular"><h2 aria-label={p.n.split(':')[0]}>{t.map(x => <span key={x} aria-hidden="true">{x} </span>)}</h2></div>
      <div className="pegado"><div className="caso"><p className="estado">{p.s}</p><p className="que">{p.d}</p><ul>{p.p.slice(0, 3).map(x => <li key={x}>{x}</li>)}</ul><p className="con">{p.t.split(', ').map(x => <span key={x}>{x}</span>)}</p>{p.l.length > 0 && <p className="fila">{p.l.map(([a, u], i) => <a className={i ? 'enlace' : 'boton lleno'} key={u} href={u} target="_blank" rel="noopener">{a}</a>)}</p>}</div></div>
    </section>; })}
    <div className="solido" data-tono="oscuro">
      <Proyectos />
      <Trayectoria />
      <Casa />
    </div>
    <section className="acto claro contacto" id="contacto" data-tono="claro" style={{ '--fondo': '#101216' } as React.CSSProperties}><div className="pegado"><div className="cierre"><h2>Contame qué necesitás resolver</h2><p className="correo"><a href={`mailto:${MAIL}`}>{MAIL}</a><Copiar texto={MAIL} /></p><p className="fila"><a className="enlace" href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a><a className="enlace" href={GITHUB} target="_blank" rel="noopener">GitHub</a><a className="enlace" href={CV} download>CV en PDF</a></p></div><footer>Julián Manuel Cancelo. Lanús, Buenos Aires.</footer></div></section>
  </main></>;
}
