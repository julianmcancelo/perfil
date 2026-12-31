'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { FIG } from '@/lib/figuras.js';
import { TIMBRES, proyecto } from '@/lib/datos';
import { poner, ver, usar } from '@/lib/estado';
import { suena } from '@/lib/sonido';
import { baldosas, chapa, FILA, frentePortero, fuentes, letrero, pantalla, PH, PW, revoque } from '@/lib/texturas';

const { damp, lerp, smoothstep: suave, clamp } = THREE.MathUtils;
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// medidas del frente, en metros
const PUERTA = { x: 2.15, w: 1.12, h: 2.28 }, VENT = { x: -1.7, y: 1.42, w: 2.05, h: 1.14 }, PORT = { x: .98, y: 1.42 }, LUZ = { x: 1.5, y: 2.5 };
const FIGURAS: [string, string, number][] = [['pipo', '#f6b81c', -.74], ['surgis', '#1f93cc', -.38], ['kipi', '#f0702a', .02], ['bitacora', '#25a873', .4], ['sigic', '#9448c4', .77]];

type Fuentes = Awaited<ReturnType<typeof fuentes>>;
const caja = (w: number, h: number, d: number, r = .012) => new RoundedBoxGeometry(w, h, d, 3, r);
const mano = { onPointerOver: () => { document.body.style.cursor = 'pointer'; }, onPointerOut: () => { document.body.style.cursor = ''; } };
const toque = (f: () => void) => (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (e.delta < 8) f(); };

export function tocarTimbre(k: string) { suena.boton(); setTimeout(suena.timbre, 90); poner({ timbre: k, vista: 'portero' }); }
export function entrar() { if (ver().entrando) return; suena.chicharra(); setTimeout(suena.puerta, 620); poner({ entrando: true, timbre: null, vista: 'frente' }); setTimeout(() => { location.href = process.env.NEXT_PUBLIC_CASA ?? '/casa'; }, calmo() ? 500 : 2900); }

