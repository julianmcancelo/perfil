// «Lo próximo»: la ruleta, los mundos que vienen y las escenas para tocar. Se carga recién al abrir la sección.
const A = '/pipo/arte/', $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, azar = (a, b) => a + Math.random() * (b - a), PI2 = Math.PI * 2;
const ARCO = ['#F0605A', '#FF9A3C', '#FFD23F', '#6CC655', '#55C3F2', '#4F7BE8', '#9B7BEA'];
const fotos = {}, foto = n => fotos[n] ||= Object.assign(new Image(), { src: A + n + '.webp' });
const esta = i => i.complete && i.naturalWidth > 0;

// ---------- lienzos: cada uno se mueve solo mientras se ve ----------
function lienzo(c, pinta, toca) {
  const g = c.getContext('2d'); let w = 0, h = 0, se = false, antes = 0, T = 0, anda = false;
  const medir = () => { const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5); if (!r.width) return; w = r.width; h = r.height; c.width = Math.round(w * d); c.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0); };
  const cuadro = t => { if (!se) { anda = false; return; } const dt = Math.min(.05, (t - antes) / 1000 || 0); antes = t; if (!quieto) T += dt; g.clearRect(0, 0, w, h); if (w) pinta(g, w, h, quieto ? 0 : dt, T); requestAnimationFrame(cuadro); };
  new ResizeObserver(medir).observe(c);
  new IntersectionObserver(l => { se = l[l.length - 1].isIntersecting; if (se && !anda) { anda = true; antes = performance.now(); requestAnimationFrame(cuadro); } }, { rootMargin: '40px' }).observe(c);
  if (toca) c.addEventListener('pointerdown', ev => { const r = c.getBoundingClientRect(); toca(ev.clientX - r.left, ev.clientY - r.top, w, h); });
}
const pone = (g, n, x, y, alto, espejo, giro = 0) => { // n apoyado en (x, y)
  const i = foto(n); if (!esta(i)) return; const an = alto * i.naturalWidth / i.naturalHeight; g.save(); g.translate(x, giro ? y - alto / 2 : y); if (giro) g.rotate(giro); if (espejo) g.scale(-1, 1); g.drawImage(i, -an / 2, giro ? -alto / 2 : -alto, an, alto); g.restore();
};
const tira = (g, n, total, k, x, y, alto) => { const i = foto(n); if (!esta(i)) return; const a = i.naturalWidth / total; g.drawImage(i, a * (Math.floor(k) % total), 0, a, i.naturalHeight, x - alto * a / i.naturalHeight / 2, y - alto, alto * a / i.naturalHeight, alto); };
const vuelta = (x, largo) => ((x % largo) + largo) % largo;
const disco = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, PI2); g.fill(); };
const estrella = (g, x, y, r, giro = 0) => {
  g.save(); g.translate(x, y); g.rotate(giro); g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .52 : r; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } g.closePath();
  g.lineJoin = 'round'; g.lineWidth = r * .42; g.strokeStyle = '#f5b301'; g.stroke(); g.fillStyle = '#ffd94a'; g.fill();
  g.fillStyle = '#4a3228'; g.beginPath(); g.arc(-r * .2, -r * .02, r * .08, 0, PI2); g.arc(r * .2, -r * .02, r * .08, 0, PI2); g.fill(); g.strokeStyle = '#4a3228'; g.lineWidth = r * .07; g.beginPath(); g.arc(0, r * .06, r * .13, .3, Math.PI - .3); g.stroke(); g.restore();
};
const nube = (g, x, y, r) => { g.beginPath(); for (const [a, b, q] of [[0, 0, 1], [-1.05, .25, .68], [1.05, .22, .74], [.45, -.42, .7]]) { g.moveTo(x + a * r + q * r, y + b * r); g.arc(x + a * r, y + b * r, q * r, 0, PI2); } g.fill(); };
function papelitos() { // chispas de estrellas y papelitos de colores
  const P = []; return {
    tirar: (x, y, n, colores = ARCO, f = 210) => { for (let i = 0; i < n && P.length < 160; i++) { const a = azar(0, PI2), v = azar(.3, 1) * f; P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - f * .45, t: 0, vida: azar(.5, 1.1), r: azar(2.5, 5.5), c: colores[i % colores.length], g: azar(0, 6) }); } },
    pintar: (g, dt) => { for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t > p.vida) { P.splice(i, 1); continue; } p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - p.t / p.vida; g.save(); g.translate(p.x, p.y); g.rotate(p.g + p.t * 6); g.fillStyle = p.c; g.fillRect(-p.r * k, -p.r * k * .6, p.r * 2 * k, p.r * 1.2 * k); g.restore(); } },
  };
}

