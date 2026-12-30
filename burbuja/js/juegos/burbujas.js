// Burbujas: lanza una desde abajo, junta tres iguales y revientan.
// Cada una suelta lo que lleva dentro: agua, hojas, sol, pétalos, luna o hielo.

import { AN, AL, trazado, sprite, azar, entero, limita } from '../pantalla.js';

const R = 13, COLS = 8, PASO = 23, X0 = 8, Y0 = 18, FILAS = 9;
const BOCA = { x: AN / 2, y: 262 }, LIMITE = Y0 + FILAS * PASO + 2;
const GAMA = [['w', 'c', 'b', 'B'], ['W', 'l', 'L', 'T'], ['W', 'y', 'o', 'O'], ['w', 'p', 'P', 'R'], ['p', 'v', 'V', 'n'], ['w', 'w', 'g', 'G']];
const DIBUJO = [
  '...w...\n...w...\n..www..\n..www..\n.wwwww.\n.wwwww.\n..www..',
  '.....ww\n...wwww\n..wwwww\n.wwwww.\n.wwww..\nw.ww...\n.......',
  '...w...\n.w...w.\n..www..\nw.www.w\n..www..\n.w...w.\n...w...',
  '..ww...\n.wwwww.\nwwwyww.\nwwyyyww\n.wwyww.\n.wwwww.\n..w.ww.',
  '..www..\n.www...\nwww....\nwww....\nwww....\n.www..w\n..wwww.',
  '...w...\n..www..\n.wwwww.\nwwwwwww\n.wwwww.\n..www..\n...w...',
];
const bola = (g, d) => {
  const s = trazado(R * 2, R * 2, (x, y) => {
    const u = (x - R + 0.5) / R, v = (y - R + 0.5) / R, r = Math.hypot(u, v);
    if (r > 0.98) return null;
    if (r > 0.86) return g[3];
    if (Math.hypot(u + 0.38, v + 0.42) < 0.19) return 'w';
    const l = -u * 0.5 - v * 0.7 + (((x + y) % 2) ? 0.09 : -0.09);
    return l > 0.42 ? g[0] === 'w' ? g[1] : g[0] : l > -0.28 ? g[1] : g[2];
  });
  s.getContext('2d').drawImage(sprite(d.replace(/w/g, 'k').replace(/y/g, 'k')), 10, 11);
  s.getContext('2d').drawImage(sprite(d), 9, 10);
  return s;
};
const BOLAS = GAMA.map((g, i) => bola(g, DIBUJO[i]));
const HOJA = sprite('...ll\n.lllL\nlllL.\nLL...'), PETALO = sprite('.pp.\npppP\npppP\n.PP.'), HIELO = sprite('..w.\n.wc.\nwcc.\n.c..'), GOTA = sprite('.c.\n.c.\ncwb\n.b.');

function reventar(k, color, x, y) {
  const q = k.chispas;
  q.suelta(x, y, { n: 6, v: 90, g: 0, roza: 4, vida: 0.25, colores: 'w', t: 2 });
  if (color === 0) for (let i = 0; i < 8; i++) q.pieza(GOTA, x, y, Math.cos(i * 0.785) * 85, Math.sin(i * 0.785) * 85 - 60, { g: 340, vida: 0.8, fijo: true });
  if (color === 1) for (let i = 0; i < 5; i++) q.pieza(HOJA, x, y, azar(-90, 90), azar(-90, 40), { g: 40, roza: 2.5, vida: 1.6, mece: 60 });
  if (color === 2) { for (let i = 0; i < 12; i++) q.suelta(x, y, { n: 3, v: 130, g: -30, roza: 3, ang: i * 0.5236, abre: 0.05, vida: 0.6, colores: 'yyo', t: 2 }); }
  if (color === 3) for (let i = 0; i < 6; i++) q.pieza(PETALO, x, y, Math.cos(i * 1.047) * 110, Math.sin(i * 1.047) * 110, { g: 45, roza: 3.5, vida: 1.5, mece: 45 });
  if (color === 4) k.anillos.push({ x, y, t: 0 });
  if (color === 5) { for (let i = 0; i < 7; i++) q.pieza(HIELO, x, y, azar(-110, 110), azar(-120, 10), { g: 330, vida: 0.9 }); q.suelta(x, y, { n: 6, v: 30, g: 0, vida: 0.7, colores: 'wc' }); }
}

