// El doble: empuja todas las fichas; dos iguales se funden en una del doble.

import { AN, AL, COLOR, trazado, azar, entero, uno } from '../pantalla.js';

const N = 4, L = 50, X0 = 12, Y0 = 62;
const TONO = [null, ['#e8e0cf', '#b9ad93', 'M'], ['#f6d58a', '#c79a43', 'M'], ['o', 'O', 'w'], ['r', 'R', 'w'], ['p', 'P', 'w'], ['v', 'V', 'w'], ['b', 'B', 'w'], ['c', 'b', 'n'], ['l', 'L', 'n'], ['y', 'Y', 'M'], ['w', 'y', 'R'], ['k', 'o', 'y']];
const ficha = ([a, b]) => trazado(46, 46, (x, y) => { const e = Math.max(Math.abs(x - 22.5), Math.abs(y - 22.5)), q = Math.abs(x - 22.5) + Math.abs(y - 22.5); if (q > 41 || e > 23) return null; if (y > 41) return b; if (q > 39.5 || e > 21.5) return y < 3 || x < 2 ? 'w' : b; if (y < 7 && x > 4 && x < 40 && y > 3) return 'w'; return (x + y) % 2 && y > 28 ? b : a; });
const FICHAS = TONO.map((t) => (t ? ficha(t) : null));
const deN = (n) => Math.min(12, n);

