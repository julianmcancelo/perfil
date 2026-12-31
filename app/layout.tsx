import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import { GITHUB, LINKEDIN, MAIL, tecnologias } from '@/lib/datos';
import './globals.css';
const fuente = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--fuente', display: 'swap' });
const URL_ = 'https://juliancancelo.com.ar', d = 'Desarrollador back-end en Lanús, Buenos Aires. Sistemas para municipios, escuelas y ceremonias, aplicaciones móviles, impresión 3D y un videojuego.';
export const metadata: Metadata = { metadataBase: new URL(URL_), title: 'Julián Cancelo, desarrollador back-end', description: d, alternates: { canonical: './' }, icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }, '/favicon.png'], apple: '/favicon.png' }, openGraph: { type: 'profile', title: 'Julián Cancelo, desarrollador back-end', description: d, url: '/', locale: 'es_AR', siteName: 'Julián Cancelo', images: [{ url: '/og.jpg', width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image' } };
export const viewport: Viewport = { themeColor: '#e4e6ea' };
const ld = { '@context': 'https://schema.org', '@type': 'Person', name: 'Julián Manuel Cancelo', jobTitle: 'Desarrollador back-end', email: `mailto:${MAIL}`, address: { '@type': 'PostalAddress', addressLocality: 'Lanús', addressRegion: 'Buenos Aires', addressCountry: 'AR' }, url: URL_, sameAs: [GITHUB, LINKEDIN], knowsAbout: tecnologias.flatMap(([, t]) => t.split(', ')) };
export default function Layout({ children }: { children: React.ReactNode }) { return <html lang="es-AR" className={fuente.variable}><body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /></body></html>; }
