// La computadora: encendido, arranque, bloqueo, inicio de sesion, escritorio, ventanas y apagado.
// Todo vive en #os (se usa de cerca) y se redibuja en un canvas para verlo desde lejos en el monitor 3D.
import { projects } from './datos.js';
import { sfx, setVolume } from './sonido.js';
import { icon } from './iconos.js';
import { APPS } from './programas.js';

const WALLS = [
  { css: 'url(fotos/monitor.jpg) center/cover' }, { css: 'linear-gradient(125deg,#06213f,#0b4f8a 45%,#4fb4e6)', s: ['#06213f', '#0b4f8a', '#4fb4e6'] }, { css: 'linear-gradient(125deg,#2a0f08,#a8431a 50%,#ffb657)', s: ['#2a0f08', '#a8431a', '#ffb657'] },
  { css: 'linear-gradient(125deg,#0c1f17,#1f6b4a 50%,#a8dba0)', s: ['#0c1f17', '#1f6b4a', '#a8dba0'] }, { css: 'linear-gradient(125deg,#160c2b,#5a2f8f 50%,#ef8fb4)', s: ['#160c2b', '#5a2f8f', '#ef8fb4'] },
];
const DESK = [['Este equipo', 'equipo', 'explorador', 'equipo'], ['Proyectos', 'carpeta', 'explorador', 'proyectos'], ['Currículum', 'doc', 'documento', 'curriculum'], ['Contacto', 'correo', 'correo'], ['Navegador', 'web', 'navegador'], ['Papelera', 'papelera', 'explorador', 'papelera'],
  ['Símbolo del sistema', 'terminal', 'terminal'], ['Fotos', 'imagen', 'fotos'], ['Pintar', 'paint', 'paint'], ['Buscaminas', 'minas', 'minas']];
const PINS = ['explorador', 'navegador', 'correo', 'terminal'];
const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} }, load = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };

export function desktop(el, room, { calm, wallpaper, onStage, onPaint }) {
  const touch = () => innerWidth <= 760 || matchMedia('(pointer: coarse)').matches, wins = new Map(), T = calm ? .12 : 1;
  let stage = 'off', timers = [], z = 1, count = 0, wall = Math.min(WALLS.length - 1, +load('fondo', 0) || 0), accent = load('color', '#0078d7'), vol = .5, queue = [], greeted = false, spin = 0;
  if (!/^#[0-9a-f]{6}$/.test(accent)) accent = '#0078d7';
  const later = (f, ms) => timers.push(setTimeout(f, ms * T)), halt = () => { timers.forEach(clearTimeout); timers = []; };
  const hour = () => new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false }), day = o => { const s = new Date().toLocaleDateString('es-AR', o); return s[0].toUpperCase() + s.slice(1); };

  el.innerHTML = `<div class="stage off"><button type="button" class="on">${icon('apagar')}<span>Encender</span></button></div>
<div class="stage post"><pre></pre></div>
<div class="stage logo">${icon('inicio')}<div class="spin"><i></i><i></i><i></i><i></i><i></i></div><p></p></div>
<button type="button" class="stage lock"><time></time><span></span><small>Tocá o apretá Enter para entrar</small></button>
<div class="stage login"><div class="who">${icon('persona')}</div><h2>Jota</h2><button type="button">Iniciar sesión</button><div class="spin"><i></i><i></i><i></i><i></i><i></i></div></div>
<div class="stage desk"><div class="icons"></div><div class="wins"></div><div class="snap" hidden></div><div class="band" hidden></div>
<div class="start" hidden><nav><button type="button" data-a="user" aria-label="Sobre mí" title="Sobre mí">${icon('persona')}</button><button type="button" data-a="config" aria-label="Configuración" title="Configuración">${icon('config')}</button><button type="button" data-a="power" aria-label="Inicio/Apagado" title="Inicio/Apagado">${icon('apagar')}</button></nav><div class="all"></div><div class="tiles"></div><div class="pw" hidden><button type="button" data-p="sleep">Suspender</button><button type="button" data-p="off">Apagar</button><button type="button" data-p="restart">Reiniciar</button></div></div>
<div class="fly" hidden></div><div class="menu" hidden></div>
<div class="bar"><button type="button" class="ini" aria-label="Inicio">${icon('inicio')}</button><label class="find">${icon('lupa')}<input id="find" aria-label="Buscar" placeholder="Escribí acá para buscar" autocomplete="off" spellcheck="false"></label><div class="tabs"></div><div class="tray"><button type="button" data-f="red" aria-label="Red">${icon('red')}</button><button type="button" data-f="volumen" aria-label="Volumen">${icon('volumen')}</button><button type="button" data-f="reloj" class="clock"><span></span><span></span></button><button type="button" class="peek" aria-label="Mostrar escritorio"></button></div></div></div>`;
  const $ = s => el.querySelector(s), bar = $('.bar'), start = $('.start'), fly = $('.fly'), menu = $('.menu'), tabs = $('.tabs'), find = $('#find'), layer = $('.wins'), icons = $('.icons');
  icons.innerHTML = DESK.map(([n, i], q) => `<button type="button" data-i="${q}">${icon(i)}<span>${n}</span></button>`).join('');
  const look = () => { el.style.setProperty('--wall', WALLS[wall].css); el.style.setProperty('--ac', accent); paint(); };
  const clock = () => { $('.clock').children[0].textContent = $('.lock time').textContent = hour(); $('.clock').children[1].textContent = new Date().toLocaleDateString('es-AR'); $('.lock span').textContent = day({ weekday: 'long', day: 'numeric', month: 'long' }); };
  let minute = ''; setInterval(() => { if (minute !== hour()) { minute = hour(); clock(); paint(); } }, 4000);

  // ---------- etapas ----------
  const set = s => { stage = s; el.dataset.stage = s; if (s !== 'logo') clearInterval(spin); closePops(); onStage(s); paint(); setTimeout(focusStage, 30); };
  const focusStage = () => { if (el.hidden) return; ({ off: $('.off button'), lock: $('.lock'), login: $('.login button') })[stage]?.focus({ preventScroll: true }); };
  const LINES = () => [`BIOS de la pieza de Jota`, ``, `Memoria ................ correcta`, `Disco .................. correcto`, `Teclado y mouse ........ conectados`, `Video .................. ${room.gpu}`, ``, `Iniciando el sistema`];
  let shown = 0;
  const boot = () => {
    halt(); closeAll(); shown = 0; set('post'); sfx.boot(); $('.post pre').textContent = '';
    LINES().forEach((_, i) => later(() => { shown = i + 1; $('.post pre').textContent = LINES().slice(0, shown).join('\n'); paint(); }, 350 + i * 170));
    later(() => { $('.logo p').textContent = ''; set('logo'); spin = setInterval(paint, 90); }, 2100); later(() => lock(), 5600);
  };
  const lock = () => { halt(); clock(); el.classList.remove('busy'); set('lock'); };
  const login = () => { halt(); el.classList.remove('busy'); set('login'); };
  const enter = () => { if (stage !== 'login' || el.classList.contains('busy')) return; el.classList.add('busy'); $('.login button').textContent = 'Te damos la bienvenida'; later(() => { el.classList.remove('busy'); $('.login button').textContent = 'Iniciar sesión'; set('desk'); sfx.hello(); const q = queue; queue = []; if (q.length) q.forEach(a => open(...a)); else if (!greeted && !wins.size) open('explorador', 'proyectos'); greeted = true; }, 1300); };
  const down = again => { if (stage === 'off') return; halt(); closeAll(); $('.logo p').textContent = again ? 'Reiniciando' : 'Apagando'; set('logo'); spin = setInterval(paint, 90); later(() => { if (again) boot(); else { set('off'); sfx.power(false); } }, 1900); };
  const sleep = () => { halt(); set('sleep'); sfx.power(false); };
  const power = () => { if (stage === 'off') { sfx.power(true); boot(); } else if (stage === 'sleep') { sfx.power(true); lock(); } else down(false); return stage; };
  const cut = () => { halt(); closeAll(); set('off'); };
  $('.off').onclick = () => { if (!room.current()) return room.strip(); power(); };
  $('.post').onclick = $('.logo').onclick = () => { if (stage === 'post' || (stage === 'logo' && !$('.logo p').textContent)) lock(); };
  $('.lock').onclick = () => { sfx.click(); login(); }; $('.login button').onclick = () => { sfx.click(); enter(); };

  // ---------- ventanas ----------
  const W = () => el.offsetWidth, H = () => el.offsetHeight - bar.offsetHeight, front = id => { const w = wins.get(id); if (!w) return; w.min = false; w.el.hidden = false; w.el.style.zIndex = ++z; for (const [k, v] of wins) { v.el.classList.toggle('act', k === id); } drawTabs(); };
  const top = () => { let b = null; for (const [k, w] of wins) if (!w.min && (!b || +w.el.style.zIndex > +wins.get(b).el.style.zIndex)) b = k; return b; };
  const drawTabs = () => { const t = top(); tabs.innerHTML = [...new Set([...PINS, ...wins.keys()])].map(k => `<button type="button" data-k="${k}" class="${wins.has(k) ? 'open' : ''} ${k === t ? 'act' : ''}" aria-label="${APPS[k].n}" title="${APPS[k].n}">${icon(APPS[k].i)}</button>`).join(''); paint(); };
  const close = id => { wins.get(id)?.el.remove(); wins.delete(id); const t = top(); t ? front(t) : drawTabs(); }, closeAll = () => { wins.forEach(w => w.el.remove()); wins.clear(); drawTabs(); };
  const minimize = id => { const w = wins.get(id); w.min = true; w.el.hidden = true; const t = top(); t ? front(t) : drawTabs(); };
  const place = (w, m) => { if (m && !w.mode) w.old = [w.el.style.left, w.el.style.top, w.el.style.width, w.el.style.height]; w.mode = m; w.el.classList.toggle('max', m === 'max'); if (!m) [w.el.style.left, w.el.style.top, w.el.style.width, w.el.style.height] = w.old; else Object.assign(w.el.style, { left: m === 'right' ? W() / 2 + 'px' : 0, top: 0, width: (m === 'max' ? W() : W() / 2) + 'px', height: H() + 'px' }); paint(); };
  const open = (k, arg) => {
    if (!Object.hasOwn(APPS, k)) return; if (stage !== 'desk') { queue = [[k, arg]]; if (stage === 'off' || stage === 'sleep') { if (room.current()) power(); } return; }
    closePops(); if (wins.has(k)) { front(k); wins.get(k).api?.again?.(arg); return; }
    const a = APPS[k], w = document.createElement('div'), i = count++ % 5, ww = Math.min(a.w, W() - 20), hh = Math.min(a.h, H() - 16); w.className = 'win'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', a.n);
    Object.assign(w.style, { left: Math.max(8, Math.min(W() - ww - 12, 272 + i * 34)) + 'px', top: Math.max(4, Math.min(H() - hh - 8, 24 + i * 28)) + 'px', width: ww + 'px', height: hh + 'px' });
    w.innerHTML = `<div class="tit">${icon(a.i)}<span>${a.n}</span><button type="button" aria-label="Minimizar"><svg viewBox="0 0 10 10"><path d="M0 5h10"/></svg></button><button type="button" aria-label="Maximizar"><svg viewBox="0 0 10 10"><path d="M.5.5h9v9h-9z"/></svg></button><button type="button" class="x" aria-label="Cerrar"><svg viewBox="0 0 10 10"><path d="m0 0 10 10M10 0 0 10"/></svg></button></div><div class="body"></div><i class="size"></i>`;
    layer.append(w); const it = { el: w, name: a.n, icon: a.i, min: false, mode: null }; wins.set(k, it); const head = w.firstElementChild, [bm, bx, bc] = head.querySelectorAll('button'), body = w.children[1]; body.dataset.app = k;
    it.api = a.f(body, sys, arg); w.addEventListener('pointerdown', () => { if (top() !== k) front(k); }, true); bm.onclick = () => minimize(k); bx.onclick = () => place(it, it.mode === 'max' ? null : 'max'); bc.onclick = () => close(k); head.ondblclick = e => { if (!e.target.closest('button')) bx.click(); };
    const s = () => el.getBoundingClientRect().width / el.offsetWidth;
    head.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || innerWidth <= 760) return; const q = s(), x = e.clientX, y = e.clientY, r = el.getBoundingClientRect(); let l = w.offsetLeft, t = w.offsetTop, snap = null, moved = false; head.setPointerCapture(e.pointerId);
      head.onpointermove = m => { const dx = (m.clientX - x) / q, dy = (m.clientY - y) / q; if (!moved && Math.hypot(dx, dy) < 5) return; if (!moved && it.mode) { const f = (x - r.left) / q / W(); place(it, null); l = (x - r.left) / q - w.offsetWidth * f; t = 0; w.style.top = 0; } moved = true;
        w.style.left = Math.max(120 - w.offsetWidth, Math.min(W() - 120, l + dx)) + 'px'; w.style.top = Math.max(0, Math.min(H() - 40, t + dy)) + 'px'; const px = (m.clientX - r.left) / q, py = (m.clientY - r.top) / q; snap = py < 6 ? 'max' : px < 8 ? 'left' : px > W() - 8 ? 'right' : null;
        const g = $('.snap'); g.hidden = !snap; if (snap) Object.assign(g.style, { left: snap === 'right' ? '50%' : 0, width: snap === 'max' ? '100%' : '50%', height: H() + 'px' }); };
      head.onpointerup = head.onpointercancel = () => { head.onpointermove = head.onpointerup = head.onpointercancel = null; $('.snap').hidden = true; if (snap) place(it, snap); else paint(); };
    });
    const grip = w.lastElementChild; grip.addEventListener('pointerdown', e => { const q = s(), x = e.clientX, y = e.clientY, a0 = w.offsetWidth, b0 = w.offsetHeight; it.mode = null; w.classList.remove('max'); grip.setPointerCapture(e.pointerId); grip.onpointermove = m => { w.style.width = Math.max(330, a0 + (m.clientX - x) / q) + 'px'; w.style.height = Math.max(240, b0 + (m.clientY - y) / q) + 'px'; }; grip.onpointerup = grip.onpointercancel = () => { grip.onpointermove = null; paint(); }; });
    front(k);
  };
  tabs.onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; sfx.click(); closePops(); !wins.has(k) ? open(k) : top() === k ? minimize(k) : front(k); };
  const sys = {
    room, open, touch, walls: WALLS, close: b => close(b.dataset.app), kill: close, title: (b, t) => { b.previousElementSibling.children[1].textContent = t; }, list: () => [...wins].map(([id, w]) => ({ id, name: w.name, icon: w.icon, min: w.min })),
    wall: i => { if (i !== undefined) { wall = i; save('fondo', i); look(); } return wall; }, accent: c => { if (c) { accent = c; save('color', c); look(); } return accent; }, vol: v => { if (v !== undefined) vol = v; return vol; }, shutdown: () => down(false), restart: () => down(true),
  };

  // ---------- escritorio: iconos, seleccion, menu contextual ----------
  const run = b => { const d = DESK[+b.dataset.i]; open(d[2], d[3]); }, pick = b => icons.querySelectorAll('button').forEach(n => n.classList.toggle('sel', n === b));
  icons.onclick = e => { const b = e.target.closest('button'); if (!b) return; sfx.click(); pick(b); if (touch() || e.detail === 0) run(b); }; icons.ondblclick = e => { const b = e.target.closest('button'); if (b && !touch()) run(b); };
  const pos = e => { const r = el.getBoundingClientRect(), q = r.width / el.offsetWidth; return [(e.clientX - r.left) / q, (e.clientY - r.top) / q]; };
  $('.desk').addEventListener('pointerdown', e => {
    if (!e.target.closest('.start,.fly,.menu,.bar')) closePops(); if (e.target.closest('.win,.bar,.start,.fly,.menu,.icons button') || e.button) return; pick(null); const [x, y] = pos(e), b = $('.band'), d = $('.desk'); d.setPointerCapture(e.pointerId);
    d.onpointermove = m => { const [u, v] = pos(m), r = [Math.min(x, u), Math.min(y, v), Math.abs(u - x), Math.abs(v - y)]; b.hidden = false; Object.assign(b.style, { left: r[0] + 'px', top: r[1] + 'px', width: r[2] + 'px', height: r[3] + 'px' }); icons.querySelectorAll('button').forEach(n => { const nx = n.offsetLeft + icons.offsetLeft, ny = n.offsetTop + icons.offsetTop; n.classList.toggle('sel', nx < r[0] + r[2] && nx + n.offsetWidth > r[0] && ny < r[1] + r[3] && ny + n.offsetHeight > r[1]); }); };
    d.onpointerup = d.onpointercancel = () => { b.hidden = true; d.onpointermove = d.onpointerup = d.onpointercancel = null; };
  });
  el.addEventListener('contextmenu', e => { if (e.target.closest('input,textarea,.page,.mines')) return; e.preventDefault(); if (stage !== 'desk' || e.target.closest('.win,.start,.fly,.menu')) return; closePops(); const onBar = e.target.closest('.bar'), [x, y] = pos(e); menu.innerHTML = (onBar ? [['tareas', 'Administrador de tareas'], ['config:habitacion', 'Configuración']] : [['', 'Actualizar'], ['explorador:proyectos', 'Abrir Proyectos'], ['terminal', 'Símbolo del sistema'], ['config:fondo', 'Cambiar fondo y colores']]).map(([a, n]) => `<button type="button" data-o="${a}">${n}</button>`).join(''); menu.hidden = false; menu.style.left = Math.min(x, W() - menu.offsetWidth - 4) + 'px'; menu.style.top = Math.min(y, el.offsetHeight - menu.offsetHeight - 4) + 'px'; });
  menu.onclick = e => { const o = e.target.dataset.o; if (o === undefined) return; closePops(); if (o) open(...o.split(':')); else { icons.style.opacity = 0; setTimeout(() => { icons.style.opacity = 1; }, 120); } };

  // ---------- inicio, busqueda, bandeja ----------
  const closePops = () => { start.hidden = fly.hidden = menu.hidden = true; $('.pw').hidden = true; $('.ini').classList.remove('act'); find.value = ''; };
  const listAll = q => { const n = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), f = n(q); const A = Object.entries(APPS).map(([k, a]) => [a.n, a.i, k, '']), P = q ? [...projects.map(p => [p.n, 'carpeta', 'explorador', 'proyectos']), ['Sobre mí', 'doc', 'documento', 'sobremi'], ['Experiencia', 'doc', 'documento', 'experiencia'], ['Formación', 'doc', 'documento', 'formacion'], ['Tecnologías', 'doc', 'documento', 'tecnologias']] : []; const L = [...A, ...P].filter(x => n(x[0]).includes(f)).sort((a, b) => a[0].localeCompare(b[0], 'es')); $('.all').innerHTML = L.map(([a, i, k, g]) => `<button type="button" data-o="${k}${g ? ':' + g : ''}">${icon(i)}${a}</button>`).join('') || '<p>No encontré nada con ese nombre.</p>'; };
  $('.tiles').innerHTML = [['explorador:proyectos', 'carpeta', 'Proyectos', 'w'], ['documento:curriculum', 'doc', 'Currículum', ''], ['correo', 'correo', 'Contacto', ''], ['documento:experiencia', 'doc', 'Experiencia', ''], ['documento:formacion', 'doc', 'Formación', ''], ['navegador', 'web', 'Mis sitios', 'w'], ['config:habitacion', 'config', 'La habitación', ''], ['minas', 'minas', 'Buscaminas', '']].map(([o, i, n, c]) => `<button type="button" data-o="${o}" class="${c}">${icon(i)}<span>${n}</span></button>`).join('');
  const showStart = v => { closeTo(start); start.hidden = !v; $('.ini').classList.toggle('act', v); if (v) listAll(''); }, closeTo = k => { const was = k.hidden, q = find.value; closePops(); k.hidden = was; find.value = q; };
  $('.ini').onclick = () => { sfx.click(); showStart(start.hidden); if (!start.hidden && !touch()) find.focus({ preventScroll: true }); };
  find.onfocus = () => { if (start.hidden) showStart(true); }; find.oninput = () => { if (start.hidden) showStart(true); listAll(find.value); }; find.onkeydown = e => { if (e.key === 'Enter') { const b = $('.all button'); if (b) { find.blur(); open(...b.dataset.o.split(':')); } } };
  start.onclick = e => { const b = e.target.closest('button'); if (!b) return; sfx.click(); const { o, a, p } = b.dataset; if (o) return open(...o.split(':')); if (a === 'user') open('documento', 'sobremi'); if (a === 'config') open('config'); if (a === 'power') $('.pw').hidden = !$('.pw').hidden; if (p) ({ sleep, off: () => down(false), restart: () => down(true) })[p](); };
  const FLY = {
    red: () => '<h3>Red</h3><p>Conectado al wifi de casa.</p>', volumen: () => `<h3>Volumen</h3><input id="fvol" type="range" min="0" max="100" value="${Math.round(vol * 100)}" aria-label="Volumen"><button type="button" class="btn">Música</button>`,
    reloj: () => { const d = new Date(), y = d.getFullYear(), m = d.getMonth(), f = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(); return `<b class="hh">${hour()}</b><p>${day({ weekday: 'long', day: 'numeric', month: 'long' })}</p><div class="cal">${['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'].map(x => `<i>${x}</i>`).join('')}${'<span></span>'.repeat(f)}${Array.from({ length: n }, (_, i) => `<span class="${i + 1 === d.getDate() ? 'hoy' : ''}">${i + 1}</span>`).join('')}</div>`; },
  };
  $('.tray').onclick = e => { const b = e.target.closest('button'); if (!b) return; sfx.click(); if (b.matches('.peek')) { const any = [...wins.values()].some(w => !w.min); closePops(); wins.forEach(w => { w.min = any; w.el.hidden = any; }); const t = top(); return t ? front(t) : drawTabs(); } const k = b.dataset.f, same = !fly.hidden && fly.dataset.k === k; closePops(); if (same) return; fly.dataset.k = k; fly.className = 'fly'; fly.innerHTML = FLY[k](); fly.hidden = false; };
  fly.oninput = e => { vol = e.target.value / 100; setVolume(vol); }; fly.onclick = e => { if (e.target.matches('.btn')) room.music(); };
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && !(start.hidden && fly.hidden && menu.hidden)) { e.stopPropagation(); closePops(); } if (e.key === 'Enter' && stage === 'login' && e.target.tagName !== 'BUTTON') enter(); });
  el.addEventListener('pointerdown', () => sfx.tick());

  // ---------- dibujo para el monitor visto de lejos ----------
  const cache = {}, pic = k => { if (!cache[k]) { const i = cache[k] = new Image(); i.onload = () => { i.ok = 1; paint(); }; i.src = 'data:image/svg+xml,' + encodeURIComponent(icon(k).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" color="#fff"')); } return cache[k]; };
  let due = 0; const paint = () => { if (!due) due = requestAnimationFrame(() => { due = 0; onPaint(draw); }); };
  const draw = (x, w, h) => {
    const font = (s, b = 400) => { x.font = `${b} ${s}px "Segoe UI",Figtree,system-ui,sans-serif`; }, pc = (k, a, b, s) => { const i = pic(k); if (i.ok) x.drawImage(i, a, b, s, s); }, bg = () => { const q = WALLS[wall]; if (q.s) { const g = x.createLinearGradient(w * .1, 0, w * .8, h); q.s.forEach((c, i) => g.addColorStop(i / 2, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); } else x.drawImage(wallpaper, 0, 0, w, h); };
    x.textAlign = 'left'; x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    if (stage === 'post') { x.fillStyle = '#d6d6d6'; x.font = '26px "JetBrains Mono",monospace'; LINES().slice(0, shown).forEach((s, i) => x.fillText(s, 60, 90 + i * 40)); }
    if (stage === 'logo') { x.fillStyle = accent; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) x.fillRect(w / 2 - 74 + a * 78, 220 + b * 78, 70, 70); const t = performance.now() / 1000; x.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const p = ((t * .55 - i * .055) % 1 + 1) % 1, a = -Math.PI / 2 + Math.PI * 2 * (p < .5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2); x.beginPath(); x.arc(w / 2 + Math.cos(a) * 32, 540 + Math.sin(a) * 32, 5, 0, 7); x.fill(); } font(30); x.textAlign = 'center'; x.fillText($('.logo p').textContent, w / 2, 650); }
    if (stage === 'lock') { bg(); x.fillStyle = '#fff'; font(150, 300); x.fillText(hour(), 70, h - 170); font(52, 400); x.fillText(day({ weekday: 'long', day: 'numeric', month: 'long' }), 78, h - 90); }
    if (stage === 'login') { bg(); x.fillStyle = '#0008'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff30'; x.beginPath(); x.arc(w / 2, 260, 105, 0, 7); x.fill(); pc('persona', w / 2 - 62, 198, 124); x.fillStyle = '#fff'; x.textAlign = 'center'; font(62, 300); x.fillText('Jota', w / 2, 450); x.fillStyle = '#ffffff30'; x.fillRect(w / 2 - 130, 500, 260, 58); x.fillStyle = '#fff'; font(26); x.fillText('Iniciar sesión', w / 2, 538); }
    if (stage === 'desk') {
      bg(); DESK.forEach(([n, i], q) => { const a = 18 + Math.floor(q / 6) * 122, b = 16 + q % 6 * 114; pc(i, a + 32, b, 52); x.fillStyle = '#fff'; x.textAlign = 'center'; font(17); x.fillText(n.slice(0, 13), a + 58, b + 78); }); x.textAlign = 'left';
      [...wins.values()].filter(q => !q.min).sort((a, b) => a.el.style.zIndex - b.el.style.zIndex).forEach(q => { const e = q.el, k = innerWidth <= 760 ? null : [parseFloat(e.style.left), parseFloat(e.style.top), parseFloat(e.style.width), parseFloat(e.style.height)], [a, b, c, d] = k ?? [230, 30, 1060, 640], dark = e.querySelector('.term'); x.fillStyle = '#0006'; x.fillRect(a - 3, b - 1, c + 8, d + 8); x.fillStyle = dark ? '#0c0c0c' : '#fff'; x.fillRect(a, b, c, d); x.fillStyle = accent; x.fillRect(a, b, c, 38); pc(q.icon, a + 8, b + 7, 24); x.fillStyle = '#fff'; font(20); x.fillText(e.querySelector('.tit span').textContent, a + 42, b + 26); x.fillText('–   □   ×', a + c - 112, b + 26); x.fillStyle = dark ? '#ccc' : '#c9d2da'; for (let i = 0; i < Math.min(12, (d - 80) / 34); i++) x.fillRect(a + 26, b + 66 + i * 34, (c - 60) * (.45 + .5 * Math.abs(Math.sin(i * 2.3 + c))), dark ? 4 : 9); });
      x.fillStyle = '#101820f0'; x.fillRect(0, h - 54, w, 54); pc('inicio', 16, h - 40, 26); x.fillStyle = '#ffffff22'; x.fillRect(58, h - 54, 320, 54); [...tabs.children].forEach((t, i) => { const k = t.dataset.k; if (wins.has(k)) { x.fillStyle = accent; x.fillRect(396 + i * 58, h - 4, 44, 4); } pc(APPS[k].i, 402 + i * 58, h - 43, 32); }); x.fillStyle = '#fff'; font(19); x.textAlign = 'center'; x.fillText(hour(), w - 74, h - 31); font(16); x.fillText(new Date().toLocaleDateString('es-AR'), w - 74, h - 11);
    }
  };
  drawTabs(); clock(); el.dataset.stage = 'off'; look(); set('off');
  return { open, power, cut, boot, focus: focusStage, get stage() { return stage; }, skip: () => { if (stage === 'post' || stage === 'logo') lock(); }, login: () => { login(); enter(); } };
}