// ---------- paisajes de costado ----------
const COSTA = [['palmera1', .56], ['sombrilla1', .3], ['casilla', .5], ['palmera2', .48], ['tablas', .3], ['helados', .44], ['palmera1', .6], ['sombrilla2', .3], ['gaviota', .1], ['palmera2', .52]];
const NIEVE = [['pino2', .46], ['jengibre', .42], ['farol', .32], ['pino1', .58], ['muneco_nieve', .26], ['arbolito', .56], ['trineo', .22], ['pino2', .5], ['iglu', .2], ['pinguino', .15], ['pino1', .52], ['reno', .27], ['bastones', .22]];
const fila = (g, F, w, h, x, piso, sep, k = 1) => { const L = F.length * sep; for (let v = 0; v * L < w + L + sep; v++) F.forEach(([n, a], i) => { const q = i * sep + v * L - vuelta(x, L); if (q > -sep && q < w + sep) pone(g, 'p_' + n, q, piso + (i % 3) * h * .014, h * a * k); }); };
function playa(g, w, h, x, T) {
  let s = g.createLinearGradient(0, 0, 0, h * .5); s.addColorStop(0, '#5cc4f5'); s.addColorStop(1, '#c9f1fb'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  disco(g, w * .8, h * .17, h * .13, '#fff6c455'); disco(g, w * .8, h * .17, h * .085, '#ffe98a');
  g.fillStyle = '#ffffffd9'; for (let i = 0; i < 5; i++) nube(g, vuelta(i * w * .31 + 60 - x * .04 - T * 6, w * 1.4) - w * .2, h * (.1 + (i * 37 % 17) / 100), h * (.04 + i % 3 * .012));
  s = g.createLinearGradient(0, h * .42, 0, h * .62); s.addColorStop(0, '#2bb3e0'); s.addColorStop(1, '#5fdcdf'); g.fillStyle = s; g.fillRect(0, h * .42, w, h * .22);
  pone(g, 'p_isla', vuelta(w * .3 - x * .05, w + 300) - 150, h * .45, h * .17); pone(g, 'p_velero', vuelta(w * .75 - x * .09 - T * 5, w + 200) - 100, h * .5 + Math.sin(T * 1.6) * 2, h * .17); pone(g, 'p_velero', vuelta(w * .15 - x * .12 - T * 8, w + 240) - 120, h * .54 + Math.sin(T * 1.3 + 2) * 2, h * .21, true);
  const d = T % 5; if (d < 1.5) { const k = d / 1.5, X = w * .62 - k * h * .5, Y = h * .57 - Math.sin(k * Math.PI) * h * .2; g.save(); g.beginPath(); g.rect(0, 0, w, h * .56); g.clip(); pone(g, 'p_delfin', X, Y + h * .06, h * .13, false, -.9 * (.5 - k) * -1.6 + .001); g.restore(); g.strokeStyle = '#ffffffb0'; g.lineWidth = 2; for (const q of [w * .62, w * .62 - h * .5]) { g.beginPath(); g.ellipse(q, h * .56, 16 * (.6 + Math.abs(Math.sin(k * 3))), 4, 0, 0, PI2); g.stroke(); } }
  g.strokeStyle = '#ffffff8c'; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const X = vuelta(i * 173 - x * .15, w + 80) - 40, Y = h * (.47 + i % 4 * .035); g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + 9, Y - 4 - Math.sin(T * 2 + i) * 2, X + 18, Y); g.quadraticCurveTo(X + 27, Y + 4, X + 36, Y); g.stroke(); }
  g.fillStyle = '#ffffffd0'; g.beginPath(); g.moveTo(0, h); for (let X = 0; X <= w + 20; X += 20) g.lineTo(X, h * .605 + Math.sin(X * .02 + T * 1.4) * 4); g.lineTo(w, h); g.fill();
  g.fillStyle = '#ffe7b3'; g.beginPath(); g.moveTo(0, h); for (let X = 0; X <= w + 20; X += 20) g.lineTo(X, h * .63 + Math.sin(X * .02 + T * 1.4 - .4) * 3); g.lineTo(w, h); g.fill();
  fila(g, COSTA, w, h, x * .5, h * .73, h * .42);
  g.fillStyle = '#c98d58'; g.fillRect(0, h * .8, w, h * .12); g.fillStyle = '#e0ab76'; const t = h * .12; for (let i = -1; i * t < w + t; i++) { const X = i * t - vuelta(x, t); g.fillRect(X + 1.5, h * .8, t - 3, h * .115); } g.fillStyle = '#fff3dc'; g.fillRect(0, h * .79, w, h * .014); g.fillStyle = '#a86f43'; g.fillRect(0, h * .915, w, h * .018);
}
function nevada(g, w, h, x, T) {
  let s = g.createLinearGradient(0, 0, 0, h * .65); s.addColorStop(0, '#3a3f9e'); s.addColorStop(1, '#a7a4ec'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { g.globalAlpha = .35 + .5 * Math.abs(Math.sin(T * 1.2 + i * 2.1)); g.beginPath(); g.arc((i * 197) % w, (i * 61) % (h * .4), 1 + i % 3 * .5, 0, PI2); g.fill(); } g.globalAlpha = 1;
  disco(g, w * .82, h * .17, h * .12, '#fff6d840'); disco(g, w * .82, h * .17, h * .078, '#fff6d8');
  g.fillStyle = '#c3c6f7'; g.beginPath(); g.moveTo(0, h); for (let X = 0; X <= w + 20; X += 20) g.lineTo(X, h * .5 + Math.sin((X + x * .1) * .008) * h * .06); g.lineTo(w, h); g.fill();
  g.globalAlpha = .75; fila(g, [['pino1', .3], ['pino2', .24], ['pino1', .26], ['pino2', .3]], w, h, x * .2, h * .6, h * .2); g.globalAlpha = 1;
  g.fillStyle = '#e4e8ff'; g.beginPath(); g.moveTo(0, h); for (let X = 0; X <= w + 20; X += 20) g.lineTo(X, h * .6 + Math.sin((X + x * .5) * .012) * h * .018); g.lineTo(w, h); g.fill();
  fila(g, NIEVE, w, h, x * .5, h * .74, h * .4);
  g.fillStyle = '#8f96da'; g.fillRect(0, h * .8, w, h * .13); g.fillStyle = '#a5abe6'; const t = h * .15; for (let i = -1; i * t < w + t; i++) { const X = i * t - vuelta(x, t); g.beginPath(); g.roundRect(X + 2, h * .815, t - 4, h * .045, 6); g.roundRect(X + 2 - t / 2, h * .87, t - 4, h * .045, 6); g.fill(); }
  g.fillStyle = '#fff'; for (let X = -vuelta(x, 46); X < w + 46; X += 46) { g.beginPath(); g.ellipse(X, h * .803, 28, h * .02, 0, 0, PI2); g.fill(); }
}
const copos = (g, w, h, T, n) => { g.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const v = 26 + i * 13 % 34, r = 1.4 + i % 4 * .8; g.globalAlpha = .55 + i % 3 * .2; g.beginPath(); g.arc(vuelta(i * 137 + Math.sin(T + i) * 18 - T * 14, w + 20) - 10, vuelta(i * 89 + T * v, h + 20) - 10, r, 0, PI2); g.fill(); } g.globalAlpha = 1; };