/* El sol recorre el frente según la hora; de noche queda la luna, el farol y las luces de adentro. */
function Luces() {
  const sol = useRef<THREE.DirectionalLight>(null!), cielo = useRef<THREE.HemisphereLight>(null!), foco = useRef<THREE.PointLight>(null!), calle = useRef<THREE.SpotLight>(null!), h = useRef(ver().hora), { gl, scene } = useThree();
  const blanco = useMemo(() => new THREE.Object3D(), []), vidrio = useRef<THREE.MeshStandardMaterial>(null!);
  const C = useMemo(() => ({ alba: new THREE.Color('#ff9a5c'), dia: new THREE.Color('#fff1d8'), luna: new THREE.Color('#8fa8ff'), c: new THREE.Color(), cd: new THREE.Color('#dcefff'), cn: new THREE.Color('#4a5aa8'), sd: new THREE.Color('#e9a08f'), sn: new THREE.Color('#2b1c40') }), []);
  useEffect(() => { const p = new THREE.PMREMGenerator(gl), r = p.fromScene(new RoomEnvironment(), .04); scene.environment = r.texture; blanco.position.set(.2, 1.5, 0); scene.add(blanco); sol.current.target = blanco; calle.current.target = blanco; return () => { r.dispose(); p.dispose(); }; }, [gl, scene, blanco]);
  useFrame((_, dt) => {
    h.current = calmo() ? ver().hora : damp(h.current, ver().hora, 5, Math.min(dt, .05)); const t = (h.current - 5.5) / 14.7, e = t > 0 && t < 1 ? Math.sin(t * Math.PI) : -.2, dia = suave(e, -.02, .3), u = dia > .01 ? t : .3;
    sol.current.position.set(.2 + lerp(-1.25, 1.25, clamp(u, 0, 1)) * 7, 1.5 + (dia > .01 ? .25 + e * .95 : .9) * 7, 6.6);
    C.c.copy(C.alba).lerp(C.dia, suave(e, .1, .65)); if (dia <= .01) C.c.copy(C.luna); sol.current.color.copy(C.c); sol.current.intensity = dia > .01 ? .4 + 2.5 * dia : .5;
    cielo.current.color.copy(C.cn).lerp(C.cd, dia); cielo.current.groundColor.copy(C.sn).lerp(C.sd, dia); cielo.current.intensity = lerp(.5, .62, dia); scene.environmentIntensity = lerp(.14, .34, dia);
    foco.current.intensity = (1 - dia) * 7; calle.current.intensity = (1 - dia) * 26; vidrio.current.emissiveIntensity = (1 - dia) * 3.2;
    luz.dia = dia; luz.az = u;
  });
  return <>
    <directionalLight ref={sol} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-.0004} shadow-normalBias={.012} shadow-radius={3.2} shadow-camera-left={-5.5} shadow-camera-right={5.5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-near={1} shadow-camera-far={22} />
    <hemisphereLight ref={cielo} />
    <pointLight ref={foco} position={[LUZ.x, LUZ.y - .02, .42]} color="#ffbf73" distance={6} decay={1.5} />
    <spotLight ref={calle} position={[-3.4, 5.4, 4.6]} angle={.62} penumbra={1} color="#ffa24a" decay={1.5} />
    {/* farol tortuga */}
    <group position={[LUZ.x, LUZ.y, .02]}>
      <mesh castShadow geometry={useMemo(() => new THREE.CylinderGeometry(.115, .13, .05, 32).rotateX(Math.PI / 2).scale(1, .72, 1), [])}><meshStandardMaterial color="#0b4f3b" roughness={.45} metalness={.3} /></mesh>
      <mesh position-z={.03} scale={[1, .72, .75]}><sphereGeometry args={[.1, 28, 18]} /><meshStandardMaterial ref={vidrio} color="#fff6e2" emissive="#ffb45e" roughness={.25} transparent opacity={.94} /></mesh>
      {[-.045, 0, .045].map(x => <mesh key={x} position={[x, 0, .035]} rotation-y={Math.PI / 2} scale={[.8, .75, 1]}><torusGeometry args={[.102 - Math.abs(x) * .35, .006, 8, 24, Math.PI * 2]} /><meshStandardMaterial color="#0b4f3b" roughness={.45} /></mesh>)}
    </group>
  </>;
}
const luz = { dia: 1, az: .4 }, viento = { v: 0 };

