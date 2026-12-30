// La máquina: enseña la portada, mete la partida, lleva el marcador, pide las
// iniciales y guarda los cinco mejores. Los juegos solo saben jugar.

import { AN, AL, COLOR, Chispas, cifras, crearLapiz, limita } from './pantalla.js';
import { sonar, motorCoche } from './sonido.js';
import { estado, records, mejor, entra, apuntar } from './guardado.js';

const ABC = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';

// El nombre del juego, tan grande como quepa y en las líneas que haga falta
export function rotulo(p, nombre, y, color, t = 0) {
  const lineas = nombre.length < 9 ? [nombre] : nombre.split(' ').reduce((v, w) => { if (v.length && (v.at(-1) + w).length < 9) v[v.length - 1] += ` ${w}`; else v.push(w); return v; }, []);
  for (const l of lineas) {
    const e = Math.min(5, Math.floor(206 / (l.length * 6)));
    for (const [dx, dy] of [[-e, 0], [e, 0], [0, -e], [0, e], [e, e * 2]]) p.texto(l, AN / 2 + dx, y + dy, 'k', { centro: true, escala: e });
    p.texto(l, AN / 2 + e / 2, y + e, color, { centro: true, escala: e });
    p.texto(l, AN / 2, y, 'w', { centro: true, escala: e, degradado: ['w', 'W', 'y'] });
    const b = Math.floor(((t * 0.35) % 1.6) * l.length); // un brillo que recorre las letras
    if (t && b < l.length) p.texto(l[b], AN / 2 - p.ancho(l, e) / 2 + b * 6 * e, y, 'w', { escala: e });
    y += e * 10 + 2;
  }
  return y;
}

export function pintarPortada(p, juego, t) {
  juego.portada(p, t);
  rotulo(p, juego.nombre, 24, juego.color, t);
}

