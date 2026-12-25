// Une la página con el bosque: secciones, controles, animalitos, sonido y mini carrera.
import { crearMundo, HORAS, quieto, THREE } from './mundo.js';
import { crearCarrera } from './carrera.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const guardar = (k, v) => { try { localStorage.setItem('pipo-' + k, v); } catch {} }, leer = k => { try { return localStorage.getItem('pipo-' + k); } catch { return null; } };

// ---------- sonido: apagado hasta que la persona lo activa ----------
let audio = null, suena = false; const musica = $('#musica'); musica.volume = .45;
function nota(f, d = .18, tipo = 'sine', v = .16, hasta = f, espera = 0) {
  if (!suena || !audio) return; const t = audio.currentTime + espera, o = audio.createOscillator(), g = audio.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(hasta, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d + .02);
}
let escala = 0;
const SON = {
  estrella: () => { nota([880, 988, 1109, 1319, 1480][escala++ % 5], .22, 'sine', .15); nota(1760, .12, 'sine', .05, 2200, .04); },
  salto: () => nota(330, .2, 'triangle', .16, 720), piso: () => nota(170, .08, 'sine', .14, 90), carril: () => nota(520, .07, 'sine', .07, 640),
  choque: () => { nota(300, .3, 'triangle', .2, 110); nota(200, .2, 'sine', .12, 90, .12); }, risa: () => [0, .09, .18].forEach((e, i) => nota(620 + i * 90, .09, 'triangle', .13, 820 + i * 90, e)),
  logro: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, .28, 'triangle', .14, f, i * .11)),
};
$('#sonido').onclick = async () => {
  suena = !suena; try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); await audio.resume(); suena ? await musica.play() : musica.pause(); } catch { musica.pause(); }
  const t = suena ? 'Apagar sonido' : 'Activar sonido'; $('#sonido span').textContent = t; $('#sonido').setAttribute('aria-label', t); $('#sonido').setAttribute('aria-pressed', suena); if (suena) SON.logro();
};

// ---------- arranque ----------
const jugar = $('#jugar');
let W, K;
try {
  W = await crearMundo($('#escena'), p => jugar.textContent = `Cargando ${Math.round(p * 100)} %`);
  K = crearCarrera(W, evento);
} catch (err) {
  console.error(err); document.body.classList.add('sin3d'); jugar.hidden = true;
  $('#aviso').textContent = 'Este navegador no pudo abrir el bosque en 3D. Probá con otro o con la aceleración gráfica activada. Más abajo hay imágenes del juego.';
}
if (W) iniciar();

function evento(n) {
  if (modo !== 'juego' && !['salto', 'estrella'].includes(n)) return;
  if (modo === 'juego' || visible === 'obst') SON[n]?.();
  if (modo === 'juego') { if (n === 'fin') terminar(); else pintarHud(); }
}
var modo = 'pagina', visible = 'inicio', hora = 2, metaHora = 2;

