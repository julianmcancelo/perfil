// Une la página con el bosque: secciones, controles, animalitos, sonido y mini carrera.
import { crearMundo, HORAS, quieto, THREE } from './mundo.js?v=5fc2b202';
import { crearCarrera } from './carrera.js?v=5fc2b202';
import { PRENDAS, LUGARES } from './ropero.js?v=5fc2b202';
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
  hongo: i => nota([262, 330, 392, 523, 659][i], .5, 'triangle', .2),
  logro: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, .28, 'triangle', .14, f, i * .11)),
};
const alternarSonido = $('#sonido').onclick = async () => {
  suena = !suena; try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); await audio.resume(); suena ? await musica.play() : musica.pause(); } catch { musica.pause(); }
  const t = suena ? 'Apagar sonido' : 'Activar sonido'; $('#sonido span').textContent = t; $('#sonido').setAttribute('aria-label', t); $('#sonido').setAttribute('aria-pressed', suena); $('#oir').hidden = suena; if (suena) SON.logro();
};
$('#oir').onclick = alternarSonido;

// ---------- los siete colores: cada parte del bosque devuelve uno ----------
const NOMBRES = ['rojo', 'naranja', 'amarillo', 'verde', 'celeste', 'azul', 'violeta'];
const ganados = new Set((leer('colores') || '').split(',').filter(Boolean).map(Number).filter(i => NOMBRES[i])); let relojLogro = 0;
function pintarColores() {
  $$('[data-color]').forEach(x => x.classList.toggle('si', ganados.has(+x.dataset.color)));
  $('#cuantos').textContent = `${ganados.size} de 7`; $('#colores').setAttribute('aria-label', `Colores del arcoíris: ${ganados.size} de 7`);
  if (ganados.size === 7) { $('#faltan h2').textContent = '¡El arcoíris está completo!'; $('#faltan p').textContent = 'Gracias por ayudar a Pipo.'; $('#cierre').textContent = 'Gracias a vos, el arcoíris brilla hasta de noche.'; }
}
function ganar(i) {
  if (ganados.has(i)) return; ganados.add(i); guardar('colores', [...ganados]); pintarColores();
  $('#barra').classList.remove('oculta'); const l = $('#logro'); l.textContent = ganados.size === 7 ? '¡Arcoíris completo!' : `¡Volvió el ${NOMBRES[i]}!`; l.style.setProperty('--k', getComputedStyle($(`#faltan li[data-color="${i}"]`)).getPropertyValue('--k')); l.classList.add('ve'); clearTimeout(relojLogro); relojLogro = setTimeout(() => l.classList.remove('ve'), 2600);
  SON.logro(); if (ganados.size === 7) window.fiesta?.();
}
pintarColores();
const abrirColores = si => { if (si) $('#logro').classList.remove('ve'); $('#faltan').hidden = !si; $('#colores').setAttribute('aria-expanded', si); };
$('#colores').onclick = () => abrirColores($('#faltan').hidden);
$('#faltan').onclick = ev => { if (ev.target.closest('a')) abrirColores(false); };
addEventListener('pointerdown', ev => { if (!ev.target.closest('#barra')) abrirColores(false); });
addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('#faltan').hidden) { abrirColores(false); $('#colores').focus(); } });