export function crearMaquina(juego, { calma = false } = {}) {
  const p = crearLapiz();
  const M = { juego, lienzo: p.lienzo, modo: 'titulo', puntos: 0, sacude: 0, t: 0 };
  let partida = null, k = null, cola = [], letreros = [], tFin = 0, puesto = -1, letra = 0, inicial = [], traga = false, record = 0, batido = false;

  const pasa = (modo) => { M.modo = modo; M.t = 0; traga = true; motorCoche(0); };

  function nueva() {
    cola = []; letreros = []; M.puntos = 0; tFin = 0; puesto = -1; batido = false; record = mejor(juego.id);
    k = {
      chispas: new Chispas(), sonar, motorCoche, anillos: [],
      suma(n) { if (tFin) return; M.puntos += n; if (!batido && record && M.puntos > record) { batido = true; k.letrero(AN / 2, 40, '¡Récord!', 'y', 2); sonar.record(); } },
      letrero(x, y, texto, color = 'w', escala = 1) { letreros.push({ x: limita(x, p.ancho(texto, escala) / 2 + 3, AN - p.ancho(texto, escala) / 2 - 3), y, texto, color, escala, t: 0 }); },
      luego(s, f) { cola.push({ s, f }); },
      tiembla(n) { if (!calma) M.sacude = Math.max(M.sacude, n); },
      fin(espera = 1.2) { if (!tFin) tFin = espera; },
    };
    partida = juego.crear(k); M.partida = partida; M.k = k;
    pasa('juego'); sonar.empieza();
  }

  function acaba() {
    M.puntos = Math.floor(M.puntos);
    if (entra(juego.id, M.puntos)) { inicial = [...estado.letras].map((c) => ABC.indexOf(c)); letra = 0; pasa('letras'); sonar.record(); } else { pasa('tabla'); sonar.fin(); }
  }
  const firma = () => { estado.letras = inicial.map((i) => ABC[i]).join(''); puesto = apuntar(juego.id, estado.letras, M.puntos); pasa('tabla'); sonar.nivel(); };

  function escribe(m) {
    const gira = (i, d) => { inicial[i] = (inicial[i] + d + ABC.length) % ABC.length; sonar.letra(); };
    if (m.toca.arr) gira(letra, 1); if (m.toca.aba) gira(letra, -1);
    if (m.toca.der && letra < 2) { letra += 1; sonar.paso(); } if (m.toca.izq && letra) { letra -= 1; sonar.paso(); }
    if (m.letra && ABC.includes(m.letra)) { inicial[letra] = ABC.indexOf(m.letra); sonar.letra(); if (letra < 2) letra += 1; else M.escrita = true; }
    if (m.ap) { if (letra < 2) { letra += 1; sonar.letra(); } else firma(); return; }
    if (m.raton.pulsa) {
      const { x, y } = m.raton;
      if (y > 222) { firma(); return; }
      if (y > 110 && y < 216) { letra = limita(Math.floor((x - 25) / 58), 0, 2); gira(letra, y < 163 ? 1 : -1); }
    }
  }

  M.pausa = () => { if (M.modo === 'juego') { pasa('pausa'); sonar.menu(); } else if (M.modo === 'pausa') { pasa('juego'); sonar.menu(); } };
  // Al irse a medias también cuenta lo conseguido
  M.salir = () => { motorCoche(0); if ((M.modo === 'juego' || M.modo === 'pausa' || M.modo === 'letras') && entra(juego.id, Math.floor(M.puntos))) apuntar(juego.id, estado.letras, Math.floor(M.puntos)); M.modo = 'fuera'; };

  M.avanzar = (dt, m) => {
    M.t += dt; M.sacude *= Math.exp(-dt * 7); if (M.sacude < 0.2) M.sacude = 0;
    if (traga) { // la pulsación que cambió de pantalla no vale para la siguiente
      const r = m.raton; if (!r.abajo) { if (!r.suelta) traga = false; }
      m = { ...m, ap: false, bp: false, a: false, raton: { ...r, pulsa: false, suelta: false, abajo: false, mueve: r.mueve && !r.abajo } };
      if (M.t > 0.15 && !r.abajo) traga = false;
    }
    if (M.modo === 'titulo') { if (M.t > 0.2 && (m.ap || m.raton.pulsa)) nueva(); return; }
    if (M.modo === 'pausa') { if (m.ap || m.raton.pulsa) M.pausa(); return; }
    if (M.modo === 'tabla') { if (M.t > 0.6 && (m.ap || m.raton.pulsa)) nueva(); return; }
    if (M.modo === 'letras') { if (M.t > 0.3) escribe(m); k?.chispas.avanzar(dt); if (!calma && Math.random() < dt * 5) k.chispas.suelta(20 + Math.random() * 184, 20 + Math.random() * 60, { n: 14, v: 60, g: 50, colores: 'yrcpl', t: 2, vida: 1 }); return; }
    if (M.modo !== 'juego') return;
    for (const c of cola) c.s -= dt;
    const ya = cola.filter((c) => c.s <= 0); cola = cola.filter((c) => c.s > 0); ya.forEach((c) => c.f());
    partida.avanzar(dt, m);
    k.chispas.avanzar(dt);
    letreros = letreros.filter((l) => (l.t += dt) < 1.1);
    if (tFin && (tFin -= dt) <= 0) { tFin = 0; acaba(); }
  };

  const velo = (a = 0.72) => { p.c.globalAlpha = a; p.caja(0, 0, AN, AL, 'k'); p.c.globalAlpha = 1; };
  const invita = (texto, y) => { if (calma || (M.t * 1.2) % 1 < 0.72) p.texto(texto, AN / 2, y, 'w', { centro: true, sombra: 'k' }); };

  M.pintar = (t) => {
    if (M.modo === 'titulo') {
      pintarPortada(p, juego, t);
      p.c.globalAlpha = 0.86; p.caja(0, 204, AN, 84, 'k'); p.c.globalAlpha = 1; p.caja(0, 204, AN, 1, juego.color);
      invita(M.tactil ? 'Toca para empezar' : 'Pulsa espacio para empezar', 214);
      instrucciones(juego, M.tactil).forEach((l, i) => { for (const [j, q] of parte(l, 35).entries()) p.texto(q, AN / 2, 232 + i * 20 + j * 9, i ? 'g' : 'W', { centro: true }); });
      return;
    }
    if (M.modo === 'tabla') {
      p.limpia('n'); for (let i = 0; i < 40; i++) p.punto((i * 53) % AN, (i * 37 + t * (4 + (i % 4) * 5)) % AL, i % 3 ? 'B' : 'b');
      p.texto('Fin de la partida', AN / 2, 30, 'w', { centro: true }); p.texto(M.puntos, AN / 2, 46, 'y', { centro: true, escala: 3, sombra: 'R' });
      p.texto('Los mejores', AN / 2, 92, juego.color, { centro: true });
      const lista = records(juego.id); if (!lista.length) p.texto('Aún no hay nadie aquí', AN / 2, 130, 'g', { centro: true });
      lista.forEach((r, i) => { const y = 112 + i * 21, c = i === puesto ? 'y' : 'w'; if (i === puesto) p.caja(22, y - 4, 180, 21, 'B'); p.texto(i + 1, 30, y, 'g', { escala: 2 }); p.texto(r.n, 56, y, c, { escala: 2 }); p.texto(r.p, 194, y, c, { escala: 2, derecha: true }); });
      invita(M.tactil ? 'Toca para jugar otra' : 'Espacio para jugar otra', 240); return;
    }
    if (M.modo === 'letras') {
      p.limpia('n'); k.chispas.pintar(p); p.texto('¡Entras en la lista!', AN / 2, 34, 'w', { centro: true, sombra: 'k' }); p.texto(M.puntos, AN / 2, 52, 'y', { centro: true, escala: 3, sombra: 'R' }); p.texto('Pon tus iniciales', AN / 2, 92, 'c', { centro: true });
      inicial.forEach((n, i) => { const x = 54 + i * 58, on = i === letra; p.caja(x - 23, 138, 46, 50, on ? 'B' : 'k'); p.marco(x - 23, 138, 46, 50, on ? 'y' : 'G', 2); p.texto(ABC[n], x + 2, 146, on ? 'y' : 'w', { centro: true, escala: 5 }); p.texto('↑', x + 1, 118, on ? 'w' : 'g', { centro: true, escala: 2 }); p.texto('↓', x + 1, 195, on ? 'w' : 'g', { centro: true, escala: 2 }); });
      p.caja(62, 228, 100, 26, 'R'); p.caja(62, 226, 100, 25, 'r'); p.texto('Listo', AN / 2 + 1, 232, 'w', { centro: true, escala: 2 }); return;
    }
    if (!partida) return;
    partida.pintar(p, t);
    k.chispas.pintar(p);
    for (const l of letreros) { const s = l.t < 0.12 ? 0.6 + l.t * 4 : 1, e = l.escala > 1 && l.t < 0.12 ? Math.max(1, Math.round(l.escala * s * 2) / 2) : l.escala, y = l.y - Math.min(1, l.t * 1.6) * 16; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) p.texto(l.texto, l.x + a * Math.max(1, e / 2), y + b * Math.max(1, e / 2), 'k', { centro: true, escala: e }); p.texto(l.texto, l.x, y, l.color, { centro: true, escala: e }); }
    p.caja(0, 0, AN, 14, 'k'); p.texto(cifras(M.puntos), 8, 4, 'w'); p.texto('Récord', 128, 4, 'g'); p.texto(cifras(Math.max(record, M.puntos)), AN - 8, 4, batido ? 'y' : 'W', { derecha: true });
    if (M.modo === 'pausa') { velo(); p.texto('En pausa', AN / 2, 124, 'w', { centro: true, escala: 3 }); invita(M.tactil ? 'Toca para seguir' : 'Espacio para seguir', 160); }
  };
  return M;
}

// Las teclas o los botones de color, según con qué se juegue
export const instrucciones = (j, tactil) => ((tactil && j.ayudaTactil) || j.ayuda).map((l) => l.replace(/^\{A\}|(\. )\{A\}/, tactil ? '$1El rojo' : '$1Espacio').replace(/^\{B\}|(\. )\{B\}/, tactil ? '$1El amarillo' : '$1X'));

function parte(texto, n) {
  if (texto.length <= n) return [texto];
  const medio = Math.ceil(texto.length / 2), a = texto.lastIndexOf(' ', medio), b = texto.indexOf(' ', medio);
  const i = b < 0 || medio - a <= b - medio ? a : b; return [texto.slice(0, i), texto.slice(i + 1)];
}