// ---------- los mundos y la ruleta ----------
const MUNDOS = {
  bosque: ['Bosque Arcoíris', 'El bosque de siempre, con sus hongos y sus animalitos.'],
  playa: ['Playa del Sol', 'Una pasarela sobre la arena, palmeras, veleros y delfines.'],
  navidad: ['Villa Navidad', 'Nieve, pinos con luces y una casita de jengibre.'],
}, VISTAS = { // foto, descripción y, si hay, video
  bosque: ['juego_atardecer', 'Pipo corre por el bosque al atardecer', 'video_atardecer'],
  playa_dia: ['mundo_playa_dia', 'Pipo corre de día por una pasarela de madera junto al mar', 'video_playa_dia'], playa_tarde: ['mundo_playa_tarde', 'Pipo junta estrellas en la playa al atardecer', 'video_playa_tarde'],
  navidad_noche: ['mundo_navidad_noche', 'Pipo corre de noche entre pinos nevados y luces', 'video_navidad_noche'], navidad_dia: ['mundo_navidad_dia', 'Pipo corre de día por un camino nevado, entre regalos y guirnaldas', 'video_navidad_dia'],
  playa_vuelo: ['mundo_vuelo', 'Pipo vuela sobre la playa y deja una estela de arcoíris', 'video_vuelo', 'Vuelo Arcoíris', 'Así se ve en el juego: Pipo despega, pasa por encima de todo y aterriza.'], playa_burbuja: ['mundo_burbuja', 'Pipo corre por la playa dentro de una burbuja', 'video_burbuja', 'La burbuja', 'Así se ve en el juego: choca, la burbuja explota y Pipo sigue corriendo.'],
};
function mundos(SON) {
  const seccion = $('#proximamente'), rueda = $('#ruleta .rueda'), girar = $('#girar'), vista = $('#vista'), botones = $$('[data-paisaje]'), festejo = papelitos(); let mundo = 'playa', giro = -60, pedido = 0, cerca = true, tam = [0, 0];
  const ver = () => vista.querySelectorAll('video').forEach(v => cerca && !quieto ? v.play().catch(() => {}) : v.pause());
  let solo = true, reloj = 0; const PAR = { playa_dia: 'playa_tarde', playa_tarde: 'playa_dia', navidad_noche: 'navidad_dia', navidad_dia: 'navidad_noche' };
  const mirar = async (v, suave) => {
    clearTimeout(reloj); if (solo && !quieto && PAR[v]) { const pasa = () => { reloj = setTimeout(() => cerca && !girar.disabled && !document.hidden ? mirar(PAR[v], true) : pasa(), 7600); }; pasa(); }
    const n = ++pedido, [f, dice, video, nombre, cuenta] = VISTAS[v], capa = document.createElement('div'), i = new Image(); capa.className = 'capa'; i.alt = dice; i.src = A + f + '.webp'; capa.append(i);
    mundo = v.split('_')[0]; const [titulo, texto] = nombre ? [nombre, cuenta] : MUNDOS[mundo]; seccion.dataset.mundo = mundo; botones.forEach(b => b.setAttribute('aria-pressed', b.dataset.paisaje === v)); if ($('#mundo').textContent !== titulo) { $('#mundo').textContent = titulo; $('#contado').textContent = texto; }
    await i.decode().catch(() => {}); if (n !== pedido) return;
    if (video && !quieto) { const x = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, src: A + video + '.mp4' }); x.setAttribute('aria-hidden', 'true'); x.onplaying = () => x.classList.add('ve'); capa.append(x); } else capa.classList.add('fija');
    const viejas = [...vista.children]; vista.append(capa); ver(); if (quieto) { viejas.forEach(x => x.remove()); return; }
    capa.animate(suave ? [{ opacity: 0 }, { opacity: 1 }] : [{ clipPath: 'circle(0% at 0% 60%)' }, { clipPath: 'circle(125% at 0% 60%)' }], { duration: suave ? 1800 : 850, easing: 'cubic-bezier(.5,0,.2,1)' }).finished.then(() => viejas.forEach(x => x.remove())).catch(() => {});
  };
  new IntersectionObserver(l => { cerca = l[0].isIntersecting; ver(); }).observe(vista);
  botones.forEach(b => b.onclick = () => { if (girar.disabled) return; SON.carril(); solo = false; mirar(b.dataset.paisaje); });
  if (!quieto) { const v = vista.parentElement; v.onpointermove = ev => { if (ev.pointerType === 'touch') return; const r = v.getBoundingClientRect(); vista.style.transform = `scale(1.07) translate(${((ev.clientX - r.left) / r.width - .5) * -5}%, ${((ev.clientY - r.top) / r.height - .5) * -5}%)`; }; v.onpointerleave = () => vista.style.transform = ''; }
  const jugar = fijo => { // primero se sortea y después la rueda va hasta ahí; siempre a un mundo distinto del que se ve
    if (girar.disabled) return; const nombres = Object.keys(MUNDOS), otros = nombres.filter(m => m !== mundo), sale = fijo || otros[Math.floor(Math.random() * otros.length)], ir = -60 * nombres.indexOf(sale) - 180 * Math.floor(Math.random() * 2) + azar(-18, 18);
    giro += 1440 + (((ir - giro) % 360) + 360) % 360; girar.disabled = true; rueda.style.setProperty('--giro', giro + 'deg');
    const listo = () => { girar.disabled = false; girar.textContent = 'Girar otra vez'; SON.logro(); mirar({ playa: 'playa_dia', navidad: 'navidad_noche', bosque: 'bosque' }[sale]); if (!quieto) festejo.tirar(tam[0] * .02, tam[1] * .6, 46, ARCO, 420); };
    if (quieto) return listo(); $('#ruleta').classList.add('gira'); [0, 110, 230, 370, 540, 750, 1020, 1370, 1850, 2450].forEach(t => setTimeout(SON.carril, t)); setTimeout(() => { $('#ruleta').classList.remove('gira'); listo(); }, 3050);
  };
  girar.onclick = () => { solo = true; jugar(); };
  lienzo($('#clima'), (g, w, h, dt) => { tam = [w, h]; festejo.pintar(g, dt); }); // los papelitos de la ruleta
  mirar('playa_dia'); return jugar;
}

