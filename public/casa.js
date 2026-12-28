// Cocina y taller: modelo propio, luces, impresoras que imprimen y todo lo que se toca ahí.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { projects, tech, career, grana, stack } from './datos.js';
import { FIG, box, lathe } from './figuras.js';

const V = p => new THREE.Vector3(p[0], p[2], -p[1]);
const card = (h, m, b) => `<h2>${h}</h2>${m ? `<p class="meta">${m}</p>` : ''}${b}`, shop = `<p><a class="big" href="${grana.link}" target="_blank" rel="noopener">Ver y comprar en ${grana.ig}</a></p>`;
const proj = q => card(q.n, q.s, `<p>${q.d}</p><ul>${q.p.map(x => `<li>${x}</li>`).join('')}</ul><p class="tech">${q.t}</p>${q.l.map(([a, u]) => `<p><a href="${u}" target="_blank" rel="noopener">${a}</a></p>`).join('')}`);
const by = k => projects.find(p => p.k === k);
export const NAMES = {
  cocina: 'Pasar a la cocina', taller: 'Pasar al taller', heladera: 'La heladera', imanes: 'Los imanes', micro: 'El microondas', perillas: 'Las hornallas', pava: 'La pava', radio: 'La radio', cajon: 'El cajón', almanaque: 'El almanaque', vasosalu: 'Los vasos de aluminio', puertataller: 'La puerta del taller',
  vaso3d_1: 'La gallina con sombrero', vaso3d_2: 'La gallina', vaso3d_3: 'El colorado', vaso3d_4: 'El gorila', vaso3d_5: 'El que falta terminar', tubo: 'El tubo de luz', goma: 'La cubierta', herramientas: 'Las herramientas', estanteria: 'La estantería', cartel: 'Grana 3D',
};
// una impresora por proyecto
const JOBS = [['pipo', 'la estrella de PIPO', '#f6b81c'], ['surgis', 'el marcador de SUR GIS', '#1a7fb0'], ['kipi', 'un llavero de Kipi', '#e8641b'], ['bitacora', 'el cuaderno de Bitácora', '#1f8f62'], ['sigic', 'el birrete de SiGIC', '#7b3aa0']];
JOBS.forEach(([k], i) => { NAMES['imp_' + (i + 1)] = `Imprimir ${JOBS[i][1]}`; }); stack.forEach(([n], i) => { NAMES['fil_' + (i + 1)] = n; });

