// La entrada: un túnel impreso en capas que sale a la pieza. Se arrastra para avanzar.
import * as THREE from 'three';
import { FIG } from './figuras.js';
import { projects } from './datos.js';
import { sfx, music } from './sonido.js';
import LETRAS from './letras.js';

const html = document.documentElement, caja = document.getElementById('entrada'), $ = q => caja.querySelector(q);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = Math.min(screen.width, screen.height) < 700;
const L = 66, R = 1.75, LADO = innerWidth < innerHeight ? .46 : .72, MUNDO = [['pipo', '#f6b81c', 13, .5], ['surgis', '#1f93cc', 21.5, 2.7], ['kipi', '#f0702a', 30, 4.3], ['bitacora', '#25a873', 38.5, .2], ['sigic', '#9448c4', 47, 2.2]];
// lo que se va leyendo en el camino: [metro, texto]
const FRASES = [[17.4, 'Trabajo en sistemas para el Municipio de Lanús'], [25.9, 'TypeScript y Node.js atrás, Flutter y React Native en la mano'], [34.4, 'Y también imprimo en 3D: Grana 3D, desde 2020'], [42.8, 'Estudio Analista Funcional y ciberdefensa'], [53, 'Bueno, pasá. Estás en tu casa']];
const NOTAS = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7];

let lista = false, fin = false;
const cerrar = () => { if (fin) return; fin = true; html.classList.remove('entrada'); dispatchEvent(new Event('entrar')); caja.classList.add('ida'); setTimeout(() => caja.remove(), calm ? 0 : 900); };
// la portada va siempre, también al recargar o con enlace a una sección; #casa la saltea (para pruebas)
if (location.hash === '#casa' || html.classList.contains('flat')) { html.classList.remove('entrada'); caja.remove(); } else try { tunel(); } catch (e) { console.warn(e); caja.classList.add('simple'); $('#directo').onclick = cerrar; }