// ---------- el Vuelo Arcoíris: tocar es saltar; con 25 estrellas, el próximo salto es un vuelo ----------
function vuelo(SON) {
  const boton = $('#volar'), cuenta = $('#estrellas-vuelo'), barra = $('#barra-vuelo'), P = papelitos(), filas = [], estela = [], cosas = [], VEL = .72, ALTO = .36, DURA = .84, SUELO = { playa: playa, navidad: nevada }, ESTORBOS = { playa: [['p_castillo', .15], ['p_roca', .19], ['m_cangrejo', .15, .22]], navidad: [['p_regalos', .15], ['m_bola_nieve', .17, .3]] };
  let x = 0, n = 0, modo = 'corre', t = 0, y = 0, vy = 0, sale = .6, golpe = 0, sola = true, vuelos = 0, mundo = 'playa', antes = null, iris = 1;
  ['t_corre', 't_vuela', 't_festeja', ...COSTA.map(c => 'p_' + c[0]), 'p_castillo', 'p_roca', 'm_cangrejo', 'p_isla', 'p_velero', 'p_delfin'].forEach(foto);
  const suena = k => { if (!sola) SON[k](); };
  const contar = () => { cuenta.textContent = `${n} de 25`; barra.style.transform = `scaleX(${n / 25})`; const l = modo === 'vuela' ? '¡Está volando!' : n >= 25 ? '¡A volar!' : quieto ? 'Juntar estrellas' : sola ? '¡Jugar!' : 'Saltar'; if (boton.textContent !== l) boton.textContent = l; boton.classList.toggle('lista', n >= 25 && modo === 'corre'); $('#vuelos').textContent = vuelos ? `y ya voló ${vuelos === 1 ? 'una vez' : vuelos + ' veces'}` : ''; };
  const saltar = () => { if (modo !== 'corre') return; if (n >= 25) { modo = 'vuela'; t = 0; vy = 0; estela.length = 0; suena('logro'); contar(); } else if (y <= .02) { vy = 4 * ALTO / DURA; y = .021; suena('salto'); } };
  const tocar = () => { if (quieto) { if (modo === 'vuela') { modo = 'corre'; n = 0; } else if (n < 25) n += 5; else { modo = 'vuela'; t = 1.5; } contar(); return; }
    if (sola) { sola = false; n = 0; vuelos = 0; cosas.length = filas.length = 0; sale = .5; if (modo === 'vuela') { modo = 'corre'; estela.length = 0; } contar(); } saltar(); };
  boton.onclick = tocar;
  $$('[data-pista]').forEach(b => b.onclick = () => { if (b.dataset.pista === mundo) return; antes = mundo; mundo = b.dataset.pista; iris = quieto ? 1 : 0; cosas.length = 0; [...NIEVE.map(c => 'p_' + c[0]), 'p_regalos', 'm_bola_nieve'].forEach(foto); $$('[data-pista]').forEach(o => o.setAttribute('aria-pressed', o === b)); SON.carril(); });
  lienzo($('#lienzo-vuelo'), (g, w, h, dt, T) => {
    const v = VEL * (modo === 'vuela' ? 1.6 : golpe > 0 ? .55 : 1), X = w * (w < 600 ? .24 : .2), piso = h * .855, A0 = h * .3, borde = w / h; x += v * h * dt; t += dt; // las medidas van en altos de pantalla
    SUELO[iris < 1 ? antes : mundo](g, w, h, x, T); if (iris < 1) { iris = Math.min(1, iris + dt / .8); g.save(); g.beginPath(); g.arc(X, piso - A0 / 2, Math.hypot(w, h) * iris * iris, 0, PI2); g.clip(); SUELO[mundo](g, w, h, x, T); g.restore(); }
    if ((sale -= dt * v) < 0 && dt) { const arriba = modo === 'vuela', salto = !arriba && Math.random() < .66, a = borde + .5; sale = arriba ? .75 : 1.15; filas.push({ x: a, s: [0, 1, 2, 3, 4].map(k => ({ a: (k - 2) * .115, b: arriba ? .5 + Math.sin(k * 1.3) * .05 : salto ? .2 + Math.sin(k / 4 * Math.PI) * .3 : .17 })) }); if (salto) { const [q, al, mueve = 0] = ESTORBOS[mundo][Math.floor(Math.random() * ESTORBOS[mundo].length)]; cosas.push({ x: a + mueve * (a - X / h) / VEL, q, al, mueve, y: 0, vy: 0, r: 0 }); } }
    // Pipo: corre, salta, vuela o festeja
    if (modo === 'vuela') { const k = quieto ? 1 : Math.min(1, t / .5) * Math.min(1, Math.max(0, 4 - t) / .5); y = Math.max(k * k * (3 - 2 * k) * .36 + Math.sin(t * 3) * .02 * k, 0); if (t > 4) { modo = 'festeja'; t = 0; n = 0; y = 0; vuelos++; P.tirar(X, piso - h * .2, 34); suena('piso'); contar(); } }
    else if (y > 0) { vy -= 8 * ALTO / DURA / DURA * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; suena('piso'); P.tirar(X, piso, 5, ['#fff', '#ffe7b3'], 70); } } else if (modo === 'festeja' && t > 1.7) { modo = 'corre'; contar(); }
    for (let i = cosas.length - 1; i >= 0; i--) { const c = cosas[i], d = (c.x -= (v + c.mueve) * dt) - X / h; c.r -= c.mueve * 9 * dt; if (c.va) { c.vy -= 2.6 * dt; c.y += c.vy * dt; c.x += 1.5 * dt; } if (c.x < -.4 || c.y < -.5) { cosas.splice(i, 1); continue; } pone(g, c.q, c.x * h, piso + h * .01 - c.y * h, h * c.al, false, c.va || c.q === 'm_bola_nieve' ? c.r || .001 : c.mueve ? Math.sin(T * 12) * .06 || .001 : 0);
      if (sola && modo === 'corre' && !c.vista && d < (v + c.mueve) * DURA * .5 && d > 0) { c.vista = true; saltar(); } if (!c.va && !golpe && modo === 'corre' && Math.abs(d) < .1 && y < c.al * .55) { c.va = true; c.vy = .9; c.mueve = 0; golpe = .7; P.tirar(X + h * .06, piso - h * .1, 14); suena('choque'); } }
    if (sola && modo === 'corre' && n >= 25 && t > .5) saltar(); golpe = Math.max(0, golpe - dt);
    const py = piso - y * h, me = y + .15;
    if (modo === 'vuela') estela.unshift({ x: X - A0 * .28, y: py - A0 * .22 }); else if (estela.length) estela.splice(0, Math.ceil(dt * 90)); for (const e of estela) e.x -= v * h * dt; while (estela.length && estela[estela.length - 1].x < -40) estela.pop();
    const cola = quieto && modo === 'vuela' ? [estela[0], { x: -40, y: estela[0].y + h * .04 }] : estela; if (quieto) estela.length = Math.min(estela.length, 1);
    if (cola.length > 1) ARCO.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = h * .021; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); cola.forEach((e, k) => g[k ? 'lineTo' : 'moveTo'](e.x, e.y + (i - 3) * h * .02 + Math.sin(e.x * .02 + T * 5) * 3)); g.stroke(); });
    g.fillStyle = '#4a322838'; g.beginPath(); g.ellipse(X, piso, A0 * .27 * (1 - y), A0 * .055, 0, 0, PI2); g.fill();
    if (n >= 25 && modo === 'corre') { const k = T * 1.6 % 1; ARCO.forEach((c, i) => { g.strokeStyle = c; g.globalAlpha = 1 - k; g.lineWidth = 4; g.beginPath(); g.arc(X, py - A0 * .5, A0 * (.4 + k * .3) + i * 4, 0, PI2); g.stroke(); }); g.globalAlpha = 1; }
    g.globalAlpha = golpe && T * 12 % 2 < 1 ? .45 : 1; if (modo === 'vuela') { const k = vuelta(T * 9, 14); tira(g, 't_vuela', 8, k < 7 ? k : 14 - k, X, py, A0); } else if (modo === 'festeja') tira(g, 't_festeja', 14, Math.min(13, t * 8.4), X, py, A0); else tira(g, 't_corre', 12, y > 0 ? 6 : T * 22, X, py, A0); g.globalAlpha = 1;
    for (let i = filas.length - 1; i >= 0; i--) { const f = filas[i]; f.x -= v * dt; if (f.x < -.4) { filas.splice(i, 1); continue; } f.s.forEach((s, k) => { if (s.no) return; const a = f.x + s.a; if (Math.abs(a - X / h) < .1 && Math.abs(s.b - me) < .16 && modo !== 'festeja') { s.no = true; P.tirar(a * h, piso - s.b * h, 5, ['#ffd94a', '#fff3b0'], 120); suena('estrella'); if (modo === 'corre' && n < 25) { if (++n === 25) { t = 0; suena('logro'); } contar(); } return; } estrella(g, a * h, piso - s.b * h + Math.sin(T * 3 + k) * 3, h * .034, Math.sin(T * 2 + k) * .2); }); }
    if (mundo === 'navidad') copos(g, w, h, T, 34); P.pintar(g, dt);
  }, tocar);
  contar();
}

