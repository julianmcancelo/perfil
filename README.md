# juliancancelo.com.ar

Portada en Next.js 16, React 19, React Three Fiber y Motion. Se exporta como sitio estático.

- `app/` y `components/`: la portada. `Escena.tsx` es el frente en 3D (puerta, persiana, portero, sol y sombras).
- `lib/estado.ts`: hora, vista, timbre y filtro, compartidos entre la escena y la página.
- `public/casa/`: la casa 3D completa, sin compilar. Se abre en `/casa`.
- `public/casa/datos.js`: proyectos, recorrido y tecnologías. Lo usan la portada y la casa.
- `public/pipo/`: fuente de www.pipo.com.ar. No se publica con este sitio.

`npm run dev` para trabajar, `npm run build` para generar `out/`.
