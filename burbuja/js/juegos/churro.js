// El churro: la serpiente de siempre, pero de masa frita. Come azúcar y crece.

import { AN, AL, sprite, trazado, entero, azar } from '../pantalla.js';

const L = 14, COLS = 15, FILAS = 18, X0 = 7, Y0 = 20;
const AZUCAR = sprite('..wwwwww..\n.wwwwwwww.\nwwwwwwwwgg\nwwwwwwwwgg\nwwwwwwwwgg\nwwwwwwwwgg\nwwwwwwwwgg\n.wwwwwwwg.\n..gggggg..');
const TAZA = sprite('...m....m...\n....m..m....\n...m....m...\nwwwwwwwwww..\nwMMMMMMMMwww\nwMmmmmmmMw.w\nwwwwwwwwww.w\nwwwwwwwwwwww\nbwwwwwwwwb..\n.bbwwwwbb...\n..wwwwww....\n.gggggggg...');
const PLATO = trazado(L, L, (x, y) => { const r = Math.hypot(x - 6.5, y - 6.5); return r < 6.6 ? (r > 5.4 ? 'b' : r > 4.6 ? 'w' : 'g') : null; });
const CLARO = '#f2b45c', MEDIO = '#d98a32', OSCURO = '#8f4f16';

export default {
  id: 'churro', nombre: 'El churro', lema: 'Come, crece y no te muerdas', color: 'o', mando: 'cruz', gesto: 'sigue', emblema: TAZA,
  ayuda: ['Come azúcar para crecer.', 'No te muerdas ni te salgas de la mesa.'],
  crear(k) {
    const e = { cuerpo: [], dir: [1, 0], cola: [], paso: 0, vel: 6.5, crece: 0, comidos: 0, platos: [], taza: null, roto: 0 };
    for (let i = 0; i < 4; i++) e.cuerpo.push([6 - i, 9]);
    const libre = () => { for (let i = 0; i < 400; i++) { const c = [entero(COLS), entero(FILAS)]; if (!e.cuerpo.some((q) => q[0] === c[0] && q[1] === c[1]) && !e.platos.some((q) => q[0] === c[0] && q[1] === c[1]) && !(e.azucar && e.azucar[0] === c[0] && e.azucar[1] === c[1])) return c; } return [0, 0]; };
    e.azucar = [10, 9];
    const morir = () => {
      e.roto = 0.01; k.sonar.golpe(); k.tiembla(4);
      e.cuerpo.forEach(([x, y], i) => k.luego(i * 0.03, () => k.chispas.suelta(X0 + x * L + 7, Y0 + y * L + 7, { n: 7, v: 70, g: 180, colores: ['#f2b45c', '#d98a32', 'w'], t: 2 })));
      k.fin(Math.min(1.4, e.cuerpo.length * 0.03 + 0.5));
    };
    return {
      e,
      avanzar(dt, m) {
        if (e.roto) { e.roto += dt; return; }
        const u = e.cola.at(-1) || e.dir;
        for (const [si, d] of [[m.toca.izq, [-1, 0]], [m.toca.der, [1, 0]], [m.toca.arr, [0, -1]], [m.toca.aba, [0, 1]]]) if (si && d[0] !== -u[0] && d[1] !== -u[1] && (d[0] !== u[0] || d[1] !== u[1]) && e.cola.length < 3) { e.cola.push(d); break; }
        e.paso += dt * e.vel;
        if (e.taza && (e.taza.t -= dt) < 0) e.taza = null;
        if (e.paso < 1) return;
        e.paso -= 1;
        e.dir = e.cola.shift() || e.dir;
        const c = [e.cuerpo[0][0] + e.dir[0], e.cuerpo[0][1] + e.dir[1]];
        if (e.crece) e.crece -= 1; else e.cuerpo.pop();
        if (c[0] < 0 || c[1] < 0 || c[0] >= COLS || c[1] >= FILAS || e.cuerpo.some((q) => q[0] === c[0] && q[1] === c[1]) || e.platos.some((q) => q[0] === c[0] && q[1] === c[1])) { morir(); return; }
        e.cuerpo.unshift(c);
        const x = X0 + c[0] * L + 7, y = Y0 + c[1] * L + 7;
        if (c[0] === e.azucar[0] && c[1] === e.azucar[1]) {
          e.comidos += 1; e.crece += 2; e.vel = Math.min(14, e.vel + 0.16);
          const n = 10 + Math.floor(e.comidos / 5) * 5;
          k.suma(n); k.letrero(x, y - 8, `+${n}`); k.sonar.comer(e.comidos);
          k.chispas.suelta(x, y, { n: 16, v: 80, g: 90, colores: 'wwg', t: 2 });
          if (e.comidos % 6 === 0) { e.taza = { c: libre(), t: 6 }; k.sonar.aviso(); }
          if (e.comidos % 8 === 0 && e.platos.length < 10) { let q = libre(); if (Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) > 4) e.platos.push(q); }
          e.azucar = libre();
        }
        if (e.taza && c[0] === e.taza.c[0] && c[1] === e.taza.c[1]) { k.suma(100); k.letrero(x, y - 8, '+100', 'y', 2); k.sonar.premio(); k.chispas.suelta(x, y, { n: 24, v: 100, colores: 'mMO', t: 2 }); e.crece = 0; e.cuerpo.splice(Math.max(4, e.cuerpo.length - 5)); e.taza = null; }
      },
      pintar(p, t) {
        p.limpia('T');
        p.marco(X0 - 3, Y0 - 3, COLS * L + 6, FILAS * L + 6, 'w', 1); p.marco(X0 - 2, Y0 - 2, COLS * L + 4, FILAS * L + 4, 'r', 2);
        for (let y = 0; y < FILAS; y++) for (let x = 0; x < COLS; x++) p.caja(X0 + x * L, Y0 + y * L, L, L, (x + y) % 2 ? '#0f6d6a' : '#127d78');
        e.platos.forEach(([x, y]) => p.dibuja(PLATO, X0 + x * L, Y0 + y * L));
        p.caja(X0 + e.azucar[0] * L + 3, Y0 + e.azucar[1] * L + 11, 10, 2, '#0a4b49');
        p.dibuja(AZUCAR, X0 + e.azucar[0] * L + 2, Y0 + e.azucar[1] * L + 1 + Math.round(Math.sin(t * 5)));
        if (e.taza && (e.taza.t > 2 || Math.floor(t * 5) % 2)) p.dibuja(TAZA, X0 + e.taza.c[0] * L + 1, Y0 + e.taza.c[1] * L);
        if (e.roto) return;
        const n = e.cuerpo.length, a = e.paso;
        // Va de casilla en casilla sin saltos: cabeza y cola a medias
        const pto = (i) => [X0 + e.cuerpo[i][0] * L + 7, Y0 + e.cuerpo[i][1] * L + 7];
        const r = [];
        const [cx, cy] = pto(0);
        r.push([cx + (e.cola[0] || e.dir)[0] * L * a * 0.99, cy + (e.cola[0] || e.dir)[1] * L * a * 0.99]);
        for (let i = 0; i < n; i++) r.push(pto(i));
        const fin = r.pop(), pen = r.at(-1);
        r.push(e.crece ? fin : [fin[0] + (pen[0] - fin[0]) * a, fin[1] + (pen[1] - fin[1]) * a]);
        for (const [d, k0, h] of [[6, OSCURO, 0], [5, MEDIO, 0], [2, CLARO, -2]]) for (let i = 0; i < r.length - 1; i++) { const [x0, y0] = r[i], [x1, y1] = r[i + 1], q = Math.max(1, Math.hypot(x1 - x0, y1 - y0) / 2); for (let j = 0; j <= q; j++) p.disco(x0 + ((x1 - x0) * j) / q, y0 + ((y1 - y0) * j) / q + h, d, k0); }
        let s = 0;                       // estrías y azúcar
        for (let i = 0; i < r.length - 1; i++) { const [x0, y0] = r[i], [x1, y1] = r[i + 1], d = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / d, uy = (y1 - y0) / d; for (let j = 0; j < d; j++, s++) { const x = x0 + ux * j, y = y0 + uy * j; if (s % 4 === 0 && s > 6) { p.punto(x - uy * 4, y + ux * 4, OSCURO); p.punto(x - uy * 3, y + ux * 3, OSCURO); p.punto(x + uy * 1, y - ux * 1, OSCURO); p.punto(x + uy * 2, y - ux * 2, OSCURO); } if (s % 7 === 3) p.punto(x + ((s * 7) % 5) - 2, y - ((s * 3) % 5) + 1, 'w'); } }
        const [hx, hy] = r[0], [dx, dy] = e.dir;
        for (const l of [-1, 1]) { const ox = hx + dx * 1 - dy * 3 * l, oy = hy + dy * 1 + dx * 3 * l - 1; p.caja(ox - 1, oy - 1, 3, 3, 'w'); p.punto(ox + dx, oy + dy, 'k'); }
        p.texto(`${n}`, AN - 8, AL - 10, 'w', { derecha: true });
        p.texto('Largo', AN - 30, AL - 10, 'c', { derecha: true });
      },
    };
  },
  portada(p, t) {
    for (let y = 0; y < AL; y += 16) for (let x = 0; x < AN; x += 16) p.caja(x, y, 16, 16, (x + y) / 16 % 2 ? '#0f6d6a' : '#127d78');
    for (const [d, c, h] of [[13, OSCURO, 0], [11, MEDIO, 0], [4, CLARO, -5]]) for (let i = 0; i < 95; i++) { const s = t * 1.3 - i * 0.045; p.disco(112 + Math.sin(s) * 78, 186 + Math.sin(s * 2) * 46 + h, d, c); }
    for (let i = 3; i < 95; i += 3) { const s = t * 1.3 - i * 0.045; p.caja(112 + Math.sin(s) * 78 + ((i * 7) % 9) - 4, 186 + Math.sin(s * 2) * 46 + ((i * 5) % 11) - 5, 1, 2, 'w'); }
    const x = 112 + Math.sin(t * 1.3) * 78, y = 186 + Math.sin(t * 2.6) * 46;
    for (const l of [-5, 3]) { p.caja(x + l, y - 6, 4, 5, 'w'); p.caja(x + l + 1, y - 4, 2, 2, 'k'); }
    p.dibuja(TAZA, 96, 246, { escala: 3 });
    p.dibuja(AZUCAR, 20, 254, { escala: 2 }); p.dibuja(AZUCAR, 182, 254, { escala: 2 });
  },
};
