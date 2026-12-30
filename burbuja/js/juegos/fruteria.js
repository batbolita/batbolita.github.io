// La frutería: suelta frutas en la caja. Dos iguales se hacen una más grande.

import { AN, AL, esfera, trazado, sprite, azar, entero, limita } from '../pantalla.js';

const cara = (u, v) => ((Math.abs(Math.abs(u) - 0.27) < 0.075 && Math.abs(v - 0.06) < 0.12) || (Math.abs(v - 0.3) < 0.045 && Math.abs(u) < 0.11) ? 'k' : null);
const con = (f) => (u, v, d) => cara(u, v) || f(u, v, d);
const R = [8, 11, 15, 19, 23, 28, 33, 39, 46, 54];
// Diez frutas, de arándano a sandía
export const FRUTAS = [
  ['Arándano', '#8fa4ff', '#4a5fd0', '#2f3c94', '#1b2358', con((u, v) => (Math.hypot(u, v + 0.62) < 0.2 ? '#1b2358' : null))],
  ['Cereza', '#ff8080', 'r', 'R', '#5e0a1c', con(() => null)],
  ['Fresa', '#ff7b8a', '#f0324c', '#a8152f', '#6b0a20', con((u, v) => (v < -0.62 ? 'L' : (Math.round(u * 9 + v * 4) % 4 === 0 && Math.round(v * 8) % 3 === 0 ? 'y' : null)))],
  ['Mandarina', '#ffd08a', 'o', '#d9660c', 'O', con((u, v) => (v < -0.78 ? 'L' : null))],
  ['Limón', '#fff6a8', 'y', 'Y', '#9a6d06', con((u, v) => (Math.round(u * 13) * 5 % 7 === 0 && Math.round(v * 13) % 4 === 0 ? 'Y' : null))],
  ['Manzana', '#ff9a7a', '#e2362e', '#9c1424', '#5a0a18', con((u, v) => (Math.abs(u) < 0.06 && v < -0.7 ? 'M' : u > 0.05 && u < 0.4 && v < -0.68 ? 'l' : null))],
  ['Melocotón', '#ffe0b8', '#ffab7a', '#e8705c', '#a43c40', con((u, v) => (Math.abs(u - Math.sin(v * 2) * 0.12) < 0.025 && v < -0.1 ? '#e8705c' : null))],
  ['Piña', '#ffe98a', '#f2b62c', '#c07a12', '#70420a', con((u, v) => { const a = ((u + v) * 5 + 40) % 1, b = ((u - v) * 5 + 40) % 1; return v < -0.7 ? 'L' : a < 0.13 || b < 0.13 ? '#a8650e' : null; })],
  ['Melón', '#e6f7a8', '#a6d454', '#6ea32f', '#3c661c', con((u, v) => (Math.abs(Math.sin(u * 14 + Math.sin(v * 9) * 0.8)) < 0.12 || Math.abs(Math.sin(v * 12 + Math.sin(u * 9))) < 0.09 ? '#dff0b0' : null))],
  ['Sandía', '#a6e87a', '#3fae4a', '#1f7a38', '#0f4a24', con((u, v) => (Math.sin(u * 13 + Math.sin(v * 11) * 0.7) > 0.45 ? '#176430' : null))],
].map(([nombre, a, b, c, d, f], i) => ({ nombre, r: R[i], s: esfera(R[i], [a, b, c, d], f), zumo: [a, b, c] }));
const X0 = 14, X1 = AN - 14, Y1 = 276, TAPA = 78;

