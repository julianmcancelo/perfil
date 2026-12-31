// Contenido del CV. Lo usan el escritorio de la PC, la tele y las tarjetas.
// Cada proyecto: k clave (y tapa en tapas/k.jpg), n nombre, s estado, t tecnologías, d descripción, p puntos fuertes, l enlaces.
export const projects = [
  { k: 'pipo', n: 'PIPO: Rainbow Rush', s: 'Gratis en Microsoft Store', t: 'Unreal Engine 5, C++, Blender, Python, Cloudflare Workers', c: '#c2410c',
    d: 'Videojuego 3D infantil hecho de punta a punta: un zorrito corre por el Bosque Arcoíris, esquiva obstáculos y junta estrellas. Se juega sin conexión, sin publicidad, sin compras y sin cuentas.',
    p: ['Tres personajes con habilidades propias: Pipo, Dragoncito y Argón', 'Ropero con 52 prendas que se canjean con estrellas', 'Interfaz y animación en C++, arte modelado con scripts de Blender', 'Ranking anónimo sobre Cloudflare Workers y D1'],
    l: [['Bajarlo gratis', 'https://apps.microsoft.com/detail/9npvwfqjmqg6'], ['Sitio de PIPO', 'https://www.pipo.com.ar/']] },
  { k: 'ojo', n: 'Ojo de Sal: El pueblo olvidado', s: 'Videojuego en desarrollo', t: 'Unreal Engine 5, C++, MetaHuman', c: '#5b4a35',
    d: 'Terror y supervivencia en tercera persona. Octubre de 1974, un pueblo ferroviario de la Puna salteña que lleva tres días sin responder al telégrafo. Irene entra caminando a buscar a su hermano.',
    p: ['El Quieto, un enemigo ciego que persigue el ruido', 'Las paredes amortiguan el sonido: caminar, agacharse o correr cambia todo', 'Introducción jugable, «Kilómetro 212»', 'En camino: una demo de 25 a 40 minutos que se puede terminar sin disparar'],
    l: [] },
  { k: 'sigic', n: 'SiGIC', s: 'En producción', t: 'Next.js, PostgreSQL, Flutter, Vercel', c: '#7a2f73',
    d: 'Sistema de Gestión Integral de Colación y Ceremonias. Cubre el ciclo completo de un acto de colación, desde el padrón de graduados hasta la puerta del teatro.',
    p: ['Editor visual del anfiteatro con butacas en tiempo real', 'Autogestión de invitados para cada graduado', 'Acreditación por QR y autorizaciones de portería', 'Proyecto final del Instituto Tecnológico Beltrán'],
    l: [['Abrir SiGIC', 'https://sigic-one.vercel.app']] },
  { k: 'surgis', n: 'SUR GIS', s: 'Cartografía municipal', t: 'React, MapLibre, Tauri, Firebase, Kotlin', c: '#0e6b8a',
    d: 'Plataforma de cartografía para municipios: recorridos de colectivos, obras, desvíos y planos técnicos sobre un mismo mapa. Lanús es el municipio operativo.',
    p: ['Aplicación web, de escritorio para Windows y Android nativa', 'Visor público de los recorridos de Lanús', 'Planos técnicos exportados a PDF'],
    l: [['Conocer SUR GIS', 'https://movilidadgis.juliancancelo.com.ar'], ['Visor de colectivos', 'https://lanusgis.juliancancelo.com.ar/lineas']] },
  { k: 'bitacora', n: 'Bitácora Docente', s: 'En Google Play', t: 'Flutter, Dart, Firebase, Riverpod', c: '#1f7a57',
    d: 'Gestión académica para docentes: instituciones, cursos, estudiantes, asistencias, actividades y calificaciones desde un único lugar.',
    p: ['Publicada en Google Play y con versión web', 'Traslado de estudiantes entre cursos con historial auditable', 'Baja lógica: no se pierde ningún dato'],
    l: [['Google Play', 'https://play.google.com/store/apps/details?id=com.carpetadigital.app'], ['Versión web', 'https://app.bitacoradocente.com.ar']] },
  { k: 'transporte', n: 'Transporte Escolar PBA', s: 'Plataforma web y móvil', t: '.NET 9, HTMX, PostgreSQL, Kotlin, AWS', c: '#b45309',
    d: 'Gestión de habilitaciones de transporte escolar en la provincia de Buenos Aires, según la Resolución 122/2018: del trámite a la credencial verificable.',
    p: ['Flujo completo del expediente, con auditoría inmutable', 'Credencial y verificación pública por QR sin exponer datos personales', 'App Android «Mi Habilitación» para el transportista'],
    l: [['Ver el código', 'https://github.com/julianmcancelo/transporte-escolar-pba']] },
  { k: 'kipi', n: 'Kipi', s: 'Web 3D en tiempo real', t: 'Next.js, Three.js, TypeScript, Tailwind CSS', c: '#c2410c',
    d: 'Modelado 3D paramétrico para impresión FDM. Genera llaveros y tarjetas con cavidades calibradas para etiquetas NFC.',
    p: ['Vectoriza logotipos a partir de una imagen', 'Asigna filamentos para sistemas multicolor', 'Todo se ve en 3D mientras se edita'], l: [] },
  { k: 'gps', n: 'Bitácora GPS', s: 'App de relevamiento', t: 'Flutter, Dart, Drift, SQLite', c: '#a3312a',
    d: 'App Android para relevar recorridos reales de colectivos por GPS. Funciona sin cuentas, sin servidor y sin conexión.',
    p: ['Registra en segundo plano, incluso con la pantalla apagada', 'Detecta las paradas sola', 'Exporta GeoJSON, GPX, KML y CSV'],
    l: [['Ver el código', 'https://github.com/julianmcancelo/BusTrackerGPS']] },
  { k: 'grana', n: 'Grana 3D', s: 'App de gestión', t: 'React Native, Expo, TypeScript, Firebase', c: '#b0305e',
    d: 'Mi emprendimiento de impresión 3D, desde 2020, y la app que hice para llevarlo: ventas, stock, catálogo y eventos.', p: ['Ventas con medios de pago combinados y evento activo', 'Cuatro roles resueltos en las reglas de seguridad de Firestore', 'Sin servidor propio que mantener'], l: [['Ver Grana 3D en Instagram', 'https://www.instagram.com/grana.3d']] },
  { k: 'wallet', n: '@jcancelo/google-wallet', s: 'Librería de código abierto', t: 'TypeScript, Node.js, React', c: '#1a56b8',
    d: 'Librería tipada, con API en español, para crear, firmar y emitir pases de Google Wallet.', p: ['Entradas, credenciales y tarjetas de fidelidad', 'Resuelve la firma JWT RS256', 'Incluye el botón para React'],
    l: [['Ver el código', 'https://github.com/julianmcancelo/google-wallet']] },
  { k: 'aura', n: 'Aura Fitness', s: 'En desarrollo', t: 'Flutter, Dart, Health Connect', c: '#a3324f',
    d: 'Entrenamiento con rutinas, seguimiento de progreso y registro de ayunos.', p: ['Integrada con Health Connect'], l: [] },
];
export const tech = [
  ['Lenguajes', 'TypeScript, JavaScript, Dart, Python, PHP, C#, C++, Kotlin'],
  ['Back-end y datos', 'Node.js, Express, .NET, PostgreSQL, Firebase / Firestore, MongoDB'],
  ['Front-end y móvil', 'React, Next.js, React Native, Expo, Flutter, Riverpod, Zustand, Three.js, Tailwind CSS'],
  ['Juegos y 3D', 'Unreal Engine 5, Blender, Three.js'],
  ['Herramientas y despliegue', 'Git, GitHub, Docker, Vercel, Shorebird, VS Code'],
  ['Seguridad y análisis', 'Kali Linux, Wireshark, Burp Suite'],
];
// Trayectoria: y cuándo, h dónde, r rol, p qué hice, m puntos, v proyectos relacionados, i imagen de fondo
export const career = [
  { y: 'Actualidad', h: 'Municipio de Lanús', r: 'Sistemas para el sector público', p: 'Desarrollo de sistemas para la gestión municipal.', m: ['Credenciales', 'Habilitaciones comerciales', 'Inspecciones municipales'], v: ['surgis'], i: 'surgis' },
  { y: '2026', h: 'Jc Studio', r: 'Estudio propio de videojuegos', p: 'Diseño, código, arte y música de PIPO: Rainbow Rush, publicado gratis en Microsoft Store. Ahora desarrollo Ojo de Sal, un juego de terror ambientado en la Puna.', m: ['Unreal Engine 5 y C++', 'Arte 3D en Blender', 'Publicación en tiendas'], v: ['pipo', 'ojo'], i: 'pipo_noche' },
  { y: '2026', h: 'Instituto Tecnológico Beltrán', r: 'Práctica profesionalizante y proyecto final', p: 'Desarrollo y despliegue en producción de SiGIC, plataforma de gestión de ceremonias de colación.', m: ['Análisis con usuarios reales', 'Web y app móvil', 'Puesta en producción'], v: ['sigic'], i: 'sigic' },
  { y: 'Desde 2020', h: 'Grana 3D', r: 'Emprendimiento propio de impresión 3D', p: 'Diseño, impresión y venta de piezas propias. También programé la app con la que lo gestiono y Kipi, para diseñar llaveros NFC.', m: ['Diseño e impresión 3D', 'Venta directa', 'App propia de ventas y stock'], v: ['grana', 'kipi'], i: 'grana' },
  { y: 'En curso', h: 'Analista Funcional', r: 'Formación', p: 'Relevamiento de requerimientos, documentación técnica y análisis de sistemas.', m: ['Requerimientos', 'Documentación', 'Modelado de procesos'], v: ['bitacora'], i: 'bitacora' },
  { y: 'En curso', h: 'Ciberdefensa', r: 'Formación', p: 'Seguridad ofensiva y defensiva, análisis de redes y evaluación de vulnerabilidades.', m: ['Kali Linux', 'Wireshark', 'Burp Suite'], v: ['wallet'], i: 'wallet' },
];
export const quiz = [
  ['¿En qué motor está hecho PIPO?', ['Unreal Engine 5', 'Unity', 'Godot'], 0, 'Unreal Engine 5, con interfaz y animación en C++.'],
  ['¿Qué resuelve SiGIC?', ['Turnos médicos', 'Ceremonias de colación', 'Venta de entradas'], 1, 'Butacas, invitados y acreditación por QR.'],
  ['¿Qué hace la app Bitácora GPS?', ['Pide taxis', 'Mide el clima', 'Releva recorridos de colectivos'], 2, 'Registra el trayecto aunque la pantalla esté apagada.'],
  ['¿Dónde se puede bajar Bitácora Docente?', ['Google Play', 'Steam', 'Solo por correo'], 0, 'También tiene versión web.'],
  ['¿Qué estudia Jota además de Analista Funcional?', ['Arquitectura', 'Ciberdefensa', 'Gastronomía'], 1, 'Seguridad ofensiva y defensiva.'],
];
export const grana = { desde: 2020, ig: '@grana.3d', link: 'https://www.instagram.com/grana.3d' };
// un filamento por tecnología, en el orden del estante; el segundo nombre es otra forma en que aparece en los proyectos
export const stack = [['TypeScript'], ['JavaScript'], ['Dart'], ['Python'], ['PHP'], ['C#', '.NET 9'], ['C++'], ['Kotlin'], ['Node.js'], ['PostgreSQL'], ['React'], ['Flutter'], ['Next.js'], ['Unreal Engine 5'], ['Firebase']];