/* Un árbol que no se ve: solo tapa el sol y dibuja su sombra en la pared. */
function Arbol() {
  const g = useRef<THREE.Group>(null!), m = useRef<THREE.InstancedMesh>(null!), N = innerWidth < 760 ? 230 : 330, o = useMemo(() => new THREE.Object3D(), []), d = useMemo(() => new THREE.Vector3(), []);
  const geo = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.075, .06, .07, .17, 0, .27); s.bezierCurveTo(-.07, .17, -.075, .06, 0, 0); return new THREE.ShapeGeometry(s, 5); }, []);
  const ramas = useMemo(() => [[[-3.9, 2.6], [-2.4, 1.5], [-.9, .95], [.5, .8]], [[-3.6, 2.4], [-3.1, .9], [-2.9, -.4]], [[4.6, 2.9], [3.4, 1.9], [2.6, 1.5]], [[-2.4, 1.5], [-1.7, .5], [-1.35, -.2]]].map(p => new THREE.CatmullRomCurve3(p.map(([x, y]) => new THREE.Vector3(x, y, 0)))), []);
  const hojas = useMemo(() => { const q = new THREE.Vector3(); return Array.from({ length: N }, (_, i) => { const c = ramas[[0, 1, 2, 0, 3][i % 5]]; c.getPoint(Math.pow(Math.random(), .8), q); return { x: q.x + (Math.random() - .5) * .75, y: q.y + (Math.random() - .5) * .6, z: Math.random() * .8, a: Math.random() * 6.28, s: .7 + Math.random() * .85, f: Math.random() * 6.28 }; }); }, [N, ramas]);
  useFrame(({ clock }, dt) => { const T = clock.elapsedTime, quieto = calmo(); viento.v = damp(viento.v, 0, 1.1, dt); const az = lerp(-1.25, 1.25, luz.az); d.set(az, 1, .94).normalize(); g.current.position.set(.2 + d.x * 5.5, 1.5 + d.y * 5.5, d.z * 5.5); g.current.lookAt(.2, 1.5, 0); g.current.rotation.z += 0;
    if (quieto && T > 1) return; const V = .5 + viento.v; hojas.forEach((h, i) => { const s = Math.sin(T * (1 + V * .5) + h.f + h.x) * V; o.position.set(-h.x + s * .05, h.y + Math.cos(T * .8 + h.f) * .022 * V, h.z); o.rotation.set(s * .35, Math.sin(T * 1.6 + h.f) * .5 * V, h.a + s * .22); o.scale.setScalar(h.s); o.updateMatrix(); m.current.setMatrixAt(i, o.matrix); }); m.current.instanceMatrix.needsUpdate = true; });
  const oculto = <meshBasicMaterial colorWrite={false} depthWrite={false} side={THREE.DoubleSide} />;
  return <group ref={g}><instancedMesh ref={m} args={[geo, undefined, N]} castShadow frustumCulled={false}>{oculto}</instancedMesh><group scale-x={-1}>{ramas.map((c, i) => <mesh key={i} castShadow frustumCulled={false}><tubeGeometry args={[c, 20, .022, 5]} />{oculto}</mesh>)}</group></group>;
}

function Pared({ f }: { f: Fuentes }) {
  const { size } = useThree(), alto = size.width / size.height < 1;
  const T = useMemo(() => ({ rev: revoque(), bal: baldosas(), ch: chapa(f) }), [f]), L = useMemo(() => letrero(f, alto), [f, alto]);
  const muro = useMemo(() => { const s = new THREE.Shape([[-9, 0], [9, 0], [9, 7], [-9, 7]].map(([x, y]) => new THREE.Vector2(x, y))), hueco = (x0: number, y0: number, x1: number, y1: number) => s.holes.push(new THREE.Path([[x0, y0], [x0, y1], [x1, y1], [x1, y0]].map(([x, y]) => new THREE.Vector2(x, y)))); hueco(PUERTA.x - PUERTA.w / 2, .001, PUERTA.x + PUERTA.w / 2, PUERTA.h); hueco(VENT.x - VENT.w / 2, VENT.y - VENT.h / 2, VENT.x + VENT.w / 2, VENT.y + VENT.h / 2); const g = new THREE.ShapeGeometry(s), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.4, uv.getY(i) / 2.4); return g; }, []);
  const w = alto ? 2.45 : 3.6, pos: [number, number, number] = alto ? [1.62, 3.5, .004] : [-1.5, 2.74, .004];
  return <>
    <mesh geometry={muro} receiveShadow><meshStandardMaterial color="#f0819a" roughness={.94} bumpMap={T.rev} bumpScale={3.2} /></mesh>
    <mesh position={pos} receiveShadow><planeGeometry args={[w, w / L.a]} /><meshStandardMaterial map={L.t} transparent roughness={.72} bumpMap={T.rev} bumpScale={1.5} polygonOffset polygonOffsetFactor={-2} /></mesh>
    {/* zócalo, cortado en la puerta */}
    {[[-9, PUERTA.x - PUERTA.w / 2 - .07], [PUERTA.x + PUERTA.w / 2 + .07, 9]].map(([a, b]) => <mesh key={a} position={[(a + b) / 2, .17, .015]} castShadow receiveShadow><boxGeometry args={[b - a, .34, .035]} /><meshStandardMaterial color="#8a1a3b" roughness={.8} bumpMap={T.rev} bumpScale={2} /></mesh>)}
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, 1.6]} receiveShadow><planeGeometry args={[18, 4.5]} /><meshStandardMaterial map={T.bal.m} bumpMap={T.bal.h} bumpScale={3} roughness={.85} /></mesh>
    <mesh position={[PUERTA.x, PUERTA.h + .3, .02]} castShadow><planeGeometry args={[.72, .24]} /><meshStandardMaterial map={T.ch} transparent alphaTest={.5} roughness={.18} metalness={.05} /></mesh>
    <mesh position={[PUERTA.x, .035, .13]} geometry={useMemo(() => caja(PUERTA.w + .3, .07, .38, .015), [])} castShadow receiveShadow><meshStandardMaterial color="#e8dcc8" roughness={.6} /></mesh>
  </>;
}

