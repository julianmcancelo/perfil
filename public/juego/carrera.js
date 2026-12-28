// Mini carrera: obstáculos, estrellas, salto, choques y puntaje. Valores tomados del GDD.
const TECHO = 1.32, CARRIL = 2, V0 = 6.5, VMAX = 11, SALTO = 8.7, GRAVEDAD = 29;
const MEDIO = { log: .42, puddle: .6, rock: .7 }, ALTO = { log: .42, puddle: .08, rock: 9 };
const PIEZA = { log: 'Obs_Log', puddle: 'Obs_Puddle', rock: 'Obs_Rock' };

export function crearCarrera(mundo, avisar) {
  const mallas = {}, estrellas = mundo.copias('Col_Star', 90, mundo.matEstrella);
  for (const t in PIEZA) { mallas[t] = mundo.copias(PIEZA[t], 24, mundo.matFijo); mundo.escena.add(mallas[t]); }
  mundo.escena.add(estrellas);
  const e = { dist: 2, vel: 0, x: 0, y: 0, vy: 0, carril: 0, aire: false, vidas: 3, puntos: 0, corridos: 0, inmune: 0, fin: false, modo: 'libre', demo: 'log', demoV: 6, buffer: 0, poder: 'pipo', planea: 0, doble: false, enAire: 0, vuelta: 0 };
  let cosas = [], sig = 0, ultimo = '', t = 0, suelo = 'Run';
  const pon = (tipo, carril, z, y = 0) => cosas.push({ tipo, carril, z, y, r: Math.random() * 6 });

  function fila(z) {
    const dif = Math.min(1, e.corridos / 500), l = [-1, 0, 1].sort(() => Math.random() - .5);
    let clave, puestos;
    do {
      const cuantos = Math.random() < .3 + dif * .5 ? 2 : 1;
      puestos = l.slice(0, cuantos).map(c => [['log', 'puddle', 'rock'][Math.floor(Math.random() * 3)], c]);
      clave = puestos.join();
    } while (clave === ultimo);
    ultimo = clave; puestos.forEach(([o, c]) => pon(o, c, z));
    // Las estrellas marcan un camino posible: el carril libre, o el arco de un salto.
    const bajo = puestos.find(p => p[0] !== 'rock');
    if (bajo && Math.random() < .45) for (let i = -2; i <= 2; i++) pon('star', bajo[1], z + i * 1.05, 1.75 - Math.abs(i) * .28);
    else for (let i = -2; i <= 2; i++) pon('star', l[2], z + i * 1.25, .72);
  }
  const api = {
    e,
    cosas: () => cosas,
    empezar() {
      Object.assign(e, { vel: V0, x: 0, y: 0, vy: 0, carril: 0, aire: false, vidas: 3, puntos: 0, corridos: 0, inmune: 0, fin: false, modo: 'juego', buffer: 0 });
      cosas = []; ultimo = ''; for (let i = 0; i < 5; i++) pon('star', 0, e.dist + 9 + i * 1.3, .72); sig = e.dist + 24; mundo.animar('Run', .2, 1.1);
    },
    demostrar(tipo, v = 6) { e.modo = 'demo'; e.demo = tipo; e.demoV = v; cosas = []; sig = e.dist + Math.max(11, v * 1.6); },
    soltar() { e.modo = 'libre'; cosas = []; e.carril = 0; e.fin = false; e.inmune = 0; },
    // Muestra la habilidad de quien está elegido, parado en el lugar.
    lucirse() {
      if (e.poder === 'pipo') { cosas = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; cosas.push({ tipo: 'star', carril: Math.cos(a) * .62, z: e.dist + .3, y: 1.15 + Math.sin(a) * .85, r: 0, espera: .5 + i * .13 }); } return; }
      api.saltar(); if (e.poder === 'argon') setTimeout(() => api.saltar(), 210);
    },
    mover(d) { if (e.fin) return; const c = Math.max(-1, Math.min(1, e.carril + d)); if (c !== e.carril) { e.carril = c; avisar('carril'); } },
    saltar() {
      if (e.fin) return;
      if (e.aire && e.poder === 'argon' && !e.doble && e.enAire > .12) { // nunca pasa de TECHO: la roca sigue sin poder saltarse
        e.doble = true; e.vuelta = .42; e.vy = Math.min(SALTO * .72, Math.sqrt(Math.max(0, 2 * GRAVEDAD * (TECHO - e.y)))); mundo.animar('Jump', .06, 1.4); avisar('salto'); mundo.chispas(e.x, e.y + .3, 0, 16, ['FFE27A', '9BE0FF', 'FFFFFF'], 2.2, .6, 1.2); return;
      }
      if (e.aire) { e.buffer = .12; return; }
      e.aire = true; e.doble = false; e.enAire = 0; e.planea = e.poder === 'dragoncito' ? .8 : 0; e.vy = SALTO; mundo.animar('Jump', .06, 1.4); avisar('salto'); mundo.chispas(e.x, .05, .1, 8, ['FFF3DC', 'E8C9A0'], 1.2, .45, 1.6);
    },
    paso(dt, velLibre) {
      t += dt;
      if (e.modo === 'juego' && !e.fin) { const meta = Math.min(VMAX, V0 + e.corridos * .0065); e.vel += (meta - e.vel) * Math.min(1, dt * 1.6); e.corridos += e.vel * dt; }
      else e.vel += ((e.fin ? 0 : e.modo === 'demo' ? e.demoV : velLibre) - e.vel) * Math.min(1, dt * (e.fin ? 5 : 3));
      e.dist += e.vel * dt; e.inmune = Math.max(0, e.inmune - dt); e.buffer = Math.max(0, e.buffer - dt);
      // Movimiento de Pipo
      const paso = CARRIL / .2 * dt, dx = e.carril * CARRIL - e.x; e.x += Math.abs(dx) < paso ? dx : Math.sign(dx) * paso;
      if (e.aire) {
        e.enAire += dt; const planea = e.vy <= 0 && e.planea > 0; if (planea) { e.planea -= dt; if (Math.random() < dt * 26) mundo.chispas(e.x, e.y + .25, .15, 1, ['FF9F45', 'FFD94F', 'FF5E6C'], .7, .6, 1.3); }
        e.vy -= GRAVEDAD * dt * (planea ? .42 : 1); if (planea) e.vy = Math.max(e.vy, -2.2); e.y += e.vy * dt; if (e.vy < 1 && mundo.actual() === mundo.clips.Jump) mundo.animar('Fall', .1);
        if (e.y <= 0) { e.y = 0; e.aire = false; mundo.chispas(e.x, .05, 0, 6, ['FFF3DC', 'E8C9A0'], 1.1, .4, 1.5); avisar('piso'); if (e.vel > 2) mundo.animar('Run', .1, 1.1); if (e.buffer) { e.buffer = 0; api.saltar(); } }
      }
      const p = mundo.pipo; p.position.set(e.x, e.y, 0); e.vuelta = Math.max(0, e.vuelta - dt); { const g = e.vuelta ? 1 - e.vuelta / .42 : 0, a = g * g * (3 - 2 * g) * Math.PI * 2; p.rotation.x = -a; if (g) { p.position.y += .55 * (1 - Math.cos(a)); p.position.z = Math.sin(a) * .55; } } // gira sobre la panza, no sobre los pies
      p.visible = e.fin || !e.inmune || Math.sin(t * 32) > -.4;
      // Qué viene adelante
      if (e.modo === 'juego' && !e.fin) while (sig < e.dist + 95) { fila(sig); sig += Math.max(10, Math.min(VMAX, V0 + (sig - e.dist + e.corridos) * .0065) * (1.75 - Math.min(.45, e.corridos / 1100))); }
      if (e.modo === 'demo') {
        while (sig < e.dist + 60 + e.demoV * 3) {
          const q = e.demo === 'mezcla' ? ['log', 'puddle', 'rock'][Math.floor(Math.random() * 3)] : e.demo, sep = 1.1 + e.demoV * .02; pon(q, 0, sig);
          for (let i = -1; i <= 1; i++) q === 'rock' ? pon('star', 1, sig + i * 1.2, .72) : pon('star', 0, sig + i * sep, 1.72 - Math.abs(i) * .22);
          sig += Math.max(13, e.demoV * 1.75);
        }
        // Pipo resuelve solo: salta o esquiva a tiempo según lo rápido que va.
        const o = cosas.find(c => c.tipo !== 'star' && c.z > e.dist - 1.1), d = o ? o.z - e.dist : 99;
        if (o && o.tipo === 'rock') e.carril = d < e.vel * .76 ? 1 : 0; else { e.carril = 0; if (!e.aire && d > 0 && d < e.vel * .325) api.saltar(); }
      }
      // Choques y estrellas
      cosas = cosas.filter(c => c.z > e.dist - 12);
      for (const c of cosas) {
        const d = c.z - e.dist, lado = Math.abs(c.carril * CARRIL - e.x);
        if (c.tipo === 'star') {
          if (c.espera > 0) c.espera -= dt;
          else if (e.poder === 'pipo' && !c.no && e.modo !== 'demo') { // imán: las que están cerca se le acercan
            const fx = e.x - c.carril * CARRIL, fz = -d, fy = e.y + .65 - c.y, l = Math.hypot(fx, fz, fy); if (l < 2.6 && l > .05) { const k = Math.min(1, 9.5 * dt / l); c.carril += fx * k / CARRIL; c.z += fz * k; c.y += fy * k; }
          }
          if (!c.no && Math.abs(d) < .6 && lado < .85 && Math.abs(e.y + .65 - c.y) < .95) { c.no = true; e.puntos++; avisar('estrella'); mundo.chispas(e.x, c.y, -.2, 9, ['FFE27A', 'FFC935', 'FFFFFF'], 2.2, .5); }
        }
        else if (e.modo === 'juego' && !e.fin && !e.inmune && Math.abs(d) < MEDIO[c.tipo] && lado < .95 && e.y < ALTO[c.tipo]) {
          e.vidas--; e.inmune = 1.7; e.vel = 3; e.y = 0; e.aire = false; avisar('choque');
          mundo.chispas(e.x, .3, -.3, 16, c.tipo === 'puddle' ? ['BDF1FF', '45B0E8', 'FFFFFF'] : ['FFF3DC', 'FFE27A', 'FFB7D0'], 2.6, .7, 1.5);
          if (e.vidas < 1) { e.fin = true; mundo.animar('Stumble', .1); setTimeout(() => { cosas = cosas.filter(o => o.z > e.dist + 1.5); avisar('fin'); }, 1500); }
        }
      }
      const n = { log: 0, puddle: 0, rock: 0, star: 0 };
      for (const c of cosas) {
        if (c.no) continue; const m = c.tipo === 'star' ? estrellas : mallas[c.tipo]; if (n[c.tipo] >= m.instanceMatrix.count) continue;
        const s = c.tipo === 'star'; m.setMatrixAt(n[c.tipo]++, mundo.matriz(c.carril * CARRIL, s ? c.y + Math.sin(t * 3 + c.z) * .05 : 0, -(c.z - e.dist), s ? Math.sin(t * 2 + c.z * .4) * .5 : 0, s ? 1.05 : 1));
      }
      for (const k in mallas) { mallas[k].count = n[k]; mallas[k].instanceMatrix.needsUpdate = true; } estrellas.count = n.star; estrellas.instanceMatrix.needsUpdate = true;
    },
  };
  return api;
}