export async function casa({ gl, scene, U, V: _, tex, blob, small, calm, st, say, sfx, room, peek, kick, touchEnv, paper }) {
  const root = new THREE.Group(), M = {}, targets = [], S = small ? '_m' : '';
  const load = async () => { const s = atob(JSON.parse(await (await blob('casa.json')).text()).glb), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new GLTFLoader().parseAsync(a.buffer, ''); };
  const [g, info, ...maps] = await Promise.all([load(), fetch('casa_datos.json').then(r => r.json()), ...['cocina', 'taller'].flatMap(n => [tex(`${n}_albedo${S}.jpg`, true), tex(`${n}_techo.jpg`), tex(`${n}_luces.jpg`)]), tex('fotos/almanaque.jpg', true)]);
  Object.assign(U, { uTubo: { value: 1 }, uFuego: { value: 0 }, uHelad: { value: 0 } });
  const baked = i => {
    const [alb, tT, tL] = maps.slice(i * 3, i * 3 + 3), k = info.luces[['cocina', 'taller'][i]], m = new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffffff, roughness: 1 }); m.userData.hover = { value: 0 }; m.userData.fill = { value: 0 };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U, { tAlb: { value: alb }, tT: { value: tT }, tL: { value: tL }, uHover: m.userData.hover, uFill: m.userData.fill });
      sh.vertexShader = 'attribute vec2 uv1;varying vec2 vM;varying vec2 vB;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvB=uv;vM=vec2(uv1.x,1.-uv1.y);');
      sh.fragmentShader = 'varying vec2 vM;varying vec2 vB;uniform sampler2D tAlb,tT,tL;uniform float uTecho,uTubo,uFuego,uHelad,uHover,uEnv,uFill;float gOcc;vec3 gAlb;\n' + sh.fragmentShader
        .replace('#include <roughnessmap_fragment>', 'gAlb=texture2D(tAlb,vB).rgb;float roughnessFactor=clamp(vM.x+(.22-dot(gAlb,vec3(.33)))*.3,.06,1.);')
        .replace('#include <emissivemap_fragment>', `vec3 a=texture2D(tT,vB).rgb,b=texture2D(tL,vB).rgb;
          vec3 L=a*a*${(k.techo * (i ? 2.3 : .95)).toFixed(3)}*uTecho+b.r*b.r*${(k.tubo * 1.3).toFixed(3)}*uTubo*vec3(.95,.98,1.)+b.g*b.g*${k.fuego.toFixed(3)}*uFuego*vec3(.35,.55,1.)+b.b*b.b*${(k.helad ?? 0).toFixed(3)}*uHelad*vec3(.96,1.,1.);
          L+=uFill*vec3(.45)*(uTecho+.4*uTubo);gOcc=clamp(dot(L,vec3(.33))*2.2,.04,1.);
          totalEmissiveRadiance=gAlb*L*(1.+uHover*.5)+gAlb*uHover*.02+gAlb*vM.y*8.*(vM.y>.5?${i ? 'uTubo' : 'uTecho'}*.8:0.);`)
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectSpecular*=gOcc*uEnv;');
    };
    m.customProgramCacheKey = () => 'casa' + i; return m;
  };
  // piezas hechas en la web (figuras, tubos, llamas): luz simple de arriba
  const lit = (color, fila = 0) => { const m = new THREE.MeshStandardMaterial({ color: 0, emissive: new THREE.Color(color), roughness: .42 }); m.userData.hover = { value: 0 }; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, { uTecho: U.uTecho, uTubo: U.uTubo, uCorte: m.userData.corte ?? { value: 99 } }); sh.vertexShader = 'varying vec3 vP,vNw;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;vNw=normalize(mat3(modelMatrix)*normal);'); sh.fragmentShader = 'varying vec3 vP,vNw;uniform float uTecho,uTubo,uCorte;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `if(vP.y>uCorte)discard;float w=.34+.4*max(vNw.y,0.)+.16*max(vNw.x,0.)+.1*max(vNw.z,0.);${fila ? 'w*=.9+.1*sin(vP.y*4200.);' : ''}if(!gl_FrontFacing)w=.5;totalEmissiveRadiance*=w*(uTecho*.6+uTubo*.85);`); }; m.customProgramCacheKey = () => 'lit' + fila; return m; };
  const mats = [baked(0), baked(1)], K1 = /^(cocina2|hs_mantel|hs_heladera|act_(cajon|perillas|pava|heladera|imanes|radio|vasosalu|vaso3d_))/, moving = /^(act_|hs_(?=tubo))/;
  const micro = paper(300, 190, () => {}), pant = JOBS.map(() => paper(312, 200, () => {}));
  const keyOf = n => n === 'photo_almanaque' ? 'almanaque' : n === 'screen_micro' ? 'micro' : /^(screen_imp|act_(cama|puente|pico))_/.test(n) ? 'imp_' + n.slice(-1) : moving.test(n) ? n.replace(moving, '') : null;
  const owner = {}; let tris = 0;
  g.scene.traverse(o => {
    if (!o.isMesh) return; const n = o.name; M[n] = o; tris += (o.geometry.index?.count ?? 0) / 3; targets.push(o); const k = keyOf(n);
    if (n === 'photo_almanaque') { o.material = new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: maps[6], roughness: .4 }); return; }
    if (n === 'screen_micro') { o.material = new THREE.MeshBasicMaterial({ map: micro }); return; }
    if (n.startsWith('screen_imp')) { o.material = new THREE.MeshBasicMaterial({ map: pant[+n.slice(-1) - 1] }); return; }
    o.material = moving.test(n) ? baked(K1.test(n) ? 0 : 1) : mats[K1.test(n) ? 0 : 1]; if (k) (owner[k] ??= []).push(o.material.userData.hover);
  });
  root.add(g.scene); scene.add(root);
  const rest = {}; for (const n in M) if (n.startsWith('act_')) rest[n] = M[n].position.clone();

  // --- impresoras ---
  const local = (i, x, y, z) => { const { p, rz } = info.imp[i], c = Math.cos(rz), s = Math.sin(rz); return V([p[0] + x * c - y * s, p[1] + x * s + y * c, p[2] + z]); }, dir = (i, x, y) => { const c = Math.cos(info.imp[i].rz), s = Math.sin(info.imp[i].rz); return new THREE.Vector3(x * c - y * s, 0, -(x * s + y * c)); };
  const BED = .0955, NOZ = .287;
  const imps = JOBS.map(([k, n, c], i) => {
    const fig = new THREE.Group(), corte = { value: 99 }; let H = 0;
    for (const [geo, col] of FIG[i]()) { const m = lit(col || c, 1); m.userData.corte = corte; m.side = THREE.DoubleSide; const o = new THREE.Mesh(geo, m); geo.computeBoundingBox(); H = Math.max(H, geo.boundingBox.max.y); fig.add(o); }
    fig.position.copy(local(i, 0, -.01, BED)); fig.rotation.y = info.imp[i].rz + (i === 0 || i === 1 ? 0 : -.35); fig.scale.setScalar(1.25); H *= 1.25; fig.visible = false; root.add(fig);
    const hilos = [0, 1, 2, 3].map(q => { const o = new THREE.Mesh(new THREE.BufferGeometry(), lit('#eef0f0')); root.add(o); return o; });
    return { i, k, n, c, fig, corte, H, y0: fig.position.y, hilos, x: 0, z: 0, y: 0, t: -1, done: false, drawn: '' };
  });
  const pose = (m, x, y, z) => { // x cabezal, y cama, z altura
    const { i } = m, a = dir(i, x, 0), b = dir(i, 0, y); M[`act_puente_${i + 1}`].position.copy(rest[`act_puente_${i + 1}`]).y += z; const h = M[`act_pico_${i + 1}`]; h.position.copy(rest[`act_pico_${i + 1}`]).add(a).y += z; M[`act_cama_${i + 1}`].position.copy(rest[`act_cama_${i + 1}`]).add(b); m.fig.position.copy(local(i, 0, -.01, BED)).add(b);
    m.hilos.forEach((o, q) => { const e = (q - 1.5) * .008, A = local(i, x + e, .018, .41 + z), B = local(i, .295 + e * 1.4, -.03, .325), top = .6 + z * .5 + q * .012; o.geometry.dispose(); o.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A, local(i, x + e + .012, .02, .5 + z * .85), local(i, (x + .295) / 2 + e, .01 + e, top), local(i, .29 + e, -.015, .47 + z * .3), B]), 26, .0021, 5); });
  };
  const F = '600 30px Figtree,sans-serif', panel = (m, p) => { const id = `${p < 0 ? 'l' : p >= 1 ? 'f' : Math.round(p * 50)}`; if (id === m.drawn) return; m.drawn = id; const t = pant[m.i], x = t.image.getContext('2d'); x.fillStyle = '#0b1420'; x.fillRect(0, 0, 312, 200); x.textAlign = 'left'; x.fillStyle = '#8fa3b8'; x.font = '500 22px Figtree,sans-serif'; x.fillText(p < 0 ? 'Lista para imprimir' : p >= 1 ? 'Terminada' : 'Imprimiendo', 20, 40); x.fillStyle = '#fff'; x.font = F; x.fillText(by(m.k).n.split(':')[0].slice(0, 17), 20, 84); x.fillStyle = '#22384d'; x.beginPath(); x.roundRect(20, 116, 272, 14, 7); x.fill(); x.fillStyle = m.c; x.beginPath(); x.roundRect(20, 116, Math.max(14, 272 * Math.max(0, Math.min(1, p))), 14, 7); x.fill(); x.fillStyle = '#fff'; x.font = '600 34px Figtree,sans-serif'; x.fillText(p < 0 ? '0%' : `${Math.round(Math.min(1, p) * 100)}%`, 20, 176); t.needsUpdate = true; };
  imps.forEach(m => { pose(m, 0, 0, 0); panel(m, -1); });
  const print = i => { const m = imps[i]; kick('imp'); peek(`imp_${i + 1}`, [...(p => [p.x, -p.z, p.y])(local(i, .06, -.02, .24))], (d => [d.x, -d.z, .42])(dir(i, -.16, -1)), [.66, .56], proj(by(m.k)));
    if (m.t >= 0) return; m.fig.visible = true; m.done = false; if (calm) { m.corte.value = 99; m.done = true; panel(m, 1); return; } m.corte.value = m.y0; m.t = 0; m.say = false; sfx.power(true); };

  // --- fuego y vapor ---
  const flames = new THREE.Group(), fm = new THREE.MeshBasicMaterial({ color: '#4a86ff', transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }), fg = new THREE.ConeGeometry(.0062, .03, 7).translate(0, .013, 0);
  for (const h of info.horn) for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, o = new THREE.Mesh(fg, fm); o.position.copy(V([h[0] + Math.cos(a) * .036, h[1] + Math.sin(a) * .036, h[2] + .006])); o.rotation.set(Math.sin(a) * -.55, 0, -Math.cos(a) * .55); flames.add(o); } flames.visible = false; root.add(flames);
  const puff = paper(64, 64, (x, w) => { const q = x.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, '#fff'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, w, w); });
  const steam = Array.from({ length: 10 }, (_, i) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, opacity: 0, depthWrite: false })); o.userData.f = i / 10; root.add(o); return o; }); let hot = 0, whistled = false;
  const fire = () => { st.fuego = !st.fuego; sfx.relay(); kick('perillas'); hot = 0; whistled = false; say(st.fuego ? 'Prendiste las hornallas. En un rato hierve la pava.' : 'Apagaste las hornallas.'); touchEnv(); };
  // --- microondas, heladera ---
  let cook = 0; const microDraw = () => { const x = micro.image.getContext('2d'); if (cook > 0) { const q = x.createRadialGradient(150, 90, 10, 150, 95, 190); q.addColorStop(0, '#ffd27a'); q.addColorStop(1, '#5a3208'); x.fillStyle = q; } else x.fillStyle = '#0a0908'; x.fillRect(0, 0, 300, 190); if (cook > 0) { x.save(); x.translate(150, 140); x.fillStyle = '#c99a4c'; x.beginPath(); x.ellipse(0, 12, 88, 14, 0, 0, 7); x.fill(); const s = Math.cos(cook * 1.6); x.fillStyle = '#16449c'; x.fillRect(-24, -52, 48, 62); x.strokeStyle = '#16449c'; x.lineWidth = 9; x.beginPath(); x.ellipse(s * 32, -20, Math.abs(s) * 14 + 1, 17, 0, 0, 7); x.stroke(); x.restore(); x.fillStyle = '#fff'; x.font = '700 30px "JetBrains Mono",monospace'; x.fillText('0:' + String(Math.ceil(cook)).padStart(2, '0'), 212, 38); } micro.needsUpdate = true; }; microDraw();
  const now = { hel: 0, caj: 0, puerta: 0, tubo: 1, fuego: 0, out: stack.map(() => 0) }; let fil = -1;
  const granaCard = (t, extra) => card(t, t === 'Grana 3D' ? `Desde ${grana.desde}` : `Grana 3D, desde ${grana.desde}`, `<p>${extra}</p>${shop}`);
  const see = (k, html, from, grow = 1.3) => { const o = M['act_' + k] ?? M['photo_' + k], b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()); peek(k, [c.x, -c.z, c.y], from, [Math.max(s.x, s.z) * grow, s.y * grow], html); kick(k); };
  const usa = ([n, alt]) => projects.filter(p => p.t.split(', ').some(t => t === n || t === alt));
  const ACT = {
    heladera: () => { st.heladera = !st.heladera; st.heladera ? sfx.cloth() : sfx.wood(); say(st.heladera ? 'Abriste la heladera.' : 'Cerraste la heladera.'); }, cajon: () => { st.cajon = !st.cajon; sfx.wood(); }, perillas: fire,
    pava: () => { kick('pava'); sfx.glass(); if (!st.fuego) fire(); else say(hot > 6 ? 'El agua está lista para el mate.' : 'Falta un poco para que hierva.'); }, radio: () => { kick('radio'); room.music(); say(room.state().musica ? 'Suena la radio.' : 'Apagaste la radio.'); },
    micro: () => { if (cook > 0) { cook = 0; microDraw(); sfx.click(); return; } cook = calm ? 1 : 9; sfx.power(true); microDraw(); }, vasosalu: () => { kick('vasosalu'); sfx.glass(); see('vasosalu', granaCard('El vaso de adentro', 'Cada personaje lleva un vaso de aluminio adentro. La pieza impresa es el cuerpo que lo abraza.'), [-.25, 1, .3], 1.6); },
    puertataller: () => { st.taller = !st.taller; sfx.door(); touchEnv(); }, tubo: () => { st.tubo = !st.tubo; sfx.relay(); touchEnv(); say(st.tubo ? 'Prendiste el tubo del taller.' : 'Apagaste el tubo del taller.'); },
    goma: () => { kick('goma'); sfx.wood(); say('Una cubierta guardada abajo del banco.'); },
    imanes: () => see('imanes', card('La puerta de la heladera', 'Notas pegadas con imanes', `<ul><li>Vivo en Lanús, provincia de Buenos Aires.</li><li>Trabajo en sistemas para el Municipio de Lanús.</li><li>Estudio Analista Funcional y me formo en ciberdefensa.</li><li>Tengo mi emprendimiento de impresión 3D: Grana 3D, desde ${grana.desde}.</li><li>Hice mi propio videojuego: PIPO, gratis en Microsoft Store.</li></ul>`), [1, -.05, .02], 1.25),
    almanaque: () => see('almanaque', card('En qué ando', 'Mi recorrido', career.map(c => `<article><h3>${c.r}</h3><p class="meta">${c.h}, ${c.y.toLowerCase()}</p><p>${c.p}</p></article>`).join('')), [.05, 1, .02], 1.2),
    herramientas: () => { sfx.pencils(); see('herramientas', card('Mis herramientas', 'Las de la pared y las del código', tech.map(([a, b]) => `<article><h3>${a}</h3><p>${b}</p></article>`).join('')), [1, -.05, .02], 1.1); },
    estanteria: () => { sfx.wood(); kick('estanteria'); peek('estanteria', [-.36, .93, 1.22], [-1, .1, .12], [.9, .95], granaCard('Listo para vender', 'Tazas, vasos y piezas impresas en este taller. Todo lo que se ve acá está a la venta.') + `<p>Las ventas, el stock y los eventos los llevo con una app que programé yo: ${by('grana').n}, hecha con React Native y Firebase.</p>`); },
    cartel: () => see('cartel', granaCard('Grana 3D', 'Mi emprendimiento de impresión 3D. Diseño, imprimo y vendo todo lo que se ve en este taller y en la mesa de la cocina.') + `<p>También programé sus herramientas: la app de gestión con ventas, stock y catálogo, y Kipi, para diseñar llaveros con NFC.</p>`, [0, 1, .02], 1.25),
  };
  const VASO = ['Un vaso con personaje, impreso en 3D. El sombrero sale y adentro va un vaso de aluminio.', 'El mismo personaje sin sombrero: se ve cómo calza el vaso de aluminio en el cuerpo impreso.', 'El pelo, la cara y la campera van en colores distintos, y en el medio queda el hueco para el vaso.', 'La cara, la gorra y las tiras de la campera tienen relieve propio. Se sostiene parado y entra un vaso completo.', 'Así se ve un vaso a mitad de camino. Las partes de color se suman después.'];
  VASO.forEach((t, i) => { ACT['vaso3d_' + (i + 1)] = () => { sfx.glass(); see('vaso3d_' + (i + 1), granaCard(NAMES['vaso3d_' + (i + 1)], t), [.12, 1, .28], 1.7); }; });
  JOBS.forEach((_, i) => { ACT['imp_' + (i + 1)] = () => print(i); });
  stack.forEach((s, i) => { ACT['fil_' + (i + 1)] = () => { const u = usa(s), k = 'fil_' + (i + 1); sfx.pencils(); see(k, card(s[0], 'Un filamento por tecnología', u.length ? `<p>La usé en:</p>${u.map(p => `<article><h3>${p.n}</h3><p class="meta">${p.s}</p><p>${p.d}</p></article>`).join('')}` : '<p>Es parte de lo que manejo. En este portfolio todavía no hay un proyecto mío que la use.</p>'), [1, -.42, .1], 2.2); fil = i; }; });
  const MOVE = {}; for (let i = 1; i < 6; i++) MOVE['vaso3d_' + i] = (o, a, s, r) => { o.position.y = r.y + Math.abs(s(7)) * .05 * a * a; o.rotation.y = a * 6.283; }; for (const n of ['vasosalu', 'pava']) MOVE[n] = (o, a, s) => { o.rotation.z = s(14) * .05 * a; }; MOVE.radio = (o, a, s) => { o.rotation.z = s(16) * .04 * a; }; MOVE.herramientas = (o, a, s) => { o.rotation.z = 0; o.rotation.x = s(11) * .012 * a; }; MOVE.cartel = (o, a, s) => { o.rotation.x = s(9) * .03 * a; }; MOVE.goma = (o, a, s, r) => { o.position.x = r.x + Math.sin((1 - a) * Math.PI) * .12; o.rotation.z = -Math.sin((1 - a) * Math.PI) * .4; };

  const ease = (v, to, k) => Math.abs(to - v) < .003 ? to : calm ? to : v + (to - v) * k;
  return { M, targets, rest, owner, MOVE, ACT, keyOf, tris, root, now, imps, hasMove: true,
    // la base de cada impresora, el cuerpo del micro y la heladera estan en la malla fija: se reconocen por donde caen
    region: (n, x, y, z) => { if (n === 'taller') { for (const m of imps) { const p = info.imp[m.i].p; if (Math.hypot(x - p[0], y - p[1]) < .44 && z > p[2] + .012 && z < p[2] + .5) { const q = dir(m.i, 1, 0), u = (x - p[0]) * q.x - (y - p[1]) * q.z; if (u > -.22 && u < .43) return 'imp_' + (m.i + 1); } } if (x < -3.38 && y > .7 && y < 1.95 && z > 1.12 && z < 1.65) return 'herramientas'; if (y > .97 && y < 1.57 && z < .62 && x < -2.6) return 'goma'; return null; } if (n === 'hs_heladera') return 'heladera'; if (n === 'cocina2') { if (x > -1.52 && x < -.95 && y < 3.45 && z > 1.55 && z < 1.88) return 'micro'; if (x > -1.45 && x < -.68 && y > 5.4 && z < 1.74) return 'heladera'; if (x < -2.3 && y > 4.5 && y < 5.12 && z > .1 && z < 1) return 'perillas'; } return null; },
    clear: () => { fil = -1; },
    update: (dt, ms, k) => {
      let busy = 0; const E = (n, to, q = k) => { const v = ease(now[n], to, q); if (v !== now[n]) busy = 2; now[n] = v; return v; };
      M.act_heladera.rotation.y = -1.35 * E('hel', st.heladera ? 1 : 0, k * .6); M.act_heladera.material.userData.fill.value = now.hel * .6; U.uHelad.value = Math.min(1, now.hel * 3) * .55; M.act_cajon.position.copy(rest.act_cajon).x += .3 * E('caj', st.cajon ? 1 : 0, k * .8); M.act_puertataller.rotation.set(0, -1.693 * (1 - E('puerta', st.taller ? 0 : 1, k * .7)), 0); M.act_puertataller.material.userData.fill.value = now.puerta * .5;
      U.uTubo.value = E('tubo', st.tubo ? 1 : 0, k * 2); U.uFuego.value = E('fuego', st.fuego ? 1 : 0); M.photo_almanaque.material.emissive.setScalar(.42 * U.uTecho.value + .04);
      now.out.forEach((v, i) => { const q = ease(v, i === fil ? 1 : 0, k * .7), o = M['act_fil_' + (i + 1)]; if (q !== v || (i === fil && !calm)) { now.out[i] = q; o.position.copy(rest['act_fil_' + (i + 1)]).x += .2 * q; o.rotation.z = i === fil ? o.rotation.z - dt * .9 : o.rotation.z; busy = 2; } });
      flames.visible = now.fuego > .05; if (flames.visible && !calm) { busy = 2; flames.children.forEach((o, i) => o.scale.set(1, now.fuego * (.85 + .3 * Math.sin(ms * .021 + i * 2.4) * Math.sin(ms * .013 + i)), 1)); hot += dt; }
      const vap = st.fuego && hot > 6; if (vap && !whistled) { whistled = true; sfx.note(); say('Hirvió la pava.'); } steam.forEach(o => { const f = o.userData.f = vap ? (o.userData.f + dt * .4) % 1 : o.userData.f; o.material.opacity = vap ? .22 * Math.sin(f * Math.PI) * (U.uTecho.value + .15) : 0; o.visible = vap; o.position.copy(V(info.horn[1])).add(new THREE.Vector3(.13 + Math.sin(f * 7 + o.id) * .02 * f, .16 + f * .4, 0)); o.scale.setScalar(.03 + f * .16); });
      if (cook > 0) { const c = Math.ceil(cook * 8); cook -= dt; if (cook <= 0) { cook = 0; sfx.note(); say('Listo.'); } if (Math.ceil(cook * 8) !== c) microDraw(); busy = 2; }
      for (const m of imps) if (m.t >= 0) { m.t += dt / 11; const p = Math.min(1, m.t), h = m.H * p, w = ms * .001, fade = Math.min(1, (1 - p) * 12, p * 12); busy = 2; pose(m, Math.sin(w * 5.2) * .042 * fade + (p === 1 ? 0 : 0), Math.sin(w * 3.1 + 1) * .03 * fade, (BED + h - NOZ) * Math.min(1, p * 40) + (p === 1 ? .0 : 0)); m.corte.value = m.y0 + h; panel(m, p); if (Math.floor(w * 7) !== m.tk) { m.tk = Math.floor(w * 7); if (m.tk % 3 === 0) sfx.tick(); } if (p === 1) { m.t = -2; m.back = 0; m.corte.value = 99; sfx.hello(); say(`Terminó de imprimirse ${m.n}.`); } } else if (m.t === -2) { m.back = Math.min(1, m.back + dt * 1.2); busy = 2; pose(m, 0, -.05 * m.back, (BED + m.H - NOZ) * (1 - m.back)); if (m.back === 1) m.t = -1; }
      return busy;
    } };
}
