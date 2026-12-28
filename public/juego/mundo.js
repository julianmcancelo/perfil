// Tomado de julianmcancelo/pipo-web. Cambio: mide el lienzo en vez de la ventana, para jugarlo dentro de la tele.
// El bosque en 3D: carga de modelos, materiales, hora del día, decoración y cámara.
// Medidas en metros. Pipo está siempre en el origen y mira hacia -Z; lo que avanza es el mundo.
import * as THREE from './lib/three.module.min.js';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder.module.js';
export { THREE };

export const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const movil = matchMedia('(pointer:coarse)').matches || innerWidth < 700;
const TRAMO = 20, CURVA = 0.00042;
const C = h => new THREE.Color('#' + h);
const mezcla = (a, b, t) => a + (b - a) * t;

// Colores de Docs/Momentos/momentos.json. Orden: amanecer, día, atardecer, noche (y vuelve a empezar).
export const HORAS = ['amanecer', 'dia', 'atardecer', 'noche'];
const M = [
  { sol: [-30, 24], solC: 'FFC9A0', solF: 2.5, amb: 'DCE2F4', suelo: 'C9A9A0', ambF: 2.25, cielo: [[0, 'FFE9B8'], [.08, 'FFC8B4'], [.18, 'F6AECB'], [.3, 'B7B8F0'], [.5, '86BDF2']], niebla: 'FBD5D6', nieblaM: .62, halo: 'FFE6B4', haloF: .5, luces: .15, bichos: 0, estrellas: .1 },
  { sol: [152, 52], solC: 'FFF0D0', solF: 2.15, amb: 'FFFAF0', suelo: 'C3C79A', ambF: 1.95, cielo: [[0, 'E6F7FB'], [.1, 'A3E0F9'], [.22, '5CC8F5'], [.4, '52BFF2'], [.6, '49B4EC']], niebla: 'DDF3FA', nieblaM: .38, halo: 'FFF6D8', haloF: 0, luces: 0, bichos: 0, estrellas: 0 },
  { sol: [24, 23], solC: 'FFC29C', solF: 2.8, amb: 'F0D2E4', suelo: 'BC90A0', ambF: 2.35, cielo: [[0, 'FFDFA0'], [.09, 'FFB284'], [.17, 'F88FA8'], [.28, 'A47BDC'], [.48, '5B57C8']], niebla: 'FFC79C', nieblaM: .55, halo: 'FFD08A', haloF: .85, luces: .45, bichos: .45, estrellas: 0 },
  { sol: [-34, 42], solC: 'C4D4FF', solF: 1.9, amb: 'B4B8F8', suelo: '7E78CC', ambF: 2.3, cielo: [[0, '8E8FE8'], [.1, '6A70DA'], [.28, '4450B8'], [.45, '353FA2'], [.6, '2A3390']], niebla: '7F8AE6', nieblaM: .55, halo: 'DDE6FF', haloF: .3, luces: 1, bichos: 1, estrellas: 1 },
].map(m => ({ ...m, solC: C(m.solC), amb: C(m.amb), suelo: C(m.suelo), niebla: C(m.niebla), halo: C(m.halo).convertLinearToSRGB(), cieloP: m.cielo.map(s => s[0]), cieloC: m.cielo.map(s => C(s[1]).convertLinearToSRGB()) }));

export const U = { // valores compartidos por todos los materiales
  tiempo: { value: 0 }, luces: { value: 0 }, nieblaM: { value: .5 }, detalle: { value: null },
  // El arcoíris del cielo empieza gris y cada banda se pinta cuando se gana su color.
  banda: { value: ['F0706A', 'FFA552', 'FFD85A', '7FCF68', '66C9F3', '6488EA', 'A98BEE'].map(C) }, bandaF: { value: [0, 0, 0, 0, 0, 0, 0] },
};

