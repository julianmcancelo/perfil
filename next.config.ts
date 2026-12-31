import type { NextConfig } from 'next';
// Sitio estático: la portada es Next.js y la casa 3D vive tal cual en public/casa.
export default { output: 'export', images: { unoptimized: true }, turbopack: { root: import.meta.dirname } } satisfies NextConfig;
