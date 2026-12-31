import type { Metadata, Viewport } from 'next';
import { Asap, Sansita_Swashed } from 'next/font/google';
import { MAIL, tecnologias } from '@/lib/datos';
import './globals.css';
// Las dos tipografías son de Omnibus-Type, una fundidora de Buenos Aires.
const titulo = Sansita_Swashed({ subsets: ['latin'], weight: ['600', '800'], variable: '--titulo', display: 'swap' });
const texto = Asap({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--texto', display: 'swap' });
const URL_ = 'https://juliancancelo.com.ar', d = 'Tocá timbre y pasá. Soy Julián Cancelo, desarrollador back-end de Lanús: sistemas para municipios, apps, un videojuego, impresión 3D y mi casa en 3D para recorrer.';
export const metadata: Metadata = { metadataBase: new URL(URL_), title: 'Julián Cancelo, desarrollador back-end', description: d, alternates: { canonical: '/' }, icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }, '/favicon.png'], apple: '/favicon.png' }, openGraph: { type: 'profile', title: 'Julián Cancelo, desarrollador back-end', description: d, url: '/', locale: 'es_AR', siteName: 'Julián Cancelo', images: [{ url: '/og.jpg', width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image' } };
export const viewport: Viewport = { themeColor: '#f0819a' };
const ld = { '@context': 'https://schema.org', '@type': 'Person', name: 'Julián Manuel Cancelo', jobTitle: 'Desarrollador back-end', email: `mailto:${MAIL}`, address: { '@type': 'PostalAddress', addressLocality: 'Lanús', addressRegion: 'Buenos Aires', addressCountry: 'AR' }, url: URL_, sameAs: ['https://github.com/julianmcancelo', 'https://www.linkedin.com/in/juliancancelo'], knowsAbout: tecnologias.flatMap(([, t]) => t.split(', ')) };
export default function Layout({ children }: { children: React.ReactNode }) { return <html lang="es-AR" className={`${titulo.variable} ${texto.variable}`}><body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /></body></html>; }
