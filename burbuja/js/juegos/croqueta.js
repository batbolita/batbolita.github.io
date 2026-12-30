// Croqueta voladora: una pulsación, un aletazo. Los tenedores no perdonan.

import { AN, AL, sprite, trazado, azar, COLOR } from '../pantalla.js';

const CRO = trazado(24, 16, (x, y) => { const u = (x - 11.5) / 11.8, v = (y - 7.5) / 7.8, r = Math.abs(u) ** 2.6 + Math.abs(v) ** 2.4; if (r > 1) return null; if (r > 0.86) return 'm'; if ((x === 16 || x === 17) && y > 4 && y < 8) return 'k'; if (y === 10 && x > 15 && x < 19) return 'M'; const k = (x * 13 + y * 7 + x * y) % 11; return k === 0 ? 'm' : k === 4 ? 'W' : v < -0.35 ? '#f2b45c' : v > 0.45 ? 'O' : '#d98a32'; });
const ALA = [sprite('..www...\n.wwwwww.\nwwwwwwww\n.gwwwwww\n..ggwww.\n....gg..'), sprite('...ggg..\n.gwwwww.\ngwwwwwww\nwwwwwwww\n.wwwwww.\n..www...')];
const TENEDOR = trazado(30, 200, (x, y) => { const c = x - 14.5; if (y < 46) { const d = [1, 2, 9, 10, 18, 19, 26, 27].includes(x) || [3, 11, 20, 28].includes(x); return d && y > 1 ? (([1, 9, 18, 26].includes(x)) ? 'w' : [3, 11, 20, 28].includes(x) ? 'G' : 'g') : null; } if (y < 74) { const w = y < 62 ? 14 : 14 - (y - 62) * 0.85; if (Math.abs(c) > w) return null; return c < -w + 2 ? 'w' : c > w - 3 ? 'G' : 'g'; } if (Math.abs(c) > 4) return null; return c < -2 ? 'w' : c > 2 ? 'G' : 'g'; });
const OLIVA = sprite('..ll..\n.lllL.\nlwlrrL\nlllrrL\n.lLLL.\n..LL..');
const HUECO = 74;

