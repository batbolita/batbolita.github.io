// Las explosiones de Burbujas. Cada bola lleva algo dentro y al romperse suelta
// justo eso: agua, hojas, sol, pétalos, luna o hielo. Aquí se calcula dónde está
// cada trozo; dibujarlos es cosa de juego-pintor.js.

import { TIPO } from './juego-pintor.js';
import { sonar } from './sonido.js';

const { random, sin, cos, PI, min, max, hypot, atan2 } = Math;
const entre = (a, b) => a + random() * (b - a);
const suave = (x) => { const t = min(1, max(0, x)); return t * t * (3 - 2 * t); };
const HINCHA = 0.07, ROMPE = 0.13; // segundos: primero se tensa y luego se abre

// Primera casilla de cada trozo en img/juego.webp
const HOJA = 8, PETALO = 24, HIELO = 40, AMATISTA = 48;

const LUZ = [[0.20, 0.62, 1.0], [0.45, 1.0, 0.18], [1.0, 0.58, 0.12], [1.0, 0.36, 0.62], [0.60, 0.34, 1.0], [0.72, 0.92, 1.0]];

export function crearExplosiones() {
  let trozos = [], roturas = [], luces = [], ondas = [], pegadas = [];
  let cantidad = 1, quieto = false, relleno = false;

  const cuantos = (n) => Math.max(1, Math.round(n * cantidad));

  // Un trozo suelto. g: gravedad. roza: freno del agua. mece: vaivén al caer.
  function suelta(tipo, x, y, ang, v, o) {
    if (trozos.length > 1100) return;
    trozos.push({ tipo, x, y, vx: cos(ang) * v, vy: sin(ang) * v, t: 0, vida: 1, r: 3, g: 0, roza: 0, giro: 0, gira: 0, mece: 0, fase: random() * 6.28, crece: 0, alfa: 1, ...o });
  }

  function luz(color, x, y, pico, dura, alcance) {
    if (relleno) return;
    // Dos golpes juntos hacen una luz mayor, no dos destellos
    const cerca = luces.find((l) => l.color === LUZ[color] && l.t < 0.25 && hypot(l.x - x, l.y - y) < 90);
    if (cerca) { cerca.x += (x - cerca.x) * 0.4; cerca.y += (y - cerca.y) * 0.4; cerca.t = min(cerca.t, 0.07); cerca.pico = min(1.7, cerca.pico + pico * 0.15); return; }
    luces.push({ x, y, color: LUZ[color], t: 0, pico, dura, alcance });
    if (luces.length > 6) luces.shift();
  }

  function onda(x, y, fuerza) {
    ondas.push({ x, y, t: 0, empuje: fuerza });
    if (ondas.length > 6) ondas.shift();
  }

  // Lo mismo para todas: la película se recoge en gotitas
  function pared(x, y, r, color) {
    for (let i = cuantos(12); i--;) {
      const a = random() * PI * 2;
      suelta(TIPO.gota, x + cos(a) * r, y + sin(a) * r, a + entre(-0.4, 0.4), entre(50, 170), { r: entre(0.7, 1.9), roza: 4, g: 60, vida: entre(0.3, 0.6), color: LUZ[color] });
    }
  }

  const DENTRO = [
    // Agua: una corona de salpicaduras y alguna gota que se queda en el cristal
    (x, y, r, k) => {
      const n = cuantos(24 * k);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * PI * 2 + entre(-0.15, 0.15);
        const v = i % 2 ? entre(190, 320) : entre(90, 190);
        suelta(TIPO.gota, x + cos(a) * r * 0.4, y + sin(a) * r * 0.4, a, v, { r: i % 2 ? entre(1.8, 3.4) : entre(3.6, 7.6), g: 640, roza: 1.1, vida: entre(0.55, 1.0), estira: 1, vy0: -90, color: [0.45, 0.85, 1] });
      }
      suelta(TIPO.aro, x, y, 0, 0, { r: r * 0.5, crece: r * 3.2 * k, vida: 0.42, a: 0.05, alfa: 0.42, color: [0.7, 0.95, 1] });
      if (pegadas.length < 9 && random() < 0.7 * k) pegadas.push({ x: x + entre(-46, 46), y: y + entre(-30, 34), r: entre(3, 6), t: -entre(0.05, 0.2), v: 0, fase: random() * 6 });
      luz(0, x, y, 0.75, 0.5, 95);
    },
    // Hojas: salen de golpe y luego planean, dando la vuelta
    (x, y, r, k) => {
      const n = cuantos(6 * k + 1);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * PI * 2 + entre(-0.4, 0.4);
        suelta(TIPO.trozo, x + cos(a) * 5, y + sin(a) * 5, a, entre(120, 270), { r: entre(12, 21), roza: 3.4, g: 62, vida: entre(1.3, 2.3), casilla: HOJA, vueltas: entre(9, 20) * (random() < 0.5 ? -1 : 1), giro: a, gira: entre(-2.6, 2.6), mece: entre(50, 110) });
      }
      for (let i = cuantos(9 * k); i--;) suelta(TIPO.luz, x, y, random() * 6.28, entre(60, 190), { r: entre(2, 3.6), roza: 3, g: -14, vida: entre(0.6, 1.3), mece: 60, b: 0.8, color: [0.75, 1, 0.25] });
      luz(1, x, y, 0.6, 0.55, 90);
    },
    // Sol: un estallido de rayos y brasas que suben
    (x, y, r, k) => {
      if (!relleno) suelta(TIPO.rayos, x, y, 0, 0, { r: r * 1.0, crece: r * 2.7 * (0.5 + 0.5 * k), vida: 0.6, gira: 0.2, giro: random(), alfa: 0.45 + 0.55 * k, color: [1, 0.70, 0.18] });
      suelta(TIPO.luz, x, y, 0, 0, { r: r * 1.6, crece: r * 1.5, vida: 0.55, alfa: relleno ? 0.45 : 0.8, b: 0.75, color: [1, 0.45, 0.05] });
      if (!relleno) suelta(TIPO.luz, x, y, 0, 0, { r: r * 1.25, vida: 0.4, alfa: 0.5 + 0.5 * k, b: 0.9, color: [1, 0.80, 0.30] });
      for (let i = cuantos(20 * k); i--;) {
        const fina = i % 3 > 0;
        suelta(fina ? TIPO.luz : TIPO.chispa, x, y, random() * 6.28, entre(60, 270), { r: fina ? entre(2.4, 5) : entre(6, 11), roza: 3.2, g: -95, vida: entre(0.6, 1.5), mece: entre(40, 130), b: 0.85, color: random() < 0.5 ? [1, 0.55, 0.08] : [1, 0.85, 0.35], enfria: 1 });
      }
      luz(2, x, y, 0.8, 0.75, 115);
    },
    // Flor: primero se abre entera, luego los pétalos se sueltan
    (x, y, r, k) => {
      const g0 = random() * 6.28, n = k > 0.7 ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const a = g0 + (i / n) * PI * 2;
        suelta(TIPO.trozo, x, y, a, 285, { r: 14, roza: 6.6, g: 46, vida: entre(1.4, 2.2), casilla: PETALO, vueltas: entre(7, 13) * (i % 2 ? 1 : -1), giro: a + PI / 2, gira: 0.7, mece: entre(40, 85), espera: 0.22 });
      }
      for (let i = cuantos(3 * k); i--;) suelta(TIPO.trozo, x, y, random() * 6.28, entre(50, 130), { r: entre(6, 9), roza: 2.4, g: 34, vida: entre(1.2, 2), casilla: PETALO, vueltas: entre(8, 16), giro: random() * 6, gira: entre(-3, 3), mece: 80 });
      for (let i = cuantos(12 * k); i--;) suelta(TIPO.luz, x, y, random() * 6.28, entre(40, 150), { r: entre(1.6, 3), roza: 3, g: 16, vida: entre(0.6, 1.2), mece: 40, b: 0.85, color: [1, 0.78, 0.18] });
      luz(3, x, y, 0.65, 0.6, 95);
    },
    // Luna: se encoge, gira sobre sí misma y se abre en un anillo de polvo
    (x, y, r, k) => {
      const n = cuantos(34 * k), g0 = random() * 6.28;
      for (let i = 0; i < n; i++) {
        suelta(i % 3 ? TIPO.luz : TIPO.chispa, x, y, 0, 0, { orbita: { x, y, a: g0 + (i / n) * PI * 2, lejos: entre(0.80, 1.20) * (28 + 34 * k), vuelta: entre(2.4, 3.3) }, r: i % 3 ? entre(3, 6) : entre(8, 13), vida: entre(0.95, 1.5), b: 0.8, color: random() < 0.3 ? [1, 0.90, 0.72] : [0.66, 0.30, 1] });
      }
      for (let i = cuantos(4 * k); i--;) suelta(TIPO.trozo, x, y, random() * 6.28, entre(90, 210), { r: entre(8, 15), roza: 1.8, g: 210, vida: entre(0.8, 1.3), casilla: AMATISTA + Math.floor(random() * 8), giro: random() * 6, gira: entre(-9, 9), espera: 0.12 });
      suelta(TIPO.luz, x, y, 0, 0, { r: r * 2.4, crece: r * 0.8, vida: 0.7, alfa: 0.6, b: 0.6, color: [0.45, 0.12, 0.95] });
      luz(4, x, y, 0.95, 0.75, 105);
    },
    // Hielo: esquirlas que caen girando y un copo de escarcha que crece en el sitio
    (x, y, r, k) => {
      const n = cuantos(9 * k);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * PI * 2 + entre(-0.25, 0.25);
        suelta(TIPO.trozo, x + cos(a) * r * 0.4, y + sin(a) * r * 0.4, a, entre(110, 300), { r: entre(8, 17), roza: 1.0, g: 470, vida: entre(0.7, 1.2), casilla: HIELO + Math.floor(random() * 8), giro: random() * 6, gira: entre(-13, 13), vy0: -70 });
      }
      suelta(TIPO.copo, x, y, 0, 0, { r: r * entre(1.0, 1.55) * (0.7 + 0.3 * k), vida: 0.95, giro: random(), copo: 1, b: random() * 9, alfa: 0.8, color: [0.85, 0.97, 1] });
      for (let i = cuantos(6 * k); i--;) suelta(TIPO.chispa, x + entre(-24, 24), y + entre(-24, 24), 0, 0, { r: entre(5, 10), vida: entre(0.4, 0.9), color: [0.9, 1, 1] });
      suelta(TIPO.luz, x, y, 0, 0, { r: r * 1.6, crece: r * 1.8, vida: 0.7, alfa: 0.3, b: 0.3, color: [0.7, 0.92, 1] });
      luz(5, x, y, 0.7, 0.45, 95);
    },
  ];

  return {
    luces: () => luces.map((l) => ({ ...l, fuerza: l.pico * suave(l.t / 0.07) * (1 - suave((l.t - 0.07) / l.dura)) })),
    ondas: () => ondas.map((o) => ({ x: o.x, y: o.y, radio: 14 + 190 * (1 - (1 - o.t / 0.55) ** 2), fuerza: o.empuje * (1 - o.t / 0.55) })),
    get activas() { return roturas.length; },

    ajustar(calidad, calma) { cantidad = [0.45, 0.75, 1][calidad] ?? 1; quieto = calma; },
    vaciar() { trozos = []; roturas = []; luces = []; ondas = []; pegadas = []; },
    onda(x, y, f) { if (!quieto) onda(x, y, f); },

    // rumbo: ángulo desde el que llega el golpe; por ahí empieza a romperse.
    // peso: 1 la explosión entera, menos para las de relleno.
    reventar(color, x, y, { rumbo = random() * 6.28, espera = 0, peso = 1, r = 20, nota = 0, empuje = 0, alRomper } = {}) {
      roturas.push({ color, x, y, r, rumbo, t: -espera, peso, nota, empuje, alRomper, rota: false });
    },

    // Espuma pequeña: rebotes, roces y la estela del tiro
    espuma(x, y, n, { ang = null, v = 60, r = 2, color = [0.8, 0.95, 1] } = {}) {
      if (quieto) return;
      for (let i = cuantos(n); i--;) suelta(TIPO.gota, x, y, ang === null ? random() * 6.28 : ang + entre(-0.7, 0.7), entre(0.2, 1) * v, { r: entre(0.4, 1) * r, roza: 3, g: -70, vida: entre(0.3, 0.8), mece: 20, color });
    },
    aro(x, y, r, crece) { if (!quieto) suelta(TIPO.aro, x, y, 0, 0, { r, crece, vida: 0.35, a: 0.12, alfa: 0.6, color: [0.85, 1, 1] }); },

    avanzar(dt) {
      for (const b of roturas) {
        b.t += dt;
        if (b.rota || b.t < HINCHA) continue;
        b.rota = true;
        sonar.reventar(b.nota, b.color);
        b.alRomper?.();
        if (quieto) continue;
        pared(b.x, b.y, b.r, b.color);
        // Cuando estallan decenas seguidas van sin fogonazo: nada debe parpadear más de 3 veces por segundo
        relleno = b.peso < 0.4;
        DENTRO[b.color](b.x, b.y, b.r, b.peso);
        if (b.empuje) onda(b.x, b.y, b.empuje);
      }
      roturas = roturas.filter((b) => b.t < HINCHA + ROMPE);

      for (const k of trozos) {
        k.t += dt;
        if (k.vy0) { k.vy += k.vy0; k.vy0 = 0; }
        if (k.orbita) {            // el polvo de luna: hacia dentro, y luego anillo
          const o = k.orbita, s = k.t;
          const d = s < 0.16 ? 26 - 20 * suave(s / 0.16) : 6 + (o.lejos - 6) * (1 - (1 - min(1, (s - 0.16) / 0.8)) ** 3);
          const a = o.a + o.vuelta * (1 - Math.exp(-s * 2.4)) * 1.6;
          k.x = o.x + cos(a) * d; k.y = o.y + sin(a) * d * 0.94 + 16 * s * s;
          continue;
        }
        const freno = Math.exp(-k.roza * dt);
        k.vx *= freno; k.vy = k.vy * freno + (k.espera > k.t ? 0 : k.g * dt);
        const m = k.mece && !(k.espera > k.t) ? sin(k.t * 4.2 + k.fase) * k.mece * suave(k.t * 2.2) : 0;
        k.x += (k.vx + m) * dt;
        k.y += (k.vy - Math.abs(m) * 0.22) * dt;
        k.giro += (k.gira * (k.espera > k.t ? 0 : 1) + m * 0.012) * dt;
      }
      trozos = trozos.filter((k) => k.t < k.vida);
      for (const l of luces) l.t += dt;
      luces = luces.filter((l) => l.t < l.dura + 0.07);
      for (const o of ondas) o.t += dt;
      ondas = ondas.filter((o) => o.t < 0.55);

      for (const g of pegadas) {   // la gota se agarra, pesa y resbala a tirones
        g.t += dt;
        if (g.t < 0.35) continue;
        g.v += (max(0, sin(g.t * 3 + g.fase) + 0.35) * 95 * (g.r / 5) - g.v) * min(1, dt * 5);
        g.y += g.v * dt;
        g.x += sin(g.y * 0.09 + g.fase) * g.v * 0.10 * dt;
        g.r -= g.v * dt * 0.012;
        if (g.v > 20 && random() < dt * 16) suelta(TIPO.gota, g.x + entre(-1, 1), g.y - g.r, 0, 0, { r: g.r * entre(0.16, 0.34), vida: entre(0.7, 1.4), color: [0.4, 0.72, 1] });
      }
      pegadas = pegadas.filter((g) => g.r > 1.4 && g.t < 4);
    },

    // Las bolas que esperan su turno o se están rompiendo
    ponerRoturas(lista) {
      for (const b of roturas) {
        const tensa = suave(b.t / HINCHA), abre = b.t < HINCHA ? 0 : (b.t - HINCHA) / ROMPE;
        if (quieto) { lista.pon(TIPO.bola, b.x, b.y, b.r, { a: b.color, alfa: 1 - max(0, abre) }); continue; }
        const tiembla = b.t < 0 && b.t > -0.12 ? 0.6 : 0;
        lista.pon(TIPO.bola, b.x + entre(-tiembla, tiembla), b.y + entre(-tiembla, tiembla), b.r * (1 + 0.13 * tensa + 0.08 * abre), { a: b.color, b: abre, c: b.rumbo, e: b.peso < 0.4 ? 0 : tensa * 0.7 });
      }
    },

    ponerTrozos(lista) {
      for (const k of trozos) {
        const s = k.t / k.vida;
        const nace = min(1, k.t / 0.05), muere = 1 - suave((s - 0.62) / 0.38);
        const r = max(0.1, k.r + k.crece * (1 - (1 - s) ** 2.4));
        const o = { alfa: k.alfa * nace * muere, giro: k.giro, color: k.color, a: k.a || 0, b: k.b || 0 };
        let w = r;
        if (k.tipo === TIPO.aro || k.tipo === TIPO.rayos || k.tipo === TIPO.luz && k.crece) o.alfa = k.alfa * nace * (1 - suave(s));
        if (k.casilla !== undefined) o.a = k.vueltas ? k.casilla + (((Math.floor(k.t * k.vueltas) % 16) + 16) % 16) : k.casilla;
        if (k.copo) o.a = 1.02 * (1 - (1 - min(1, k.t / 0.32)) ** 3);
        if (k.enfria) o.color = [k.color[0], k.color[1] * (1 - 0.6 * s), k.color[2] * (1 - s)];
        if (k.tipo === TIPO.gota) {
          const v = hypot(k.vx, k.vy), e = k.estira ? min(0.75, v / 520) : min(0.3, v / 600);
          o.giro = atan2(k.vy, k.vx);
          w = r * (1 + e); o.h = r * (1 - e * 0.45);
          if (muere < 1) { w *= muere; o.h *= muere; }
        }
        lista.pon(k.tipo, k.x, k.y, w, o);
      }
      for (const g of pegadas) {
        if (g.t < 0) continue;
        const llega = min(1, g.t / 0.1), e = min(0.45, g.v / 170);
        lista.pon(TIPO.gota, g.x, g.y, g.r * (1.5 - 0.5 * llega) * (1 - e * 0.35), { h: g.r * llega * (1 + e), alfa: llega * min(1, (4 - g.t) * 2), color: [0.35, 0.68, 0.95] });
      }
    },
  };
}