// ---------- carga con progreso real ----------
const PESO = { 'arte/bosque.json': 2150788, 'arte/pipo.json': 1040308 };
async function bajar(url, avance) {
  const r = await fetch(new URL(url, import.meta.url));
  if (!r.ok) throw new Error(url + ' ' + r.status);
  const abrir = t => { const b = atob(JSON.parse(t)[0]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
  if (!r.body) return abrir(await r.text());
  const lector = r.body.getReader(), partes = []; let n = 0;
  for (;;) { const { done, value } = await lector.read(); if (done) break; partes.push(value); n += value.length; avance(url, n); }
  return abrir(await new Blob(partes).text());
}
const textura = (url, color, voltear = true) => new Promise((si, no) => new THREE.TextureLoader().load(new URL(url, import.meta.url).href, t => {
  t.flipY = voltear; if (color) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; si(t);
}, undefined, no));

// ---------- materiales ----------
// La columna de la paleta (u*16) dice qué superficie es: hojas, madera, piedra...
function preparar(mat, { viento = 0, brillo = null, curva = true, bosque = true, tinte = null, bandas = false } = {}) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { brillo: brillo || { value: 0 }, tinte: { value: tinte } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float tiempo; ${bosque ? 'attribute vec2 det; varying vec2 vDet;' : ''} ${bandas ? 'varying float vRadio;' : ''}`)
      .replace('#include <project_vertex>', `
      vec4 wp = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        wp = instanceMatrix * wp;
      #endif
      wp = modelMatrix * wp;
      ${bosque ? 'vDet = det / 500.0;' : ''} ${bandas ? 'vRadio = length(position.xy);' : ''}
      ${viento ? `float hoja = step(uv.x*16.0, 4.0) + step(13.0, uv.x*16.0)*step(uv.x*16.0, 14.0);
      wp.x += sin(tiempo*1.7 + wp.x*.6 + wp.z*.35) * .018 * max(transformed.y, 0.0) * hoja;` : ''}
      ${curva ? `wp.y -= wp.z*wp.z*${CURVA};` : ''}
      vec4 mvPosition = viewMatrix * wp;
      gl_Position = projectionMatrix * mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float luces, nieblaM, brillo; uniform sampler2D detalle; ${bosque ? 'varying vec2 vDet; float alto = .5;' : ''} ${tinte ? 'uniform vec3 tinte;' : ''} ${bandas ? 'varying float vRadio; uniform vec3 banda[7]; uniform float bandaF[7];' : ''}`)
      .replace('#include <fog_fragment>', `
      #ifdef USE_FOG
      float niebla = pow(smoothstep(fogNear, fogFar, vFogDepth), .8) * nieblaM;
      gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, niebla);
      #endif`);
    if (bosque) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      float col = floor(vMapUv.x*16.0); vec3 d3 = texture2D(detalle, vDet).rgb; float fz = 0.0;
      if (col==4.0||col==5.0) { alto = d3.r; fz = .6; }
      else if (col>5.5&&col<8.5) { alto = d3.g; fz = .5; }
      else if (col<3.5||col==13.0) { alto = d3.b; fz = .42; }
      ${tinte ? 'if (col==11.0) diffuseColor.rgb = tinte;' : ''}
      ${bandas ? `if (col!=10.0) { fz = 0.0; float b = clamp((15.0 - vRadio) / 4.5 * 7.0, 0.0, 6.99);
        for (int i=0;i<7;i++) if (int(b)==i) diffuseColor.rgb = mix(vec3(.62,.6,.64) + .1*mod(float(i),2.0), banda[i], bandaF[i]); }` : ''}
      #ifdef USE_FOG
      fz *= 1.0 - smoothstep(12.0, 60.0, vFogDepth);
      #endif
      diffuseColor.rgb *= 1.0 + (alto - .5) * fz;`)
      .replace('#include <normal_fragment_maps>', `
      if (fz > .01) {
        vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
        vec3 r1 = cross(py, normal), r2 = cross(normal, px); float dt = dot(px, r1) * faceDirection;
        vec3 g = sign(dt) * (dFdx(alto)*r1 + dFdy(alto)*r2) * .05 * fz;
        normal = normalize(abs(dt)*normal - g);
      }`)
      .replace('#include <emissivemap_fragment>', `
      totalEmissiveRadiance += diffuseColor.rgb * brillo;
      if (vDet.y < -57.0) totalEmissiveRadiance += vec3(1.0,.6,.16) * luces * 1.3;`);
  };
  mat.customProgramCacheKey = () => [viento, !!brillo, curva, bosque, !!tinte, bandas].join();
  return mat;
}

export async function crearMundo(lienzo, avanceUI, ganadas = new Set()) {
  const bytes = {}, total = PESO['arte/bosque.json'] + PESO['arte/pipo.json'];
  const avance = (u, n) => { bytes[u] = n; avanceUI(Math.min(1, Object.values(bytes).reduce((a, b) => a + b, 0) / total)); };
  const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  const [binario, glb, paleta, detalle, pipoC, pipoN] = await Promise.all([
    bajar('arte/bosque.json', avance), bajar('arte/pipo.json', avance),
    textura('arte/paleta.png', true), textura('arte/detalle.webp', false), textura('arte/pipo_color.webp', true, false), textura('arte/pipo_normal.webp', false, false)]);
  paleta.generateMipmaps = false; paleta.minFilter = THREE.LinearFilter;
  detalle.wrapS = detalle.wrapT = THREE.RepeatWrapping; detalle.anisotropy = movil ? 2 : 8;
  U.detalle.value = detalle;

  const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(42, 1, .1, 900);
  escena.fog = new THREE.Fog(0xffffff, 7, 140);
  render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFSoftShadowMap;

  // ---------- piezas ----------
  await MeshoptDecoder.ready;
  const largo = new DataView(binario).getUint32(0, true), base = 4 + largo;
  const indice = JSON.parse(new TextDecoder().decode(new Uint8Array(binario, 4, largo)));
  const geo = {};
  for (const [n, p] of Object.entries(indice)) {
    const g = geo[n] = new THREE.BufferGeometry();
    const abrir = ([desde, bytes], cant, paso, modo = 'ATTRIBUTES') => { const u = new Uint8Array(cant * paso); MeshoptDecoder.decodeGltfBuffer(u, cant, paso, new Uint8Array(binario, base + desde, bytes), modo); return u.buffer; };
    const pos = new Int16Array(abrir(p.p, p.v, 8)), f = new Float32Array(p.v * 3);
    for (let i = 0; i < p.v; i++) for (let k = 0; k < 3; k++) f[i * 3 + k] = pos[i * 4 + k] / 32767 * p.s;
    g.setAttribute('position', new THREE.BufferAttribute(f, 3));
    const nb = new THREE.InterleavedBuffer(new Int8Array(abrir(p.n, p.v, 4)), 4);
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(nb, 3, 0, true));
    g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(abrir(p.u, p.v, 4)), 2, true));
    g.setAttribute('det', new THREE.BufferAttribute(new Int16Array(abrir(p.d, p.v, 4)), 2, false));
    g.setIndex(new THREE.BufferAttribute(p.a === 4 ? new Uint32Array(abrir(p.x, p.i, 4, 'TRIANGLES')) : new Uint16Array(abrir(p.x, p.i, 2, 'TRIANGLES')), 1));
  }
  const lambert = o => preparar(new THREE.MeshLambertMaterial({ map: paleta, side: THREE.DoubleSide }), o);
  const brilloEstrella = { value: 0 }, brilloLuna = { value: .42 };
  const matBosque = lambert({ viento: quieto ? 0 : 1 }), matFijo = lambert({}), matLejos = lambert({ curva: false }), matArco = lambert({ curva: false, bandas: true });
  const matEstrella = lambert({ brillo: brilloEstrella }), matLuna = lambert({ brillo: brilloLuna, curva: false });
  matLuna.fog = false;
  const suelto = (n, m = matFijo, sombra = true) => { const o = new THREE.Mesh(geo[n], m); o.castShadow = sombra; o.receiveShadow = sombra; return o; };
  // Varias copias de una pieza en una sola orden de dibujo.
  const copias = (n, max, m = matBosque, sombra = true) => {
    const o = new THREE.InstancedMesh(geo[n], m, max); o.count = 0; o.frustumCulled = false; o.castShadow = sombra; o.receiveShadow = true; return o;
  };

  // ---------- decoración: cuatro tramos fijos que se repiten ----------
  let semilla = 12; const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  const entre = (a, b) => a + azar() * (b - a);
  const BAJAS = ['Flower_01', 'Flower_02', 'Flower_03', 'Flower_04', 'Flower_05', 'Flower_05', 'Grass_01', 'Grass_01', 'Fern_01'];
  const MEDIAS = ['Bush_01', 'Bush_02', 'Rock_01', 'Rock_02', 'Mushroom_03', 'Stump_01', 'Fern_01', 'Flower_05'];
  const ALTAS = ['Tree_01', 'Tree_02', 'Tree_03', 'Tree_04', 'Tree_05', 'Tree_06', 'Mushroom_01', 'Mushroom_02'];
  const TRAMOS = [0, 1, 2, 3].map(t => {
    const l = [], puente = t === 3, pon = (n, x, z, y = .04, g = 0, e = 1) => l.push({ n, x, y, z: -z, g, e });
    pon(['Track_Straight_01', 'Track_Straight_02', 'Track_Straight_01', 'Track_Bridge_01'][t], 0, 0, 0);
    for (const lado of [-1, 1]) for (const [cant, a, b, nombres, e0, e1] of [[movil ? 11 : 19, 4.15, 5.7, BAJAS, 1, 1.5], [7, 5.9, 8.2, MEDIAS, .9, 1.4], [movil ? 5 : 7, 8.9, 14.2, ALTAS, 1, 1.5]])
      for (let i = 0; i < cant; i++) {
        const z = (i + entre(.1, .9)) * TRAMO / cant;
        if (puente && z > 4.6 && z < 15.4) continue;
        if (t === 1 && lado > 0 && a > 5.8 && z > 9 && z < 17) continue; // lugar de la casita
        pon(nombres[Math.floor(azar() * nombres.length)], lado * entre(a, b), z, .04, azar() * 6.28, entre(e0, e1));
      }
    if (t === 1) { pon('MushroomHouse_01', 7.8, 13, 0, .7); for (const z of [13, 15, 17]) pon('Fence_01', -3.98, z, 0); }
    if (t === 2) for (const z of [12, 14, 16]) pon('Fence_01', 3.98, z, 0);
    if (puente) {
      for (const [x, z] of [[4.7, 7.9], [-4.8, 8], [-4.4, 12.2], [5.2, 12.3]]) pon('Reeds_01', x, z, -.78, x, 1.15);
      for (const [x, z] of [[-5.6, 9.6], [5.2, 10.8], [-7.6, 10.3]]) pon('LilyPad_01', x, z, -.72, z, 1.2);
      pon('Waterfall_01', -11.5, 15, 0, .6, 1.3);
    }
    pon('Lantern_01', t % 2 ? -3.85 : 3.85, 18.2, 0, t % 2 ? -Math.PI / 2 : Math.PI / 2);
    return l;
  });
  const N = movil ? 7 : 8, mundo = new THREE.Group(), piezas = {}; escena.add(mundo);
  const maximos = {}; TRAMOS.forEach(l => { const c = {}; l.forEach(p => c[p.n] = (c[p.n] || 0) + 1); for (const n in c) maximos[n] = Math.max(maximos[n] || 0, c[n]); });
  for (const n in maximos) { piezas[n] = copias(n, maximos[n] * N, matBosque, !(movil && /Flower|Grass|Fern/.test(n))); mundo.add(piezas[n]); }
  // Charco de luz debajo de cada farol.
  const luzT = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })());
  const matLuz = preparar(new THREE.MeshBasicMaterial({ map: luzT, color: 0xffa040, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), { bosque: false });
  const charcos = new THREE.InstancedMesh(new THREE.PlaneGeometry(5.6, 5.6).rotateX(-Math.PI / 2), matLuz, N); charcos.frustumCulled = false; mundo.add(charcos);

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), esc = new THREE.Vector3();
  const matriz = (x, y, z, g, e) => m4.compose(v3.set(x, y, z), q.setFromEuler(e3.set(0, g, 0)), esc.setScalar(e));
  let inicio = null;
  function rehacer(desde) {
    if (desde === inicio) return; inicio = desde;
    for (const n in piezas) piezas[n].count = 0;
    charcos.count = 0;
    for (let i = desde; i < desde + N; i++) for (const p of TRAMOS[((i % 4) + 4) % 4]) {
      const o = piezas[p.n]; o.setMatrixAt(o.count++, matriz(p.x, p.y, p.z - i * TRAMO, p.g, p.e));
      if (p.n === 'Lantern_01') charcos.setMatrixAt(charcos.count++, matriz(p.x * .78, .06, p.z - i * TRAMO, 0, 1));
    }
    for (const n in piezas) piezas[n].instanceMatrix.needsUpdate = true;
    charcos.instanceMatrix.needsUpdate = true;
  }

  // ---------- horizonte ----------
  const llano = new THREE.Mesh(new THREE.PlaneGeometry(420, 420, 8, 60).rotateX(-Math.PI / 2), preparar(new THREE.MeshLambertMaterial({ color: 0x86c862 }), { bosque: false }));
  llano.position.y = -.5; escena.add(llano);
  const arcos = [], nubes = [], globos = [], lunas = [];
  for (const s of [-1, 1]) {
    const lejos = new THREE.Group(); lejos.rotation.y = s > 0 ? Math.PI : 0; escena.add(lejos);
    for (const [x, z, n, e] of [[34, -105, 1, 1.5], [-32, -112, 2, 1.7], [3, -128, 1, 1.9], [-60, -130, 1, 2], [66, -122, 2, 1.9], [40, -66, 1, 1], [-41, -70, 1, 1.1], [88, -60, 2, 1.6], [-88, -62, 1, 1.7]]) { const o = suelto('Hill_0' + n, matLejos, false); o.position.set(x, -7.5, z); o.scale.setScalar(e); lejos.add(o); }
    const a = suelto('Rainbow_01', matArco, false); a.position.set(-2, -7, -132); a.scale.setScalar(2.7); lejos.add(a); arcos.push(a);
    for (const [x, y, z, n, e] of [[25, 17, -90, 1, 3], [-19, 22, -95, 3, 3.4], [-47, 18, -110, 3, 3.4], [43, 21, -80, 1, 2.6], [7, 29, -125, 1, 3.4]]) { const o = suelto('Cloud_0' + n, matLejos, false); o.position.set(x, y, z); o.scale.setScalar(e); lejos.add(o); nubes.push(o); }
    for (const [x, y, z] of [[13, 12, -58], [-15, 14, -84]]) { const o = suelto('Balloon_01', matLejos, false); o.position.set(x, y, z); o.scale.setScalar(2.2); lejos.add(o); globos.push(o); }
    const l = suelto('Moon_01', matLuna, false); l.position.set(-16, 27, -240); l.scale.setScalar(15); l.lookAt(-16, 27, 0); l.visible = false; lejos.add(l); lunas.push(l);
  }

  // ---------- cielo ----------
  const cu = { p: { value: [0, .1, .2, .3, .5] }, c: { value: [0, 1, 2, 3, 4].map(() => new THREE.Color()) }, sol: { value: new THREE.Vector3() }, halo: { value: new THREE.Color() }, haloF: { value: 0 }, est: { value: 0 }, tiempo: U.tiempo };
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: cu,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec3 d; uniform float p[5]; uniform vec3 c[5], sol, halo; uniform float haloF, est, tiempo;
      float az(vec2 v){ return fract(sin(dot(v, vec2(127.1,311.7)))*43758.5453); }
      void main(){ vec3 n = normalize(d); float h = max(n.y + .015, 0.0); vec3 k = c[0];
        for (int i=1;i<5;i++) k = mix(k, c[i], clamp((h-p[i-1])/max(p[i]-p[i-1],.001),0.0,1.0));
        float a = acos(clamp(dot(n, sol),-1.0,1.0));
        vec3 g = halo * haloF * (exp(-a*5.5)*.55 + exp(-a*1.9)*.3 + smoothstep(.052,.042,a)*(1.0-est));
        k = 1.0-(1.0-k)*(1.0-clamp(g,0.0,.96));
        vec2 s = vec2(atan(n.x,n.z)*46.0, n.y*60.0), id = floor(s); float r = az(id); vec2 o = fract(s)-.5-(vec2(az(id+3.0),az(id+7.0))-.5)*.6;
        k += vec3(1.0,.96,.84)*est*step(.74,r)*smoothstep(.13*fract(r*17.0)+.05,.0,length(o))*(.7+.3*sin(tiempo*1.5+r*90.0))*smoothstep(.05,.2,n.y);
        gl_FragColor = vec4(k,1.0); }` }));
  cielo.renderOrder = -1; escena.add(cielo);

  // ---------- luces ----------
  const sol = new THREE.DirectionalLight(0xffffff, 2); sol.castShadow = true; sol.shadow.mapSize.setScalar(movil ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -13, right: 13, top: 15, bottom: -13, near: 1, far: 80 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .035; sol.shadow.radius = 4;
  const ambiente = new THREE.HemisphereLight(0xffffff, 0xffffff, 2), frente = new THREE.DirectionalLight(0xffffff, .5);
  escena.add(sol, sol.target, ambiente, frente, frente.target);

  // ---------- Pipo ----------
  const gltf = await new Promise((si, no) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(glb, '', si, no));
  const pipo = new THREE.Group(), cuerpo = gltf.scene; cuerpo.scale.setScalar(.01); cuerpo.rotation.y = Math.PI; pipo.add(cuerpo); escena.add(pipo);
  const matPipo = preparar(new THREE.MeshStandardMaterial({ map: pipoC, normalMap: pipoN, normalScale: new THREE.Vector2(.8, -.8), roughness: .82, metalness: 0 }), { bosque: false, curva: false });
  let cabeza; pipo.traverse(o => { if (o.isSkinnedMesh) { o.material = matPipo; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } if (o.name === 'head') cabeza = o; });
  const mezclador = new THREE.AnimationMixer(cuerpo), clips = {};
  for (const c of gltf.animations) clips[c.name.replace('A_Pipo_', '')] = mezclador.clipAction(c);
  for (const n of ['Jump', 'Land', 'Stumble']) { clips[n].setLoop(THREE.LoopOnce, 1); clips[n].clampWhenFinished = true; }
  let actual = null;
  const animar = (n, fundido = .15, vel = 1) => {
    const a = clips[n]; a.timeScale = vel; if (actual === a) return;
    a.reset().setEffectiveWeight(1).play(); a.timeScale = vel; if (actual) a.crossFadeFrom(actual, fundido, false); actual = a;
  };
  animar('Idle', 0);
  // Pestañeo: los párpados van y vuelven hasta el punto más cerrado del tropezón, encima de cualquier animación.
  const parpados = []; let proximo = 2.5, guino = 1;
  for (const c of gltf.animations.find(c => c.name.endsWith('Stumble')).tracks) if (/^lid_.*quaternion$/.test(c.name)) {
    const h = cuerpo.getObjectByName(c.name.split('.')[0]), a = h.quaternion.clone(), b = new THREE.Quaternion(), cierre = a.clone(); let max = 0;
    for (let i = 0; i < c.values.length; i += 4) { b.fromArray(c.values, i); if (b.angleTo(a) > max) { max = b.angleTo(a); cierre.copy(b); } }
    parpados.push({ h, cierre, base: a });
  }
  function pestanear(dt) {
    for (const p of parpados) p.h.quaternion.copy(p.base); // el mezclador no reescribe lo que no cambió
    mezclador.update(dt);
    if (!quieto && (proximo -= dt) < 0) { proximo = Math.random() < .2 ? .25 : 2 + Math.random() * 3.5; guino = 0; }
    guino = Math.min(1, guino + dt / .2); const k = Math.sin(guino * Math.PI);
    for (const p of parpados) { p.base.copy(p.h.quaternion); if (k > .01) p.h.quaternion.slerp(p.cierre, k); }
  }

  // ---------- los otros personajes y la ropa ----------
  const propio = new THREE.Color(1, 1, 1);
  // Comparten el esqueleto de Pipo, igual que en el juego: se mueven y se visten con lo mismo. Cada pieza se baja recién cuando se usa.
  let mallaPipo; cuerpo.traverse(o => { if (o.isSkinnedMesh) mallaPipo = o; });
  cuerpo.updateWorldMatrix(true, true);
  const huesos = mallaPipo.skeleton.bones, aCuerpo = cuerpo.matrixWorld.clone().invert(), hueso = n => huesos.findIndex(h => h.name === n);
  const reposo = huesos.map(h => new THREE.Matrix4().multiplyMatrices(aCuerpo, h.matrixWorld).invert()), esqueleto = new THREE.Skeleton(huesos, reposo);
  const PUNTAS = huesos[hueso('scarf_01')], grupo = new THREE.Group(); cuerpo.add(grupo);
  const guardado = new Map(), unaVez = (k, f) => { if (!guardado.has(k)) guardado.set(k, f().catch(err => { guardado.delete(k); throw err; })); return guardado.get(k); };
  const pieza = url => unaVez(url, async () => {
    const b = await bajar(url, () => {}), l = new DataView(b).getUint32(0, true), c = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), g = new THREE.BufferGeometry(); let o = 4 + l, k = 0;
    const abrir = (cant, paso, modo = 'ATTRIBUTES') => { const u = new Uint8Array(cant * paso), n = c.c[k++]; MeshoptDecoder.decodeGltfBuffer(u, cant, paso, new Uint8Array(b, o, n), modo); o += n; return u.buffer; };
    const q = new Int16Array(abrir(c.v, 8)), f = new Float32Array(c.v * 3); for (let i = 0; i < c.v; i++) for (let k = 0; k < 3; k++) f[i * 3 + k] = q[i * 4 + k] / 32767 * c.s;
    g.setAttribute('position', new THREE.BufferAttribute(f, 3));
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(abrir(c.v, 4)), 4), 3, 0, true));
    g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(abrir(c.v, 4)), 2, true));
    if (c.h) { g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(abrir(c.v, 4)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(abrir(c.v, 4)), 4, true)); }
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(abrir(c.i, 2, 'TRIANGLES')), 1)); return g;
  });
  const tela = url => unaVez(url, async () => { const t = await textura(url, true); t.anisotropy = 4; return preparar(new THREE.MeshStandardMaterial({ map: t, roughness: .85, metalness: 0, side: THREE.DoubleSide }), { bosque: false, curva: false }); });
  const conHuesos = (g, m) => { const o = new THREE.SkinnedMesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; grupo.add(o); o.updateWorldMatrix(true, false); o.bind(esqueleto, new THREE.Matrix4()); return o; };
  const elenco = { pipo: mallaPipo }, puesto = {}, elegida = {}, pedido = {}; let quien = 'pipo', turno = 0;
  const abultar = (g, cm) => { const n = g.clone(), p = n.attributes.position, m = g.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + m.getX(i) * cm, p.getY(i) + m.getY(i) * cm * .4, p.getZ(i) + m.getZ(i) * cm); return n; };
  const acomodar = () => { // con algo en la espalda, las puntas del pañuelo de Pipo lo atravesarían
    const pa = puesto.cuello; if (pa?.isMesh) { const g = pa.userData; g.fino ||= pa.geometry; if (puesto.cuerpo) g.grueso ||= abultar(g.fino, 4); pa.geometry = puesto.cuerpo ? g.grueso : g.fino; Object.assign(pa.material, { polygonOffset: !!puesto.cuerpo, polygonOffsetFactor: 0, polygonOffsetUnits: -6000 }); } // sobre la ropa, el pañuelo va más suelto
    PUNTAS.scale.setScalar(quien === 'pipo' && puesto.espalda ? .001 : 1);
    const m = quien === 'pipo' && puesto.cuello?.isTexture && puesto.cuello || pipoC; if (matPipo.map !== m) matPipo.map = m;
  };
  async function personaje(n) {
    const v = ++turno;
    if (!elenco[n]) { const [g, c, r] = await Promise.all([pieza(`arte/${n}.json`), textura(`arte/${n}_color.webp`, true), textura(`arte/${n}_normal.webp`, false)]); c.anisotropy = 4; const m = preparar(new THREE.MeshStandardMaterial({ map: c, normalMap: r, normalScale: new THREE.Vector2(1.25, -1.25), roughness: .82, metalness: 0, color: propio }), { bosque: false, curva: false }); m.color = propio; if (!elenco[n]) { elenco[n] = conHuesos(g, m); elenco[n].visible = false; } }
    if (v !== turno) return false; quien = n;
    await Promise.all(Object.keys(elegida).map(l => l !== 'estela' && elegida[l] && vestir(l, elegida[l]))).catch(() => {}); // cada uno tiene su talle
    if (v !== turno) return false; for (const k in elenco) elenco[k].visible = k === n; acomodar(); return true;
  }
  // lugar: cabeza, cara, cuello, cuerpo, espalda, pies o estela. Sin prenda, se saca lo que haya.
  async function vestir(lugar, prenda) {
    const v = pedido[lugar] = (pedido[lugar] || 0) + 1; let nuevo = null; elegida[lugar] = prenda;
    if (prenda && lugar === 'estela') nuevo = cinta;
    else if (prenda && lugar === 'cuello' && quien === 'pipo') nuevo = await unaVez(prenda.id, async () => { const t = await textura(`arte/ropa/${prenda.id}.webp`, true, false); return t; });
    else if (prenda) {
      const p = lugar === 'cuello', talle = quien === 'pipo' || prenda.comun?.includes(quien) ? '' : quien + '/'; // los colores de cuerpo y pies también son de cada uno
      const [g, m] = await Promise.all([pieza(`arte/ropa/${talle}${p ? 'Panuelo' : prenda.malla || prenda.id}.json`), tela(`arte/ropa/${prenda.malla ? talle : ''}${prenda.tela || prenda.id}.webp`)]); if (v !== pedido[lugar]) return;
      if (prenda.malla || p) nuevo = conHuesos(g, m);
      else { const i = hueso(lugar === 'espalda' ? 'spine_02' : 'head'); nuevo = new THREE.Mesh(g, m); nuevo.castShadow = nuevo.receiveShadow = true; nuevo.matrixAutoUpdate = false; nuevo.matrix.copy(reposo[i]); huesos[i].add(nuevo); }
    }
    if (v !== pedido[lugar]) return;
    if (puesto[lugar]?.isMesh && puesto[lugar] !== cinta) puesto[lugar].removeFromParent();
    puesto[lugar] = nuevo; cinta.visible = !!puesto.estela; acomodar();
  }
  // Estela: seis franjas que ondulan detrás.
  const LARGO = 26, cG = new THREE.BufferGeometry(), cP = new Float32Array(LARGO * 12 * 3), cC = new Float32Array(LARGO * 12 * 4), cI = [];
  ['FF5E6C', 'FF9F45', 'FFD94F', '6CCB5F', '4FB4F0', '9B7BEA'].forEach((h, f) => { const c = C(h); for (let i = 0; i < LARGO; i++) for (let k = 0; k < 2; k++) { const n = (f * LARGO + i) * 2 + k; cC.set([c.r, c.g, c.b, Math.min(1, i / 3) * (1 - i / (LARGO - 1)) ** .8], n * 4); if (i && k) cI.push(n - 3, n - 2, n - 1, n - 2, n, n - 1); } });
  cG.setAttribute('position', new THREE.BufferAttribute(cP, 3)); cG.setAttribute('color', new THREE.BufferAttribute(cC, 4)); cG.setIndex(cI);
  const cinta = new THREE.Mesh(cG, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false })); cinta.frustumCulled = false; cinta.visible = false; pipo.add(cinta);
  function ondular(T) {
    for (let f = 0; f < 6; f++) for (let i = 0; i < LARGO; i++) for (let k = 0; k < 2; k++) {
      const n = ((f * LARGO + i) * 2 + k) * 3, s = i / (LARGO - 1), a = T * 5 - s * 6.5, w = s * .16;
      cP[n] = Math.sin(a * .7) * w * 1.3 + (k + f - 3) * .012 * s; cP[n + 1] = .62 - (f + k) * .062 + Math.sin(a) * w; cP[n + 2] = .2 + s * 2.1;
    }
    cG.attributes.position.needsUpdate = true;
  }

  // ---------- luciérnagas, hojas y chispas ----------
  const nB = movil ? 50 : 110, bG = new THREE.BufferGeometry(), bP = new Float32Array(nB * 3), bD = [];
  for (let i = 0; i < nB; i++) bD.push([(azar() < .5 ? -1 : 1) * entre(3, 11), entre(.3, 3), entre(0, 60), azar() * 6.28, entre(.4, 1.1)]);
  bG.setAttribute('position', new THREE.BufferAttribute(bP, 3));
  const matBichos = new THREE.PointsMaterial({ map: luzT, color: 0xffd860, size: .5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const bichos = new THREE.Points(bG, matBichos); bichos.frustumCulled = false; escena.add(bichos);
  const silueta = new THREE.Shape(); silueta.moveTo(-.09, 0); silueta.quadraticCurveTo(-.01, .065, .09, 0); silueta.quadraticCurveTo(-.01, -.065, -.09, 0);
  const forma = new THREE.ShapeGeometry(silueta, 5);
  const hojas = new THREE.InstancedMesh(forma, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 26), hD = []; hojas.frustumCulled = false; escena.add(hojas);
  for (let i = 0; i < 26; i++) { hD.push([entre(-8, 8), entre(0, 6), entre(-26, 10), azar() * 6, entre(.4, .9)]); hojas.setColorAt(i, C(['FFB7D0', 'FFD3E2', 'A5DB7C', 'FFE79A'][i % 4])); }
  hojas.visible = !quieto;
  const MAXC = 130, chis = new THREE.InstancedMesh(new THREE.CircleGeometry(.05, 5), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), MAXC), cD = []; chis.frustumCulled = false; chis.count = 0; escena.add(chis);
  const chispas = (x, y, z, n, colores, fuerza = 2.4, vida = .7, tam = 1) => {
    for (let i = 0; i < n && cD.length < MAXC; i++) { const a = Math.random() * 6.28, r = Math.random() * fuerza; cD.push({ x, y, z, vx: Math.cos(a) * r, vy: Math.random() * fuerza * 1.2 + .6, vz: Math.sin(a) * r, t: 0, vida: vida * (.6 + Math.random() * .6), tam: tam * (.6 + Math.random()), c: C(colores[i % colores.length]) }); }
  };

  // ---------- hora ----------
  const luz = new THREE.Color(), cA = new THREE.Color(), dirSol = new THREE.Vector3(); let horaPuesta = -1;
  function ponerHora(h) {
    h = ((h % 4) + 4) % 4; if (Math.abs(h - horaPuesta) < .0005) return; horaPuesta = h;
    const i = Math.floor(h), a = M[i], b = M[(i + 1) % 4], f = h - i, t = f * f * (3 - 2 * f), n = k => mezcla(a[k], b[k], t);
    // El sol gira por el camino más corto.
    const da = ((b.sol[0] - a.sol[0] + 540) % 360) - 180, az = (a.sol[0] + da * t) * Math.PI / 180, al = mezcla(a.sol[1], b.sol[1], t) * Math.PI / 180;
    dirSol.set(Math.sin(az) * Math.cos(al), Math.sin(al), -Math.cos(az) * Math.cos(al));
    sol.position.copy(dirSol).multiplyScalar(38); sol.color.lerpColors(a.solC, b.solC, t); sol.intensity = n('solF');
    ambiente.color.lerpColors(a.amb, b.amb, t); ambiente.groundColor.lerpColors(a.suelo, b.suelo, t); ambiente.intensity = n('ambF');
    frente.color.copy(ambiente.color);
    // El blanco de Argón se teñía de rosa: se compensa parte del color de la luz, sin cambiar cuánto ilumina.
    luz.copy(ambiente.color).multiplyScalar(ambiente.intensity * .7 + .4).add(cA.copy(ambiente.groundColor).multiplyScalar(ambiente.intensity * .3)).add(cA.copy(sol.color).multiplyScalar(sol.intensity * .3));
    const gris = luz.r * .3 + luz.g * .55 + luz.b * .15; propio.setRGB((gris / luz.r) ** .75, (gris / luz.g) ** .75, (gris / luz.b) ** .75);
    escena.fog.color.lerpColors(a.niebla, b.niebla, t); U.nieblaM.value = n('nieblaM'); U.luces.value = n('luces');
    for (let k = 0; k < 5; k++) { cu.p.value[k] = mezcla(a.cieloP[k], b.cieloP[k], t); cu.c.value[k].lerpColors(a.cieloC[k], b.cieloC[k], t); }
    const noche = n('estrellas'); cu.est.value = noche; cu.halo.value.lerpColors(a.halo, b.halo, t); cu.haloF.value = n('haloF');
    // El disco del sol se ve más bajo que la luz, como en el juego.
    const alV = al - .2 * (1 - noche); cu.sol.value.set(Math.sin(az) * Math.cos(alV), Math.sin(alV), -Math.cos(az) * Math.cos(alV)).lerp(new THREE.Vector3(-.066, .11, -.99), noche).normalize();
    matLuz.opacity = Math.max(0, n('luces') - .25) * .8; matBichos.opacity = n('bichos'); bichos.visible = matBichos.opacity > .02;
    brilloEstrella.value = .12 + .5 * n('luces');
    lunas.forEach(l => { l.visible = noche > .02; l.position.y = -22 + 49 * noche; });
    arcos.forEach(o => { o.visible = noche < .6; o.position.y = -7 - 45 * Math.max(0, noche - .05); });
  }

  // ---------- cámara ----------
  const pos = new THREE.Vector3(0, 1.4, -4.5), mira = new THREE.Vector3(0, .8, 0), corr = { x: 0, y: 0, fov: 42 }; let salto = true;
  function encuadrar(t, dt) { // t: {pos, mira, fov, dx, dy, rapidez}
    const k = salto ? 1 : 1 - Math.exp(-dt * (t.rapidez || 3.2)); salto = false;
    // Entre el frente y la espalda la cámara rodea a Pipo en lugar de atravesarlo.
    const a0 = Math.atan2(pos.x, pos.z), a1 = Math.atan2(t.pos[0], t.pos[2]), r0 = Math.hypot(pos.x, pos.z), r1 = Math.hypot(t.pos[0], t.pos[2]);
    const a = a0 + (((a1 - a0) % 6.2832 + 9.4248) % 6.2832 - 3.1416) * k, r = mezcla(r0, r1, k);
    pos.set(Math.sin(a) * r, mezcla(pos.y, t.pos[1], k), Math.cos(a) * r);
    mira.lerp(v3.set(...t.mira), k); corr.x = mezcla(corr.x, t.dx || 0, k); corr.y = mezcla(corr.y, t.dy || 0, k); corr.fov = mezcla(corr.fov, t.fov, k);
    camara.position.copy(pos); camara.lookAt(mira); camara.fov = corr.fov;
    const w = lienzo.clientWidth, h = lienzo.clientHeight; camara.setViewOffset(w, h, corr.x * w, corr.y * h, w, h);
  }

  let dpr = movil ? 1.4 : 1;
  const medir = () => { render.setPixelRatio(dpr); render.setSize(lienzo.clientWidth, lienzo.clientHeight, false); camara.aspect = lienzo.clientWidth / lienzo.clientHeight; camara.updateProjectionMatrix(); };
  addEventListener('resize', () => { if (lienzo.clientWidth) medir(); }); medir();
  // Si el equipo no llega, baja la definición y después las sombras.
  let lentos = 0, cuadros = 0;
  const cuidar = dt => { cuadros++; if (cuadros < 40) return; lentos = dt > .03 ? lentos + 1 : Math.max(0, lentos - .5); if (lentos > 45) { lentos = 0; if (dpr > .8) { dpr = Math.max(.75, dpr * .8); medir(); } else if (sol.castShadow) sol.castShadow = false; } };

  const giroM = new THREE.Quaternion(), padre = new THREE.Quaternion();
  function actualizar(dt, { dist, atras, miradaX = 0, miradaY = 0 }) {
    U.tiempo.value += dt; const T = U.tiempo.value;
    rehacer(Math.floor(dist / TRAMO) - atras); mundo.position.z = dist;
    pestanear(dt); if (cinta.visible) ondular(T);
    if (cabeza && (miradaX || miradaY)) { // la cabeza sigue al puntero
      cabeza.parent.getWorldQuaternion(padre); giroM.setFromEuler(e3.set(miradaY, miradaX, 0));
      cabeza.quaternion.premultiply(giroM.premultiply(padre.clone().invert()).multiply(padre));
    }
    if (!quieto) { nubes.forEach((o, i) => o.position.x += Math.sin(T * .05 + i) * .004); globos.forEach((o, i) => o.position.y += Math.sin(T * .5 + i * 2) * .004); }
    frente.position.copy(camara.position).add(v3.set(0, 3, 0));
    cielo.position.copy(camara.position);
    if (bichos.visible) { bD.forEach(([x, y, z, f, v], i) => { bP[i * 3] = x + Math.sin(T * v + f) * .6; bP[i * 3 + 1] = y + Math.sin(T * v * 1.3 + f * 2) * .35; bP[i * 3 + 2] = ((z + dist) % 60 + 60) % 60 - 45; }); bG.attributes.position.needsUpdate = true; }
    if (hojas.visible) { hD.forEach((h, i) => { h[1] -= dt * h[4]; if (h[1] < 0) h[1] = 6; const t = T * h[4] + h[3]; m4.compose(v3.set(h[0] + Math.sin(t) * .8, h[1], ((h[2] + dist) % 36 + 36) % 36 - 26), q.setFromEuler(e3.set(t * 2, t, t * 1.4)), esc.setScalar(v3.distanceTo(camara.position) < 4 ? 0 : 1)); hojas.setMatrixAt(i, m4); }); hojas.instanceMatrix.needsUpdate = true; }
    for (let i = cD.length - 1; i >= 0; i--) { const c = cD[i]; c.t += dt; if (c.t > c.vida) { cD.splice(i, 1); continue; } c.vy -= 5 * dt; c.x += c.vx * dt; c.y = Math.max(.03, c.y + c.vy * dt); c.z += c.vz * dt; }
    chis.count = cD.length; cD.forEach((c, i) => { m4.compose(v3.set(c.x, c.y, c.z), camara.quaternion, esc.setScalar(c.tam * (1 - c.t / c.vida))); chis.setMatrixAt(i, m4); chis.setColorAt(i, c.c); });
    if (cD.length) { chis.instanceMatrix.needsUpdate = true; chis.instanceColor.needsUpdate = true; }
    for (let i = 0; i < 7; i++) U.bandaF.value[i] += ((ganadas.has(i) ? 1 : 0) - U.bandaF.value[i]) * Math.min(1, dt * 1.6);
    cuidar(dt);
  }
  return { escena, camara, render, pipo, clips, animar, actualizar, encuadrar, ponerHora, chispas, suelto, copias, matriz, lambert, matFijo, matEstrella, dibujar: () => render.render(escena, camara), actual: () => actual, medir, personaje, vestir, quien: () => quien, puesto };
}