export default {
  id: 'croqueta', nombre: 'Croqueta voladora', corto: 'Croqueta', lema: 'Aletea o acabas en el plato', color: 'O', mando: 'toque', emblema: CRO,
  ayuda: ['Cada toque es un aletazo.', 'Pasa entre los tenedores.'],
  botones: ['Aletea'],
  crear(k) {
    const e = { y: 130, vy: 0, x: 60, pasos: [], d: 0, n: 0, ala: 0, empieza: false, olivas: [] };
    const pon = (x) => { const y = azar(64, 200), v = e.n > 12 ? azar(-16, 16) : 0; e.pasos.push({ x, y, v, y0: y }); if (Math.random() < 0.5) e.olivas.push({ x: x + 62, y: y + azar(-30, 30) }); };
    for (let i = 0; i < 3; i++) pon(280 + i * 124);
    const muere = () => { e.muerta = true; k.sonar.golpe(); k.sonar.crujido(); k.tiembla(5); k.chispas.suelta(e.x, e.y, { n: 40, v: 140, g: 260, colores: ['#d98a32', '#f2b45c', 'm', 'W'], t: 3, vida: 1 }); k.chispas.suelta(e.x, e.y, { n: 16, v: 80, g: 200, colores: 'wW', t: 4, vida: 1.1 }); for (let i = 0; i < 6; i++) k.chispas.pieza(ALA[i % 2], e.x, e.y, azar(-60, 60), azar(-110, -20), { g: 70, roza: 2, mece: 60, vida: 1.6 }); k.fin(1.5); };
    return {
      e,
      avanzar(dt, m) {
        if (e.muerta) return;
        if (m.ap || m.raton.pulsa || m.toca.arr) { e.empieza = true; e.vy = -178; e.ala = 1; k.sonar.aletazo(); k.chispas.suelta(e.x - 8, e.y + 6, { n: 4, v: 40, g: 160, colores: ['#d98a32', 'W'] }); }
        if (!e.empieza) { e.y = 130 + Math.sin(e.d) * 6; e.d += dt * 4; return; }
        const v = Math.min(112, 74 + e.n * 1.1); e.d += v * dt; e.ala = Math.max(0, e.ala - dt * 4);
        e.vy += 520 * dt; e.y += e.vy * dt; if (e.y < 22) { e.y = 22; e.vy = 0; }
        for (const q of e.pasos) {
          const antes = q.x; q.x -= v * dt; q.y = q.y0 + Math.sin(e.d * 0.03 + q.y0) * q.v;
          const h = (HUECO - Math.min(16, e.n * 0.5)) / 2;
          if (Math.abs(q.x - e.x) < 22 && (e.y - 6 < q.y - h || e.y + 6 > q.y + h)) { muere(); return; }
          if (antes >= e.x && q.x < e.x) { e.n += 1; k.suma(10); k.sonar.punto(e.n); k.letrero(e.x + 6, e.y - 18, e.n, 'w', 2); if (e.n % 10 === 0) { k.suma(50); k.letrero(AN / 2, 90, `¡${e.n}!`, 'y', 3); k.sonar.nivel(); } }
        }
        if (e.pasos[0].x < -30) { e.pasos.shift(); pon(e.pasos.at(-1).x + 124); }
        e.olivas = e.olivas.filter((o) => { o.x -= v * dt; if (Math.hypot(o.x - e.x, o.y - e.y) < 14) { k.suma(25); k.sonar.comer(5); k.letrero(o.x, o.y - 8, '+25', 'l'); k.chispas.suelta(o.x, o.y, { n: 12, v: 80, colores: 'lLr', t: 2 }); return false; } return o.x > -10; });
        if (e.y > 254) muere();
      },
      pintar(p, t) {
        for (let y = 0; y < 262; y += 2) p.caja(0, y, AN, 2, y < 90 ? '#fbe6b2' : y < 160 ? '#f8dba0' : '#f3cf8d');
        for (let i = 0; i < 6; i++) { const x = ((i * 58 - e.d * 0.25) % 348 + 348) % 348 - 60; p.caja(x, 40, 44, 58, '#e0b069'); p.caja(x + 3, 43, 38, 52, '#bfe3ee'); p.caja(x + 21, 43, 2, 52, '#e0b069'); p.caja(x + 3, 68, 38, 2, '#e0b069'); }
        for (let i = 0; i < 9; i++) { const x = ((i * 38 - e.d * 0.5) % 342 + 342) % 342 - 50, h = 22 + (i * 17) % 26; p.caja(x, 196 - h, 22, h, ['#c96f4a', '#7aa05a', '#5f93a8'][i % 3]); p.caja(x + 3, 192 - h, 16, 5, '#8a5230'); p.caja(x + 4, 200 - h, 14, 8, 'W'); }
        p.caja(0, 196, AN, 6, '#b5763a');
        for (let x = -((e.d * 0.5) % 26); x < AN; x += 26) for (let y = 202; y < 256; y += 18) p.caja(x, y, 24, 16, ((y - 202) / 18) % 2 ? '#e9f0ee' : '#d9e6e6');
        const h = (HUECO - Math.min(16, e.n * 0.5)) / 2;
        for (const q of e.pasos) { p.c.save(); p.c.translate(Math.round(q.x), Math.round(q.y - h)); p.c.scale(1, -1); p.c.drawImage(TENEDOR, -15, 0); p.c.restore(); p.dibuja(TENEDOR, q.x - 15, q.y + h); }
        for (const o of e.olivas) p.dibuja(OLIVA, o.x, o.y + Math.sin(t * 5) * 2, { centro: true });
        p.caja(0, 256, AN, 32, 'Y'); p.caja(0, 256, AN, 2, 'y'); for (let i = 0; i < 26; i++) { const x = ((i * 41 - e.d) % AN + AN) % AN, y = 262 + ((i * 7 + t * 6) % 20); p.aro(x, y, 1 + (i % 3), 'y'); }
        if (!e.muerta) { const g = Math.max(-0.45, Math.min(0.9, e.vy / 360)); p.c.save(); p.c.translate(Math.round(e.x), Math.round(e.y)); p.c.rotate(g); p.c.drawImage(CRO, -12, -8); const a = e.ala > 0.5 ? 1 : 0; p.c.drawImage(ALA[a], -11, a ? -2 : -9); p.c.restore(); }
        if (!e.empieza) p.texto('Toca para volar', AN / 2, 178, 'M', { centro: true });
      },
    };
  },
  portada(p, t) {
    p.limpia('#fbe6b2'); for (let y = 0; y < AL; y += 24) for (let x = 0; x < AN; x += 24) p.caja(x, y, 22, 22, (x + y) % 48 ? '#f8dba0' : '#f3cf8d');
    const x = 230 - ((t * 60) % 300); p.dibuja(TENEDOR, x, 214); p.c.save(); p.c.translate(x + 30, 128); p.c.scale(-1, -1); p.c.drawImage(TENEDOR, 0, 0); p.c.restore();
    const y = 170 + Math.sin(t * 5) * 9; p.dibuja(CRO, 64, y - 20, { escala: 4 }); p.dibuja(ALA[Math.sin(t * 5) > 0 ? 1 : 0], 58, y - (Math.sin(t * 5) > 0 ? 4 : 28), { escala: 5 });
  },
};