// ---------- la burbuja y el imán ----------
function ayudas(SON) {
  const bB = $('#con-burbuja'), bI = $('#con-iman'), dice = $('#ayuda-dice'), P = papelitos(), E = []; let x = 0, burbuja = 0, iman = 0, bola = null, sale = 0, sola = 1.2, turno = 0, sonar = false, tapa = 0, quien = 't_corre';
  $$('[data-quien]').forEach(b => b.onclick = () => { quien = b.dataset.quien; foto(quien); $$('[data-quien]').forEach(o => o.setAttribute('aria-pressed', o === b)); SON.risa(); });
  ['m_bola_nieve', 'm_iman', ...NIEVE.map(c => 'p_' + c[0])].forEach(foto);
  const pintar = () => { bB.setAttribute('aria-pressed', burbuja > 0); bI.setAttribute('aria-pressed', iman > 0); };
  const conBurbuja = () => { if (burbuja) return; burbuja = quieto ? .4 : .01; bola = null; tapa = 0; dice.textContent = 'La burbuja perdona un choque.'; if (sonar) SON.salto(); pintar(); }, conIman = () => { iman = 8; dice.textContent = 'El imán atrae estrellas durante ocho segundos.'; if (sonar) SON.estrella(); pintar(); };
  bB.onclick = () => { if (quieto && burbuja) { burbuja = 0; return pintar(); } sonar = true; sola = -9; conBurbuja(); }; bI.onclick = () => { if (quieto && iman) { iman = 0; return pintar(); } sonar = true; sola = -9; conIman(); };
  lienzo($('#lienzo-ayudas'), (g, w, h, dt, T) => {
    const v = h * .7, X = w * .3, piso = h * .87, A0 = h * .32; x += v * dt; nevada(g, w, h, x, T);
    if ((sale -= dt) < 0) { sale = .55; E.push({ x: w + 30, y: h * azar(.22, .6), g: azar(0, 6), v: 0 }); }
    for (let i = E.length - 1; i >= 0; i--) { const s = E[i], ax = X - s.x, ay = piso - A0 * .55 - s.y, d = Math.hypot(ax, ay); s.x -= v * dt; if (iman > 0 && d < w * .55) { s.v = Math.min(h * 3.2, s.v + h * 5 * dt); s.x += ax / d * s.v * dt; s.y += ay / d * s.v * dt; if (d < h * .1) { P.tirar(s.x, s.y, 5, ['#ffd94a', '#fff3b0'], 120); if (sonar) SON.estrella(); E.splice(i, 1); continue; } } if (s.x < -40) { E.splice(i, 1); continue; } estrella(g, s.x, s.y, h * .034, Math.sin(T * 2 + s.g) * .25); }
    if (burbuja) { burbuja += dt; if (!bola && burbuja > 1.1) bola = { x: w + h * .2, v: h * .5, y: 0, vy: 0, r: 0 }; }
    let sacude = 0; if (bola) { bola.x -= (v * .55 + bola.v) * dt; bola.r -= bola.v / h * 7 * dt; if (bola.sale) { bola.vy -= h * 2.4 * dt; bola.y = Math.max(0, bola.y + bola.vy * dt); } pone(g, 'm_bola_nieve', bola.x, piso + h * .01 - bola.y, h * .2, false, bola.r || .001);
      if (!bola.sale && bola.x < X + A0 * .62) { bola.sale = true; bola.v = -h * 1.5; bola.vy = h * .8; burbuja = 0; tapa = .001; P.tirar(X, piso - A0 * .5, 34, ['#bff0ff', '#ffffff', '#ffc4ea', '#d6ccff'], 260); dice.textContent = '¡Choque perdonado! A seguir corriendo.'; if (sonar) SON.choque(); pintar(); } if (bola.x > w + h * .4 && bola.sale) bola = null; }
    if (tapa) { tapa += dt; sacude = tapa < .4 ? Math.sin(tapa * 50) * h * .008 : 0; if (tapa > .4) tapa = 0; }
    g.fillStyle = '#2c2f7a40'; g.beginPath(); g.ellipse(X, piso, A0 * .28, A0 * .055, 0, 0, PI2); g.fill(); tira(g, esta(foto(quien)) ? quien : 't_corre', 12, T * 22, X + sacude, piso, A0);
    if (iman > 0) { iman -= dt; const q = piso - A0 * 1.12 + Math.sin(T * 5) * 4; pone(g, 'm_iman', X, q, A0 * .42, false, Math.sin(T * 6) * .12 || .001); g.strokeStyle = '#fff3dc66'; g.lineWidth = 5; g.beginPath(); g.arc(X, q - A0 * .2, A0 * .33, 0, PI2); g.stroke(); g.strokeStyle = '#ffd94a'; g.lineCap = 'round'; g.beginPath(); g.arc(X, q - A0 * .2, A0 * .33, -Math.PI / 2, -Math.PI / 2 + PI2 * Math.max(0, iman) / 8); g.stroke(); if (iman <= 0) { iman = 0; pintar(); } }
    if (burbuja) { const k = Math.min(1, burbuja / .35), r = A0 * .68 * (k + Math.sin(k * Math.PI) * .18), cy = piso - A0 * .5, m = Math.sin(T * 4) * .03; g.save(); g.translate(X, cy); g.scale(1 + m, 1 - m); const q = g.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); q.addColorStop(0, '#ffffff10'); q.addColorStop(.72, '#bfeeff26'); q.addColorStop(.92, '#f4b8ff66'); q.addColorStop(1, '#a5ecffcc'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, PI2); g.fill(); g.strokeStyle = '#ffffffe0'; g.lineWidth = 2.5; g.stroke(); g.lineWidth = r * .09; g.lineCap = 'round'; g.strokeStyle = '#ffffffb8'; g.beginPath(); g.arc(0, 0, r * .8, 3.5, 4.3); g.stroke(); g.restore(); }
    copos(g, w, h, T, 34); P.pintar(g, dt); if (!burbuja && !iman && !bola && (sola += dt) > 2) { sola = 0; sonar = false; (turno++ % 2 ? conIman : conBurbuja)(); }
  }, () => { sonar = true; sola = -9; (turno++ % 2 ? conIman : conBurbuja)(); });
}

