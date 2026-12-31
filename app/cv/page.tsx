import type { Metadata } from 'next';
import { CV, GITHUB, LINKEDIN, MAIL, proyecto, recorrido, tecnologias } from '@/lib/datos';
import './cv.css';
export const metadata: Metadata = { title: 'CV de Julián Cancelo' };
const corto = (u: string) => u.replace(/https:\/\/(www\.)?/, '').replace(/\/$/, '');
// Se imprime en una hoja A4: scripts/cv.mjs genera el PDF que se descarga.
export default function Cv() {
  return <main className="cv-hoja"><p className="solo-web"><a className="enlace" href="/">Volver al inicio</a><a className="boton lleno" href={CV} download>Descargar en PDF</a></p>
    <header><h1>Julián Manuel Cancelo</h1><p className="puesto">Desarrollador back-end</p><p><a href={`mailto:${MAIL}`}>{MAIL}</a><a href="https://juliancancelo.com.ar">juliancancelo.com.ar</a><a href={LINKEDIN}>{corto(LINKEDIN)}</a><a href={GITHUB}>{corto(GITHUB)}</a><span>Lanús, Buenos Aires</span></p></header>
    <p className="perfil">Desarrollador con orientación al back-end. Trabajo principalmente con TypeScript y Node.js, construyo interfaces con Next.js y React, y desarrollo aplicaciones móviles con Flutter y React Native. Llevé sistemas propios a producción, entre ellos plataformas de gestión académica, de comercios y de eventos institucionales.</p>
    <section><h2>Experiencia</h2>{recorrido.filter(c => c.r !== 'Formación').map(c => <article key={c.h}><h3>{c.h}<span>{c.y}</span></h3><p><b>{c.r}.</b> {c.p}</p></article>)}</section>
    <section><h2>Proyectos</h2>{['surgis', 'sigic', 'bitacora', 'transporte', 'pipo'].map(proyecto).map(p => <article key={p.k}><h3>{p.n}<span>{p.s}</span></h3><p>{p.d}</p><p className="te">{p.t}{p.l[0] && <>. <a href={p.l[0][1]}>{p.l[0][1].includes('?') ? p.l[0][0] : corto(p.l[0][1])}</a></>}</p></article>)}</section>
    <div className="par"><section><h2>Formación</h2>{recorrido.filter(c => c.r === 'Formación').map(c => <article key={c.h}><h3>{c.h}<span>{c.y}</span></h3><p>{c.p}</p></article>)}</section><section><h2>Tecnologías</h2>{tecnologias.map(([g, t]) => <p key={g} className="gr"><b>{g}:</b> {t}</p>)}</section></div></main>;
}