function Marco({ x, y, w, h, color, prof = .26, piso = false }: { x: number; y: number; w: number; h: number; color: string; prof?: number; piso?: boolean }) {
  const a = .075, G = useMemo(() => ({ v: caja(a, h + (piso ? a : a * 2), prof + .05), h: caja(w + a * 2, a, prof + .05) }), [w, h, prof, piso]);
  const m = <meshStandardMaterial color={color} roughness={.42} />;
  return <group position={[x, y, -prof / 2 + .03]}>{[-1, 1].map(s => <mesh key={s} geometry={G.v} position={[s * (w / 2 + a / 2), piso ? a / 2 : 0, 0]} castShadow receiveShadow>{m}</mesh>)}<mesh geometry={G.h} position={[0, h / 2 + a / 2, 0]} castShadow receiveShadow>{m}</mesh>{!piso && <mesh geometry={G.h} position={[0, -h / 2 - a / 2, 0]} castShadow receiveShadow>{m}</mesh>}</group>;
}

/* Ventana con persiana de verdad: tablita por tablita. Atrás se ve la pieza. */
function Ventana({ casa }: { casa: THREE.Texture }) {
  const N = 21, paso = VENT.h / (N - 1.5), tablas = useRef<THREE.InstancedMesh>(null!), o = useMemo(() => new THREE.Object3D(), []), a = useRef(.16), vidrio = useRef<THREE.MeshBasicMaterial>(null!), corte = useMemo(() => [new THREE.Plane(new THREE.Vector3(0, -1, 0), VENT.y + VENT.h / 2)], []);
  const mover = () => { const p = !ver().persiana; suena.persiana(); poner({ persiana: p }); };
  useFrame((_, dt) => { a.current = damp(a.current, ver().persiana ? .97 : .16, 3.4, Math.min(dt, .05)); const abajo = -VENT.h / 2 + a.current * VENT.h; for (let i = 0; i < N; i++) { const junto = Math.min(1, .72 + .28 * (1 - a.current)); o.position.set(0, abajo + paso * .5 * junto + i * paso * junto, -.05 + (i % 2) * .001); o.rotation.x = -.16; o.updateMatrix(); tablas.current.setMatrixAt(i, o.matrix); } tablas.current.instanceMatrix.needsUpdate = true; vidrio.current.color.setScalar(lerp(1.25, .8, luz.dia)); });
  return <group>
    <Marco x={VENT.x} y={VENT.y} w={VENT.w} h={VENT.h} color="#fff4df" />
    <group position={[VENT.x, VENT.y, 0]} onClick={toque(mover)} {...mano}>
      <mesh position={[.1, .02, -1.1]}><planeGeometry args={[4.1, 2.88]} /><meshBasicMaterial ref={vidrio} map={casa} toneMapped={false} /></mesh>
      <instancedMesh ref={tablas} args={[useMemo(() => caja(VENT.w - .01, paso * .97, .018, .007), [paso]), undefined, N]} castShadow receiveShadow frustumCulled={false}><meshStandardMaterial color="#138463" roughness={.5} clippingPlanes={corte} clipShadows /></instancedMesh>
      <mesh position={[0, 0, -.12]}><planeGeometry args={[VENT.w, VENT.h]} /><meshPhysicalMaterial color="#cfe9ff" transparent opacity={.1} roughness={.03} metalness={0} envMapIntensity={3} depthWrite={false} /></mesh>
    </group>
    <mesh position={[VENT.x, VENT.y - VENT.h / 2 - .1, .1]} geometry={useMemo(() => caja(VENT.w + .34, .06, .3, .012), [])} castShadow receiveShadow><meshStandardMaterial color="#fff4df" roughness={.6} /></mesh>
    {FIGURAS.map(([k, c, x], i) => <Figura key={k} k={k} color={c} i={i} x={VENT.x + x} />)}
  </group>;
}
function Figura({ k, color, i, x }: { k: string; color: string; i: number; x: number }) {
  const g = useRef<THREE.Group>(null!), giro = useRef(0), base = VENT.y - VENT.h / 2 - .07;
  const { partes, esc, y0, cx } = useMemo(() => { const partes = (FIG[i]() as [THREE.BufferGeometry, string | 0][]).map(([geo, col]) => [i === 2 || i === 3 ? geo.clone().rotateX(1.25) : geo, col || color] as const), b = new THREE.Box3(); partes.forEach(([p]) => { p.computeBoundingBox(); b.union(p.boundingBox!); }); const s = b.getSize(new THREE.Vector3()), esc = .2 / Math.max(s.x, s.y, s.z); return { partes, esc, y0: -b.min.y * esc, cx: -(b.min.z + b.max.z) / 2 * esc }; }, [i, color]);
  useFrame(({ clock }, dt) => { giro.current = damp(giro.current, 0, 2.2, dt); const s = giro.current; g.current.rotation.y = -.15 + i * .08 + s * 6.283; g.current.position.y = base + y0 + Math.abs(Math.sin(s * 9)) * s * .16 + (calmo() ? 0 : 0 * clock.elapsedTime); });
  return <group ref={g} position={[x, base, .15 + cx]} scale={esc} onClick={toque(() => { giro.current = 1; tocarTimbre(k); })} onPointerEnter={() => { giro.current = Math.max(giro.current, .5); }} {...mano}>{partes.map(([p, c], j) => <mesh key={j} geometry={p} castShadow receiveShadow><meshStandardMaterial color={c} roughness={.4} side={THREE.DoubleSide} /></mesh>)}</group>;
}

