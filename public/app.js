import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { projects, tech, career } from './datos.js';
import { sfx, music, setVolume } from './sonido.js';
import { desktop } from './escritorio.js';
import { tele } from './tele.js';
import { casa as armarCasa, NAMES as NCASA } from './casa.js';

// curva de tono propia: negros sin aplastar, luces suaves y color fiel
{ const c = THREE.ShaderChunk.tonemapping_pars_fragment, i = c.indexOf('vec3 NeutralToneMapping'), j = c.indexOf('{', i); THREE.ShaderChunk.tonemapping_pars_fragment = c.slice(0, j + 1) + 'color*=toneMappingExposure;vec3 k=1.-exp(-color*1.12);float l=dot(color,vec3(.2126,.7152,.0722)),m=1.-exp(-l*1.12);return clamp(mix(k,color*(m/max(l,1e-4)),.35),0.,1.);' + c.slice(j + 1); }
const $ = id => document.getElementById(id), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
const small = Math.min(screen.width, screen.height) < 700, narrow = () => innerWidth <= 760;

// ---------- contenido en HTML (lo lee el escritorio, las tarjetas y la version sin 3D) ----------
$('plist').innerHTML = projects.map(p => `<article><h3>${p.n}</h3><p class="meta">${p.s}</p><p>${p.d}</p><ul>${p.p.map(x => `<li>${x}</li>`).join('')}</ul><p class="tech">${p.t}</p>${p.l.map(([a, u]) => `<p><a href="${u}">${a}</a></p>`).join('')}</article>`).join('');
$('elist').innerHTML = career.map(c => `<article><h3>${c.r}</h3><p class="meta">${c.h}, ${c.y.toLowerCase()}</p><p>${c.p}</p></article>`).join('');
$('tech').innerHTML = tech.map(([a, b]) => `<article><h3>${a}</h3><p>${b}</p></article>`).join('');

// ---------- puntos de vista, en coordenadas de Blender (metros) ----------
const VIEWS = {
  proyectos:   { label: 'Proyectos', tip: 'Usar la computadora', pin: [.735, 2.17, 1.06], at: [.735, 2.18, 1.04], from: [0, -1, .03], size: [.8, .43] },
  experiencia: { label: 'Experiencia', tip: 'Prender la tele', pin: [.62, 2.4, 1.62], at: [.62, 2.42, 1.575], from: [.04, -1, -.1], size: [1.22, .7], side: 150 },
  tecnologias: { label: 'Tecnologías', tip: 'La PC', pin: [.15, 1.9, 1.0], at: [.17, 1.95, .98], from: [.5, -1, .16], size: [.62, .6], card: 1 },
  sobremi:     { label: 'Sobre mí', tip: 'El cuadro', pin: [1.42, 2.46, 1.2], at: [1.49, 2.47, 1.16], from: [-.06, -1, .06], size: [.72, .5], card: 1 },
  formacion:   { label: 'Formación', tip: 'Los lápices', pin: [1.318, 2.265, .9], at: [1.318, 2.265, .84], from: [-.14, -1, .35], size: [.36, .34], card: 1 },
  contacto:    { label: 'Contacto', tip: 'La caja', pin: [1.19, 2.3, .83], at: [1.19, 2.34, .83], from: [.04, -1, .62], size: [.36, .36], card: 1 },
};
const EXTRA = [['auriculares', [.06, 1.52, .95]], ['puerta', [1.99, 2.3, 1.05]], ['silla', [.72, 1.3, .84]], ['parlante', [1.53, 2.1, .9]], ['planta', [1.36, 2.3, 1.68]], ['poster', [.03, 1.44, 1.26]], ['acustica', [.14, -.48, 1.45]], ['electrica', [.12, .16, 1.55]], ['cama', [.6, -.1, .62]], ['vecino', [2.3, 2.62, 1.2]], ['pieza', [2.3, 2.5, 1.2]], ['tele2', [3.95, 4.88, 1.0]], ['vaso', [2.24, 4.36, .95]], ['cocina', [.42, 4.4, 1.3]], ['taller', [-.49, 2.93, 1.2]], ['heladera', [-.74, 5.6, .95]], ['imanes', [-.71, 5.7, 1.5]], ['perillas', [-2.33, 4.75, .8]], ['micro', [-1.14, 3.42, 1.7]], ['almanaque', [-1.92, 3.0, 1.62]], ['radio', [-1.52, 3.08, 1.02]], ['vaso3d_1', [-1.38, 3.51, .88]], ['vaso3d_3', [-1.62, 3.33, .88]], ...[1, 2, 3, 4, 5].map((i, q) => ['imp_' + i, [[-3.05, -.18, .87], [-3.08, .62, .91], [-3.06, 1.29, .91], [-3.04, 2.02, .91], [-1.98, 2.45, .75]][q]]), ['fil_8', [-3.2, 1.33, 1.98]], ['herramientas', [-3.42, 1.5, 1.45]], ['cartel', [-1.35, -.5, 1.78]], ['estanteria', [-.5, .9, 1.2]], ['tubo', [-1.95, 1.15, 2.6]]];
// nombre de cada cosa que responde (se muestra al pasar el puntero)
const NAMES = { auriculares: 'Poner música', parlante: 'Poner música', puerta: 'La puerta', silla: 'Girar la silla', planta: 'La planta', poster: 'El póster', gabinete: 'El cuadro de la PC', estante: 'El portarretrato', polaroid_1: 'La polaroid del gato', polaroid_2: 'La polaroid de los dos', polaroid_3: 'Polaroid', bastidor: 'El bordado', frasco: 'El frasquito', zapatilla: 'Cortar la corriente', encendido: 'Botón de encendido', teclado: 'El teclado', mouse: 'El mouse', lapices: 'Los lápices', placard: 'El placard', cortina: 'Correr la cortina', vaso: 'Las flores', tele2: 'La tele del comedor', pieza: 'Volver a la pieza', sillacomedor: 'La silla del comedor', acustica: 'Tocar la acústica', electrica: 'Tocar la eléctrica', cama: 'Acostarse un rato', almohada: 'Acostarse un rato', luz: 'La luz', led: 'Cambiar color de los LED', vecino: 'Pasar al comedor' };
Object.assign(NAMES, NCASA); for (const k in VIEWS) NAMES[k] = VIEWS[k].tip;
// ambientes: donde se entra y hacia donde se mira (metros de Blender)
const ROOMS = { pieza: { n: 'Pieza', at: [1.332, -.13], yaw: .269, pit: -.07 }, comedor: { n: 'Comedor', at: [2.242, 2.97], yaw: 0, pit: -.1, t: 'El comedor.' }, cocina: { n: 'Cocina', at: [.62, 4.42], yaw: 1.58, pit: -.13, t: 'La cocina.' }, taller: { n: 'Taller', at: [-.62, 1.75], yaw: 1.86, pit: -.12, t: 'El taller de Grana 3D.' } };
const zoneAt = (x, y) => x < .02 && y < 2.93 ? 'taller' : y < 2.62 ? 'pieza' : x < .47 ? 'cocina' : 'comedor', PASO = { pieza: 'pieza', comedor: 'vecino', cocina: 'cocina', taller: 'taller' };
const ALIAS = { teclas: 'teclado', door: 'puerta', chair: 'silla', lid: 'contacto', marco: 'gabinete', power: 'encendido', tablero: 'sobremi' };
const keyOf = n => { const q = n.replace(/^(act|photo|hs|alpha)_/, '').replace(/^clip_/, 'polaroid_'); return n === 'alpha_pc' || n.startsWith('fan_') ? 'tecnologias' : n === 'screen_main' ? 'proyectos' : n === 'screen_tv' ? 'experiencia' : n === 'screen_tele2' ? 'tele2' : q === n ? null : ALIAS[q] ?? q; };
const LEDS = [['Ámbar', '#ffa224'], ['Rojo', '#ff2b1c'], ['Violeta', '#a13bff'], ['Azul', '#2450ff'], ['Celeste', '#22c8ff'], ['Verde', '#2fe05a'], ['Blanco', '#ffe9d0']];
const V = p => new THREE.Vector3(p[0], p[2], -p[1]);
$('nav').innerHTML = Object.entries(VIEWS).map(([k, s]) => `<a href="#${k}">${s.label}</a>`).join('');
$('rooms').innerHTML = Object.entries(ROOMS).map(([k, r]) => `<button type="button" data-z="${k}" aria-pressed="${k === 'pieza'}">${r.n}</button>`).join('');
$('leds').innerHTML = LEDS.map(([n, c], i) => `<button type="button" style="--k:${c}" aria-label="LED ${n.toLowerCase()}" aria-pressed="${!i}"></button>`).join('');

