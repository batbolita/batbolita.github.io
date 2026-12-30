// Chatarra: hay que limpiar la órbita. Los trastos grandes se parten en pequeños.

import { AN, AL, azar, entero, uno, sprite } from '../pantalla.js';

const T = 14; // techo del marcador
// Contornos de los trastos: lavadora, tele, lata, zapato y nevera
const TRASTOS = [
  { c: 'c', l: [[[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]], [[-1, -0.6], [1, -0.6]], Array.from({ length: 9 }, (_, i) => [Math.cos(i * 0.785) * 0.55, 0.2 + Math.sin(i * 0.785) * 0.55])] },
  { c: 'y', l: [[[-1, -0.7], [1, -0.7], [1, 0.8], [-1, 0.8], [-1, -0.7]], [[-0.8, -0.5], [0.45, -0.5], [0.45, 0.6], [-0.8, 0.6], [-0.8, -0.5]], [[-0.5, -1.2], [0, -0.7], [0.6, -1.2]], [[0.65, -0.3], [0.85, -0.3]], [[0.65, 0], [0.85, 0]]] },
  { c: 'l', l: [[[-0.6, -0.9], [0.6, -0.9], [0.7, -0.7], [0.7, 0.8], [0.5, 1], [-0.5, 1], [-0.7, 0.8], [-0.7, -0.7], [-0.6, -0.9]], [[-0.7, -0.6], [0.7, -0.6]], [[-0.7, 0.5], [0.7, 0.2]]] },
  { c: 'p', l: [[[-1, -0.6], [-0.3, -0.6], [0, 0], [0.9, 0.2], [1, 0.7], [-1, 0.7], [-1, -0.6]], [[-1, 0.45], [1, 0.45]]] },
  { c: 'w', l: [[[-0.7, -1.1], [0.7, -1.1], [0.7, 1.1], [-0.7, 1.1], [-0.7, -1.1]], [[-0.7, -0.3], [0.7, -0.3]], [[0.45, -0.8], [0.45, -0.5]], [[0.45, 0], [0.45, 0.5]]] },
];
const BOTE = sprite('.....ww.....\n....wccw....\n....wccw....\n...wwccww...\n...wggggw...\n..wwggggww..\n..wrwwwwrw..\n.wwrwwwwrww.\n.wrrwwwwrrw.\nwwrrwggwrrww\nww..oyyo..ww\n....oyyo....\n.....yy.....');
const NAVE = [[0, -8], [5, 6], [0, 3], [-5, 6], [0, -8]];
const vuelta = (x, y) => [(x + AN + 20) % (AN + 20), T + ((y - T + AL - T + 20) % (AL - T + 20))];
const contorno = (p, l, x, y, a, r, k) => { const c = Math.cos(a) * r, s = Math.sin(a) * r; for (let i = 1; i < l.length; i++) p.linea(x + l[i - 1][0] * c - l[i - 1][1] * s, y + l[i - 1][0] * s + l[i - 1][1] * c, x + l[i][0] * c - l[i][1] * s, y + l[i][0] * s + l[i][1] * c, k); };

