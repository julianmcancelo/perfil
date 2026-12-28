# Perfil: Julián Manuel Cancelo

Portfolio en [juliancancelo.com.ar](https://juliancancelo.com.ar): una casa en 3D que se recorre desde el navegador.
Se entra arrastrando por un túnel y adentro están la pieza, el comedor, la cocina y el taller.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
```

## Dónde está cada cosa

- `src/pages/index.astro`: metadatos, texto para buscadores y estructura de la página.
- `src/data/perfil.ts`: nombre, correo y redes (metadatos y página 404).
- `public/datos.js`: proyectos, tecnologías y recorrido. Es lo que se edita para actualizar el portfolio.
- `public/entrada.js`: el túnel de entrada.
- `public/app.js` y `public/casa.js`: la escena 3D y lo que se puede tocar.
- `public/escritorio.js`, `public/programas.js`, `public/tele.js`: la computadora y la tele.
- `public/fotos/`, `public/tapas/`: cuadros y tapas de los proyectos.
- `public/juego/`: la carrera de PIPO que se juega en la tele. `public/pipo/` es la fuente del sitio
  www.pipo.com.ar y no se publica acá.
- `public/room.json`, `public/casa.json` y los `.jpg` de la raíz: modelos y luz calculados en Blender.

El sitio anterior (una página de texto) quedó en la rama `sitio-anterior`.

## Despliegue

Vercel publica cada push a `main`.