const flat = e => { if (e) console.error(e); root.classList.add('flat'); document.querySelectorAll('#cv section').forEach(s => { s.id = s.dataset.s; }); };
let gl; try { gl = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { flat(e); }
if (gl) start().catch(flat);

async function start() {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.25;
  gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#050302');
  const cam = new THREE.PerspectiveCamera(41, 1, .03, 30); cam.rotation.order = 'YXZ';
  const M = {}, owner = {}, targets = [], fans = [], glows = [];
  let dirty = 3, tris = 0;

  // --- carga con progreso real ---
  let got = 0; const TOTAL = small ? 11e6 : 23e6;
  const grab = async url => {
    const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status);
    const rd = r.body.getReader(), parts = []; for (let x; !(x = await rd.read()).done;) { parts.push(x.value); got += x.value.length; const bar = $('load')?.querySelector('b'); if (bar) bar.style.width = Math.min(98, got / TOTAL * 100) + '%'; }
    return new Blob(parts, { type: 'image/jpeg' });
  };
  const tex = async (url, srgb) => {
    const img = new Image(); img.src = URL.createObjectURL(await grab(url)); await img.decode();
    const t = new THREE.Texture(img); t.flipY = false; t.anisotropy = Math.min(small ? 4 : 16, gl.capabilities.getMaxAnisotropy()); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t;
  };
  const model = async () => { const s = atob(JSON.parse(await (await grab('room.json')).text()).glb), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new GLTFLoader().parseAsync(a.buffer, ''); };
  const S = small ? '_m' : '', names = ['shell', 'props', 'extra'];
  const [g, scale, teclas, ...maps] = await Promise.all([model(), fetch('luces.json').then(r => r.json()), fetch('teclas.json').then(r => r.json()), ...names.flatMap(n => [tex(`${n}_albedo${S}.jpg`, true), tex(`${n}_techo.jpg`), tex(`${n}_led.jpg`), tex(`${n}_pantallas.jpg`)]), tex('fotos/monitor.jpg', true)]);

  // --- material: color x (suma de capas de luz) + reflejo del cuarto ---
  const U = { uTecho: { value: 1 }, uLed: { value: new THREE.Vector3() }, uMon: { value: 1 }, uTele: { value: 0 }, uPc: { value: 1 }, uEnv: { value: 1 } };
  const baked = (i, gain = 1) => {
    const [alb, tT, tL, tS] = maps.slice(i * 4, i * 4 + 4), k = scale.props;  // una sola escala para todos los atlas: asi quedo ajustada la luz del cuarto
    const m = new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffffff, roughness: 1 }); m.userData.hover = { value: 0 }; m.userData.fill = { value: 0 };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U, { tAlb: { value: alb }, tT: { value: tT }, tL: { value: tL }, tS: { value: tS }, uHover: m.userData.hover, uFill: m.userData.fill });
      sh.vertexShader = 'attribute vec2 uv1;varying vec2 vM;varying vec2 vB;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvB=uv;vM=vec2(uv1.x,1.-uv1.y);');
      sh.fragmentShader = `varying vec2 vM;varying vec2 vB;uniform sampler2D tAlb,tT,tL,tS;uniform float uTecho,uMon,uTele,uPc,uHover,uEnv,uFill;uniform vec3 uLed;float gOcc;vec3 gAlb;\n` + sh.fragmentShader
        .replace('#include <roughnessmap_fragment>', 'gAlb=texture2D(tAlb,vB).rgb;float roughnessFactor=clamp(vM.x+(.22-dot(gAlb,vec3(.33)))*.3,.06,1.);')
        .replace('#include <emissivemap_fragment>', `vec3 a=texture2D(tT,vB).rgb,b=texture2D(tL,vB).rgb,c=texture2D(tS,vB).rgb;
          vec3 L=a*a*${(k.techo * gain).toFixed(3)}*uTecho*vec3(.94,1.,1.07)+b*b*${k.led.toFixed(3)}*uLed+c.r*c.r*${k.monitor.toFixed(3)}*uMon*vec3(.6,.72,1.)+c.g*c.g*${k.tele.toFixed(3)}*uTele*vec3(1.,.55,.28)+c.b*c.b*${k.pc.toFixed(3)}*uPc*uLed;
          L+=uFill*(vec3(.16)*uTecho+vec3(.012));
          gOcc=clamp(dot(L,vec3(.33))*2.2,.04,1.);
          totalEmissiveRadiance=gAlb*L*(1.+uHover*.5)+gAlb*uHover*.02+gAlb*vM.y*8.*(vM.y>.5?uTecho*.8:uPc*1.2);`)
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectSpecular*=gOcc*uEnv;');
    };
    m.customProgramCacheKey = () => i + '-' + gain; return m;
  };

  // --- texturas dibujadas ---
  const paper = (w, h, draw, srgb = true) => { const el = Object.assign(document.createElement('canvas'), { width: w, height: h }); const x = el.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(el); t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const holes = (nx, ny, r) => { const t = paper(64, 111, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#000'; for (const [a, b] of [[.5, .25], [0, .75], [1, .75]]) { x.beginPath(); x.arc(a * w, b * h, r * w, 0, 7); x.fill(); } }, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(nx, ny); return t; };
  const osArt = paper(1520, 768, () => {});
  const glowTex = paper(128, 128, (x, w) => { const q = x.createRadialGradient(64, 64, 8, 64, 64, 62); q.addColorStop(0, '#000'); q.addColorStop(.2, '#1a1a1a'); q.addColorStop(.34, '#fff'); q.addColorStop(.62, '#8a8a8a'); q.addColorStop(1, '#000'); x.fillStyle = q; x.fillRect(0, 0, w, w); });
  const screenMat = map => new THREE.MeshBasicMaterial({ map });
  const mats = { mon: screenMat(osArt), tv: new THREE.MeshStandardMaterial({ color: '#050506', roughness: .16, envMapIntensity: 2.2 }) };
  const photoU = [];
  const photoMat = map => { const m = new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: map, roughness: .3 }); photoU.push(m); return m; };

  // --- armar la escena ---
  const SHELL = ['shell', 'act_door', 'act_placard', 'act_cortina'], SUN = ['vecino', 'cocina', 'act_sillacomedor', 'act_vaso'], EXTRAS = ['vecino', 'cocina', 'act_sillacomedor', 'act_vaso', 'hs_cama', 'act_almohada', 'act_acustica', 'act_electrica'];
  g.scene.traverse(o => {
    if (!o.isMesh) return; const n = o.name; M[n] = o;
    if (n === 'screen_main') o.material = mats.mon;
    else if (n === 'screen_tv' || n === 'screen_tele2') o.material = mats.tv;
    else if (n.startsWith('photo_')) {
      o.material = photoMat(paper(8, 8, (x, w, h) => { x.fillStyle = '#d8d0c2'; x.fillRect(0, 0, w, h); })); const f = n.slice(6);
      if (f !== 'estante') tex(`fotos/${f}.jpg`, true).then(t => { o.material.emissiveMap = t; dirty = 3; }).catch(e => console.warn(f, e));
    } else if (n.startsWith('fan_')) { o.material = new THREE.MeshBasicMaterial({ color: '#070503' }); fans.push(o); }
    else if (n === 'alpha_pc') o.material = new THREE.MeshStandardMaterial({ color: '#0b0b0c', roughness: .5, alphaMap: holes(30, 38, .27), transparent: true, depthWrite: false });
    else if (n === 'alpha_chair') o.material = new THREE.MeshStandardMaterial({ color: '#0d0d0e', roughness: .8, alphaMap: holes(90, 50, .22), transparent: true, side: THREE.DoubleSide });
    else if (n.startsWith('alpha_clip')) o.material = new THREE.MeshStandardMaterial({ color: '#dfeaea', roughness: .06, transparent: true, opacity: .42, depthWrite: false, envMapIntensity: 2 });
    else o.material = baked(SHELL.includes(n) ? 0 : EXTRAS.includes(n) ? 2 : 1, SUN.includes(n) ? 2 : 1);
    targets.push(o); const kk = keyOf(n); if (kk && o.material.userData.hover) (owner[kk] ??= []).push(o.material.userData.hover); tris += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3;
  });
  scene.add(g.scene);
  fans.forEach(f => { const p = new THREE.Mesh(new THREE.PlaneGeometry(.15, .15), new THREE.MeshBasicMaterial({ map: glowTex })); p.position.copy(f.position); p.position.z -= .012; scene.add(p); glows.push(p); f.userData.glow = p; });
  scene.updateMatrixWorld(true); for (const [a, b] of [['act_chair', 'alpha_chair'], ['act_marco', 'photo_gabinete'], ['act_estante', 'photo_estante'], ['act_bastidor', 'photo_bastidor'], ...[1, 2, 3].flatMap(i => [['act_polaroid_' + i, 'photo_polaroid_' + i], ['act_polaroid_' + i, 'alpha_clip_' + i]])]) M[a].attach(M[b]);

  // --- reflejos: el propio cuarto capturado en un cubo ---
  const cubeRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cube = new THREE.CubeCamera(.05, 20, cubeRT), pm = new THREE.PMREMGenerator(gl);
  cube.position.copy(V([1.15, 1.0, 1.25])); let envRT = null, envDue = 0;
  const reflect = () => { const old = envRT; scene.environment = null; M.act_chair.visible = false; ver(); const tm = gl.toneMapping; gl.toneMapping = THREE.NoToneMapping; cube.update(gl, scene); envRT = pm.fromCubemap(cubeRT.texture); gl.toneMapping = tm; M.act_chair.visible = true; scene.environment = envRT.texture; old?.dispose(); dirty = 3; };

  // --- estado de la habitacion ---
  const st = { heladera: false, cajon: false, fuego: false, tubo: true, taller: true, luz: true, led: 0, musica: false, puerta: true, cortina: false, corriente: true, pc: false, mon: 0, tele: false }, now = { techo: 1, led: new THREE.Color(LEDS[0][1]), mon: 0, luzmon: 0, tele: 0, pc: 0, red: 1, door: 0, lid: 0, cortina: 0, spin: 0, spinTo: 0 };
  const wob = {}, rest = {}; for (const n in M) if (n.startsWith('act_')) rest[n] = M[n].position.clone(); const kick = k => { wob[k] = 1; dirty = 3; };
  let capT; const say = (t, stay) => { clearTimeout(capT); $('cap').textContent = t; $('cap').hidden = !t; if (!stay && t) capT = setTimeout(() => { $('cap').hidden = true; }, 3200); };
  const noPower = () => { say('No hay corriente. Prendé la zapatilla que está debajo del escritorio.'); return false; };
  const info = gl.getContext().getExtension('WEBGL_debug_renderer_info'), gpuRaw = info ? String(gl.getContext().getParameter(info.UNMASKED_RENDERER_WEBGL)) : '', gpu = (gpuRaw.match(/ANGLE \([^,]+, (?:ANGLE Metal Renderer: )?([^,(]+)/)?.[1] ?? gpuRaw).replace(/ (Direct3D|OpenGL|Vulkan).*/, '').trim().slice(0, 46) || 'detectada';
  const press = (id, v) => $(id).setAttribute('aria-pressed', v), touchEnv = () => { envDue = performance.now() + 900; dirty = 3; };
  const room = {
    light: () => { st.luz = !st.luz; press('t-luz', st.luz); sfx.click(); touchEnv(); return st.luz; },
    led: i => { st.led = i; [...$('leds').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); touchEnv(); },
    music: () => { if (!st.corriente && !st.musica) return noPower(); st.musica = !st.musica; press('t-musica', st.musica); music(st.musica); kick('auriculares'); return st.musica; },
    door: () => { st.puerta = !st.puerta; press('t-puerta', st.puerta); sfx.door(); touchEnv(); return st.puerta; },
    curtain: () => { st.cortina = !st.cortina; sfx.cloth(); touchEnv(); return st.cortina; },
    tv: () => setTv(!st.tele), tvChanged: v => { st.tele = v; M.screen_tv.material = v ? mTV : mats.tv; touchEnv(); }, play: (n, a) => { tv.open(n, a); location.hash = 'experiencia'; },
    strip: () => {
      st.corriente = !st.corriente; sfx.relay(); touchEnv(); if (st.corriente) { say('Volvió la corriente.'); os.power(); return true; }
      if (st.musica) { st.musica = false; press('t-musica', false); music(false); } setTv(false); os.cut(); say('Cortaste la corriente. Tocá la zapatilla de nuevo para volver.'); return false;
    },
    current: () => st.corriente, state: () => ({ ...st }), stats: () => ({ fps, tris: Math.round(tris) }), gpu, leds: LEDS,
    go: k => { location.hash = k; },
  };
  $('t-luz').onclick = room.light; $('t-musica').onclick = room.music; $('t-portada').onclick = () => { history.replaceState(null, '', location.pathname + location.search); location.reload(); }; $('t-puerta').onclick = room.door;
  $('leds').onclick = e => { const i = [...$('leds').children].indexOf(e.target.closest('button')); if (i >= 0) room.led(i); };
  if (!document.fullscreenEnabled) $('t-full').hidden = true;
  $('t-full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen()).catch(() => { $('t-full').hidden = true; });
  document.addEventListener('fullscreenchange', () => { $('t-full').textContent = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa'; });

  let art = null, fps = 60; const os = desktop($('os'), room, {
    calm, wallpaper: maps[12].image, onPaint: d => { art = d; },
    onStage: s => { const on = s !== 'off' && s !== 'sleep'; if (on !== st.pc) touchEnv(); st.pc = on; st.mon = { post: .12, logo: .12, lock: 1, login: .5, desk: 1 }[s] ?? 0; dirty = 3; },
  });
  const setTv = v => { if (v && !st.corriente) return noPower(); tv.power(v); return v; };
  // tele
  const tvCanvas = paper(1536, 816, () => {}); let tvDue = true, playing = false;
  const tv = tele($('tv'), $('remote'), { calm, room, volume: setVolume, onLeave: () => leave(), onArt: () => { tvDue = true; }, onPlay: v => { playing = v; dirty = 3; } });
  const mTV = screenMat(tvCanvas);

  // --- camara en primera persona ---
  const HOME = { p: V([1.332, -.13, 1.31]), yaw: .269, pit: -.07 };
  const eye = { p: HOME.p.clone(), yaw: HOME.yaw, pit: HOME.pit, fov: 41 }, look = { yaw: HOME.yaw, pit: HOME.pit, zoom: 1, x: 0, z: 0 }, par = { x: 0, y: 0 };
  const homeFov = () => { const a = innerWidth / innerHeight, h = a < .8 ? 44 : 58.5; return Math.min(74, Math.max(a > 1.5 ? 40.9 : 0, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(h / 2)) / a)))); };
  let focus = null, tween = null, start0 = null;
  // por donde se puede caminar: la pieza, el paso de la puerta y el comedor alrededor de la mesa
  const FREE = [[1.15, 2.65, -1.05, 1.02], [.35, 2.65, 1.0, 1.02], [1.75, 2.65, 1.0, 1.75], [1.98, 2.62, 1.0, 3.0], [.95, 3.75, 2.85, 3.42], [.8, 1.08, 2.85, 5.3], [3.45, 3.72, 2.85, 5.3], [-.55, 1.08, 3.95, 5.02], [-2.1, -.5, 3.92, 5.15], [-.66, -.32, 1.6, 4.1], [-2.35, -.66, .3, 2.0]], freeAt = (x, y) => FREE.some(([a, b, c, d]) => x >= a && x <= b && y >= c && y <= d);
  let zona = false; const pose = k => {
    if (!k) { if (narrow() && !used) look.yaw = look.yaw === HOME.yaw ? .33 : look.yaw; const w = (zona ? zona === 'comedor' ? 0 : .3 : .95) * THREE.MathUtils.smoothstep(Math.abs(Math.atan2(Math.sin(look.yaw - ROOMS[zona || 'pieza'].yaw), Math.cos(look.yaw - ROOMS[zona || 'pieza'].yaw))), .7, 1.5), x = HOME.p.x + look.x + Math.sin(look.yaw) * w, z = HOME.p.z + look.z + Math.cos(look.yaw) * w;  // al darse vuelta retrocede, para que la pared entre en cuadro
      const far = zona || z < -1.0;
      return { p: new THREE.Vector3(far ? x : Math.max(.35, Math.min(2.65, x)), HOME.p.y + (zona ? .14 : 0), far ? z : Math.min(1.0, z)), yaw: look.yaw, pit: look.pit, fov: Math.min(76, homeFov() * (zona ? 1.5 : 1)) / look.zoom }; }
    const v = VIEWS[k], at = V(v.at), d = V(v.from).normalize(), fov = 38, t = Math.tan(THREE.MathUtils.degToRad(fov / 2)), w = innerWidth, h = innerHeight;
    const side = narrow() ? 0 : v.card ? 470 : innerWidth > 1000 ? v.side ?? 0 : 0, low = v.card && narrow() ? h * .5 : 0, fw = (w - side) * .94, fh = (h - low) * (v.card ? .9 : .86);
    const dist = Math.max(v.size[0] / 2 / t * h / fw, v.size[1] / 2 / t * h / fh), p = at.clone().addScaledVector(d, dist); if (!zona) p.z = Math.min(p.z, 1.1);
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(p, at, new THREE.Vector3(0, 1, 0))), 'YXZ');
    return { p, yaw: e.y, pit: e.x, fov, ox: v.card ? -side / 2 : side / 2, oy: low / 2 || (v.card ? 0 : 14) };
  };
  const off = { x: 0, y: 0 };
  const fly = (k, instant) => {
    const to = pose(k); tween = { a: { p: eye.p.clone(), yaw: eye.yaw, pit: eye.pit, fov: eye.fov, ox: off.x, oy: off.y }, b: { ox: 0, oy: 0, ...to }, t: instant || calm ? 1 : 0, k }; dirty = 3;
  };
  const overlay = () => { const o = $('os').hidden; $('os').hidden = !(focus === 'proyectos' && !tween); if (o && !$('os').hidden) os.focus(); const t = $('tv').hidden; $('tv').hidden = $('remote').hidden = !(focus === 'experiencia' && !tween); if (t && !$('tv').hidden) tv.enter(); if (!t && $('tv').hidden) tv.leave(); };
  const route = (instant, none) => {
    const h = location.hash.slice(1), k = VIEWS[h] && !none ? h : null, was = focus; focus = k; document.body.classList.toggle('focus', !!k); look.peek = false; document.body.classList.remove('look'); say(''); $('back').hidden = !k || !!VIEWS[k].card; if (!k && zona) document.body.classList.add('look')
    document.querySelectorAll('#nav a').forEach(a => a.hash === '#' + k ? (a.setAttribute('aria-current', 'true'), a.scrollIntoView({ block: 'nearest', inline: 'center' })) : a.removeAttribute('aria-current'));
    const card = k && VIEWS[k].card; $('card').hidden = !card; $('card').classList.remove('ficha'); if (card) $('card').lastElementChild.replaceChildren(...document.querySelector(`#cv [data-s="${k}"]`).cloneNode(true).children);
    if ($('card').scrollTop) $('card').scrollTop = 0;
    if (k === 'experiencia' && !tv.on) setTv(true); if ((k === 'tecnologias' || k === 'proyectos') && !st.pc && st.corriente) os.power(); if (k === 'formacion') kick('lapices');
    fly(k, instant === true); overlay();
  };
  let used = false;
  const leave = () => { if (unpeek()) return; if (focus) location.hash = 'inicio'; else if (zona) pass('pieza'); };
  addEventListener('hashchange', route); $('back').onclick = leave; $('card').querySelector('button').onclick = leave;
  addEventListener('keydown', e => { if (e.key === 'Escape') leave(); });

  // --- teclas del teclado 3D: cada una se hunde con la que apretas ---
  const tk = M.act_teclas.geometry.attributes.position, ky = Float32Array.from({ length: tk.count }, (_, i) => tk.getY(i)), kv = teclas.map(() => []), kd = teclas.map(() => 0), kt = teclas.map(() => 0);
  for (let i = 0; i < tk.count; i++) { let b = 0, m = 9; const x = tk.getX(i), y = -tk.getZ(i); teclas.forEach((q, j) => { const d = Math.max(Math.abs(x - q[1]) / (q[4] / 2), Math.abs(y - q[2]) / .012); if (d < m) { m = d; b = j; } }); kv[b].push(i); }
  const hit = (j, v) => { if (j >= 0) { kt[j] = v; dirty = 3; } }, tap = j => { hit(j, 1); sfx.key(); setTimeout(() => hit(j, 0), 130); }, nearKey = p => { let b = -1, m = 9; teclas.forEach((q, j) => { const d = Math.hypot(p.x - q[1], -p.z - q[2]); if (d < m) { m = d; b = j; } }); return b; };
  addEventListener('keydown', e => { if (e.repeat) return; hit(teclas.findIndex(q => q[0] === e.code), 1); if (e.key !== 'Escape' && (focus === 'proyectos' || !/^(Arrow|Key[WASD]$|Tab|Shift|Control|Alt|Meta)/.test(e.code))) sfx.key(); });
  addEventListener('keyup', e => hit(teclas.findIndex(q => q[0] === e.code), 0)); addEventListener('blur', () => kt.fill(0));

  // --- caminar con el teclado ---
  const keys = new Set(), dirs = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  addEventListener('keydown', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (!focus && dirs[k] && !/INPUT|TEXTAREA/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey) { keys.add(k); e.preventDefault(); markUsed(); } });
  addEventListener('keyup', e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key)); addEventListener('blur', () => keys.clear());

  // --- que hay bajo el puntero ---
  const ray = new THREE.Raycaster(), mv = new THREE.Vector2();
  let point = null; const what = e => {
    for (const [k, d] of Object.entries(dots)) if (d.on && !focus && !look.peek && Math.hypot(e.clientX - d.x, e.clientY - d.y) < (e.pointerType === 'mouse' ? 13 : 22)) return k;
    mv.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(mv, cam); if (off.x || off.y) { cam.updateMatrixWorld(); ray.setFromCamera(mv, cam); }
    const h = ray.intersectObjects(targets.filter(o => o.visible && (o.userData.casa ? C.root.visible : g.scene.visible)), false)[0]; if (!h) return null; const n = h.object.name, x = h.point.x, y = -h.point.z, z = h.point.y; point = h.point;
    { const zh = zoneAt(x, y), z0 = zona || 'pieza', q = keyOf(n); if (n === 'act_puertataller') { if (z0 === 'cocina' || z0 === 'taller') return 'puertataller'; } else if (zh !== z0 && !VIEWS[q] && q !== 'puerta' && q !== 'cortina') { return PASO[zh]; } if (h.object.userData.casa) return C.region(n, x, y, z) ?? C.keyOf(n); }
    if (n === 'muebles') { if (z > .748 && z < .8 && y < 2.13 && y > 1.93 && x > .46 && x < .94) return 'teclado'; return y > 2.3 && z > 1.24 && z < 1.95 && x < 1.22 ? 'experiencia' : 'mueble'; }
    if (n === 'shell') { if (z > 2.32 && Math.hypot(x - 1.45, y - .7) < .2) return 'luz'; if (y > 2.44 && x < 1.26 && z > 1.2 && z < 2) return 'led'; return null; }
    if (n === 'vecino' || n === 'cocina') return null;
    return keyOf(n);
  };
  const act = k => {
    if (VIEWS[k]) { if (k === focus) { if (k === 'tecnologias') st.corriente ? os.power() : noPower(); return; } location.hash = k; return; }
    const see = () => { look.peek === k ? 0 : zoom(k); kick(k); }, need = f => st.corriente ? f() : noPower();
    ({
      auriculares: room.music, parlante: room.music, puerta: room.door, luz: room.light, led: () => need(() => { room.led((st.led + 1) % LEDS.length); sfx.click(); }), cortina: room.curtain, zapatilla: room.strip,
      encendido: () => { kick(k); sfx.click(); need(() => { say(st.pc ? 'Apagando la computadora.' : 'Prendiendo la computadora.'); os.power(); }); }, silla: () => { now.spinTo += Math.PI * 2; sfx.cloth(); dirty = 3; },
      teclado: () => { tap(nearKey(point)); if (!focus) setTimeout(() => { location.hash = 'proyectos'; os.open('terminal'); }, 260); }, mouse: () => { kick(k); sfx.click(); if (!focus) setTimeout(() => { location.hash = 'proyectos'; }, 260); },
      planta: () => { kick(k); sfx.leaves(); }, lapices: () => { kick(k); sfx.pencils(); if (!focus) location.hash = 'formacion'; }, frasco: () => { kick(k); sfx.glass(); }, placard: () => { kick(k); sfx.rattle(); say('El placard está cerrado con llave.'); }, mueble: () => sfx.wood(),
      vaso: () => { kick(k); sfx.leaves(); }, sillacomedor: () => { kick(k); sfx.wood(); }, acustica: () => strum(k), electrica: () => strum(k), cama: lie, almohada: lie, vecino: () => pass('comedor'), pieza: () => pass('pieza'), cocina: () => pass('cocina'), taller: () => pass('taller'), tele2: next2,
      poster: see, gabinete: see, estante: see, bastidor: see, polaroid_1: see, polaroid_2: see, polaroid_3: see, ...C?.ACT,
    })[k]?.();
  };
  // pasar de una pieza a la otra: el punto de partida cambia y desde ahi se camina
  const setZone = v => { zona = v === 'pieza' ? false : v; document.body.classList.toggle('sala', !!zona); for (const b of $('rooms').children) b.setAttribute('aria-pressed', b.dataset.z === v); cube.position.copy(V(zona === 'cocina' ? [-.9, 4.5, 1.4] : zona === 'taller' ? [-1.7, 1.2, 1.4] : [1.15, 1.0, 1.25])); envDue = performance.now() + (calm ? 0 : 1250); };
  // la cocina y el taller se bajan aparte, apenas la pieza ya se ve
  let C = null, bajando = null; const traerCasa = () => bajando ??= armarCasa({ gl, scene, U, tex, blob: grab, small, calm, st, say, sfx, room, peek, kick, touchEnv, paper }).then(c => { C = c; for (const o of c.targets) { o.userData.casa = true; targets.push(o); } Object.assign(M, c.M); Object.assign(rest, c.rest); Object.assign(MOVE, c.MOVE); for (const k in c.owner) owner[k] = c.owner[k]; tris += c.tris; ver(); touchEnv(); }).catch(e => { bajando = null; throw e; });
  const ver = to => { const z = [zona || 'pieza', to]; if (C) C.root.visible = z.some(q => q && q !== 'pieza'); g.scene.visible = z.some(q => q && q !== 'taller') || (st.taller && Math.cos(look.yaw) > -.4); };
  const pass = async v => {
    const from = zona || 'pieza'; if (v === from) return; if (focus) { try { history.replaceState(null, '', '#inicio'); } catch {} route(false, true); } unpeek();
    if (!C && v !== 'pieza') { if (v !== 'comedor') say('Abriendo ' + (v === 'taller' ? 'el taller' : 'la cocina') + '.', true); try { await traerCasa(); } catch (e) { console.error(e); if (v !== 'comedor') return say('No se pudo cargar. Probá de nuevo.'); } }
    if ((v === 'pieza' || from === 'pieza') && !st.puerta) room.door(); if ((v === 'taller' || from === 'taller') && !st.taller) st.taller = true;
    const r = ROOMS[v]; ver(v); setZone(v); look.x = r.at[0] - HOME.p.x; look.z = -r.at[1] - HOME.p.z; look.yaw = r.yaw; look.pit = r.pit; look.zoom = 1; keys.clear(); sfx.wood(); fly(null); setTimeout(() => ver(), calm ? 0 : 1300);
    say(r.t ? r.t + (touch ? ' Arrastrá para mirar y tocá las cosas.' : ' Arrastrá para mirar, caminá con las flechas y tocá las cosas.') : '');
  };
  $('rooms').onclick = e => { const b = e.target.closest('[data-z]'); if (b) pass(b.dataset.z); };
  // tele del comedor: pasa las tapas de los proyectos
  let ch2 = -1; const next2 = () => { sfx.click(); ch2 = ch2 + 1 >= projects.length ? -1 : ch2 + 1; const q = projects[ch2]; if (!q) { M.screen_tele2.material = mats.tv; say('Apagaste la tele del comedor.'); dirty = 3; return; } tex(`tapas/${q.k}.jpg`, true).then(t => { if (projects[ch2] !== q) return; M.screen_tele2.material = screenMat(t); M.screen_tele2.material.color.setScalar(.9); dirty = 3; }); say(`En la tele del comedor: ${q.n}. Tocá otra vez para cambiar.`); };
  // guitarras: cada toque suena con el acorde que sigue
  const SONG = [['Sol', [98, 123.5, 146.8, 196, 246.9, 392]], ['Re', [146.8, 220, 293.7, 370]], ['Mi menor', [82.4, 123.5, 164.8, 196, 246.9, 329.6]], ['Do', [130.8, 164.8, 196, 261.6, 329.6]]], RIFF = [['Mi', [82.4, 123.5, 164.8]], ['Sol', [98, 146.8, 196]], ['La', [110, 164.8, 220]], ['Do', [130.8, 196, 261.6]]];
  const chord = { acustica: 0, electrica: 0 }, strum = k => { kick(k); const e = k === 'electrica', [n, hz] = (e ? RIFF : SONG)[chord[k]++ % 4]; sfx.strum([hz, e]); say(k === 'electrica' ? `Eléctrica Leonard: ${n}` : `Acústica Hidden: ${n}`); };
  const lie = () => { sfx.cloth(); if (look.peek === 'cama') { unpeek(); return; } kick('almohada'); $('back').hidden = false; look.peek = 'cama'; document.body.classList.add('look'); say('Desde la cama se ve la tele. Tocá la pantalla para usarla.', true); tween = { a: { p: eye.p.clone(), yaw: eye.yaw, pit: eye.pit, fov: eye.fov, ox: off.x, oy: off.y }, b: { p: V([.5, -.72, .86]), yaw: -.07, pit: .17, fov: Math.min(74, homeFov() * 1.12), ox: 0, oy: 0 }, t: calm ? 1 : 0, k: null, stay: true }; };
  // acercarse a cualquier cuadro: el encuadre sale de su propia medida
  const zoom = k => {
    const o = M['photo_' + k] ?? M['act_' + k], b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), side = s.x < s.z; peek(k, [c.x, -c.z, c.y], side ? [1, -.12, .02] : [.02, -1, .04], [(side ? s.z : s.x) * 1.25, s.y * 1.25]);
  };
  let ultimo = null; const peek = (key, at, from, size, html) => { ultimo = [key, at, from, size, html]; C?.clear(); if (focus) { try { history.replaceState(null, '', '#inicio'); } catch {} route(false, true); } VIEWS.mirar = { at, from, size, card: html ? 1 : 0 }; const t = pose('mirar'); delete VIEWS.mirar; look.peek = key; document.body.classList.add('look'); $('back').hidden = !!html; $('card').hidden = !html; $('card').classList.toggle('ficha', !!html); if (html) { $('card').lastElementChild.innerHTML = html; $('card').scrollTop = 0; say(''); } else say(NAMES[key], true); tween = { a: { p: eye.p.clone(), yaw: eye.yaw, pit: eye.pit, fov: eye.fov, ox: off.x, oy: off.y }, b: { ox: 0, oy: 0, ...(html ? t : { ...t, ox: 0, oy: 0 }) }, t: calm ? 1 : 0, k: null, stay: true }; };
  let hover = null; const mark = (k, e) => {
    if (e && k && k !== 'mueble') { $('tip').hidden = !!(dots[k]?.on && !focus && !look.peek); $('tip').style.transform = `translate(${Math.min(innerWidth - 190, e.clientX + 16)}px,${Math.max(8, e.clientY - 40)}px)`; } else $('tip').hidden = true;
    if (k === hover) return; for (const [q, v] of [[hover, 0], [k, 1]]) { owner[q]?.forEach(u => { u.value = v; }); dots[q]?.a.classList.toggle('hot', !!v); } hover = k; if (k) $('tip').textContent = NAMES[k] ?? ''; $('c').classList.toggle('on', !!k && k !== 'mueble'); dirty = 3;
  };

  // --- puntos que se encienden al pasar ---
  const dots = {}; for (const [k, pin] of [...Object.entries(VIEWS).map(([k, v]) => [k, v.pin]), ...EXTRA]) {
    const a = document.createElement('a'), s = document.createElement('span'); s.textContent = NAMES[k]; a.append(s); $('dots').append(a); dots[k] = { a, p: V(pin), z: { pieza: ['comedor'], vecino: ['pieza'], cocina: ['comedor', 'taller'], taller: ['cocina'] }[k] ?? [zoneAt(pin[0], pin[1])] };
  }

  // --- arrastrar, pellizcar, rueda ---
  const ptr = new Map(); let down = null, pinch = 0; const markUsed = () => { used = true; document.body.classList.add('used'); };
  const clampLook = () => {  look.pit = Math.max(-.75, Math.min(.6, look.pit)); look.zoom = Math.max(.85, Math.min(3, look.zoom)); };
  const unpeek = () => { if (look.peek) { look.peek = false; C?.clear(); if ($('card').classList.contains('ficha')) { $('card').hidden = true; $('card').classList.remove('ficha'); } document.body.classList.remove('look'); $('back').hidden = true; say(''); look.yaw = Math.atan2(Math.sin(look.yaw), Math.cos(look.yaw)); fly(null); return true; } };
  $('c').addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); $('c').setPointerCapture(e.pointerId); if (ptr.size === 1) down = { x: e.clientX, y: e.clientY, far: 0 }; });
  $('c').addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { par.x = e.clientX / innerWidth - .5; par.y = e.clientY / innerHeight - .5; dirty = 3; }
    const q = ptr.get(e.pointerId); if (!q) { if (e.pointerType === 'mouse') mark(what(e), e); return; }
    const dx = e.clientX - q[0], dy = e.clientY - q[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) look.zoom *= d / pinch; pinch = d; down = null; clampLook(); dirty = 3; return; }
    if (down) down.far = Math.max(down.far, Math.hypot(e.clientX - down.x, e.clientY - down.y));
    if (focus || (down && down.far < 5)) return; if (look.peek) { unpeek(); return; }
    const r = THREE.MathUtils.degToRad(cam.fov) / innerHeight; look.yaw += dx * r; look.pit += dy * r; clampLook(); $('c').classList.add('drag'); markUsed(); dirty = 3;
  });
  const up = e => { ptr.delete(e.pointerId); if (ptr.size < 2) pinch = 0; $('c').classList.remove('drag'); if (e.type === 'pointerup' && down && down.far < 7) { markUsed(); let k = what(e); if (k === 'mueble' && (focus || look.peek)) k = null; if (k) act(k); else if (!unpeek() && focus) leave(); } if (!ptr.size) down = null; };
  $('c').addEventListener('pointerup', up); $('c').addEventListener('pointercancel', up); $('c').addEventListener('pointerleave', () => mark(null));
  $('c').addEventListener('wheel', e => { e.preventDefault(); if (focus) return; look.zoom *= Math.exp(-e.deltaY * .0012); clampLook(); markUsed(); dirty = 3; }, { passive: false });

  // --- HTML pegado a una pantalla: homografia de cuatro esquinas ---
  const corners = { screen_main: null, screen_tv: null }; for (const n in corners) {
    const o = M[n], P = o.geometry.attributes.position, T = o.geometry.attributes.uv, pick = (u, v) => { let b = 0, m = 9; for (let i = 0; i < P.count; i++) { const d = Math.hypot(T.getX(i) - u, T.getY(i) - v); if (d < m) { m = d; b = i; } } return o.localToWorld(new THREE.Vector3().fromBufferAttribute(P, b)); };
    o.updateWorldMatrix(true, false); corners[n] = [pick(0, 0), pick(1, 0), pick(1, 1), pick(0, 1)];
  }
  const tmp = new THREE.Vector3(); const stick = (el, n) => {
    const [a, b, c, d] = corners[n].map(p => { tmp.copy(p).project(cam); return [(tmp.x + 1) / 2 * innerWidth, (1 - tmp.y) / 2 * innerHeight]; }), w = el.offsetWidth, h = el.offsetHeight;
    const x = [a[0], b[0], c[0], d[0]], y = [a[1], b[1], c[1], d[1]], sx = x[0] - x[1] + x[2] - x[3], sy = y[0] - y[1] + y[2] - y[3], dx1 = x[1] - x[2], dx2 = x[3] - x[2], dy1 = y[1] - y[2], dy2 = y[3] - y[2], q = dx1 * dy2 - dx2 * dy1, G = (sx * dy2 - dx2 * sy) / q, H = (dx1 * sy - sx * dy1) / q;
    el.style.transform = `matrix3d(${[(x[1] - x[0] + G * x[1]) / w, (y[1] - y[0] + G * y[1]) / w, 0, G / w, (x[3] - x[0] + H * x[3]) / h, (y[3] - y[0] + H * y[3]) / h, 0, H / h, 0, 0, 1, 0, x[0], y[0], 0, 1].join(',')})`;
  };

  // --- posproceso ---
  let comp = null, bloom; if (!small && !touch) { const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); comp = new EffectComposer(gl, rt); comp.addPass(new RenderPass(scene, cam)); bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .2, .75, 1.1); comp.addPass(bloom); comp.addPass(new OutputPass()); }
  const size = () => { gl.setSize(innerWidth, innerHeight, false); comp?.setPixelRatio(gl.getPixelRatio()); comp?.setSize(innerWidth, innerHeight); if (look.peek && ultimo?.[0] === look.peek) { const y = $('card').scrollTop; peek(...ultimo); tween.t = 1; $('card').scrollTop = y; return; } if (look.peek) unpeek(); fly(focus, true); };
  addEventListener('resize', size);

  // --- movimiento de los objetos: cada toque les da un impulso que se apaga solo ---
  const MOVE = {
    auriculares: (o, a, s) => o.rotation.set(s(7) * .32 * a, 0, 0), planta: (o, a, s) => o.rotation.set(s(8.3) * .05 * a, s(5) * .06 * a, s(6.7) * .09 * a), bastidor: (o, a, s) => o.rotation.set(0, 0, s(7.5) * .4 * a), marco: (o, a, s) => { o.rotation.y = s(13) * .06 * a; },
    estante: (o, a, s) => { o.rotation.y = s(9) * .22 * a; }, mouse: (o, a, s, r) => { o.position.x = r.x + s(16) * .008 * a; o.position.z = r.z + s(11) * .006 * a; }, power: (o, a, s, r) => { o.position.y = r.y - .003 * Math.min(1, a * 1.5); },
    placard: (o, a, s) => { o.rotation.y = s(34) * .012 * a; }, frasco: (o, a, s, r) => { o.position.y = r.y + Math.abs(s(7)) * .05 * a * a; o.rotation.y = a * 6.283; }, vaso: (o, a, s, r) => { o.position.y = r.y + Math.abs(s(8)) * .05 * a * a; o.rotation.y = a * 6.283; }, sillacomedor: (o, a, s) => { o.rotation.x = s(9) * .05 * a; }, almohada: (o, a, s) => { o.scale.y = 1 - .16 * a * Math.abs(s(6)); }, acustica: (o, a, s) => { o.rotation.x = s(9) * .035 * a; }, electrica: (o, a, s) => { o.rotation.x = s(9) * .035 * a; }, lapices: (o, a, s, r) => { o.position.y = r.y + Math.abs(s(9)) * .04 * a * a; o.rotation.y = a * 3.1416 * 2; },
    polaroid_1: (o, a, s) => o.rotation.set(0, 0, s(8) * .4 * a), polaroid_2: (o, a, s) => o.rotation.set(0, 0, s(8) * .4 * a), polaroid_3: (o, a, s) => o.rotation.set(0, 0, s(8) * .4 * a),
  };
  const KEYNAME = { gabinete: 'marco', encendido: 'power' }; 
  const move = (dt, ms, k) => {
    for (const q in wob) { const a = calm ? 0 : Math.max(0, wob[q] - dt * .62), n = KEYNAME[q] ?? q, o = M['act_' + n]; if (MOVE[n]) MOVE[n](o, a, f => Math.sin((1 - a) / .62 * f), rest['act_' + n]); dirty = 3; if (a) wob[q] = a; else delete wob[q]; }
    now.cortina = ease(now.cortina, st.cortina ? 1 : 0, k * .6); M.act_cortina.scale.set(1 - .74 * now.cortina, 1, 1 + .5 * now.cortina);
    if (st.musica && !calm) { M.act_parlante.scale.setScalar(1 + .014 * Math.abs(Math.sin(ms / 1000 * 74 / 60 * Math.PI)) ** 6); dirty = Math.max(dirty, 1); } else M.act_parlante.scale.setScalar(1);
    let any = false; kd.forEach((v, j) => { if (v === kt[j]) return; const n = kd[j] = Math.abs(kt[j] - v) < .02 || calm ? kt[j] : v + (kt[j] - v) * Math.min(1, dt * 34); for (const i of kv[j]) tk.setY(i, ky[i] - n * .0032); any = true; }); if (any) { tk.needsUpdate = true; dirty = 3; }
  };

  // --- bucle ---
  let last = performance.now(); const ease = (v, to, k) => { if (Math.abs(to - v) < .003) return to; dirty = Math.max(dirty, 2); return calm ? to : v + (to - v) * k; }, led = new THREE.Color(), slowest = [];
  const tick = ms => {
    const dt = Math.min(.05, (ms - last) / 1000); last = ms; const k = 1 - Math.exp(-dt * 6);
    // luces
    now.techo = ease(now.techo, st.luz ? 1 : 0, k); now.pc = ease(now.pc, st.pc ? 1 : 0, k); now.mon = ease(now.mon, st.mon ? 1 : 0, k); now.luzmon = ease(now.luzmon, st.mon, k); now.red = ease(now.red, st.corriente ? 1 : 0, k * 2); now.tele = ease(now.tele, st.tele ? 1 : 0, k); led.set(LEDS[st.led][1]); for (const c of ['r', 'g', 'b']) now.led[c] = ease(now.led[c], led[c], k);
    const boost = 1 + .35 * (1 - now.techo); U.uTecho.value = now.techo * .8; U.uPc.value = now.pc * .3 * boost; U.uTele.value = now.tele * .8; U.uMon.value = boost * now.luzmon * .45; U.uLed.value.set(now.led.r, now.led.g, now.led.b).multiplyScalar((.62 + .5 * (1 - now.techo)) * now.red);
    mats.mon.color.setScalar(.95 * now.mon + .003); if (art && $('os').hidden) { art(osArt.image.getContext('2d'), 1520, 768); art = null; osArt.needsUpdate = true; dirty = 3; } if (tvDue && $('tv').hidden) { tv.art(tvCanvas.image.getContext('2d'), 1536, 816); tvDue = false; tvCanvas.needsUpdate = true; dirty = 3; } fps += (1 / Math.max(dt, .004) - fps) * .05; mTV.color.setScalar(1.0); glows.forEach(p => p.material.color.copy(now.led).multiplyScalar(1.5 * now.pc)); fans.forEach(f => f.material.color.copy(now.led).multiplyScalar(.22 * now.pc)); photoU.forEach(m => m.emissive.setScalar(.5 * now.techo + .07)); 
    // cosas que se mueven
    now.door = ease(now.door, st.puerta ? 0 : 1, k * .7); M.act_door.material.userData.fill.value = now.door; M.act_door.rotation.set(0, THREE.MathUtils.degToRad(102) * (1 - now.door), 0);
    now.lid = ease(now.lid, focus === 'contacto' ? 1 : 0, k * .8); M.act_lid.rotation.set(-1.8 * now.lid, -.05, 0, 'YXZ');
    now.spin = ease(now.spin, now.spinTo, k * .35); M.act_chair.rotation.y = now.spin; move(dt, ms, k); if (C && C.root.visible) dirty = Math.max(dirty, C.update(dt, ms, k));
    if (!calm && now.pc > .05) { fans.forEach(f => f.rotateY(dt * 7 * now.pc)); dirty = Math.max(dirty, 1); }
    // camara
    if (tween) {
      tween.t = Math.min(1, tween.t + dt / 1.15); const q = tween.t, e = q < .5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2, { a, b } = tween, L = (m, n) => m + (n - m) * e;
      eye.p.lerpVectors(a.p, b.p, e); eye.yaw = L(a.yaw, b.yaw); eye.pit = L(a.pit, b.pit); eye.fov = L(a.fov, b.fov); off.x = L(a.ox ?? 0, b.ox ?? 0); off.y = L(a.oy ?? 0, b.oy ?? 0); dirty = 3; if (q === 1) { tween = null; overlay(); }
    } else if (!focus && !look.peek) {
      if (keys.size) { let x = 0, z = 0; keys.forEach(n => { x += dirs[n][0]; z += dirs[n][1]; }); const s = Math.sin(look.yaw), c = Math.cos(look.yaw); const nx = look.x + (x * c + z * s) * dt * 1.1, nz = look.z + (z * c - x * s) * dt * 1.1, X = v => HOME.p.x + v, Y = v => -HOME.p.z - v, ok = (a, b) => freeAt(X(a), Y(b)) && (X(a) < 0 || st.puerta || Math.abs(Y(b) - 2.5) > .25) && (X(a) > 0 || st.taller || Math.abs(Y(b) - 2.9) > .3);
        if (ok(nx, nz)) { look.x = nx; look.z = nz; } else if (ok(nx, look.z)) look.x = nx; else if (ok(look.x, nz)) look.z = nz;
        const inn = zoneAt(X(look.x), Y(look.z)); if (inn !== (zona || 'pieza')) { setZone(inn); ver(); } if (inn === 'comedor' && !C) traerCasa().catch(() => {}); dirty = 3; }
      if (zona === 'taller') { const v = st.taller && Math.cos(look.yaw) > -.4; if (g.scene.visible !== v) { ver(); dirty = 3; } } const t = pose(null); for (const n of ['yaw', 'pit', 'fov']) eye[n] = Math.abs(t[n] - eye[n]) < 1e-4 ? t[n] : (dirty = 3, eye[n] + (t[n] - eye[n]) * (calm ? 1 : Math.min(1, k * 2.2))); if (eye.p.distanceTo(t.p) > 1e-4) { eye.p.lerp(t.p, calm ? 1 : k * 1.6); dirty = 3; }
    }
    if (envDue && ms > envDue) { envDue = 0; reflect(); }
    if (playing && !tween) return; if (dirty <= 0) return; dirty--;
    const m = focus || calm || tween ? 0 : 1; cam.position.copy(eye.p); cam.rotation.set(eye.pit, eye.yaw, focus ? 0 : -.0); cam.translateX(par.x * .09 * m); cam.translateY(-par.y * .05 * m); cam.fov = eye.fov; cam.aspect = innerWidth / innerHeight;
    if (off.x || off.y) cam.setViewOffset(innerWidth, innerHeight, off.x, off.y, innerWidth, innerHeight); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    comp ? comp.render() : gl.render(scene, cam);
    if (!focus) for (const [k0, d] of Object.entries(dots)) { tmp.copy(d.p).project(cam); let ok = tmp.z < 1 && Math.abs(tmp.x) < .98 && Math.abs(tmp.y) < .95; ok &&= d.z.includes(zona || 'pieza'); d.on = ok; d.x = (tmp.x + 1) / 2 * innerWidth; d.y = (1 - tmp.y) / 2 * innerHeight; d.a.style.visibility = ok ? '' : 'hidden'; d.a.style.transform = `translate(${d.x}px,${d.y}px)`; }
    if (!$('os').hidden && !narrow()) stick($('os'), 'screen_main'); if (!$('tv').hidden && !narrow()) stick($('tv'), 'screen_tv');
    // si el equipo no llega, bajar calidad
    if (slowest.length < 90 && !root.classList.contains('entrada')) { slowest.push(dt); if (slowest.length === 90 && !calm && slowest.slice(30).reduce((a, b) => a + b) / 60 > .034) { comp = null; gl.setPixelRatio(1); size(); } }
  };
  size(); route(true); tick(performance.now() + 16); reflect(); window.__room = { eye, look, st, now, U, gl, act, what, os, tv, room, kd, M, cam, pass, traerCasa, casa: () => C, zona: () => zona || 'pieza' };
  // si entra por el túnel, la llegada (el envión de la cámara y la compu que arranca) espera a que salga
  const llegar = () => { if (!focus && !calm) { eye.p.z += .55; eye.fov += 5; dirty = 3; } setTimeout(() => traerCasa().catch(e => console.warn(e)), calm ? 0 : 2500); setTimeout(() => { if (os.stage === 'off' && st.corriente) os.power(); }, calm ? 200 : 1300); };
  gl.setAnimationLoop(tick); root.classList.add('ready'); root.dataset.ready = '1'; setTimeout(() => $('load').remove(), 1100); addEventListener('acercando', () => { if (os.stage === 'off' && st.corriente) os.power(); }, { once: true }); root.classList.contains('entrada') ? addEventListener('entrar', llegar, { once: true }) : llegar(); dispatchEvent(new Event('casa-lista'));
}