// ---------- lo que funciona sin esperar al bosque ----------
// La compu: cuatro partidas grabadas que pasan solas; los botones cambian el momento del día.
{
  const videos = $$('#pantalla video'), botones = $$('[data-foto]'), frenar = $('#frenar'), seccion = $('#descarga'), equipo = $('#equipo'), muneco = $('#muneco');
  const sinMovimiento = matchMedia('(prefers-reduced-motion:reduce)').matches; let cual = 0, corre = !sinMovimiento, cerca = false;
  const seguir = () => { videos.forEach((v, i) => { if (i === cual && corre && cerca) v.play().catch(() => {}); else v.pause(); }); frenar.classList.toggle('quieto', !corre); frenar.setAttribute('aria-label', corre ? 'Pausar el video' : 'Seguir el video'); };
  const poner = i => { cual = i; videos.forEach((v, k) => v.classList.toggle('ve', k === i)); try { videos[i].currentTime = 0; } catch {} botones.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.style.setProperty('--p', 0); }); seccion.dataset.momento = ['atardecer', 'noche', 'amanecer', 'dia'][i]; videos[(i + 1) % 4].preload = 'auto'; seguir(); };
  botones.forEach((b, i) => b.onclick = () => { corre = true; poner(i); });
  videos.forEach((v, i) => { v.onended = () => { if (i === cual) poner((i + 1) % 4); }; v.ontimeupdate = () => { if (i === cual && v.duration) botones[i].style.setProperty('--p', v.currentTime / v.duration); }; });
  frenar.onclick = () => { corre = !corre; seguir(); }; $('#pantalla').onclick = ev => { if (!ev.target.closest('button')) frenar.click(); };
  const p = $('#pantalla'); if (!p.requestFullscreen) $('#grande').hidden = true; else $('#grande').onclick = () => document.fullscreenElement ? document.exitFullscreen() : p.requestFullscreen().catch(() => {});
  // Pipo mira la pantalla y, si lo tocan o cambia el momento, festeja. Son dos tiras de 30 cuadros.
  let festeja = false, t0 = 0, antes = -1; const festejar = () => { if (!festeja) { festeja = true; t0 = performance.now(); } };
  muneco.onclick = () => { SON.risa(); festejar(); }; botones.forEach(b => b.addEventListener('click', festejar));
  const cuadro = t => { if (!cerca) return; requestAnimationFrame(cuadro); if (sinMovimiento && !festeja) return; let n = festeja ? Math.floor((t - t0) / 66) : Math.floor(t / 100) % 30; if (festeja && n >= 30) { festeja = false; n = 0; } n = Math.max(0, n) + (festeja ? 30 : 0); if (n === antes) return; antes = n; muneco.style.backgroundPosition = `${(n % 10) / 9 * 100}% ${Math.floor(n / 10) / 5 * 100}%`; };
  new IntersectionObserver(l => { const si = l[0].isIntersecting; if (si === cerca) return; cerca = si; if (si) { equipo.classList.add('ya'); requestAnimationFrame(cuadro); } seguir(); }, { threshold: .15 }).observe(equipo);
}
// La ruleta de los mundos que vienen. Las porciones van así, desde arriba y hacia la derecha: bosque, playa, Navidad, y otra vez.
{
  const MUNDOS = {
    bosque: ['Bosque Arcoíris', 'El bosque de siempre, con sus hongos y sus animalitos.'],
    playa: ['Playa del Sol', 'Una pasarela sobre la arena, palmeras, veleros y delfines.'],
    navidad: ['Villa Navidad', 'Nieve, pinos con luces y una casita de jengibre.'],
  }, VISTAS = {
    bosque: ['/pipo/arte/juego_atardecer.webp', 'Pipo corre por el bosque al atardecer'],
    playa_dia: ['/pipo/arte/mundo_playa_dia.webp', 'Pipo corre de día por una pasarela de madera junto al mar'], playa_tarde: ['/pipo/arte/mundo_playa_tarde.webp', 'Pipo junta estrellas en la playa al atardecer'],
    navidad_noche: ['/pipo/arte/mundo_navidad_noche.webp', 'Pipo corre de noche entre pinos nevados y luces'], navidad_dia: ['/pipo/arte/mundo_navidad_dia.webp', 'Pipo corre de día por un camino con nieve y bastones de caramelo'],
  };
  const seccion = $('#proximamente'), rueda = $('#ruleta .rueda'), girar = $('#girar'), foto = $('#paisaje'), botones = $$('[data-paisaje]'), sinMovimiento = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let mundo = 'playa', giro = -60, pedido = 0;
  const mirar = v => {
    const n = ++pedido, src = VISTAS[v][0], i = new Image(); mundo = v.split('_')[0]; seccion.dataset.mundo = mundo;
    botones.forEach(b => b.setAttribute('aria-pressed', b.dataset.paisaje === v)); $('#mundo').textContent = MUNDOS[mundo][0]; $('#contado').textContent = MUNDOS[mundo][1];
    foto.classList.add('cambia'); i.src = src; i.decode().catch(() => {}).then(() => { if (n !== pedido) return; foto.src = src; foto.alt = VISTAS[v][1]; foto.classList.remove('cambia'); });
  };
  botones.forEach(b => b.onclick = () => { if (girar.disabled) return; SON.carril(); mirar(b.dataset.paisaje); });
  girar.onclick = () => { // primero se sortea y después la rueda va hasta ahí; siempre a un mundo distinto del que se ve
    const nombres = Object.keys(MUNDOS), otros = nombres.filter(m => m !== mundo), sale = otros[Math.floor(Math.random() * otros.length)], ir = -60 * nombres.indexOf(sale) - 180 * Math.floor(Math.random() * 2) + Math.random() * 36 - 18;
    giro += 360 * 4 + (((ir - giro) % 360) + 360) % 360; girar.disabled = true; rueda.style.setProperty('--giro', giro + 'deg');
    const listo = () => { girar.disabled = false; girar.textContent = 'Girar otra vez'; SON.logro(); mirar(sale === 'playa' ? 'playa_dia' : sale === 'navidad' ? 'navidad_noche' : 'bosque'); };
    if (sinMovimiento) listo(); else { [0, 110, 230, 370, 540, 750, 1020, 1370, 1850, 2450].forEach(t => setTimeout(SON.carril, t)); setTimeout(listo, 3050); }
  };
}
{ const d = $('#dormilon'), DICE = ['¿Un ratito más?', '¡Ja, ja!', 'Ya casi me duermo…', '¡Buenas noches!']; let n = 0; d.onclick = () => { SON.risa(); d.classList.remove('salta'); void d.offsetWidth; d.classList.add('salta'); $('#cierre').textContent = `«${DICE[n++ % 4]}»`; }; }

// ---------- arranque: la portada ya se ve; el bosque se carga detrás ----------
const jugar = $('#jugar'), controles = $$('.ventana button, .ventana input'); controles.forEach(b => b.disabled = true);
let W, K;
try {
  W = await crearMundo($('#escena'), p => $('#carga').textContent = `Preparando el bosque… ${Math.round(p * 100)} %`, ganados);
  K = crearCarrera(W, evento);
} catch (err) {
  console.error(err); document.body.classList.add('sin3d'); $('#muestra').hidden = true; $('#inicio .jugar').href = '#descarga'; $('#inicio .jugar').textContent = 'Ver el juego'; $('#inicio .grande').textContent = 'Pipo corre, salta y junta estrellas por el Bosque Arcoíris.'; $('footer .jugar').textContent = 'Volver arriba';
  $('#aviso').textContent = 'Este navegador no pudo abrir el bosque en 3D. Probá con otro o con la aceleración gráfica activada. Más abajo hay imágenes del juego.';
}
$('#carga').hidden = true;
if (W) iniciar();

