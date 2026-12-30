// Tortitas: apila una encima de otra. Lo que sobresale, se cae.

import { AN, AL, sprite, azar, limita, trazado } from '../pantalla.js';

const H = 11, FRESA = sprite('...ll...\n..lLLl..\n.rrrrrr.\nrrwrrwrr\nrrrrrrrR\n.rwrrwR.\n..rrrR..\n...rR...'), MANTE = sprite('.yyyyyyy.\nyWWyyyyyy\nyWyyyyyyY\nyyyyyyyyY\n.YYYYYYY.');
const tortita = (p, x, y, w, g = 0) => { const a = ['#f0b768', '#eeb05c', '#f4c078'][g % 3]; p.caja(x + 2, y, w - 4, H, a); p.caja(x, y + 3, w, H - 6, '#c27b34'); p.caja(x + 1, y + 2, w - 2, H - 4, '#d8913f'); p.caja(x + 1, y + 1, w - 2, 4, a); p.caja(x + 3, y + 1, Math.max(0, w - 6), 1, '#ffe0a6'); p.caja(x + 2, y + H - 2, w - 4, 1, '#a35f22'); p.caja(x + 2, y + H - 1, w - 4, 1, '#8a4c18'); for (let i = 6; i < w - 6; i += 9) p.caja(x + i + ((g * 5) % 6), y + 3 + ((i * 3 + g) % 2), 3, 1, '#d8913f'); };

