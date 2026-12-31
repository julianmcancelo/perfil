'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { formas, type Celda } from '@/lib/formas';
/* Un solo lienzo fijo. Las secciones .acto marcan qué forma toca; el scroll lleva los bloques de una a otra. */
const { clamp, damp, lerp, smoothstep: suave } = THREE.MathUtils;
export default function Bloques() {
  const caja = useRef<HTMLDivElement>(null), fondoRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const raiz = document.documentElement, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; let vivo = true, limpiar = () => {};
    void (async () => {
      const fuente = getComputedStyle(raiz).getPropertyValue('--fuente').trim() || 'sans-serif'; await document.fonts.load(`800 200px ${fuente}`, 'Hola').catch(() => {}); if (!vivo) return;
      let gl: THREE.WebGLRenderer; try { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return; }
      const chico = innerWidth < 760, N = chico ? 1000 : 1800, F = formas(N, fuente), actos = [...document.querySelectorAll<HTMLElement>('.acto')], escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .5, 90), luces = F.map(f => new THREE.Color(f.luz)), tela = fondoRef.current!, sube = tela.firstElementChild as HTMLElement; let kf = -1; gl.setClearColor(0, 0);
      gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.setPixelRatio(Math.min(devicePixelRatio, chico ? 1.5 : 1.75)); caja.current!.append(gl.domElement);
      const pm = new THREE.PMREMGenerator(gl), ent = pm.fromScene(new RoomEnvironment(), .04); escena.environment = ent.texture; escena.environmentIntensity = .46; const contra = new THREE.DirectionalLight('#fff', 2.4); contra.position.set(9, 5, -10); escena.add(contra);
      const sol = new THREE.DirectionalLight('#fff6ea', 2.1); sol.position.set(-7, 13, 6); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -14, right: 14, top: 11, bottom: -11, near: 1, far: 34 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; escena.add(sol, new THREE.HemisphereLight('#ffffff', '#c9ccd6', .75));
      const piso = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .26 })); piso.receiveShadow = true; escena.add(piso);
      const geo = new RoundedBoxGeometry(1, 1, 1, 2, .09), malla = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .36, metalness: 0 }), N); malla.castShadow = malla.receiveShadow = true; malla.frustumCulled = false; malla.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); escena.add(malla);
      const azar = Float32Array.from({ length: N }, () => Math.random()), emp = new Float32Array(N * 3), calor = new Float32Array(N), A: Celda = { x: 0, y: 0, z: 0, sx: 0, sy: 0, sz: 0, rx: 0, ry: 0, c: 0 }, B: Celda = { ...A }, o = new THREE.Object3D(), ca = new THREE.Color(), cb = new THREE.Color(), acento = new THREE.Color('#ff4a1c');
      const rayo = new THREE.Raycaster(), punt = new THREE.Vector2(9, 9), v = new THREE.Vector3(), w = new THREE.Vector3(), mira = new THREE.Vector3(), pos = new THREE.Vector3(), par = { x: 0, y: 0 }; let activo = 0, golpe = 0, f = -1, llega = calmo ? 1 : 0, id = 0, antes = performance.now(), T = 0, pulso = 0, lento = 0, cuadros = 0;
      const medir = () => { gl.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; };
      const mueve = (e: PointerEvent) => { punt.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); activo = 1; }, baja = (e: PointerEvent) => { mueve(e); if (!(e.target as HTMLElement).closest('a,button,input,.solido')) golpe = 1; }, sale = () => { activo = 0; };
      const esc = new Float32Array(F.length); // avance dentro de cada acto
      const solido = document.querySelector('.solido')!, leer = () => { const vh = innerHeight; let meta = 0; const pasado = solido.getBoundingClientRect().top <= 0; actos.forEach((a, k) => { const r = a.getBoundingClientRect(), n = k ? clamp(1 - r.top / vh, 0, 1) : 1; if (k === actos.length - 1) { if (pasado) meta = k; } else if (k && n > 0) meta = k - 1 + n; esc[k] = clamp(-r.top / Math.max(1, r.height - vh), 0, 1); const cae = k < actos.length - 1 ? suave(r.bottom / vh, .62, .95) : 1; a.style.setProperty('--ve', String(Math.min(k ? suave(n, .62, .98) : 1, cae))); }); return meta; };
      const camara = (k: number, a: THREE.Vector3, m: THREE.Vector3) => { const q = F[k], tan = Math.tan(cam.fov * Math.PI / 360), alto = cam.aspect < 1, fw = q.centrada ? (alto ? (k ? .92 : 3.3) : 1) : alto ? .96 : .6, fh = q.centrada ? (k ? .8 : 2) : alto ? .44 : .74, d = Math.max(q.ancho / 2 / (tan * cam.aspect * fw), q.alto / 2 / (tan * fh)), az = q.az + par.x * .13 + (calmo ? 0 : Math.sin(T * .22 + k) * .05), el = q.elev + par.y * .05; m.set(0, q.mira, 0); a.set(Math.sin(az) * Math.cos(el) * d, q.mira + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d); };
      const corre = (k: number): [number, number] => { const alto = cam.aspect < 1, q = F[k]; return q.centrada ? [0, k ? (alto ? -.15 : -.155) : (alto ? -.26 : -.245)] : alto ? [0, .1] : [.2, -.09]; };
      const paso = (ahora: number) => {
        id = requestAnimationFrame(paso); const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora; const meta = leer(); if (document.body.dataset.tapado === '1') { f = meta; return; }
        T += calmo ? 0 : dt; f = f < 0 ? meta : calmo ? Math.round(meta) : damp(f, meta, 7, dt); llega = Math.min(1, llega + dt / 2.2); par.x = damp(par.x, activo ? punt.x : 0, 3, dt); par.y = damp(par.y, activo ? -punt.y : 0, 3, dt); pulso = Math.max(0, pulso - dt * 1.4); if (golpe) { pulso = 1; golpe = 0; }
        const k = Math.min(F.length - 1, Math.floor(f + 1e-4)), k2 = Math.min(F.length - 1, k + 1), t = clamp(f - k, 0, 1), e = suave(t, .08, .95);
        contra.color.copy(luces[k]).lerp(luces[k2], e); contra.intensity = lerp(k ? 2.4 : .5, k2 ? 2.4 : .5, e); if (kf !== k) { kf = k; tela.style.backgroundColor = F[k].fondo; sube.style.backgroundColor = F[k2].fondo; } const ab = suave(t, .24, .72); sube.style.clipPath = `circle(${(ab * 125).toFixed(1)}% at ${cam.aspect < 1 ? 50 : 70}% 58%)`; camara(k, pos, mira); if (t > 0) { camara(k2, v, w); pos.lerp(v, e); mira.lerp(w, e); } cam.position.copy(pos); const [ax, ay] = corre(k), [bx, by] = corre(k2), W = innerWidth, H = innerHeight; cam.setViewOffset(W, H, -lerp(ax, bx, e) * W, lerp(ay, by, e) * H, W, H); cam.lookAt(mira); cam.updateMatrixWorld();
        rayo.setFromCamera(punt, cam); // el desplazamiento de vista ya está en la proyección
        const O = rayo.ray.origin, D = rayo.ray.direction, R = lerp(k ? .95 : 2.1, k2 ? .95 : 2.1, e) * (1 + pulso * 1.8), fz = activo && !calmo ? 1 : 0, M = malla.instanceMatrix.array as Float32Array, C = malla.instanceColor!.array as Float32Array;
        for (let i = 0; i < N; i++) {
          F[k].pone(i, T, esc[k], A); let x = A.x, y = A.y, z = A.z, sx = A.sx, sy = A.sy, sz = A.sz, rx = A.rx, ry = A.ry; ca.setHex(A.c);
          if (t > 0) { F[k2].pone(i, T, esc[k2], B); const q = suave(t, .06 + azar[i] * .34, .62 + azar[i] * .34), arco = Math.sin(q * Math.PI); x = lerp(x, B.x, q) + arco * (azar[(i * 7) % N] - .5) * 3; y = lerp(y, B.y, q) + arco * (1.2 + azar[i] * 3); z = lerp(z, B.z, q) + arco * (azar[(i * 13) % N] - .5) * 3; const g = q * Math.PI * (azar[i] > .5 ? 1 : -1); sx = lerp(sx, B.sx, q); sy = lerp(sy, B.sy, q); sz = lerp(sz, B.sz, q); rx = lerp(rx, B.rx, q) + g; ry = lerp(ry, B.ry, q) + g; ca.lerp(cb.setHex(B.c), q); }
          if (llega < 1) { const q = 1 - Math.pow(1 - clamp(llega * 1.7 - azar[i] * .35 - Math.abs(x) * .028, 0, 1), 4); y += (1 - q) * 7; sx *= q; sz *= q; sy *= q; }
          // el puntero empuja los bloques y los prende
          let cer = 0, nx = 0, ny = 0, nz = 0; if (fz) { const px = x - O.x, py = y - O.y, pz = z - O.z, s = px * D.x + py * D.y + pz * D.z, qx = px - D.x * s, qy = py - D.y * s, qz = pz - D.z * s, d = Math.hypot(qx, qy, qz); cer = d < R ? 1 - d / R : 0; if (cer > 0) { const m = (k + e < .5 ? 0 : cer * .55) * (1 + pulso * 2.4) / (d + .12); nx = qx * m; ny = Math.max(-.1, qy * m); nz = qz * m; } }
          const j = i * 3, r = cer > 0 ? 12 : 3.4; emp[j] = damp(emp[j], nx, r, dt); emp[j + 1] = damp(emp[j + 1], ny, r, dt); emp[j + 2] = damp(emp[j + 2], nz, r, dt); calor[i] = damp(calor[i], cer * cer * (3 - 2 * cer), cer > calor[i] ? 14 : 1.3, dt);
          const plano = 1 - clamp(k + e, 0, 1), crece = calor[i] * plano * (1.5 + pulso); sy += crece; y += crece / 2; if (plano > 0) ca.lerp(acento, calor[i] * plano);
          o.position.set(x + emp[j], y + emp[j + 1], z + emp[j + 2]); o.rotation.set(rx + emp[j + 2] * .7, ry, -emp[j] * .7); o.scale.set(Math.max(1e-4, sx), Math.max(1e-4, sy), Math.max(1e-4, sz)); o.updateMatrix(); o.matrix.toArray(M, i * 16); ca.toArray(C, j);
        }
        malla.instanceMatrix.needsUpdate = true; malla.instanceColor!.needsUpdate = true; gl.render(escena, cam);
        if (cuadros < 90) { cuadros++; if (cuadros > 30) lento += dt; if (cuadros === 90 && lento / 60 > .032) { gl.setPixelRatio(1); sol.shadow.mapSize.set(1024, 1024); sol.shadow.map?.dispose(); sol.shadow.map = null; } }
        if (!raiz.dataset.gl) raiz.dataset.gl = '1';
      };
      medir(); addEventListener('resize', medir); addEventListener('pointermove', mueve, { passive: true }); addEventListener('pointerdown', baja, { passive: true }); raiz.addEventListener('pointerleave', sale); id = requestAnimationFrame(paso);
      limpiar = () => { cancelAnimationFrame(id); removeEventListener('resize', medir); removeEventListener('pointermove', mueve); removeEventListener('pointerdown', baja); raiz.removeEventListener('pointerleave', sale); gl.domElement.remove(); ent.dispose(); pm.dispose(); geo.dispose(); gl.dispose(); delete raiz.dataset.gl; };
    })();
    return () => { vivo = false; limpiar(); };
  }, []);
  return <><div ref={fondoRef} className="fondo" aria-hidden="true"><i /></div><div ref={caja} className="lienzo" aria-hidden="true" /></>;
}
