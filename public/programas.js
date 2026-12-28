// Programas del escritorio. Cada uno recibe el cuerpo de su ventana y el sistema (sys).
import { projects, tech } from './datos.js';
import { sfx, setVolume } from './sonido.js';
import { icon } from './iconos.js';
const el = (h, c) => { const d = document.createElement('div'); if (c) d.className = c; d.innerHTML = h; return d; };
const section = k => [...document.querySelector(`#cv [data-s="${k}"]`).cloneNode(true).children].map(n => (n.removeAttribute('id'), n));
export const PHOTOS = { poster: 'Póster', gabinete: 'Do it for them', tablero: 'Feliz Navidad 2026', polaroid_1: 'El gato', polaroid_2: 'Los dos', bastidor: 'El bordado', polaroid_3: 'Polaroid' };
const DOCS = { curriculum: 'Currículum', sobremi: 'Sobre mí', experiencia: 'Experiencia', formacion: 'Formación', tecnologias: 'Tecnologías' };

function explorador(b, sys, arg) {
  b.className += ' exp'; let at = arg || 'proyectos', past = [];
  const NAME = { equipo: 'Este equipo', proyectos: 'Proyectos', documentos: 'Documentos', imagenes: 'Imágenes', papelera: 'Papelera de reciclaje' };
  b.innerHTML = `<div class="path"><button type="button" aria-label="Atrás">←</button><span></span></div><div class="cols"><nav aria-label="Carpetas">${[['equipo', 'equipo'], ['proyectos', 'carpeta'], ['documentos', 'carpeta'], ['imagenes', 'imagen'], ['papelera', 'papelera']].map(([k, i]) => `<button type="button" data-k="${k}">${icon(i)}${NAME[k]}</button>`).join('')}</nav><div class="files"></div><aside></aside></div><div class="status"></div>`;
  const files = b.querySelector('.files'), side = b.querySelector('aside'), back = b.querySelector('.path button');
  const items = () => ({
    equipo: ['proyectos', 'documentos', 'imagenes'].map(k => [NAME[k], k === 'imagenes' ? 'imagen' : 'carpeta', () => go(k)]),
    proyectos: projects.map(p => [p.n, 'carpeta', null, p]), documentos: Object.entries(DOCS).map(([k, n]) => [n + '.docx', 'doc', () => sys.open('documento', k)]),
    imagenes: Object.entries(PHOTOS).map(([k, n]) => [n + '.jpg', 'imagen', () => sys.open('fotos', k), null, k]), papelera: [],
  })[at];
  const preview = p => { side.innerHTML = p ? `<img class="tapa" src="tapas/${p.k}.jpg" alt=""><h3>${p.n}</h3><p class="meta">${p.s}</p><p>${p.d}</p><ul>${p.p.map(x => `<li>${x}</li>`).join('')}</ul><p class="tech">${p.t}</p>${p.k === 'pipo' ? '<p><button type="button" class="btn" data-play="1">Jugar en la tele</button></p>' : ''}${p.l.map(([a, u]) => `<p><a class="btn" href="${u}" target="_blank" rel="noopener">${a}</a></p>`).join('')}` : '<p class="tech">Elegí un proyecto para ver de qué se trata.</p>'; };
  const go = (k, noPast) => { if (!noPast && k !== at) past.push(at); at = k; draw(); };
  const draw = () => {
    b.querySelector('.path span').textContent = 'Este equipo' + (at === 'equipo' ? '' : ' › ' + NAME[at]); back.disabled = !past.length; b.querySelectorAll('nav button').forEach(n => n.classList.toggle('sel', n.dataset.k === at));
    const L = items(); files.innerHTML = L.map(([n, i, , , ph], q) => `<button type="button" data-i="${q}">${ph ? `<img src="fotos/${ph}.jpg" alt="">` : icon(i)}<span>${n}</span></button>`).join('') || '<p class="tech">Esta carpeta está vacía.</p>'; b.querySelector('.status').textContent = L.length + (L.length === 1 ? ' elemento' : ' elementos'); side.hidden = at !== 'proyectos';
    const pick = q => { files.querySelectorAll('button').forEach((n, i) => n.classList.toggle('sel', i === q)); if (L[q][3]) preview(L[q][3]); };
    files.onclick = e => { const n = e.target.closest('button'); if (!n) return; const q = +n.dataset.i; pick(q); if (sys.touch() && L[q][2]) L[q][2](); }; files.ondblclick = e => { const n = e.target.closest('button'); if (n) L[+n.dataset.i][2]?.(); };
    files.onkeydown = e => { if (e.key === 'Enter') { const n = e.target.closest('button'); if (n) { e.preventDefault(); L[+n.dataset.i][2] ? L[+n.dataset.i][2]() : pick(+n.dataset.i); } } };
    if (at === 'proyectos') pick(0);
  };
  side.onclick = e => { if (e.target.dataset.play) sys.room.play('juego'); };
  back.onclick = () => { if (past.length) go(past.pop(), true); }; b.querySelector('nav').onclick = e => { const n = e.target.closest('button'); if (n) go(n.dataset.k); }; draw(); return { again: k => k && go(k) };
}
function documento(b, sys, k = 'curriculum') {
  b.className += ' docu'; const show = q => {
    const pg = document.createElement('article'); pg.className = 'page';
    if (q === 'curriculum') { pg.innerHTML = '<h1>Julián Manuel Cancelo</h1><p class="meta">Desarrollador back-end, analista funcional y ciberdefensa. Lanús, Buenos Aires.</p>'; for (const s of ['sobremi', 'experiencia', 'proyectos', 'tecnologias', 'formacion', 'contacto']) pg.append(...section(s)); } else pg.append(...section(q));
    b.replaceChildren(pg); sys.title(b, DOCS[q] + '.docx'); b.scrollTop = 0;
  }; show(k); return { again: q => q && show(q) };
}
function fotos(b, sys, k = 'poster') {
  b.className += ' fotos'; const ks = Object.keys(PHOTOS); let i = ks.indexOf(k); b.innerHTML = '<img alt=""><div><button type="button">Anterior</button><span></span><button type="button">Siguiente</button></div>';
  const show = () => { b.querySelector('img').src = `fotos/${ks[i]}.jpg`; b.querySelector('img').alt = b.querySelector('span').textContent = PHOTOS[ks[i]]; }, [p, n] = b.querySelectorAll('button'); p.onclick = () => { i = (i + ks.length - 1) % ks.length; show(); }; n.onclick = () => { i = (i + 1) % ks.length; show(); }; show(); return { again: q => { if (q) { i = ks.indexOf(q); show(); } } };
}
function navegador(b) {
  b.className += ' nave'; const S = [['PIPO', 'Mi videojuego', 'https://www.pipo.com.ar/', '#c2410c'], ['GitHub', 'julianmcancelo', 'https://github.com/julianmcancelo', '#2b3137'], ['LinkedIn', 'juliancancelo', 'https://www.linkedin.com/in/juliancancelo', '#0a66c2'], ['SiGIC', 'Ceremonias de colación', 'https://sigic-one.vercel.app', '#7a3fb0'], ['SUR GIS', 'Cartografía municipal', 'https://movilidadgis.juliancancelo.com.ar', '#0e6b8a'], ['Bitácora Docente', 'Versión web', 'https://app.bitacoradocente.com.ar', '#1f8a5b'], ['Bitácora Docente', 'Google Play', 'https://play.google.com/store/apps/details?id=com.carpetadigital.app', '#c2571f']];
  b.innerHTML = `<div class="url">${icon('lupa')}<span>Favoritos</span></div><h3>Mis sitios</h3><p class="tech">Se abren en una pestaña nueva de tu navegador.</p><div class="tiles">${S.map(([n, d, u, c]) => `<a href="${u}" target="_blank" rel="noopener"><b style="background:${c}">${n[0].toUpperCase()}</b><span>${n}<small>${d}</small></span></a>`).join('')}</div>`;
}
function correo(b) {
  b.className += ' mail'; b.innerHTML = '<label>Para<input id="m-to" value="jcancelo.dev@gmail.com" readonly></label><label>Asunto<input id="m-su" placeholder="Propuesta de trabajo"></label><textarea id="m-tx" aria-label="Mensaje" placeholder="Hola Julián, te escribo por..."></textarea><div><a class="btn" id="m-go" href="#">Abrir en tu correo</a><button type="button" class="btn alt">Copiar dirección</button><span role="status"></span></div>';
  const [, su, tx] = ['m-to', 'm-su', 'm-tx'].map(i => b.querySelector('#' + i)), go = b.querySelector('#m-go'), up = () => { go.href = `mailto:jcancelo.dev@gmail.com?subject=${encodeURIComponent(su.value)}&body=${encodeURIComponent(tx.value)}`; }; b.oninput = up; up();
  b.querySelector('button').onclick = () => navigator.clipboard.writeText('jcancelo.dev@gmail.com').then(() => { b.querySelector('[role]').textContent = 'Copiada'; }, () => { b.querySelector('[role]').textContent = 'No se pudo copiar, seleccionala arriba.'; });
}
function terminal(b, sys) {
  b.className += ' term'; b.innerHTML = '<div></div><form><b>C:\\Users\\Jota></b><input id="cmd" aria-label="Comando" autocomplete="off" autocapitalize="off" spellcheck="false"></form>';
  const [out, form] = b.children, input = form.querySelector('input'), past = [], room = sys.room; let h = 0; const print = (t, s) => { const p = document.createElement(s ? 'b' : 'span'); p.textContent = t + '\n'; out.append(p); b.scrollTop = 1e6; };
  print('Símbolo del sistema de la pieza\nEscribí "ayuda" para ver los comandos.\n'); const C = { ambar: 0, rojo: 1, violeta: 2, azul: 3, celeste: 4, verde: 5, blanco: 6 }, norm = s => s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const run = line => {
    const [c, a] = norm(line).split(/\s+/); if (!c) return;
    const K = {
      ayuda: () => print('whoami            quién soy\ndir               mis proyectos\nstack             con qué trabajo\ncontacto          cómo escribirme\nabrir <programa>  ' + Object.keys(APPS).join(', ') + '\nluz               prende o apaga la luz de la pieza\nled <color>       ' + Object.keys(C).join(', ') + '\nmusica, puerta, cortina, tele\ncls               limpia la pantalla\nreiniciar, apagar, exit'),
      whoami: () => print('Julián Manuel Cancelo\nDesarrollador back-end, analista funcional y ciberdefensa\nLanús, Buenos Aires'), dir: () => print(projects.map(p => '<DIR>  ' + p.n.padEnd(26) + p.s).join('\n')), stack: () => print(tech.map(([x, y]) => x + ': ' + y).join('\n')), contacto: () => print('jcancelo.dev@gmail.com\ngithub.com/julianmcancelo\nlinkedin.com/in/juliancancelo'),
      abrir: () => Object.hasOwn(APPS, a ?? '') ? sys.open(a) : print('No encuentro ese programa.'), luz: () => print(room.light() ? 'Luz prendida.' : 'Luz apagada.'), led: () => Object.hasOwn(C, a ?? '') ? (room.led(C[a]), print('LED en ' + a + '.')) : print('Colores: ' + Object.keys(C).join(', ')),
      musica: () => print(room.music() ? 'Sonando en el parlante.' : 'Música apagada.'), puerta: () => print(room.door() ? 'Puerta abierta.' : 'Puerta cerrada.'), cortina: () => print(room.curtain() ? 'Cortina abierta.' : 'Cortina cerrada.'), tele: () => print(room.tv() ? 'Tele prendida.' : 'Tele apagada.'),
      cls: () => { out.textContent = ''; }, exit: () => sys.close(b), apagar: () => sys.shutdown(), reiniciar: () => sys.restart(), sudo: () => print('Esto no es Linux, pero me gusta la actitud.'),
    }; K.ls = K.dir; K.clear = K.cls; K.help = K.ayuda; (Object.hasOwn(K, c) ? K[c] : () => print(`"${c}" no se reconoce como un comando. Probá con "ayuda".`))();
  };
  form.onsubmit = e => { e.preventDefault(); const v = input.value; print('C:\\Users\\Jota>' + v, 1); if (v) past.push(v); h = past.length; input.value = ''; run(v); b.scrollTop = 1e6; };
  input.onkeydown = e => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); h = Math.max(0, Math.min(past.length, h + (e.key === 'ArrowUp' ? -1 : 1))); input.value = past[h] ?? ''; } };
  const focus = () => input.focus({ preventScroll: true }); b.onclick = () => { if (!getSelection().toString()) focus(); }; setTimeout(focus, 60); return { again: focus };
}
function config(b, sys, arg) {
  b.className += ' cfg'; const room = sys.room, T = { habitacion: 'Habitación', fondo: 'Fondo y colores', sonido: 'Sonido', acerca: 'Acerca de' }; b.innerHTML = `<nav aria-label="Configuración">${Object.entries(T).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('')}</nav><div></div>`; const pane = b.lastElementChild; let at = arg || 'habitacion';
  const sw = (n, on, fn) => { const q = el(`<span>${n}</span><button type="button" role="switch" aria-checked="${on}" aria-label="${n}"></button>`, 'sw'); q.lastElementChild.onclick = e => e.target.setAttribute('aria-checked', !!fn()); return q; };
  const show = k => {
    at = k; b.querySelectorAll('nav button').forEach(n => n.classList.toggle('sel', n.dataset.k === k)); pane.replaceChildren(el(`<h3>${T[k]}</h3>`));
    if (k === 'habitacion') { const s = room.state(); pane.append(sw('Luz del techo', s.luz, room.light), sw('Música', s.musica, room.music), sw('Tele', s.tele, room.tv), sw('Puerta abierta', s.puerta, room.door), sw('Cortina abierta', s.cortina, room.curtain)); const q = el('<p>Color de los LED</p><div class="chips"></div>'); room.leds.forEach(([n, c], i) => { const x = Object.assign(document.createElement('button'), { type: 'button', title: n, ariaLabel: n }); x.style.background = c; x.setAttribute('aria-pressed', i === s.led); x.onclick = () => { room.led(i); show(k); }; q.lastElementChild.append(x); }); pane.append(q); }
    if (k === 'fondo') { const q = el('<p>Elegí tu fondo</p><div class="walls"></div><p>Color de énfasis</p><div class="chips"></div>'), [, w, , c] = q.children; sys.walls.forEach((x, i) => { const n = Object.assign(document.createElement('button'), { type: 'button', ariaLabel: 'Fondo ' + (i + 1) }); n.style.background = x.css; n.setAttribute('aria-pressed', i === sys.wall()); n.onclick = () => { sys.wall(i); show(k); }; w.append(n); }); ['#0078d7', '#c4572c', '#107c10', '#744da9', '#c30052', '#4a5459'].forEach(x => { const n = Object.assign(document.createElement('button'), { type: 'button', ariaLabel: 'Color ' + x }); n.style.background = x; n.setAttribute('aria-pressed', x === sys.accent()); n.onclick = () => { sys.accent(x); show(k); }; c.append(n); }); pane.append(q); }
    if (k === 'sonido') { const q = el(`<label>Volumen<input id="vol" type="range" min="0" max="100" value="${Math.round(sys.vol() * 100)}"></label>`); q.oninput = e => { sys.vol(e.target.value / 100); setVolume(e.target.value / 100); }; q.onchange = () => sfx.note(); pane.append(q); }
    if (k === 'acerca') pane.append(el(`<p><b>PC de Jota</b></p><p>Hecha con Blender y Three.js. Corre adentro de la habitación, en tu navegador.</p><p class="tech">Placa de video de tu equipo: ${room.gpu}</p>`));
  }; b.querySelector('nav').onclick = e => { const n = e.target.closest('button'); if (n) show(n.dataset.k); }; show(at); return { again: k => show(k || at) };
}
function tareas(b, sys) {
  b.className += ' task'; b.innerHTML = '<div class="tabs"><button type="button" class="sel">Procesos</button><button type="button">Rendimiento</button></div><div></div>'; const pane = b.lastElementChild, tabs = [...b.querySelectorAll('.tabs button')], hist = []; let tab = 0, sel = null;
  const draw = () => {
    if (!b.isConnected) return clearInterval(t); const s = sys.room.stats(); hist.push(s.fps); if (hist.length > 60) hist.shift();
    if (!tab) { const L = sys.list(); if (!L.some(x => x.id === sel)) sel = null; pane.innerHTML = `<table><tr><th>Programa abierto</th><th>Estado</th></tr>${L.map(x => `<tr data-id="${x.id}" class="${x.id === sel ? 'sel' : ''}"><td>${icon(x.icon)} ${x.name}</td><td>${x.min ? 'Minimizado' : 'En ejecución'}</td></tr>`).join('')}</table><button type="button" class="btn" ${sel ? '' : 'disabled'}>Finalizar tarea</button>`; pane.onclick = e => { const r = e.target.closest('[data-id]'); if (r) { sel = r.dataset.id; draw(); } else if (e.target.matches('.btn') && sel) { sys.kill(sel); sel = null; draw(); } }; }
    else { pane.onclick = null; if (!pane.querySelector('canvas')) pane.innerHTML = '<h3>Cuadros por segundo de esta habitación</h3><canvas width="900" height="300"></canvas><p></p>'; const c = pane.querySelector('canvas'), x = c.getContext('2d'), m = Math.max(60, ...hist); x.fillStyle = '#fff'; x.fillRect(0, 0, 900, 300); x.strokeStyle = '#d6e6f2'; for (let i = 1; i < 6; i++) { x.strokeRect(-1, i * 50, 902, .01); x.strokeRect(i * 150, -1, .01, 302); } x.beginPath(); hist.forEach((v, i) => x.lineTo(900 - (hist.length - 1 - i) * 15.2, 295 - v / m * 280)); x.strokeStyle = '#1f7fd1'; x.lineWidth = 3; x.stroke(); pane.querySelector('p').textContent = `${Math.round(s.fps)} por segundo, ${s.tris.toLocaleString('es-AR')} triángulos en la escena`; }
  }; tabs.forEach((n, i) => { n.onclick = () => { tab = i; tabs.forEach((q, j) => q.classList.toggle('sel', i === j)); pane.innerHTML = ''; draw(); }; }); const t = setInterval(draw, 700); draw();
}
function calculadora(b) {
  b.className += ' calcu'; const K = ['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', ',', '⌫', '=']; b.innerHTML = `<output>0</output><div>${K.map(k => `<button type="button" class="${/[÷×−+=]/.test(k) ? 'op' : ''}">${k}</button>`).join('')}</div>`; const o = b.querySelector('output'); let cur = '0', acc = null, op = null, fresh = true;
  const val = () => parseFloat(cur.replace(',', '.')), put = n => { cur = Number.isFinite(n) ? String(+n.toPrecision(12)).replace('.', ',') : 'Error'; }, calc = () => { const y = val(); acc = op === '+' ? acc + y : op === '−' ? acc - y : op === '×' ? acc * y : op === '÷' ? acc / y : y; };
  const hit = k => { if (/\d/.test(k)) { cur = fresh || cur === '0' ? k : (cur + k).slice(0, 14); fresh = false; } else if (k === ',') { if (fresh) cur = '0'; if (!cur.includes(',')) cur += ','; fresh = false; } else if (k === 'C') { cur = '0'; acc = op = null; fresh = true; } else if (k === '⌫') { cur = fresh ? cur : cur.slice(0, -1) || '0'; } else if (k === '±') put(-val()); else if (k === '%') put(val() / 100); else { if (!fresh || op === null || k === '=') { if (op && !(fresh && k !== '=')) calc(); else acc = val(); put(acc); } op = k === '=' ? null : k; fresh = true; } o.textContent = cur; };
  b.querySelector('div').onclick = e => { if (e.target.matches('button')) hit(e.target.textContent); }; b.tabIndex = 0; b.onkeydown = e => { const k = { '*': '×', '/': '÷', '-': '−', Enter: '=', '.': ',', Backspace: '⌫' }[e.key] ?? e.key; if (K.includes(k)) { e.preventDefault(); hit(k); } }; setTimeout(() => b.focus({ preventScroll: true }), 50);
}
function notas(b) { b.className += ' note'; const t = document.createElement('textarea'); t.id = 'notepad'; t.setAttribute('aria-label', 'Texto'); t.placeholder = 'Escribí algo. Queda guardado en tu navegador.'; try { t.value = localStorage.getItem('nota') ?? ''; } catch {} t.oninput = () => { try { localStorage.setItem('nota', t.value); } catch {} }; b.append(t); setTimeout(() => t.focus({ preventScroll: true }), 50); }
function paint(b) {
  b.className += ' pain'; const cs = ['#1b1b1b', '#e2483d', '#f28c28', '#f2c632', '#3aa655', '#2f86d6', '#744da9', '#ffffff']; b.innerHTML = `<div class="tools">${cs.map((c, i) => `<button type="button" style="background:${c}" aria-label="Color ${i + 1}" aria-pressed="${!i}"></button>`).join('')}<label>Grosor<input id="p-w" type="range" min="2" max="50" value="8"></label><button type="button" class="btn">Borrar todo</button></div><canvas width="1200" height="640"></canvas>`;
  const c = b.querySelector('canvas'), x = c.getContext('2d'); let col = cs[0], last = null; const clr = () => { x.fillStyle = '#fff'; x.fillRect(0, 0, 1200, 640); }; clr(); x.lineCap = 'round';
  b.querySelector('.tools').onclick = e => { const n = e.target.closest('button'); if (!n) return; if (n.matches('.btn')) return clr(); col = n.style.background; b.querySelectorAll('.tools button').forEach(q => q.setAttribute('aria-pressed', q === n)); };
  const pt = e => [e.offsetX / c.offsetWidth * 1200, e.offsetY / c.offsetHeight * 640]; c.onpointerdown = e => { c.setPointerCapture(e.pointerId); last = pt(e); c.onpointermove(e); }; c.onpointermove = e => { if (!last) return; const p = pt(e); x.strokeStyle = col; x.lineWidth = +b.querySelector('#p-w').value; x.beginPath(); x.moveTo(...last); x.lineTo(p[0] + .01, p[1]); x.stroke(); last = p; }; c.onpointerup = c.onpointercancel = () => { last = null; };
}
function minas(b) {
  b.className += ' mines'; const N = 9, B = 10; let g, first, over, t0, held; b.innerHTML = '<div class="hud"><span></span><button type="button" class="btn">Nuevo</button><span></span></div><div class="grid"></div><p class="tech">Botón derecho, o mantener apretado, para marcar una mina.</p>'; const [a, c] = b.querySelectorAll('.hud span'), grid = b.querySelector('.grid');
  const near = i => { const x = i % N, y = i / N | 0, o = []; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) if ((u || v) && x + u >= 0 && x + u < N && y + v >= 0 && y + v < N) o.push(i + u + v * N); return o; }, COL = ['', '#0000d0', '#107c10', '#d01010', '#00107a', '#7a1010', '#107a7a', '#222', '#777'];
  const draw = () => { a.textContent = 'Minas: ' + (B - g.filter(q => q.f).length); c.textContent = over || (t0 ? Math.floor((Date.now() - t0) / 1000) + ' s' : '0 s'); [...grid.children].forEach((n, i) => { const q = g[i]; n.className = q.o ? 'o' : ''; n.textContent = q.f && !q.o ? '⚑' : q.o ? (q.m ? '✹' : q.n || '') : ''; n.style.color = q.f && !q.o ? '#c4201c' : COL[q.n] || '#222'; }); };
  const reset = () => { g = Array.from({ length: N * N }, () => ({})); first = true; over = ''; t0 = 0; grid.innerHTML = g.map((_, i) => `<button type="button" data-i="${i}" aria-label="Casilla ${i + 1}"></button>`).join(''); draw(); };
  const dig = i => { const q = g[i]; if (over || q.f || q.o) return; if (first) { first = false; t0 = Date.now(); const safe = new Set([i, ...near(i)]); let k = B; while (k) { const j = Math.random() * N * N | 0; if (!g[j].m && !safe.has(j)) { g[j].m = 1; k--; } } g.forEach((z, j) => { z.n = near(j).filter(w => g[w].m).length; }); } const st = [i]; while (st.length) { const j = st.pop(), z = g[j]; if (z.o || z.f) continue; z.o = 1; if (z.m) { over = 'Perdiste'; g.forEach(w => { if (w.m) w.o = 1; }); break; } if (!z.n) st.push(...near(j)); } if (!over && g.filter(z => !z.o).length === B) over = 'Ganaste'; if (over) sfx.note(); draw(); }, flag = i => { if (!over && !g[i].o) { g[i].f = !g[i].f; draw(); } };
  grid.onclick = e => { const i = e.target.dataset.i; if (i && !held) dig(+i); held = false; }; grid.oncontextmenu = e => { e.preventDefault(); if (e.target.dataset.i && !held) flag(+e.target.dataset.i); }; let tm; grid.onpointerdown = e => { held = false; if (e.pointerType === 'touch') tm = setTimeout(() => { held = true; flag(+e.target.dataset.i); }, 420); }; grid.onpointerup = grid.onpointercancel = () => clearTimeout(tm); b.querySelector('.btn').onclick = reset; const iv = setInterval(() => { if (!b.isConnected) clearInterval(iv); else if (t0 && !over) draw(); }, 1000); reset();
}
export const APPS = {
  explorador: { n: 'Explorador de archivos', i: 'carpeta', f: explorador, w: 1130, h: 590 }, documento: { n: 'Currículum', i: 'doc', f: documento, w: 900, h: 640 }, navegador: { n: 'Navegador', i: 'web', f: navegador, w: 960, h: 560 }, correo: { n: 'Correo', i: 'correo', f: correo, w: 840, h: 540 },
  terminal: { n: 'Símbolo del sistema', i: 'terminal', f: terminal, w: 900, h: 500 }, fotos: { n: 'Fotos', i: 'imagen', f: fotos, w: 880, h: 620 }, config: { n: 'Configuración', i: 'config', f: config, w: 900, h: 560 }, tareas: { n: 'Administrador de tareas', i: 'tareas', f: tareas, w: 800, h: 540 },
  calculadora: { n: 'Calculadora', i: 'calc', f: calculadora, w: 400, h: 560 }, notas: { n: 'Bloc de notas', i: 'notas', f: notas, w: 760, h: 480 }, paint: { n: 'Pintar', i: 'paint', f: paint, w: 1000, h: 620 }, minas: { n: 'Buscaminas', i: 'minas', f: minas, w: 470, h: 620 },
};