export default {
  id: 'tortitas', nombre: 'Tortitas', lema: 'Una más y paro', color: 'y', mando: 'toque', emblema: FRESA,
  ayuda: ['Toca para soltar la tortita.', 'Cuanto mejor encaje, más alta la torre.'],
  botones: ['Suelta'],
  crear(k) {
    const e = { pila: [{ x: 62, w: 100 }], cam: 0, x: 0, w: 100, d: 1, clava: 0, trozos: [], n: 0, cae: null, tambalea: 0, sirope: [] };
    const alto = () => 236 - e.pila.length * H;
    const nueva = () => { e.d = e.pila.length % 2 ? 1 : -1; e.x = e.d > 0 ? -e.w : AN; };
    nueva();
    return {
      e,
      avanzar(dt, m) {
        e.tambalea *= Math.exp(-dt * 4); e.trozos = e.trozos.filter((q) => { q.vy += 460 * dt; q.y += q.vy * dt; q.x += q.vx * dt; q.a += q.g * dt; return q.y < e.cam + AL + 40; });
        const cam = Math.min(0, alto() - 128); const antes = e.cam; e.cam += (cam - e.cam) * Math.min(1, dt * 5); k.chispas.v.forEach((q) => { q.y -= e.cam - antes; });
        if (e.acaba) return;
        if (e.cae) { e.cae.t += dt * 7; if (e.cae.t >= 1) e.cae.fin(); return; }
        const v = Math.min(210, 74 + e.n * 3.4); e.x += e.d * v * dt; if (e.x > AN - e.w * 0.3) e.d = -1; if (e.x < -e.w * 0.7) e.d = 1;
        if (!(m.ap || m.raton.pulsa || m.toca.aba)) return;
        e.cae = { t: 0, fin() {
          e.cae = null; const b = e.pila.at(-1), y = alto(), dif = e.x - b.x, ab = Math.abs(dif);
          if (ab >= b.w - 1 || b.w - ab < 4) { e.trozos.push({ x: e.x, y, w: e.w, vx: Math.sign(dif) * 40, vy: 0, a: 0, g: Math.sign(dif) * 2, n: e.n }); e.acaba = true; k.sonar.caida(); k.fin(1.6); e.cam += 0; return; }
          e.n += 1;
          if (ab < 3) {
            e.clava += 1; const w = e.clava > 2 ? Math.min(100, b.w + 6) : b.w, x = b.x - (w - b.w) / 2; e.pila.push({ x, w, bien: true }); e.w = w; const n = 20 * Math.min(5, e.clava); k.suma(n); k.sonar.clava(e.clava); k.letrero(x + w / 2, y - e.cam - 10, e.clava > 1 ? `Clavada ×${e.clava}` : '¡Clavada!', 'y', 1);
            for (let i = 0; i < 14; i++) k.chispas.suelta(x + (i / 13) * w, y + H - e.cam, { n: 1, v: 70, g: 160, ang: i < 7 ? -2.6 : -0.5, abre: 0.6, colores: 'yWo', t: 2 });
          } else {
            e.clava = 0; const w = b.w - ab, x = Math.max(e.x, b.x); e.trozos.push({ x: dif > 0 ? b.x + b.w : e.x, y, w: ab, vx: Math.sign(dif) * 34, vy: -20, a: 0, g: Math.sign(dif) * 3, n: e.n }); e.pila.push({ x, w }); e.w = w; k.suma(10); k.sonar.baldosa(); e.tambalea = Math.sign(dif) * Math.min(3, ab / 8);
            k.chispas.suelta(dif > 0 ? b.x + b.w : b.x, y + 5 - e.cam, { n: 10, v: 60, g: 260, colores: ['#d8913f', '#f0b768'], t: 2 });
          }
          if (e.n % 10 === 0) { k.letrero(AN / 2, 70, `${e.n} tortitas`, 'w', 2); k.sonar.nivel(); }
          nueva();
        } };
      },
      pintar(p, t) {
        p.limpia('#7fc4c0'); for (let y = -((e.cam * 0.5) % 32) - 32; y < AL; y += 32) for (let x = 0; x < AN; x += 32) { p.caja(x, y, 31, 31, '#8bcdc8'); p.caja(x + 14, y + 14, 3, 3, '#6fb5b2'); }
        for (let i = 0; i < 4; i++) { const y = 60 - i * 170 - e.cam * 0.5; p.caja(0, y + 40, AN, 6, '#5a8f8c'); [['r', 20], ['y', 58], ['w', 150], ['b', 186]].forEach(([c, x], j) => { p.caja(x, y + 16 + (j % 2) * 6, 18, 24 - (j % 2) * 6, c); p.caja(x + 4, y + 12 + (j % 2) * 6, 10, 4, 'g'); }); }
        const s = -e.cam; p.caja(0, 254 + s, AN, 60, '#c8794a'); p.caja(0, 254 + s, AN, 3, '#e29a66'); p.caja(40, 246 + s, 144, 4, 'w'); p.caja(48, 250 + s, 128, 5, 'g'); p.caja(36, 243 + s, 152, 4, '#dfe9f2');
        p.caja(e.pila[0].x - 2, 236 + s - 1, 104, 8, '#d8913f');
        e.pila.forEach((q, i) => { const y = 236 - i * H - H + s + H; if (y < -20 || y > AL) return; const mov = e.tambalea * (i / e.pila.length) * Math.cos(t * 16); tortita(p, Math.round(q.x + mov), y - H + H, q.w, i); if (q.bien) { p.caja(q.x + q.w * 0.2 + mov, y, q.w * 0.6, 2, 'O'); for (let j = 0; j < 3; j++) p.caja(q.x + q.w * (0.28 + j * 0.2) + mov, y, 3, 5 + ((i * 3 + j * 5) % 6), 'O'); } });
        const y = alto() + s;
        for (const q of e.trozos) { p.c.save(); p.c.translate(Math.round(q.x + q.w / 2), Math.round(q.y + s + 5)); p.c.rotate(q.a); p.c.translate(-Math.round(q.w / 2), -5); tortita(p, 0, 0, Math.round(q.w), q.n); p.c.restore(); }
        if (!e.acaba) { const f = e.cae ? e.cae.t ** 2 : 0, yy = y - 30 + 30 * f; tortita(p, Math.round(e.x), yy, Math.round(e.w), e.pila.length); if (!e.cae) p.caja(e.pila.at(-1).x, y + H + 1, e.pila.at(-1).w, 1, 'w'); }
        p.texto(e.n, AN / 2, 24, 'w', { centro: true, escala: 4, sombra: '#2f6b68', salto: 2 });
      },
    };
  },
  portada(p, t) {
    p.limpia('#7fc4c0'); for (let y = 0; y < AL; y += 32) for (let x = 0; x < AN; x += 32) p.caja(x, y, 31, 31, '#8bcdc8');
    p.caja(0, 262, AN, 40, '#c8794a'); p.caja(26, 254, 172, 8, 'w');
    for (let i = 0; i < 11; i++) { const m = Math.sin(t * 2 + i * 0.35) * i * 0.7; tortita(p, 52 + m, 244 - i * H, 120, i); } const m = Math.sin(t * 2 + 3.6) * 7;
    p.caja(74 + m, 133, 76, 3, 'O'); for (const [x, l] of [[80, 26], [96, 44], [126, 34], [142, 20]]) p.caja(x + m, 134, 5, l + Math.sin(t + x) * 4, 'O'); p.dibuja(MANTE, 98 + m, 121, { escala: 3 }); p.dibuja(FRESA, 122 + m, 104, { escala: 3 });
  },
};