// ---------- los que cruzan ----------
function cruzan(SON) {
  const S = { erizo: [['#ffbfa0', '#ffe3c0'], '#a9d47e', '#e9b48a', [['casa_hongo', .2, .8], ['hongo', .82, .5]], 'm_erizo', .3], cangrejo: [['#6fcdf6', '#d3f4fb'], '#ffe7b3', '#dba671', [['palmera2', .16, .86], ['sombrilla1', .83, .56]], 'm_cangrejo', .27], bola: [['#4a4fb0', '#b3b0f0'], '#e9ecff', '#a5abe6', [['pino1', .15, .9], ['muneco_nieve', .84, .56]], 'm_bola_nieve', .3] };
  $$('[data-cruza]').forEach((c, j) => { const [cielo, suelo, camino, cosas, quien, tam] = S[c.dataset.cruza]; let k = quieto ? .5 : -.35 - j * .25, dir = 1, salto = 0, giro = 0; foto(quien); cosas.forEach(q => foto('p_' + q[0])); const saltar = () => { if (!salto) { salto = .001; SON.salto(); } };
    lienzo(c, (g, w, h, dt, T) => {
      const s = g.createLinearGradient(0, 0, 0, h * .6); s.addColorStop(0, cielo[0]); s.addColorStop(1, cielo[1]); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = suelo; g.beginPath(); g.ellipse(w / 2, h * 1.12, w * .9, h * .68, 0, 0, PI2); g.fill();
      g.fillStyle = camino; g.beginPath(); g.moveTo(w * .46, h * .45); g.lineTo(w * .54, h * .45); g.lineTo(w * .82, h); g.lineTo(w * .18, h); g.fill(); g.strokeStyle = '#fff8'; g.lineWidth = 2; for (const q of [.4, .6]) { g.beginPath(); g.moveTo(w * (.5 + (q - .5) * .13), h * .45); g.lineTo(w * (.5 + (q - .5) * 1.07), h); g.stroke(); }
      cosas.forEach(([n, a, b]) => pone(g, 'p_' + n, w * a, h * .74, h * b * (1 + Math.sin(T * 1.5 + a * 9) * .012)));
      k += dt * .3; if (k > 1.15) { k = -.45; dir = -dir; } const X = dir > 0 ? k : 1 - k, lado = dir > 0 ? .07 : .93;
      if (k < .03) { const p = .5 + .5 * Math.sin(T * 14), q = h * .24; g.save(); g.translate(w * lado, h * .8); g.scale(.9 + p * .16, .9 + p * .16); g.fillStyle = '#ffd23f'; g.strokeStyle = '#4a3228'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -q * .6); g.lineTo(q * .55, q * .36); g.lineTo(-q * .55, q * .36); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#4a3228'; g.fillRect(-2.5, -q * .24, 5, q * .3); disco(g, 0, q * .2, 3, '#4a3228'); g.restore(); }
      if (salto) { salto += dt; if (salto > .6) salto = 0; } const Y = salto ? Math.sin(salto / .6 * Math.PI) * h * .3 : quien === 'm_bola_nieve' ? 0 : Math.abs(Math.sin(T * 9)) * h * .03; giro += dt * dir * 3.4;
      g.fillStyle = '#4a322830'; g.beginPath(); g.ellipse(w * X, h * .885, h * tam * .45, h * .025, 0, 0, PI2); g.fill(); pone(g, quien, w * X, h * .89 - Y, h * tam, quien === 'm_erizo' && dir > 0, quien === 'm_bola_nieve' ? giro || .001 : Math.sin(T * 9) * .05 || .001);
      if (quien === 'm_bola_nieve') copos(g, w, h, T, 14);
    }, saltar); });
}

