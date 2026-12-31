# juliancancelo.com.ar

Portfolio en Next.js 16, React 19, Three.js y Motion. Se exporta como sitio estático.

- `components/Bloques.tsx`: el lienzo 3D. Los mismos bloques arman una forma por sección mientras se baja.
- `lib/formas.ts`: dónde va cada bloque en cada forma. Para sumar una, agregarla acá y en `ACTOS` (`lib/datos.ts`).
- `public/casa/datos.js`: proyectos, trayectoria y tecnologías. Lo usan la portada, el CV y la casa.
- `app/cv/`: el CV en una hoja A4. Después de cambiar datos: `npm run build && node scripts/cv.mjs` regenera el PDF (necesita Playwright).
- `public/casa/`: la casa 3D completa, sin compilar. Se abre en `/casa`.
- `public/pipo/`: fuente de www.pipo.com.ar. No se publica con este sitio.

`npm run dev` para trabajar, `npm run build` para generar `out/`.