export default {
  id: 'chatarra', nombre: 'Chatarra espacial', corto: 'Chatarra', lema: 'Alguien tenía que barrer', color: 'l', mando: 'nave', emblema: BOTE,
  ayuda: ['Gira a los lados y acelera hacia arriba.', '{A} dispara. {B} salta a otro sitio.'],
  botones: ['Dispara', 'Salta'],
  crear(k) {
    const e = { n: null, tiros: [], cosas: [], ola: 0, vidas: 3, carga: 0, trozos: [] };
    const nave = () => { e.n = { x: AN / 2, y: 150, vx: 0, vy: 0, a: 0, nace: 2.2 }; };
    const cosa = (x, y, m, q = entero(5)) => { const v = azar(10, 22) * (4 - m) * (1 + e.ola * 0.05), g = azar(0, 6.28); e.cosas.push({ x, y, m, q, vx: Math.cos(g) * v, vy: Math.sin(g) * v, a: azar(0, 6), va: azar(-1.4, 1.4), r: [0, 6, 11, 18][m] }); };
    const ola = () => { e.ola += 1; for (let i = 0; i < Math.min(8, 2 + e.ola); i++) { const l = Math.random() < 0.5; cosa(l ? 0 : azar(0, AN), l ? azar(T, AL) : T, 3); } if (e.ola > 1) { k.sonar.nivel(); k.letrero(AN / 2, 130, `Órbita ${e.ola}`, 'y', 2); } };
    nave(); ola();
    return {
      e,
      avanzar(dt, m) {
        const n = e.n; e.carga = Math.max(0, e.carga - dt);
        if (n) {
          n.nace = Math.max(0, n.nace - dt); n.a += m.x * 4.1 * dt; n.fuego = m.y < 0;
          if (n.fuego) { n.vx += Math.sin(n.a) * 130 * dt; n.vy -= Math.cos(n.a) * 130 * dt; k.chispas.suelta(n.x - Math.sin(n.a) * 6, n.y + Math.cos(n.a) * 6, { n: 1, v: 60, g: 0, vida: 0.3, ang: n.a + Math.PI / 2, abre: 0.5, colores: 'yor' }); k.sonar.motor(); }
          const f = Math.exp(-0.55 * dt); n.vx *= f; n.vy *= f; [n.x, n.y] = vuelta(n.x + n.vx * dt, n.y + n.vy * dt);
          if (m.a && !e.carga && e.tiros.length < 5) { e.carga = 0.2; e.tiros.push({ x: n.x + Math.sin(n.a) * 8, y: n.y - Math.cos(n.a) * 8, vx: Math.sin(n.a) * 230 + n.vx, vy: -Math.cos(n.a) * 230 + n.vy, t: 0.85 }); k.sonar.disparo(); }
          if (m.bp) { k.chispas.suelta(n.x, n.y, { n: 20, v: 90, g: 0, colores: 'cw' }); n.x = azar(20, AN - 20); n.y = azar(40, AL - 20); n.vx = n.vy = 0; n.nace = 0.35; k.sonar.salto(); k.chispas.suelta(n.x, n.y, { n: 20, v: 90, g: 0, colores: 'cw' }); }
        }
        e.tiros = e.tiros.filter((s) => { [s.x, s.y] = vuelta(s.x + s.vx * dt, s.y + s.vy * dt); return (s.t -= dt) > 0; });
        for (const c of e.cosas) { [c.x, c.y] = vuelta(c.x + c.vx * dt, c.y + c.vy * dt); c.a += c.va * dt; }
        for (const c of [...e.cosas]) {
          const s = e.tiros.find((q) => Math.hypot(q.x - c.x, q.y - c.y) < c.r + 2), cho = n && !n.nace && Math.hypot(n.x - c.x, n.y - c.y) < c.r + 4;
          if (!s && !cho) continue;
          e.tiros = e.tiros.filter((q) => q !== s); e.cosas.splice(e.cosas.indexOf(c), 1);
          const pts = [0, 50, 25, 10][c.m]; k.suma(pts); if (c.m === 1) k.letrero(c.x, c.y, `+${pts}`, 'w'); k.sonar.explota(c.m); if (c.m === 3) k.tiembla(3);
          for (let i = 0; i < 7; i++) e.trozos.push({ x: c.x, y: c.y, vx: azar(-60, 60), vy: azar(-60, 60), a: azar(0, 6), l: c.r * azar(0.4, 1), t: azar(0.4, 0.9), k: TRASTOS[c.q].c });
          k.chispas.suelta(c.x, c.y, { n: 10, v: 90, g: 0, colores: [TRASTOS[c.q].c, 'w'] });
          if (c.m > 1) { cosa(c.x, c.y, c.m - 1); cosa(c.x, c.y, c.m - 1); }
          if (cho) { for (let i = 0; i < 6; i++) e.trozos.push({ x: n.x, y: n.y, vx: azar(-50, 50), vy: azar(-50, 50), a: azar(0, 6), l: 7, t: 1.4, k: 'w' }); e.n = null; e.vidas -= 1; k.sonar.golpe(); k.tiembla(5); if (e.vidas < 1) k.fin(); else k.luego(1.4, nave); break; }
        }
        e.trozos = e.trozos.filter((q) => { q.x += q.vx * dt; q.y += q.vy * dt; q.a += 3 * dt; return (q.t -= dt) > 0; });
        if (!e.cosas.length) ola();
      },
      pintar(p, t) {
        p.limpia('#04060f');
        for (let i = 0; i < 60; i++) p.punto((i * 97) % AN, T + ((i * 61) % (AL - T)), (i + Math.floor(t * 2)) % 9 ? '#2c3558' : '#8fa0d8');
        p.disco(AN / 2, AL + 150, 190, '#0d2a5c'); p.aro(AN / 2, AL + 150, 191, 'c');
        for (const c of e.cosas) for (const l of TRASTOS[c.q].l) contorno(p, l, c.x, c.y, c.a, c.r, TRASTOS[c.q].c);
        for (const q of e.trozos) p.linea(q.x - Math.cos(q.a) * q.l / 2, q.y - Math.sin(q.a) * q.l / 2, q.x + Math.cos(q.a) * q.l / 2, q.y + Math.sin(q.a) * q.l / 2, q.k);
        for (const s of e.tiros) p.caja(s.x - 1, s.y - 1, 2, 2, 'w');
        if (e.n && (!e.n.nace || Math.floor(t * 6) % 2)) { contorno(p, NAVE, e.n.x, e.n.y, e.n.a, 1, 'w'); if (e.n.fuego) contorno(p, [[-2, 5], [0, 9 + Math.sin(t * 60) * 3], [2, 5]], e.n.x, e.n.y, e.n.a, 1, 'y'); }
        for (let i = 0; i < e.vidas; i++) contorno(p, NAVE, 14 + i * 13, AL - 14, 0, 0.8, 'w');
      },
    };
  },
  portada(p, t) {
    p.limpia('#04060f');
    for (let i = 0; i < 60; i++) p.punto((i * 97) % AN, (i * 61) % AL, i % 5 ? '#2c3558' : 'w');
    TRASTOS.forEach((q, i) => { const a = t * 0.4 + i * 1.257; for (const l of q.l) contorno(p, l, 112 + Math.cos(a) * 74, 178 + Math.sin(a) * 58, t * (0.5 + i * 0.1), 20, q.c); });
    contorno(p, NAVE, 112, 178, Math.sin(t) * 0.8, 2.6, 'w');
  },
};