function tunel() {
  const cv = $('canvas'), gl = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gl.setClearColor(0, 0); gl.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, .05, 90);
  // recorrido: serpentea y se endereza al llegar, para que la salida aparezca de golpe
  const eje = s => { const m = 1 - THREE.MathUtils.smoothstep(s, L - 24, L - 8), a = THREE.MathUtils.smoothstep(s, 0, 9) * m; return new THREE.Vector3(Math.sin(s * .17) * 2.6 * a, Math.sin(s * .115 + .6) * 1.5 * a, -s); };
  const lugar = (s, ang, r) => eje(s).add(new THREE.Vector3(Math.cos(ang) * r, Math.sin(ang) * r, 0));
  const U = { uT: { value: 0 }, uCam: { value: 0 }, uGiro: { value: 0 }, uMano: { value: new THREE.Vector3(0, 6, 0) }, uVel: { value: 0 }, uSale: { value: 0 }, uOnda: { value: [0, 1, 2, 3].map(() => new THREE.Vector3(0, 99, 0)) } };

  { const nA = 96, nS = small ? 420 : 640, pos = [], uv = [], ix = []; for (let j = 0; j <= nS; j++) { const s = -3 + (L + 3) * j / nS, c = eje(Math.max(0, s)); if (s < 0) c.z = -s; for (let i = 0; i <= nA; i++) { const a = i / nA * Math.PI * 2; pos.push(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R, c.z); uv.push(a, s); } }
    for (let j = 0; j < nS; j++) for (let i = 0; i < nA; i++) { const a = j * (nA + 1) + i, b = a + nA + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: 'varying vec2 v;varying float d;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);d=length(p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: `
      varying vec2 v;varying float d;uniform float uT,uCam,uGiro,uVel,uSale;uniform vec3 uMano,uOnda[4];
      const float PI2=6.2831853;
      float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.55);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      vec3 led(float t){t=mod(t,6.);vec3 a=vec3(1.,.56,.12),b=vec3(1.,.15,.13),c=vec3(.66,.2,1.),e=vec3(.13,.32,1.),f=vec3(.1,.75,1.),g=vec3(.15,.85,.36);
        vec3 A=t<1.?a:t<2.?b:t<3.?c:t<4.?e:t<5.?f:g,B=t<1.?b:t<2.?c:t<3.?e:t<4.?f:t<5.?g:a;return mix(A,B,smoothstep(.72,1.,fract(t)));}
      float cerca(float a,float b){return abs(mod(a-b+PI2*.5,PI2)-PI2*.5);}
      void main(){
        float a=v.x,s=v.y,ag=a+uGiro;
        // capas impresas: un surco fino por vuelta de filamento
        float r=s*15.+ag/PI2,w=fwidth(s*15.)+.0001,c=fract(r);float capa=mix(sqrt(max(0.,1.-pow(c*2.-1.,2.))),.78,smoothstep(.3,.8,w));
        float surco=mix(c*2.-1.,0.,smoothstep(.3,.8,w));
        float q=s/9.5+.42*sin(ag);vec3 fil=led(q);
        vec3 col=fil*(.045+.055*n(vec2(cos(ag)*2.,s*.7+sin(ag)*2.)))*capa;
        // dos tiras de LED en espiral, como la de la pieza
        for(int k=0;k<2;k++){float e=cerca(ag*1.,s*.42+float(k)*PI2*.5);vec3 lc=led(float(k)*3.+s*.07+uT*.05);
          float pt=mix(.55+.45*pow(.5+.5*cos(s*46.),2.),.72,smoothstep(.05,.3,fwidth(s*7.)));
          float nuc=smoothstep(.034,.016,e),luz=exp(-e*e*7.)*(.62+.38*surco*sign(sin(e)))+.24*exp(-e*1.4);
          col+=(fil*.5+.12)*lc*luz*capa*1.15;col=mix(col,lc*1.15+vec3(.5,.45,.4)*pt,nuc*pt);}
        // la mano: por donde pasa el puntero se prende
        float m=exp(-pow(cerca(a,uMano.x),2.)*3.2-pow(s-uCam-uMano.y,2.)*.12)*uMano.z;col+=(fil*.8+.16)*m*(.55+.45*capa);
        // ondas de luz: cada toque en la pared manda una por el túnel
        for(int k=0;k<4;k++){vec3 o=uOnda[k];float g=exp(-pow(abs(s-o.x)-o.y*11.,2.)*1.6)*exp(-o.y*.95);col+=(led(o.z)*.85+.1)*g*(.45+.55*capa);}
        // al final las capas se vuelven las tablas de pino de la pieza
        float tb=ag/PI2*26.,id=mod(floor(tb),26.),f=fract(tb),bor=L_-17.+6.*h(vec2(id,3.));float mad=smoothstep(bor,bor+.5,s);
        if(mad>0.){float y=s*.55+id*7.3,g=n(vec2(f*9.+id*5.+n(vec2(f*2.,y))*3.,y*.8)),g2=n(vec2(f*42.+id,y*2.2));vec3 pino=mix(vec3(.36,.16,.05),vec3(.80,.45,.17),.25+.5*g+.25*g2+.18*(h(vec2(id,9.))-.5));
          float ju=smoothstep(0.,.05,f)*smoothstep(1.,.95,f);pino*=mix(.16,1.,ju);float cal=.12+1.25*exp(-(L_-s)*.17);float tl=exp(-pow(cerca(ag,s*.42),2.)*7.)+exp(-pow(cerca(ag,s*.42+3.14159),2.)*7.);pino*=vec3(1.,.86,.68)*cal+tl*vec3(1.,.5,.16)*.35+m*.5;
          float nk=0.;for(int k=0;k<2;k++)nk=max(nk,smoothstep(.034,.016,cerca(ag,s*.42+float(k)*PI2*.5)));col=mix(col,mix(pino,vec3(1.,.72,.4),nk),mad);
          col+=vec3(1.,.5,.12)*exp(-abs(s-bor)*9.)*.5*(1.-step(L_-10.,s));}
        float ex=exp(-(L_-s)*.42);col+=vec3(1.,.74,.42)*ex*.5;
        col*=exp(-max(0.,d-1.)*mix(.092,.03,uSale));col+=led(uCam/9.5+.6)*.018;
        col=1.-exp(-col*2.1);gl_FragColor=vec4(col,1.);
      }`.replaceAll('L_', L.toFixed(1)) });
    scene.add(new THREE.Mesh(g, m)); }

  // la luz del final: encandila de lejos y se abre al acercarse
  const disco = new THREE.Mesh(new THREE.CircleGeometry(R * 1.02, 64), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float uA;void main(){float r=length(u);vec3 c=mix(vec3(1.,.95,.84),vec3(1.,.72,.38),smoothstep(.1,1.,r));float a=clamp(uA*(1.35-.35*r),0.,1.);gl_FragColor=vec4(c,a);}' }));
  disco.position.set(0, 0, -L); scene.add(disco);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(R, .035, 12, 96), new THREE.MeshBasicMaterial({ color: '#ffd9a0' })); aro.position.set(0, 0, -L); scene.add(aro);
  const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(.3, '#fff7'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();

  // los proyectos, impresos, flotando en el camino
  scene.add(new THREE.HemisphereLight('#fff3e0', '#40305a', 1.5)); const foco = new THREE.PointLight('#ffe6c4', 9, 12, 1.4); scene.add(foco); const contra = new THREE.PointLight('#7f8cff', 5, 9, 1.4); scene.add(contra);
  // el título: letras impresas en capas que se abren al pasar. Cada una es una nota.
  const uCorte = { value: calm ? 2 : 0 }, letras = [], TT = { s: 2 }; { const cuerpo = new THREE.Group(); scene.add(cuerpo); TT.g = cuerpo; const LADOS = ['#ff9a2e', '#ff4a3a', '#a65bff'];
    const mat = (color, frente) => { const m = new THREE.MeshStandardMaterial({ color, roughness: .5, emissive: color, emissiveIntensity: frente ? .3 : .22 }); m.onBeforeCompile = sh => { sh.uniforms.uCorte = uCorte; sh.vertexShader = 'varying vec3 vL;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;'); sh.fragmentShader = 'varying vec3 vL;uniform float uCorte;\n' + sh.fragmentShader.replace('#include <color_fragment>', `float hh=(vL.y+.24)/1.06;if(hh>uCorte)discard;float cp=vL.y*62.,fw=fwidth(cp);diffuseColor.rgb*=1.-${frente ? '.1' : '.3'}*(.5+.5*cos(cp*6.283))*(1.-smoothstep(.25,.6,fw));`).replace('#include <emissivemap_fragment>', 'float bo=smoothstep(.045,0.,uCorte-hh)*step(uCorte,1.05);totalEmissiveRadiance+=vec3(1.,.62,.22)*bo*2.4;'); }; return m; };
    ['Pasá', 'a mi', 'mundo'].forEach((txt, f) => { const ms = [mat('#fff0da', true), mat(LADOS[f], false)]; let x = 0; const ancho = [...txt].reduce((a, c) => a + (c === ' ' ? .24 : LETRAS[c][0] / 1000 - .012), 0); for (const c of txt) { if (c === ' ') { x += .24; continue; } const P = new THREE.ShapePath(), q = LETRAS[c][1].split(' '), w = LETRAS[c][0] / 1000; for (let i = 0; i < q.length;) { const k = q[i++], n = () => +q[i++] / 1000; if (k === 'M') P.moveTo(n(), n()); else if (k === 'L') P.lineTo(n(), n()); else if (k === 'Q') P.quadraticCurveTo(n(), n(), n(), n()); else P.bezierCurveTo(n(), n(), n(), n(), n(), n()); }
      const geo = new THREE.ExtrudeGeometry(P.toShapes(), { depth: .2, curveSegments: 7, bevelEnabled: true, bevelSize: .012, bevelThickness: .014, bevelSegments: 2 }).translate(-w / 2, 0, -.1), o = new THREE.Mesh(geo, ms), pv = new THREE.Group(); o.position.y = -.25; o.userData.l = letras.length; pv.add(o); pv.position.set(x + w / 2 - ancho / 2, .25 + (1 - f) * .8 - .12, 0); cuerpo.add(pv); letras.push({ o: pv, m: o, x0: pv.position.x, y0: pv.position.y, golpe: 0, v: 0, f: 0 }); x += w - .012; } }); }
  const lugarTitulo = () => { const a = innerWidth / innerHeight, esc = a > 1 ? .66 : .5; TT.s = a > 1 ? 2.35 : Math.min(4.4, 1.62 / a); TT.g.scale.setScalar(esc); TT.g.position.copy(eje(TT.s)); TT.g.position.x += a > 1 ? -.12 : 0; TT.g.position.y += a > 1 ? .22 : .34; };
  const pulsar = (l, fuerte) => { l.v = fuerte ? 11 : 6; sfx.nota(NOTAS[l.m.userData.l % NOTAS.length]); };
  const marcas = $('#marcas'), toca = letras.map(l => l.m), cosas = MUNDO.map(([k, color, s, ang], i) => {
    const p = projects.find(q => q.k === k), g = new THREE.Group(), box = new THREE.Box3();
    for (const [geo, col] of FIG[i]()) { const m = new THREE.MeshStandardMaterial({ color: col || color, roughness: .42, side: THREE.DoubleSide }); m.onBeforeCompile = sh => { sh.vertexShader = 'varying float vY;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvY=position.y;'); sh.fragmentShader = 'varying float vY;\n' + sh.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=.9+.1*sin(vY*3600.);'); }; const o = new THREE.Mesh(geo, m); o.userData.i = i; g.add(o); toca.push(o); }
    box.setFromObject(g); const c = box.getCenter(new THREE.Vector3()), t = box.getSize(new THREE.Vector3()); g.children.forEach(o => o.position.sub(c)); const eje2 = new THREE.Group(); eje2.add(g); eje2.scale.setScalar(.82 / Math.max(t.x, t.y, t.z)); g.rotation.x = i > 1 ? 1.05 : 0; eje2.position.copy(lugar(s, ang, LADO)); scene.add(eje2);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'marca'; b.innerHTML = `<strong>${p.n}</strong><span>${p.s}</span><em>${p.d}</em>`; b.style.setProperty('--k', color); b.hidden = true; marcas.append(b);
    const o = { i, s, ang, o: eje2, b, vuelta: 0, gira: i, paso: false }; b.onclick = e => { if (!e.detail) tocar(o); }; return o;
  });
  let turno = 0; const onda = e => { const ang = Math.atan2((1 - e.clientY / innerHeight * 2) * .9, (e.clientX / innerWidth * 2 - 1) * cam.aspect), r = Math.hypot(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); U.uOnda.value[turno++ % 4].set(s + 1 + 3.4 * Math.max(0, 1 - r), 0, turno * 1.7 + s / 9.5); sfx.nota(NOTAS[Math.floor((ang / Math.PI + 1) * 5.99)] / 2); };
  const tocar = o => { if (o.m) return pulsar(o, true); o.vuelta = 9; sfx.star(); const v = !o.b.classList.contains('abre'); cosas.forEach(q => q.b.classList.toggle('abre', q === o && v)); };

  const NP = small ? 260 : 520, polvo = new Float32Array(NP * 6), pg = new THREE.BufferGeometry(); const semilla = Array.from({ length: NP }, () => [Math.random() * L, Math.random() * 6.283, .25 + Math.sqrt(Math.random()) * 1.35]); pg.setAttribute('position', new THREE.BufferAttribute(polvo, 3));
  const lineas = new THREE.LineSegments(pg, new THREE.LineBasicMaterial({ color: '#ffe0b0', transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false })); lineas.frustumCulled = false; scene.add(lineas);
  const resplandor = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: '#ffc27a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); resplandor.position.set(0, 0, -L + .4); resplandor.scale.setScalar(R * 3.4); scene.add(resplandor);

  // --- arrastre: cualquier dirección sirve; la primera que elige es "adelante" ---
  let s = 0, vel = 0, giro = 0, giroV = 0, auto = false, drag = null, sale = 0, avisado = false, cerca = false, arranco = false, meta = null, impr = 0; const mira = { x: 0, y: 0, tx: 0, ty: 0, on: 0 };
  const porPx = () => L / (2.1 * Math.max(620, innerHeight)), empezar = () => { if (arranco) return; arranco = true; caja.classList.add('va'); };
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(), cual = e => { pt.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(pt, cam); ray.far = 11; const h = ray.intersectObjects(toca, false)[0]; return !h ? null : h.object.userData.l !== undefined ? letras[h.object.userData.l] : cosas[h.object.userData.i]; };
  caja.addEventListener('pointerdown', e => { if (drag || e.target.closest('#directo,#arriba,#hilo')) return; const m = e.target.closest('.marca'); caja.setPointerCapture(e.pointerId); meta = null; drag = { m: m ? cosas.find(o => o.b === m) : undefined, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, d: null, t: e.timeStamp }; caja.classList.add('agarra'); });
  caja.addEventListener('pointermove', e => {
    mira.tx = e.clientX / innerWidth * 2 - 1; mira.ty = 1 - e.clientY / innerHeight * 2; mira.on = 1;
    if (!drag || drag.id !== e.pointerId) { if (e.pointerType === 'mouse') { const o = cual(e); cv.classList.toggle('toca', !!o); if (o && !o.sobre) { if (o.m) pulsar(o); else { o.vuelta = Math.max(o.vuelta, 4); sfx.tick(); } } cosas.forEach(q => { q.sobre = q === o; }); letras.forEach(q => { q.sobre = q === o; }); } return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, tx = e.clientX - drag.x0, ty = e.clientY - drag.y0, T = Math.hypot(tx, ty);
    if (!drag.d) { if (T < 9) return; drag.d = [tx / T, ty / T]; empezar(); }
    drag.x = e.clientX; drag.y = e.clientY; const a = (dx * drag.d[0] + dy * drag.d[1]) * porPx(), dt = Math.max(8, e.timeStamp - drag.t) / 1000; drag.t = e.timeStamp;
    s += a; vel = vel * .7 + THREE.MathUtils.clamp(a / dt, -26, 26) * .3; giroV += dx * .0016;
  });
  const soltar = e => { if (!drag || drag.id !== e.pointerId) return; const o = drag.d || e.type !== 'pointerup' ? undefined : drag.m ?? cual(e); drag = null; caja.classList.remove('agarra'); if (o) tocar(o); else if (o === null) onda(e); };
  caja.addEventListener('pointerup', soltar); caja.addEventListener('pointercancel', soltar);
  caja.addEventListener('wheel', e => { e.preventDefault(); empezar(); meta = null; vel = THREE.MathUtils.clamp(vel + e.deltaY * (e.deltaMode ? 1 : .03), -14, 20); }, { passive: false });
  const ir = () => { auto = true; empezar(); if (calm && lista) terminar(); };
  $('#directo').onclick = ir;
  // hilo de paradas: salta a cada proyecto
  const hilo = $('#hilo'), paradas = [['Inicio', 0], ...cosas.map(o => [o.b.querySelector('strong').textContent.split(':')[0], o.s - 3.4]), ['La casa', L]].map(([n, m]) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${n}</span>`; b.style.top = m / L * 100 + '%'; b.onclick = () => { auto = false; empezar(); if (m === L) return ir(); meta = m; sfx.click(); }; hilo.append(b); return [b, m]; });
  const frases = FRASES.map(([m, t]) => { const p = document.createElement('p'); p.className = 'frase'; p.textContent = t; p.hidden = true; caja.insertBefore(p, $('#marcas')); return [p, m]; });
  let destino = ''; addEventListener('entrar', () => { if (destino) setTimeout(() => { location.hash = destino; }, calm ? 60 : 1100); }, { once: true });
  $('#arriba').addEventListener('click', e => { const a = e.target.closest('[data-ir]'); if (a) { destino = a.dataset.ir; ir(); } });
  let suena = false; $('#musica').onclick = e => { suena = !suena; music(suena); e.currentTarget.setAttribute('aria-pressed', suena); };
  const tecla = e => { if (fin) return; e.stopImmediatePropagation(); if (e.key === 'Tab' || e.ctrlKey || e.metaKey || e.altKey) return; const en = document.activeElement?.closest?.('#entrada button'); if (['ArrowUp', 'ArrowRight', 'w', 'W', 'PageDown'].includes(e.key) || (e.key === ' ' && !en)) { e.preventDefault(); empezar(); meta = null; vel = Math.min(16, vel + 5); } else if (['ArrowDown', 'ArrowLeft', 's', 'S', 'PageUp'].includes(e.key)) { e.preventDefault(); vel = Math.max(-12, vel - 5); } else if (e.key === 'Escape' || (e.key === 'Enter' && !en)) ir(); };
  addEventListener('keydown', tecla, true);
  addEventListener('casa-lista', () => { lista = true; $('#carga').hidden = true; if (calm && auto) terminar(); }, { once: true });
  const barra = setInterval(() => { const w = parseInt(document.querySelector('#load b')?.style.width) || 0; if (!lista) $('#carga').textContent = `Prendiendo las luces de casa ${w}%`; }, 250);

  const size = () => { gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.4 : 1.5)); gl.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; lugarTitulo(); }; size(); addEventListener('resize', size);
  const terminar = () => { if (fin) return; if (suena) { music(false); addEventListener('entrar', () => setTimeout(() => document.getElementById('t-musica')?.click(), 50), { once: true }); } sfx.hello(); removeEventListener('keydown', tecla, true); removeEventListener('resize', size); clearInterval(barra); cerrar(); setTimeout(() => { gl.setAnimationLoop(null); scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); gl.dispose(); gl.forceContextLoss(); }, calm ? 0 : 900); };

  const A = new THREE.Vector3(), B = new THREE.Vector3(), tmp = new THREE.Vector3(); let last = performance.now(), T = 0, fov = 70, lenta = [];
  const cuadro = ms => {
    const dt = Math.min(.05, Math.max(0, (ms - last) / 1000)); last = ms; T += dt;
    if (auto && !calm) vel += (Math.min(24, 9 + s * .35) - vel) * Math.min(1, dt * 2.2);
    if (meta !== null && !auto) { if (calm) { s = meta; meta = null; } else { vel = THREE.MathUtils.clamp((meta - s) * 2.6, -26, 26); if (Math.abs(meta - s) < .04) { meta = null; vel = 0; } } }
    const chupa = !calm && lista && s > L - 11; if (chupa && !drag && arranco) vel += (15 - vel) * Math.min(1, dt * 1.7);            // cerca de la salida el túnel lo lleva
    if (calm && (!drag || Math.abs(vel) > 6)) vel = drag ? 0 : THREE.MathUtils.clamp(vel, -4, 4);                    // sin animaciones: solo avanza lo que se arrastra
    if (!drag) { s += vel * dt; vel *= Math.exp(-dt * (auto || chupa ? 0 : 1.5)); } else vel *= Math.exp(-dt * 3);
    const tope = lista ? L + 1 : L - 15; if (s > tope) { s = tope; vel = 0; } if (s < 0) { s = 0; vel = 0; }
    if (!lista && s > L - 16 && !avisado) { avisado = true; $('#carga').classList.add('espera'); }
    if (lista && !cerca && s > L - 34) { cerca = true; dispatchEvent(new Event('acercando')); }                 // la compu arranca antes, así la salida se ve encendida
    giroV *= Math.exp(-dt * 2.4); giro += giroV * dt * 5 + vel * dt * .035; mira.x += (mira.tx - mira.x) * Math.min(1, dt * 4); mira.y += (mira.ty - mira.y) * Math.min(1, dt * 4);
    const prisa = calm ? 0 : Math.min(1, Math.abs(vel) / 20); sale = THREE.MathUtils.smoothstep(s, L - 9, L - .4); fov += (70 + (calm ? 0 : prisa * 34 + sale * 14) - fov) * Math.min(1, dt * 5);
    A.copy(eje(s)); const recto = 1 - THREE.MathUtils.smoothstep(s, L - 12, L - 4); B.copy(eje(s + 3.2)); cam.position.copy(A).add(tmp.set(mira.x * .16 + Math.sin(T * .5) * .05, mira.y * .12 + Math.cos(T * .4) * .04, 0).multiplyScalar(recto)); B.x += mira.x * .5 * recto; B.y += mira.y * .35 * recto; cam.up.set(calm ? 0 : Math.sin(giro * .22) * .5 * recto, 1, 0).normalize(); cam.lookAt(B); cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    U.uT.value = T; U.uCam.value = s; U.uGiro.value = giro + T * .03; U.uVel.value = prisa; U.uSale.value = sale; U.uMano.value.set(Math.atan2(mira.y * .9, mira.x * cam.aspect), 1.2 + 3.6 * (1 - Math.min(1, Math.hypot(mira.x, mira.y))), mira.on ? .55 : 0);
    disco.material.uniforms.uA.value = lista ? 1 - THREE.MathUtils.smoothstep(s, L - 12, L - 3) : 1; resplandor.material.opacity = .75 * (1 - THREE.MathUtils.smoothstep(s, L - 10, L - 2)); resplandor.visible = s < L - 2;
    foco.position.copy(cam.position).add(tmp.set(.5, .8, 0)); contra.position.copy(eje(s + 6)).add(tmp.set(-.8, -.6, 0));
    const est = .012 + Math.abs(vel) * .035; semilla.forEach(([z, a, r], i) => { z += T * .12; const v = s - 1 + ((z - s + 1) % L + L) % L, p = eje(Math.min(v, L)), x = p.x + Math.cos(a + T * .02) * r, y = p.y + Math.sin(a + T * .02) * r; const y1 = v > L - .3 ? -999 : y; polvo.set([x, y1, -v, x, y1, -v - est], i * 6); }); pg.attributes.position.needsUpdate = true;
    // título
    impr = Math.min(1, impr + dt / 2.6); if (!calm) uCorte.value = impr < 1 ? impr * 1.02 : 2; const ab = THREE.MathUtils.smoothstep(s, TT.s * .05, TT.s * .92); TT.g.visible = s < TT.s + .3;
    if (TT.g.visible) for (const l of letras) { l.v += (-l.f * 60 - l.v * 5) * dt; l.f += l.v * dt; const k = letras.indexOf(l), rx = l.x0, ry = l.y0 - .1, rr = Math.hypot(rx, ry) + .25; l.o.position.set(l.x0 + rx / rr * ab * 2.1, l.y0 + ry / rr * ab * 2.1 + (calm ? 0 : Math.sin(T * 1.1 + k * .7) * .012), -Math.abs(l.f) * .3 + ab * .5); l.o.rotation.set(l.f * .5 - mira.y * .1, mira.x * .3 + l.f * .9 + ab * (k % 2 ? 1.6 : -1.6), ab * (k % 3 - 1) * 1.1); }
    U.uOnda.value.forEach(o => { o.y += dt; });
    hilo.style.setProperty('--p', Math.min(100, s / L * 100) + '%'); let act = 0; paradas.forEach(([, m], i) => { if (s > m - 1.6) act = i; }); paradas.forEach(([b], i) => b.classList.toggle('aca', i === act));
    for (const [p, m] of frases) { const d = m - s, ver = arranco && d > -1.4 && d < 4.2; if (ver) { p.style.opacity = Math.min(1, (d + 1.4) * 1.1, (4.2 - d) * .9); p.style.transform = `translateY(${d * 9}px)`; } p.hidden = !ver; }
    for (const o of cosas) {
      o.vuelta *= Math.exp(-dt * 1.6); o.gira += dt * (.45 + o.vuelta); o.o.rotation.y = o.i > 1 ? Math.sin(o.gira) * .6 + o.vuelta * .6 : Math.sin(o.gira * .8) * .7 + o.vuelta * .6; o.o.position.copy(lugar(o.s, o.ang + Math.sin(T * .4 + o.i) * .1, LADO)); o.o.position.y += Math.sin(T * .9 + o.i * 2) * .05;
      const d = o.s - s; if (d < .4 && !o.paso) { o.paso = true; if (arranco) sfx.star(); } else if (d > 2) o.paso = false;
      const ver = arranco && d > 1.1 && d < 8.2; if (ver) { tmp.copy(o.o.position); tmp.y -= .5; tmp.project(cam); const w = o.b.offsetWidth || 220, hh = o.b.offsetHeight || 60, x = THREE.MathUtils.clamp((tmp.x + 1) / 2 * innerWidth, w / 2 + 14, innerWidth - w / 2 - 14), y = THREE.MathUtils.clamp((1 - tmp.y) / 2 * innerHeight, 14, innerHeight - hh - (innerWidth > 760 ? 190 : 230)); o.b.style.transform = `translate(${x}px,${y}px) translateX(-50%)`; o.b.style.opacity = Math.min(1, (d - 1.1) * 1.6, (8.2 - d) * .8); } o.b.hidden = !ver; if (!ver) o.b.classList.remove('abre');
    }
    gl.render(scene, cam); if (lenta && !calm) { lenta.push(dt); if (lenta.length === 80) { if (lenta.slice(20).reduce((a, b) => a + b) / 60 > .034) gl.setPixelRatio(.8), gl.setSize(innerWidth, innerHeight, false); lenta = null; } }
    if (s >= L - (calm ? 7 : -.9) && lista && !fin) terminar();
  };
  gl.setAnimationLoop(cuadro); window.__tunel = { ir: v => { s = v; vel = 0; arranco = true; caja.classList.add('va'); }, s: () => s, L, cosas, cam };
}