function Puerta({ casa }: { casa: THREE.Texture }) {
  const hoja = useRef<THREE.Group>(null!), a = useRef(0), roce = useRef(false), w = PUERTA.w + .02, h = PUERTA.h, verde = '#0f6b50';
  const G = useMemo(() => ({ hoja: caja(w, h, .05, .01), panel: caja(w * .34, h * .4, .03, .013), chico: caja(w * .34, h * .27, .03, .013), pomo: new THREE.LatheGeometry([[0, 0], [.045, 0], [.045, .008], [.016, .014], [.014, .04], [.034, .052], [.038, .07], [.026, .086], [0, .09]].map(([x, y]) => new THREE.Vector2(x, y)), 32).rotateX(Math.PI / 2), buzon: caja(.3, .07, .02, .01) }), [w, h]);
  useFrame((_, dt) => { const e = ver().entrando; a.current = damp(a.current, e ? 1.5 : roce.current ? .16 : 0, e ? 2 : 5, Math.min(dt, .05)); hoja.current.rotation.y = a.current; });
  const m = <meshStandardMaterial color={verde} roughness={.3} />, bronce = <meshStandardMaterial color="#e0ad55" metalness={1} roughness={.22} />;
  return <group>
    <Marco x={PUERTA.x} y={PUERTA.h / 2} w={PUERTA.w} h={PUERTA.h} color="#fff4df" piso />
    <mesh position={[PUERTA.x - .1, 1.32, -1.9]}><planeGeometry args={[4.4, 3.1]} /><meshBasicMaterial map={casa} toneMapped={false} /></mesh>
    <group ref={hoja} position={[PUERTA.x - PUERTA.w / 2 - .01, 0, -.09]} onClick={toque(entrar)} onPointerEnter={() => { roce.current = true; }} onPointerLeave={() => { roce.current = false; }} {...mano}>
      <group position={[w / 2, h / 2 + .01, 0]}>
        <mesh geometry={G.hoja} castShadow receiveShadow>{m}</mesh>
        {[-1, 1].map(s => <group key={s}><mesh geometry={G.panel} position={[s * w * .22, h * .22, .024]} castShadow receiveShadow>{m}</mesh><mesh geometry={G.chico} position={[s * w * .22, -h * .28, .024]} castShadow receiveShadow>{m}</mesh></group>)}
        <mesh geometry={G.pomo} position={[w / 2 - .1, -.09, .024]} castShadow>{bronce}</mesh><mesh geometry={G.buzon} position={[0, -.09, .03]} castShadow>{bronce}</mesh>
      </group>
    </group>
  </group>;
}

