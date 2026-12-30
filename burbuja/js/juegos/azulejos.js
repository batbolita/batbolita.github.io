// Azulejos: caen piezas de tres, cuatro y cinco baldosas. Completa filas.

import { AN, AL, trazado, entero, azar } from '../pantalla.js';

const L = 14, COLS = 9, FILAS = 18, X0 = 10, Y0 = 22;
// Dibujos de baldosa hidráulica, uno por pieza
const baldosa = (a, b, f) => trazado(L, L, (x, y) => (x === L - 1 || y === L - 1 ? '#5b5348' : f(Math.abs(x - 6), Math.abs(y - 6), x, y) ? a : b));
const LOZA = [
  baldosa('b', 'w', (x, y) => x + y < 3 || (x + y > 6 && x + y < 9)),
  baldosa('t', 'W', (x, y) => Math.hypot(x - 6, y - 6) < 4.5 || x + y < 2),
  baldosa('r', 'W', (x, y) => (x < 2 && y < 5) || (y < 2 && x < 5) || (x > 4 && y > 4)),
  baldosa('Y', 'w', (x, y) => Math.abs(x - y) < 1 || (x === 0) || (y === 0)),
  baldosa('L', 'W', (x, y) => Math.hypot(x, y) > 5.2 || Math.hypot(x, y) < 2),
  baldosa('V', 'p', (x, y) => (x + y) % 4 === 0 || x + y < 2),
  baldosa('O', 'y', (x, y) => Math.max(x, y) === 5 || Math.max(x, y) < 2 || (x === y)),
];
const PIEZAS = [[[-1, 0], [0, 0], [1, 0]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[-1, 0], [0, 0], [1, 0], [0, 1]], [[-1, 0], [0, 0], [1, 0], [1, 1]], [[-1, 0], [0, 0], [1, 0], [-1, 1]], [[-1, 0], [0, 0], [1, 0], [-1, 1], [1, 1]]];