// ---------- abrir: siete círculos de colores tapan la pantalla y dejan ver lo nuevo ----------
function cortina(x, y, alMedio) {
  if (quieto) return alMedio(), Promise.resolve();
  const c = document.createElement('canvas'), w = c.width = innerWidth, h = c.height = innerHeight, g = c.getContext('2d'), R = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 40, t0 = performance.now(), suave = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k); let hecho = false; c.className = 'cortina'; document.body.append(c);
  return new Promise(ok => { const paso = () => { const t = (performance.now() - t0) / 1000; g.clearRect(0, 0, w, h); if (t < .95) ARCO.forEach((k, i) => disco(g, x, y, R * suave((t - i * .06) / .52), k)); else { if (!hecho) { hecho = true; alMedio(); } g.fillStyle = ARCO[6]; g.fillRect(0, 0, w, h); ARCO.slice(0, 6).reverse().forEach((k, i) => disco(g, w / 2, h / 2, R * 1.3 * suave((t - 1.08 - i * .05) / .5), k)); g.globalCompositeOperation = 'destination-out'; disco(g, w / 2, h / 2, R * 1.3 * suave((t - 1.38) / .6), '#000'); g.globalCompositeOperation = 'source-over'; } if (t < 2) requestAnimationFrame(paso); else { c.remove(); ok(); } }; requestAnimationFrame(paso); });
}
let abierto = false;
export async function abrir(SON, x = innerWidth / 2, y = innerHeight / 2) {
  const s = $('#proximamente'), ir = () => s.scrollIntoView({ behavior: 'instant' }); if (abierto) { s.scrollIntoView(); return; } abierto = true; SON.logro(); let girar;
  await cortina(x, y, () => { s.classList.remove('cerrado'); ir(); girar = mundos(SON); vuelo(SON); ayudas(SON); cruzan(SON); const t = $('#proximamente-title'); t.tabIndex = -1; t.focus({ preventScroll: true }); if (!quieto) $$('#viaje [data-entra]').forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(46px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 480 + i * 130, easing: 'cubic-bezier(.2,1.2,.4,1)', fill: 'backwards' })); });
  if (!quieto) setTimeout(() => girar('navidad'), 700);
}