function Portero({ f }: { f: Fuentes }) {
  const T = useMemo(() => ({ frente: frentePortero(f), p: pantalla() }), [f]), G = useMemo(() => ({ caja: caja(PW, PH, .07, .028), cara: new THREE.PlaneGeometry(PW - .05, PH - .05), b: new THREE.CylinderGeometry(.027, .029, .026, 28).rotateX(Math.PI / 2), aro: new THREE.TorusGeometry(.033, .005, 10, 32), casa: new THREE.CylinderGeometry(.05, .054, .034, 36).rotateX(Math.PI / 2), pant: caja(PW - .12, .15, .012, .008) }), []);
  useMemo(() => { const uv = G.cara.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - .5) * (PW - .05) / PW + .5, (uv.getY(i) - .5) * (PH - .05) / PH + .5); }, [G]);
  const bs = useRef<(THREE.Mesh | null)[]>([]), sobre = useRef(-1), ms = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  useFrame(({ clock }, dt) => { const e = ver(), act = TIMBRES.findIndex(([k]) => k === e.timbre), p = act >= 0 ? proyecto(e.timbre!) : null;
    if (e.entrando) T.p.pinta('Pasá, está abierto', 'Empujá fuerte', f); else if (p) T.p.pinta(TIMBRES[act][1], p.s, f); else if (sobre.current >= 0 && sobre.current < 6) T.p.pinta(TIMBRES[sobre.current][1], 'Tocá para ver el proyecto', f); else T.p.pinta('Tocá un timbre', clock.elapsedTime % 8 < 4 ? 'Cada botón es un proyecto' : 'O el rojo, para entrar', f);
    bs.current.forEach((b, i) => { if (!b) return; const on = i === act || (i === 6 && e.entrando); b.position.z = damp(b.position.z, on ? .036 : i === sobre.current ? .043 : .05, 18, dt); const m = ms.current[i]; if (m) m.emissiveIntensity = damp(m.emissiveIntensity, on ? 1.6 : i === sobre.current ? .7 : i === 6 ? .25 + .2 * Math.sin(clock.elapsedTime * 2.4) : lerp(.22, 0, luz.dia), 10, dt); }); });
  const boton = (i: number, x: number, y: number, rojo: boolean, fn: () => void) => <group key={i} position={[x, y, 0]} onClick={toque(fn)} onPointerEnter={() => { sobre.current = i; }} onPointerLeave={() => { sobre.current = -1; }} {...mano}>
    <mesh ref={m => { bs.current[i] = m; }} geometry={rojo ? G.casa : G.b} castShadow><meshStandardMaterial ref={m => { ms.current[i] = m; }} color={rojo ? '#e5322d' : '#ffffff'} metalness={rojo ? 0 : .2} roughness={.3} emissive={rojo ? '#ff3b2a' : '#ffc46b'} emissiveIntensity={0} /></mesh>
    {!rojo && <mesh geometry={G.aro} position-z={.037}><meshStandardMaterial color="#8b9397" metalness={1} roughness={.3} /></mesh>}
    <mesh position={[rojo ? -.18 : -.18, 0, .046]}><planeGeometry args={[.6, .078]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh></group>;
  return <group position={[PORT.x, PORT.y, .03]} onClick={toque(() => { suena.clic(); poner({ vista: 'portero', timbre: ver().timbre ?? 'pipo' }); })}>
    <mesh geometry={G.caja} castShadow receiveShadow><meshStandardMaterial color="#b9bec1" metalness={.9} roughness={.35} /></mesh>
    <mesh geometry={G.cara} position-z={.0362} receiveShadow><meshStandardMaterial map={T.frente} metalness={.45} roughness={.42} /></mesh>
    <mesh geometry={G.pant} position={[0, .395, .036]}><meshStandardMaterial color="#1b2220" roughness={.4} /></mesh>
    <mesh position={[0, .395, .0432]}><planeGeometry args={[PW - .14, .132]} /><meshBasicMaterial map={T.p.t} toneMapped={false} /></mesh>
    {TIMBRES.map(([k], i) => boton(i, .215, FILA(i), false, () => tocarTimbre(k)))}
    {boton(6, .215, -.42, true, entrar)}
  </group>;
}