export default {
  id: 'doble', nombre: 'El doble', lema: 'Dos y dos, cuatro', color: 'v', mando: 'cruz', gesto: 'uno', emblema: FICHAS[4],
  ayuda: ['Desliza: todas las fichas se mueven.', 'Dos iguales se funden en el doble.'],
  crear(k) {
    const e = { f: [], t: 1, mayor: 1, atras: 0 };
    const en = (x, y) => e.f.find((f) => f.x === x && f.y === y && !f.muere);
    const nace = () => { const v = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!en(x, y)) v.push([x, y]); if (v.length) { const [x, y] = uno(v); e.f.push({ x, y, ax: x, ay: y, n: Math.random() < 0.9 ? 1 : 2, nace: 0, salta: 0 }); } };
    nace(); nace();
    const puede = () => e.f.length < 16 || e.f.some((f) => en(f.x + 1, f.y)?.n === f.n || en(f.x, f.y + 1)?.n === f.n);
    const empuja = (dx, dy) => {
      let hubo = false; e.f.forEach((f) => { f.ax = f.x; f.ay = f.y; f.unida = false; });
      const orden = [...e.f].sort((a, b) => (b.x - a.x) * dx + (b.y - a.y) * dy);
      for (const f of orden) {
        let x = f.x, y = f.y;
        for (;;) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= N || b >= N) break; const o = en(a, b); if (!o) { x = a; y = b; continue; } if (o.n === f.n && !o.unida) { x = a; y = b; f.muere = true; o.unida = true; o.sube = true; } break; }
        if (x !== f.x || y !== f.y) hubo = true; f.x = x; f.y = y;
      }
      if (!hubo) { e.f.forEach((f) => { f.unida = false; }); e.topa = [dx * 3, dy * 3]; k.sonar.no(); return; }
      e.t = 0; k.sonar.desliza();
    };
    const llegan = () => {
      e.f = e.f.filter((f) => !f.muere); let n = 0;
      for (const f of e.f) if (f.sube) {
        f.sube = false; f.n += 1; f.salta = 1; const v = 2 ** f.n, x = X0 + f.x * L + 25, y = Y0 + f.y * L + 25, [a, b] = TONO[deN(f.n)];
        k.suma(v); k.sonar.funde(f.n); n += 1;
        k.chispas.suelta(x, y, { n: 6 + f.n * 3, v: 60 + f.n * 14, g: 90, roza: 2, colores: [a, b, 'w'], t: f.n > 5 ? 3 : 2, vida: 0.6 });
        if (f.n > 5) for (let i = 0; i < f.n * 2; i++) k.chispas.suelta(x, y, { n: 1, v: 150, g: 0, roza: 3, ang: (i / f.n) * 3.1416, abre: 0.01, colores: [a], t: 2, vida: 0.8 });
        if (f.n > e.mayor) { e.mayor = f.n; if (f.n > 5) { k.letrero(AN / 2, 40, `¡${v}!`, 'y', 3); k.sonar.premio(); k.tiembla(f.n > 8 ? 5 : 3); } }
      }
      nace(); if (!puede()) { e.acaba = true; k.sonar.golpe(); e.f.forEach((f, i) => k.luego(0.7 + i * 0.06, () => { f.muere = true; e.f = e.f.filter((g) => g !== f); k.chispas.suelta(X0 + f.x * L + 25, Y0 + f.y * L + 25, { n: 14, v: 110, g: 260, colores: TONO[deN(f.n)], t: 3 }); })); k.fin(2.2); }
    };
    return {
      e,
      avanzar(dt, m) {
        e.f.forEach((f) => { f.nace = Math.min(1, f.nace + dt * 7); f.salta = Math.max(0, f.salta - dt * 5); });
        if (e.topa) { e.topa = e.topa.map((v) => v * Math.exp(-dt * 14)); }
        if (e.t < 1) { e.t += dt * 8; if (e.t >= 1) { e.t = 1; llegan(); } return; }
        if (e.acaba) return;
        if (m.toca.izq) empuja(-1, 0); else if (m.toca.der) empuja(1, 0); else if (m.toca.arr) empuja(0, -1); else if (m.toca.aba) empuja(0, 1);
      },
      pintar(p, t) {
        p.limpia('#22143f'); for (let i = 0; i < 16; i++) { const y = ((i * 24 + t * 7) % 384) - 40; p.linea(0, y + 40, AN, y - 40, '#2b1a4e', 6); }
        const [ox, oy] = e.topa || [0, 0];
        p.texto('Mayor', 14, 24, 'g'); p.texto(2 ** e.mayor, 14, 36, 'y', { escala: 2, sombra: 'k' });
        p.caja(X0 - 4, Y0 - 4, 208, 208, 'k'); p.caja(X0 - 3, Y0 - 3, 206, 206, '#4a3a7a'); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) p.caja(X0 + x * L + 2, Y0 + y * L + 2, 46, 46, '#33265a');
        const s = 1 - (1 - e.t) ** 3;
        for (const f of [...e.f].sort((a, b) => (b.muere ? 1 : 0) - (a.muere ? 1 : 0))) { const x = X0 + (f.ax + (f.x - f.ax) * s) * L + 25 + ox, y = Y0 + (f.ay + (f.y - f.ay) * s) * L + 25 + oy, esc = (0.3 + 0.7 * f.nace) * (1 + Math.sin(f.salta * 3.1416) * 0.16), tx = String(2 ** f.n), l = tx.length < 3 ? 3 : tx.length < 4 ? 2 : tx.length < 5 ? 1.5 : 1; p.dibuja(FICHAS[deN(f.n)], x, y, { centro: true, escala: esc }); if (f.nace > 0.6) p.texto(tx, x + l / 2, y - 3.5 * l, TONO[deN(f.n)][2], { centro: true, escala: l }); }
      },
    };
  },
  portada(p, t) {
    p.limpia('#22143f');
    const paso = Math.floor(t * 1.2), f = Math.min(1, (t * 1.2 - paso) * 2.4), n = 1 + (paso % 10);
    p.dibuja(FICHAS[n], 60 - 60 + f * 76, 190, { centro: true, escala: 2 }); p.dibuja(FICHAS[n], 224 - f * 76, 190, { centro: true, escala: 2 });
    if (f >= 1) { const s = 2.4 + Math.sin((t * 1.2 - paso) * 6) * 0.3; p.dibuja(FICHAS[n + 1], 112, 190, { centro: true, escala: s }); }
    const v = String(2 ** (f >= 1 ? n + 1 : n)), l = v.length < 3 ? 6 : v.length < 4 ? 4 : 3; if (f >= 1) p.texto(v, 114, 190 - l * 3.5, TONO[n + 1][2], { centro: true, escala: l }); else for (const x of [f * 76, 224 - f * 76]) p.texto(v, x + 2, 190 - l * 2.4, TONO[n][2], { centro: true, escala: l * 0.7 | 0 || 1 });
  },
};