function iniciar() {
  jugar.disabled = false; jugar.textContent = '¡A correr!';
  const e = K.e; let pausa = false, giro = 0, giroV = 0, vista = 0, vistaY = 0, px = 0, py = 0, gesto = 0, giroPipo = 0;

  // ----- hora del día -----
  const rango = $('#hora'), vars = () => {
    const i = Math.round(hora) % 4; document.documentElement.dataset.hora = HORAS[i];
    $$('.horas button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.hora === i)); rango.setAttribute('aria-valuetext', ['Amanecer', 'Día', 'Atardecer', 'Noche'][i]);
  };
  rango.oninput = () => { hora = metaHora = +rango.value; vars(); };
  $$('.horas button').forEach(b => b.onclick = () => { const d = ((+b.dataset.hora - hora + 6) % 4) - 2; metaHora = hora + d; });
  vars();

  // ----- obstáculos -----
  const CONSEJO = { log: 'El tronco es bajito: se salta o se esquiva.', puddle: 'El charco está a ras del suelo: se salta o se esquiva.', rock: 'La roca es más alta que el salto: hay que cambiar de carril.' };
  $$('[data-obst]').forEach(b => b.onclick = () => { $$('[data-obst]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#consejo').textContent = CONSEJO[b.dataset.obst]; K.demostrar(b.dataset.obst); });

  // ----- gestos de Pipo -----
  const DURA = { Celebrate: 2, Jump: .7, Run: 2.6, Stumble: 1.6 };
  const hacer = n => { if (n === 'Jump') { if (!e.aire) K.saltar(); gesto = .75; } else { W.animar(n, .15); gesto = DURA[n]; } if (n === 'Celebrate') { SON.logro(); W.chispas(0, 1.3, 0, 40, ['FF83B5', 'FFC935', '68CFF5', '76C95C', 'AD96EF'], 3, 1.3, 1.4); } if (n === 'Stumble') SON.choque(); if (n === 'Jump') SON.salto(); };
  $$('[data-gesto]').forEach(b => b.onclick = () => hacer(b.dataset.gesto));

  // ----- animalitos -----
  const BICHOS = [['Bunny_01', 'Conejo', 3.95, 0, -4.4, 1.25, .5], ['Snail_01', 'Caracol', -3.7, .02, -2.6, 1.7, .3], ['Ladybug_01', 'Vaquita', 3.3, .02, -1.5, 1.7, .25], ['Bird_01', 'Pajarito', -4.3, .66, -6.2, 1.25, .4], ['Duck_01', 'Pato', 3.1, .02, -9.5, 1.6, .5], ['Butterfly_01', 'Mariposa', -2.2, 1.5, -4.2, 2.2, .35]];
  const claro = new THREE.Group(); W.escena.add(claro); const vistos = new Set();
  const animales = BICHOS.map(([n, nombre, x, y, z, s, r]) => { const o = W.suelto(n); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = Math.atan2(-x, 5 - z); claro.add(o); return { o, nombre, y, r, t: 9 }; });
  { const tronco = W.suelto('Stump_01'); tronco.position.set(-4.3, 0, -6.2); tronco.scale.setScalar(1.25); claro.add(tronco); const agua = W.suelto('Obs_Puddle'); agua.position.set(2.9, .01, -9.4); agua.scale.setScalar(1.5); claro.add(agua); }
  const lista = () => { $('#lista').innerHTML = animales.map(a => `<li${vistos.has(a) ? ' class="si"' : ''}><img src="/pipo/arte/b_${a.nombre.toLowerCase()}.webp" alt="${vistos.has(a) ? a.nombre : 'Animalito sin encontrar'}"></li>`).join(''); $('#cuenta').textContent = `${vistos.size} de 6`; }; lista();
  const cartelito = $('#nombre'); let quien = null, cuanto = 0;
  const rayo = new THREE.Raycaster(), esfera = new THREE.Sphere(), p2 = new THREE.Vector2(), c3 = new THREE.Vector3();
  const toca = (x, y, z, r) => rayo.ray.intersectsSphere(esfera.set(c3.set(x, y, z), r));
  function tocar(cx, cy) {
    p2.set(cx / innerWidth * 2 - 1, 1 - cy / innerHeight * 2); W.camara.updateMatrixWorld(); rayo.setFromCamera(p2, W.camara);
    if (visible === 'bosque') {
      const a = animales.filter(a => toca(a.o.position.x, a.o.position.y + a.r * .6, a.o.position.z, a.r * 1.15)).sort((a, b) => b.o.position.z - a.o.position.z)[0];
      if (a) { a.t = 0; quien = a; cuanto = 1.8; cartelito.textContent = a.nombre; W.chispas(a.o.position.x, a.y + .4, a.o.position.z, 14, ['FFE27A', 'FF83B5', 'FFFFFF'], 2, .7); const nuevo = !vistos.has(a); vistos.add(a); lista(); if (nuevo && vistos.size === 6) { hacer('Celebrate'); $('#cuenta').textContent = '¡Los seis!'; } else SON.estrella(); return; }
    }
    if (toca(e.x, e.y + .62, 0, .62)) { SON.risa(); hacer(['Celebrate', 'Jump', 'Celebrate', 'Stumble'][Math.floor(Math.random() * 4)]); }
  }

  // ----- arrastrar y tocar en las secciones -----
  let ap = null;
  $$('.ventana').forEach(s => {
    s.addEventListener('pointerdown', ev => { if (ev.target.closest('.panel,button,a')) return; ap = { x: ev.clientX, y: ev.clientY, mx: 0, id: ev.pointerId }; });
  });
  addEventListener('pointermove', ev => { px = ev.clientX / innerWidth * 2 - 1; py = ev.clientY / innerHeight * 2 - 1; if (!ap || ev.pointerId !== ap.id || modo === 'juego') return; const d = ev.clientX - ap.x; ap.x = ev.clientX; ap.mx += Math.abs(d) + Math.abs(ev.movementY || 0) * .5; if (visible === 'pipo') { giroPipo += d * .011; giroV = d * .011; } if (visible === 'bosque') vista = Math.max(-.75, Math.min(.75, vista + d * .003)); });
  addEventListener('pointerup', ev => { if (ap && ap.mx < 9 && modo !== 'juego') tocar(ev.clientX, ev.clientY); ap = null; }); addEventListener('pointercancel', () => ap = null);

  // ----- qué sección se ve -----
  const secciones = $$('.ventana'); let hayVentana = true;
  function mirar() {
    let mejor = 0, cual = null;
    for (const s of secciones) { const r = s.getBoundingClientRect(), v = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); if (v > mejor) { mejor = v; cual = s.dataset.modo; } }
    hayVentana = mejor > 4; if (!cual || cual === visible || modo === 'juego') return;
    visible = cual; entrar();
  }
  function entrar() {
    gesto = 0; giroPipo = 0; vista = 0; K.soltar();
    if (visible === 'obst') { K.demostrar($('[data-obst][aria-pressed=true]').dataset.obst); W.animar('Run', .2, 1.1); }
    if (visible === 'pipo' || visible === 'bosque') { // frenar en un claro, nunca sobre el puente
      let d = Math.ceil((e.dist + 3 - 2) / 20) * 20 + 2; if (Math.floor(d / 20) % 4 === 3) d += 20; meta = d;
    }
  }
  let meta = 0;
  addEventListener('scroll', mirar, { passive: true }); addEventListener('resize', mirar);

  // ----- mini carrera -----
  const hud = $('#hud'), cartel = $('#cartel'), CORAZON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.500 2.500 12 2.500 8.500a4.800 4.800 0 0 1 9.500-1.500 4.800 4.800 0 0 1 9.500 1.500c0 3.500-2.500 7-9.500 12z"/></svg>';
  let vPrev = -1; window.pintarHudCarrera = pintar;
  function pintar() { $('#estrellas').textContent = e.puntos; if (vPrev !== e.vidas) { vPrev = e.vidas; $('#vidas').innerHTML = [0, 1, 2].map(i => i < e.vidas ? CORAZON : CORAZON.replace('<svg', '<svg class="no"')).join(''); $('#vidas').setAttribute('aria-label', `Intentos: ${e.vidas}`); } }
  const tactil = matchMedia('(pointer:coarse)').matches;
  function arrancar() {
    modo = 'juego'; pausa = false; gesto = 0; giroPipo = 0; document.body.classList.add('jugando'); hud.hidden = false; cartel.hidden = true; vPrev = -1; K.empezar(); pintar();
    const a = $('#ayuda'); a.textContent = tactil ? 'Deslizá a los costados para esquivar. Tocá para saltar.' : 'Flechas o A y D para esquivar. Espacio para saltar.'; a.style.opacity = 1; setTimeout(() => a.style.opacity = 0, 4200); jugar.blur();
  }
  const mostrar = (t, x, b) => { $('#ct').textContent = t; $('#cx').textContent = x; $('#otra').textContent = b; cartel.hidden = false; $('#otra').focus({ preventScroll: true }); };
  const pausar = () => { if (modo !== 'juego' || e.fin || pausa) return; pausa = true; mostrar('Pausa', 'Pipo recupera el aire.', 'Seguir'); };
  window.terminarCarrera = () => {
    if (modo !== 'juego') return;
    const m = Math.floor(e.corridos), total = m + e.puntos * 10, antes = +leer('record') || 0, nuevo = total > antes; if (nuevo) { guardar('record', total); W.chispas(e.x, 1.6, 0, 60, ['FF83B5', 'FFC935', '68CFF5', '76C95C', 'AD96EF'], 3.6, 1.6, 1.5); SON.logro(); }
    W.animar(nuevo ? 'Celebrate' : 'Idle', .3); mostrar(nuevo ? `¡Récord! ${total} puntos` : `${total} puntos`, `Corriste ${m} metros y juntaste ${e.puntos} ${e.puntos === 1 ? 'estrella' : 'estrellas'}.${nuevo ? '' : ` Tu récord es ${antes}.`}`, 'Otra vez');
  };
  jugar.onclick = arrancar; $('#jugar2').hidden = false; $('#jugar2').onclick = () => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); document.documentElement.style.scrollBehavior = ''; visible = 'inicio'; entrar(); arrancar(); }; $('#pausa').onclick = pausar;
  $('#otra').onclick = () => { if (pausa) { pausa = false; cartel.hidden = true; } else arrancar(); };
  $('#salir').onclick = () => { modo = 'pagina'; pausa = false; hud.hidden = cartel.hidden = true; document.body.classList.remove('jugando'); visible = ''; mirar(); jugar.focus({ preventScroll: true }); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pausar(); musica.pause(); } else if (suena) musica.play().catch(() => {}); }); addEventListener('blur', pausar);
  addEventListener('keydown', ev => {
    if (modo !== 'juego') return; const k = ev.key.toLowerCase();
    if (ev.target.closest?.('#cartel') && (k === ' ' || k === 'enter')) return; if (k === 'escape') { if (pausa) $('#otra').click(); else pausar(); return; }
    if (pausa || !cartel.hidden) return;
    const h = { arrowleft: () => K.mover(-1), a: () => K.mover(-1), arrowright: () => K.mover(1), d: () => K.mover(1), ' ': K.saltar, arrowup: K.saltar, w: K.saltar }[k];
    if (h) { ev.preventDefault(); if (!ev.repeat) h(); }
  });
  // Táctil: responde apenas el dedo se mueve, sin esperar a que se levante.
  let dedo = null;
  addEventListener('touchmove', ev => { if (modo === 'juego') ev.preventDefault(); }, { passive: false });
  addEventListener('pointerdown', ev => { if (modo === 'juego' && !pausa && cartel.hidden && !ev.target.closest('button')) dedo = { x: ev.clientX, y: ev.clientY, h: false }; });
  addEventListener('pointermove', ev => { if (!dedo || dedo.h || modo !== 'juego') return; const dx = ev.clientX - dedo.x, dy = ev.clientY - dedo.y; if (Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(dy)) { K.mover(Math.sign(dx)); dedo.h = true; } else if (dy < -26) { K.saltar(); dedo.h = true; } });
  addEventListener('pointerup', () => { if (dedo && !dedo.h && modo === 'juego') K.saltar(); dedo = null; });

  // ----- menú: se esconde al bajar y vuelve al subir, así nunca tapa lo que se lee -----
  let yPrev = scrollY; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - yPrev) < 6) return; $('#barra').classList.toggle('oculta', y > yPrev && y > 90); yPrev = y; }, { passive: true });

  // ----- encuadres -----
  // En pantallas altas, el lugar libre depende de cuánto ocupa el panel: se mide y se acomoda la cámara.
  const zona = { a: .1, b: .6 };
  function medirZona() {
    const s = document.querySelector(`[data-modo=${visible}]`); if (!s) return; const b = s.getBoundingClientRect(), p = s.querySelector('.panel').getBoundingClientRect(), logo = s.querySelector('h1');
    zona.a = (logo ? logo.getBoundingClientRect().bottom - b.top : 62) / innerHeight; zona.b = (p.top - b.top) / innerHeight;
  }
  // Distancia para que algo de `alto` metros llene el lugar libre, sin pasarse del ancho.
  const lejos = (alto, fov, lleno = .92) => { const t = 2 * Math.tan(fov * Math.PI / 360); return Math.max(alto / (Math.max(.12, zona.b - zona.a) * lleno * t), alto * .92 / (t * innerWidth / innerHeight)); };
  const centro = () => .5 - (zona.a + zona.b) / 2;
  const tomas = {
    inicio: (a, T) => a ? (d => ({ pos: [-d * .09, .85, -d], mira: [0, .62, 0], fov: 38, dy: centro() }))(lejos(1.26, 38)) : { pos: [-1.1 + px * .3 + Math.sin(T * .25) * .15, 1.0 - py * .1, -3.9], mira: [0, .82, 0], fov: 38, dx: -.2, dy: .03 },
    obst: a => a ? { pos: [-2.3, 2.7, 5.6], mira: [.5, .5, -2], fov: 46, dy: centro() + .02 } : { pos: [-2.5, 2.3, 4.3], mira: [.4, .6, -1.8], fov: 44, dx: -.17 },
    pipo: a => ({ pos: [0, .9, a ? -lejos(1.26, 32) : -3.1], mira: [0, .62, 0], fov: 32, dx: a ? 0 : -.17, dy: a ? centro() : 0 }),
    bosque: a => ({ pos: [0, 2, a ? 6 : 5], mira: [0, .8, -4], fov: a ? 50 : 46, dx: a ? 0 : -.17, dy: a ? centro() + .1 : 0 }),
    juego: a => ({ pos: [e.x * .55, 2.75 + e.y * .15, a ? 5.6 : 4.6], mira: [e.x * .62, a ? .9 : 1.15, -3], fov: a ? 56 : 46, rapidez: 5 }),
  };
  let antes = performance.now(), tiempo = 0, mx = 0, my = 0, atrasV = 6;
  function avanzar(dt) {
    tiempo += dt; const alto = innerWidth < 861 && innerHeight > innerWidth * .9, m = modo === 'juego' ? 'juego' : visible; if (alto && modo !== 'juego') medirZona();
    if (modo === 'juego') { if (!e.fin) metaHora = hora = hora + dt * .022; } else if (Math.abs(metaHora - hora) > .001) hora += (metaHora - hora) * Math.min(1, dt * 2.6); else if (metaHora !== hora) hora = metaHora;
    if (hora >= 4) { hora -= 4; metaHora -= 4; } if (hora < 0) { hora += 4; metaHora += 4; }
    if (document.activeElement !== rango || modo === 'juego' || metaHora !== hora) rango.value = hora; const i = HORAS[Math.round(hora) % 4]; if (document.documentElement.dataset.hora !== i) vars();
    W.ponerHora(hora);
    // Andar de Pipo fuera de la carrera
    const parado = m === 'pipo' || m === 'bosque' || (quieto && m === 'inicio');
    let v = m === 'inicio' && !quieto ? 5.2 : 0; if ((m === 'pipo' || m === 'bosque') && meta > e.dist) v = Math.min(14, (meta - e.dist) * 2.2 + .15);
    if (parado && meta > 0 && e.dist > meta - .03) { e.vel = 0; }
    gesto = Math.max(0, gesto - dt);
    if (modo !== 'juego' && !e.aire && !gesto) { if (e.vel > .8) W.animar('Run', .2, Math.min(1.5, .75 + e.vel * .055)); else W.animar('Idle', .25); }
    K.paso(dt, v);
    claro.visible = m === 'bosque'; if (claro.visible) claro.position.z = -(meta - e.dist);
    animales.forEach((a, k) => { a.t += dt; const s = a.t < 1.2 ? Math.abs(Math.sin(a.t * 7.8)) * .35 * (1.2 - a.t) : 0, r = quieto ? 0 : Math.sin(tiempo * 2 + k * 1.7) * .03; a.o.position.y = a.y + s + (k === 5 ? Math.sin(tiempo * 1.6) * .25 : 0); a.o.rotation.z = r; if (k === 5) { a.o.position.x = -2.2 + Math.sin(tiempo * .7) * .7; a.o.scale.x = 2.2 * (.55 + .45 * Math.abs(Math.sin(tiempo * 11))); } });
    if (!ap) { giroPipo += giroV; giroV *= Math.exp(-dt * 4); } W.pipo.rotation.y += ((m === 'pipo' ? giroPipo : m === 'bosque' ? Math.PI : modo === 'juego' && !e.fin ? (e.x - e.carril * 2) * .22 : e.fin && !cartel.hidden ? Math.PI : 0) - W.pipo.rotation.y) * Math.min(1, dt * 10);
    const t = tomas[m](alto, tiempo); if (m === 'bosque') { t.mira = [-Math.sin(vista) * 9, .8, 5 - Math.cos(vista) * 9]; t.rapidez = 6; }
    W.encuadrar(t, dt);
    // La cabeza sigue al puntero cuando se le ve la cara
    const cara = !tactil && (m === 'inicio' || m === 'pipo') && !gesto; mx += ((cara ? -px * .45 : 0) - mx) * Math.min(1, dt * 6); my += ((cara ? -py * .22 : 0) - my) * Math.min(1, dt * 6);
    const frente = W.camara.position.z < 0; atrasV = frente ? 5 : 2;
    W.actualizar(dt, { dist: e.dist, atras: atrasV, miradaX: Math.abs(mx) > .003 ? mx : 0, miradaY: Math.abs(my) > .003 ? my : 0 });
    if (modo === 'juego') $('#metros').textContent = Math.floor(e.corridos) + ' m';
    cuanto -= dt; cartelito.hidden = !(cuanto > 0 && m === 'bosque'); if (!cartelito.hidden) { c3.copy(quien.o.position).setY(quien.y + quien.r * 2.1 + .25).project(W.camara); cartelito.style.transform = `translate(${(c3.x + 1) / 2 * innerWidth}px,${(1 - c3.y) / 2 * innerHeight}px) translate(-50%,-100%)`; }
  }
  function cuadro(ahora) {
    requestAnimationFrame(cuadro); const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora;
    if (window.__manual || pausa || (!hayVentana && modo !== 'juego')) return;
    avanzar(dt); W.dibujar();
  }
  window.pipoPrueba = { W, K, e, avanzar, tocar, animales, ver: () => ({ modo, visible, hora }) };
  mirar(); entrar(); requestAnimationFrame(cuadro);
}
function pintarHud() { window.pintarHudCarrera(); }
function terminar() { window.terminarCarrera(); }