export default {
  id: 'azulejos', nombre: 'Azulejos', lema: 'Que no quede ni un hueco', color: 't', mando: 'cruz', gesto: 'paso', emblema: LOZA[0],
  ayuda: ['Completa filas de nueve baldosas.', '{A} gira. {B} la suelta de golpe.'],
  botones: ['Gira', 'Suelta'],
  crear(k) {
    const e = { pared: Array.from({ length: FILAS }, () => Array(COLS).fill(-1)), pieza: null, sigue: [], filas: 0, nivel: 1, cae: 0, rep: 0, rompe: null, posa: 0 };
    let bolsa = [];
    const saca = () => { if (!bolsa.length) bolsa = [0, 1, 2, 3, 4, 5, ...(e.nivel > 2 ? [6] : [])].sort(() => Math.random() - 0.5); return bolsa.pop(); };
    const cabe = (c, x, y) => c.every(([a, b]) => x + a >= 0 && x + a < COLS && y + b < FILAS && (y + b < 0 || e.pared[y + b][x + a] < 0));
    const otra = () => {
      while (e.sigue.length < 3) e.sigue.push(saca());
      const q = e.sigue.shift();
      e.pieza = { q, c: PIEZAS[q].map((v) => [...v]), x: 4, y: 0 }; e.posa = 0; e.cae = 0;
      if (!cabe(e.pieza.c, 4, 0)) { e.pared.forEach((f, y) => f.forEach((v, x) => { if (v >= 0) k.luego((FILAS - y) * 0.05, () => { romper(x, y, v, 3); e.pared[y][x] = -1; }); })); e.pieza = null; e.acaba = true; k.fin(1.4); }
    };
    const romper = (x, y, v, n = 6) => k.chispas.suelta(X0 + x * L + 7, Y0 + y * L + 7, { n, v: 100, g: 280, colores: ['w', 'W', ['b', 't', 'r', 'Y', 'L', 'V', 'O'][v]], t: 3, vida: 0.8 });
    otra();
    const fijar = () => {
      const p = e.pieza;
      for (const [a, b] of p.c) if (p.y + b >= 0) e.pared[p.y + b][p.x + a] = p.q;
      k.sonar.baldosa(); e.pieza = null;
      const llenas = e.pared.map((f, y) => (f.every((v) => v >= 0) ? y : -1)).filter((y) => y >= 0);
      if (llenas.length) {
        e.rompe = { filas: llenas, t: 0 };
        const n = [0, 100, 300, 600, 1000][llenas.length] * e.nivel;
        k.suma(n); k.letrero(X0 + 63, Y0 + llenas[0] * L, `+${n}`, 'y', llenas.length > 1 ? 2 : 1); k.sonar.linea(llenas.length); if (llenas.length > 2) k.tiembla(4);
      } else otra();
    };
    const gira = (s) => { const p = e.pieza; if (p.q === 2) return; const c = p.c.map(([a, b]) => (s > 0 ? [-b, a] : [b, -a])); for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, -1], [2, 0], [-2, 0]]) if (cabe(c, p.x + dx, p.y + dy)) { p.c = c; p.x += dx; p.y += dy; e.posa = 0; k.sonar.menu(); return; } };
    const fondo = () => { let y = e.pieza.y; while (cabe(e.pieza.c, e.pieza.x, y + 1)) y += 1; return y; };
    return {
      e,
      avanzar(dt, m) {
        if (e.acaba) return;
        if (e.rompe) {
          const r = e.rompe, antes = r.t; r.t += dt;
          for (let x = 0; x < COLS; x++) if (antes < x * 0.03 && r.t >= x * 0.03) for (const y of r.filas) { romper(x, y, e.pared[y][x]); e.pared[y][x] = -1; }
          if (r.t > 0.4) { for (const y of r.filas) { e.pared.splice(y, 1); e.pared.unshift(Array(COLS).fill(-1)); } e.filas += r.filas.length; const n = 1 + Math.floor(e.filas / 8); if (n > e.nivel) { e.nivel = n; k.sonar.nivel(); k.letrero(X0 + 63, 120, `Nivel ${n}`, 'c', 2); } e.rompe = null; otra(); }
          return;
        }
        const p = e.pieza;
        if (m.toca.arr || m.ap) gira(1);
        if (m.bp) { const y = fondo(); k.suma((y - p.y) * 2); for (let i = p.y; i < y; i++) for (const [a] of p.c) if (Math.random() < 0.4) k.chispas.suelta(X0 + (p.x + a) * L + azar(0, 13), Y0 + i * L, { n: 1, v: 4, g: 0, vida: 0.3, colores: 'wc' }); p.y = y; k.tiembla(2); fijar(); return; }
        const lado = m.toca.izq ? -1 : m.toca.der ? 1 : 0;
        if (lado) { e.rep = 0.19; if (cabe(p.c, p.x + lado, p.y)) { p.x += lado; e.posa = 0; k.sonar.paso(); } } else if (m.x) { e.rep -= dt; if (e.rep < 0) { e.rep = 0.045; if (cabe(p.c, p.x + m.x, p.y)) { p.x += m.x; e.posa = 0; } } }
        e.cae += dt * (m.y > 0 ? 22 : 1.1 + e.nivel * 0.55);
        while (e.cae > 1) { e.cae -= 1; if (cabe(p.c, p.x, p.y + 1)) { p.y += 1; if (m.y > 0) k.suma(1); } else e.cae = 0; }
        if (!cabe(p.c, p.x, p.y + 1)) { e.posa += dt; if (e.posa > 0.42 || m.y > 0 && e.posa > 0.12) fijar(); } else e.posa = 0;
      },
      pintar(p, t) {
        p.limpia('#2a3f38');
        for (let y = 14; y < AL; y += 12) for (let x = 0; x < AN; x += 12) p.caja(x, y, 11, 11, (x + y) % 24 ? '#314a42' : '#2d443c');
        p.marco(X0 - 4, Y0 - 4, COLS * L + 8, FILAS * L + 8, 'M', 4); p.marco(X0 - 2, Y0 - 2, COLS * L + 4, FILAS * L + 4, 'O', 1);
        p.caja(X0, Y0, COLS * L, FILAS * L, '#8c8272');
        for (let y = 0; y < FILAS; y++) for (let x = 0; x < COLS; x++) { const v = e.pared[y][x]; if (v >= 0) p.dibuja(LOZA[v], X0 + x * L, Y0 + y * L); else { p.caja(X0 + x * L, Y0 + y * L, L - 1, L - 1, '#7d7465'); if ((x * 5 + y * 3) % 4 === 0) p.caja(X0 + x * L + 3, Y0 + y * L + 6, 5, 1, '#736a5c'); } }
        if (e.pieza) { const g = fondo(); for (const [a, b] of e.pieza.c) if (g + b >= 0) p.marco(X0 + (e.pieza.x + a) * L, Y0 + (g + b) * L, L - 1, L - 1, 'W'); for (const [a, b] of e.pieza.c) if (e.pieza.y + b >= 0) p.dibuja(LOZA[e.pieza.q], X0 + (e.pieza.x + a) * L, Y0 + (e.pieza.y + b) * L); }
        const x = 146;
        p.texto('Siguen', x, 24, 'W');
        e.sigue.forEach((q, i) => { p.caja(x, 36 + i * 46, 66, 42, 'M'); p.marco(x, 36 + i * 46, 66, 42, 'O'); const c = PIEZAS[q], w = Math.max(...c.map((v) => v[0])) + Math.min(...c.map((v) => v[0])), h = Math.max(...c.map((v) => v[1])); for (const [a, b] of c) p.dibuja(LOZA[q], x + 26 + (a - w / 2) * L, 50 + i * 46 + (b - h / 2) * L); });
        p.texto('Nivel', x, 186, 'W'); p.texto(e.nivel, x, 197, 'y', { escala: 2 }); p.texto('Filas', x, 222, 'W'); p.texto(e.filas, x, 233, 'y', { escala: 2 });
      },
    };
  },
  portada(p, t) {
    for (let y = 0; y < 21; y++) for (let x = 0; x < 16; x++) p.dibuja(LOZA[(x * 3 + y * 5 + Math.floor((x + y) / 4)) % 7], x * L, y * L - 4);
    p.c.globalAlpha = 0.5; p.caja(0, 0, AN, AL, 'k'); p.c.globalAlpha = 1;
    for (let i = 0; i < 7; i++) { const y = ((t * (26 + i * 5) + i * 60) % 340) - 40; for (const [a, b] of PIEZAS[i]) p.dibuja(LOZA[i], 20 + ((i * 67) % 176) + a * L, 0 + y + b * L); }
  },
};