export default {
  id: 'burbujas', nombre: 'Burbujas', lema: 'Junta tres y revienta', color: 'c', mando: 'apunta', emblema: BOLAS[0],
  ayuda: ['Junta tres iguales y revientan.', 'Apunta y suelta. {B} cambia la bola.'],
  botones: ['Lanza', 'Cambia'],
  crear(k) {
    const e = { filas: [], par: 0, ang: 0, tiro: null, caen: [], cola: [], fallos: 0, nivel: 0, baja: 0, choque: 0 };
    k.anillos = [];
    const ancho = (f) => ((f + e.par) % 2 ? COLS - 1 : COLS);
    const sitio = (f, c) => ({ x: X0 + R + c * 26 + ((f + e.par) % 2 ? R : 0), y: Y0 + R + f * PASO });
    const hay = (f, c) => e.filas[f]?.[c] ?? -1;
    const nueva = (f) => { let q = 0; return Array.from({ length: ancho(f) }, (_, i) => (i === 0 || Math.random() < 0.55 ? (q = entero(e.colores)) : q)); };
    const elige = () => { const v = [...new Set(e.filas.flat().filter((q) => q >= 0))]; return v.length ? v[entero(v.length)] : entero(e.colores); };
    const vecinas = (f, c) => { const d = (f + e.par) % 2 ? 0 : -1; return [[f, c - 1], [f, c + 1], [f - 1, c + d], [f - 1, c + d + 1], [f + 1, c + d], [f + 1, c + d + 1]].filter(([a, b]) => hay(a, b) >= 0); };
    const grupo = (ini, vale) => {
      const vistas = new Set(ini.map(String)), cola = [...ini], todas = [...ini];
      while (cola.length) for (const v of vecinas(...cola.pop())) if (!vistas.has(String(v)) && vale(...v)) { vistas.add(String(v)); cola.push(v); todas.push(v); }
      return todas;
    };
    const nivel = () => {
      e.nivel += 1; e.colores = Math.min(6, 3 + e.nivel); e.par = 0; e.fallos = 0; e.filas = [];
      for (let f = 0; f < Math.min(6, 3 + Math.ceil(e.nivel / 2)); f++) e.filas.push(nueva(f));
      e.cola = [elige(), elige()]; e.baja = -90;
      if (e.nivel > 1) { k.letrero(AN / 2, 150, `Nivel ${e.nivel}`, 'y', 2); k.sonar.nivel(); }
    };
    nivel();
    const toca = (x, y) => e.filas.some((fila, f) => fila.some((q, c) => { if (q < 0) return false; const s = sitio(f, c); return Math.hypot(s.x - x, s.y - y) < R * 1.72; }));
    const hueco = (x, y) => {
      let mejor = null, d0 = 1e9;
      for (let f = 0; f <= e.filas.length; f++) for (let c = 0; c < ancho(f); c++) {
        if (hay(f, c) >= 0 || (f && !vecinas(f, c).length)) continue;
        const s = sitio(f, c), d = Math.hypot(s.x - x, s.y - y);
        if (d < d0) { d0 = d; mejor = [f, c]; }
      }
      return mejor;
    };
    const pegar = (t) => {
      const [f, c] = hueco(t.x, t.y);
      e.filas[f] ||= Array(ancho(f)).fill(-1);
      e.filas[f][c] = t.q; e.tiro = null; e.choque = 1;
      const iguales = grupo([[f, c]], (a, b) => hay(a, b) === t.q);
      if (iguales.length >= 3) {
        iguales.forEach(([a, b], i) => { const s = sitio(a, b); e.filas[a][b] = -1; k.luego(i * 0.05, () => { reventar(k, t.q, s.x, s.y); k.sonar.reventar(i); }); });
        const techo = e.filas[0].map((q, i) => [0, i]).filter(([a, b]) => hay(a, b) >= 0), sujetas = new Set(grupo(techo, () => true).map(String));
        let libres = 0;
        e.filas.forEach((fila, a) => fila.forEach((q, b) => { if (q >= 0 && !sujetas.has(String([a, b]))) { e.caen.push({ ...sitio(a, b), q, vx: azar(-40, 40), vy: azar(-90, -30), t: -iguales.length * 0.03 - libres * 0.03 }); fila[b] = -1; libres += 1; } }));
        const n = iguales.length * 10 + (iguales.length - 3) * 10 + libres * 25;
        k.suma(n); const s = sitio(f, c); k.letrero(s.x, s.y, `+${n}`, 'w', n > 100 ? 2 : 1);
        if (iguales.length + libres > 7) k.tiembla(3);
      } else {
        k.sonar.pegar();
        if (++e.fallos >= 5) { e.fallos = 0; e.par ^= 1; e.filas.unshift([]); e.filas[0] = nueva(0); e.baja = -PASO; k.sonar.grave(); k.tiembla(2); }
      }
      while (e.filas.length && e.filas.at(-1).every((q) => q < 0)) e.filas.pop();
      if (!e.filas.length) { k.suma(300); nivel(); } else if (e.filas.length > FILAS) { e.filas.forEach((fila, a) => fila.forEach((q, b) => { if (q >= 0) { const s = sitio(a, b); k.luego((FILAS - a) * 0.09, () => reventar(k, q, s.x, s.y)); } })); e.filas = []; k.fin(); }
      const vivos = new Set(e.filas.flat());
      e.cola = e.cola.map((q) => (vivos.has(q) ? q : elige()));
    };
    return {
      e,
      avanzar(dt, m) {
        if (m.raton.mueve || m.raton.abajo) e.ang = limita(Math.atan2(m.raton.x - BOCA.x, Math.max(8, BOCA.y - m.raton.y)), -1.35, 1.35);
        e.ang = limita(e.ang + m.x * dt * 1.7, -1.35, 1.35);
        if (m.bp) { e.cola.reverse(); k.sonar.menu(); }
        if ((m.ap || m.raton.suelta) && !e.tiro) { e.tiro = { x: BOCA.x, y: BOCA.y, vx: Math.sin(e.ang) * 430, vy: -Math.cos(e.ang) * 430, q: e.cola.shift() }; e.cola.push(elige()); k.sonar.lanzar(); }
        const t = e.tiro;
        for (let i = 0; t && i < 4; i++) {
          t.x += (t.vx * dt) / 4; t.y += (t.vy * dt) / 4;
          if (t.x < X0 + R || t.x > AN - X0 - R) { t.x = limita(t.x, X0 + R, AN - X0 - R); t.vx *= -1; k.sonar.rebote(); }
          if (t.y < Y0 + R || toca(t.x, t.y)) { pegar(t); break; }
        }
        if (e.tiro) k.chispas.suelta(t.x, t.y, { n: 1, v: 20, g: -40, vida: 0.4, colores: 'wc' });
        e.caen = e.caen.filter((b) => { b.t += dt; if (b.t < 0) return true; b.vy += 520 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < 14 || b.x > AN - 14) b.vx *= -1; if (b.y < AL - 14) return true; reventar(k, b.q, b.x, AL - 14); k.sonar.reventar(4); return false; });
        k.anillos = k.anillos.filter((a) => (a.t += dt) < 1);
        e.baja += (0 - e.baja) * Math.min(1, dt * 9); e.choque = Math.max(0, e.choque - dt * 5);
      },
      pintar(p, t) {
        p.limpia('n');
        for (let y = 0; y < AL; y += 8) p.caja(0, y, AN, 8, y < 90 ? '#10245c' : y < 180 ? '#0d1b49' : 'n');
        for (let i = 0; i < 26; i++) p.punto((i * 53) % AN, AL - ((t * (6 + (i % 5) * 3) + i * 37) % AL), i % 3 ? '#2a55b0' : '#4f8be8');
        p.caja(0, 0, X0 - 1, AL, 'B'); p.caja(AN - X0 + 1, 0, X0, AL, 'B'); p.caja(X0 - 2, 0, 1, AL, 'c'); p.caja(AN - X0 + 1, 0, 1, AL, 'c');
        const peligro = e.filas.length >= FILAS - 1;
        for (let x = X0; x < AN - X0; x += 8) p.caja(x, LIMITE, 4, 1, peligro ? 'r' : 'b');
        if (!e.tiro) { let x = BOCA.x, y = BOCA.y, vx = Math.sin(e.ang) * 4; for (let i = 0; i < 90; i++) { x += vx; y -= Math.cos(e.ang) * 4; if (x < X0 + R || x > AN - X0 - R) { vx = -vx; x += vx; } if (y < Y0 + R || toca(x, y)) break; if (i > 4 && (i + Math.floor(t * 14)) % 4 === 0) p.caja(x, y, 2, 2, 'w'); } }
        e.filas.forEach((fila, f) => fila.forEach((q, c) => { if (q >= 0) { const s = sitio(f, c); p.dibuja(BOLAS[q], s.x - R, s.y - R + e.baja); } }));
        e.caen.forEach((b) => p.dibuja(BOLAS[b.q], b.x - R, b.y - R));
        for (const a of k.anillos) for (let i = 0; i < 14; i++) { const g = i * 0.449 + a.t * 5, r = a.t < 0.15 ? 16 - a.t * 80 : 4 + 42 * (1 - (1 - a.t) ** 3); if (a.t < 0.8 || i % 2) p.caja(a.x + Math.cos(g) * r, a.y + Math.sin(g) * r, i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 2 ? 'v' : 'W'); }
        p.disco(BOCA.x, BOCA.y + 4, 19, 'B'); p.aro(BOCA.x, BOCA.y + 4, 19, 'c');
        p.linea(BOCA.x + Math.sin(e.ang) * 15, BOCA.y - Math.cos(e.ang) * 15, BOCA.x + Math.sin(e.ang) * 22, BOCA.y - Math.cos(e.ang) * 22, 'y', 2);
        p.dibuja(BOLAS[e.cola[0]], BOCA.x - R, BOCA.y - R);
        p.dibuja(BOLAS[e.cola[1]], 34, 256, { escala: 0.7 });
        for (let i = 0; i < 5; i++) p.disco(160 + i * 10, 270, 3, i < 5 - e.fallos ? 'c' : 'B');
        if (e.tiro) p.dibuja(BOLAS[e.tiro.q], e.tiro.x - R, e.tiro.y - R);
      },
    };
  },
  portada(p, t) {
    p.limpia('n');
    for (let i = 0; i < 22; i++) { const y = AL + 20 - ((t * (18 + (i % 5) * 7) + i * 61) % (AL + 50)); p.dibuja(BOLAS[i % 6], ((i * 47) % 210) + Math.sin(t + i) * 6 - 6, y); }
  },
};