export default {
  id: 'fruteria', nombre: 'La frutería', lema: 'De arándano a sandía', color: 'l', mando: 'apunta', emblema: FRUTAS[2].s,
  ayuda: ['Dos frutas iguales se juntan en otra.', 'Que no rebose la caja.'],
  botones: ['Suelta'],
  crear(k) {
    const e = { b: [], x: AN / 2, mano: entero(3), luego: entero(4), espera: 0, apuro: 0, mayor: 0, racha: 0 };
    const junta = (a, b) => {
      a.va = b.va = true; const n = a.n + 1, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, f = FRUTAS[a.n];
      e.racha += 1; const pts = ((n * (n + 1)) / 2) * 5 * Math.min(4, e.racha); k.suma(pts); k.sonar.fruta(n); k.letrero(x, y - 6, `+${pts}`, 'w', n > 5 ? 2 : 1);
      k.chispas.suelta(x, y, { n: 10 + n * 3, v: 70 + n * 12, g: 240, colores: f.zumo, t: n > 4 ? 4 : 2, vida: 0.8 });
      for (let i = 0; i < 10; i++) k.chispas.suelta(x + Math.cos(i * 0.628) * f.r, y + Math.sin(i * 0.628) * f.r, { n: 1, v: 60, g: 0, ang: i * 0.628, abre: 0.05, roza: 3, colores: 'wW', t: 2, vida: 0.4 });
      if (n < 10) { e.b.push({ x, y, px: x, py: y, n, a: a.a, va2: 0, crece: 0.35, edad: 1 }); if (n > e.mayor) { e.mayor = n; if (n > 4) { k.letrero(AN / 2, 100, `¡${FRUTAS[n].nombre}!`, 'y', 2); k.sonar.premio(); } } } else { k.suma(1000); k.letrero(AN / 2, 120, '¡Dos sandías!', 'l', 2); k.tiembla(6); for (const o of e.b) if (!o.va) { const d = Math.hypot(o.x - x, o.y - y) || 1; o.px = o.x - ((o.x - x) / d) * 4; o.py = o.y - ((o.y - y) / d) * 4; } }
    };
    return {
      e,
      avanzar(dt, m) {
        if (e.acaba) return;
        if (m.raton.mueve || m.raton.abajo || m.raton.suelta) e.x = m.raton.x; else e.x += m.x * 130 * dt;
        const r0 = FRUTAS[e.mano].r; e.x = limita(e.x, X0 + r0, X1 - r0); e.espera = Math.max(0, e.espera - dt);
        if ((m.ap || m.raton.suelta) && !e.espera) { e.b.push({ x: e.x, y: 52, px: e.x, py: 50, n: e.mano, a: 0, va2: 0, crece: 1, edad: 0 }); e.mano = e.luego; e.luego = entero(Math.min(5, 3 + Math.floor(e.mayor / 3))); e.espera = 0.55; e.racha = 0; k.sonar.suelta(); }
        const n = 4, h = Math.min(dt, 1 / 50) / n;
        for (const o of e.b) { o.crece = Math.min(1, o.crece + dt * 5); o.edad += dt; }
        for (let s = 0; s < n; s++) {
          for (const o of e.b) { const vx = (o.x - o.px) * 0.9985, vy = (o.y - o.py) * 0.9985; o.px = o.x; o.py = o.y; o.x += limita(vx, -3, 3); o.y += limita(vy, -4, 4) + 620 * h * h; }
          for (let v = 0; v < 2; v++) {
            for (let i = 0; i < e.b.length; i++) for (let j = i + 1; j < e.b.length; j++) {
              const a = e.b[i], b = e.b[j]; if (a.va || b.va) continue;
              const ra = R[a.n] * a.crece, rb = R[b.n] * b.crece, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, s2 = ra + rb - d; if (s2 < -0.4) continue;
              if (a.n === b.n && a.crece > 0.9 && b.crece > 0.9) { junta(a, b); continue; } if (s2 <= 0) continue;
              const ma = ra * ra, mb = rb * rb, q = (s2 / d) * 0.5, fa = (mb / (ma + mb)) * 2 * q, fb = (ma / (ma + mb)) * 2 * q; a.x -= dx * fa; a.y -= dy * fa; b.x += dx * fb; b.y += dy * fb;
              const rel = ((b.x - b.px) - (a.x - a.px)) * (-dy / d) + ((b.y - b.py) - (a.y - a.py)) * (dx / d); a.px -= (-dy / d) * rel * 0.02; b.px += (-dy / d) * rel * 0.02; a.va2 += rel * 0.004; b.va2 += rel * 0.004;
            }
            for (const o of e.b) { const r = R[o.n] * o.crece; if (o.x < X0 + r) o.x = X0 + r; if (o.x > X1 - r) o.x = X1 - r; if (o.y > Y1 - r) { if (o.y - o.py > 1.4 && !o.dio) { k.sonar.posa(); o.dio = true; } o.y = Y1 - r; o.px += (o.x - o.px) * 0.05; o.va2 += ((o.x - o.px) / r - o.va2) * 0.1; } }
          }
        }
        for (const o of e.b) { o.a += limita(o.va2, -0.08, 0.08) * 3; o.va2 *= 0.93; }
        e.b = e.b.filter((o) => !o.va);
        const alta = e.b.some((o) => o.edad > 1.3 && o.y - R[o.n] < TAPA && Math.abs(o.y - o.py) < 0.35); e.apuro = alta ? e.apuro + dt : Math.max(0, e.apuro - dt * 2);
        if (e.apuro > 2) { e.acaba = true; k.sonar.golpe(); [...e.b].sort((a, b) => a.y - b.y).forEach((o, i) => k.luego(0.2 + i * 0.05, () => { o.va = true; e.b = e.b.filter((q) => q !== o); k.chispas.suelta(o.x, o.y, { n: 14, v: 110, g: 260, colores: FRUTAS[o.n].zumo, t: 3 }); k.sonar.fruta(o.n); })); k.fin(1 + e.b.length * 0.05); }
      },
      pintar(p, t) {
        p.limpia('#1f5a4a'); for (let y = 14; y < 90; y += 1) p.caja(0, y, AN, 1, y < 26 ? (Math.floor(y / 1) % 2 ? '#e9e2cf' : '#ded5bd') : '#24654f');
        for (let x = 0; x < AN; x += 28) { p.caja(x, 14, 14, 14, 'r'); p.disco(x + 7, 28, 6, 'r'); p.caja(x + 14, 14, 14, 14, 'w'); p.disco(x + 21, 28, 6, 'w'); }
        p.caja(X0 - 6, 72, AN - 2 * X0 + 12, Y1 - 66, 'M'); p.caja(X0, 72, X1 - X0, Y1 - 72, '#7a4c28'); for (let y = 84; y < Y1; y += 32) { p.caja(X0, y, X1 - X0, 28, '#8f5c32'); p.caja(X0, y, X1 - X0, 2, '#a56e40'); for (let x = X0 + 10; x < X1; x += 38) p.caja(x + ((y * 3) % 17), y + 12, 14, 1, '#7a4c28'); }
        const pel = e.apuro > 0.3; for (let x = X0; x < X1; x += 10) p.caja(x, TAPA, 5, 1, pel ? 'r' : 'W');
        const f = FRUTAS[e.mano]; if (!e.acaba) { for (let y = 60 + f.r; y < Y1; y += 8) p.caja(e.x, y + ((t * 14) % 8), 1, 3, '#d9b487'); if (!e.espera) p.dibuja(f.s, e.x, 52, { centro: true }); p.caja(e.x - 6, 50 - f.r - 6, 12, 3, 'g'); p.caja(e.x - 1, 34, 2, 14 - f.r > 0 ? 14 - f.r : 0, 'g'); }
        for (const o of e.b) { const s = FRUTAS[o.n].s, w = s.width * o.crece; p.c.save(); p.c.translate(Math.round(o.x), Math.round(o.y)); p.c.rotate(o.a); p.c.drawImage(s, -w / 2, -w / 2, w, w); p.c.restore(); }
        p.caja(X0 - 8, 70, 8, Y1 - 60, '#a56e40'); p.caja(X1, 70, 8, Y1 - 60, '#a56e40'); p.caja(X0 - 8, Y1, X1 - X0 + 16, 12, '#a56e40'); p.caja(X0 - 8, Y1, X1 - X0 + 16, 2, '#c98f5c');
        const g = FRUTAS[e.luego].s, q = Math.min(1, 22 / g.width); p.disco(AN - 18, 52, 13, 'W'); p.dibuja(g, AN - 18, 52, { centro: true, escala: q });
      },
    };
  },
  portada(p, t) {
    p.limpia('#1f5a4a'); for (let y = 0; y < AL; y += 32) { p.caja(0, y, AN, 28, '#8f5c32'); p.caja(0, y, AN, 2, '#a56e40'); }
    [[50, 236, 9], [158, 240, 8], [112, 170, 7], [30, 160, 5], [190, 170, 6], [80, 128, 4], [150, 118, 3], [112, 92, 2]].forEach(([x, y, n], i) => { p.dibuja(FRUTAS[n].s, x, y - Math.abs(Math.sin(t * 2.4 + i)) * 5, { centro: true }); });
  },
};