/* Maceta con una planta de hojas grandes */
function Planta() {
  const g = useRef<THREE.Group>(null!), geo = useMemo(() => { const p = new THREE.PlaneGeometry(.17, .62, 4, 10).translate(0, .31, 0), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i) / .62, x = a.getX(i); a.setX(i, x * Math.sin(Math.min(1, y * 1.02 + .04) * Math.PI) ** .7 * (1.1 - y * .25)); a.setZ(i, -y * y * .34 + Math.abs(x) * .5); } p.computeVertexNormals(); return p; }, []);
  const hs = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ a: i * 2.4, i: .12 + (i / 26) * .75, s: 1.25 - i / 26 * .5, c: ['#1f8a5b', '#2a9d5f', '#157a55'][i % 3] })), []);
  useFrame(({ clock }) => { if (calmo()) return; const T = clock.elapsedTime, V = .4 + viento.v; g.current.children.forEach((h, i) => { h.rotation.x = hs[i].i + Math.sin(T * 1.3 + i) * .035 * V; }); });
  return <group position={[3.28, 0, .42]}><mesh castShadow receiveShadow geometry={useMemo(() => new THREE.LatheGeometry([[0, 0], [.17, 0], [.24, .4], [.265, .41], [.265, .47], [.23, .47], [.22, .42], [0, .42]].map(([x, y]) => new THREE.Vector2(x, y)), 40), [])}><meshStandardMaterial color="#fff4df" roughness={.75} /></mesh><group ref={g} position-y={.42}>{hs.map((h, i) => <mesh key={i} geometry={geo} rotation={[h.i, h.a, 0, 'YXZ']} scale={h.s} castShadow receiveShadow><meshStandardMaterial color={h.c} roughness={.55} side={THREE.DoubleSide} /></mesh>)}</group></group>;
}