function evento(n) {
  if (modo !== 'juego' && !['salto', 'estrella', 'carril'].includes(n)) return;
  if (modo === 'juego' || visible === 'obst' || visible === 'niveles') SON[n]?.();
  if (modo === 'juego') { if (n === 'fin') terminar(); else pintarHud(); }
}
var modo = 'pagina', visible = 'inicio', hora = 2, metaHora = 2;

function iniciar() {
  jugar.disabled = false; controles.forEach(b => b.disabled = false); document.body.classList.add('listo');
  const e = K.e; let pausa = false, giro = 0, giroV = 0, vista = 0, vistaY = 0, px = 0, py = 0, gesto = 0, giroPipo = 0;

  // ----- hora del día -----
  const rango = $('#hora'), vars = () => {
    const i = Math.round(hora) % 4; document.documentElement.dataset.hora = HORAS[i];
    $$('.horas [data-hora]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.hora === i)); rango.setAttribute('aria-valuetext', ['Amanecer', 'Día', 'Atardecer', 'Noche'][i]);
  };
  const anochecer = h => { if (Math.round(h) % 4 === 3) ganar(2); };
  rango.oninput = () => { hora = metaHora = +rango.value; vars(); anochecer(hora); };
  $$('.horas [data-hora]').forEach(b => b.onclick = () => { const d = ((+b.dataset.hora - hora + 6) % 4) - 2; metaHora = hora + d; anochecer(+b.dataset.hora); });
  vars();

  // ----- obstáculos -----
  const CONSEJO = { log: 'El tronco es bajito: se salta o se esquiva.', puddle: 'El charco está a ras del suelo: se salta o se esquiva.', rock: 'La roca es más alta que el salto: hay que cambiar de carril.' };
  const vioObst = new Set(['log']), vioNivel = new Set();
  $$('[data-obst]').forEach(b => b.onclick = () => { $$('[data-obst]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#consejo').textContent = CONSEJO[b.dataset.obst]; K.demostrar(b.dataset.obst); if (vioObst.add(b.dataset.obst).size === 3) ganar(5); });

  // ----- niveles -----
  const CORAZON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.500 2.500 12 2.500 8.500a4.800 4.800 0 0 1 9.500-1.500 4.800 4.800 0 0 1 9.500 1.500c0 3.500-2.500 7-9.500 12z"/></svg>';
  const NIVEL = [[5, 3, 'Tres corazones', 'Despacito, para los que recién empiezan.'], [7.4, 1, 'Un corazón', 'Acelera de a poco y hay una ayuda.'], [11.5, 0, 'Sin corazones', 'Muy rápido, para los grandes que se animen.']];
  let nivel = 1; const ponerNivel = i => { nivel = i; const n = NIVEL[i]; $$('[data-nivel]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.nivel === i)); $('#corazones').innerHTML = CORAZON.repeat(n[1]) + `<b>${n[2]}</b>`; $('#nivel').textContent = n[3]; };
  ponerNivel(1); $$('[data-nivel]').forEach(b => b.onclick = () => { ponerNivel(+b.dataset.nivel); K.demostrar('mezcla', NIVEL[nivel][0]); if (vioNivel.add(nivel).size === 3) ganar(6); });

  // ----- gestos de Pipo -----
  const DURA = { Celebrate: 2, Jump: .7, Run: 2.6, Stumble: 1.6 };
  const hacer = n => { if (n === 'Cosquillas') { ganar(1); SON.risa(); decir('¡Ja, ja! ¡Cosquillas!'); n = 'Celebrate'; } if (n === 'Jump') { if (!e.aire) K.saltar(); gesto = .75; } else { W.animar(n, .15); gesto = DURA[n]; } if (n === 'Celebrate') { SON.logro(); W.chispas(0, 1.3, 0, 40, ['FF83B5', 'FFC935', '68CFF5', '76C95C', 'AD96EF'], 3, 1.3, 1.4); } if (n === 'Stumble') SON.choque(); if (n === 'Jump') SON.salto(); };
  $$('[data-gesto]').forEach(b => b.onclick = () => hacer(b.dataset.gesto));

  // ----- personajes: el elegido sigue por toda la página, también en la mini carrera -----
  const ELENCO = {
    pipo: ['Pipo', 'Imán Arcoíris', 'Las estrellas que pasan cerca vuelan hacia él.', 'Su imán llega en la próxima actualización.'],
    dragoncito: ['Dragoncito', 'Planeo con Alas', 'Abre las alas al caer y baja despacito.', 'Ya está en el juego, al juntar 500 estrellas. Su planeo y esta cara nueva llegan en la próxima actualización.'],
    argon: ['Argón', 'Doble Salto Felino', 'Da otro salto en el aire, con pirueta y todo.', 'Llega en la próxima actualización, al juntar 4.000 estrellas.'],
  };
  let quienes = 'pipo', lejosDe = 0, espera = 0; const nombre = () => ELENCO[quienes][0];
  const contar = n => { const c = ELENCO[n]; $('#poder').innerHTML = `<b>${c[1]}</b>`; $('#poder').append(c[2]); $('#llega').textContent = c[3]; $$('[data-quien]').forEach(b => b.setAttribute('aria-pressed', b.dataset.quien === n)); };
  const lucirse = () => { if (e.aire) return; gesto = 2.6; lejosDe = 1; setTimeout(() => { if (visible === 'amigos' && !e.aire) K.lucirse(); }, quieto ? 0 : 420); }; // primero se aleja la cámara
  $$('[data-quien]').forEach(b => b.onclick = async () => {
    const n = b.dataset.quien; contar(n); b.classList.add('baja'); clearTimeout(espera);
    try { if (!await W.personaje(n)) return; } catch { contar(quienes); decir('No pude llamarlo. Probá otra vez.'); return; } finally { b.classList.remove('baja'); }
    const nuevo = quienes !== n; quienes = n; e.poder = n; giroPipo = 0; K.soltar(); pintarRopero();
    if (nuevo) { W.chispas(e.x, .7, 0, 34, ['FFE27A', 'FF83B5', '9BE07F', '7FD4FA'], 2.8, .8, 1.3); decir(`¡Hola! Soy ${nombre()}.`); SON.logro(); }
    espera = setTimeout(() => { if (visible === 'amigos') lucirse(); }, nuevo ? 900 : 0);
  });
  $('#lucir').onclick = lucirse; contar('pipo');

  // ----- ropero -----
  const lleva = {}; let solapa = 'cabeza'; const cajon = $('#prendas'), etiqueta = $('#prenda'), claveDe = t => t.toLowerCase();
  $('#solapas').innerHTML = LUGARES.map(t => `<button data-lugar="${claveDe(t)}">${t}</button>`).join('');
  const GIRO = { espalda: 2.5, estela: 1.15 }; // lo de atrás se muestra de atrás
  function pintarRopero() {
    $$('[data-lugar]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.lugar === solapa); b.classList.toggle('lleva', !!lleva[b.dataset.lugar]); });
    if (cajon.dataset.de !== solapa) { cajon.dataset.de = solapa; cajon.scrollLeft = 0; cajon.innerHTML = PRENDAS.filter(p => p.lugar === solapa).map(p => `<button data-prenda="${p.i}" aria-label="${p.nombre}" style="--x:${p.i % 8};--y:${Math.floor(p.i / 8)}"></button>`).join(''); }
    $$('[data-prenda]').forEach(b => { b.setAttribute('aria-pressed', lleva[solapa]?.i === +b.dataset.prenda); });
    const p = lleva[solapa]; etiqueta.innerHTML = ''; if (p) { const b = document.createElement('b'); b.textContent = p.nombre; etiqueta.append(b, ` ${p.cuesta} estrellas en el juego`); } else etiqueta.textContent = 'Tocá una prenda para probarla.';
    $('#sacar').disabled = !Object.values(lleva).some(Boolean);
  }
  async function poner(lugar, p) {
    const antes = lleva[lugar]; lleva[lugar] = p; pintarRopero();
    try { await W.vestir(lugar, p); return true; } catch { if (lleva[lugar] === p) { lleva[lugar] = antes; pintarRopero(); decir('No pude traer esa prenda. Probá otra vez.'); } return false; }
  }
  const brillar = () => { SON.estrella(); W.chispas(e.x, .75, -.1, 18, ['FFE27A', 'FFC935', 'FFFFFF', 'FF83B5'], 2, .6, 1.1); };
  $('#solapas').onclick = ev => { const b = ev.target.closest('[data-lugar]'); if (!b) return; solapa = b.dataset.lugar; giroPipo = GIRO[solapa] || 0; giroV = 0; SON.carril(); pintarRopero(); const c = $('#solapas'); c.scrollTo({ left: b.offsetLeft - (c.clientWidth - b.offsetWidth) / 2, behavior: quieto ? 'auto' : 'smooth' }); };
  cajon.onclick = async ev => { const b = ev.target.closest('[data-prenda]'); if (!b) return; const p = PRENDAS[+b.dataset.prenda], sacar = lleva[solapa] === p; giroPipo = GIRO[solapa] || 0; giroV = 0; if (await poner(solapa, sacar ? null : p) && !sacar) brillar(); };
  $('#azar').onclick = async () => {
    const cuales = LUGARES.map(claveDe), va = cuales.filter(l => Math.random() < (l === 'cuerpo' || l === 'cabeza' ? .95 : .6));
    giroPipo = 0; giroV = quieto ? 0 : .5; await Promise.all(cuales.map(l => { const t = PRENDAS.filter(p => p.lugar === l); return poner(l, va.includes(l) ? t[Math.floor(Math.random() * t.length)] : null); }));
    brillar(); if (visible === 'ropero' && !e.aire) hacer('Celebrate'); decir(['¿Qué tal estoy?', '¡Me encanta!', '¡Listo para correr!'][Math.floor(Math.random() * 3)]);
  };
  $('#sacar').onclick = () => { LUGARES.forEach(l => poner(claveDe(l), null)); giroPipo = 0; };
  pintarRopero();

  // ----- animalitos -----
  const BICHOS = [['Bunny_01', 'Conejo', 3.95, 0, -4.4, 1.25, .5], ['Snail_01', 'Caracol', -3.7, .02, -2.6, 1.7, .3], ['Ladybug_01', 'Vaquita', 3.3, .02, -1.5, 1.7, .25], ['Bird_01', 'Pajarito', -4.3, .66, -6.2, 1.25, .4], ['Duck_01', 'Pato', 3.1, .02, -9.5, 1.6, .5], ['Butterfly_01', 'Mariposa', -2.2, 1.5, -4.2, 2.2, .35]];
  const claro = new THREE.Group(); W.escena.add(claro); const vistos = new Set();
  const animales = BICHOS.map(([n, nombre, x, y, z, s, r]) => { const o = W.suelto(n); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = Math.atan2(-x, 5 - z); claro.add(o); return { o, nombre, y, r, t: 9 }; });
  { const tronco = W.suelto('Stump_01'); tronco.position.set(-4.3, 0, -6.2); tronco.scale.setScalar(1.25); claro.add(tronco); const agua = W.suelto('Obs_Puddle'); agua.position.set(2.9, .01, -9.4); agua.scale.setScalar(1.5); claro.add(agua); }
  const lista = () => { $('#lista').innerHTML = animales.map(a => `<li${vistos.has(a) ? ' class="si"' : ''}><img src="/pipo/arte/b_${a.nombre.toLowerCase()}.webp" alt="${vistos.has(a) ? a.nombre : 'Animalito sin encontrar'}"></li>`).join(''); $('#cuenta').textContent = `${vistos.size} de 6`; }; lista();
  const cartelito = $('#nombre'); let quien = null, cuanto = 0;
  // Globito sobre Pipo (quien = null) o sobre un animalito.
  const decir = (t, seg = 2.2, a = null) => { quien = a; cuanto = seg; cartelito.textContent = t; };
  // ----- hongos musicales -----
  const coro = new THREE.Group(); W.escena.add(coro);
  const hongos = ['FF7FB0', 'FF9E3D', 'FFD94A', '77CC5A', '5CBFF2'].map((c, i) => {
    const brillo = { value: 0 }, m = W.lambert({ brillo, tinte: new THREE.Color('#' + c) }), o = W.suelto('Mushroom_01', m), s = .47 - i * .045; o.position.set((i - 2) * .92, .02, 1.5 - Math.abs(i - 2) * .3); o.scale.setScalar(s); o.rotation.y = i; coro.add(o); return { o, brillo, s, t: 9, c };
  });
  let cancion = [], paso = -1, sonando = 0, largo = 3, vuelta = 0; const dice = t => $('#cancion').textContent = t;
  const sonar = i => { const h = hongos[i]; h.t = 0; SON.hongo(i); const p = h.o.position; const g = coro.scale.x; W.chispas(p.x * g, 2.1 * h.s * g, coro.position.z + p.z * g, 9, [h.c, 'FFFFFF'], 1.8, .6, 1.2); const b = $(`[data-nota="${i}"]`); b.classList.add('ya'); setTimeout(() => b.classList.remove('ya'), 260); };
  const callar = () => { vuelta++; sonando = 0; paso = -1; cancion = []; dice('El hongo más grande suena más grave.'); };
  async function cantarla() {
    const v = ++vuelta; sonando = 1; paso = -1; dice('Escuchá y mirá…'); await new Promise(r => setTimeout(r, 650));
    for (const i of cancion) { if (v !== vuelta) return; sonar(i); await new Promise(r => setTimeout(r, 560)); }
    if (v !== vuelta) return; sonando = 0; paso = 0; dice('¡Ahora vos!');
  }
  $('#cantar').onclick = () => { if (sonando) return; if (paso < 0) { cancion = []; while (cancion.length < largo) { const i = Math.floor(Math.random() * 5); if (i !== cancion.at(-1)) cancion.push(i); } } cantarla(); };
  function pulsar(i) {
    if (sonando) return; sonar(i); if (paso < 0) return;
    if (cancion[paso] !== i) { decir('¡Casi! Otra vez.'); cantarla(); return; }
    if (++paso < cancion.length) return;
    paso = -1; largo = Math.min(7, largo + 1); $('#cantar').textContent = 'Otra canción'; dice(`¡Perfecto! La próxima tiene ${largo} notas.`); setTimeout(() => { decir('¡Qué bien cantás!'); hacer('Celebrate'); ganar(4); }, 350);
  }
  $$('[data-nota]').forEach(b => b.onclick = () => pulsar(+b.dataset.nota));
  window.fiesta = () => { decir('¡Volvió el arcoíris!', 4); hacer('Celebrate'); for (let i = 0; i < 4; i++) setTimeout(() => W.chispas((i - 1.5) * 1.2, 1.6, W.camara.position.z > 0 ? 1 : -1, 30, ['F0605A', 'FF9A3C', 'FFD23F', '6CC655', '55C3F2', '4F7BE8', '9B7BEA'], 3.6, 1.5, 1.6), i * 260); };
  let saludos = 0;
  const rayo = new THREE.Raycaster(), esfera = new THREE.Sphere(), p2 = new THREE.Vector2(), c3 = new THREE.Vector3();
  const toca = (x, y, z, r) => rayo.ray.intersectsSphere(esfera.set(c3.set(x, y, z), r));
  function tocar(cx, cy) {
    p2.set(cx / innerWidth * 2 - 1, 1 - cy / innerHeight * 2); W.camara.updateMatrixWorld(); rayo.setFromCamera(p2, W.camara);
    if (visible === 'bosque') {
      const a = animales.filter(a => toca(a.o.position.x, a.o.position.y + a.r * .6, a.o.position.z, a.r * 1.15)).sort((a, b) => b.o.position.z - a.o.position.z)[0];
      if (a) { a.t = 0; decir(a.nombre, 1.8, a); W.chispas(a.o.position.x, a.y + .4, a.o.position.z, 14, ['FFE27A', 'FF83B5', 'FFFFFF'], 2, .7); const nuevo = !vistos.has(a); vistos.add(a); lista(); if (nuevo && vistos.size === 6) { hacer('Celebrate'); $('#cuenta').textContent = '¡Los seis!'; ganar(3); } else SON.estrella(); return; }
    }
    if (visible === 'hongos') { const h = hongos.map((h, i) => ({ i, p: h.o.position, s: h.s })).filter(({ p, s }) => toca(p.x * coro.scale.x, 1.35 * s * coro.scale.x, coro.position.z + p.z * coro.scale.x, 1.15 * s * coro.scale.x)).sort((a, b) => b.p.z - a.p.z)[0]; if (h) { pulsar(h.i); return; } }
    if (toca(e.x, e.y + .62, 0, .62)) {
      if (visible === 'inicio') { ganar(0); decir([`¡Hola! Soy ${nombre()}.`, '¿Vamos al bosque?', '¡Seguime!'][saludos++ % 3]); if (quieto) hacer('Celebrate'); else hacer('Jump'); return; }
      if (visible === 'amigos') { lucirse(); return; }
      if (visible === 'pipo' || visible === 'ropero') {
        const y = rayo.ray.origin.y + rayo.ray.direction.y * Math.hypot(rayo.ray.origin.x, rayo.ray.origin.z), deEspaldas = Math.cos(W.pipo.rotation.y) < -.2;
        if (deEspaldas && y < .7) { decir('¡Ey, mi cola!'); hacer('Jump'); } else if (y > .78) { SON.risa(); decir('¡Cuidado con el jopo!'); gesto = 0; giroV = .22; } else if (y < .27) { decir('¡Boing!'); hacer('Jump'); } else hacer('Cosquillas'); return;
      }
      SON.risa(); hacer(Math.random() < .5 ? 'Celebrate' : 'Jump'); return;
    }
    // En cualquier otro lugar, el bosque contesta con brillitos.
    const d = rayo.ray.direction, o = rayo.ray.origin, l = d.y < -.02 ? Math.min(9, -o.y / d.y) : 7; W.chispas(o.x + d.x * l, Math.max(.05, o.y + d.y * l), o.z + d.z * l, 12, ['FFE27A', 'FF83B5', '9BE07F', '7FD4FA'], 1.7, .7, 1 + l * .12); SON.estrella();
  }

  // ----- arrastrar y tocar en las secciones -----
  let ap = null; const deFrente = m => m === 'pipo' || m === 'amigos' || m === 'ropero';
  $$('.ventana').forEach(s => {
    s.addEventListener('pointerdown', ev => { if (ev.target.closest('.panel,button,a')) return; ap = { x: ev.clientX, y: ev.clientY, mx: 0, id: ev.pointerId }; });
  });
  addEventListener('pointermove', ev => { px = ev.clientX / innerWidth * 2 - 1; py = ev.clientY / innerHeight * 2 - 1; if (!ap || ev.pointerId !== ap.id || modo === 'juego') return; const d = ev.clientX - ap.x; ap.x = ev.clientX; ap.mx += Math.abs(d) + Math.abs(ev.movementY || 0) * .5; if (deFrente(visible)) { giroPipo += d * .011; giroV = d * .011; } if (visible === 'bosque' || visible === 'hongos') vista = Math.max(-.75, Math.min(.75, vista + d * .003)); });
  addEventListener('pointerup', ev => { if (ap && ap.mx < 9 && modo !== 'juego') tocar(ev.clientX, ev.clientY); ap = null; }); addEventListener('pointercancel', () => ap = null);

  // ----- qué sección se ve -----
  const PARADAS = ['pipo', 'amigos', 'ropero', 'bosque', 'hongos'], secciones = $$('.ventana'); let hayVentana = true;
  function mirar() {
    let mejor = 0, cual = null;
    for (const s of secciones) { const r = s.getBoundingClientRect(), v = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); if (v > mejor) { mejor = v; cual = s.dataset.modo; } }
    hayVentana = mejor > 4; if (!hayVentana) { cuanto = 0; cartelito.hidden = true; } if (!cual || cual === visible || modo === 'juego') return;
    visible = cual; entrar();
  }
  function entrar() {
    gesto = 0; giroPipo = 0; vista = 0; cuanto = 0; callar(); K.soltar();
    if (visible === 'inicio' && !ganados.has(0)) decir('¡Tocame!', 6);
    if (visible === 'amigos' || visible === 'ropero') cajon.classList.add('ya'); // recién ahí se bajan los dibujos
    if (visible === 'niveles') { vioNivel.add(nivel); K.demostrar('mezcla', NIVEL[nivel][0]); W.animar('Run', .2, 1.1); }
    if (visible === 'obst') { K.demostrar($('[data-obst][aria-pressed=true]').dataset.obst); W.animar('Run', .2, 1.1); }
    if (PARADAS.includes(visible)) { // frenar en un claro, nunca sobre el puente
      let d = Math.ceil((e.dist + 3 - 2) / 20) * 20 + 2; if (Math.floor(d / 20) % 4 === 3) d += 20; meta = d;
    }
  }
  let meta = 0, empuje = 0, yCorre = scrollY;
  addEventListener('scroll', () => { empuje = Math.min(8, empuje + Math.abs(scrollY - yCorre) * .02); yCorre = scrollY; }, { passive: true }); // bajar la página lo apura
  addEventListener('scroll', mirar, { passive: true }); addEventListener('resize', mirar);

  // ----- mini carrera -----
  const hud = $('#hud'), cartel = $('#cartel');
  let vPrev = -1; window.pintarHudCarrera = pintar;
  function pintar() { $('#estrellas').textContent = e.puntos; if (vPrev !== e.vidas) { vPrev = e.vidas; $('#vidas').innerHTML = [0, 1, 2].map(i => i < e.vidas ? CORAZON : CORAZON.replace('<svg', '<svg class="no"')).join(''); $('#vidas').setAttribute('aria-label', `Intentos: ${e.vidas}`); } }
  const tactil = matchMedia('(pointer:coarse)').matches;
  function arrancar() {
    modo = 'juego'; pausa = false; gesto = 0; giroPipo = 0; document.body.classList.add('jugando'); hud.hidden = false; cartel.hidden = true; vPrev = -1; K.empezar(); pintar();
    const a = $('#ayuda'); a.textContent = tactil ? 'Deslizá a los costados para esquivar. Tocá para saltar.' : 'Flechas o A y D para esquivar. Espacio para saltar.'; a.style.opacity = 1; setTimeout(() => a.style.opacity = 0, 4200); jugar.blur();
  }
  const mostrar = (t, x, b) => { $('#ct').textContent = t; $('#cx').textContent = x; $('#otra').textContent = b; cartel.hidden = false; $('#otra').focus({ preventScroll: true }); };
  const pausar = () => { if (modo !== 'juego' || e.fin || pausa) return; pausa = true; mostrar('Pausa', `${nombre()} recupera el aire.`, 'Seguir'); };
  window.terminarCarrera = () => {
    if (modo !== 'juego') return;
    const m = Math.floor(e.corridos), total = m + e.puntos * 10, antes = +leer('record') || 0, nuevo = total > antes; if (nuevo) { guardar('record', total); W.chispas(e.x, 1.6, 0, 60, ['FF83B5', 'FFC935', '68CFF5', '76C95C', 'AD96EF'], 3.6, 1.6, 1.5); SON.logro(); }
    W.animar(nuevo ? 'Celebrate' : 'Idle', .3); mostrar(nuevo ? `¡Récord! ${total} puntos` : `${total} puntos`, `Corriste ${m} metros y juntaste ${e.puntos} ${e.puntos === 1 ? 'estrella' : 'estrellas'}.${nuevo ? '' : ` Tu récord es ${antes}.`}`, 'Otra vez');
  };
  jugar.onclick = arrancar; $('#pausa').onclick = pausar;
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
  // Hasta qué parte del ancho llega el panel de los hongos: el resto queda libre para la fila.
  const libre = () => document.querySelector('#hongos .panel').getBoundingClientRect().right / innerWidth;
  const tomas = {
    inicio: (a, T) => a ? (d => ({ pos: [-d * .09, .85, -d], mira: [0, .62, 0], fov: 38, dy: centro() }))(lejos(1.26, 38)) : { pos: [-1.1 + px * .3 + Math.sin(T * .25) * .15, 1.0 - py * .1, -3.9], mira: [0, .82, 0], fov: 38, dx: -.2, dy: .03 },
    obst: a => a ? { pos: [-2.3, 2.7, 5.6], mira: [.5, .5, -2], fov: 46, dy: centro() + .02 } : { pos: [-2.5, 2.3, 4.3], mira: [.4, .6, -1.8], fov: 44, dx: -.17 },
    pipo: a => ({ pos: [0, .9, a ? -lejos(1.26, 32) : -3.1], mira: [0, .62, 0], fov: 32, dx: a ? 0 : -.17, dy: a ? centro() : 0 }),
    amigos: a => { const h = 1.45 + lejosDe * 1.35, d = a ? lejos(h, 25) : 3.75 + lejosDe * 3.75; return { pos: [0, .84 + lejosDe * .46, -d], mira: [0, .64 + lejosDe * .62, 0], fov: 25, dx: a ? 0 : -.17, dy: a ? centro() : 0, rapidez: 5 }; },
    ropero: a => ({ pos: [0, .84, a ? -lejos(1.5, 25) : -4.14], mira: [0, .66, 0], fov: 25, dx: a ? 0 : -.18, dy: a ? centro() : 0 }),
    bosque: a => ({ pos: [0, 2, a ? 6 : 5], mira: [0, .8, -4], fov: a ? 50 : 46, dx: a ? 0 : -.17, dy: a ? centro() + .1 : 0 }),
    hongos: a => ({ pos: [0, 1.75, a ? 1 + Math.max(lejos(1.5, 40), 3.3 / (.728 * innerWidth / innerHeight)) : 5.5], mira: [0, .62, .4], fov: 40, dx: a ? 0 : -libre() / 2, dy: a ? centro() : 0 }),
    niveles: a => ({ pos: [0, 2.6 + e.y * .1, a ? 6.2 : 4.9], mira: [e.x * .3, .7, -2.6], fov: (a ? 50 : 44) + Math.max(0, e.vel - 5) * 1.5, dx: a ? 0 : -.17, dy: a ? centro() + .04 : 0 }),
    juego: a => ({ pos: [e.x * .55, 2.75 + e.y * .15, a ? 5.6 : 4.6], mira: [e.x * .62, a ? .9 : 1.15, -3], fov: a ? 56 : 46, rapidez: 5 }),
  };
  let antes = performance.now(), tiempo = 0, mx = 0, my = 0, atrasV = 6;
  function avanzar(dt) {
    tiempo += dt; const alto = innerWidth < 861 && innerHeight > innerWidth * .9, m = modo === 'juego' ? 'juego' : visible || 'inicio'; if (alto && modo !== 'juego') medirZona();
    if (modo === 'juego') { if (!e.fin) metaHora = hora = hora + dt * .022; } else if (Math.abs(metaHora - hora) > .001) hora += (metaHora - hora) * Math.min(1, dt * 2.6); else if (metaHora !== hora) hora = metaHora;
    if (hora >= 4) { hora -= 4; metaHora -= 4; } if (hora < 0) { hora += 4; metaHora += 4; }
    if (document.activeElement !== rango || modo === 'juego' || metaHora !== hora) rango.value = hora; const i = HORAS[Math.round(hora) % 4]; if (document.documentElement.dataset.hora !== i) vars();
    W.ponerHora(hora);
    // Andar de Pipo fuera de la carrera
    const parado = PARADAS.includes(m) || (quieto && m === 'inicio');
    empuje *= Math.exp(-dt * 2.2); let v = m === 'inicio' && !quieto ? 5.2 + empuje : 0; if (PARADAS.includes(m) && meta > e.dist) v = Math.min(14, (meta - e.dist) * 2.2 + .15);
    if (parado && meta > 0 && e.dist > meta - .03) { e.vel = 0; }
    gesto = Math.max(0, gesto - dt); if (!gesto && !e.aire) lejosDe = 0;
    const desfila = m === 'ropero' && lleva.estela && solapa === 'estela' && !quieto; // la estela se ve corriendo
    if (modo !== 'juego' && !e.aire && !gesto) { if (e.vel > .8) W.animar('Run', .2, Math.min(1.5, .75 + e.vel * .055)); else if (desfila) W.animar('Run', .2, 1); else W.animar('Idle', .25); }
    K.paso(dt, v);
    claro.visible = m === 'bosque'; if (claro.visible) claro.position.z = -(meta - e.dist);
    coro.scale.setScalar(alto ? .66 : Math.min(.82, (1 - libre()) * 1.36 * innerWidth / innerHeight / 2)); coro.visible = m === 'hongos'; if (coro.visible) coro.position.z = -(meta - e.dist);
    for (const h of hongos) { h.t += dt; const g = Math.max(0, 1 - h.t / .45), k = Math.sin(h.t * 22) * g * .16; h.brillo.value = g * .75; h.o.scale.set(h.s * (1 + k), h.s * (1 - k), h.s * (1 + k)); }
    animales.forEach((a, k) => { a.t += dt; const s = a.t < 1.2 ? Math.abs(Math.sin(a.t * 7.8)) * .35 * (1.2 - a.t) : 0, r = quieto ? 0 : Math.sin(tiempo * 2 + k * 1.7) * .03; a.o.position.y = a.y + s + (k === 5 ? Math.sin(tiempo * 1.6) * .25 : 0); a.o.rotation.z = r; if (k === 5) { a.o.position.x = -2.2 + Math.sin(tiempo * .7) * .7; a.o.scale.x = 2.2 * (.55 + .45 * Math.abs(Math.sin(tiempo * 11))); } });
    if (!ap) { giroPipo += giroV; giroV *= Math.exp(-dt * 4); } W.pipo.rotation.y += ((deFrente(m) ? giroPipo : m === 'bosque' || m === 'hongos' ? (e.vel > 1.2 ? 0 : Math.PI) : modo === 'juego' && !e.fin ? (e.x - e.carril * 2) * .22 : e.fin && !cartel.hidden ? Math.PI : 0) - W.pipo.rotation.y) * Math.min(1, dt * 10);
    const t = tomas[m](alto, tiempo); if (m === 'bosque') { t.mira = [-Math.sin(vista) * 9, .8, 5 - Math.cos(vista) * 9]; t.rapidez = 6; } if (m === 'hongos') t.pos[0] = -vista * 4;
    W.encuadrar(t, dt);
    // La cabeza sigue al puntero cuando se le ve la cara
    const cara = !tactil && (m === 'inicio' || deFrente(m)) && !gesto; mx += ((cara ? -px * .45 : 0) - mx) * Math.min(1, dt * 6); my += ((cara ? -py * .22 : 0) - my) * Math.min(1, dt * 6);
    const frente = W.camara.position.z < 0; atrasV = frente ? 5 : 2;
    W.actualizar(dt, { dist: e.dist, atras: atrasV, miradaX: Math.abs(mx) > .003 ? mx : 0, miradaY: Math.abs(my) > .003 ? my : 0 });
    if (modo === 'juego') $('#metros').textContent = Math.floor(e.corridos) + ' m';
    cuanto -= dt; cartelito.hidden = !(cuanto > 0 && modo !== 'juego');
    if (!cartelito.hidden) { if (quien) c3.copy(quien.o.position).setY(quien.y + quien.r * 2.1 + .25); else c3.set(e.x, e.y + 1.36, 0); c3.project(W.camara); const piso = alto && !quien && m === 'inicio' ? zona.a * innerHeight + cartelito.offsetHeight + 2 : 110, l = cartelito.offsetWidth / 2 + 8; cartelito.style.transform = `translate(${Math.max(l, Math.min(innerWidth - l, (c3.x + 1) / 2 * innerWidth + (piso > 110 ? innerWidth * .2 : 0)))}px,${Math.max(piso, (1 - c3.y) / 2 * innerHeight)}px) translate(-50%,-100%)`; }
  }
  function cuadro(ahora) {
    requestAnimationFrame(cuadro); const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora;
    if (window.__manual || pausa || (!hayVentana && modo !== 'juego')) return;
    avanzar(dt); W.dibujar();
  }
  window.pipoPrueba = { W, K, e, avanzar, tocar, animales, hongos, coro, pulsar, ganar, cancion: () => cancion, ver: () => ({ modo, visible, hora, quienes, lleva }) };
  mirar(); entrar(); requestAnimationFrame(cuadro);
}
function pintarHud() { window.pintarHudCarrera(); }
function terminar() { window.terminarCarrera(); }