function Camara() {
  const { camera, size } = useThree(), m = useRef({ x: 0, y: 0 }), mira = useRef(new THREE.Vector3(.1, 1.6, 0)), t = useRef(0), arranque = useRef(false);
  useEffect(() => { let ux = 0; const f = (e: PointerEvent) => { m.current.x = e.clientX / innerWidth * 2 - 1; m.current.y = e.clientY / innerHeight * 2 - 1; const d = Math.abs(e.clientX - ux); ux = e.clientX; if (d > 26 && viento.v < 1.6) { viento.v = Math.min(1.8, viento.v + d / 420); } }; addEventListener('pointermove', f, { passive: true }); return () => removeEventListener('pointermove', f); }, []);
  useFrame((_, dt) => { dt = Math.min(dt, .05); const e = ver(), a = size.width / size.height, c = camera as THREE.PerspectiveCamera, tan = Math.tan(c.fov * Math.PI / 360), quieto = calmo();
    let cx: number, cy: number, w: number, h: number; if (e.vista === 'portero') { if (a > 1) { cx = PORT.x + .62; cy = PORT.y + .05; w = 2.1; h = 1.4; } else { cx = PORT.x; cy = PORT.y - .5; w = .86; h = 2.75; } } else if (a > 1) { cx = .12; cy = 1.34; w = 6.9; h = 4.55; } else { cx = 1.62; cy = 1.62; w = 2.72; h = 6; }
    let z = Math.max(h / 2, w / 2 / a) / tan, px = cx + m.current.x * .28, py = cy + .12 - m.current.y * .1, tx = cx, ty = cy, tz = 0, k = 3.2;
    if (e.entrando) { t.current += dt; const p = suave(t.current, .55, 2.6); px = lerp(px, PUERTA.x, Math.min(1, p * 1.6)); py = lerp(py, 1.3, p); tx = PUERTA.x; ty = 1.3; tz = -2; z = lerp(z, -.75, p * p * (3 - 2 * p)); k = 6; }
    if (!arranque.current || quieto) { arranque.current = true; c.position.set(px, py, quieto ? z : z * 1.12); mira.current.set(tx, ty, tz); }
    c.position.set(damp(c.position.x, px, k, dt), damp(c.position.y, py, k, dt), damp(c.position.z, z, k, dt)); mira.current.set(damp(mira.current.x, tx, k, dt), damp(mira.current.y, ty, k, dt), damp(mira.current.z, tz, k, dt)); c.lookAt(mira.current); });
  return null;
}

function Todo({ f }: { f: Fuentes }) {
  const [casa, setCasa] = useState<THREE.Texture | null>(null), n = useRef(0);
  useEffect(() => { new THREE.TextureLoader().load(process.env.NEXT_PUBLIC_VENTANA ?? '/casa-por-la-ventana.jpg', t => { t.colorSpace = THREE.SRGBColorSpace; setCasa(t); }); }, []);
  useFrame(() => { if (casa && ++n.current === 3) poner({ lista: true }); });
  if (!casa) return null;
  return <><Luces /><Arbol /><Pared f={f} /><Ventana casa={casa} /><Puerta casa={casa} /><Portero f={f} /><Planta /><Camara /></>;
}

export default function Escena() {
  const [f, setF] = useState<Fuentes | null>(null), [visible, setVisible] = useState(true), caja = useRef<HTMLDivElement>(null), vista = usar(e => e.vista);
  useEffect(() => { void fuentes().then(setF); const o = new IntersectionObserver(([e]) => setVisible(e.isIntersecting)); o.observe(caja.current!); return () => o.disconnect(); }, []);
  return <div ref={caja} className="escena" aria-hidden="true">{f && <Canvas shadows={{ type: THREE.PCFShadowMap }} dpr={[1, 1.75]} frameloop={visible ? 'always' : 'never'} camera={{ fov: 30, near: .05, far: 40, position: [0, 1.7, 9] }} gl={{ antialias: true, powerPreference: 'high-performance' }} onCreated={({ gl }) => { gl.localClippingEnabled = true; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; (window as unknown as { __estado: unknown }).__estado = { ver, poner }; }} onPointerMissed={() => { if (vista === 'portero') poner({ vista: 'frente', timbre: null }); }}><Todo f={f} /></Canvas>}</div>;
}
